/* Holiday Learning Map — the engine: topics, marking, and the readiness
   meter. No page drawing here (holiday.js does that), so it can be tested
   on its own (tools/test-holiday.mjs).

   Records (all through the data store's /sync, end-of-term-2/shared/eot2-sync.js):
     term-3 / staff / holiday-gaps     staff: { open, start, end, kids: { <slug>:
                                        { topics: [{ id, level: 'gap'|'nearly' }],
                                          strengths: [text], note, minTopics, custom: [topic] } },
                                        by, at }   (Risers read it)
     <group> / <kid> / holiday-plan    the Riser's plan: { topics: [ids], days:
                                        [{ id, items: [{ id, topic, way }] }],
                                        _submitted, _started, history }
     <group> / <kid> / holiday-work    what they've done: { items: { <itemId>:
                                        { done, at, score, total, best, feel,
                                          photo, text, who, ai, tries } } }
     <group> / <kid> / holiday-photo-<id>  one photo: { img (JPEG data URL), at }
     Each day may carry date: 'YYYY-MM-DD' (the day the Riser plans to do it;
     they can change it any time). Work items keep attempts: [{ at, score,
     total, qs: [{ q, a, given, ok }] }] (last 5), and work.log lists every
     finished activity: [{ at, item, topic, way, score, total }].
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
    var t = E.all().filter(function (x) { return x.id === id; })[0] || null;
    return t && E.CHALLENGE ? challengeView(t) : t;
  };
  // Challenge level (staff switch it on per Riser, for older or stronger
  // ones): the same topic, but harder. A topic's `hard` part adds to it or
  // replaces it: { gen, bank, detective, lesson, ideas, flash, task,
  // mission, create, teach, mindmap }. Writing asks for half as many words
  // again. Without a `hard` part a topic stays as it is, writing longer.
  E.CHALLENGE = false;
  var VIEWS = {};
  // Hard level (staff only, never named to Risers or parents): harder
  // questions where a topic has them, longer writing, a longer Mastery
  // Check with a higher mark, and shorter Beat the Clock rounds.
  E.setChallenge = function (on) {
    E.CHALLENGE = !!on; POOLS = {};
    E.MASTERY = on ? { n: 10, pass: 9 } : { n: 8, pass: 7 };
    E.GAME_SECS = on ? 45 : 60;
  };
  E.GAME_SECS = 60;
  function challengeView(t) {
    if (VIEWS[t.id]) return VIEWS[t.id];
    var h = t.hard || {}, v = {}, k;
    for (k in t) v[k] = t[k];
    v.challenge = true;
    if (h.gen) v.gen = h.gen; // Hard means hard questions only
    if (h.bank) v.bank = h.bank.length >= 10 ? h.bank : h.bank.concat(t.bank || []);
    if (h.detective) v.detective = h.detective;
    if (h.lesson) v.lesson = t.lesson.concat(h.lesson);
    if (h.ideas) v.ideas = { yes: h.ideas.yes.concat(t.ideas.yes), no: h.ideas.no.concat(t.ideas.no) };
    if (h.flash) v.flash = h.flash.concat(t.flash);
    v.task = h.task || (t.task && { prompt: t.task.prompt, checklist: t.task.checklist, min: Math.round(t.task.min * 1.5) });
    ['mission', 'create', 'teach', 'mindmap'].forEach(function (x) { if (h[x]) v[x] = h[x]; });
    return (VIEWS[t.id] = v);
  }
  // Ways a topic can be done with: built-in content decides it.
  E.waysFor = function (topic) {
    if (!topic) return [];
    return window.HL_waysFor(topic.subject).filter(function (w) {
      if (!topic.custom) return true;
      return ['watch', 'teach', 'create', 'mission', 'mindmap', 'write'].indexOf(w.id) !== -1;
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
      .replace(/[−–—]/g, '-').replace(/(\d),(?=\d)/g, '$1')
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
    // Banks: the whole pool, the ones this Riser has seen least first.
    var pool = E.pool(topicId).slice();
    pool = shuffle(pool).sort(function (x, y) { return seenCount(x.key) - seenCount(y.key); });
    for (var i = 0; out.length < n && pool.length; i++) {
      var b = pool[i % pool.length];
      out.push({ kind: 'choice', q: b.q, opts: shuffle(b.opts), a: b.a, steps: b.steps, key: b.key });
      markSeen(b.key);
    }
    return out;
  };
  // Brain-busters (Hard only): multi-step problems from a topic's
  // hard.boss makers, a different kind each time where there are enough.
  function bossList(t) { return t && t.challenge && t.hard && t.hard.boss && t.hard.boss.length ? t.hard.boss : null; }
  E.bosses = function (topicId, n) {
    var B = bossList(E.topic(topicId)), out = [], seen = {};
    if (!B) return out;
    var order = shuffle(B.map(function (f, i) { return i; }));
    for (var k = 0; out.length < n && k < n * 30; k++) {
      var bi = order[k % order.length], q = B[bi]();
      if (seen[q.q]) continue;
      seen[q.q] = 1; q.boss = bi; out.push(q);
    }
    return out;
  };
  // Hard questions with brain-busters at the end (none where a topic has no makers).
  E.withBosses = function (topicId, n, b) {
    var bs = E.bosses(topicId, b);
    return E.questions(topicId, n - bs.length).concat(bs);
  };
  // A fresh question like this one (for the “try one like it” correction).
  // Banks: a different question on the same topic, the least seen first.
  E.another = function (topicId, qn) {
    var t = E.topic(topicId), B = bossList(t);
    if (B && qn.boss !== undefined && B[qn.boss]) { for (var j = 0; j < 30; j++) { var bq = B[qn.boss](); if (bq.q !== qn.q) { bq.boss = qn.boss; return bq; } } }
    if (t && t.gen) { for (var i = 0; i < 30; i++) { var q = t.gen(); if (q.q !== qn.q) return q; } }
    var pool = shuffle(E.pool(topicId).filter(function (x) { return x.q + '|' + x.a !== qn.q + '|' + qn.a; }))
      .sort(function (x, y) { return seenCount(x.key) - seenCount(y.key); });
    if (pool.length) { var b = pool[0]; markSeen(b.key); return { kind: 'choice', q: b.q, opts: shuffle(b.opts), a: b.a, steps: b.steps, key: b.key }; }
    return { kind: qn.kind, q: qn.q, opts: shuffle(qn.opts || []), a: qn.a, steps: qn.steps };
  };
  // Where the mistake starts in a sentence: as a whole word, so the “a” in
  // “I ate a apple” is the article, not the a inside “ate”.
  E.findBad = function (s, bad, strict) {
    var from = 0, at;
    while ((at = s.indexOf(bad, from)) >= 0) {
      var b = s.charAt(at - 1), a = s.charAt(at + bad.length);
      if (!/[A-Za-z0-9’']/.test(b) && !/[A-Za-z0-9]/.test(a)) return at;
      from = at + 1;
    }
    return strict ? -1 : s.indexOf(bad);
  };
  // Every choice question a bank topic has: its bank, plus questions made
  // from its Mistake Detective sentences (which is correct?), its flash
  // cards that offer choices (“___ Friday (at / on / in)”) and its key
  // ideas (which is true?). About 25–30 per topic, so practice, the game
  // and the Mastery Check don't keep asking the same ten.
  var POOLS = {};
  E.pool = function (topicId) {
    if (POOLS[topicId]) return POOLS[topicId];
    var t = E.topic(topicId), out = [], have = {}, pre = E.CHALLENGE ? 'h' : '';
    if (!t) return out;
    function add(q, opts, a, why, src) {
      opts = opts.filter(function (o, i) { return o && opts.indexOf(o) === i; });
      if (opts.length < 2 || opts.indexOf(a) === -1 || have[q + '|' + a]) return;
      have[q + '|' + a] = 1;
      out.push({ q: q, opts: opts, a: a, steps: why ? [why] : [], key: topicId + ':' + pre + src + ':' + out.length });
    }
    (t.bank || []).forEach(function (b, i) { add(b.q, b.opts.slice(), b.a, b.why, 'b' + i); });
    // Only Language topics, and only where the mistake is one whole word
    // or phrase that appears once, so the corrected sentence reads right.
    if (t.subject === 'lang' && !t.noDetectiveQs) (t.detective || []).forEach(function (d, i) {
      var at = E.findBad(d.s, d.bad, true);
      if (!d.good || at < 0 || d.s.indexOf(d.bad, at + 1) >= 0) return;
      var fixedS = d.s.slice(0, at) + d.good + d.s.slice(at + d.bad.length);
      if (/\b(\w+)\s+\1\b/i.test(fixedS)) return;
      add('Which sentence is correct?', [fixedS, d.s], fixedS, d.why, 'd' + i);
    });
    // Hard level with a full hard bank: hard questions only, so skip the
    // flash-card and true-or-false questions built from the basics.
    var hardOnly = E.CHALLENGE && t.hard && t.hard.bank && t.hard.bank.length >= 10;
    if (!hardOnly) (t.flash || []).forEach(function (f, i) {
      var m = /^(.*?)\s*\(([^()]+\/[^()]+)\)\s*$/.exec(f[0]);
      if (!m) return;
      var opts = m[2].split('/').map(function (x) { return x.trim(); });
      if (opts.indexOf(String(f[1]).trim()) === -1) return;
      add('Choose the right word: “' + m[1].trim() + '”', opts, String(f[1]).trim(), '', 'f' + i);
    });
    var ideas = hardOnly ? { yes: [], no: [] } : t.ideas || { yes: [], no: [] };
    ideas.no.forEach(function (no, j) {
      ideas.yes.forEach(function (yes, i) {
        if ((i + j) % 2) return; // about half the pairs, so ideas don't crowd out the rest
        add('Which of these is true?', [yes, no], yes, 'The other one is a common mistake: “' + no + '” is not right.', 'i' + i + '-' + j);
      });
    });
    return (POOLS[topicId] = out);
  };
  // Which bank questions this Riser has seen, and how often (kept on the
  // device, so the next activity starts with ones they haven't had).
  var SEEN = null;
  function seenMap() {
    if (SEEN) return SEEN;
    try { SEEN = JSON.parse((typeof localStorage !== 'undefined' && localStorage.getItem('hl-seen')) || '{}') || {}; } catch (e) { SEEN = {}; }
    return SEEN;
  }
  function seenCount(k) { return seenMap()[k] || 0; }
  function markSeen(k) {
    var m = seenMap(); m[k] = (m[k] || 0) + 1;
    try { if (typeof localStorage !== 'undefined') localStorage.setItem('hl-seen', JSON.stringify(m)); } catch (e) {}
  }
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
      var at = E.findBad(d.s, d.bad);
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
  E.MASTERY = E.MASTERY || { n: 8, pass: 7 };
  // The pass mark for a check of `total` questions (7 of 8, 9 of 10).
  E.passMark = function (total) { return Math.ceil((total || E.MASTERY.n) * 0.875); };
  // Has this Mastery Check record ever been passed?
  E.passed = function (rec) {
    if (!rec) return false;
    if ((rec.attempts || []).some(function (a) { return a.total && a.score >= E.passMark(a.total); })) return true;
    return rec.best >= E.passMark(rec.total);
  };
  E.mastery = function (topicId) { return E.CHALLENGE ? E.withBosses(topicId, E.MASTERY.n, 2) : E.questions(topicId, E.MASTERY.n); };

  /* ---------- the plan & the meter ---------- */
  // How much a topic needs, by how big the gap is.
  E.NEEDS = {
    gap: { mins: 105, learn: 1, practise: 2, make: 1, check: 1, days: 2, label: 'Build it', icon: '🧱', line: 'A gap to build from the ground up' },
    nearly: { mins: 70, learn: 1, practise: 1, make: 1, check: 1, days: 1, label: 'Polish it', icon: '✨', line: 'Nearly there: make it rock solid' }
  };
  E.LIMITS = { minDays: 3, maxDays: 14, dayMin: 20, dayBig: 150, dayMax: 240, minTopics: 3 };

  // What each topic builds on, so a child's topics can be shown in the order
  // they're best learnt: the ones at the top help with the ones below. Only
  // an order to help them choose; nothing is required.
  E.BUILDS = {
    'm-place-value': [], 'm-indian-system': ['m-place-value'], 'm-roman': ['m-place-value'], 'm-shapes': [],
    'm-rational': ['m-integers', 'm-frac-ops'], 'm-sets': [], 'l-capitals': [], 'l-verbals': ['l-tenses'], 'w-notice': ['w-paragraphs'],
    'm-add-sub': ['m-place-value'], 'm-multiply': ['m-add-sub'], 'm-divide': ['m-multiply'],
    'm-bar-models': ['m-add-sub', 'm-multiply'], 'm-factors': ['m-multiply', 'm-divide'], 'm-frac-equiv': ['m-factors'],
    'm-frac-addsub': ['m-frac-equiv'], 'm-frac-multiply': ['m-frac-equiv'], 'm-decimals': ['m-place-value', 'm-frac-equiv'],
    'm-measure-time': ['m-multiply', 'm-decimals'], 'm-perimeter-area': ['m-multiply'], 'm-integers': ['m-add-sub'],
    'm-frac-ops': ['m-frac-addsub', 'm-frac-multiply'], 'm-decimal-ops': ['m-decimals', 'm-divide'],
    'm-percent': ['m-frac-multiply', 'm-decimals'], 'm-ratio': ['m-frac-equiv', 'm-divide'], 'm-exponents': ['m-factors'],
    'm-algebra': ['m-integers'], 'm-equations': ['m-algebra'], 'm-factorise': ['m-algebra', 'm-factors'],
    'm-simultaneous': ['m-equations'], 'm-linear-graphs': ['m-equations'], 'm-angles': ['m-add-sub'],
    'm-area-volume': ['m-perimeter-area'], 'm-pythagoras': ['m-exponents', 'm-angles'], 'm-data': ['m-divide', 'm-decimals'],
    'm-speed': ['m-ratio', 'm-decimal-ops'], 'm-probability': ['m-frac-equiv'],
    'l-parts-of-speech': [], 'l-spelling': [], 'l-vocabulary': [], 'l-pronouns': ['l-parts-of-speech'],
    'l-articles': ['l-parts-of-speech'], 'l-prepositions': ['l-parts-of-speech'], 'l-conjunctions': ['l-parts-of-speech'],
    'l-comparatives': ['l-parts-of-speech'], 'l-homophones': ['l-spelling'], 'l-tenses': ['l-parts-of-speech'],
    'l-agreement': ['l-tenses'], 'l-sentences': ['l-parts-of-speech'], 'l-punctuation': ['l-sentences'],
    'l-clauses': ['l-sentences', 'l-conjunctions'], 'l-conditionals': ['l-tenses', 'l-clauses'],
    'l-voice-speech': ['l-tenses', 'l-punctuation'], 'l-figurative': ['l-vocabulary'], 'l-reading-main': ['l-vocabulary'],
    'w-sentence-craft': ['l-sentences'], 'w-paragraphs': ['w-sentence-craft'], 'w-editing': ['w-sentence-craft', 'l-punctuation'],
    'w-narrative': ['w-paragraphs'], 'w-descriptive': ['w-paragraphs'], 'w-letters': ['w-paragraphs'],
    'w-informational': ['w-paragraphs'], 'w-persuasive': ['w-paragraphs'], 'w-summary': ['w-paragraphs', 'l-reading-main']
  };
  // The order topics are best learnt in, each after everything it builds on.
  E.SEQ = ['m-place-value', 'm-indian-system', 'm-roman', 'm-add-sub', 'm-multiply', 'm-divide', 'm-bar-models', 'm-factors', 'm-frac-equiv', 'm-frac-addsub',
    'm-frac-multiply', 'm-decimals', 'm-measure-time', 'm-perimeter-area', 'm-shapes', 'm-angles', 'm-area-volume', 'm-integers', 'm-frac-ops', 'm-rational',
    'm-decimal-ops', 'm-ratio', 'm-percent', 'm-exponents', 'm-algebra', 'm-equations', 'm-factorise', 'm-linear-graphs',
    'm-simultaneous', 'm-sets', 'm-data', 'm-probability', 'm-pythagoras', 'm-speed',
    'l-capitals', 'l-parts-of-speech', 'l-spelling', 'l-vocabulary', 'l-pronouns', 'l-articles', 'l-prepositions', 'l-conjunctions', 'l-comparatives',
    'l-homophones', 'l-tenses', 'l-agreement', 'l-verbals', 'l-sentences', 'l-punctuation', 'l-clauses', 'l-conditionals', 'l-voice-speech',
    'l-figurative', 'l-reading-main',
    'w-sentence-craft', 'w-paragraphs', 'w-editing', 'w-narrative', 'w-descriptive', 'w-letters', 'w-notice', 'w-informational', 'w-persuasive', 'w-summary'];
  // Topics that come (directly or further back) before this one.
  E.before = function (id, acc) {
    acc = acc || {};
    (E.BUILDS[id] || []).forEach(function (x) { if (!acc[x]) { acc[x] = 1; E.before(x, acc); } });
    return acc;
  };
  // A child's topic ids, foundations first; each with the ones on the same
  // list it builds on directly (`after`; empty = a good place to start).
  E.inOrder = function (ids) {
    var at = function (id) { var i = E.SEQ.indexOf(id); return i === -1 ? 999 : i; };
    var list = ids.slice().sort(function (a, b) { return at(a) - at(b); });
    return list.map(function (id) {
      var back = E.before(id), on = list.filter(function (x) { return x !== id && back[x]; });
      // Only the nearest: drop any that another one already builds on.
      return { id: id, after: on.filter(function (x) { return !on.some(function (y) { return y !== x && E.before(y)[x]; }); }) };
    });
  };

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
    // A plain checklist: what's done, what's missing. Each missing line has
    // one “Add” button in the meter. No hidden time target: the recipe
    // itself makes enough time.
    var checkOk = !need.check || (st.count.check >= 1 && st.checkDay >= st.lastDay);
    st.checks = [
      { stage: 'learn', label: 'Learn it', hint: 'Read & Get It or Watch & Catch', have: st.count.learn, need: need.learn, ok: st.count.learn >= need.learn },
      { stage: 'practise', label: need.practise > 1 ? 'Practise it ' + need.practise + ' times' : 'Practise it', hint: 'Practice Set, Beat the Clock, Mistake Detective or Flashcards', have: st.count.practise, need: need.practise, ok: st.count.practise >= need.practise },
      { stage: 'make', label: 'Use it', hint: t && t.subject === 'write' ? 'Write & Improve, or another way to use it' : 'Teach It Back, a Story/Song/Comic, a Mission or a Mind Map', have: st.count.make, need: need.make, ok: st.count.make >= need.make }
    ];
    if (need.check) st.checks.push({ stage: 'check', label: 'Mastery Check, on your last day for it', hint: 'The test that shows you’ve mastered it', have: st.count.check, need: 1, ok: checkOk, move: st.count.check >= 1 && !checkOk });
    if (need.days > 1) st.checks.push({ stage: 'days', label: 'Spread over ' + need.days + ' Learning Days', hint: 'Coming back to it on another day helps it stick', have: st.days.length, need: need.days, ok: st.days.length >= need.days });
    st.checks.forEach(function (c) {
      if (c.ok) return;
      var text = c.move ? 'Move the Mastery Check to your last day for this topic' : c.stage === 'days' ? 'Add an activity for it on another day'
        : c.stage === 'practise' && c.need - c.have > 1 ? 'Add ' + (c.need - c.have) + ' practice activities' : c.stage === 'check' ? 'Add the Mastery Check' : 'Add a way to ' + c.label.toLowerCase().replace(/ \d+ times$/, '');
      st.todo.push({ stage: c.stage, text: text, move: c.move });
    });
    st.done = st.checks.filter(function (c) { return c.ok; }).length;
    // Part-way counts part-way (1 of 2 practices = half a line).
    st.score = st.checks.reduce(function (n, c) { return n + (c.ok ? 1 : c.move ? 0.5 : Math.min(1, c.have / c.need) * 0.9); }, 0);
    st.ready = !st.todo.length;
    st.pct = st.ready ? Math.round(100 * Math.max(1, Math.min(1.5, st.mins / need.mins))) : Math.round(100 * st.score / st.checks.length);
    st.name = nm;
    return st;
  };

  function list(xs) { return xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1]; }
  // The encouraging line for a ready topic: what this mix of ways will do.
  E.praise = function (st) {
    var bits = [], w = st.ways, n = function (id) { return w[id] > 1 ? ' ×' + w[id] : ''; };
    var learn = ['read', 'watch'].filter(function (id) { return w[id]; }).map(function (id) { return window.HL_way(id).name + n(id); });
    var prac = ['practice', 'game', 'detective', 'flash'].filter(function (id) { return w[id]; }).map(function (id) { return window.HL_way(id).name + n(id); });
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
    if ((plan.topics || []).length < minTopics) issues.push({ text: 'Choose at least ' + minTopics + ' topic' + (minTopics > 1 ? 's' : '') + ' to work on (you have ' + (plan.topics || []).length + ').' });
    var used = (plan.days || []).filter(function (d) { return (d.items || []).length; });
    if (used.length < L.minDays) issues.push({ text: 'Plan at least ' + L.minDays + ' Learning Days (you have ' + used.length + ').' });
    if ((plan.days || []).length > L.maxDays) issues.push({ text: 'That’s more than ' + L.maxDays + ' days: keep it to the break.' });
    (plan.days || []).forEach(function (d, i) {
      var m = E.dayMins(d);
      if (m && !d.date) issues.push({ day: i, text: 'Choose a date for Day ' + (i + 1) + '.' });
      if (m > L.dayMax) issues.push({ day: i, text: 'Day ' + (i + 1) + ' is ' + E.fmtMins(m) + ': too long for one day. Move something to another day.' });
      else if (m > L.dayBig) big.push(i);
      (d.items || []).forEach(function (it) {
        if ((plan.topics || []).indexOf(it.topic) === -1) issues.push({ day: i, text: 'Day ' + (i + 1) + ' has an activity for a topic you didn’t choose.' });
      });
    });
    // Every line of every checklist counts the same, so each thing added
    // moves the meter.
    var lines = topics.reduce(function (s, t) { return s + t.checks.length; }, 0) + Math.max(0, minTopics - topics.length) * 4;
    var got = topics.reduce(function (s, t) { return s + t.score; }, 0);
    var planLines = [
      { key: 'topics', label: 'Choose at least ' + minTopics + ' topic' + (minTopics > 1 ? 's' : ''), ok: topics.length >= minTopics },
      { key: 'days', label: 'Use at least ' + L.minDays + ' Learning Days', ok: used.length >= L.minDays },
      { key: 'dates', label: 'Pick a date for every Learning Day', ok: used.length > 0 && used.every(function (d) { return d.date; }) },
      { key: 'long', label: 'No day longer than ' + E.fmtMins(L.dayMax), ok: !(plan.days || []).some(function (d) { return E.dayMins(d) > L.dayMax; }) }
    ];
    lines += planLines.length; got += planLines.filter(function (x) { return x.ok; }).length;
    var pct = topics.length ? Math.round(100 * got / lines) : 0;
    var ready = topics.length >= minTopics && topics.every(function (t) { return t.ready; }) && !issues.length;
    return { pct: ready ? 100 : Math.min(99, pct), ready: ready, topics: topics, issues: issues, plan: planLines, big: big, total: E.totalMins(plan), minTopics: minTopics };
  };

  // “Fill in my plan for me”: adds only what each topic is missing, in a
  // sensible order (learn and practise first, use it on a later day, the
  // Mastery Check last), spreading topics over the least busy days.
  // Never removes or moves anything the Riser already chose.
  E.DEFAULT_WAY = { learn: function (t) { return t.lesson && t.lesson.length ? 'read' : 'watch'; },
    practise: ['practice', 'game', 'detective', 'flash'],
    make: function (t) { return t.subject === 'write' ? 'write' : t.subject === 'lang' ? 'create' : 'teach'; } };
  E.autofill = function (plan, assigned) {
    var L = E.LIMITS, added = 0;
    plan.days = plan.days || [];
    while (plan.days.length < L.minDays) plan.days.push({ id: E.uid(), items: [] });
    function load(i) { return E.dayMins(plan.days[i]); }
    function freeDay(avoid, after) {
      var best = -1, bestM = Infinity;
      plan.days.forEach(function (d, i) {
        if (avoid.indexOf(i) !== -1 || i < after) return;
        var m = load(i); if (m < bestM) { bestM = m; best = i; }
      });
      if (best === -1 || bestM > L.dayBig) { if (plan.days.length >= L.maxDays) return Math.max(after, 0); plan.days.push({ id: E.uid(), items: [] }); best = plan.days.length - 1; }
      return best;
    }
    function placeCheck(id) {
      // The Mastery Check goes on the last day this topic is worked on.
      var last = E.topicStatus(plan, assigned, id).lastDay, had = null;
      plan.days.forEach(function (d) { d.items = d.items.filter(function (it) { if (it.topic === id && it.way === 'check' && !had) { had = it; return false; } return true; }); });
      plan.days[Math.max(last, 0)].items.push(had || { id: E.uid(), topic: id, way: 'check' });
      if (!had) added++;
    }
    function put(di, topic, way) { plan.days[di].items.push({ id: E.uid(), topic: topic, way: way }); added++; }
    var nT = Math.max(1, (plan.topics || []).length);
    (plan.topics || []).forEach(function (id) {
      var t = E.topic(id); if (!t) return;
      var ways = E.waysFor(t).map(function (w) { return w.id; });
      var st = E.topicStatus(plan, assigned, id), need = st.need;
      // How many days this topic is spread over: what it needs, and more
      // when there are only a few topics, so the plan uses enough days.
      var k = nT < L.minDays ? L.minDays : Math.max(need.days, 1);
      var ds = st.days.slice().sort(function (a, b) { return a - b; });
      while (ds.length < k) ds.push(freeDay(ds, 0));
      ds.sort(function (a, b) { return a - b; });
      var A = ds[0], B = ds[Math.min(1, ds.length - 1)], C = ds[ds.length - 1];
      if (st.count.learn < need.learn) { var lw = E.DEFAULT_WAY.learn(t); put(A, id, ways.indexOf(lw) !== -1 ? lw : 'watch'); }
      var pw = E.DEFAULT_WAY.practise.filter(function (w) { return ways.indexOf(w) !== -1 && !st.ways[w]; });
      for (var j = st.count.practise; j < need.practise; j++) put(j === 0 && k < 3 ? A : B, id, pw[j] || 'practice');
      if (st.count.make < need.make) { var mw = E.DEFAULT_WAY.make(t); put(C, id, ways.indexOf(mw) !== -1 ? mw : 'teach'); }
      if (need.check) placeCheck(id);
    });
    // Still fewer days than the plan needs (a single topic that was
    // nearly done already): an extra practice on an empty day.
    var guard = 0;
    while (plan.days.filter(function (d) { return d.items.length; }).length < L.minDays && (plan.topics || []).length && guard++ < 5) {
      var empty = plan.days.map(function (d, i) { return d.items.length ? -1 : i; }).filter(function (i) { return i >= 0; })[0];
      if (empty === undefined) { plan.days.push({ id: E.uid(), items: [] }); empty = plan.days.length - 1; }
      var tid = plan.topics[guard % plan.topics.length], tt = E.topic(tid);
      if (!tt) break;
      var tw = E.waysFor(tt).map(function (w) { return w.id; });
      put(empty, tid, ['flash', 'game', 'detective', 'practice'].filter(function (w) { return tw.indexOf(w) !== -1; })[0] || 'watch');
      if (E.topicStatus(plan, assigned, tid).need.check) placeCheck(tid);
    }
    return added;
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
    return E.items(plan).some(function (x) { return x.item.topic === topicId && x.item.way === 'check' && E.passed(w[x.item.id]); });
  };

  /* ---------- dates: Learning Days happen on days the Riser chooses ---------- */
  // The break: staff can set start/end on holiday-gaps; otherwise these.
  E.WINDOW = { start: '2026-12-18', end: '2027-01-04' };
  E.window = function (gaps) {
    return { start: (gaps && gaps.start) || E.WINDOW.start, end: (gaps && gaps.end) || E.WINDOW.end };
  };
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  E.iso = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  E.today = function () { return E.iso(new Date()); };
  E.parseDate = function (iso) { var p = String(iso).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  // Every date of the break, as 'YYYY-MM-DD'.
  E.dates = function (win) {
    var out = [], d = E.parseDate(win.start), end = E.parseDate(win.end);
    for (var k = 0; d <= end && k < 60; k++) { out.push(E.iso(d)); d.setDate(d.getDate() + 1); }
    return out;
  };
  E.fmtDate = function (iso, long) {
    if (!iso) return '';
    return E.parseDate(iso).toLocaleDateString('en-GB', long ? { weekday: 'long', day: 'numeric', month: 'long' } : { weekday: 'short', day: 'numeric', month: 'short' });
  };

  /* ---------- how well a topic is going (from the work, not the plan) ---------- */
  // Levels for a topic. Mastered only ever comes from the Mastery Check.
  E.LEVELS = {
    mastered: { icon: '🏆', name: 'Mastered', line: 'Passed the Mastery Check: right on your own, every time.', color: '#c58a12' },
    confident: { icon: '⭐', name: 'Confident', line: '80% or more right first time. Ready for the Mastery Check.', color: '#2e7d46' },
    practising: { icon: '🔧', name: 'Practising', line: 'You can do it, but mistakes still slip in (50–79%).', color: '#2f7d9a' },
    starting: { icon: '🌱', name: 'Starting', line: 'Still learning the idea: under half right first time.', color: '#9a6a1c' },
    none: { icon: '⚪', name: 'Not started', line: 'No marked work on this topic yet.', color: '#7d8c99' }
  };
  // One activity's result, from its score.
  E.result = function (score, total) {
    if (!total) return null;
    var p = score / total;
    if (p >= 0.9) return { key: 'excellent', icon: '🌟', name: 'Excellent', line: 'Nearly everything right first time.' };
    if (p >= 0.75) return { key: 'strong', icon: '💪', name: 'Strong', line: 'Most right first time: just a few slips.' };
    if (p >= 0.5) return { key: 'getting', icon: '🔧', name: 'Getting there', line: 'About half right first time: look at the ones you missed.' };
    return { key: 'more', icon: '🌱', name: 'Needs more practice', line: 'Go back over the lesson, then try another practice.' };
  };
  // The Mastery Check is pass or not: its own names.
  E.resultFor = function (way, score, total) {
    if (way !== 'check' || !total) return E.result(score, total);
    return score >= E.passMark(total) ? { key: 'excellent', icon: '🏆', name: 'Mastered', line: 'Passed the Mastery Check.' }
      : { key: 'getting', icon: '🔁', name: 'Another go needed', line: 'A Fix-up Practice, then a fresh Mastery Check.' };
  };
  E.topicLevel = function (plan, work, topicId) {
    if (E.mastered(plan, work, topicId)) return 'mastered';
    var w = (work && work.items) || {}, got = 0, tot = 0;
    E.items(plan).forEach(function (x) {
      if (x.item.topic !== topicId) return;
      var r = w[x.item.id];
      if (!r || !r.attempts || !r.attempts.length) return;
      var last = r.attempts[r.attempts.length - 1];
      if (last.total) { got += last.score; tot += last.total; }
    });
    if (!tot) return 'none';
    var p = got / tot;
    return p >= 0.8 ? 'confident' : p >= 0.5 ? 'practising' : 'starting';
  };

  /* ---------- plan vs progress ---------- */
  // Each dated day: done / partly / missed (date gone, not finished) / today / planned.
  E.track = function (plan, work, today) {
    today = today || E.today();
    var w = (work && work.items) || {}, days = [], planned = 0, doneBy = 0, ahead = 0, missedDays = 0;
    (plan.days || []).forEach(function (d, i) {
      if (!(d.items || []).length) return;
      var done = d.items.filter(function (it) { return w[it.id] && w[it.id].done; }).length, total = d.items.length;
      var state = done === total ? 'done' : !d.date ? 'nodate' : d.date < today ? 'missed' : d.date === today ? 'today' : 'planned';
      if (d.date && d.date < today) { planned += total; doneBy += done; if (done < total) missedDays++; }
      else if (d.date && d.date >= today) ahead += done;
      days.push({ i: i, date: d.date || '', done: done, total: total, mins: E.dayMins(d), state: state });
    });
    var behind = planned - doneBy, all = E.progress(plan, work);
    var overall = all.done === all.total && all.total ? { key: 'finished', icon: '🏁', name: 'Finished!', line: 'Every activity on the map is done.' }
      : behind > 0 ? (behind <= 2 && missedDays <= 1
        ? { key: 'slightly', icon: '🟡', name: 'A little behind', line: behind + ' activit' + (behind > 1 ? 'ies' : 'y') + ' from earlier days still to do. Catch up, or move that day to a new date.' }
        : { key: 'behind', icon: '🔴', name: 'Behind', line: behind + ' activities from ' + missedDays + ' earlier day' + (missedDays > 1 ? 's' : '') + ' still to do. Move those days to new dates so the plan still fits the break.' })
      : !all.done && !planned && days.length ? (function () {
        var first = days.map(function (d) { return d.date; }).filter(Boolean).sort()[0];
        return { key: 'soon', icon: '🗓️', name: first ? 'Starts ' + E.fmtDate(first) : 'Not started yet', line: first ? 'The first Learning Day is ' + E.fmtDate(first, true) + '.' : 'No Learning Day has a date yet.' };
      })()
      : ahead > 0 ? { key: 'ahead', icon: '🚀', name: 'Ahead of plan', line: ahead + ' activit' + (ahead > 1 ? 'ies' : 'y') + ' done before the planned day.' }
      : { key: 'ontrack', icon: '🟢', name: 'On track', line: 'Everything planned up to today is done.' };
    return { days: days, overall: overall, behind: Math.max(0, behind), ahead: ahead };
  };

  /* ---------- results: how well it's going, not just how much ---------- */
  // From the latest marked activities (right first time). Topics whose last
  // two marked activities were both under half right are named.
  E.results = function (plan, work) {
    var log = ((work && work.log) || []).filter(function (e) { return e.total; });
    if (!log.length) return { key: 'none', icon: '⚪', name: 'No results yet', line: 'Results show here after the first marked activity.', pct: null, weak: [] };
    var last = log.slice(-6), got = 0, tot = 0;
    last.forEach(function (e) { got += e.score; tot += e.total; });
    var pct = Math.round(got / tot * 100), byTopic = {};
    log.forEach(function (e) { (byTopic[e.topic] = byTopic[e.topic] || []).push(e.score / e.total); });
    var weak = Object.keys(byTopic).filter(function (id) {
      var r = byTopic[id].slice(-2);
      return r.length === 2 && r[0] < 0.5 && r[1] < 0.5 && !E.mastered(plan, work, id);
    }).map(function (id) { var t = E.topic(id); return t ? t.name : id; });
    var base = pct >= 75 ? { key: 'strong', icon: '💪', name: 'Strong results' } : pct >= 50 ? { key: 'steady', icon: '🔧', name: 'Steady results' } : { key: 'hard', icon: '🌱', name: 'Finding it hard' };
    base.line = pct + '% right first time in the last ' + last.length + ' marked activit' + (last.length > 1 ? 'ies' : 'y') + '.' + (weak.length ? ' Finding ' + weak.join(', ') + ' hard.' : '');
    if (weak.length && base.key === 'strong') { base.key = 'steady'; base.icon = '🔧'; base.name = 'Mostly strong'; }
    base.pct = pct; base.weak = weak;
    return base;
  };
  // Learning Days moved to a new date after the plan was sent.
  E.moves = function (plan) {
    return (plan.days || []).filter(function (d) { return d.moved; }).map(function (d) {
      return { i: plan.days.indexOf(d), from: d.firstDate, to: d.date, n: d.moved, at: d.movedAt || '' };
    });
  };
  // How a topic's mastery came: which try, and the score.
  E.masteryHow = function (plan, work, topicId) {
    var w = (work && work.items) || {}, out = null;
    E.items(plan).forEach(function (x) {
      if (out || x.item.topic !== topicId || x.item.way !== 'check') return;
      var rec = w[x.item.id]; if (!rec) return;
      (rec.attempts || []).some(function (a, i) {
        if (a.total && a.score >= E.passMark(a.total)) { out = { tries: i + 1, score: a.score, total: a.total, at: a.at }; return true; }
      });
      if (!out && E.passed(rec)) out = { tries: rec.tries || 1, score: rec.best, total: rec.total, at: rec.at };
    });
    return out;
  };
  E.ordinal = function (n) { return n + (n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th'); };
  E.masteryLine = function (h) { return h ? (h.tries === 1 ? 'first try' : E.ordinal(h.tries) + ' try') + ' (' + h.score + '/' + h.total + ')' : ''; };
  // What a family should hear about, newest first: each Learning Day as it
  // comes, days moved, topics mastered.
  E.highlights = function (plan, work, today) {
    today = today || E.today();
    var w = (work && work.items) || {}, out = [];
    (plan.days || []).forEach(function (d, i) {
      if (!(d.items || []).length || !d.date || d.date > today) return;
      var done = d.items.filter(function (it) { return w[it.id] && w[it.id].done; }).length, total = d.items.length, day = E.fmtDate(d.date);
      var h = d.date === today
        ? { icon: '📅', text: 'Today is a Learning Day: ' + done + ' of ' + total + ' done so far.' }
        : done === total ? { icon: '✅', text: day + ': Learning Day done (' + total + ' of ' + total + ').' }
        : done ? { icon: '🟡', text: day + ': ' + done + ' of ' + total + ' done.' }
        : { icon: '⚠️', text: day + ': this Learning Day didn’t happen.', warn: true };
      h.at = d.date + 'T23:59'; out.push(h);
    });
    E.moves(plan).forEach(function (m) {
      out.push({ icon: '🔁', at: m.at || '', warn: m.n > 1, text: 'Day ' + (m.i + 1) + ' moved from ' + E.fmtDate(m.from) + ' to ' + E.fmtDate(m.to) + (m.n > 1 ? ' (moved ' + m.n + ' times).' : '.') });
    });
    (plan.topics || []).forEach(function (id) {
      var h = E.masteryHow(plan, work, id), t = E.topic(id);
      if (h && t) out.push({ icon: '🏆', at: h.at || '', text: t.name + ' mastered on the ' + E.masteryLine(h) + '.' });
    });
    return out.sort(function (a, b) { return a.at < b.at ? 1 : a.at > b.at ? -1 : 0; });
  };

  /* ---------- checking a typed calculation, exactly ---------- */
  // Risers type the real working from a mission, a lesson they taught or
  // their mind map: "3/4 + 1/2 = 5/4", "35% of 80 = 28", "1 1/2 × 4 = 6",
  // "(12 + 8) ÷ 4 = 5", "2^5 = 32". Every "=" part must equal the first.
  function R(p, q) { if (q < 0) { p = -p; q = -q; } var g = gcd(p, q); return { p: p / g, q: q / g }; }
  function radd(a, b) { return R(a.p * b.q + b.p * a.q, a.q * b.q); }
  function rmul(a, b) { return R(a.p * b.p, a.q * b.q); }
  function rdiv(a, b) { if (!b.p) throw new Error('÷0'); return R(a.p * b.q, a.q * b.p); }
  function fromDec(str) { var parts = str.split('.'), dp = parts[1] ? parts[1].length : 0, q = Math.pow(10, dp); return R(Math.round(parseFloat(str) * q), q); }
  function clean(side) {
    return String(side).replace(/(\d),(?=\d{3}\b)/g, '$1').replace(/[−–—]/g, '-').replace(/[×✕✖·*]/g, '×').replace(/[÷]/g, '÷')
      .replace(/\b(rs\.?|inr|cm2|cm²|m²|cm3|cm³|km|cm|mm|ml|kg|g|m|l|min|mins|hrs?|h|s|°)(?![a-z])/gi, ' ').replace(/[₹$°]/g, ' ')
      .replace(/(\d)\s*[xX]\s*(?=[\d(])/g, '$1×').replace(/\bof\b/gi, '×').replace(/π|\bpi\b/gi, 'π').trim();
  }
  function tokens(side) {
    var s = clean(side), out = [], m, re = /\s*(?:(\d+)\s+(\d+)\/(\d+)(?!\d)|(\d+)\/(\d+)(?![\d.])|(\d+\.\d+|\.\d+|\d+)|(π)|([+\-×÷\/()^%]))/y;
    re.lastIndex = 0;
    while (re.lastIndex < s.length) {
      var at = re.lastIndex; m = re.exec(s);
      if (!m) { if (/^\s*$/.test(s.slice(at))) break; throw new Error('Not sure what “' + s.slice(at).trim().split(/\s/)[0] + '” means'); }
      // A typed fraction (3/4, with no spaces) is one number, so 1 1/2 ÷ 3/4 = 2.
      if (m[1]) { if (+m[3] === 0) throw new Error('A fraction can’t have 0 at the bottom'); out.push({ n: radd(R(+m[1], 1), R(+m[2], +m[3])) }); }
      else if (m[4]) { if (+m[5] === 0) throw new Error('A fraction can’t have 0 at the bottom'); out.push({ n: R(+m[4], +m[5]), frac: true }); }
      else if (m[6]) out.push({ n: m[6].indexOf('.') >= 0 ? fromDec(m[6].charAt(0) === '.' ? '0' + m[6] : m[6]) : R(+m[6], 1), dec: m[6].indexOf('.') >= 0 ? m[6].split('.')[1].length : 0 });
      else if (m[7]) out.push({ n: R(355, 113), pi: true });
      else out.push({ op: m[8] });
    }
    return out;
  }
  function evalSide(side) {
    var t = tokens(side), i = 0, ops = t.filter(function (x) { return x.frac; }).length, pi = false;
    function peek() { return t[i] && t[i].op; }
    function expr() { var v = term(); while (peek() === '+' || peek() === '-') { var o = t[i++].op; ops++; var r = term(); v = o === '+' ? radd(v, r) : radd(v, R(-r.p, r.q)); } return v; }
    function term() { var v = unary(); while (peek() === '×' || peek() === '÷' || peek() === '/') { var o = t[i++].op; ops++; var r = unary(); v = o === '×' ? rmul(v, r) : rdiv(v, r); } return v; }
    function unary() { if (peek() === '-') { i++; var v = unary(); return R(-v.p, v.q); } if (peek() === '+') { i++; return unary(); } return power(); }
    function power() {
      var v = post();
      if (peek() === '^') { i++; ops++; var e = post(); if (e.q !== 1 || Math.abs(e.p) > 12) throw new Error('Powers up to 12 only'); var r = R(1, 1); for (var k = 0; k < Math.abs(e.p); k++) r = rmul(r, v); v = e.p < 0 ? rdiv(R(1, 1), r) : r; }
      return v;
    }
    function post() { var v = atom(); while (peek() === '%') { i++; ops++; v = rmul(v, R(1, 100)); } return v; }
    function atom() {
      var x = t[i++];
      if (!x) throw new Error('Something is missing');
      if (x.op === '(') { var v = expr(); if (peek() !== ')') throw new Error('A bracket isn’t closed'); i++; return v; }
      if (x.n) { if (x.pi) pi = true; return x.n; }
      throw new Error('“' + x.op + '” is in the wrong place');
    }
    var v = expr();
    if (i < t.length) throw new Error('Something after the end doesn’t fit');
    var dec = t.reduce(function (m2, x) { return Math.max(m2, x.dec || 0); }, 0);
    return { v: v, ops: ops, pi: pi, dec: dec, simple: t.length === 1 };
  }
  function show(r) {
    if (r.q === 1) return String(r.p);
    var d = r.p / r.q, txt = Math.abs(d - Math.round(d * 1000) / 1000) < 1e-12 ? String(Math.round(d * 1000) / 1000) : '';
    var whole = Math.trunc(r.p / r.q), rem = Math.abs(r.p % r.q);
    var frac = whole ? whole + ' ' + rem + '/' + r.q : r.p + '/' + r.q;
    return txt && r.q !== 2 && r.q !== 4 && r.q !== 3 ? txt : frac + (txt ? ' (= ' + txt + ')' : '');
  }
  // → { ok, near, note, value, parts } ; need: a RegExp the working must match (the topic's own idea)
  E.calc = function (line, need) {
    var raw = String(line || '').trim();
    if (!raw) return { ok: false, empty: true };
    var parts = raw.split('=').map(function (x) { return x.trim(); });
    if (parts.length < 2 || !parts[0] || !parts[parts.length - 1]) return { ok: false, note: 'Write the whole sum with its answer, like 3/4 + 1/2 = 5/4.' };
    var vals = [];
    try { parts.forEach(function (x) { vals.push(evalSide(x)); }); } catch (e) { return { ok: false, note: e.message + '. Use numbers and + − × ÷, like 35% of 80 = 28.' }; }
    if (!vals[0].ops) return { ok: false, note: 'Start with the calculation itself (with + − × ÷ or %), then = the answer.' };
    if (need && !need.re.test(parts[0])) return { ok: false, note: need.hint };
    for (var k = 1; k < vals.length; k++) {
      var a = vals[0].v, b = vals[k].v, same = a.p * b.q === b.p * a.q;
      if (!same) {
        // A rounded decimal answer, or π used as 3.14: close enough counts.
        var da = a.p / a.q, db = b.p / b.q, dp = vals[k].dec;
        var tol = vals[0].pi || vals[k].pi ? Math.abs(da) * 0.01 : dp ? 0.5 * Math.pow(10, -dp) + 1e-9 : 0;
        if (tol && Math.abs(da - db) <= tol) continue;
        var shown = vals[0].pi ? 'about ' + (Math.round(da * 100) / 100) : show(a);
        return { ok: false, wrongAt: k, value: shown, note: (k === 1 ? 'Not quite: ' : 'Step ' + k + ' doesn’t match: ') + parts[0] + ' = ' + shown + ', not ' + parts[k] + '.' };
      }
    }
    return { ok: true, value: vals[0].pi ? 'about ' + (Math.round(vals[0].v.p / vals[0].v.q * 100) / 100) : show(vals[0].v) };
  };
  // What a Maths topic's working must show, so the sums are about the topic.
  E.CALC_NEED = {
    'm-place-value': { re: /\d{4}|\d{1,3}(,\d{3})+/, hint: 'Use a number with at least 4 digits (this topic is about big numbers).', ex: '45,000 + 3,200 = 48,200' },
    'm-add-sub': { re: /[+\-−–]/, hint: 'Use adding or taking away (+ or −).', ex: '1,250 - 475 = 775' },
    'm-multiply': { re: /[×xX*]/, hint: 'Use multiplying (×).', ex: '24 × 15 = 360' },
    'm-divide': { re: /÷/, hint: 'Use dividing (÷).', ex: '144 ÷ 12 = 12' },
    'm-frac-equiv': { re: /\d\s*\/\s*\d/, hint: 'Use a fraction, like 3/4.', ex: '3/4 = 6/8' },
    'm-frac-addsub': { re: /\d\s*\/\s*\d.*[+\-−–]|[+\-−–].*\d\s*\/\s*\d/, hint: 'Add or take away fractions, like 2/3 + 1/4.', ex: '2/3 + 1/4 = 11/12' },
    'm-frac-multiply': { re: /\d\s*\/\s*\d.*[×xX*]|[×xX*].*\d\s*\/\s*\d/, hint: 'Multiply with a fraction, like 3/5 × 20.', ex: '3/5 × 20 = 12' },
    'm-frac-ops': { re: /\d\s*\/\s*\d/, hint: 'Use fractions, like 1 1/2 ÷ 3/4.', ex: '1 1/2 ÷ 3/4 = 2' },
    'm-decimals': { re: /\d\.\d/, hint: 'Use a decimal, like 2.75.', ex: '2.75 + 1.5 = 4.25' },
    'm-decimal-ops': { re: /\d\.\d/, hint: 'Use a decimal, like 0.6 × 4.5.', ex: '0.6 × 4.5 = 2.7' },
    'm-percent': { re: /%/, hint: 'Use a percentage, like 15% of 240.', ex: '15% of 240 = 36' },
    'm-integers': { re: /(^|[^\d\s)]\s*|\(\s*)-\s*\d|^\s*-/, hint: 'Use a negative number, like −8 + 5.', ex: '-8 + 5 = -3' },
    'm-exponents': { re: /\^/, hint: 'Use a power, like 2^5 (type ^ for “to the power of”).', ex: '2^5 = 32' },
    'm-factors': { re: /[×÷]|[xX*]/, hint: 'Show a multiplication or division, like 36 ÷ 4 = 9.', ex: '36 ÷ 4 = 9' },
    'm-measure-time': { re: /[×÷]|[xX*]/, hint: 'Show a conversion with × or ÷, like 2.5 × 60 = 150 (hours to minutes).', ex: '2.5 × 60 = 150' },
    'm-perimeter-area': { re: /[×xX*+]/, hint: 'Show the area or perimeter sum, like 8 × 5 = 40.', ex: '2 × (8 + 5) = 26' },
    'm-ratio': { re: /[×÷\/]|[xX*]/, hint: 'Share or scale with the ratio, like 60 ÷ 5 × 2 = 24.', ex: '60 ÷ 5 × 2 = 24' },
    'm-algebra': { re: /[×xX*]/, hint: 'Put a number in place of the letter, like 3 × 4 + 5 = 17.', ex: '3 × 4 + 5 = 17' },
    'm-equations': { re: /[×xX*÷]/, hint: 'Check a solution by putting it back in, like 3 × 5 - 4 = 11.', ex: '3 × 5 - 4 = 11' },
    'm-angles': { re: /\b(180|360|90)\b/, hint: 'Start from an angle fact (180, 360 or 90), like 180 - 65 - 40 = 75.', ex: '180 - 65 - 40 = 75' },
    'm-area-volume': { re: /[×xX*π]/, hint: 'Show the area or volume sum, like 3.14 × 5^2 = 78.5.', ex: '3.14 × 5^2 = 78.5' },
    'm-data': { re: /\+.*[÷\/]|[-−–]/, hint: 'Show a mean or range sum, like (4 + 6 + 8) ÷ 3 = 6.', ex: '(4 + 6 + 8) ÷ 3 = 6' },
    'm-bar-models': { re: /[+\-−–×÷]|[xX*]/, hint: 'Write the sum from your bar model, like 240 - 85 = 155.', ex: '48 ÷ 4 × 3 = 36' },
    'm-pythagoras': { re: /\^\s*2/, hint: 'Use squares (type ^2), like 6^2 + 8^2 = 100.', ex: '6^2 + 8^2 = 100' },
    'm-speed': { re: /[×÷\/]|[xX*]/, hint: 'Use speed, distance and time, like 150 ÷ 2.5 = 60.', ex: '150 ÷ 2.5 = 60' },
    'm-probability': { re: /\d\s*\/\s*\d/, hint: 'Write a probability as a fraction sum, like 1 - 3/8 = 5/8.', ex: '1 - 3/8 = 5/8' },
    'm-simultaneous': { re: /[×xX*]/, hint: 'Check your x and y in an equation, like 2 × 4 + 3 = 11.', ex: '2 × 4 + 3 = 11' },
    'm-linear-graphs': { re: /[÷\/]|[×xX*]/, hint: 'Work out a gradient or a y value, like (10 - 4) ÷ (3 - 1) = 3.', ex: '(10 - 4) ÷ (3 - 1) = 3' },
    'm-indian-system': { re: /\d{6,}|\d{1,3}(,\d{3}){2,}/, hint: 'Use a number of a lakh or more, like 2500000 ÷ 100000 = 25 (lakh).', ex: '2500000 ÷ 100000 = 25' },
    'm-roman': { re: /\b(1000|500|100|50|10|5)\b\s*[+−–-]/, hint: 'Add or take away the Roman letter values, like 50 + 10 + 4 = 64 for LXIV.', ex: '50 + 10 + 4 = 64' },
    'm-shapes': { re: /[×xX*÷]/, hint: 'Show a circle or solid sum, like 2 × 7 = 14 (radius to diameter).', ex: '2 × 7 = 14' },
    'm-rational': { re: /-\s*\d+\s*\/\s*\d|\d\s*\/\s*\d+\s*[+\-−–×÷]/, hint: 'Use rational numbers, like -3/4 + 1/2.', ex: '-3/4 + 1/2 = -1/4' },
    'm-sets': { re: /[+\-−–]/, hint: 'Count with the union rule, like 30 + 20 - 8 = 42.', ex: '30 + 20 - 8 = 42' },
    'm-factorise': { re: /\(/, hint: 'Check it with a number in place of x, like 3 × (2 × 4 + 3) = 33.', ex: '3 × (2 × 4 + 3) = 33' }
  };


  window.HL = E;
})();
