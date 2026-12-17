/* Holiday Learning Map — the Riser's page (term-3/holiday/).

   1. Plan: choose topics from their report (staff set them: holiday-gaps),
      fill Learning Days with activities (topic × way of learning), and
      watch the readiness meter. It won't send until every topic has what
      it needs to be mastered (holiday-engine.js E.meter).
   2. My Map: once sent, the days as cards; do them in any order, any
      day. The Mastery Check opens once a topic's other work is done.
   3. An activity (#do/<itemId>): runs that way of learning for that topic
      and marks it, with corrections, then saves it to holiday-work.

   ?view=staff (facilitators): the Riser's view with sample topics; nothing saved.
   The pretend Riser (tester / Aarav) gets the sample topics too if staff
   haven't set any, so the whole thing can be tried end to end. */
(function () {
  var E = window.HL, app = document.getElementById('app');
  var params = new URLSearchParams(location.search);
  var PREVIEW = params.get('view') === 'staff';
  // A Riser's parent (signed in as the family): everything to read, nothing to change.
  var PARENT = !PREVIEW && (!!(window.RJ_SESSION && window.RJ_SESSION.role === 'parent') || (function () { try { return localStorage.getItem('rj-parent') === '1'; } catch (e) { return false; } })());
  var SAMPLE = { topics: [{ id: 'm-frac-addsub', level: 'gap' }, { id: 'm-decimals', level: 'nearly' }, { id: 'l-punctuation', level: 'gap' }, { id: 'w-paragraphs', level: 'gap' }, { id: 'l-tenses', level: 'nearly' }],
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
    return esc(s).replace(/(\d*)\{([−-]?(?:\d+|\?))\/([−-]?(?:\d+|\?))\}/g, function (_, w, p, q) {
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
    if (PARENT) { status.className = 'hl-save is-preview'; status.textContent = 'Parent view: read only'; return; }
    status.className = 'hl-save ' + (S.failed ? 'is-err' : S.saving ? 'is-busy' : 'is-ok');
    status.textContent = S.failed ? 'Not saved: check your internet' : S.saving ? 'Saving…' : 'Saved';
  }
  // One pending save per key: a newer save replaces a waiting one, and the
  // replaced one settles with the newer result (so "Saving…" never sticks).
  var timers = {}, waiting = {};
  function save(key, state, now) {
    if (PREVIEW || PARENT) return Promise.resolve(true);
    if (timers[key]) { clearTimeout(timers[key]); timers[key] = null; S.saving = Math.max(0, S.saving - 1); }
    var before = waiting[key] || [];
    S.saving++; setStatus();
    return new Promise(function (resolve) {
      var all = waiting[key] = before.concat([resolve]);
      timers[key] = setTimeout(function () {
        timers[key] = null; waiting[key] = [];
        var done = function (ok) { S.saving = Math.max(0, S.saving - 1); S.failed = !ok; setStatus(); all.forEach(function (f) { f(ok); }); };
        Promise.resolve(window.eot2Save(kid.group, kid.slug, key, state)).then(function (r) {
          try { window.eot2SaveLocal(key, kid.slug, state); } catch (e) {}
          done(!!(r && r.ok));
        }, function () { done(false); });
      }, now ? 0 : 600);
    });
  }
  // While a sent plan is being changed, nothing is saved until "Save my changes".
  function savePlan(now) {
    if (S.editing) { status.className = 'hl-save is-busy'; status.textContent = 'Not saved yet'; return Promise.resolve(true); }
    S.plan._u = new Date().toISOString(); return save('holiday-plan', S.plan, now);
  }
  function saveWork(now) { return save('holiday-work', S.work, now); }
  window.addEventListener('beforeunload', function (e) { if (S.saving) { e.preventDefault(); e.returnValue = ''; } });

  /* ---------- load ---------- */
  app.innerHTML = '<div class="hl-loading"><div class="hl-spin"></div><p>Opening your Learning Map…</p></div>';
  var loads = PREVIEW ? [Promise.resolve(null), Promise.resolve(null), Promise.resolve(null)] : [
    window.eot2Fetch('term-3', 'staff', 'holiday-gaps'),
    window.eot2Fetch(kid.group, kid.slug, 'holiday-plan'),
    window.eot2Fetch(kid.group, kid.slug, 'holiday-work')
  ];
  // Never spin forever: a read that hangs gives up after 20 s.
  loads = loads.map(function (p) { return Promise.race([p, new Promise(function (res) { setTimeout(function () { res({ timeout: true }); }, 20000); })]); });
  Promise.all(loads).then(function (r) {
    if (r.some(function (x) { return x && x.timeout; })) return loadFailed('The map took too long to load. Check the internet and try again.');
    try { start(r); } catch (e) {
      // Bad saved data: tidy the plan and try once more before giving up.
      try { start(r, true); toast('Your map had a small problem: it’s fixed now.', 'ok'); } catch (e2) { loadFailed('Something went wrong opening the map.', e2); }
    }
  });
  function loadFailed(msg, err) {
    app.innerHTML = '';
    var box = el('section', 'hl-empty', '<div class="hl-empty-art">🛠️</div><h2>' + msg + '</h2><p>Your work is saved. Press the button to try again. If it keeps happening, show this to a facilitator.</p>' + (err ? '<p style="font-size:.8rem;color:#7d8c99">Error: ' + esc(String((err && err.message) || err)).slice(0, 200) + '</p>' : ''));
    box.appendChild(btn('hl-btn', '↻ Try again', function () { location.reload(); }));
    app.appendChild(box);
    try { if (err && window.RJ_logError) window.RJ_logError('holiday load: ' + (err.message || err)); } catch (x) {}
  }
  // Make a saved plan safe to show: real days, real items, known topics and ways.
  function tidy(plan) {
    if (!plan || typeof plan !== 'object' || Array.isArray(plan)) plan = E.blankPlan();
    plan.topics = (Array.isArray(plan.topics) ? plan.topics : []).filter(function (id) { return typeof id === 'string' && E.topic(id); });
    plan.days = (Array.isArray(plan.days) ? plan.days : []).filter(function (d) { return d && typeof d === 'object'; });
    plan.days.forEach(function (d) {
      if (!d.id) d.id = E.uid();
      if (d.date && !/^\d{4}-\d{2}-\d{2}$/.test(d.date)) delete d.date;
      d.items = (Array.isArray(d.items) ? d.items : []).filter(function (it) { return it && it.id && E.topic(it.topic) && window.HL_way(it.way) && plan.topics.indexOf(it.topic) !== -1; });
    });
    if (!plan.days.length) plan.days = E.blankPlan().days;
    return plan;
  }
  function start(r, fix) {
    S.gaps = (r[0] && r[0].state) || {};
    S.assigned = (S.gaps.kids || {})[kid.slug] || null;
    if (PREVIEW || (kid.slug === 'tester' && !(S.assigned && (S.assigned.topics || []).length))) { S.assigned = SAMPLE; S.gaps.open = true; }
    if (fix && S.assigned) { S.assigned.custom = (Array.isArray(S.assigned.custom) ? S.assigned.custom : []).filter(function (c) { return c && c.id && c.name; }); S.assigned.topics = (Array.isArray(S.assigned.topics) ? S.assigned.topics : []).filter(function (t) { return t && t.id; }); }
    E.setChallenge(!!(S.assigned && S.assigned.challenge));
    E.addCustom((S.assigned && S.assigned.custom) || []);
    S.plan = (r[1] && r[1].state) || (!PREVIEW && window.eot2LoadLocal('holiday-plan', kid.slug)) || E.blankPlan();
    S.work = (r[2] && r[2].state) || { items: {} };
    S.work.items = S.work.items || {};
    S.work.log = S.work.log || [];
    S.win = E.window(S.gaps);
    // Topics staff took away since the plan was made.
    var have = ((S.assigned && S.assigned.topics) || []).map(function (t) { return t.id; });
    if (!S.plan._submitted) S.plan.topics = (S.plan.topics || []).filter(function (id) { return have.indexOf(id) !== -1 && E.topic(id); });
    if (fix) {
      S.plan = tidy(S.plan);
      if (S.assigned) S.assigned.topics = S.assigned.topics.filter(function (t) { return E.topic(t.id); });
    }
    if (!started) { started = true; window.addEventListener('hashchange', route); }
    route();
  }
  var started = false;

  function shell(title, sub, crumb) {
    app.innerHTML = '';
    if (crumb) app.appendChild(el('div', 'eot2-crumb', crumb));
    var head = el('header', 'hl-head');
    head.appendChild(el('div', '', '<p class="hl-eyebrow">December break · Term 3</p><h1>' + title + '</h1>' + (sub ? '<p class="hl-sub">' + sub + '</p>' : '')));
    head.appendChild(status); setStatus();
    app.appendChild(head);
  }

  function route() {
    var h = location.hash.replace(/^#/, ''), m;
    window.scrollTo(0, 0);
    document.body.classList.remove('hl-printing');
    Array.prototype.forEach.call(document.querySelectorAll('.hl-confetti'), function (c) { c.remove(); });
    if (h === 'plan' && S.plan && S.plan._submitted && !S.editing && !PARENT) { S.saved = JSON.parse(JSON.stringify(S.plan)); S.editing = true; }
    else if (h !== 'plan' && S.editing) { S.plan = S.saved; S.editing = false; }
    if (PARENT) {
      if (!S.plan._submitted) parentWaiting();
      else if ((m = /^report\/(.+)$/.exec(h))) reportView(m[1]);
      else if (h === 'reports') reportsView();
      else if (h === 'print') printView();
      else mapView();
      return;
    }
    if (!S.gaps.open && !PREVIEW) closedView();
    else if (!S.assigned || !(S.assigned.topics || []).length) waitingView();
    else {
      m = /^do\/(.+)$/.exec(h);
      if (m && S.plan._submitted) activity(m[1]);
      else if ((m = /^report\/(.+)$/.exec(h))) reportView(m[1]);
      else if (h === 'reports') reportsView();
      else if (h === 'print') return printView();
      else if (S.plan._submitted && h !== 'plan') mapView();
      else planView();
    }
    if (!PREVIEW) {
      var line = el('p', 'hl-bugline', 'Something not working? ');
      line.appendChild(btn('', '🐞 Tell us', function () { if (window.RJ_reportBug) window.RJ_reportBug(); }));
      app.appendChild(line);
    }
  }

  function parentWaiting() {
    shell(esc(kid.name) + '’s Holiday Learning Map', '', '<a href="../../index.html">&larr; Home</a>');
    app.appendChild(el('section', 'hl-empty', '<div class="hl-empty-art">🗺️</div><h2>' + esc(kid.name) + ' hasn’t sent a plan yet</h2><p>Over the December break, ' + esc(kid.name) + ' plans how to close their learning gaps: which topics, how they’ll learn them, and on which days. Once the plan is sent, you’ll see it here, with a report every day they work.</p>'));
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
  // Two steps, one at a time: 1. choose topics, 2. plan the days (with
  // the meter as a plain checklist beside it).
  function planView() {
    var m0 = E.meter(S.plan, S.assigned);
    var topicsOk = (S.plan.topics || []).length >= m0.minTopics;
    if (!S.planStep) S.planStep = topicsOk && (E.items(S.plan).length || S.plan._submitted) ? 2 : 1;
    if (S.planStep === 2 && !topicsOk) S.planStep = 1;
    var step = S.planStep;
    shell(S.plan._submitted ? 'Change my plan' : 'My Holiday Learning Map',
      '',
      S.plan._submitted ? '<a href="#map">&larr; My Map</a>' : '<a href="../index.html">&larr; Term 3</a>');
    app.appendChild(stepsBar(step, topicsOk));
    if (step === 1) {
      app.appendChild(reportCard());
      // A bar that stays on screen: how many are picked (as dots), and the
      // way on once there are enough.
      var have = (S.plan.topics || []).length, need = m0.minTopics;
      var bar = el('div', 'hl-pickbar' + (topicsOk ? ' is-ready' : ''));
      bar.appendChild(el('span', 'hl-pickdots', Array.apply(null, Array(Math.max(need, have))).map(function (x, i) { return '<i' + (i < have ? ' class="is-on"' : '') + '></i>'; }).join('') + '<b>' + have + (topicsOk ? ' picked' : ' of ' + need) + '</b>'));
      var next = btn('hl-btn is-big hl-step-next', topicsOk ? 'Plan my days →' : 'Pick ' + (need - have) + ' more', function () {
        if (!topicsOk) { toast('Tap ' + (need - have) + ' more topic' + (need - have > 1 ? 's' : '') + '.'); return; }
        S.planStep = 2; planView(); window.scrollTo(0, 0);
      });
      if (!topicsOk) next.setAttribute('aria-disabled', 'true');
      bar.appendChild(next);
      app.appendChild(bar);
      return;
    }
    var grid = el('div', 'hl-plan');
    var main = el('div', 'hl-plan-main'), side = el('aside', 'hl-plan-side');
    grid.appendChild(main); grid.appendChild(side);
    app.appendChild(grid);
    if (!m0.ready && !S.plan._submitted) {
      // Before anything is planned: the big helper. After: a small button.
      var started = E.items(S.plan).length > 0;
      var fill = el('section', 'hl-fill' + (started ? ' is-small' : ''), started ? '' : '<div><b>Not sure what to add?</b><p>The app can plan it for you. You can change anything after.</p></div>');
      fill.appendChild(btn('hl-btn', '✨ Fill in my plan for me', function () {
        var n = E.autofill(S.plan, S.assigned);
        savePlan(); planView();
        var left = E.meter(S.plan, S.assigned);
        toast(n ? 'Added ' + n + ' activit' + (n > 1 ? 'ies' : 'y') + '. ' + (left.plan.some(function (x) { return x.key === 'dates' && !x.ok; }) ? 'Now pick a date for each day.' : '') : 'Your topics already have what they need.', 'ok');
      }));
      main.appendChild(fill);
    }
    main.appendChild(daysCard());
    side.appendChild(meterCard());
    // Phones: the meter rides along at the bottom, and opens full.
    var dock = el('div', 'hl-dock');
    app.appendChild(dock);
    paintDock(dock);
  }

  function stepsBar(step, topicsOk) {
    var bar = el('ol', 'hl-steps hl-steps-nav');
    [['Choose topics', 1], ['Plan your days', 2]].forEach(function (x) {
      var li = el('li', (step === x[1] ? 'is-on' : step > x[1] ? 'is-done' : ''), '<span>' + (step > x[1] ? '✓' : x[1]) + '</span>' + x[0]);
      if (x[1] !== step) { li.tabIndex = 0; li.setAttribute('role', 'button'); li.addEventListener('click', function () { if (x[1] === 2 && !topicsOk) { toast('Choose your topics first.'); return; } S.planStep = x[1]; planView(); }); }
      bar.appendChild(li);
    });
    return bar;
  }

  function reportCard() {
    var a = S.assigned, sec = el('section', 'hl-card'), min = E.meter(S.plan, a).minTopics;
    sec.appendChild(el('div', 'hl-card-head', '<h2>Your topics</h2><p>All the topics from your report. You choose' + (min > 1 ? ' (at least ' + min + ')' : '') + '. Top ones help with the ones below.</p>'));
    if ((a.strengths || []).length) sec.appendChild(el('div', 'hl-strengths', '<span class="hl-label">💪 You’re strong at</span>' + a.strengths.map(function (s) { return '<span class="hl-chip is-good">' + esc(s) + '</span>'; }).join('')));
    if (a.note) sec.appendChild(el('p', 'hl-note', '💬 ' + esc(a.note)));
    var groups = {}, lv = {};
    a.topics.forEach(function (x) { var t = E.topic(x.id); if (!t) return; lv[x.id] = x.level; (groups[t.subject] = groups[t.subject] || []).push(x.id); });
    ['math', 'lang', 'write'].forEach(function (sub) {
      if (!groups[sub]) return;
      var S2 = E.SUBJECTS[sub];
      sec.appendChild(el('h3', 'hl-subject', '<span style="background:' + S2.soft + ';color:' + S2.color + '">' + S2.icon + '</span>' + S2.name));
      var list = el('div', 'hl-topics hl-path');
      E.inOrder(groups[sub]).forEach(function (o) {
        var t = E.topic(o.id), on = S.plan.topics.indexOf(o.id) !== -1, need = E.NEEDS[lv[o.id] === 'nearly' ? 'nearly' : 'gap'];
        var used = E.items(S.plan).some(function (y) { return y.item.topic === o.id; });
        var base = o.after.length ? 'Builds on ' + o.after.map(function (id) { return E.topic(id).name; }).join(' and ') : (groups[sub].length > 1 ? 'A good place to start' : '');
        var card = btn('hl-topic' + (on ? ' is-on' : ''),
          '<span class="hl-topic-ico">' + t.icon + '</span><span class="hl-topic-text"><b>' + esc(t.name) + '</b><small>' +
          need.icon + ' ' + need.label + ' · <span class="hl-nw">about ' + E.fmtMins(need.mins) + '</span></small>' +
          (base ? '<small class="hl-base">' + (o.after.length ? '↳ ' : '🌱 ') + esc(base) + '</small>' : '') + '</span><span class="hl-tick">' + (on ? '✓' : '+') + '</span>');
        card.setAttribute('aria-pressed', on);
        card.addEventListener('click', function () {
          if (on && E.items(S.plan).some(function (y) { return y.item.topic === o.id && isDone(y.item); })) { toast('You’ve already done work on this topic, so it stays on your map.'); return; }
          if (on && used && !confirm('Take “' + t.name + '” off your map? Its activities on your Learning Days will be removed too.')) return;
          if (on) {
            S.plan.topics = S.plan.topics.filter(function (id) { return id !== o.id; });
            S.plan.days.forEach(function (d) { d.items = d.items.filter(function (it) { return it.topic !== o.id; }); });
          } else S.plan.topics.push(o.id);
          savePlan(); planView();
        });
        list.appendChild(card);
      });
      sec.appendChild(list);
    });
    return sec;
  }

  function isDone(it) { return !!(S.work.items[it.id] && S.work.items[it.id].done); }
  // Days stay in date order, so Day 1 is always the first one you'll do.
  function sortDays() {
    S.plan.days.sort(function (a, b) { return (a.date || '9999') < (b.date || '9999') ? -1 : (a.date || '9999') > (b.date || '9999') ? 1 : 0; });
  }
  function daysCard() {
    var sec = el('section', 'hl-card');
    sec.appendChild(el('div', 'hl-card-head', '<h2>My Learning Days</h2><p>Any days of the break you like. You can move a day to a new date later.</p>'));
    if (!S.plan.topics.length) { sec.appendChild(el('p', 'hl-hint', '👆 Choose your topics first.')); return sec; }
    var m = E.meter(S.plan, S.assigned);
    var grid = el('div', 'hl-days');
    S.plan.days.forEach(function (d, di) {
      var mins = E.dayMins(d), card = el('div', 'hl-day' + (mins > E.LIMITS.dayMax ? ' is-over' : m.big.indexOf(di) !== -1 ? ' is-big' : ''));
      var lockedDay = d.items.some(isDone);
      var head = el('div', 'hl-day-head', '<h3>Day ' + (di + 1) + '</h3><span class="hl-pill">' + (mins ? '⏱ ' + E.fmtMins(mins) : 'Empty') + '</span>');
      if (S.plan.days.length > 1 && !lockedDay) head.appendChild(btn('hl-x', '✕', function () {
        if (d.items.length && !confirm('Remove Day ' + (di + 1) + ' and its ' + d.items.length + ' activit' + (d.items.length > 1 ? 'ies' : 'y') + '?')) return;
        S.plan.days.splice(di, 1); savePlan(); planView();
      })).setAttribute('aria-label', 'Remove Day ' + (di + 1));
      card.appendChild(head);
      card.appendChild(btn('hl-date' + (d.date ? '' : ' is-empty'), d.date ? '📅 ' + E.fmtDate(d.date, true) + ' <em>Change</em>' : '📅 Choose a date', function () { datePicker(di); }));
      if (mins > E.LIMITS.dayMax) card.appendChild(el('p', 'hl-day-warn', 'Too long for one day: move something to another day.'));
      else if (m.big.indexOf(di) !== -1) card.appendChild(el('p', 'hl-day-warn is-soft', 'A big day! Fine if you’re sure. Take breaks.'));
      var list = el('ul', 'hl-items');
      d.items.forEach(function (it, ii) {
        var w = window.HL_way(it.way), t = E.topic(it.topic); if (!w || !t) return;
        var li = el('li', 'hl-item hl-stage-' + w.stage + (isDone(it) ? ' is-locked' : ''));
        li.innerHTML = '<span class="hl-item-ico">' + w.icon + '</span><span class="hl-item-text"><b>' + esc(w.name) + '</b><small>' + esc(t.name) + '</small></span><span class="hl-item-mins">' + E.mins(it.way, it.topic) + 'm</span>';
        if (isDone(it)) li.appendChild(el('span', 'hl-item-lock', '🔒'));
        else {
          var more = btn('hl-item-more', '⋯', function (ev) { ev.stopPropagation(); itemMenu(di, ii, more); });
          more.setAttribute('aria-label', 'Move or remove');
          li.appendChild(more);
        }
        list.appendChild(li);
      });
      card.appendChild(list);
      card.appendChild(btn('hl-add', '<span>＋</span> Add an activity', function () { addSheet(di); }));
      grid.appendChild(card);
    });
    sec.appendChild(grid);
    if (S.plan.days.length < E.LIMITS.maxDays) sec.appendChild(btn('hl-add-day', '＋ Add a Learning Day', function () {
      S.plan.days.push({ id: E.uid(), items: [] }); sortDays(); savePlan(); planView();
      var days = document.querySelectorAll('.hl-day'); if (days.length) days[days.length - 1].scrollIntoView({ behavior: 'smooth', block: 'center' });
    }));
    return sec;
  }

  // Choose (or change) a Learning Day's date: any day of the break not used by another day.
  function datePicker(di, after) {
    var d = S.plan.days[di], used = {};
    S.plan.days.forEach(function (x, j) { if (j !== di && x.date) used[x.date] = j + 1; });
    var today = E.today();
    var sheet = el('div', 'hl-sheet'), panel = el('div', 'hl-sheet-panel');
    sheet.appendChild(el('div', 'hl-sheet-bg')); sheet.appendChild(panel);
    function close() { sheet.remove(); }
    var top = el('div', 'hl-sheet-top', '<div class="hl-sheet-grab"></div><h2>When will you do Day ' + (di + 1) + '?</h2>');
    top.appendChild(btn('hl-x', '✕', close));
    panel.appendChild(top);
    panel.appendChild(el('p', 'hl-hint', 'Any day of the break. Days don’t have to be next to each other.'));
    var cal = el('div', 'hl-cal');
    ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].forEach(function (w) { cal.appendChild(el('span', 'hl-cal-w', w)); });
    var dates = E.dates(S.win), first = E.parseDate(dates[0]), lead = (first.getDay() + 6) % 7;
    for (var k = 0; k < lead; k++) cal.appendChild(el('span'));
    dates.forEach(function (iso) {
      var dt = E.parseDate(iso), past = iso < today, taken = used[iso];
      var b = btn('hl-cal-d' + (iso === d.date ? ' is-on' : '') + (taken ? ' is-taken' : '') + (past ? ' is-past' : '') + (iso === today ? ' is-today' : ''),
        '<b>' + dt.getDate() + '</b><small>' + (taken ? 'Day ' + taken : dt.getDate() === 1 || iso === dates[0] ? dt.toLocaleDateString('en-GB', { month: 'short' }) : '') + '</small>', function () {
          if (taken) { toast('Day ' + taken + ' is on that date already.'); return; }
          if (past) { toast('That day has passed: choose today or later.'); return; }
          if (S.plan._submitted && d.date && d.date !== iso) { d.moved = (d.moved || 0) + 1; d.firstDate = d.firstDate || d.date; d.movedAt = new Date().toISOString(); }
          var id = d.id; d.date = iso; sortDays(); savePlan(true); close();
          var ni = S.plan.days.map(function (x) { return x.id; }).indexOf(id);
          toast('Day ' + (ni + 1) + ' is on ' + E.fmtDate(iso, true), 'ok');
          (after || planView)();
        });
      if (past || taken) b.setAttribute('aria-disabled', 'true');
      cal.appendChild(b);
    });
    panel.appendChild(cal);
    sheet.firstChild.addEventListener('click', close);
    document.body.appendChild(sheet); setTimeout(function () { sheet.classList.add('is-in'); }, 10);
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
    box.appendChild(el('div', 'hl-meter-top', ring(m.pct, 84, 'is-' + mood.key) + '<div><h2>' + mood.title + '</h2><p>' + (m.ready ? mood.line : 'Tap a <b>+ Add</b> button for each line without a ✓.') + '</p><p class="hl-meter-total">⏱ ' + (m.total ? E.fmtMins(m.total) + ' in all' : 'No activities yet') + '</p></div>'));
    var list = el('div', 'hl-mtopics');
    // The whole plan first: topics, days, dates.
    var pl = el('div', 'hl-mtopic' + (m.plan.every(function (x) { return x.ok; }) ? ' is-ready' : ''));
    pl.appendChild(el('div', 'hl-mtopic-head', '<span>📅 Your plan</span>'));
    var ul = el('ul', 'hl-cl');
    m.plan.forEach(function (x) {
      if (x.key === 'long' && x.ok) return;
      var li = el('li', x.ok ? 'is-ok' : '', '<span class="hl-cl-mark">' + (x.ok ? '✓' : '○') + '</span><span class="hl-cl-text">' + esc(x.label) + '</span>');
      if (!x.ok && x.key === 'dates') {
        var undated = -1; S.plan.days.forEach(function (d, i) { if (undated < 0 && d.items.length && !d.date) undated = i; });
        if (undated >= 0) li.appendChild(btn('hl-cl-add', 'Pick Day ' + (undated + 1), function () { datePicker(undated); }));
      }
      if (!x.ok && x.key === 'topics') li.appendChild(btn('hl-cl-add', 'Choose', function () { S.planStep = 1; planView(); }));
      ul.appendChild(li);
    });
    pl.appendChild(ul);
    list.appendChild(pl);
    m.topics.forEach(function (st) {
      var t = E.topic(st.id);
      var row = el('div', 'hl-mtopic' + (st.ready ? ' is-ready' : ''));
      row.appendChild(el('div', 'hl-mtopic-head', '<span>' + t.icon + ' ' + esc(t.name) + '</span><b>' + (st.ready ? '✓ Ready' : st.done + ' of ' + st.checks.length) + '</b>'));
      var cl = el('ul', 'hl-cl');
      st.checks.forEach(function (c) {
        var li = el('li', c.ok ? 'is-ok' : '', '<span class="hl-cl-mark">' + (c.ok ? '✓' : '○') + '</span><span class="hl-cl-text">' + esc(c.label) + (c.ok ? '' : '<small>' + esc(c.move ? 'It’s on an earlier day than your other activities for this topic' : c.hint) + '</small>') + '</span>');
        if (!c.ok) li.appendChild(btn('hl-cl-add', c.move ? 'Move it' : '+ Add', function () {
          if (c.move) {
            var to = st.lastDay, moved = null;
            S.plan.days.forEach(function (d) { d.items = d.items.filter(function (y) { if (y.topic === st.id && y.way === 'check' && !moved) { moved = y; return false; } return true; }); });
            if (moved) { S.plan.days[to].items.push(moved); savePlan(); planView(); toast('Moved the Mastery Check to Day ' + (to + 1), 'ok'); }
          } else addSheet(suggestDay(st.id, c.stage), st.id, c.stage === 'days' ? null : c.stage);
        }));
        cl.appendChild(li);
      });
      row.appendChild(cl);
      list.appendChild(row);
    });
    box.appendChild(list);
    var other = m.issues.filter(function (x) { return !/Learning Days \(you have|Choose at least|Choose a date|too long for one day/.test(x.text); });
    if (other.length) box.appendChild(el('ul', 'hl-issues', other.map(function (x) { return '<li>' + esc(x.text) + '</li>'; }).join('')));
    var editing = !!S.editing;
    var send = btn('hl-send' + (m.ready ? ' is-ready' : ''), (m.ready ? (editing ? '💾 ' : '🚀 ') : '🔒 ') + (editing ? 'Save my changes' : 'Send my plan'), function () {
      if (!m.ready) { toast('Not yet: every line on the checklist needs a ✓.'); return; }
      if (editing) {
        S.editing = false; S.saved = null;
        S.plan.history = (S.plan.history || []).concat([{ at: new Date().toISOString(), mins: m.total, topics: S.plan.topics.slice(), changed: true }]);
        savePlan(true).then(function (ok) { toast(ok ? 'Plan saved' : 'Not saved: check your internet and try again.', ok ? 'ok' : 'err'); location.hash = 'map'; });
        return;
      }
      if (!confirm('Send your plan? Then you can start your activities. (You can still change dates and activities later.)')) return;
      S.plan._submitted = new Date().toISOString();
      S.plan.history = (S.plan.history || []).concat([{ at: S.plan._submitted, mins: m.total, topics: S.plan.topics.slice() }]);
      savePlan(true).then(function (ok) {
        if (!ok && !PREVIEW) { S.plan._submitted = null; toast('Not sent: check your internet and try again.', 'err'); return; }
        confetti(); location.hash = 'map'; route();
      });
    });
    if (!m.ready) send.setAttribute('aria-disabled', 'true');
    box.appendChild(send);
    box.appendChild(el('p', 'hl-send-why', m.ready ? (editing ? 'Your map updates as soon as you save.' : 'Your family and facilitators will see your plan as soon as you send it.') : 'The button unlocks when every line has a ✓.'));
    if (editing) box.appendChild(btn('hl-link', 'Cancel: keep my plan as it was', function () { location.hash = 'map'; }));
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
      panel.addEventListener('click', function (e) { if (e.target.closest('.hl-todo, .hl-cl-add')) close(); });
      document.body.appendChild(sheet); setTimeout(function () { sheet.classList.add('is-in'); }, 10);
    });
    dock.appendChild(bar);
  }

  /* =================== 2. MY MAP =================== */
  var PHONE = !!(window.matchMedia && window.matchMedia('(max-width: 720px)').matches);
  function who() { return PARENT ? esc(kid.name) + '’s' : 'My'; }
  // A parent has now seen every report so far (the "New" badge on their Home).
  function markSeen() {
    var last = S.work.log[S.work.log.length - 1];
    if (PARENT && last) try { localStorage.setItem('hl-parent-seen-' + kid.slug, last.at); } catch (e) {}
  }
  // The first activity still to do, in day order (a locked Mastery Check
  // is skipped; one to try again counts).
  function nextTodo() {
    var out = null;
    S.plan.days.forEach(function (day) {
      day.items.forEach(function (it) {
        if (out) return;
        var wk = S.work.items[it.id] || {};
        var locked = it.way === 'check' && !wk.done && !E.checkOpen(S.plan, S.work, it.topic);
        var retry = it.way === 'check' && wk.done && !E.passed(wk);
        if (!locked && (!wk.done || retry) && window.HL_way(it.way) && E.topic(it.topic)) out = it;
      });
    });
    return out;
  }
  function mapView() {
    markSeen();
    var p = E.progress(S.plan, S.work), tr = E.track(S.plan, S.work);
    shell(who() + ' Holiday Learning Map', PARENT ? 'What ' + esc(kid.name) + ' chose to plan and work on during the break.' : '',
      PARENT ? '<a href="../../index.html">&larr; Home</a>' : '<a href="../index.html">&larr; Term 3</a>');
    var hero = el('section', 'hl-hero' + (PARENT ? '' : ' is-compact'));
    // A Riser sees one short line: the long advice only when it asks them to act.
    var line = PARENT || /behind|missed|passed/i.test(tr.overall.name + tr.overall.line) ? '<p>' + esc(tr.overall.line) + '</p>' : '';
    if (PARENT) {
      // Families: two parts, side by side. Pace (are the days happening?) and
      // results (is it going in?).
      var rs = E.results(S.plan, S.work);
      hero.classList.add('is-two');
      hero.innerHTML = ring(p.pct, 96, 'is-ready') + '<div class="hl-two">' +
        '<div class="hl-part"><span>Pace</span><h2>' + tr.overall.icon + ' ' + tr.overall.name + '</h2><p>' + esc(tr.overall.line) + '</p></div>' +
        '<div class="hl-part is-' + rs.key + '"><span>Results</span><h2>' + rs.icon + ' ' + rs.name + '</h2><p>' + esc(rs.line) + '</p></div>' +
        '<p class="hl-hero-sub"><b>' + p.done + '</b> of ' + p.total + ' activities done · ' + E.fmtMins(p.mins) + ' of ' + E.fmtMins(p.totalMins) + '</p></div>';
    } else hero.innerHTML = ring(p.pct, 64, 'is-ready') + '<div><h2>' + tr.overall.icon + ' ' + tr.overall.name + '</h2>' + line +
      '<p class="hl-hero-sub"><b>' + p.done + '</b> of ' + p.total + ' done</p></div>';
    var acts = el('div', 'hl-hero-acts');
    var rp = el('a', 'hl-btn is-quiet', '📄 Reports' + (S.work.log.length ? ' (' + S.work.log.length + ')' : '')); rp.href = '#reports'; acts.appendChild(rp);
    var pdf = el('a', 'hl-btn is-quiet', '⬇️ PDF'); pdf.href = '#print'; acts.appendChild(pdf);
    if (!PARENT) { var ch = el('a', 'hl-btn is-quiet', '✏️ Plan'); ch.href = '#plan'; acts.appendChild(ch); }
    hero.appendChild(acts);
    // Risers: the next thing to do comes first, as one big button.
    var nextUp = PARENT ? null : nextTodo();
    if (nextUp) {
      var w0 = window.HL_way(nextUp.way), t0n = E.topic(nextUp.topic);
      var go = el('a', 'hl-next', '<span>Up next</span><b>' + w0.icon + ' ' + esc(w0.name) + '</b><small>' + t0n.icon + ' ' + esc(t0n.name) + ' · ' + E.mins(nextUp.way, nextUp.topic) + ' min</small><em>Start →</em>');
      go.href = '#do/' + nextUp.id;
      app.appendChild(go);
    } else if (!PARENT && p.done === p.total && p.total) app.appendChild(el('section', 'hl-next is-done', '<span>All done</span><b>🏆 Every activity finished!</b>'));
    app.appendChild(hero);
    if (PARENT) { var hl = highlightsBoard(); if (hl) app.appendChild(hl); app.appendChild(topicsBoard()); app.appendChild(waysBoard()); app.appendChild(trackBoard(tr)); }
    var grid = el('div', 'hl-mapdays');
    S.plan.days.forEach(function (day, di) {
      if (!day.items.length) return;
      var t0 = tr.days.filter(function (x) { return x.i === di; })[0] || {};
      var doneN = day.items.filter(isDone).length, all = doneN === day.items.length;
      var here = nextUp && day.items.indexOf(nextUp) !== -1;
      var card = el('section', 'hl-mapday is-' + t0.state + (here ? ' is-here' : ''));
      card.id = 'day-' + di;
      // Progress as dots: one per activity, filled when done.
      var dots = '<span class="hl-dots" aria-label="' + doneN + ' of ' + day.items.length + ' done">' + day.items.map(function (x) { return '<i' + (isDone(x) ? ' class="is-on"' : '') + '></i>'; }).join('') + '</span>';
      var head = '<h3>Day ' + (di + 1) + '<small>' + (day.date ? E.fmtDate(day.date, true) : 'No date yet') + '</small></h3>' + (all ? '<span class="hl-pill is-done">✓ Done</span>' : dots);
      var list = el('div', 'hl-mapitems'), lastTopic = null;
      day.items.forEach(function (it) {
        var w = window.HL_way(it.way), t = E.topic(it.topic), wk = S.work.items[it.id] || {};
        if (!w || !t) return;
        // The topic's name once, then its activities under it.
        if (it.topic !== lastTopic) { list.appendChild(el('p', 'hl-item-topic', t.icon + ' ' + esc(t.name))); lastTopic = it.topic; }
        var locked = it.way === 'check' && !wk.done && !E.checkOpen(S.plan, S.work, it.topic);
        var retry = it.way === 'check' && wk.done && !E.passed(wk);
        var state = retry ? 'retry' : wk.done ? 'done' : locked ? 'locked' : 'todo';
        var res = wk.done && wk.attempts && wk.attempts.length ? E.resultFor(it.way, wk.attempts[wk.attempts.length - 1].score, wk.attempts[wk.attempts.length - 1].total) : null;
        var a = el('a', 'hl-mapitem hl-stage-' + w.stage + ' is-' + state + (it === nextUp ? ' is-next' : ''));
        a.href = wk.done && (PARENT || !retry) ? '#report/' + it.id : PARENT || locked ? '#map' : '#do/' + it.id;
        a.innerHTML = '<span class="hl-item-ico">' + w.icon + '</span><span class="hl-item-text"><b>' + esc(w.name) + '</b><small>' + E.mins(it.way, it.topic) + ' min</small>' +
          (res ? '<small class="hl-res is-' + res.key + '">' + res.icon + ' ' + res.name + (it.way === 'check' ? ' · best ' + wk.best + '/' + wk.total : '') + '</small>' : '') + '</span>' +
          '<span class="hl-state">' + { done: '✓', retry: PARENT ? '↻' : '↻', locked: '🔒', todo: PARENT ? '·' : '▶' }[state] + '</span>';
        if (locked && !PARENT) a.addEventListener('click', function (e) { e.preventDefault(); toast('🔒 Do this topic’s other activities first.'); });
        if (PARENT && !wk.done) a.addEventListener('click', function (e) { e.preventDefault(); toast(w.icon + ' ' + w.name + ': ' + ((PEEK[w.id] || [w.line])[0]) + ' Not done yet.'); });
        list.appendChild(a);
      });
      var move = !PARENT && !all ? btn('hl-move' + (t0.state === 'missed' ? ' is-urgent' : ''), t0.state === 'missed' ? '📅 This day has passed: pick a new date' : '📅 Change the date', function () { reschedule(di); }) : null;
      // Open: the day with the next activity, and any missed day (it needs a
      // new date). Every other day folds to one line; tap to open it.
      // Parents on a phone: every day folds, so the page stays short.
      var open = PARENT ? !all && !PHONE : here || t0.state === 'missed';
      if (open) {
        card.appendChild(el('div', 'hl-mapday-head', head));
        if (move) card.appendChild(move);
        card.appendChild(list);
      } else {
        card.classList.add('is-folded');
        var fold = el('details', 'hl-dayfold', '<summary class="hl-mapday-head">' + head + '<span class="hl-fold-ico">▾</span></summary>');
        if (move) fold.appendChild(move);
        fold.appendChild(list); card.appendChild(fold);
      }
      grid.appendChild(card);
    });
    app.appendChild(el('h2', 'hl-section', 'Learning Days' + (PARENT && PHONE ? ' <small class="hl-section-tip">Tap a day to see it</small>' : '')));
    app.appendChild(grid);
    if (!PARENT) {
      var more = el('details', 'hl-more', '<summary>📊 How am I doing?</summary>');
      more.appendChild(topicsBoard()); more.appendChild(trackBoard(tr));
      app.appendChild(more);
    }
  }

  // How each topic is going: its level, from the marked work.
  // Parents: the kinds of activity in this plan, one tap each to see what it
  // is and what it looks like on screen. Only the ones the Riser chose.
  var PEEK = {
    read: ['Steps through a short lesson with worked examples, then a few quick questions to check it went in.', '<i>Example</i> ¾ + ⅛ → make the bottoms the same: 6⁄8 + 1⁄8 = <b>7⁄8</b>'],
    watch: ['Watches a short video lesson inside the map, then picks out the key ideas that are true.', '🎬 6-min video → ✔ / ✘ “To add fractions, add the bottoms too”'],
    practice: ['10 questions, marked one by one. A wrong answer comes back until it’s fixed, with a hint after 3 tries.', 'Q4 of 10 · 2⁄3 − 1⁄6 = <b>[ ½ ]</b> ✓'],
    game: ['A 3-round speed game against the clock: the aim is to beat their own best score.', '⏱️ 0:42 · Round 2 of 3 · Score 14'],
    detective: ['Finds the mistake in someone else’s worked answer, and puts it right.', '“She go to school yesterday.” → <b>went</b>'],
    flash: ['Flip a card, try to remember, rate it. The hard cards come back again.', '🃏 Front: “simile” → Back: comparing with like or as'],
    teach: ['Teaches the idea to someone at home (maybe you!), types the examples they used, then answers questions about it.', 'Example I taught: −3 + 5 = <b>2</b> ✓'],
    create: ['Turns the idea into a short story, song, rap or comic, with real examples inside that the app checks.', '🎵 A rap about tenses with 4 correct examples'],
    mission: ['Uses the skill for real at home, at a shop or in the kitchen, then types the working. Every step is checked.', '🛒 Shopping: 3 × ₹45 = ₹135 ✓'],
    mindmap: ['Builds a mind map from memory, with an example on every branch.', 'Integers → adding · subtracting · on a number line …'],
    write: ['Writes a short piece, checks it against a short list, gets feedback, then makes it better.', '📝 120 words · 5 of 6 checks passed → redraft'],
    check: ['A short set of mixed questions with no hints. Nearly all must be right to master the topic. It can be retried after a short fix-up practice, and the map shows which try it was.', '🏆 7 / 8 → Mastered on the first try']
  };
  function waysBoard() {
    var used = {};
    E.items(S.plan).forEach(function (x) { used[x.item.way] = (used[x.item.way] || 0) + 1; });
    var box = el('section', 'hl-card hl-waysboard');
    box.appendChild(el('h2', 'hl-section', 'The activities ' + esc(kid.name) + ' chose <small class="hl-section-tip">Tap one to see what it is</small>'));
    var grid = el('div', 'hl-peeks');
    window.HL_WAYS.forEach(function (w) {
      if (!used[w.id]) return;
      var pk = PEEK[w.id] || [w.line, ''];
      grid.appendChild(el('details', 'hl-peek', '<summary><span>' + w.icon + '</span><b>' + esc(w.name) + '</b><em>' + used[w.id] + ' in the plan</em></summary>' +
        '<p>' + pk[0] + '</p>' + (pk[1] ? '<div class="hl-peek-eg">' + pk[1] + '</div>' : '')));
    });
    box.appendChild(grid);
    return box;
  }
  // Families: what happened, newest first. Five show; the rest fold away.
  function highlightsBoard() {
    var list = E.highlights(S.plan, S.work);
    if (!list.length) return null;
    var box = el('section', 'hl-card hl-highlights');
    box.appendChild(el('h2', 'hl-section', 'Highlights'));
    function li(h) { return '<li class="' + (h.warn ? 'is-warn' : '') + '"><span>' + h.icon + '</span>' + esc(h.text) + '</li>'; }
    box.appendChild(el('ul', 'hl-hl-list', list.slice(0, 5).map(li).join('')));
    if (list.length > 5) box.appendChild(el('details', 'hl-hl-more', '<summary>' + (list.length - 5) + ' earlier</summary><ul class="hl-hl-list">' + list.slice(5).map(li).join('') + '</ul>'));
    return box;
  }
  function topicsBoard() {
    var box = el('section', 'hl-card hl-topicsboard');
    box.appendChild(el('h2', 'hl-section', 'Topics'));
    var list = el('div', 'hl-levels');
    S.plan.topics.forEach(function (id) {
      var t = E.topic(id); if (!t) return;
      var lv = E.topicLevel(S.plan, S.work, id), L = E.LEVELS[lv];
      var items = E.items(S.plan).filter(function (x) { return x.item.topic === id; });
      var done = items.filter(function (x) { return isDone(x.item); }).length;
      var how = lv === 'mastered' ? E.masteryLine(E.masteryHow(S.plan, S.work, id)) : '';
      list.appendChild(el('div', 'hl-level is-' + lv, '<span class="hl-level-ico">' + L.icon + '</span><div><b>' + esc(t.name) + '</b><small>' + L.name + (how ? ' on the ' + how : ' · ' + done + ' of ' + items.length + ' activities') + '</small></div>'));
    });
    box.appendChild(list);
    var key = el('details', 'hl-key', '<summary>What the levels mean</summary>' + ['mastered', 'confident', 'practising', 'starting', 'none'].map(function (k) { var L = E.LEVELS[k]; return '<p>' + L.icon + ' <b>' + L.name + '</b>: ' + L.line + '</p>'; }).join(''));
    box.appendChild(key);
    return box;
  }

  // Plan vs Progress: each Learning Day's planned date against what's done.
  function trackBoard(tr) {
    var box = el('section', 'hl-card hl-track');
    box.appendChild(el('h2', 'hl-section', 'Plan vs Progress'));
    var LBL = { done: ['✅', 'Done'], missed: ['🔴', 'Date passed'], today: ['🟡', 'Today'], planned: ['⏳', 'Coming up'], nodate: ['⚪', 'No date'] };
    var rows = tr.days.map(function (d) {
      var l = LBL[d.state], doneEarly = d.state === 'done' && d.date && d.date > E.today();
      var st = l[0] + ' ' + (doneEarly ? 'Done early' : l[1]);
      // Phones: day and date share a cell, so time and status both fit.
      if (PHONE) return '<tr class="is-' + d.state + '"><td><b>' + (d.date ? E.fmtDate(d.date) : 'No date') + '</b><small>Day ' + (d.i + 1) + '</small></td><td>' + d.done + '/' + d.total + '</td><td>' + E.fmtMins(d.mins).replace(' min', 'm').replace(' h ', 'h ') + '</td><td>' + st + '</td></tr>';
      return '<tr class="is-' + d.state + '"><td>Day ' + (d.i + 1) + '</td><td>' + (d.date ? E.fmtDate(d.date) : '—') + '</td><td>' + d.done + ' / ' + d.total + '</td><td>' + E.fmtMins(d.mins) + '</td><td>' + st + '</td></tr>';
    }).join('');
    box.appendChild(el('div', 'hl-table-wrap', '<table class="hl-table' + (PHONE ? ' is-phone' : '') + '"><thead><tr>' + (PHONE ? '<th>Day</th><th>Done</th><th>Time</th><th>Status</th>' : '<th>Day</th><th>Planned for</th><th>Activities</th><th>Time</th><th>Status</th>') + '</tr></thead><tbody>' + rows + '</tbody></table>'));
    return box;
  }

  function reschedule(di) {
    var id = S.plan.days[di].id;
    datePicker(di, function () {
      // A Mastery Check now dated before its practice still only opens once
      // the practice is done, so the move is fine: just say so.
      var m = E.meter(S.plan, S.assigned);
      var broken = m.topics.filter(function (t) { return t.todo.some(function (x) { return x.move; }); });
      if (broken.length) toast('Moved. The Mastery Check for ' + E.topic(broken[0].id).name + ' opens once its practice is done.', 'ok');
      mapView();
      var ni = S.plan.days.map(function (x) { return x.id; }).indexOf(id), c = document.getElementById('day-' + ni);
      if (c) c.scrollIntoView({ block: 'center' });
    });
  }

  /* ----- reports ----- */
  function reportsView() {
    markSeen();
    shell(PARENT ? esc(kid.name) + '’s reports' : 'My reports', 'Every activity, newest first. Tap one to see each question: what was right, what was wrong, and the right working.', '<a href="#map">&larr; ' + (PARENT ? 'Learning Map' : 'My Map') + '</a>');
    var bar = el('div', 'hl-hero-acts'); var pdf = el('a', 'hl-btn', '⬇️ Download the full report (PDF)'); pdf.href = '#print'; bar.appendChild(pdf); app.appendChild(bar);
    var log = S.work.log.slice().reverse();
    if (!log.length) { app.appendChild(el('section', 'hl-empty', '<div class="hl-empty-art">📄</div><h2>No reports yet</h2><p>A report appears here as soon as an activity is finished.</p>')); return; }
    var lastDay = '', list;
    log.forEach(function (e, n) {
      var dayIso = E.iso(new Date(e.at));
      if (dayIso !== lastDay) { lastDay = dayIso; app.appendChild(el('h3', 'hl-section is-small', E.fmtDate(dayIso, true))); list = el('div', 'hl-replist'); app.appendChild(list); }
      var w = window.HL_way(e.way), t = E.topic(e.topic), res = E.resultFor(e.way, e.score, e.total);
      var a = el('a', 'hl-rep', '<span class="hl-item-ico">' + (w ? w.icon : '•') + '</span><span class="hl-item-text"><b>' + (w ? esc(w.name) : '') + '</b><small>' + (t ? esc(t.name) : '') + ' · ' + new Date(e.at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) + '</small></span>' +
        (res ? '<span class="hl-res is-' + res.key + '">' + res.icon + ' ' + res.name + '<small>' + e.score + '/' + e.total + '</small></span>' : '<span class="hl-res">✓ Done</span>'));
      a.href = '#report/' + e.item + '/' + (e.id || '');
      list.appendChild(a);
    });
  }
  function attemptOf(rep, id) {
    var list = (rep && rep.attempts) || [];
    return list.filter(function (x) { return x.id === id; })[0] || list[list.length - 1] || null;
  }
  function reportBody(it, at, compact) {
    var w = window.HL_way(it.way), t = E.topic(it.topic), res = E.resultFor(it.way, at.score, at.total);
    var box = el('section', 'hl-report');
    box.innerHTML = '<div class="hl-report-top"><span class="hl-report-ico">' + w.icon + '</span><div><p class="hl-eyebrow">' + new Date(at.at).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) + ' · ' + new Date(at.at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) + '</p><h2>' + esc(w.name) + '</h2><p class="hl-sub">' + t.icon + ' ' + esc(t.name) + '</p></div>' +
      (res ? '<div class="hl-report-res is-' + res.key + '"><b>' + res.icon + ' ' + res.name + '</b><span>' + at.score + ' / ' + at.total + ' right first time</span></div>' : '<div class="hl-report-res"><b>✓ Done</b></div>') + '</div>' +
      (res ? '<p class="hl-report-line">' + esc(res.line) + '</p>' : '') +
      (at.note ? '<p class="hl-report-line">' + esc(at.note) + '</p>' : '');
    if ((at.qs || []).length) {
      var ol = el('ol', 'hl-review');
      at.qs.forEach(function (q) {
        ol.appendChild(el('li', q.ok ? 'is-ok' : 'is-no', '<p>' + mt(q.q) + '</p><p class="hl-review-a">' + (q.ok ? '✓ ' + mt(q.given || '') : '✗ ' + (q.given ? 'First answer: ' + mt(q.given) + '. ' : '') + 'Right answer: <b>' + mt(q.a) + '</b>' + (q.fixed ? ' <em class="hl-fixed">fixed it ✓</em>' : '')) + '</p>' +
          (!q.ok && q.how ? '<p class="hl-review-steps">' + mt(q.how) + '</p>' : '')));
      });
      box.appendChild(ol);
    }
    if (at.photo && !PREVIEW) {
      var pic = el('img', 'hl-report-photo'); pic.alt = 'Photo of the work'; pic.hidden = true; box.appendChild(pic);
      window.eot2Fetch(kid.group, kid.slug, 'holiday-photo-' + at.photo).then(function (r) { if (r && r.state && r.state.img) { pic.src = r.state.img; pic.hidden = false; } });
    }
    if (at.text) box.appendChild(el('div', 'hl-report-text', '<p class="hl-label">What was written</p><p>' + esc(at.text).replace(/\n/g, '<br>') + '</p>'));
    if (at.ai) box.appendChild(aiBox(at.ai));
    return box;
  }
  function reportView(arg) {
    var parts = arg.split('/'), x = findItem(parts[0]);
    if (!x) { location.hash = 'map'; return; }
    shell('Activity report', '', '<a href="#reports">&larr; ' + (PARENT ? 'Reports' : 'My reports') + '</a>');
    var hold = el('div', 'hl-loading', '<div class="hl-spin"></div>'); app.appendChild(hold);
    fetchRep(x.item.id).then(function (rep) {
      hold.remove();
      var at = attemptOf(rep, parts[1]), wk = S.work.items[x.item.id] || {};
      if (!at) { app.appendChild(el('p', 'hl-hint', 'This report isn’t available.')); return; }
      app.appendChild(reportBody(x.item, at));
      if ((wk.attempts || []).length > 1) app.appendChild(el('p', 'hl-hint', 'Done ' + wk.attempts.length + ' times: ' + wk.attempts.map(function (a2) { return a2.total ? a2.score + '/' + a2.total : '✓'; }).join(' → ')));
      if (!PARENT) { var again = el('a', 'hl-btn is-quiet', '↻ Do it again'); again.href = '#do/' + x.item.id; app.appendChild(again); }
    });
  }

  /* ----- the full report, to print or save as PDF ----- */
  function printView() {
    var p = E.progress(S.plan, S.work), tr = E.track(S.plan, S.work);
    app.innerHTML = '';
    var bar = el('div', 'hl-printbar no-print');
    bar.appendChild(el('a', 'hl-btn is-quiet', '&larr; Back')).href = '#map';
    bar.appendChild(btn('hl-btn', '⬇️ Save as PDF / Print', function () { window.print(); }));
    bar.appendChild(el('span', 'hl-hint', 'In the print window, choose “Save as PDF”.'));
    app.appendChild(bar);
    var doc = el('article', 'hl-print');
    doc.innerHTML = '<header class="hl-print-head"><img src="../../assets/lifehub-logo.png" alt="LifeHub"><div><h1>Holiday Learning Report</h1><p><b>' + esc(kid.name) + '</b> · December break ' + E.parseDate(S.win.start).getFullYear() + '–' + String(E.parseDate(S.win.end).getFullYear()).slice(2) + ' · made ' + new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) + '</p></div></header>' +
      '<section class="hl-print-sum"><div><b>' + tr.overall.icon + ' ' + tr.overall.name + '</b><span>' + esc(tr.overall.line) + '</span></div><div><b>' + p.done + ' / ' + p.total + '</b><span>activities done</span></div><div><b>' + E.fmtMins(p.mins) + '</b><span>of ' + E.fmtMins(p.totalMins) + ' planned</span></div></section>';
    doc.appendChild(topicsBoard());
    doc.appendChild(trackBoard(tr));
    doc.appendChild(el('h2', 'hl-section', 'Every activity'));
    app.appendChild(doc);
    var hold = el('div', 'hl-loading', '<div class="hl-spin"></div><p>Gathering every report…</p>'); doc.appendChild(hold);
    var ids = [];
    S.work.log.forEach(function (e) { if (ids.indexOf(e.item) === -1 && findItem(e.item)) ids.push(e.item); });
    Promise.all(ids.map(fetchRep)).then(function () {
      hold.remove();
      var shown = 0;
      S.work.log.forEach(function (e) {
        var x = findItem(e.item), rep = S.reps[e.item];
        var at = rep && (rep.attempts || []).filter(function (a2) { return a2.id === e.id; })[0];
        if (x && at) { doc.appendChild(reportBody(x.item, at, true)); shown++; }
      });
      if (!shown) doc.appendChild(el('p', 'hl-hint', 'No activities finished yet.'));
      var older = S.work.log.length - shown;
      if (older > 0) doc.appendChild(el('p', 'hl-hint', older + ' older attempt' + (older > 1 ? 's are' : ' is') + ' summarised in the table above (each activity keeps its last 5 full reports).'));
    });
    document.title = kid.name + ' – Holiday Learning Report';
    document.body.classList.add('hl-printing');
  }

  /* =================== 3. ACTIVITIES =================== */
  function findItem(id) { var x = E.items(S.plan).filter(function (y) { return y.item.id === id; })[0]; return x || null; }

  // How long an activity took, and how often the page was left (another tab
  // or app). Facilitators see it; Risers and families never do.
  var clock = (function () {
    var c = null;
    function away() { if (c && !c.out) c.out = Date.now(); }
    function back() { if (c && c.out) { var ms = Date.now() - c.out; if (ms > 2000) { c.n++; c.ms += ms; } c.out = 0; } }
    document.addEventListener('visibilitychange', function () { if (document.hidden) away(); else back(); });
    window.addEventListener('blur', away); window.addEventListener('focus', back);
    return {
      start: function (id) { c = { id: id, t0: Date.now(), n: 0, ms: 0, out: 0 }; },
      read: function (id) { if (!c || c.id !== id) return null; back(); return { secs: Math.round((Date.now() - c.t0) / 1000), away: c.n, awaySecs: Math.round(c.ms / 1000) }; }
    };
  })();
  function activity(id) {
    var x = findItem(id);
    if (!x) { location.hash = 'map'; return; }
    var it = x.item, w = window.HL_way(it.way), t = E.topic(it.topic);
    if (it.way === 'check' && !(S.work.items[id] || {}).done && !E.checkOpen(S.plan, S.work, it.topic)) { location.hash = 'map'; return; }
    clock.start(id);
    app.innerHTML = '';
    app.appendChild(el('div', 'eot2-crumb', '<a href="#map">&larr; My Map</a>'));
    var head = el('header', 'hl-acthead hl-stage-' + w.stage, '<span class="hl-act-ico">' + w.icon + '</span><div><p class="hl-eyebrow">Day ' + (x.day + 1) + ' · ' + window.HL_STAGES[w.stage].name + ' · about ' + E.mins(w.id, t.id) + ' min</p><h1>' + esc(w.name) + '</h1><p class="hl-sub">' + t.icon + ' ' + esc(t.name) + '</p></div>');
    head.appendChild(status); setStatus();
    app.appendChild(head);
    var body = el('div', 'hl-act');
    app.appendChild(body);
    var prev = S.work.items[id] || {};
    REC = { qs: [] };
    var done = function (result) { finish(it, w, t, result); };
    var R = { read: runRead, watch: runWatch, practice: runPractice, game: runGame, detective: runDetective, flash: runFlash,
      teach: runUse, mission: runUse, mindmap: runUse, create: runUse, write: runWrite, check: runCheck }[w.id];
    R(body, t, w, it, done, prev);
    if (prev.done && !(w.id === 'check' && prev.fixup)) body.insertBefore(el('p', 'hl-banner is-done', '✓ You did this on ' + day(prev.at) + '. Doing it again makes a new report: your best is kept.'), body.firstChild);
  }

  /* ----- what each activity records, for its report ----- */
  // Every question asked: the question, the right answer, what the Riser
  // gave first, right first time or not, how it works, and whether they
  // fixed it in the correction round.
  var REC = null;
  function short(s, n) { s = String(s == null ? '' : s).replace(/<[^>]+>/g, '').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
  function note(q, a, given, ok, how) {
    if (!REC) return -1;
    REC.qs.push({ q: short(q, 200), a: short(a, 90), given: short(given, 90), ok: !!ok, how: how ? short(how, 260) : '' });
    return REC.qs.length - 1;
  }
  function fixed(i) { if (REC && REC.qs[i]) REC.qs[i].fixed = true; }

  // Full reports live one record per activity (holiday-rep-<item id>), so
  // holiday-work stays small; holiday-work keeps a one-line summary.
  S.reps = {};
  function fetchRep(itemId) {
    if (S.reps[itemId]) return Promise.resolve(S.reps[itemId]);
    if (PREVIEW) return Promise.resolve(S.reps[itemId] = { attempts: [] });
    return window.eot2Fetch(kid.group, kid.slug, 'holiday-rep-' + itemId).then(function (r) {
      return (S.reps[itemId] = (r && r.state) || { attempts: [] });
    }, function () { return { attempts: [] }; });
  }

  // Saves the result, then shows the report straight away.
  function finish(it, w, t, result) {
    var now = new Date().toISOString(), prev = S.work.items[it.id] || {};
    var at = { id: E.uid(), at: now, way: w.id, topic: t.id };
    ['score', 'total', 'note', 'rounds', 'kind', 'who', 'ai', 'photo'].forEach(function (k) { if (result[k] !== undefined && result[k] !== null) at[k] = result[k]; });
    if (result.text) at.text = short(result.text, 3000);
    at.qs = (REC ? REC.qs : []).slice(0, 18);
    var tm = clock.read(it.id);
    if (tm) { at.secs = tm.secs; at.away = tm.away; at.awaySecs = tm.awaySecs; }
    var sum = { id: at.id, at: now };
    if (tm) { sum.secs = tm.secs; sum.away = tm.away; sum.awaySecs = tm.awaySecs; }
    if (at.total) { sum.score = at.score; sum.total = at.total; }
    var rec = Object.assign({}, prev, { done: true, at: now, tries: (prev.tries || 0) + 1, attempts: (prev.attempts || []).concat([sum]).slice(-10) });
    if (at.total) { rec.score = at.score; rec.total = at.total; rec.best = Math.max(prev.best || 0, at.score); }
    if (result.bestRound) rec.bestRound = result.bestRound;
    if (w.id === 'check') rec.fixup = at.score < E.passMark(at.total) && !E.passed(prev);
    delete rec.feel;
    S.work.items[it.id] = rec;
    S.work.log = S.work.log.concat([{ at: now, item: it.id, way: w.id, topic: t.id, score: at.score, total: at.total, id: at.id }]).slice(-400);
    fetchRep(it.id).then(function (rep) {
      rep.attempts = (rep.attempts || []).concat([at]).slice(-5);
      save('holiday-rep-' + it.id, rep, true);
    });
    saveWork(true);
    var mastered = w.id === 'check' && at.score >= E.passMark(at.total);
    var bodyEl = document.querySelector('.hl-act');
    bodyEl.innerHTML = '';
    var res = E.resultFor(w.id, at.score, at.total), L = E.LEVELS[E.topicLevel(S.plan, S.work, t.id)];
    var top = el('section', 'hl-finish');
    top.innerHTML = '<div class="hl-finish-art">' + (mastered ? '🏆' : res ? res.icon : '🌟') + '</div><h2>' + (mastered ? 'Topic mastered!' : w.id === 'check' ? 'So close: another go needed' : 'Activity done!') + '</h2>' +
      (res ? '<p class="hl-finish-score">' + res.name + ' · ' + at.score + ' / ' + at.total + ' right first time</p>' : at.note ? '<p class="hl-finish-score">' + esc(at.note) + '</p>' : '') +
      '<p class="hl-finish-level">' + esc(t.name) + ' is now: <b>' + L.icon + ' ' + L.name + '</b></p>' +
      (w.id === 'check' && !mastered ? '<p class="hl-hint">Look at the ones you missed below. Next time you open the Mastery Check, a short Fix-up Practice comes first, then a fresh check. As many goes as you need.</p>' : '') +
      '<p>How did it feel?</p>';
    var feels = el('div', 'hl-feels');
    [['easy', '😎', 'Easy'], ['ok', '🙂', 'Just right'], ['hard', '😅', 'Hard']].forEach(function (f) {
      feels.appendChild(btn('hl-feel', '<span>' + f[1] + '</span>' + f[2], function (e) {
        rec.feel = f[0]; saveWork(true);
        Array.prototype.forEach.call(feels.children, function (b) { b.classList.remove('is-on'); });
        e.currentTarget.classList.add('is-on');
      }));
    });
    top.appendChild(feels);
    // One big way on: straight into the next activity. The map is the
    // quiet second choice; the full report folds away below.
    var nav = el('div', 'hl-navrow hl-onward'), nx = nextTodo();
    if (nx) {
      var nw = window.HL_way(nx.way), nt = E.topic(nx.topic);
      var go = el('a', 'hl-btn hl-go', '<span>Next</span>' + nw.icon + ' ' + esc(nw.name) + ' <small>' + nt.icon + ' ' + esc(nt.name) + '</small><em>→</em>'); go.href = '#do/' + nx.id; nav.appendChild(go);
    }
    var back = el('a', 'hl-btn' + (nx ? ' is-quiet' : ''), '🗺️ My map'); back.href = '#map'; nav.appendChild(back);
    top.appendChild(nav);
    bodyEl.appendChild(top);
    var repFold = el('details', 'hl-repfold', '<summary>📄 See my report</summary>');
    repFold.appendChild(reportBody(it, at));
    bodyEl.appendChild(repFold);
    if (mastered || E.progress(S.plan, S.work).done === E.items(S.plan).length) confetti();
    window.scrollTo(0, 0);
    REC = null;
  }

  /* ----- answering one question (shared by Practice, Beat the Clock, Mastery Check) ----- */
  // opts: { feedback: true|false, onAnswer(ok, given) }
  function questionEl(qn, opts) {
    var box = el('div', 'hl-q');
    // A finger still resting where the last answer was mustn't make the
    // new question look already answered.
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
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
      nav.appendChild(btn('hl-btn', i < t.lesson.length - 1 ? 'Next →' : 'Check I’ve got it →', function () { if (i < t.lesson.length - 1) { i++; card(); } else if (E.CHALLENGE && E.questions(t.id, 1).length) trueFalse(body, t, done, 'read', '', function (f1, n1) {
          drill(body, E.withBosses(t.id, 5, 2), t.id, 'Now use it', function (f2, n2) { done({ score: f1 + f2, total: n1 + n2 }); });
        }); else trueFalse(body, t, done, 'read'); }));
      body.appendChild(nav);
    }
    card();
  }
  // True or false for each statement; wrong ones come back until right.
  function trueFalse(body, t, done, kind, label, onEnd) {
    var list = E.statements(t.id, 6), queue = list.slice(), firstTry = 0, seen = {};
    function next() {
      body.innerHTML = '';
      if (!queue.length) return onEnd ? onEnd(firstTry, list.length) : done({ score: firstTry, total: list.length });
      body.appendChild(progressBar(list.length - queue.length, list.length));
      var s = queue[0];
      window.__hlTF = s; // the statement on screen (used by the automated tests)
      var box = el('section', 'hl-q', '<p class="hl-eyebrow">' + (label || (kind === 'watch' ? 'Catch the key ideas' : 'Quick check')) + ': true or false?</p><p class="hl-q-text">' + mt(s.s) + '</p>');
      var o = el('div', 'hl-opts is-two');
      var msg = el('p', 'hl-q-msg');
      [['True', true], ['False', false]].forEach(function (v) {
        o.appendChild(btn('hl-opt', v[0] === 'True' ? '👍 True' : '👎 False', function () {
          var ok = v[1] === s.ok;
          Array.prototype.forEach.call(o.children, function (b) { b.disabled = true; });
          box.classList.add(ok ? 'is-right' : 'is-wrong');
          if (seen[s.s] === undefined) { if (ok) firstTry++; seen[s.s] = note(s.s, s.ok ? 'True' : 'False', v[0], ok, ''); }
          else if (ok) fixed(seen[s.s]);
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
  // The lesson video plays right here. When it reaches the end the box
  // ticks itself; the box can be ticked by hand too (if the player can't
  // report back).
  var CHANNEL = { mathantics: 'Math Antics', corbettmaths: 'Corbettmaths' };
  var ytReady = null;
  function loadYT() {
    if (ytReady) return ytReady;
    ytReady = new Promise(function (res) {
      if (window.YT && window.YT.Player) return res(window.YT);
      var prevCb = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () { if (prevCb) prevCb(); res(window.YT); };
      var sc = document.createElement('script'); sc.src = 'https://www.youtube.com/iframe_api'; sc.async = true;
      sc.onerror = function () { res(null); };
      document.head.appendChild(sc);
      setTimeout(function () { res(window.YT && window.YT.Player ? window.YT : null); }, 8000);
    });
    return ytReady;
  }
  // “Math Antics - Multi-Digit Addition” → “Multi-Digit Addition”.
  function shortTitle(v) {
    var x = v.title.replace(/^(Math Antics|Algebra Basics|GCSE Maths)\s*[-:]\s*/i, '').split(/\s+[|–]\s+|\s+-\s+(?=[A-Z][a-z]+ ?[A-Za-z]*$)/)[0].replace(/[^\w\s'’&,:()%-]+/g, '').trim();
    return x.length > 46 ? x.slice(0, 45).trim() + '…' : x;
  }
  function runWatch(body, t, w, it, done) {
    var vids = (window.HL_VIDEOS || {})[t.id] || [];
    body.innerHTML = '';
    var box = el('section', 'hl-lesson');
    var watched = el('label', 'hl-check', '<input type="checkbox"> I watched the whole video');
    if (vids.length) {
      box.appendChild(el('h2', '', '1. Watch the video'));
      box.appendChild(el('p', 'hl-sub', 'Watch it right here. Pause and try the examples yourself.' + (vids.length > 1 ? ' Two videos to choose from: watch either one.' : '')));
      var tabs = el('div', 'hl-vtabs'), frame = el('div', 'hl-video'), cur = -1, player = null;
      var show = function (i) {
        if (i === cur) return; cur = i;
        Array.prototype.forEach.call(tabs.children, function (b, j) { b.classList.toggle('is-on', j === i); });
        frame.innerHTML = '<div id="hl-yt"></div>';
        var v = vids[i];
        loadYT().then(function (YT) {
          if (cur !== i) return;
          if (!YT) { frame.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(v.id) + '?rel=0&modestbranding=1" title="' + esc(v.title) + '" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen></iframe>'; return; }
          player = new YT.Player('hl-yt', { videoId: v.id, host: 'https://www.youtube-nocookie.com',
            playerVars: { rel: 0, modestbranding: 1, playsinline: 1 },
            events: { onStateChange: function (e) {
              if (e.data === 0) { var cb = watched.querySelector('input'); cb.checked = true; watched.classList.add('is-auto'); toast('Video finished. Now catch the key ideas!', 'ok'); }
            } } });
        });
      };
      if (vids.length > 1) {
        vids.forEach(function (v, i) { tabs.appendChild(btn('hl-vtab', '<b>' + esc(shortTitle(v)) + '</b><small>' + esc(CHANNEL[v.ch] || v.ch) + '</small>', function () { show(i); })); });
        box.appendChild(tabs);
      }
      box.appendChild(frame);
      box.appendChild(el('p', 'hl-vtitle', '')); 
      var title = box.lastChild;
      var paintTitle = function () { var v = vids[Math.max(0, cur)]; title.textContent = v.title + ' · ' + (CHANNEL[v.ch] || v.ch); };
      tabs.addEventListener('click', paintTitle);
      show(0); paintTitle();
    } else {
      // Your own topics: no video chosen for them yet, so a search.
      var q = encodeURIComponent(t.video || t.name);
      box.appendChild(el('h2', '', '1. Watch a short lesson'));
      box.appendChild(el('p', 'hl-sub', 'Pick one video (8–15 minutes is perfect). Watch it properly, then come back here.'));
      var links = el('div', 'hl-links');
      links.innerHTML = '<a class="hl-link-card" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=' + q + '"><b>YouTube</b><small>Search: “' + esc(t.video || t.name) + '”</small></a>';
      box.appendChild(links);
      watched = el('label', 'hl-check', '<input type="checkbox"> I watched a video about ' + esc(t.name));
    }
    box.appendChild(watched);
    body.appendChild(box);
    var go = btn('hl-btn', '2. Catch the key ideas →', function () {
      if (!watched.querySelector('input').checked) { toast('Watch the video to the end first (or tick the box once you have).'); return; }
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
      done({ text: v.join('\n'), note: '3 things learnt, in their own words' });
    }));
    body.appendChild(box);
  }

  /* ----- a set of questions with the correction loop ----- */
  // A wrong answer shows how it works, then a fresh one like it comes back
  // at the end until it's right. onEnd(rightFirstTime, total).
  function drill(body, qs, topicId, label, onEnd) {
    var N = qs.length, queue = qs.map(function (q) { return { q: q, retry: false, rec: -1 }; }), first = 0, solved = 0;
    function next() {
      body.innerHTML = '';
      if (!queue.length) return onEnd(first, N);
      body.appendChild(progressBar(solved, N));
      var cur = queue[0];
      if (cur.retry) body.appendChild(el('p', 'hl-retry', '↺ Fix-it round: one like the one you missed'));
      else if (cur.q.boss !== undefined) body.appendChild(el('p', 'hl-eyebrow', '🧠 Brain-buster: take your time, use paper'));
      else if (label) body.appendChild(el('p', 'hl-eyebrow', label));
      var qe = questionEl(cur.q, { onAnswer: function (ok, given) {
        queue.shift();
        if (!cur.retry) cur.rec = note(cur.q.q, cur.q.a, given, ok, (cur.q.steps || []).join('  '));
        if (ok) { solved++; if (!cur.retry) first++; else fixed(cur.rec); }
        else queue.push({ q: E.another(topicId, cur.q), retry: true, rec: cur.rec });
        qe.appendChild(btn('hl-btn', queue.length ? 'Next →' : 'Finish →', next));
      } });
      body.appendChild(qe); qe.focusInput();
    }
    next();
  }

  /* ----- Practice Set: 10 questions, correction loop ----- */
  function runPractice(body, t, w, it, done) {
    var qs = E.CHALLENGE ? E.withBosses(t.id, 15, 3) : E.questions(t.id, 10);
    drill(body, qs, t.id, '', function (first, N) { done({ score: first, total: N }); });
  }

  /* ----- Beat the Clock: up to 3 rounds of 60 seconds ----- */
  // Every question is recorded for the report; finish after any round.
  function runGame(body, t, w, it, done, prev) {
    var round = 0, scores = [], best = prev.bestRound || 0, right = 0, asked = 0;
    var deck = E.questions(t.id, 80), di = 0;
    function intro() {
      body.innerHTML = '';
      var box = el('section', 'hl-lesson hl-game-intro', '<h2>⏱️ Round ' + (round + 1) + ' of 3</h2><p>Answer as many as you can in <b>' + E.GAME_SECS + ' seconds</b>. A wrong answer just shows you the right one, then you move on.' + (best ? ' Your best round so far: <b>' + best + '</b>.' : '') + '</p>');
      box.appendChild(btn('hl-btn is-big', 'Go!', play));
      body.appendChild(box);
    }
    function nextQ() {
      if (di >= deck.length) { deck = E.questions(t.id, 80); di = 0; }
      return deck[di++];
    }
    function play() {
      var left = E.GAME_SECS, score = 0, timer;
      body.innerHTML = '';
      var top = el('div', 'hl-gametop', '<span class="hl-clock">' + E.GAME_SECS + '</span><span class="hl-gscore">⭐ 0</span>');
      body.appendChild(top);
      var area = el('div'); body.appendChild(area);
      function ask() {
        area.innerHTML = '';
        var qn = nextQ();
        var qe = questionEl(qn, { feedback: false, onAnswer: function (ok, given) {
          asked++; if (ok) right++;
          note(qn.q, qn.a, given, ok, (qn.steps || []).join('  '));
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
      var box = el('section', 'hl-lesson', '<h2>' + (newBest ? '🎉 New best: ' : 'Round score: ') + score + '</h2><p>Rounds so far: ' + scores.join(' · ') + '</p>');
      var finishGame = function () { done({ score: right, total: asked, rounds: scores, bestRound: best, note: 'Rounds: ' + scores.join(' · ') + ' right in ' + E.GAME_SECS + ' seconds' + (newBest ? ' (a new personal best!)' : '') }); };
      var nav = el('div', 'hl-navrow');
      if (round < 3) {
        nav.appendChild(btn('hl-btn', 'Play round ' + (round + 1) + ' →', intro));
        nav.appendChild(btn('hl-btn is-quiet', 'Finish and see my report', finishGame));
      } else nav.appendChild(btn('hl-btn', 'See my report →', finishGame));
      box.appendChild(nav);
      body.appendChild(box);
    }
    intro();
  }

  /* ----- Mistake Detective ----- */
  function runDetective(body, t, w, it, done) {
    var cases = E.cases(t.id, E.CHALLENGE ? 8 : 5), i = 0, firstTry = 0;
    function next() {
      body.innerHTML = '';
      if (i >= cases.length) return done({ score: firstTry, total: cases.length });
      body.appendChild(progressBar(i, cases.length));
      var c = cases[i], wrongTaps = 0, firstPick = '';
      var box = el('section', 'hl-q hl-det', '<p class="hl-eyebrow">Case ' + (i + 1) + ' of ' + cases.length + '</p>');
      if (c.kind === 'steps') {
        box.appendChild(el('p', 'hl-q-text', mt(c.q)));
        box.appendChild(el('p', 'hl-det-ask', '🔍 Someone solved it like this. <b>Tap the line with the mistake.</b>'));
        var ol = el('ol', 'hl-det-steps');
        c.steps.forEach(function (s, si) {
          var li = btn('hl-det-step', mt(s), function () { tap(si === c.wrong, li, s); });
          ol.appendChild(el('li')).appendChild(li);
        });
        box.appendChild(ol);
      } else {
        box.appendChild(el('p', 'hl-det-ask', '🔍 <b>Tap the part that’s wrong.</b>'));
        var line = el('p', 'hl-det-words');
        c.parts.forEach(function (p, pi) { line.appendChild(btn('hl-det-word', esc(p.t), function (e) { tap(pi === c.wrong, e.currentTarget, p.t); })); line.appendChild(document.createTextNode(' ')); });
        box.appendChild(line);
      }
      var msg = el('p', 'hl-q-msg'); box.appendChild(msg);
      body.appendChild(box);
      function tap(ok, elx, txt) {
        if (box.classList.contains('is-found')) return;
        if (!ok) { if (!firstPick) firstPick = 'Picked “' + txt + '” first'; wrongTaps++; elx.classList.add('is-miss'); msg.className = 'hl-q-msg is-near'; msg.textContent = wrongTaps > 1 ? 'Look closely at each one. Check it yourself.' : 'That one’s fine. Keep looking!'; return; }
        box.classList.add('is-found'); elx.classList.add('is-hit');
        msg.className = 'hl-q-msg is-ok'; msg.textContent = 'Found it! Now, what should it be?';
        var o = el('div', 'hl-opts');
        c.opts.forEach(function (v) {
          o.appendChild(btn('hl-opt', mt(v), function (e) {
            var right = v === c.fix;
            if (!right) { if (!firstPick) firstPick = 'Chose “' + v + '” as the fix'; e.currentTarget.classList.add('is-picked'); e.currentTarget.disabled = true; wrongTaps++; msg.className = 'hl-q-msg is-near'; msg.textContent = 'Not that one. Have another look.'; return; }
            Array.prototype.forEach.call(o.children, function (b) { b.disabled = true; });
            e.currentTarget.classList.add('is-answer');
            if (!wrongTaps) firstTry++;
            var r = note((c.kind === 'steps' ? c.q + ' — find the wrong line' : 'Find the mistake: ' + c.s), c.fix, wrongTaps ? firstPick : c.fix, !wrongTaps, c.why || '');
            if (wrongTaps) fixed(r);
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
    var deck = E.shuffle(t.flash || []).map(function (f) { return { f: f, n: 0, rec: -1 }; }), total = deck.length, got = 0, firstGo = 0;
    function next() {
      body.innerHTML = '';
      if (!deck.length) return done({ score: firstGo, total: total });
      body.appendChild(progressBar(got, total));
      var c = deck[0];
      var card = el('button', 'hl-flash');
      card.type = 'button';
      card.innerHTML = '<span class="hl-flash-inner"><span class="hl-flash-front">' + (c.n ? '<em class="hl-flash-again">↺ Again (' + c.n + ' of 2)</em>' : '') + mt(c.f[0]) + '<small>Say the answer in your head, then tap to flip</small></span><span class="hl-flash-back">' + mt(c.f[1]) + '</span></span>';
      body.appendChild(card);
      var rate = el('div', 'hl-navrow'); rate.hidden = true;
      rate.appendChild(btn('hl-btn is-quiet', '😕 Didn’t know it', function () {
        if (c.rec < 0) c.rec = note(c.f[0], c.f[1], 'Didn’t know it', false, '');
        c.n++; deck.shift();
        // Comes back later in the pile, at most twice; then it's set aside
        // (it shows in the report as one to learn).
        if (c.n <= 2) deck.push(c); else { got++; toast('That one’s in your report to learn. Moving on.'); }
        next();
      }));
      rate.appendChild(btn('hl-btn', '✓ Knew it', function () { if (!c.n) { firstGo++; note(c.f[0], c.f[1], c.f[1], true, ''); } else fixed(c.rec); got++; deck.shift(); next(); }));
      card.addEventListener('click', function () { card.classList.toggle('is-flipped'); rate.hidden = false; });
      body.appendChild(rate);
    }
    next();
  }

  /* ----- photos ----- */
  // Shrinks a photo to a JPEG that fits one record and saves it as its own record.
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
  var aiOn = null;
  function aiReady() {
    if (!aiOn) aiOn = fetch('/api/holiday/status', { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.json() : {}; })
      .then(function (d) { return d.checker === 'on'; }).catch(function () { return false; });
    return aiOn;
  }
  function aiCheck(t, w, p) {
    if (PREVIEW && !params.get('ai')) return Promise.resolve(null);
    return aiReady().then(function (on) { return on ? aiPost(t, w, p) : null; });
  }
  function aiPost(t, w, p) {
    var body = { kid: kid.slug, topic: t.name, subject: t.subject, way: w.id, task: p.task || '', checklist: p.checklist || [], text: p.text || '', image: p.image || '', ideas: (t.ideas && t.ideas.yes) || [] };
    return fetch('/api/holiday/check', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.ok ? r.json() : null; }).then(function (d) { return d && d.verdict ? d : null; }).catch(function () { return null; });
  }
  function aiBox(ai) {
    var ok = ai.verdict !== 'try-again';
    return el('div', 'hl-ai ' + (ok ? 'is-ok' : 'is-redo'), '<p class="hl-ai-t">' + (ai.verdict === 'great' ? '🌟 Excellent work' : ai.verdict === 'good' ? '👍 Good work' : '🛠️ Nearly: have another go') + '</p><p>' + esc(ai.feedback) + '</p>' +
      ((ai.checks || []).length ? '<ul class="hl-ai-checks">' + ai.checks.map(function (c) { return '<li class="' + (c.met ? 'is-ok' : 'is-no') + '">' + (c.met ? '✓ ' : '✗ ') + esc(c.point) + '</li>'; }).join('') + '</ul>' : '') +
      ((ai.tips || []).length ? '<ul>' + ai.tips.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : ''));
  }
  /* ----- The app's own quality checks (holiday-quality.js) ----- */
  var wordsP = null;
  function loadWords() {
    if (window.HL_WORDS) return Promise.resolve();
    if (!wordsP) wordsP = new Promise(function (res) {
      var sc = document.createElement('script'); sc.src = 'holiday-words.js';
      sc.onload = res; sc.onerror = function () { wordsP = null; res(); };
      document.head.appendChild(sc);
    });
    return wordsP;
  }
  // Typed, not pasted: the piece has to be the Riser's own.
  function noPaste(ta) {
    ['paste', 'drop'].forEach(function (ev) {
      ta.addEventListener(ev, function (e) { e.preventDefault(); toast('Type it yourself: pasting isn’t allowed here.'); });
    });
  }
  function srcText(t, task) { return [task || '', JSON.stringify(t.lesson || ''), JSON.stringify((t.ideas && t.ideas.yes) || []), JSON.stringify(t.task || '')].join(' '); }
  function quality(t, text, form, min, task, evidence) {
    return E.quality ? E.quality(text, { topic: t, form: form, min: min, source: srcText(t, task), evidence: evidence }) : { checks: [], ready: true, score: 0, total: 0 };
  }
  // Must-pass rules first, then the quality points; the passing ones folded away.
  function qualityList(q) {
    var bad = q.checks.filter(function (c) { return !c.ok; }), ok = q.checks.filter(function (c) { return c.ok && !c.gate; });
    var li = function (c) { return '<li class="' + (c.ok ? 'is-ok' : 'is-no') + '">' + (c.ok ? '✓ ' : '✗ ') + esc(c.label) + (c.ok || !c.note ? '' : ' <small>' + esc(c.note) + '</small>') + '</li>'; };
    return el('div', 'hl-quality', '<ul class="hl-rules">' + bad.map(li).join('') + '</ul>' +
      (ok.length ? '<details class="hl-peek"><summary>✓ ' + ok.length + ' check' + (ok.length > 1 ? 's' : '') + ' passed</summary><ul class="hl-rules">' + ok.map(li).join('') + '</ul></details>' : ''));
  }
  // After 3 tries that didn't pass: what's missing and what's expected,
  // with an example for each. If only a rule that could misjudge good work
  // is left (an unusual word, one point short), the Riser can send it;
  // the report says so. Repeats, copying and too-short work never get through.
  function triesHelp(st, q, t, out, send) {
    st.tries = (st.tries || 0) + 1;
    if (st.tries < 3) {
      out.appendChild(el('p', 'hl-hint', st.tries === 1 ? 'Fix the ✗ ones above. Stuck? After 3 tries you’ll get step-by-step help.' : 'One more try, then step-by-step help appears.'));
      return;
    }
    var bad = q.checks.filter(function (c) { return !c.ok && !c.gate; });
    var gate = q.checks.filter(function (c) { return c.gate && !c.ok; })[0];
    var rows = bad.map(function (c) {
      var h = E.qualityHelp(c, t);
      var specific = c.note && /\d|“|Check these|couldn’t/.test(c.note);
      return '<li><b>' + esc(c.label) + '</b>' + (specific ? ' <small>' + esc(c.note) + '</small>' : '') + '<br>' + esc(h.what) + (h.ex ? '<br><i>' + esc(h.ex) + '</i>' : '') + (c.must ? '' : ' <span class="hl-opt-tag">a point</span>') + '</li>';
    }).join('');
    // The help replaces the plain ✗ list, so nothing is said twice.
    var plain = out.querySelector('.hl-quality > .hl-rules'); if (plain) plain.remove();
    var box = el('div', 'hl-help', '<p class="hl-help-t">💡 Here’s exactly what’s still needed</p>' +
      (gate ? '<p>' + esc(gate.note.replace('Improve the points marked ✗.', '')) + 'Each one marked “a point” counts.</p>' : '') + '<ol>' + rows + '</ol>');
    if (q.near && send) {
      box.appendChild(el('p', 'hl-hint', 'Sure your work is right? You can send it as it is. Your report will show which checks weren’t met.'));
      box.appendChild(btn('hl-btn is-quiet', 'My work is right: send it', function () { st.sentAnyway = q.checks.filter(function (c) { return !c.ok && !c.gate; }).map(function (c) { return c.label; }); send(); }));
    }
    out.appendChild(box);
  }
  // Every quality point goes in the report; musts fixed on the way are marked fixed.
  function noteQuality(q, failedMust) {
    q.checks.forEach(function (c) {
      if (c.gate) return;
      var i = note('Quality: ' + c.label, '✓', c.ok ? '✓' : (c.note || '✗'), c.ok, '');
      if (c.must && failedMust && failedMust[c.label]) fixed(i);
    });
    return { score: q.score, total: q.total };
  }
  function checking(box) { var c = el('p', 'hl-checking', '<span class="hl-spin"></span> Checking your work…'); box.appendChild(c); return c; }

  // The AI coach, when it's set up: a comment for the report, never a mark.
  function coach(t, w, p) {
    return Promise.race([aiCheck(t, w, p), new Promise(function (r) { setTimeout(function () { r(null); }, 25000); })]);
  }

  /* ----- Teach It Back, Real-World Mission, Mind Map, Story/Song/Comic ----- */
  // 1. Do the real thing (away from the screen).  2. Maths: type the real
  // calculations; each is checked exactly, wrong ones must be fixed.
  // 3. Questions on the topic, framed by the activity, with the correction
  // loop. The photo is an optional extra for the report.
  var USE = {
    teach: { calcs: 2, calcTitle: 'Type the examples you taught, with their answers', qs: 3, qLabel: '🙋 Your learner asks you…',
      steps: ['Explain the big idea in your own words', 'Work through an example together', 'Let them try one on their own', 'Check their answer with them'],
      away: 'Do this with someone at home, away from the screen. Come back when you’ve finished teaching.' },
    mission: { calcs: 3, calcTitle: 'Type each calculation you did, with its answer', qs: 2, qLabel: '🌍 One more like your mission',
      steps: ['Read the mission above', 'Do it for real, away from the screen', 'Jot down what you did and what you found out'],
      away: 'This happens in real life, away from the screen. Come back when you’ve done it.' },
    mindmap: { calcs: 3, calcTitle: 'Type one worked example from 3 different branches', qs: 0, tf: true, qLabel: '🗺️ Check your branches',
      steps: ['Topic in the middle', 'A branch for each big idea', 'An example on every branch', 'Colours and little drawings'],
      away: 'Do this on paper. Come back when your mind map is finished.' },
    create: { calcs: 2, calcTitle: 'Type the worked examples that are in your piece', qs: 2, qLabel: '🎵 Check the idea behind it',
      steps: ['Choose what you’ll make', 'Put the real idea, and real examples of it, inside', 'Read it or perform it to someone'] }
  };
  // What the AI checker marks, point by point, for each way.
  function aiPoints(t, w, data) {
    var n = t.name, maths = t.subject === 'math';
    if (w.id === 'create') return ['You use ' + n + ' correctly all the way through', 'You include at least 3 clear examples of ' + n, maths ? 'Every number and answer in it is correct' : 'Your examples are correct', 'It is a complete ' + (data.kind || 'piece').toLowerCase() + ' with a clear start and end'];
    if (w.id === 'mission') return ['You say what you actually did', 'You used ' + n + ' in a real situation', maths ? 'Your numbers and working are correct' : 'Your examples are correct', 'You say what you found out'];
    if (w.id === 'mindmap') return ['The topic is in the middle', 'There is a branch for each big idea of ' + n, 'Every branch has an example', 'The examples are correct'];
    return [];
  }
  function runUse(body, t, w, it, done, prev) {
    var U = USE[w.id], calcs = t.subject === 'math' && t.gen, hasQs = E.questions(t.id, 1).length > 0;
    var data = { text: '', kind: '', who: prev.who || '', photo: null, img: null, q: null }, score = 0, total = 0, ai = null, aiRounds = 0, calcsDone = false, failed = {};
    loadWords();
    var lang = t.subject !== 'math', evid = t.id.indexOf('w-') !== 0;
    var FORM = { 'Story': 'story', 'Song or rap': 'song', 'Poem': 'poem', 'Comic': 'comic' };
    function minFor() { return Math.round((w.id === 'create' ? (data.kind === 'Story' ? 60 : data.kind === 'Comic' ? 30 : 40) : w.id === 'mission' ? 25 : 15) * (t.challenge ? 1.5 : 1)); }
    function formFor() { return w.id === 'create' ? FORM[data.kind] || 'story' : w.id; }
    // Does this way need typed text checked? (Maths teach is checked by its typed sums.)
    function needsText() { return w.id === 'create' || w.id === 'mission' || w.id === 'mindmap' || (w.id === 'teach' && !calcs); }
    // Run the quality checks; show them; true when it can go.
    var tries = {};
    function judge(out, step, send) {
      var q = quality(t, data.text, formFor(), minFor(), task, evid);
      q.checks.forEach(function (c) { if (c.must && !c.ok) failed[c.label] = 1; });
      out.innerHTML = ''; out.appendChild(qualityList(q));
      data.q = q;
      if (!q.ready) triesHelp(tries[step] = tries[step] || {}, q, t, out, send);
      return q.ready;
    }
    var task = t[w.id] || ('Use ' + t.name + ' in a ' + w.name.toLowerCase() + '.');
    var STEPS = ['Do it', 'Show it', 'Quick questions'];
    function head(box, n, title, line) {
      box.appendChild(el('ol', 'hl-steps is-small', STEPS.map(function (x, i) { return '<li class="' + (i < n ? 'is-done' : i === n ? 'is-on' : '') + '"><span>' + (i < n ? '✓' : i + 1) + '</span>' + x + '</li>'; }).join('')));
      box.appendChild(el('h2', '', title));
      if (line) box.appendChild(el('p', 'hl-sub', line));
    }
    // 1. Do it: the task, clearly, and nothing else.
    function one() {
      body.innerHTML = '';
      var box = el('section', 'hl-lesson');
      head(box, 0, 'Step 1 of 3: Do it', w.id === 'create' ? 'Make it right here.' : U.away);
      if (w.id === 'mindmap') {
        box.appendChild(el('p', 'hl-task', 'Make a mind map of <b>' + esc(t.name) + '</b> on paper, <b>from memory</b>.'));
        box.appendChild(el('ol', 'hl-howto', U.steps.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('')));
        box.appendChild(el('details', 'hl-peek', '<summary>Stuck? Peek at the branches</summary><p>' + mt(task) + '</p>'));
      } else {
        box.appendChild(el('p', 'hl-task', mt(task)));
        box.appendChild(el('ol', 'hl-howto', U.steps.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('')));
      }
      var msg = el('p', 'hl-q-msg');
      if (w.id === 'create') {
        box.appendChild(el('p', 'hl-label', 'What will you make?'));
        var area = el('div');
        box.appendChild(chips(['Story', 'Song or rap', 'Poem', 'Comic'], data.kind, function (v) { data.kind = v; paintCreate(); }));
        box.appendChild(area);
        var paintCreate = function () {
          area.innerHTML = '';
          if (!data.kind) return;
          var comic = data.kind === 'Comic', song = data.kind !== 'Story' && !comic, min = minFor();
          if (comic) area.appendChild(el('p', 'hl-hint', 'Type your comic: <b>one line for each panel</b> (at least 4), with who speaks and what they say. You can draw it on paper too.'));
          else if (song) area.appendChild(el('p', 'hl-hint', 'Put <b>each line on a new line</b>: at least 8 lines, and make some of them rhyme.'));
          var ta = el('textarea', 'hl-input hl-writing'); ta.rows = 9; ta.value = data.text;
          ta.placeholder = comic ? 'Riya: Look, the kite is stuck in the tree!\nArjun: …' : 'Write your ' + data.kind.toLowerCase() + ' here…';
          noPaste(ta);
          var wc = el('p', 'hl-wc'), count = function () { var n = (ta.value.match(/\S+/g) || []).length; wc.textContent = n + ' words' + (n < min ? ' (at least ' + min + ')' : ' ✓'); wc.classList.toggle('is-ok', n >= min); };
          ta.addEventListener('input', function () { data.text = ta.value; count(); }); count();
          area.appendChild(ta); area.appendChild(wc);
        };
        paintCreate();
      }
      var qout = el('div');
      box.appendChild(qout);
      box.appendChild(msg);
      box.appendChild(btn('hl-btn is-big', w.id === 'create' ? 'Check it →' : 'I’ve done it →', function () {
        if (w.id === 'create' && !data.kind) { msg.className = 'hl-q-msg is-near'; msg.textContent = 'Choose what you’ll make.'; return; }
        if (w.id !== 'create') return two();
        loadWords().then(function () {
          if (!judge(qout, 1, two)) { msg.className = 'hl-q-msg is-near'; msg.textContent = 'Not ready yet: fix the ones marked ✗, then check again.'; return; }
          two();
        });
      }));
      body.appendChild(box);
    }
    // 2. Show it: the evidence the app (and the AI checker) marks.
    function two() {
      body.innerHTML = '';
      var box = el('section', 'hl-lesson');
      head(box, 1, 'Step 2 of 3: Show it', w.id === 'teach' ? 'Tell the app who you taught' + (calcs ? ', and type the examples you used.' : ', and type the examples you taught.')
        : w.id === 'mission' ? 'Tell the app what you did' + (calcs ? ', and type your working.' : '.')
        : w.id === 'create' ? '✓ Your ' + data.kind.toLowerCase() + ' passed the checks.' + (calcs ? ' Now type the worked examples in it.' : '')
        : 'Type your mind map’s branches' + (calcs ? ', and 3 examples from it.' : '.'));
      if (ai) box.appendChild(aiBox(ai));
      if (w.id === 'teach') {
        box.appendChild(el('p', 'hl-label', 'Who did you teach?'));
        box.appendChild(chips(['Mum', 'Dad', 'Brother', 'Sister', 'Grandparent', 'Cousin', 'Friend', 'Someone else'], data.who, function (v) { data.who = v; }));
      }
      var ta = null, qout = el('div');
      var ask = w.id === 'mission' ? ['What did you do, and what did you find out?', 'I … and I found out that …', 'Write at least ' + minFor() + ' words: what you did, how, and what you found out.']
        : w.id === 'mindmap' ? ['Type your branches', 'Nouns: the dog, Delhi\nVerbs: run, think\n…', 'One branch on each line, like this: <b>Branch name: an example</b>. At least 4 branches.']
        : w.id === 'teach' && !calcs ? ['Type 3 example sentences you taught', 'One example on each line…', 'The examples you used to teach it, each a full sentence.']
        : (w.id === 'create' && ai) ? ['Improve it here', '', ''] : null;
      if (ask) {
        box.appendChild(el('p', 'hl-label', ask[0]));
        if (ask[2]) box.appendChild(el('p', 'hl-hint', ask[2]));
        ta = el('textarea', 'hl-input' + (w.id === 'create' ? ' hl-writing' : '')); ta.rows = w.id === 'create' ? 9 : 5; ta.value = data.text; ta.placeholder = ask[1];
        noPaste(ta);
        ta.addEventListener('input', function () { data.text = ta.value; });
        box.appendChild(ta);
      }
      box.appendChild(qout);
      if (w.id !== 'teach') {
        var phBox = el('details', 'hl-photofold', '<summary>📷 Add a photo <span class="hl-opt-tag">optional</span></summary>');
        if (data.photo) phBox.open = true;
        var ph = photoPicker(function (id) { data.photo = id; data.img = ph.data(); }, data.photo);
        phBox.appendChild(ph.el); box.appendChild(phBox);
      }
      var calcBox = el('div');
      var rows = calcs && !calcsDone ? calcRows(calcBox) : [];
      box.appendChild(calcBox);
      var msg = el('p', 'hl-q-msg'); box.appendChild(msg);
      calcBox.addEventListener('calcok', function () { if (rows.every(function (r) { return r.ok; })) { msg.className = 'hl-q-msg'; msg.textContent = ''; } });
      box.appendChild(btn('hl-btn is-big', 'Check it →', function () {
        var why = '';
        if (w.id === 'teach' && !data.who) why = 'Choose who you taught.';
        else if (rows.some(function (r) { return !r.ok; })) why = 'Get every calculation checked ✓ first (fix any that aren’t right).';
        if (why) { msg.className = 'hl-q-msg is-near'; msg.textContent = why; return; }
        loadWords().then(function () {
          var go = function () {
            if (rows.length) { calcsDone = true; score += rows.filter(function (r) { return r.first; }).length; total += rows.length; rows = []; }
            aiStep(box);
          };
          if (((needsText() && w.id !== 'create') || (w.id === 'create' && ai)) && !judge(qout, 2, go)) { msg.className = 'hl-q-msg is-near'; msg.textContent = 'Not ready yet: fix the ones marked ✗, then check again.'; return; }
          if (rows.length) { calcsDone = true; score += rows.filter(function (r) { return r.first; }).length; total += rows.length; rows = []; }
          aiStep(box);
        });
      }));
      body.appendChild(box);
    }
    // The AI checker marks the piece point by point, when it's set up.
    // One chance to improve it if it isn't there yet.
    function aiStep(box) {
      var points = aiPoints(t, w, data);
      if (!points.length || !data.text) return three();
      var c = checking(box);
      coach(t, w, { task: task, text: data.text, image: data.img || '', checklist: points }).then(function (a) {
        c.remove();
        if (!a) return three();
        ai = a; aiRounds++;
        if (a.verdict === 'try-again' && aiRounds < 2) { two(); window.scrollTo(0, 0); toast('Have a look at the checker’s comments, improve it, then check again.'); return; }
        three();
      });
    }
    // Typed working, checked exactly by E.calc.
    function calcRows(box) {
      var need = E.CALC_NEED[t.id] || null, ex = need && need.ex ? need.ex.split('=')[0].trim() : '3/4 + 1/2';
      box.appendChild(el('p', 'hl-label', '🧮 ' + U.calcTitle));
      box.appendChild(el('p', 'hl-hint', 'Type the whole sum and its answer, like <b>' + esc(ex) + ' = …</b>. Each one is checked straight away.'));
      var rows = [], seen = [];
      for (var k = 0; k < U.calcs; k++) (function (k) {
        var row = el('div', 'hl-calc'), inp = el('input', 'hl-input'), m = el('p', 'hl-q-msg');
        inp.type = 'text'; inp.autocomplete = 'off'; inp.setAttribute('aria-label', 'Calculation ' + (k + 1)); inp.placeholder = (k + 1) + '.  ' + ex + ' = …';
        var r = { tries: 0, ok: false, first: null, rec: -1 };
        var go = btn('hl-q-go', 'Check', function () {
          var v = inp.value.trim(), c = E.calc(v, need);
          if (c.empty) { m.className = 'hl-q-msg is-near'; m.textContent = 'Type your calculation first.'; return; }
          // The same sum written the other way round (1/4 + 1/2) counts as the same one.
          var lhs = (v.split('=')[0].match(/\d+(?:[.\/]\d+)?|[+\-×÷*x%^]/gi) || []).sort().join(' ');
          if (c.ok && seen.some(function (x, j) { return j !== k && x === lhs; })) { m.className = 'hl-q-msg is-near'; m.textContent = 'You’ve used that one already: type a different example.'; return; }
          r.tries++;
          if (r.first === null) { r.first = c.ok; r.rec = note('Your working: ' + v, c.ok ? v : (c.value ? v.split('=')[0].trim() + ' = ' + c.value : 'a complete sum with its answer'), v, c.ok, c.ok ? '' : c.note); }
          if (c.ok) {
            seen[k] = lhs; r.ok = true; if (r.first === false) { fixed(r.rec); if (REC && REC.qs[r.rec]) REC.qs[r.rec].a = v; }
            row.classList.add('is-right'); inp.disabled = true; go.disabled = true;
            box.dispatchEvent(new Event('calcok'));
            m.className = 'hl-q-msg is-ok'; m.textContent = '✓ Correct' + (r.first ? '' : ': fixed!');
          } else { m.className = 'hl-q-msg is-no'; m.textContent = c.note + ' Fix it and check again.'; }
        });
        inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); go.click(); } });
        var line = el('div', 'hl-ans'); line.appendChild(inp); line.appendChild(go);
        row.appendChild(line);
        var keys = el('div', 'hl-keys');
        ['+', '−', '×', '÷', '/', '=', '%', '^', '(', ')'].forEach(function (s) { keys.appendChild(btn('', s, function () { inp.value += s === '−' ? '-' : s; inp.focus(); })); });
        row.appendChild(keys); row.appendChild(m);
        box.appendChild(row); rows.push(r);
      })(k);
      return rows;
    }
    // 3. Quick questions on the topic, with the correction loop.
    function three() {
      var n = calcs ? U.qs : Math.max(U.qs, 4);
      var after = function (f, N) { score += f; total += N; end(); };
      var label = 'Step 3 of 3 · ' + U.qLabel;
      if (U.tf && E.statements(t.id, 6).length) return trueFalse(body, t, done, 'mindmap', label, after);
      if (!n || !hasQs) return end();
      drill(body, E.questions(t.id, n), t.id, label, after);
    }
    function end() {
      var bits = [];
      if (w.id === 'teach' && data.who) bits.push('Taught: ' + data.who);
      if (w.id === 'create' && data.kind) bits.push('Made: ' + data.kind);
      // The app's quality points count in the score, like every other answer.
      if (data.q) {
        var qs = noteQuality(data.q, failed); score += qs.score; total += qs.total;
        bits.push('Quality checks: ' + qs.score + ' / ' + qs.total + ' (' + E.qualityName(data.q).name + ')');
        var anyway = [].concat((tries[1] || {}).sentAnyway || [], (tries[2] || {}).sentAnyway || []);
        if (anyway.length) bits.push('Sent after 3 tries without: ' + anyway.join(', '));
      }
      // The AI checker's points too, when it's switched on.
      if (ai && (ai.checks || []).length) {
        ai.checks.forEach(function (c) { note('Checker: ' + c.point, '✓', c.met ? '✓' : '✗', !!c.met, ''); });
        score += ai.checks.filter(function (c) { return c.met; }).length; total += ai.checks.length;
        bits.push('Checked by the AI checker' + (aiRounds > 1 ? ' (improved once)' : ''));
      }
      if (!total) bits.push(t.custom ? 'Your own topic: not auto-marked' : 'Done');
      done({ score: total ? score : undefined, total: total || undefined, text: data.text, photo: data.photo, who: data.who || undefined, kind: data.kind || undefined, ai: ai, note: bits.join(' · ') });
    }
    one();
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

  /* ----- Write & Improve: write, rule checks, questions, coach ----- */
  // The app checks the rules it can check exactly (length, sentences,
  // capitals, end marks, “i”, run-ons) and must-fix them; the AI coach,
  // when set up, adds comments and a chance to improve. It never marks.
  function writeChecks(t, task, text) {
    var q = quality(t, text, 'write', task.min, task.prompt, true);
    var i = /(^|[\s"“(])i([\s,.'’!?]|$)/.exec(text);
    q.checks.splice(q.checks.length - 1, 0, { label: 'The word “I” is a capital', ok: !i, note: i ? 'You wrote a small “i”.' : '', must: true });
    if (i) q.ready = false;
    return q;
  }
  function runWrite(body, t, w, it, done, prev) {
    var task = t.task || { prompt: 'Write a short piece (at least 100 words) that shows you can use ' + t.name + ' well.', checklist: ['Uses ' + t.name + ' correctly', 'Clear beginning, middle and end', 'Capitals and full stops', 'Checked it by reading aloud'], min: 100 };
    var draft = prev.draft || '', firstChecks = null, ai = null, firstText = '', rounds = 0, score = 0, total = 0, finalQ = null, failed = {}, wtries = {};
    loadWords();
    function paint() {
      body.innerHTML = '';
      var box = el('section', 'hl-lesson');
      box.appendChild(el('ol', 'hl-steps is-small', '<li class="is-on"><span>1</span>Write</li><li><span>2</span>Check</li><li><span>3</span>Questions</li><li><span>4</span>Report</li>'));
      box.appendChild(el('h2', '', ai ? '✏️ Improve your writing' : '📝 Write'));
      box.appendChild(el('p', 'hl-task', esc(task.prompt)));
      box.appendChild(el('details', 'hl-peek', '<summary>What makes it good</summary><ul>' + task.checklist.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul>'));
      if (ai) box.appendChild(aiBox(ai));
      var ta = el('textarea', 'hl-input hl-writing'); ta.rows = 12; ta.value = draft; ta.placeholder = 'Start writing here…';
      noPaste(ta);
      var wc = el('p', 'hl-wc');
      var count = function () { var n = (ta.value.match(/\S+/g) || []).length; wc.textContent = n + ' words' + (n < task.min ? ' (at least ' + task.min + ')' : ' ✓'); wc.classList.toggle('is-ok', n >= task.min); };
      ta.addEventListener('input', function () { draft = ta.value; count(); if (!PARENT) { S.work.items[it.id] = Object.assign({}, S.work.items[it.id], { draft: draft }); saveWork(); } });
      count();
      box.appendChild(ta); box.appendChild(wc);
      var list = el('div'); box.appendChild(list);
      var msg = el('p', 'hl-q-msg'); box.appendChild(msg);
      box.appendChild(btn('hl-btn', 'Check my writing', function (e) {
        var b = e.currentTarget;
        loadWords().then(function () {
        var q = writeChecks(t, task, ta.value);
        if (!firstChecks) { firstChecks = q; firstText = ta.value; }
        q.checks.forEach(function (c) { if (c.must && !c.ok) failed[c.label] = 1; });
        list.innerHTML = ''; list.appendChild(qualityList(q));
        if (!q.ready) {
          msg.className = 'hl-q-msg is-near'; msg.textContent = 'Not ready yet: fix the ones marked ✗, then check again.';
          triesHelp(wtries, q, t, list, function () { finalQ = q; draft = ta.value; questions(); });
          return;
        }
        finalQ = q;
        msg.className = 'hl-q-msg is-ok'; msg.textContent = '✓ It passes: ' + q.score + ' of ' + q.total + ' quality points. ' + (q.score < q.total ? 'You can still improve the ✗ ones, or go on.' : 'Brilliant!');
        b.disabled = true;
        rounds++;
        var c = checking(box);
        coach(t, w, { text: ta.value, task: task.prompt, checklist: task.checklist }).then(function (a2) {
          c.remove();
          if (a2 && rounds < 2) {
            ai = a2;
            box.appendChild(aiBox(a2));
            var nav = el('div', 'hl-navrow');
            nav.appendChild(btn('hl-btn is-quiet', '✏️ Improve it first', function () { paint(); }));
            nav.appendChild(btn('hl-btn', 'Next →', questions));
            box.appendChild(nav);
            return;
          }
          if (a2) ai = a2;
          questions();
        });
        });
      }));
      body.appendChild(box);
    }
    function questions() {
      var qs0 = noteQuality(finalQ, failed); score = qs0.score; total = qs0.total;
      var qs = E.questions(t.id, 4);
      if (!qs.length) return end();
      drill(body, qs, t.id, '🧠 Four quick questions on ' + t.name, function (f, N) { score += f; total += N; end(); });
    }
    function end() {
      // The checker's points on the final version count in the score too.
      if (ai && (ai.checks || []).length) {
        ai.checks.forEach(function (c) { note('Checker: ' + c.point, '✓', c.met ? '✓' : '✗', !!c.met, ''); });
        score += ai.checks.filter(function (c) { return c.met; }).length; total += ai.checks.length;
      }
      S.work.items[it.id] = Object.assign({}, S.work.items[it.id], { draft: '' });
      done({ score: score, total: total, text: draft, ai: ai, note: 'Quality checks: ' + finalQ.score + ' / ' + finalQ.total + ' (' + E.qualityName(finalQ).name + ')' + (wtries.sentAnyway ? ' · Sent after 3 tries without: ' + wtries.sentAnyway.join(', ') : '') + (rounds > 1 ? ' · Improved after feedback' : (firstText !== draft ? ' · Fixed after the checks' : '')) });
    }
    paint();
  }

  /* ----- Mastery Check: 8 questions, results at the end ----- */
  // Not passed? A 5-question Fix-up Practice comes first next time, then a
  // fresh check. As many goes as it takes; no one has to step in.
  function runCheck(body, t, w, it, done, prev) {
    var fixNote = '';
    function intro() {
      body.innerHTML = '';
      var box = el('section', 'hl-lesson hl-game-intro', '<h2>🏆 Mastery Check</h2><p>' + E.MASTERY.n + ' questions on ' + esc(t.name) + '. No hints this time: you see how you did at the end. Get <b>' + E.MASTERY.pass + ' or more</b> to master the topic.' +
        (prev.best ? ' Your best so far: <b>' + prev.best + ' / ' + E.MASTERY.n + '</b>.' : '') + '</p>');
      box.appendChild(btn('hl-btn is-big', 'Start', start));
      body.appendChild(box);
    }
    function fixup() {
      body.innerHTML = '';
      var box = el('section', 'hl-lesson hl-game-intro', '<h2>🛠️ Fix-up Practice first</h2><p>Last time you got <b>' + (prev.score || 0) + ' / ' + E.MASTERY.n + '</b>. Five practice questions with help first, then a fresh Mastery Check.</p>');
      box.appendChild(btn('hl-btn is-big', 'Start the Fix-up', function () {
        drill(body, E.questions(t.id, 5), t.id, '🛠️ Fix-up Practice', function (f, N) {
          REC = { qs: [] };
          fixNote = 'Fix-up Practice first: ' + f + '/' + N + ' right first time';
          prev.fixup = false;
          S.work.items[it.id] = Object.assign({}, S.work.items[it.id], { fixup: false }); saveWork(true);
          intro();
        });
      }));
      body.appendChild(box);
    }
    function start() {
      var qs = E.mastery(t.id), i = 0, answers = [];
      REC = { qs: [] };
      function next() {
        body.innerHTML = '';
        if (i >= qs.length) {
          var score = answers.filter(function (a) { return a.ok; }).length;
          qs.forEach(function (q, k) { note(q.q, q.a, answers[k].given, answers[k].ok, (q.steps || []).join('  ')); });
          return done({ score: score, total: qs.length, note: fixNote });
        }
        body.appendChild(progressBar(i, qs.length));
        var qe = questionEl(qs[i], { feedback: false, onAnswer: function (ok, given) { answers.push({ ok: ok, given: given }); i++; setTimeout(next, 150); } });
        body.appendChild(qe); qe.focusInput();
      }
      next();
    }
    if (prev.fixup) fixup(); else intro();
  }
})();
