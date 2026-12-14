/* Holiday Learning Map — the Riser's page (term-3/holiday/).

   1. Plan: choose topics from their report (staff set them: holiday-gaps),
      fill Learning Days with activities (topic × way of learning), and
      watch the readiness meter. It won't send until every topic has what
      it needs to be mastered (holiday-engine.js E.meter).
   2. My Map: once sent, the days as cards; do them in any order, any
      day. The Mastery Check opens once a topic's other work is done.
   3. An activity (#do/<itemId>): runs that way of learning for that topic
      and marks it, with corrections, then saves it to holiday-work.

   ?preview=1 (staff): the Riser's view with sample topics; nothing saved.
   The pretend Riser (tester / Aarav) gets the sample topics too if staff
   haven't set any, so the whole thing can be tried end to end. */
(function () {
  var E = window.HL, app = document.getElementById('app');
  var params = new URLSearchParams(location.search);
  var PREVIEW = params.get('view') === 'staff' || params.get('preview') === '1';
  var SAMPLE = { topics: [{ id: 'm-frac-addsub', level: 'gap', must: true }, { id: 'm-decimals', level: 'nearly' }, { id: 'l-punctuation', level: 'gap' }, { id: 'w-paragraphs', level: 'gap' }, { id: 'l-tenses', level: 'nearly' }],
    strengths: ['Place value', 'Reading for the main idea', 'Times tables'], note: 'Sample topics, to try it out.' };
  var kid = window.EOT2_signedInKid && window.EOT2_signedInKid();
  if (!kid && !PREVIEW) { window.EOT2_leaveWithoutKid('index.html?view=staff', '../../index.html'); return; }
  if (!kid) kid = { slug: 'preview', name: 'Riser', group: 'group-00' };

  var S = { gaps: null, assigned: null, plan: null, work: null, review: null, saving: 0, failed: false };

  /* ---------- small helpers ---------- */
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  // Maths text: {3/4} as a stacked fraction, 2^5 as a power.
  function mt(s) {
    return esc(s).replace(/(\d*)\{(-?\d+)\/(\d+)\}/g, function (_, w, p, q) {
      return (w ? '<span class="hl-whole">' + w + '</span>' : '') + '<span class="hl-frac"><span>' + p + '</span><span>' + q + '</span></span>';
    }).replace(/([0-9a-z])\^(\d+)/gi, '$1<sup>$2</sup>').replace(/\n/g, '<br>');
  }
  function btn(cls, html, on) { var b = el('button', cls, html); b.type = 'button'; if (on) b.addEventListener('click', on); return b; }
  function day(iso) { return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); }
  function toast(msg, kind) {
    var t = el('div', 'hl-toast' + (kind ? ' is-' + kind : ''), esc(msg));
    document.body.appendChild(t);
    setTimeout(function () { t.classList.add('is-in'); }, 10);
    setTimeout(function () { t.classList.remove('is-in'); setTimeout(function () { t.remove(); }, 300); }, 2600);
  }
  function ring(pct, size, cls, inner) {
    var r = (size - 10) / 2, c = 2 * Math.PI * r, p = Math.max(0, Math.min(100, pct));
    return '<svg class="hl-ring ' + (cls || '') + '" width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '" aria-hidden="true">' +
      '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" class="hl-ring-bg"/>' +
      '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" class="hl-ring-fg" stroke-dasharray="' + c + '" stroke-dashoffset="' + c * (1 - p / 100) + '" transform="rotate(-90 ' + size / 2 + ' ' + size / 2 + ')"/>' +
      '<text x="50%" y="50%" dominant-baseline="central" text-anchor="middle">' + (inner === undefined ? Math.round(p) + '%' : inner) + '</text></svg>';
  }
  function confetti() {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var box = el('div', 'hl-confetti'); document.body.appendChild(box);
    var colors = ['#8fc63f', '#6450b5', '#e9a23b', '#2f7d9a', '#b2475e'];
    for (var i = 0; i < 70; i++) {
      var p = el('i'); p.style.left = Math.random() * 100 + '%'; p.style.background = colors[i % 5];
      p.style.animationDelay = Math.random() * 0.6 + 's'; p.style.transform = 'rotate(' + Math.random() * 360 + 'deg)';
      box.appendChild(p);
    }
    setTimeout(function () { box.remove(); }, 3200);
  }

  /* ---------- saving ---------- */
  var status = el('span', 'hl-save is-ok', 'Saved');
  function setStatus() {
    if (PREVIEW) { status.className = 'hl-save is-preview'; status.textContent = 'Preview: nothing is saved'; return; }
    status.className = 'hl-save ' + (S.failed ? 'is-err' : S.saving ? 'is-busy' : 'is-ok');
    status.textContent = S.failed ? 'Not saved: check your internet' : S.saving ? 'Saving…' : 'Saved';
  }
  var timers = {};
  function save(key, state, now) {
    if (PREVIEW) return Promise.resolve(true);
    clearTimeout(timers[key]);
    S.saving++; setStatus();
    return new Promise(function (resolve) {
      timers[key] = setTimeout(function () {
        window.eot2Save(kid.group, kid.slug, key, state).then(function (r) {
          S.saving = Math.max(0, S.saving - 1); S.failed = !r.ok; setStatus();
          try { window.eot2SaveLocal(key, kid.slug, state); } catch (e) {}
          resolve(r.ok);
        });
      }, now ? 0 : 600);
    });
  }
  function savePlan(now) { S.plan._u = new Date().toISOString(); return save('holiday-plan', S.plan, now); }
  function saveWork(now) { return save('holiday-work', S.work, now); }
  window.addEventListener('beforeunload', function (e) { if (S.saving) { e.preventDefault(); e.returnValue = ''; } });

  /* ---------- load ---------- */
  app.innerHTML = '<div class="hl-loading"><div class="hl-spin"></div><p>Opening your Learning Map…</p></div>';
  var loads = PREVIEW ? [Promise.resolve(null), Promise.resolve(null), Promise.resolve(null), Promise.resolve(null)] : [
    window.eot2Fetch('term-3', 'staff', 'holiday-gaps'),
    window.eot2Fetch(kid.group, kid.slug, 'holiday-plan'),
    window.eot2Fetch(kid.group, kid.slug, 'holiday-work'),
    window.eot2Fetch(kid.group, kid.slug, 'holiday-staff')
  ];
  Promise.all(loads).then(function (r) {
    S.gaps = (r[0] && r[0].state) || {};
    S.assigned = (S.gaps.kids || {})[kid.slug] || null;
    if (PREVIEW || (kid.slug === 'tester' && !(S.assigned && (S.assigned.topics || []).length))) { S.assigned = SAMPLE; S.gaps.open = true; }
    E.addCustom((S.assigned && S.assigned.custom) || []);
    S.plan = (r[1] && r[1].state) || (!PREVIEW && window.eot2LoadLocal('holiday-plan', kid.slug)) || E.blankPlan();
    S.work = (r[2] && r[2].state) || { items: {} };
    S.work.items = S.work.items || {};
    S.review = (r[3] && r[3].state) || { reviews: {} };
    // Staff reopened a sent plan: it can be changed and sent again.
    if (S.review.reopened && S.plan._submitted && (!S.plan._reopenSeen || S.plan._reopenSeen !== S.review.reopened)) {
      S.plan._reopenSeen = S.review.reopened; S.plan._submitted = null; savePlan(true);
    }
    // Topics staff took away since the plan was made.
    var have = ((S.assigned && S.assigned.topics) || []).map(function (t) { return t.id; });
    if (!S.plan._submitted) S.plan.topics = (S.plan.topics || []).filter(function (id) { return have.indexOf(id) !== -1 && E.topic(id); });
    window.addEventListener('hashchange', route);
    route();
  });

  function shell(title, sub, crumb) {
    app.innerHTML = '';
    if (crumb) app.appendChild(el('div', 'eot2-crumb', crumb));
    var head = el('header', 'hl-head');
    head.appendChild(el('div', '', '<p class="hl-eyebrow">December break · Term 3</p><h1>' + title + '</h1>' + (sub ? '<p class="hl-sub">' + sub + '</p>' : '')));
    head.appendChild(status); setStatus();
    app.appendChild(head);
  }

  function route() {
    var h = location.hash.replace(/^#/, '');
    window.scrollTo(0, 0);
    if (!S.gaps.open && !PREVIEW) closedView();
    else if (!S.assigned || !(S.assigned.topics || []).length) waitingView();
    else {
      var m = /^do\/(.+)$/.exec(h);
      if (m && S.plan._submitted) activity(m[1]);
      else if (S.plan._submitted && h !== 'plan') mapView();
      else planView();
    }
    if (!PREVIEW) {
      var line = el('p', 'hl-bugline', 'Something not working? ');
      line.appendChild(btn('', '🐞 Tell us', function () { if (window.RJ_reportBug) window.RJ_reportBug(); }));
      app.appendChild(line);
    }
  }

  function closedView() {
    shell('My Holiday Learning Map', '', '<a href="../index.html">&larr; Term 3</a>');
    app.appendChild(el('section', 'hl-empty', '<div class="hl-empty-art">🗺️</div><h2>Your map opens soon</h2><p>Over the December break you’ll plan how to close your learning gaps your way: which topics, how you learn them, and on which days. Your facilitators will open it when your report is ready.</p>'));
  }
  function waitingView() {
    shell('My Holiday Learning Map', '', '<a href="../index.html">&larr; Term 3</a>');
    app.appendChild(el('section', 'hl-empty', '<div class="hl-empty-art">📬</div><h2>Your topics are on their way</h2><p>Your facilitators are reading your assessment report and choosing the topics for your map. Check back soon!</p>'));
  }

  /* =================== 1. PLAN =================== */
  function planView() {
    var reopened = S.review && S.review.reopened;
    shell('My Holiday Learning Map', 'You choose what to work on, how you learn it, and when. The meter tells you when your plan is strong enough to master every topic.',
      '<a href="../index.html">&larr; Term 3</a>');
    if (reopened && !S.plan._submitted) app.appendChild(el('p', 'hl-banner', '✏️ Your facilitator opened your plan again so you can change it. Send it again when you’re done.' + (S.review.note ? ' <b>Note:</b> ' + esc(S.review.note) : '')));
    var grid = el('div', 'hl-plan');
    var main = el('div', 'hl-plan-main'), side = el('aside', 'hl-plan-side');
    grid.appendChild(main); grid.appendChild(side);
    app.appendChild(grid);
    main.appendChild(stepsBar());
    main.appendChild(reportCard());
    main.appendChild(daysCard());
    side.appendChild(meterCard());
    // Phones: the meter rides along at the bottom, and opens full.
    var dock = el('div', 'hl-dock');
    app.appendChild(dock);
    paintDock(dock);
  }

  function stepsBar() {
    var hasTopics = (S.plan.topics || []).length > 0, hasItems = E.items(S.plan).length > 0;
    var steps = [['Choose topics', hasTopics], ['Plan your days', hasItems], ['Send it in', !!S.plan._submitted]];
    return el('ol', 'hl-steps', steps.map(function (s, i) { return '<li class="' + (s[1] ? 'is-done' : '') + '"><span>' + (s[1] ? '✓' : i + 1) + '</span>' + s[0] + '</li>'; }).join(''));
  }

  function reportCard() {
    var a = S.assigned, sec = el('section', 'hl-card');
    sec.appendChild(el('div', 'hl-card-head', '<h2><span class="hl-num">1</span> What your report says</h2><p>Tap the topics you’ll work on. ' +
      (E.meter(S.plan, a).minTopics > 1 ? 'Choose at least ' + E.meter(S.plan, a).minTopics + '. ' : '') + 'Topics marked <b>Must do</b> are already in.</p>'));
    if ((a.strengths || []).length) sec.appendChild(el('div', 'hl-strengths', '<span class="hl-label">💪 You’re strong at</span>' + a.strengths.map(function (s) { return '<span class="hl-chip is-good">' + esc(s) + '</span>'; }).join('')));
    if (a.note) sec.appendChild(el('p', 'hl-note', '💬 ' + esc(a.note)));
    var groups = {};
    a.topics.forEach(function (x) { var t = E.topic(x.id); if (!t) return; (groups[t.subject] = groups[t.subject] || []).push(x); });
    ['math', 'lang', 'write'].forEach(function (sub) {
      if (!groups[sub]) return;
      var S2 = E.SUBJECTS[sub];
      sec.appendChild(el('h3', 'hl-subject', '<span style="background:' + S2.soft + ';color:' + S2.color + '">' + S2.icon + '</span>' + S2.name));
      var list = el('div', 'hl-topics');
      groups[sub].forEach(function (x) {
        var t = E.topic(x.id), on = S.plan.topics.indexOf(x.id) !== -1, must = !!x.must;
        if (must && !on) { S.plan.topics.push(x.id); on = true; savePlan(); }
        var used = E.items(S.plan).some(function (y) { return y.item.topic === x.id; });
        var card = btn('hl-topic' + (on ? ' is-on' : '') + (must ? ' is-must' : ''),
          '<span class="hl-topic-ico">' + t.icon + '</span><span class="hl-topic-text"><b>' + esc(t.name) + '</b><small>' +
          (x.level === 'nearly' ? '🟡 Nearly there' : '🔴 Gap to close') + ' · <span class="hl-nw">about ' + E.fmtMins(E.NEEDS[x.level === 'nearly' ? 'nearly' : 'gap'].mins) + '</span></small></span>' +
          (must ? '<em class="hl-must">Must do</em>' : '') + '<span class="hl-tick">' + (on ? '✓' : '+') + '</span>');
        card.setAttribute('aria-pressed', on);
        card.addEventListener('click', function () {
          if (must) { toast('This one is a must-do from your report.'); return; }
          if (on && used && !confirm('Take “' + t.name + '” off your map? Its activities on your Learning Days will be removed too.')) return;
          if (on) {
            S.plan.topics = S.plan.topics.filter(function (id) { return id !== x.id; });
            S.plan.days.forEach(function (d) { d.items = d.items.filter(function (it) { return it.topic !== x.id; }); });
          } else S.plan.topics.push(x.id);
          savePlan(); planView();
        });
        list.appendChild(card);
      });
      sec.appendChild(list);
    });
    return sec;
  }

  function daysCard() {
    var sec = el('section', 'hl-card');
    sec.appendChild(el('div', 'hl-card-head', '<h2><span class="hl-num">2</span> My Learning Days</h2><p>A Learning Day is <b>any</b> day you choose during the break. Day 2 doesn’t have to come straight after Day 1: just finish them all before school starts. Fill each day with activities: you choose the topic and how you learn it. The time adds up for you.</p>'));
    if (!S.plan.topics.length) { sec.appendChild(el('p', 'hl-hint', '👆 Choose your topics first.')); return sec; }
    var m = E.meter(S.plan, S.assigned);
    var grid = el('div', 'hl-days');
    S.plan.days.forEach(function (d, di) {
      var mins = E.dayMins(d), card = el('div', 'hl-day' + (mins > E.LIMITS.dayMax ? ' is-over' : m.big.indexOf(di) !== -1 ? ' is-big' : ''));
      var head = el('div', 'hl-day-head', '<h3>Day ' + (di + 1) + '</h3><span class="hl-pill">' + (mins ? '⏱ ' + E.fmtMins(mins) : 'Empty') + '</span>');
      if (S.plan.days.length > 1) head.appendChild(btn('hl-x', '✕', function () {
        if (d.items.length && !confirm('Remove Day ' + (di + 1) + ' and its ' + d.items.length + ' activit' + (d.items.length > 1 ? 'ies' : 'y') + '?')) return;
        S.plan.days.splice(di, 1); savePlan(); planView();
      })).setAttribute('aria-label', 'Remove Day ' + (di + 1));
      card.appendChild(head);
      if (mins > E.LIMITS.dayMax) card.appendChild(el('p', 'hl-day-warn', 'Too long for one day: move something to another day.'));
      else if (m.big.indexOf(di) !== -1) card.appendChild(el('p', 'hl-day-warn is-soft', 'A big day! Fine if you’re sure. Take breaks.'));
      var list = el('ul', 'hl-items');
      d.items.forEach(function (it, ii) {
        var w = window.HL_way(it.way), t = E.topic(it.topic); if (!w || !t) return;
        var li = el('li', 'hl-item hl-stage-' + w.stage);
        li.innerHTML = '<span class="hl-item-ico">' + w.icon + '</span><span class="hl-item-text"><b>' + esc(w.name) + '</b><small>' + esc(t.name) + '</small></span><span class="hl-item-mins">' + E.mins(it.way, it.topic) + 'm</span>';
        var more = btn('hl-item-more', '⋯', function (ev) { ev.stopPropagation(); itemMenu(di, ii, more); });
        more.setAttribute('aria-label', 'Move or remove');
        li.appendChild(more);
        list.appendChild(li);
      });
      card.appendChild(list);
      card.appendChild(btn('hl-add', '<span>＋</span> Add an activity', function () { addSheet(di); }));
      grid.appendChild(card);
    });
    sec.appendChild(grid);
    if (S.plan.days.length < E.LIMITS.maxDays) sec.appendChild(btn('hl-add-day', '＋ Add a Learning Day', function () {
      S.plan.days.push({ id: E.uid(), items: [] }); savePlan(); planView();
      var days = document.querySelectorAll('.hl-day'); if (days.length) days[days.length - 1].scrollIntoView({ behavior: 'smooth', block: 'center' });
    }));
    return sec;
  }

  function itemMenu(di, ii, anchor) {
    var old = document.querySelector('.hl-menu'); if (old) old.remove();
    var menu = el('div', 'hl-menu');
    S.plan.days.forEach(function (d, dj) {
      if (dj === di) return;
      menu.appendChild(btn('', 'Move to Day ' + (dj + 1), function () {
        var it = S.plan.days[di].items.splice(ii, 1)[0]; S.plan.days[dj].items.push(it); savePlan(); planView(); toast('Moved to Day ' + (dj + 1));
      }));
    });
    menu.appendChild(btn('is-danger', 'Remove', function () { S.plan.days[di].items.splice(ii, 1); savePlan(); planView(); }));
    document.body.appendChild(menu);
    var r = anchor.getBoundingClientRect();
    menu.style.top = Math.min(window.innerHeight - menu.offsetHeight - 10, r.bottom + 4) + window.scrollY + 'px';
    menu.style.left = Math.max(10, Math.min(window.innerWidth - menu.offsetWidth - 10, r.right - menu.offsetWidth)) + 'px';
    setTimeout(function () { document.addEventListener('click', function close(e) { if (!menu.contains(e.target)) { menu.remove(); document.removeEventListener('click', close); } }); }, 0);
  }

  // The add sheet: a topic, then a way. Ways the topic still needs are marked Suggested.
  function addSheet(di, topicId, stage) {
    var sheet = el('div', 'hl-sheet'), panel = el('div', 'hl-sheet-panel');
    sheet.appendChild(el('div', 'hl-sheet-bg')); sheet.appendChild(panel);
    function close() { sheet.classList.remove('is-in'); setTimeout(function () { sheet.remove(); }, 200); document.removeEventListener('keydown', key); }
    function key(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', key);
    sheet.firstChild.addEventListener('click', close);
    var pick = topicId || (S.plan.topics.length === 1 ? S.plan.topics[0] : null);
    function paint() {
      panel.innerHTML = '';
      var top = el('div', 'hl-sheet-top', '<div class="hl-sheet-grab"></div><h2>Add to Day ' + (di + 1) + '</h2>');
      top.appendChild(btn('hl-x', '✕', close)).setAttribute('aria-label', 'Close');
      panel.appendChild(top);
      panel.appendChild(el('p', 'hl-sheet-step', '<b>1</b> Which topic?'));
      var tl = el('div', 'hl-sheet-topics');
      S.plan.topics.forEach(function (id) {
        var t = E.topic(id), st = E.topicStatus(S.plan, S.assigned, id);
        var b = btn('hl-tchip' + (pick === id ? ' is-on' : ''), t.icon + ' ' + esc(t.name) + (st.ready ? ' <em class="is-ok">✓ ready</em>' : ' <em>' + st.pct + '%</em>'), function () { pick = id; stage = null; paint(); });
        tl.appendChild(b);
      });
      panel.appendChild(tl);
      if (!pick) return;
      var t = E.topic(pick), st = E.topicStatus(S.plan, S.assigned, pick);
      var missing = {}; st.todo.forEach(function (x) { if (!x.move) missing[x.stage] = 1; });
      // Opened from a "+ Add …" suggestion: suggest just that kind.
      if (stage && missing[stage]) { missing = {}; missing[stage] = 1; }
      // Only short on time (or days): more practice and making are what help most.
      if (!missing.learn && !missing.practise && !missing.make && !missing.check && (missing.time || missing.days)) { missing.practise = 1; missing.make = 1; }
      panel.appendChild(el('p', 'hl-sheet-step', '<b>2</b> How will you learn it?'));
      var ways = E.waysFor(t);
      ['learn', 'practise', 'make', 'check'].forEach(function (sg) {
        var ws = ways.filter(function (w) { return w.stage === sg; }); if (!ws.length) return;
        var info = window.HL_STAGES[sg];
        var group = el('div', 'hl-wgroup' + (stage === sg ? ' is-focus' : ''));
        group.appendChild(el('h4', '', '<span style="background:' + info.soft + ';color:' + info.color + '">' + info.name + '</span> ' + esc(info.line) + (missing[sg] ? ' <em class="hl-needed">Needed</em>' : '')));
        var row = el('div', 'hl-wrow');
        ws.forEach(function (w) {
          var has = st.ways[w.id] || 0, already = w.id === 'check' && has;
          var b = btn('hl-way' + (missing[sg] && !already ? ' is-suggested' : '') + (already ? ' is-disabled' : ''),
            '<span class="hl-way-ico">' + w.icon + '</span><b>' + esc(w.name) + '</b><span class="hl-way-mins">⏱ ' + E.mins(w.id, pick) + ' min</span><small>' + esc(w.line) + '</small>' +
            (has ? '<em class="hl-way-has">On your map ×' + has + '</em>' : ''), function () {
              if (already) { toast('There’s already a Mastery Check for this topic.'); return; }
              S.plan.days[di].items.push({ id: E.uid(), topic: pick, way: w.id });
              savePlan(); close(); planView();
              toast('Added to Day ' + (di + 1) + ': ' + w.name + ' (' + E.mins(w.id, pick) + ' min)', 'ok');
            });
          b.title = w.why;
          row.appendChild(b);
        });
        group.appendChild(row);
        panel.appendChild(group);
      });
      if (stage) { var f = panel.querySelector('.hl-wgroup.is-focus'); if (f) setTimeout(function () { f.scrollIntoView({ block: 'center' }); }, 50); }
    }
    paint();
    document.body.appendChild(sheet);
    setTimeout(function () { sheet.classList.add('is-in'); }, 10);
  }

  // Where should an activity go? The fullest day that still has room, or the first empty one.
  function suggestDay(topicId, stage) {
    var st = E.topicStatus(S.plan, S.assigned, topicId);
    if (stage === 'check') return Math.max(st.lastDay, 0);
    if (stage === 'days') { for (var i = 0; i < S.plan.days.length; i++) if (st.days.indexOf(i) === -1) return i; return S.plan.days.length - 1; }
    var best = 0, bestM = Infinity;
    S.plan.days.forEach(function (d, i) { var m = E.dayMins(d); if (m < bestM) { bestM = m; best = i; } });
    return best;
  }

  function meterBody(m) {
    var mood = E.mood(m), box = el('div', 'hl-meter is-' + mood.key);
    box.appendChild(el('div', 'hl-meter-top', ring(m.pct, 104, 'is-' + mood.key) + '<div><h2>' + mood.title + '</h2><p>' + mood.line + '</p><p class="hl-meter-total">⏱ ' + (m.total ? E.fmtMins(m.total) + ' over ' + S.plan.days.filter(function (d) { return d.items.length; }).length + ' days' : 'No activities yet') + '</p></div>'));
    var list = el('div', 'hl-mtopics');
    m.topics.forEach(function (st) {
      var t = E.topic(st.id);
      var row = el('div', 'hl-mtopic' + (st.ready ? ' is-ready' : ''));
      row.appendChild(el('div', 'hl-mtopic-head', '<span>' + t.icon + ' ' + esc(t.name) + '</span><b>' + (st.ready ? '✓' : st.pct + '%') + '</b>'));
      row.appendChild(el('div', 'hl-bar', '<i style="width:' + Math.min(100, st.pct) + '%"></i>'));
      if (st.ready) row.appendChild(el('p', 'hl-praise', esc(E.praise(st))));
      else {
        var todo = el('div', 'hl-todos');
        st.todo.forEach(function (x) {
          var b = btn('hl-todo', '+ ' + esc(x.text), function () {
            if (x.stage === 'time' || x.stage === 'days') addSheet(suggestDay(st.id, x.stage), st.id, null);
            else if (x.move) {
              // Put the Mastery Check on the last day this topic is worked on.
              var to = st.lastDay, moved = null;
              S.plan.days.forEach(function (d) { d.items = d.items.filter(function (y) { if (y.topic === st.id && y.way === 'check' && !moved) { moved = y; return false; } return true; }); });
              if (moved) { S.plan.days[to].items.push(moved); savePlan(); planView(); toast('Moved the Mastery Check to Day ' + (to + 1), 'ok'); }
            }
            else addSheet(suggestDay(st.id, x.stage), st.id, x.stage);
          });
          todo.appendChild(b);
        });
        row.appendChild(todo);
      }
      list.appendChild(row);
    });
    if (!m.topics.length) list.appendChild(el('p', 'hl-hint', 'Choose topics to see what each one needs.'));
    box.appendChild(list);
    if (m.issues.length) box.appendChild(el('ul', 'hl-issues', m.issues.map(function (x) { return '<li>' + esc(x.text) + '</li>'; }).join('')));
    var send = btn('hl-send' + (m.ready ? ' is-ready' : ''), m.ready ? '🚀 Send my plan' : '🔒 Send my plan', function () {
      if (!m.ready) { toast('Not yet: follow the + suggestions until the meter is full.'); return; }
      if (!confirm('Send your plan? After this you start the activities. (Your facilitator can open it again if you need to change it.)')) return;
      S.plan._submitted = new Date().toISOString();
      S.plan.history = (S.plan.history || []).concat([{ at: S.plan._submitted, mins: m.total, topics: S.plan.topics.slice() }]);
      savePlan(true).then(function (ok) {
        if (!ok && !PREVIEW) { S.plan._submitted = null; toast('Not sent: check your internet and try again.', 'err'); return; }
        confetti(); location.hash = 'map'; route();
      });
    });
    if (!m.ready) send.setAttribute('aria-disabled', 'true');
    box.appendChild(send);
    box.appendChild(el('p', 'hl-send-why', m.ready ? 'Your facilitators will see your plan as soon as you send it.' : 'The button unlocks when every topic is ready.'));
    return box;
  }
  function meterCard() { return meterBody(E.meter(S.plan, S.assigned)); }
  function paintDock(dock) {
    var m = E.meter(S.plan, S.assigned), mood = E.mood(m);
    dock.innerHTML = '';
    var bar = btn('hl-dock-bar is-' + mood.key, ring(m.pct, 44, 'is-' + mood.key) + '<span><b>' + mood.title + '</b><small>' + (m.ready ? 'Tap to send' : 'Tap to see what’s needed') + '</small></span><span class="hl-dock-up">⌃</span>', function () {
      var sheet = el('div', 'hl-sheet'), panel = el('div', 'hl-sheet-panel');
      sheet.appendChild(el('div', 'hl-sheet-bg')); sheet.appendChild(panel);
      var top = el('div', 'hl-sheet-top', '<div class="hl-sheet-grab"></div><h2>My readiness meter</h2>');
      function close() { sheet.remove(); }
      top.appendChild(btn('hl-x', '✕', close));
      panel.appendChild(top); panel.appendChild(meterBody(m));
      sheet.firstChild.addEventListener('click', close);
      panel.addEventListener('click', function (e) { if (e.target.closest('.hl-todo')) close(); });
      document.body.appendChild(sheet); setTimeout(function () { sheet.classList.add('is-in'); }, 10);
    });
    dock.appendChild(bar);
  }

  /* =================== 2. MY MAP =================== */
  function mapView() {
    var p = E.progress(S.plan, S.work);
    shell('My Holiday Learning Map', 'Do your Learning Days in any order, on any day you like. Just finish them all before school starts.', '<a href="../index.html">&larr; Term 3</a>');
    var hero = el('section', 'hl-hero');
    var mastered = S.plan.topics.filter(function (id) { return E.mastered(S.plan, S.work, id); });
    hero.innerHTML = ring(p.pct, 120, 'is-ready') + '<div><h2>' + (p.done === p.total ? 'You did it! 🎉' : p.done ? 'Keep going!' : 'Ready when you are') + '</h2>' +
      '<p><b>' + p.done + '</b> of ' + p.total + ' activities done · ' + E.fmtMins(p.mins) + ' of ' + E.fmtMins(p.totalMins) + '</p>' +
      '<div class="hl-badges">' + S.plan.topics.map(function (id) { var t = E.topic(id), ok = mastered.indexOf(id) !== -1; return '<span class="hl-badge' + (ok ? ' is-on' : '') + '" title="' + esc(t.name) + (ok ? ': mastered!' : '') + '">' + (ok ? '🏆' : t.icon) + '<small>' + esc(t.name.split(/[:(]/)[0].trim()) + '</small></span>'; }).join('') + '</div></div>';
    app.appendChild(hero);
    var nextUp = null;
    var grid = el('div', 'hl-mapdays');
    S.plan.days.forEach(function (d, di) {
      if (!d.items.length) return;
      var doneN = d.items.filter(function (it) { return (S.work.items[it.id] || {}).done; }).length;
      var card = el('section', 'hl-mapday' + (doneN === d.items.length ? ' is-done' : doneN ? ' is-going' : ''));
      card.appendChild(el('div', 'hl-mapday-head', '<h3>Day ' + (di + 1) + '</h3><span class="hl-pill">' + (doneN === d.items.length ? '✓ Done' : doneN + ' / ' + d.items.length) + ' · ' + E.fmtMins(E.dayMins(d)) + '</span>'));
      var list = el('div', 'hl-mapitems');
      d.items.forEach(function (it) {
        var w = window.HL_way(it.way), t = E.topic(it.topic), wk = S.work.items[it.id] || {}, rv = (S.review.reviews || {})[it.id];
        if (!w || !t) return;
        var locked = it.way === 'check' && !wk.done && !E.checkOpen(S.plan, S.work, it.topic);
        var state = wk.done ? (rv && rv.ok === false ? 'redo' : wk.status === 'review' && !rv ? 'review' : 'done') : locked ? 'locked' : 'todo';
        var label = { done: '✓', review: '⏳', redo: '↺', locked: '🔒', todo: '▶' }[state];
        var a = el('a', 'hl-mapitem hl-stage-' + w.stage + ' is-' + state);
        a.href = locked ? '#map' : '#do/' + it.id;
        a.innerHTML = '<span class="hl-item-ico">' + w.icon + '</span><span class="hl-item-text"><b>' + esc(w.name) + '</b><small>' + esc(t.name) + ' · ' + E.mins(it.way, it.topic) + ' min</small>' +
          (wk.done && wk.total && (it.way === 'check' || it.way === 'practice') ? '<small class="hl-score">' + (it.way === 'check' ? 'Best ' + wk.best + '/' + wk.total : wk.score + '/' + wk.total + ' first try') + '</small>' : '') +
          (rv && rv.note ? '<small class="hl-fb">💬 ' + esc(rv.note) + '</small>' : '') +
          (state === 'review' ? '<small class="hl-fb">Waiting for your facilitator to check it</small>' : '') + '</span><span class="hl-state">' + label + '</span>';
        if (locked) a.addEventListener('click', function (e) { e.preventDefault(); toast('Finish this topic’s other activities first, then the Mastery Check opens.'); });
        if (!nextUp && (state === 'todo' || state === 'redo')) nextUp = it;
        list.appendChild(a);
      });
      card.appendChild(list);
      grid.appendChild(card);
    });
    if (nextUp) {
      var w0 = window.HL_way(nextUp.way), t0 = E.topic(nextUp.topic);
      var go = el('a', 'hl-next', '<span>Up next</span><b>' + w0.icon + ' ' + esc(w0.name) + ': ' + esc(t0.name) + '</b><em>Start →</em>');
      go.href = '#do/' + nextUp.id;
      app.appendChild(go);
    }
    app.appendChild(grid);
    var foot = el('p', 'hl-foot');
    foot.appendChild(btn('hl-link', 'See how I planned it', function () { showPlanReadOnly(); }));
    app.appendChild(foot);
  }
  function showPlanReadOnly() {
    var sheet = el('div', 'hl-sheet'), panel = el('div', 'hl-sheet-panel');
    sheet.appendChild(el('div', 'hl-sheet-bg')); sheet.appendChild(panel);
    function close() { sheet.remove(); }
    var top = el('div', 'hl-sheet-top', '<div class="hl-sheet-grab"></div><h2>My plan, sent ' + day(S.plan._submitted) + '</h2>');
    top.appendChild(btn('hl-x', '✕', close)); panel.appendChild(top);
    var m = E.meter(S.plan, S.assigned);
    m.topics.forEach(function (st) { var t = E.topic(st.id); panel.appendChild(el('div', 'hl-mtopic is-ready', '<div class="hl-mtopic-head"><span>' + t.icon + ' ' + esc(t.name) + '</span><b>' + E.fmtMins(st.mins) + '</b></div><p class="hl-praise">' + esc(E.praise(st)) + '</p>')); });
    panel.appendChild(el('p', 'hl-hint', 'Need to change it? Ask your facilitator to open it again.'));
    sheet.firstChild.addEventListener('click', close);
    document.body.appendChild(sheet); setTimeout(function () { sheet.classList.add('is-in'); }, 10);
  }

  /* =================== 3. ACTIVITIES =================== */
  function findItem(id) { var x = E.items(S.plan).filter(function (y) { return y.item.id === id; })[0]; return x || null; }

  function activity(id) {
    var x = findItem(id);
    if (!x) { location.hash = 'map'; return; }
    var it = x.item, w = window.HL_way(it.way), t = E.topic(it.topic);
    if (it.way === 'check' && !(S.work.items[id] || {}).done && !E.checkOpen(S.plan, S.work, it.topic)) { location.hash = 'map'; return; }
    app.innerHTML = '';
    app.appendChild(el('div', 'eot2-crumb', '<a href="#map">&larr; My Map</a>'));
    var head = el('header', 'hl-acthead hl-stage-' + w.stage, '<span class="hl-act-ico">' + w.icon + '</span><div><p class="hl-eyebrow">Day ' + (x.day + 1) + ' · ' + window.HL_STAGES[w.stage].name + ' · about ' + E.mins(w.id, t.id) + ' min</p><h1>' + esc(w.name) + '</h1><p class="hl-sub">' + t.icon + ' ' + esc(t.name) + '</p></div>');
    head.appendChild(status); setStatus();
    app.appendChild(head);
    var body = el('div', 'hl-act');
    app.appendChild(body);
    var prev = S.work.items[id] || {};
    var rv = (S.review.reviews || {})[id];
    if (rv && rv.note) body.appendChild(el('p', 'hl-banner' + (rv.ok === false ? ' is-redo' : ''), (rv.ok === false ? '↺ Your facilitator asked you to have another go: ' : '💬 From your facilitator: ') + esc(rv.note)));
    if (prev.done && !(rv && rv.ok === false)) body.appendChild(el('p', 'hl-banner is-done', '✓ You finished this on ' + day(prev.at) + '. You can do it again for extra practice: your best result is kept.'));
    var done = function (result) { finish(it, w, t, result); };
    var R = { read: runRead, watch: runWatch, practice: runPractice, game: runGame, detective: runDetective, flash: runFlash,
      worksheet: runEvidence, teach: runEvidence, mission: runEvidence, mindmap: runEvidence, create: runCreate, write: runWrite, check: runCheck }[w.id];
    R(body, t, w, it, done, prev);
  }

  // Saves the result, asks how it felt, and goes back to the map.
  function finish(it, w, t, result) {
    var prev = S.work.items[it.id] || {};
    var rec = Object.assign({}, prev, result, { done: true, at: new Date().toISOString(), tries: (prev.tries || 0) + 1 });
    if (result.total !== undefined) rec.best = Math.max(prev.best || 0, result.score || 0);
    S.work.items[it.id] = rec;
    saveWork(true);
    var box = el('div', 'hl-finish');
    var mastered = w.id === 'check' && rec.best >= E.MASTERY.pass;
    box.innerHTML = '<div class="hl-finish-art">' + (mastered ? '🏆' : '🌟') + '</div><h2>' + (mastered ? 'Topic mastered!' : 'Activity done!') + '</h2>' +
      (result.total !== undefined && (w.id === 'check' || w.id === 'practice') ? '<p class="hl-finish-score">' + (w.id === 'check' ? result.score + ' / ' + result.total : result.score + ' / ' + result.total + ' right first time') + '</p>' : '') +
      '<p>How did it feel?</p>';
    var feels = el('div', 'hl-feels');
    [['easy', '😎', 'Easy'], ['ok', '🙂', 'Just right'], ['hard', '😅', 'Hard']].forEach(function (f) {
      feels.appendChild(btn('hl-feel', '<span>' + f[1] + '</span>' + f[2], function () {
        rec.feel = f[0]; saveWork(true).then(function () { location.hash = 'map'; });
        if (PREVIEW) location.hash = 'map';
      }));
    });
    box.appendChild(feels);
    var bodyEl = document.querySelector('.hl-act');
    bodyEl.innerHTML = ''; bodyEl.appendChild(box);
    if (mastered || E.progress(S.plan, S.work).done === E.items(S.plan).length) confetti();
    window.scrollTo(0, 0);
  }

  /* ----- answering one question (shared by Practice, Beat the Clock, Mastery Check) ----- */
  // opts: { feedback: true|false, onAnswer(ok, given) }
  function questionEl(qn, opts) {
    var box = el('div', 'hl-q');
    window.__hlQ = qn; // the question on screen (used by the automated tests)
    box.appendChild(el('p', 'hl-q-text', mt(qn.q)));
    var answered = false, input = null;
    function submit(given) {
      if (answered) return;
      var r = E.check(qn, given);
      if (r.empty) { toast('Type or choose an answer first.'); return; }
      if (r.near) { msg.className = 'hl-q-msg is-near'; msg.innerHTML = '🤏 ' + esc(r.note); return; }
      if (r.note && !r.ok && !E.parseNum(given) && qn.kind === 'num') { msg.className = 'hl-q-msg is-near'; msg.innerHTML = esc(r.note); return; }
      answered = true;
      box.classList.add(r.ok ? 'is-right' : 'is-wrong');
      Array.prototype.forEach.call(box.querySelectorAll('button.hl-opt, input, .hl-keys button, .hl-q-go'), function (b) { b.disabled = true; });
      if (qn.kind === 'choice') Array.prototype.forEach.call(box.querySelectorAll('.hl-opt'), function (b) {
        if (b.dataset.v === String(qn.a)) b.classList.add('is-answer'); else if (b.dataset.v === given) b.classList.add('is-picked');
      });
      if (opts.feedback !== false) {
        msg.className = 'hl-q-msg ' + (r.ok ? 'is-ok' : 'is-no');
        msg.innerHTML = r.ok ? pick(['Yes! 🎯', 'Spot on! ✨', 'Correct! 💪', 'Nailed it! 🌟']) : 'Not quite. The answer is <b>' + mt(qn.kind === 'choice' ? qn.a : qn.a) + '</b>.';
        if (qn.steps && qn.steps.length) {
          var how = el('div', 'hl-how' + (r.ok ? '' : ' is-open'), '<p class="hl-how-t">' + (r.ok ? 'See how' : 'Here’s how it works:') + '</p><ol>' + qn.steps.map(function (s) { return '<li>' + mt(s) + '</li>'; }).join('') + '</ol>');
          if (r.ok) how.querySelector('.hl-how-t').addEventListener('click', function () { how.classList.toggle('is-open'); });
          box.appendChild(how);
        }
      }
      opts.onAnswer(r.ok, given);
    }
    if (qn.kind === 'choice') {
      var o = el('div', 'hl-opts');
      qn.opts.forEach(function (v) { var b = btn('hl-opt', mt(v), function () { submit(v); }); b.dataset.v = v; o.appendChild(b); });
      box.appendChild(o);
    } else {
      var row = el('div', 'hl-ans');
      input = el('input'); input.type = 'text'; input.autocomplete = 'off'; input.setAttribute('inputmode', 'text'); input.setAttribute('aria-label', 'Your answer');
      input.placeholder = qn.kind === 'ratio' ? 'like 2:3' : 'Your answer';
      input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); submit(input.value); } });
      row.appendChild(input);
      row.appendChild(btn('hl-q-go', 'Check', function () { submit(input.value); }));
      box.appendChild(row);
      var keys = el('div', 'hl-keys');
      (qn.kind === 'ratio' ? [':'] : ['/', '−', '.', ' ']).forEach(function (k) {
        keys.appendChild(btn('', k === ' ' ? 'space' : k, function () { input.value += k === '−' ? '-' : k; input.focus(); }));
      });
      if (qn.kind === 'num') keys.appendChild(el('span', 'hl-keys-tip', 'Fractions: 3/4 · mixed: 2 1/3'));
      box.appendChild(keys);
    }
    var msg = el('p', 'hl-q-msg');
    box.appendChild(msg);
    box.focusInput = function () { if (input) setTimeout(function () { input.focus(); }, 30); };
    return box;
  }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function progressBar(n, total) { return el('div', 'hl-prog', '<i style="width:' + Math.round(100 * n / total) + '%"></i><span>' + n + ' / ' + total + '</span>'); }

  /* ----- Read & Get It ----- */
  function runRead(body, t, w, it, done) {
    if (!t.lesson || !t.lesson.length) return runWatch(body, t, w, it, done);
    var i = 0;
    function card() {
      body.innerHTML = '';
      body.appendChild(progressBar(i, t.lesson.length + 1));
      var c = t.lesson[i];
      var box = el('section', 'hl-lesson', '<p class="hl-eyebrow">Idea ' + (i + 1) + ' of ' + t.lesson.length + '</p><h2>' + mt(c.t) + '</h2><p>' + mt(c.b) + '</p>' + (c.ex ? '<div class="hl-example"><span>Example</span>' + mt(c.ex) + '</div>' : ''));
      body.appendChild(box);
      var nav = el('div', 'hl-navrow');
      if (i) nav.appendChild(btn('hl-btn is-quiet', '← Back', function () { i--; card(); }));
      nav.appendChild(btn('hl-btn', i < t.lesson.length - 1 ? 'Next →' : 'Check I’ve got it →', function () { if (i < t.lesson.length - 1) { i++; card(); } else trueFalse(body, t, done, 'read'); }));
      body.appendChild(nav);
    }
    card();
  }
  // True or false for each statement; wrong ones come back until right.
  function trueFalse(body, t, done, kind) {
    var list = E.statements(t.id, 6), queue = list.slice(), firstTry = 0, seen = {};
    function next() {
      body.innerHTML = '';
      if (!queue.length) return done({ score: firstTry, total: list.length });
      body.appendChild(progressBar(list.length - queue.length, list.length));
      var s = queue[0];
      window.__hlTF = s; // the statement on screen (used by the automated tests)
      var box = el('section', 'hl-q', '<p class="hl-eyebrow">' + (kind === 'watch' ? 'Catch the key ideas' : 'Quick check') + ': true or false?</p><p class="hl-q-text">' + mt(s.s) + '</p>');
      var o = el('div', 'hl-opts is-two');
      var msg = el('p', 'hl-q-msg');
      [['True', true], ['False', false]].forEach(function (v) {
        o.appendChild(btn('hl-opt', v[0] === 'True' ? '👍 True' : '👎 False', function () {
          var ok = v[1] === s.ok;
          Array.prototype.forEach.call(o.children, function (b) { b.disabled = true; });
          box.classList.add(ok ? 'is-right' : 'is-wrong');
          if (ok && !seen[s.s]) firstTry++;
          seen[s.s] = 1;
          msg.className = 'hl-q-msg ' + (ok ? 'is-ok' : 'is-no');
          msg.innerHTML = ok ? 'Right! ' + (s.ok ? 'That’s true.' : 'That’s false.') : 'Not quite: it’s actually <b>' + (s.ok ? 'true' : 'false') + '</b>. It’ll come back once more.';
          queue.shift(); if (!ok) queue.push(s);
          box.appendChild(btn('hl-btn', queue.length ? 'Next →' : 'Finish →', next));
        }));
      });
      box.appendChild(o); box.appendChild(msg);
      body.appendChild(box);
    }
    next();
  }

  /* ----- Watch & Catch ----- */
  function runWatch(body, t, w, it, done) {
    var q = encodeURIComponent(t.video || t.name);
    body.innerHTML = '';
    var box = el('section', 'hl-lesson', '<h2>1. Watch a short lesson</h2><p>Pick one video (8–15 minutes is perfect). Watch it properly: pause and try the examples yourself. Then come back here.</p>');
    var links = el('div', 'hl-links');
    links.innerHTML = '<a class="hl-link-card" target="_blank" rel="noopener" href="https://www.khanacademy.org/search?page_search_query=' + q + '"><b>Khan Academy</b><small>Free, clear lessons</small></a>' +
      '<a class="hl-link-card" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=' + q + '"><b>YouTube</b><small>Search: “' + esc(t.video || t.name) + '”</small></a>';
    box.appendChild(links);
    var watched = el('label', 'hl-check', '<input type="checkbox"> I watched a video about ' + esc(t.name));
    box.appendChild(watched);
    body.appendChild(box);
    var go = btn('hl-btn', 'Catch the key ideas →', function () {
      if (!watched.querySelector('input').checked) { toast('Tick the box once you’ve watched a video.'); return; }
      if (t.ideas && t.ideas.yes.length) trueFalse(body, t, done, 'watch');
      else noteThree(body, t, done);
    });
    body.appendChild(go);
  }
  // Custom topics: three things learnt, chosen by typing short notes.
  function noteThree(body, t, done) {
    body.innerHTML = '';
    var box = el('section', 'hl-lesson', '<h2>3 things I learnt</h2><p>Write three short things the video taught you about ' + esc(t.name) + '.</p>');
    var ins = [0, 1, 2].map(function (i) { var x = el('input', 'hl-input'); x.placeholder = (i + 1) + '.'; box.appendChild(x); return x; });
    box.appendChild(btn('hl-btn', 'Done', function () {
      var v = ins.map(function (x) { return x.value.trim(); });
      if (v.some(function (s) { return s.length < 4; })) { toast('Write all three (a few words each).'); return; }
      done({ text: v.join('\n') });
    }));
    body.appendChild(box);
  }

  /* ----- Practice Set: 10 questions, correction loop ----- */
  function runPractice(body, t, w, it, done) {
    var N = 10, qs = E.questions(t.id, N), queue = qs.map(function (q, i) { return { q: q, i: i, retry: false }; });
    var firstTry = 0, solved = 0;
    function next() {
      body.innerHTML = '';
      if (!queue.length) return wrapUp();
      body.appendChild(progressBar(solved, N));
      var cur = queue[0];
      if (cur.retry) body.appendChild(el('p', 'hl-retry', '↺ Fix-it round: one like the one you missed'));
      var qe = questionEl(cur.q, { onAnswer: function (ok) {
        queue.shift();
        if (ok) { solved++; if (!cur.retry) firstTry++; }
        else queue.push({ q: E.another(t.id, cur.q), i: cur.i, retry: true });
        qe.appendChild(btn('hl-btn', queue.length ? 'Next →' : 'Finish →', next));
      } });
      body.appendChild(qe); qe.focusInput();
    }
    function wrapUp() {
      body.innerHTML = '';
      var box = el('section', 'hl-lesson', '<h2>' + (firstTry >= 8 ? 'Brilliant! 🌟' : firstTry >= 5 ? 'Good work! 💪' : 'You fixed every one! 🛠️') + '</h2><p><b>' + firstTry + ' / ' + N + '</b> right first time, and you fixed all the rest.</p>');
      if (t.subject === 'math') {
        box.appendChild(el('p', '', 'Did you write your working on paper? Snap it and we’ll check your method too (optional).'));
        var ph = photoPicker(function () {});
        box.appendChild(ph.el);
        box.appendChild(btn('hl-btn', 'Finish', function () {
          if (!ph.id()) return done({ score: firstTry, total: N });
          aiCheck(t, w, { image: ph.data(), task: 'A Practice Set of 10 questions on ' + t.name + '. Check the working is correct and clear.' }).then(function (ai) {
            done({ score: firstTry, total: N, photo: ph.id(), ai: ai, status: ai ? 'done' : 'review' });
          });
        }));
      } else box.appendChild(btn('hl-btn', 'Finish', function () { done({ score: firstTry, total: N }); }));
      body.appendChild(box);
    }
    next();
  }

  /* ----- Beat the Clock: 3 rounds of 60 seconds ----- */
  function runGame(body, t, w, it, done, prev) {
    var round = 0, scores = [], best = prev.bestRound || 0;
    function intro() {
      body.innerHTML = '';
      var box = el('section', 'hl-lesson hl-game-intro', '<h2>⏱️ Round ' + (round + 1) + ' of 3</h2><p>Answer as many as you can in <b>60 seconds</b>. A wrong answer just shows you the right one, then you move on.' + (best ? ' Your best round so far: <b>' + best + '</b>.' : '') + '</p>');
      box.appendChild(btn('hl-btn is-big', 'Go!', play));
      body.appendChild(box);
    }
    function play() {
      var left = 60, score = 0, timer;
      body.innerHTML = '';
      var top = el('div', 'hl-gametop', '<span class="hl-clock">60</span><span class="hl-gscore">⭐ 0</span>');
      body.appendChild(top);
      var area = el('div'); body.appendChild(area);
      function ask() {
        area.innerHTML = '';
        var qn = E.questions(t.id, 1)[0];
        var qe = questionEl(qn, { feedback: false, onAnswer: function (ok) {
          if (ok) { score++; top.querySelector('.hl-gscore').textContent = '⭐ ' + score; qe.classList.add('is-flash'); setTimeout(ask, 250); }
          else { qe.appendChild(el('p', 'hl-q-msg is-no', 'Answer: <b>' + mt(qn.a) + '</b>')); setTimeout(ask, 1300); }
        } });
        area.appendChild(qe); qe.focusInput();
      }
      ask();
      timer = setInterval(function () {
        left--; top.querySelector('.hl-clock').textContent = left;
        if (left <= 10) top.classList.add('is-low');
        if (left <= 0) { clearInterval(timer); end(score); }
      }, 1000);
      window.addEventListener('hashchange', function stop() { clearInterval(timer); window.removeEventListener('hashchange', stop); });
    }
    function end(score) {
      scores.push(score); round++;
      var newBest = score > best; if (newBest) best = score;
      body.innerHTML = '';
      var box = el('section', 'hl-lesson', '<h2>' + (newBest ? '🎉 New best: ' : 'Round score: ') + score + '</h2><p>Rounds: ' + scores.join(' · ') + '</p>');
      box.appendChild(btn('hl-btn', round < 3 ? 'Next round →' : 'Finish', function () {
        if (round < 3) intro(); else done({ score: Math.max.apply(null, scores), total: undefined, rounds: scores, bestRound: best });
      }));
      body.appendChild(box);
    }
    intro();
  }

  /* ----- Mistake Detective ----- */
  function runDetective(body, t, w, it, done) {
    var cases = E.cases(t.id, 5), i = 0, firstTry = 0;
    function next() {
      body.innerHTML = '';
      if (i >= cases.length) return done({ score: firstTry, total: cases.length });
      body.appendChild(progressBar(i, cases.length));
      var c = cases[i], wrongTaps = 0;
      var box = el('section', 'hl-q hl-det', '<p class="hl-eyebrow">Case ' + (i + 1) + ' of ' + cases.length + '</p>');
      if (c.kind === 'steps') {
        box.appendChild(el('p', 'hl-q-text', mt(c.q)));
        box.appendChild(el('p', 'hl-det-ask', '🔍 Someone solved it like this. <b>Tap the line with the mistake.</b>'));
        var ol = el('ol', 'hl-det-steps');
        c.steps.forEach(function (s, si) {
          var li = btn('hl-det-step', mt(s), function () { tap(si === c.wrong, li); });
          ol.appendChild(el('li')).appendChild(li);
        });
        box.appendChild(ol);
      } else {
        box.appendChild(el('p', 'hl-det-ask', '🔍 <b>Tap the part that’s wrong.</b>'));
        var line = el('p', 'hl-det-words');
        c.parts.forEach(function (p, pi) { line.appendChild(btn('hl-det-word', esc(p.t), function (e) { tap(pi === c.wrong, e.currentTarget); })); line.appendChild(document.createTextNode(' ')); });
        box.appendChild(line);
      }
      var msg = el('p', 'hl-q-msg'); box.appendChild(msg);
      body.appendChild(box);
      function tap(ok, elx) {
        if (box.classList.contains('is-found')) return;
        if (!ok) { wrongTaps++; elx.classList.add('is-miss'); msg.className = 'hl-q-msg is-near'; msg.textContent = wrongTaps > 1 ? 'Look closely at each one. Check it yourself.' : 'That one’s fine. Keep looking!'; return; }
        box.classList.add('is-found'); elx.classList.add('is-hit');
        msg.className = 'hl-q-msg is-ok'; msg.textContent = 'Found it! Now, what should it be?';
        var o = el('div', 'hl-opts');
        c.opts.forEach(function (v) {
          o.appendChild(btn('hl-opt', mt(v), function (e) {
            var right = v === c.fix;
            if (!right) { e.currentTarget.classList.add('is-picked'); e.currentTarget.disabled = true; wrongTaps++; msg.className = 'hl-q-msg is-near'; msg.textContent = 'Not that one. Have another look.'; return; }
            Array.prototype.forEach.call(o.children, function (b) { b.disabled = true; });
            e.currentTarget.classList.add('is-answer');
            if (!wrongTaps) firstTry++;
            msg.className = 'hl-q-msg is-ok'; msg.innerHTML = 'Case closed! 🕵️' + (c.why ? ' ' + esc(c.why) : '');
            box.appendChild(btn('hl-btn', i < cases.length - 1 ? 'Next case →' : 'Finish →', function () { i++; next(); }));
          }));
        });
        box.insertBefore(o, msg);
      }
    }
    next();
  }

  /* ----- Flashcard Flip ----- */
  function runFlash(body, t, w, it, done) {
    var deck = E.shuffle(t.flash || []).map(function (f) { return { f: f, n: 0 }; }), total = deck.length, got = 0, firstGo = 0;
    function next() {
      body.innerHTML = '';
      if (!deck.length) return done({ score: firstGo, total: total });
      body.appendChild(progressBar(got, total));
      var c = deck[0];
      var card = el('button', 'hl-flash');
      card.type = 'button';
      card.innerHTML = '<span class="hl-flash-inner"><span class="hl-flash-front">' + mt(c.f[0]) + '<small>Say the answer in your head, then tap to flip</small></span><span class="hl-flash-back">' + mt(c.f[1]) + '</span></span>';
      body.appendChild(card);
      var rate = el('div', 'hl-navrow'); rate.hidden = true;
      rate.appendChild(btn('hl-btn is-quiet', '😕 Not yet', function () { c.n++; deck.push(deck.shift()); next(); }));
      rate.appendChild(btn('hl-btn', '✓ Got it', function () { if (!c.n) firstGo++; got++; deck.shift(); next(); }));
      card.addEventListener('click', function () { card.classList.toggle('is-flipped'); rate.hidden = false; });
      body.appendChild(rate);
    }
    next();
  }

  /* ----- photos ----- */
  // Shrinks a photo to a JPEG under ~600 KB and saves it as its own record.
  function photoPicker(onChange, existing) {
    var wrap = el('div', 'hl-photo'), id = existing || null, dataUrl = null;
    var input = el('input'); input.type = 'file'; input.accept = 'image/*'; input.hidden = true;
    var drop = btn('hl-photo-drop', '<span>📷</span><b>Snap or choose a photo</b><small>A clear photo of your page, in good light</small>', function () { input.click(); });
    var img = el('img', 'hl-photo-img'); img.hidden = true; img.alt = 'Your photo';
    var again = btn('hl-link', 'Use a different photo', function () { input.click(); }); again.hidden = true;
    wrap.appendChild(drop); wrap.appendChild(img); wrap.appendChild(again); wrap.appendChild(input);
    if (existing && !PREVIEW) window.eot2Fetch(kid.group, kid.slug, 'holiday-photo-' + existing).then(function (r) {
      if (r && r.state && r.state.img) { dataUrl = r.state.img; img.src = dataUrl; img.hidden = false; drop.hidden = true; again.hidden = false; }
    });
    input.addEventListener('change', function () {
      var f = input.files && input.files[0]; if (!f) return;
      drop.innerHTML = '<span class="hl-spin"></span><b>Getting your photo ready…</b>';
      shrink(f).then(function (url) {
        dataUrl = url; var nid = E.uid();
        img.src = url; img.hidden = false; drop.hidden = true; again.hidden = false;
        save('holiday-photo-' + nid, { img: url, at: new Date().toISOString() }, true).then(function (ok) {
          if (ok) { id = nid; onChange(id); } else toast('The photo didn’t save. Check your internet and try again.', 'err');
        });
      }, function () { drop.innerHTML = '<span>📷</span><b>That photo didn’t work: try another</b>'; drop.hidden = false; });
    });
    return { el: wrap, id: function () { return id; }, data: function () { return dataUrl; } };
  }
  // The data store keeps at most 200,000 characters a record, so the photo
  // steps down in size and quality until it fits (handwriting stays readable
  // at about 1000px).
  var PHOTO_MAX = 185000;
  function shrink(file) {
    return new Promise(function (resolve, reject) {
      var r = new FileReader();
      r.onerror = reject;
      r.onload = function () {
        var im = new Image();
        im.onerror = reject;
        im.onload = function () {
          var steps = [[1400, 0.72], [1200, 0.66], [1100, 0.58], [1000, 0.52], [900, 0.48], [800, 0.45], [700, 0.42], [600, 0.4], [500, 0.4]];
          for (var i = 0; i < steps.length; i++) {
            var s = Math.min(1, steps[i][0] / Math.max(im.width, im.height));
            var c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
            var ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
            ctx.drawImage(im, 0, 0, c.width, c.height);
            var url = c.toDataURL('image/jpeg', steps[i][1]);
            if (url.length <= PHOTO_MAX) return resolve(url);
          }
          reject(new Error('too big'));
        };
        im.src = r.result;
      };
      r.readAsDataURL(file);
    });
  }

  /* ----- AI check (api/holiday.ts); null when it isn't set up ----- */
  function aiCheck(t, w, p) {
    if (PREVIEW && !params.get('ai')) return Promise.resolve(null);
    var body = { kid: kid.slug, topic: t.name, subject: t.subject, way: w.id, task: p.task || '', checklist: p.checklist || [], text: p.text || '', image: p.image || '', ideas: (t.ideas && t.ideas.yes) || [] };
    return fetch('/api/holiday/check', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.ok ? r.json() : null; }).then(function (d) { return d && d.verdict ? d : null; }).catch(function () { return null; });
  }
  function aiBox(ai) {
    var ok = ai.verdict !== 'try-again';
    return el('div', 'hl-ai ' + (ok ? 'is-ok' : 'is-redo'), '<p class="hl-ai-t">' + (ai.verdict === 'great' ? '🌟 Excellent work' : ai.verdict === 'good' ? '👍 Good work' : '🛠️ Nearly: have another go') + '</p><p>' + esc(ai.feedback) + '</p>' +
      ((ai.tips || []).length ? '<ul>' + ai.tips.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : ''));
  }
  function checking(box) { var c = el('p', 'hl-checking', '<span class="hl-spin"></span> Checking your work…'); box.appendChild(c); return c; }

  /* ----- Textbook Practice, Teach It Back, Mission, Mind Map: a photo of the work ----- */
  function runEvidence(body, t, w, it, done, prev) {
    var prompts = { worksheet: 'Do one exercise from your textbook or a worksheet on ' + t.name + ' (at least 10 questions). Mark it with the answers at the back if there are some, and correct your mistakes in a different colour.',
      teach: t.teach, mission: t.mission, mindmap: t.mindmap };
    var steps = { worksheet: ['Pick an exercise on this topic', 'Do at least 10 questions, showing working', 'Mark it and correct mistakes in another colour', 'Snap your page'],
      teach: ['Explain the big idea in your own words', 'Work through an example together', 'Let them try one on their own', 'Ask them a question to check', 'Snap the paper you used'],
      mission: ['Read the mission', 'Do it for real', 'Write what you did and found out', 'Snap your page (and the real thing!)'],
      mindmap: ['Topic in the middle', 'A branch for each big idea', 'An example on every branch', 'Colours and little drawings', 'Snap it'] }[w.id];
    body.innerHTML = '';
    var box = el('section', 'hl-lesson');
    box.appendChild(el('h2', '', w.icon + ' Your task'));
    box.appendChild(el('p', 'hl-task', mt(prompts[w.id])));
    var tick = el('div', 'hl-checks');
    steps.forEach(function (s) { tick.appendChild(el('label', 'hl-check', '<input type="checkbox"> ' + esc(s))); });
    box.appendChild(tick);
    var extra = {};
    if (w.id === 'teach') {
      box.appendChild(el('p', 'hl-label', 'Who did you teach?'));
      box.appendChild(chips(['Mum', 'Dad', 'Brother', 'Sister', 'Grandparent', 'Cousin', 'Friend', 'Someone else'], prev.who, function (v) { extra.who = v; }));
      box.appendChild(el('p', 'hl-label', 'Did they get it?'));
      box.appendChild(chips(['Yes, easily', 'Yes, after a few tries', 'Not quite yet'], prev.gotIt, function (v) { extra.gotIt = v; }));
    }
    if (w.id === 'worksheet') {
      box.appendChild(el('p', 'hl-label', 'Which exercise? (e.g. “Ex 4.2, Q1–12”)'));
      var ex = el('input', 'hl-input'); ex.value = prev.text || ''; box.appendChild(ex);
      box.appendChild(el('p', 'hl-label', 'How many did you get right before correcting?'));
      box.appendChild(chips(['All of them', 'Most', 'About half', 'Less than half'], prev.selfMark, function (v) { extra.selfMark = v; }));
    }
    if (w.id === 'mission') {
      box.appendChild(el('p', 'hl-label', 'What did you find out? (one or two sentences)'));
      var found = el('textarea', 'hl-input'); found.rows = 2; found.value = prev.text || ''; box.appendChild(found);
    }
    box.appendChild(el('p', 'hl-label', 'Your photo'));
    var ph = photoPicker(function () {}, prev.photo);
    box.appendChild(ph.el);
    var msg = el('p', 'hl-q-msg');
    box.appendChild(msg);
    box.appendChild(btn('hl-btn', 'Send it', function (e) {
      var unticked = tick.querySelectorAll('input:not(:checked)').length;
      if (unticked) { msg.className = 'hl-q-msg is-near'; msg.textContent = 'Tick each step once you’ve done it.'; return; }
      if (w.id === 'teach' && (!(extra.who || prev.who) || !(extra.gotIt || prev.gotIt))) { msg.className = 'hl-q-msg is-near'; msg.textContent = 'Tell us who you taught and how it went.'; return; }
      if (w.id === 'worksheet' && ex.value.trim().length < 3) { msg.className = 'hl-q-msg is-near'; msg.textContent = 'Write which exercise you did.'; return; }
      if (w.id === 'mission' && found.value.trim().length < 15) { msg.className = 'hl-q-msg is-near'; msg.textContent = 'Write a sentence about what you found out.'; return; }
      if (!ph.id()) { msg.className = 'hl-q-msg is-near'; msg.textContent = 'Add a photo of your work.'; return; }
      e.currentTarget.disabled = true;
      var c = checking(box);
      var text = w.id === 'worksheet' ? ex.value.trim() : w.id === 'mission' ? found.value.trim() : '';
      aiCheck(t, w, { image: ph.data(), text: text, task: prompts[w.id], checklist: steps }).then(function (ai) {
        c.remove();
        var res = Object.assign({ photo: ph.id(), text: text, ai: ai, status: ai ? 'done' : 'review' }, extra);
        if (!ai) return done(res);
        box.appendChild(aiBox(ai));
        if (ai.verdict === 'try-again') {
          box.appendChild(el('p', 'hl-hint', 'Fix it on your page and snap a new photo, then send it again.'));
          e.currentTarget.disabled = false;
          S.work.items[it.id] = Object.assign({}, S.work.items[it.id], { lastAi: ai }); saveWork();
          return;
        }
        box.appendChild(btn('hl-btn', 'Finish →', function () { done(res); }));
      });
    }));
    body.appendChild(box);
  }
  function chips(list, current, on) {
    var row = el('div', 'hl-chips');
    list.forEach(function (v) {
      var b = btn('hl-chip-btn' + (current === v ? ' is-on' : ''), esc(v), function () {
        Array.prototype.forEach.call(row.children, function (x) { x.classList.remove('is-on'); });
        b.classList.add('is-on'); on(v);
      });
      row.appendChild(b);
    });
    return row;
  }

  /* ----- Story, Song or Comic ----- */
  function runCreate(body, t, w, it, done, prev) {
    body.innerHTML = '';
    var box = el('section', 'hl-lesson');
    box.appendChild(el('h2', '', '🎵 Make something'));
    box.appendChild(el('p', 'hl-task', mt(t.create)));
    box.appendChild(el('p', 'hl-label', 'What will you make?'));
    var kind = prev.kind || '';
    box.appendChild(chips(['Story', 'Song or rap', 'Poem', 'Comic (draw it)'], kind, function (v) { kind = v; paintInput(); }));
    var area = el('div'); box.appendChild(area);
    var ta, ph;
    function paintInput() {
      area.innerHTML = '';
      if (!kind) return;
      if (kind === 'Comic (draw it)') {
        area.appendChild(el('p', 'hl-hint', 'Draw it on paper (4–6 panels) and snap it. Make sure the maths or language idea is correct in it!'));
        ph = photoPicker(function () {}, prev.photo); area.appendChild(ph.el); ta = null;
      } else {
        ta = el('textarea', 'hl-input hl-writing'); ta.rows = 9; ta.placeholder = 'Write it here…'; ta.value = prev.text || '';
        var wc = el('p', 'hl-wc');
        var count = function () { var n = (ta.value.match(/\S+/g) || []).length; wc.textContent = n + ' words' + (n < 50 ? ' (aim for 50+)' : ' ✓'); };
        ta.addEventListener('input', count); count();
        area.appendChild(ta); area.appendChild(wc); ph = null;
      }
    }
    paintInput();
    var msg = el('p', 'hl-q-msg'); box.appendChild(msg);
    box.appendChild(btn('hl-btn', 'Send it', function (e) {
      if (!kind) { msg.className = 'hl-q-msg is-near'; msg.textContent = 'Choose what you’ll make.'; return; }
      if (ta && (ta.value.match(/\S+/g) || []).length < 40) { msg.className = 'hl-q-msg is-near'; msg.textContent = 'Write at least 40 words.'; return; }
      if (ph && !ph.id()) { msg.className = 'hl-q-msg is-near'; msg.textContent = 'Add a photo of your comic.'; return; }
      e.currentTarget.disabled = true;
      var c = checking(box);
      aiCheck(t, w, { text: ta ? ta.value : '', image: ph ? ph.data() : '', task: 'Create a ' + kind.toLowerCase() + ' that explains: ' + t.create }).then(function (ai) {
        c.remove();
        var res = { kind: kind, text: ta ? ta.value : '', photo: ph ? ph.id() : null, ai: ai, status: ai ? 'done' : 'review' };
        if (!ai) return done(res);
        box.appendChild(aiBox(ai));
        if (ai.verdict === 'try-again') { e.currentTarget.disabled = false; box.appendChild(el('p', 'hl-hint', 'Improve it and send it again.')); return; }
        box.appendChild(btn('hl-btn', 'Finish →', function () { done(res); }));
      });
    }));
    body.appendChild(box);
  }

  /* ----- Write & Improve: write, self-check, feedback, redraft ----- */
  function runWrite(body, t, w, it, done, prev) {
    var task = t.task || { prompt: 'Write a short piece (at least 100 words) that shows you can use ' + t.name + ' well.', checklist: ['Uses ' + t.name + ' correctly', 'Clear beginning, middle and end', 'Capitals and full stops', 'Checked it by reading aloud'], min: 100 };
    var draft = prev.text || '', round = prev.round || 1, lastAi = prev.lastAi || null;
    function paint() {
      body.innerHTML = '';
      var box = el('section', 'hl-lesson');
      box.appendChild(el('ol', 'hl-steps is-small', '<li class="is-done"><span>1</span>Write</li><li class="' + (round > 1 ? 'is-done' : '') + '"><span>2</span>Feedback</li><li class="' + (round > 1 ? 'is-done' : '') + '"><span>3</span>Improve</li>'));
      box.appendChild(el('h2', '', round > 1 ? '✏️ Improve your draft' : '📝 Write'));
      box.appendChild(el('p', 'hl-task', esc(task.prompt)));
      if (lastAi) box.appendChild(aiBox(lastAi));
      var ta = el('textarea', 'hl-input hl-writing'); ta.rows = 12; ta.value = draft; ta.placeholder = 'Start writing here…';
      var wc = el('p', 'hl-wc');
      var count = function () { var n = (ta.value.match(/\S+/g) || []).length; wc.textContent = n + ' words' + (n < task.min ? ' (at least ' + task.min + ')' : ' ✓'); wc.classList.toggle('is-ok', n >= task.min); };
      ta.addEventListener('input', function () { draft = ta.value; count(); S.work.items[it.id] = Object.assign({}, S.work.items[it.id], { text: draft, round: round, lastAi: lastAi }); saveWork(); });
      count();
      box.appendChild(ta); box.appendChild(wc);
      box.appendChild(el('p', 'hl-label', 'Check your own writing first. Tick each one you’ve done:'));
      var tick = el('div', 'hl-checks');
      task.checklist.forEach(function (s) { tick.appendChild(el('label', 'hl-check', '<input type="checkbox"> ' + esc(s))); });
      box.appendChild(tick);
      var msg = el('p', 'hl-q-msg'); box.appendChild(msg);
      box.appendChild(btn('hl-btn', round > 1 ? 'Send my improved version' : 'Get feedback', function (e) {
        var n = (ta.value.match(/\S+/g) || []).length;
        if (n < task.min) { msg.className = 'hl-q-msg is-near'; msg.textContent = 'Write at least ' + task.min + ' words (you have ' + n + ').'; return; }
        if (tick.querySelectorAll('input:not(:checked)').length) { msg.className = 'hl-q-msg is-near'; msg.textContent = 'Check your writing against every point, and tick them.'; return; }
        if (round > 1 && prev.firstDraft && ta.value.trim() === prev.firstDraft.trim()) { msg.className = 'hl-q-msg is-near'; msg.textContent = 'Make at least one improvement from the feedback first.'; return; }
        e.currentTarget.disabled = true;
        var c = checking(box);
        aiCheck(t, w, { text: ta.value, task: task.prompt, checklist: task.checklist }).then(function (ai) {
          c.remove();
          if (!ai) return done({ text: ta.value, firstDraft: prev.firstDraft || ta.value, round: round, status: 'review' });
          if (round === 1) {
            prev.firstDraft = ta.value; lastAi = ai; round = 2;
            S.work.items[it.id] = Object.assign({}, S.work.items[it.id], { text: ta.value, firstDraft: ta.value, round: 2, lastAi: ai, firstAi: ai }); saveWork(true);
            if (ai.verdict === 'great') {
              box.appendChild(aiBox(ai));
              box.appendChild(el('p', 'hl-hint', 'Excellent! You can still polish it, or finish now.'));
              box.appendChild(btn('hl-btn', 'Finish →', function () { done({ text: ta.value, firstDraft: ta.value, ai: ai, round: 1, status: 'done' }); }));
              box.appendChild(btn('hl-btn is-quiet', 'Improve it anyway', function () { paint(); }));
              return;
            }
            return paint();
          }
          lastAi = ai;
          if (ai.verdict === 'try-again') { paint(); toast('Nearly! Read the feedback and have one more go.'); return; }
          done({ text: ta.value, firstDraft: prev.firstDraft, ai: ai, round: round, status: 'done' });
        });
      }));
      body.appendChild(box);
    }
    paint();
  }

  /* ----- Mastery Check: 8 questions, results at the end ----- */
  function runCheck(body, t, w, it, done, prev) {
    var tries = prev.checkTries || 0;
    body.innerHTML = '';
    var intro = el('section', 'hl-lesson hl-game-intro', '<h2>🏆 Mastery Check</h2><p>' + E.MASTERY.n + ' questions on ' + esc(t.name) + '. No hints this time: you see how you did at the end. Get <b>' + E.MASTERY.pass + ' or more</b> to master the topic.' +
      (prev.best ? ' Your best so far: <b>' + prev.best + ' / ' + E.MASTERY.n + '</b>.' : '') + '</p>');
    intro.appendChild(btn('hl-btn is-big', 'Start', start));
    body.appendChild(intro);
    function start() {
      var qs = E.mastery(t.id), i = 0, answers = [];
      function next() {
        body.innerHTML = '';
        if (i >= qs.length) return results();
        body.appendChild(progressBar(i, qs.length));
        var qe = questionEl(qs[i], { feedback: false, onAnswer: function (ok, given) { answers.push({ ok: ok, given: given }); i++; setTimeout(next, 150); } });
        body.appendChild(qe); qe.focusInput();
      }
      function results() {
        tries++;
        var score = answers.filter(function (a) { return a.ok; }).length, pass = score >= E.MASTERY.pass;
        body.innerHTML = '';
        var box = el('section', 'hl-lesson', '<h2>' + (pass ? '🏆 ' + score + ' / ' + qs.length + ': mastered!' : score + ' / ' + qs.length + ': so close!') + '</h2>' +
          (pass ? '<p>You’ve shown you really know this. Well done!</p>' : '<p>Look at how each missed one works, then try a fresh Mastery Check whenever you’re ready.</p>'));
        var list = el('ol', 'hl-review');
        qs.forEach(function (q, k) {
          var a = answers[k];
          list.appendChild(el('li', a.ok ? 'is-ok' : 'is-no', '<p>' + mt(q.q) + '</p><p class="hl-review-a">' + (a.ok ? '✓ ' + mt(a.given) : '✗ You put ' + mt(a.given || '—') + '. Answer: <b>' + mt(q.a) + '</b>') + '</p>' +
            (!a.ok && q.steps ? '<ol class="hl-review-steps">' + q.steps.map(function (s) { return '<li>' + mt(s) + '</li>'; }).join('') + '</ol>' : '')));
        });
        box.appendChild(list);
        S.work.items[it.id] = Object.assign({}, S.work.items[it.id], { checkTries: tries, best: Math.max(prev.best || 0, score), total: qs.length });
        if (pass || tries >= 3) {
          if (!pass) box.appendChild(el('p', 'hl-hint', 'You’ve had 3 goes. That’s fine: your facilitator will help you with the last bit.'));
          box.appendChild(btn('hl-btn', 'Finish', function () { done({ score: score, total: qs.length, checkTries: tries, needsHelp: !pass }); }));
          if (!pass) box.appendChild(btn('hl-btn is-quiet', 'Try once more', function () { start(); }));
        } else {
          saveWork(true);
          box.appendChild(btn('hl-btn', 'Try a fresh Mastery Check', start));
          box.appendChild(btn('hl-btn is-quiet', 'Go back and practise first', function () { location.hash = 'map'; }));
        }
        body.appendChild(box);
      }
      next();
    }
  }
})();
