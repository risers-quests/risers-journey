/* Holiday Learning Map — the engine: topics, marking, and the readiness
   meter. No page drawing here (holiday.js does that), so it can be tested
   on its own (tools/test-holiday.mjs).

   Records (all through the data store's /sync, end-of-term-2/shared/eot2-sync.js):
     term-3 / staff / holiday-gaps     staff: { open, start, end, kids: { <slug>:
                                        { topics: [{ id, level: 'gap'|'nearly', must }],
                                          strengths: [text], note, minTopics, custom: [topic] } },
                                        by, at }   (Risers read it)
     <group> / <kid> / holiday-plan    the Riser's plan: { topics: [ids], days:
                                        [{ id, items: [{ id, topic, way }] }],
                                        _submitted, _started, history }
     <group> / <kid> / holiday-work    what they've done: { items: { <itemId>:
                                        { done, at, score, total, best, feel,
                                          photo, text, who, ai, tries } } }
     <group> / <kid> / holiday-photo-<id>  one photo: { img (JPEG data URL), at }
     <group> / <kid> / holiday-staff   staff only write it: { reviews: { <itemId>:
                                        { ok, note, by, at } }, reopened }
*/
(function () {
  var E = {};

  /* ---------- topics ---------- */
  E.SUBJECTS = {
    math: { name: 'Maths', icon: '🔢', color: '#2f7d9a', soft: '#e6f3f8' },
    lang: { name: 'Language Arts', icon: '📚', color: '#6450b5', soft: '#f0edfb' },
    write: { name: 'Writing', icon: '✍️', color: '#b2475e', soft: '#fcebee' }
  };
  E.all = function () { return (window.HL_MATH || []).concat(window.HL_LANG || []); };
  var custom = {};
  // Topics staff add that aren't in the catalogue: { id, name, subject }.
  // They get the ways that need no built-in content (and Textbook Practice).
  E.addCustom = function (list) {
    (list || []).forEach(function (t) {
      if (!t || !t.id || !t.name) return;
      custom[t.id] = { id: t.id, subject: t.subject || 'math', band: 'AB', icon: '⭐', name: t.name, custom: true,
        video: t.name, lesson: [], ideas: { yes: [], no: [] }, flash: [],
        mission: 'Find a way to use “' + t.name + '” in real life at home this week. Write what you did and what you learnt, and snap it.',
        create: 'Make a short story, song or comic that explains “' + t.name + '” to a younger child.',
        teach: 'Teach “' + t.name + '” to someone at home. Write the key idea and two examples on paper.',
        mindmap: 'Put “' + t.name.toUpperCase() + '” in the middle. Add everything you know: rules, examples, mistakes to avoid.' };
    });
  };
  E.topic = function (id) {
    if (custom[id]) return custom[id];
    return E.all().filter(function (t) { return t.id === id; })[0] || null;
  };
  // Ways a topic can be done with: built-in content decides it.
  E.waysFor = function (topic) {
    if (!topic) return [];
    return window.HL_waysFor(topic.subject).filter(function (w) {
      if (!topic.custom) return true;
      return ['watch', 'worksheet', 'teach', 'create', 'mission', 'mindmap', 'write'].indexOf(w.id) !== -1;
    });
  };
  E.mins = function (wayId, topicId) {
    var t = E.topic(topicId);
    return window.HL_minsOf(wayId, t ? t.subject : 'math');
  };
  E.fmtMins = function (m) {
    if (m < 60) return m + ' min';
    var h = Math.floor(m / 60), r = m % 60;
    return h + ' h' + (r ? ' ' + r + ' min' : '');
  };

  /* ---------- numbers & marking ---------- */
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  // One answer as an exact fraction { p, q, simplest, fraction } or null.
  // Accepts 12, -3, 2.75, 3/4, 2 1/3, 1,200, ₹ 45, 36 cm², x = 4.
  E.parseNum = function (s) {
    s = String(s == null ? '' : s).toLowerCase()
      .replace(/[−–—]/g, '-').replace(/(\d),(\d{3})(?!\d)/g, '$1$2').replace(/(\d),(\d{3})(?!\d)/g, '$1$2')
      .replace(/^\s*[a-z]\s*=\s*/, '').replace(/[₹$%°]/g, ' ').trim();
    var m = /^(-)?\s*(\d+)\s+(\d+)\s*\/\s*(\d+)\b/.exec(s);
    if (m) {
      var q = +m[4]; if (!q) return null;
      var p = +m[2] * q + +m[3], g = gcd(+m[3], q);
      return { p: (m[1] ? -p : p), q: q, simplest: g === 1 && +m[3] < q, fraction: true };
    }
    m = /^(-)?\s*(\d+)\s*\/\s*(-)?\s*(\d+)\b/.exec(s);
    if (m) {
      var q2 = +m[4]; if (!q2) return null;
      var p2 = +m[2] * ((m[1] ? -1 : 1) * (m[3] ? -1 : 1));
      var g2 = gcd(p2, q2);
      return { p: p2, q: q2, simplest: g2 === 1, fraction: true };
    }
    m = /^(-)?\s*(\d*)\.?(\d*)/.exec(s);
    if (!m || (!m[2] && !m[3])) return null;
    var whole = m[2] || '0', frac = m[3] || '';
    var den = Math.pow(10, frac.length), num = +whole * den + (frac ? +frac : 0);
    if (m[1]) num = -num;
    var g3 = gcd(num, den);
    return { p: num / g3, q: den / g3, simplest: true, fraction: false };
  };
  function same(a, b) { return a && b && a.p * b.q === b.p * a.q; }
  // Is the answer right? Returns { ok, note } (note: a nudge when it's
  // right but not finished, e.g. not simplified).
  E.check = function (qn, input) {
    var raw = String(input == null ? '' : input).trim();
    if (!raw) return { ok: false, empty: true };
    if (qn.kind === 'choice') return { ok: raw === String(qn.a) };
    if (qn.kind === 'ratio') {
      var r = raw.replace(/\s/g, '').replace(/[–—−]/g, '-').replace(/to/i, ':');
      if (r === qn.a) return { ok: true };
      var parts = r.split(':'), want = qn.a.split(':');
      if (parts.length === 2 && +parts[0] * +want[1] === +parts[1] * +want[0] && +parts[0] > 0) return { ok: false, near: true, note: 'Same ratio, but not in its simplest form yet. Divide both parts by their HCF.' };
      return { ok: false };
    }
    var got = E.parseNum(raw), right = E.parseNum(qn.a);
    if (!got) return { ok: false, note: 'Type a number, like 12, 3.5 or 3/4.' };
    if (!same(got, right)) return { ok: false };
    if (qn.simplest && got.fraction && !got.simplest) return { ok: false, near: true, note: 'Right value, but simplify it fully.' };
    return { ok: true };
  };

  /* ---------- questions ---------- */
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  E.shuffle = shuffle;
  // n questions for a topic, no repeats where the bank allows.
  E.questions = function (topicId, n) {
    var t = E.topic(topicId), out = [];
    if (!t) return out;
    if (t.gen) {
      var seen = {};
      for (var tries = 0; out.length < n && tries < n * 20; tries++) {
        var q = t.gen();
        if (seen[q.q]) continue;
        seen[q.q] = 1;
        out.push(q);
      }
      return out;
    }
    var bank = shuffle(t.bank || []);
    for (var i = 0; out.length < n && bank.length; i++) {
      var b = bank[i % bank.length];
      out.push({ kind: 'choice', q: b.q, opts: shuffle(b.opts), a: b.a, steps: [b.why] });
      if (i >= bank.length - 1 && out.length < n) bank = shuffle(t.bank);
    }
    return out;
  };
  // A fresh question like this one (for the “try one like it” correction).
  E.another = function (topicId, qn) {
    var t = E.topic(topicId);
    if (t && t.gen) { for (var i = 0; i < 30; i++) { var q = t.gen(); if (q.q !== qn.q) return q; } }
    return { kind: qn.kind, q: qn.q, opts: shuffle(qn.opts || []), a: qn.a, steps: qn.steps };
  };
  // Mistake Detective cases: { kind: 'steps', q, steps, wrong, fix, opts }
  // (Maths: a worked solution with one bad line) or { kind: 'words',
  // parts, wrong, fix, opts, why } (a sentence with one bad bit).
  E.cases = function (topicId, n) {
    var t = E.topic(topicId), out = [];
    if (!t) return out;
    if (t.gen) {
      for (var k = 0; out.length < n && k < n * 20; k++) {
        var q = t.gen();
        if (!q.trap || !q.steps || q.trap.i >= q.steps.length) continue;
        var shown = q.steps.slice(); shown[q.trap.i] = q.trap.text;
        out.push({ kind: 'steps', q: q.q, steps: shown, wrong: q.trap.i, fix: q.steps[q.trap.i], opts: shuffle([q.steps[q.trap.i], q.trap.text]) });
      }
      return out;
    }
    var all = (t.detective || []).slice();
    shuffle(all).slice(0, n).forEach(function (d) {
      var at = d.s.indexOf(d.bad);
      if (at < 0) return;
      var parts = [];
      var before = d.s.slice(0, at), after = d.s.slice(at + d.bad.length);
      function words(x) { return x.split(/(\s+)/).filter(function (w) { return w.trim(); }); }
      words(before).forEach(function (w) { parts.push({ t: w }); });
      var wrong = parts.length;
      parts.push({ t: d.bad, bad: true });
      words(after).forEach(function (w) { parts.push({ t: w }); });
      var other = all.filter(function (x) { return x !== d && x.good; })[0];
      var choices = [d.good || '(delete it)', d.bad];
      if (other) choices.push(other.good);
      out.push({ kind: 'words', s: d.s, parts: parts, wrong: wrong, fix: d.good || '(delete it)', opts: shuffle(choices), why: d.why });
    });
    return out;
  };
  // Watch & Catch / Read & Get It: 6 statements (some true, some false).
  E.statements = function (topicId, n) {
    var t = E.topic(topicId);
    if (!t || !t.ideas) return [];
    var yes = shuffle(t.ideas.yes).slice(0, Math.max(1, n - 2)).map(function (s) { return { s: s, ok: true }; });
    var no = shuffle(t.ideas.no).slice(0, n - yes.length).map(function (s) { return { s: s, ok: false }; });
    return shuffle(yes.concat(no));
  };
  // Mastery Check: 8 questions, worth mastering at 7.
  E.MASTERY = { n: 8, pass: 7 };
  E.mastery = function (topicId) { return E.questions(topicId, E.MASTERY.n); };

  /* ---------- the plan & the meter ---------- */
  // How much a topic needs, by how big the gap is.
  E.NEEDS = {
    gap: { mins: 105, learn: 1, practise: 2, make: 1, check: 1, days: 2, label: 'Gap to close' },
    nearly: { mins: 70, learn: 1, practise: 1, make: 1, check: 1, days: 1, label: 'Nearly there' }
  };
  E.LIMITS = { minDays: 3, maxDays: 14, dayMin: 20, dayBig: 150, dayMax: 240, minTopics: 3 };

  E.uid = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); };
  E.blankPlan = function () { return { topics: [], days: [{ id: E.uid(), items: [] }, { id: E.uid(), items: [] }, { id: E.uid(), items: [] }] }; };
  E.dayMins = function (day) {
    return (day.items || []).reduce(function (s, it) { return s + E.mins(it.way, it.topic); }, 0);
  };
  E.totalMins = function (plan) {
    return (plan.days || []).reduce(function (s, d) { return s + E.dayMins(d); }, 0);
  };
  E.levelOf = function (assigned, topicId) {
    var a = ((assigned && assigned.topics) || []).filter(function (x) { return x.id === topicId; })[0];
    return a && a.level === 'nearly' ? 'nearly' : 'gap';
  };
  E.isMust = function (assigned, topicId) {
    return ((assigned && assigned.topics) || []).some(function (x) { return x.id === topicId && x.must; });
  };

  // One topic's standing in a plan.
  E.topicStatus = function (plan, assigned, topicId) {
    var need = Object.assign({}, E.NEEDS[E.levelOf(assigned, topicId)]);
    var tc = E.topic(topicId);
    // Custom topics have no built-in questions, so no Mastery Check: staff check the evidence instead.
    if (tc && tc.custom) need.check = 0;
    var st = { id: topicId, level: E.levelOf(assigned, topicId), need: need, mins: 0, count: { learn: 0, practise: 0, make: 0, check: 0 }, ways: {}, days: [], lastDay: -1, checkDay: -1, todo: [] };
    (plan.days || []).forEach(function (d, di) {
      (d.items || []).forEach(function (it) {
        if (it.topic !== topicId) return;
        var w = window.HL_way(it.way); if (!w) return;
        st.mins += E.mins(it.way, topicId);
        st.count[w.stage]++;
        st.ways[w.id] = (st.ways[w.id] || 0) + 1;
        if (st.days.indexOf(di) === -1) st.days.push(di);
        if (w.stage === 'check') st.checkDay = Math.max(st.checkDay, di);
        else st.lastDay = Math.max(st.lastDay, di);
      });
    });
    var t = E.topic(topicId), nm = t ? t.name : topicId;
    if (st.count.learn < need.learn) st.todo.push({ stage: 'learn', text: 'Add a way to learn it (Read & Get It or Watch & Catch)' });
    if (st.count.practise < need.practise) st.todo.push({ stage: 'practise', text: need.practise - st.count.practise === 1 ? 'Add 1 more practice activity' : 'Add ' + (need.practise - st.count.practise) + ' practice activities' });
    if (st.count.make < need.make) st.todo.push({ stage: 'make', text: 'Add a way to use it (Teach It Back, a Mission, a Mind Map…)' });
    if (st.count.check < need.check) st.todo.push({ stage: 'check', text: 'Add the Mastery Check' });
    else if (need.check && st.checkDay < st.lastDay) st.todo.push({ stage: 'check', text: 'Move the Mastery Check to your last day for this topic', move: true });
    if (st.days.length < need.days) st.todo.push({ stage: 'days', text: 'Spread it over at least ' + need.days + ' Learning Days (coming back to it helps it stick)' });
    if (st.mins < need.mins) st.todo.push({ stage: 'time', text: 'Needs about ' + E.fmtMins(need.mins - st.mins) + ' more' });
    // Score: time 40, each stage 12.5 (learn, practise, make, check) less a bit if short, spacing 10.
    var pct = 40 * Math.min(1, st.mins / need.mins) +
      12.5 * Math.min(1, st.count.learn / need.learn) + 12.5 * Math.min(1, st.count.practise / need.practise) +
      12.5 * Math.min(1, st.count.make / need.make) + 12.5 * (!need.check || (st.count.check >= 1 && st.checkDay >= st.lastDay) ? 1 : st.count.check ? 0.5 : 0) +
      10 * Math.min(1, st.days.length / need.days);
    st.ready = !st.todo.length;
    st.pct = st.ready ? Math.round(100 * Math.min(1.5, st.mins / need.mins)) : Math.min(99, Math.round(pct));
    st.name = nm;
    return st;
  };

  function list(xs) { return xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1]; }
  // The encouraging line for a ready topic: what this mix of ways will do.
  E.praise = function (st) {
    var bits = [], w = st.ways, n = function (id) { return w[id] > 1 ? ' ×' + w[id] : ''; };
    var learn = ['read', 'watch'].filter(function (id) { return w[id]; }).map(function (id) { return window.HL_way(id).name + n(id); });
    var prac = ['practice', 'game', 'detective', 'flash', 'worksheet'].filter(function (id) { return w[id]; }).map(function (id) { return window.HL_way(id).name + n(id); });
    var make = ['teach', 'create', 'mission', 'mindmap', 'write'].filter(function (id) { return w[id]; }).map(function (id) { return window.HL_way(id).name + n(id); });
    if (learn.length) bits.push('understand how it works (' + list(learn) + ')');
    if (prac.length) bits.push('get accurate and quick (' + list(prac) + ')');
    if (make.length) bits.push('use it your own way (' + list(make) + ')');
    if (w.check) bits.push('prove you’ve mastered it (Mastery Check)');
    var over = st.mins / st.need.mins;
    var tail = over >= 1.4 ? 'That’s ' + E.fmtMins(st.mins) + ': going for gold! Make sure you leave energy for your other topics too.'
      : over >= 1.15 ? 'That’s ' + E.fmtMins(st.mins) + ', a little extra. That makes it really stick.'
      : 'That’s ' + E.fmtMins(st.mins) + ', just right for ' + (st.level === 'gap' ? 'closing this gap.' : 'polishing this one off.');
    return 'You’ll ' + list(bits) + ', over ' + st.days.length + ' Learning Day' + (st.days.length > 1 ? 's' : '') + '. ' + tail;
  };

  // The whole plan: { pct, ready, topics: [status], issues: [{ text, day? }], big: [day indexes] }
  E.meter = function (plan, assigned) {
    var L = Object.assign({}, E.LIMITS, { minTopics: (assigned && assigned.minTopics) || E.LIMITS.minTopics });
    var avail = ((assigned && assigned.topics) || []).length;
    var minTopics = Math.min(L.minTopics, Math.max(1, avail));
    var topics = (plan.topics || []).map(function (id) { return E.topicStatus(plan, assigned, id); });
    var issues = [], big = [];
    ((assigned && assigned.topics) || []).forEach(function (a) {
      if (a.must && (plan.topics || []).indexOf(a.id) === -1) {
        var t = E.topic(a.id); issues.push({ text: 'Choose “' + (t ? t.name : a.id) + '”: it’s a must-do from your report.' });
      }
    });
    if ((plan.topics || []).length < minTopics) issues.push({ text: 'Choose at least ' + minTopics + ' topic' + (minTopics > 1 ? 's' : '') + ' to work on (you have ' + (plan.topics || []).length + ').' });
    var used = (plan.days || []).filter(function (d) { return (d.items || []).length; });
    if (used.length < L.minDays) issues.push({ text: 'Plan at least ' + L.minDays + ' Learning Days (you have ' + used.length + ').' });
    if ((plan.days || []).length > L.maxDays) issues.push({ text: 'That’s more than ' + L.maxDays + ' days: keep it to the break.' });
    (plan.days || []).forEach(function (d, i) {
      var m = E.dayMins(d);
      if (m && m < L.dayMin) issues.push({ day: i, text: 'Day ' + (i + 1) + ' is only ' + m + ' min: add something, or move it to another day.' });
      if (m > L.dayMax) issues.push({ day: i, text: 'Day ' + (i + 1) + ' is ' + E.fmtMins(m) + ': too long for one day. Move something to another day.' });
      else if (m > L.dayBig) big.push(i);
      (d.items || []).forEach(function (it) {
        if ((plan.topics || []).indexOf(it.topic) === -1) issues.push({ day: i, text: 'Day ' + (i + 1) + ' has an activity for a topic you didn’t choose.' });
      });
    });
    var sum = topics.reduce(function (s, t) { return s + Math.min(100, t.pct); }, 0);
    var pct = topics.length ? Math.round(sum / Math.max(topics.length, minTopics)) : 0;
    if (issues.length && pct >= 100) pct = 96;
    var ready = topics.length >= minTopics && topics.every(function (t) { return t.ready; }) && !issues.length;
    return { pct: ready ? 100 : Math.min(99, pct), ready: ready, topics: topics, issues: issues, big: big, total: E.totalMins(plan), minTopics: minTopics };
  };

  // The meter's mood: words and colour for a percentage.
  E.mood = function (m) {
    if (m.ready) {
      var extra = m.topics.some(function (t) { return t.pct >= 140; });
      return { key: extra ? 'gold' : 'ready', title: extra ? 'Going for gold!' : 'Ready to master!', line: extra ? 'Your plan does more than enough. Be proud of that.' : 'Your plan has everything it needs. You can send it in.' };
    }
    if (m.pct >= 80) return { key: 'almost', title: 'Almost there', line: 'Just a few things to add.' };
    if (m.pct >= 45) return { key: 'building', title: 'Building up', line: 'Good start. Keep adding to each topic.' };
    if (m.pct > 0) return { key: 'start', title: 'Just started', line: 'Add activities to your Learning Days.' };
    return { key: 'empty', title: 'Let’s begin', line: 'Choose your topics, then fill your Learning Days.' };
  };

  /* ---------- progress ---------- */
  E.items = function (plan) {
    var out = [];
    (plan.days || []).forEach(function (d, di) { (d.items || []).forEach(function (it) { out.push({ day: di, item: it }); }); });
    return out;
  };
  E.progress = function (plan, work) {
    var all = E.items(plan), w = (work && work.items) || {};
    var done = all.filter(function (x) { return w[x.item.id] && w[x.item.id].done; });
    var mins = done.reduce(function (s, x) { return s + E.mins(x.item.way, x.item.topic); }, 0);
    return { done: done.length, total: all.length, mins: mins, totalMins: E.totalMins(plan), pct: all.length ? Math.round(100 * done.length / all.length) : 0 };
  };
  // The Mastery Check for a topic opens once its other activities are done.
  E.checkOpen = function (plan, work, topicId) {
    var w = (work && work.items) || {};
    return E.items(plan).filter(function (x) { return x.item.topic === topicId && x.item.way !== 'check'; })
      .every(function (x) { return w[x.item.id] && w[x.item.id].done; });
  };
  E.mastered = function (plan, work, topicId) {
    var w = (work && work.items) || {};
    return E.items(plan).some(function (x) { return x.item.topic === topicId && x.item.way === 'check' && w[x.item.id] && w[x.item.id].best >= E.MASTERY.pass; });
  };

  window.HL = E;
})();
