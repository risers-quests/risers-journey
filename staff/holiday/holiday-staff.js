/* Holiday Learning Map — the facilitators' page (staff/holiday/).

   Overview   every Riser: topics set?, plan sent?, how far they've got
   #topics/x  choose a Riser's topics from the catalogue (gap / nearly
              there), their strengths, a note, extra topics
   #kid/x     their plan vs progress, topic levels, and every activity's
              report (all marked by the app: nothing waits for staff)
   #import    paste the assessment report; it finds the Risers and topics

   Records (see term-3/holiday/holiday-engine.js for their shapes):
     term-3/staff/holiday-gaps      everyone's topics, and open/closed
     <group>/<kid>/holiday-plan     the Riser's plan (read here)
     <group>/<kid>/holiday-work     their work (read here)
     <group>/<kid>/holiday-rep-<id> one activity's full reports (read here) */
(function () {
  var E = window.HL, app = document.getElementById('app');
  var staff = null; try { staff = localStorage.getItem('rj-staff-name'); } catch (e) {}
  var KIDS = window.EOT2_KIDS.slice();
  var G = { open: false, kids: {} }, D = {}; // D[slug] = { plan, work }
  var loaded = false;

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function btn(cls, html, on) { var b = el('button', cls, html); b.type = 'button'; if (on) b.addEventListener('click', on); return b; }
  function when(iso) { return iso ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ', ' + new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : ''; }
  function kidOf(slug) { return KIDS.filter(function (k) { return k.slug === slug; })[0]; }
  function toast(msg, kind) {
    var t = el('div', 'hl-toast' + (kind ? ' is-' + kind : ''), esc(msg)); document.body.appendChild(t);
    setTimeout(function () { t.classList.add('is-in'); }, 10);
    setTimeout(function () { t.classList.remove('is-in'); setTimeout(function () { t.remove(); }, 300); }, 2400);
  }

  /* ---------- load / save ---------- */
  // Like eot2Fetch, but a refused or failed read is noted, so "nothing
  // saved yet" and "couldn't read it" never look the same.
  var FAILED = [];
  function read(k, week) {
    return fetch(eot2SyncUrl(k.group, k.slug, week), { headers: { 'X-Site-Key': window.EOT2_SITE_KEY } })
      .then(function (r) { if (!r.ok) { FAILED.push(k.name + ' (' + r.status + ')'); return null; } return r.json(); })
      .then(function (d) { return d && d.found && d.data ? d.data : null; })
      .catch(function () { FAILED.push(k.name + ' (no internet)'); return null; });
  }
  function loadAll() {
    app.innerHTML = '<div class="hl-loading"><div class="hl-spin"></div><p>Loading everyone’s maps…</p></div>';
    var jobs = [window.eot2Fetch('term-3', 'staff', 'holiday-gaps').then(function (r) { G = (r && r.state) || { open: false, kids: {} }; G.kids = G.kids || {}; })];
    FAILED = [];
    KIDS.forEach(function (k) {
      jobs.push(Promise.all([
        read(k, 'holiday-plan'),
        read(k, 'holiday-work')
      ]).then(function (r) {
        D[k.slug] = { plan: r[0] && r[0].state, work: (r[1] && r[1].state) || { items: {} }, at: r[0] && r[0].updatedAt };
        var pl = D[k.slug].plan; if (pl) { pl.topics = Array.isArray(pl.topics) ? pl.topics.filter(function (id) { return typeof id === 'string'; }) : []; pl.days = (Array.isArray(pl.days) ? pl.days : []).filter(function (x) { return x && typeof x === 'object'; }); pl.days.forEach(function (x) { x.items = (Array.isArray(x.items) ? x.items : []).filter(function (it) { return it && it.topic && window.HL_way(it.way); }); }); }
        D[k.slug].work.items = D[k.slug].work.items || {}; D[k.slug].work.log = D[k.slug].work.log || [];
      }));
    });
    return Promise.all(jobs).then(function () {
      Object.keys(G.kids).forEach(function (s) { E.addCustom(G.kids[s].custom || []); });
      loaded = true;
    });
  }
  // Read the latest first, change only this part, write it back: two
  // facilitators editing different Risers don't undo each other.
  function saveGaps(change) {
    return window.eot2Fetch('term-3', 'staff', 'holiday-gaps').then(function (r) {
      var latest = (r && r.state) || { open: false, kids: {} }; latest.kids = latest.kids || {};
      change(latest); latest.by = staff; latest.at = new Date().toISOString();
      return window.eot2Save('term-3', 'staff', 'holiday-gaps', latest).then(function (res) {
        if (res.ok) { G = latest; toast('Saved', 'ok'); } else toast('Not saved: check the internet and try again.', 'err');
        return res.ok;
      });
    });
  }
  /* ---------- per-Riser summary ---------- */
  function summary(slug) {
    var a = G.kids[slug], d = D[slug] || {}, plan = d.plan;
    // The pretend Riser plans with sample topics when staff haven't set any.
    if (!(a && (a.topics || []).length) && plan && (plan.topics || []).length) a = { topics: plan.topics.map(function (id) { return { id: id, level: 'gap' }; }) };
    var s = { topics: (a && a.topics || []).length, state: 'none', label: 'No topics yet', pct: 0, waiting: 0 };
    if (!s.topics) return s;
    if (!plan || !E.items(plan).length) { s.state = 'set'; s.label = 'Topics set · not started'; return s; }
    if (!plan._submitted) { var m = E.meter(plan, a); s.state = 'planning'; s.label = 'Planning · meter ' + m.pct + '%'; s.pct = m.pct; return s; }
    var p = E.progress(plan, d.work), tr = E.track(plan, d.work);
    s.state = p.done === p.total ? 'done' : 'doing'; s.pct = p.pct;
    var rs = E.results(plan, d.work), mv = E.moves(plan);
    s.label = (p.done === p.total ? 'Finished!' : p.done + ' / ' + p.total + ' activities') + ' · ' + tr.overall.icon + ' ' + tr.overall.name + ' · ' + rs.icon + ' ' + rs.name + (mv.length ? ' · 🔁 ' + mv.length + ' moved' : '');
    s.mastered = plan.topics.filter(function (id) { return E.mastered(plan, d.work, id); }).length;
    return s;
  }
  /* ---------- routing ---------- */
  function route() {
    if (!loaded) return;
    var h = location.hash.replace(/^#/, ''), m;
    window.scrollTo(0, 0);
    if ((m = /^topics\/(.+)$/.exec(h)) && kidOf(m[1])) return topicsView(m[1]);
    if ((m = /^kid\/(.+)$/.exec(h)) && kidOf(m[1])) return kidView(m[1]);
    if (h === 'import') return importView();
    if (h === 'print') return printView(sentSlugs());
    if ((m = /^print\/(.+)$/.exec(h)) && kidOf(m[1])) return printView([m[1]]);
    overview();
  }
  function head(title, sub, crumb) {
    app.innerHTML = '';
    if (crumb) app.appendChild(el('div', 'eot2-crumb', crumb));
    app.appendChild(el('header', 'hl-head', '<div><p class="hl-eyebrow">December break · Term 3</p><h1>' + title + '</h1>' + (sub ? '<p class="hl-sub">' + sub + '</p>' : '') + '</div>'));
  }

  /* ---------- overview ---------- */
  function overview() {
    head('Holiday Plans', 'Each Riser plans how they’ll close their gaps over the break: their topics, ways of learning and days. Set their topics from their report, then follow their progress here.',
      '<a href="../term-3/index.html">&larr; Term 3</a>');
    var top = el('div', 'hs-top');
    var open = el('div', 'hs-open' + (G.open ? ' is-on' : ''));
    open.innerHTML = '<div><b>' + (G.open ? '🟢 Open to Risers' : '⚪ Closed to Risers') + '</b><small>' + (G.open ? 'Risers with topics can plan and start.' : 'Risers see “opens soon”. Set topics first, then open it.') + '</small></div>';
    open.appendChild(btn('hl-btn' + (G.open ? ' is-quiet' : ''), G.open ? 'Close it' : 'Open it', function () {
      if (!G.open && !confirm('Open the Holiday Learning Map to every Riser who has topics?')) return;
      saveGaps(function (l) { l.open = !G.open; }).then(overview);
    }));
    top.appendChild(open);
    var ia = el('a', 'hs-tile', '<b>📋</b><span>Import topics from the report</span>'); ia.href = '#import'; top.appendChild(ia);
    var sent = sentSlugs().length;
    var pr = el('a', 'hs-tile', '<b>🖨️</b><span>Print sent plans<small>' + (sent ? sent + ' sent so far: one page each, every day of the break' : 'None sent yet') + '</small></span>'); pr.href = '#print'; top.appendChild(pr);
    var pa = el('a', 'hs-tile', '<b>👀</b><span>Preview as a Riser<small>Sample topics. Nothing is saved, so it won’t show here. To test the whole thing, sign in as Aarav.</small></span>'); pa.href = '../../term-3/holiday/index.html?view=staff'; pa.target = '_blank'; top.appendChild(pa);
    app.appendChild(top);

    if (FAILED.length) app.appendChild(el('p', 'hs-warn', '⚠ Couldn’t read the maps of ' + esc(FAILED.filter(function (x, i, a) { return a.indexOf(x) === i; }).join(', ')) + '. What’s shown for them may be out of date: sign in again or reload.'));
    var list = el('section', 'hl-card hs-kids');
    KIDS.forEach(function (k) {
      var s = summary(k.slug);
      var row = el('div', 'hs-kid is-' + s.state);
      row.innerHTML = '<div class="hs-kid-name"><span class="hs-av">' + k.name.charAt(0) + '</span><div><b>' + esc(k.name) + (k.slug === 'tester' ? ' <small>(pretend Riser)</small>' : '') + '</b><small>' + (s.topics ? s.topics + ' topic' + (s.topics > 1 ? 's' : '') : 'No topics') + (s.mastered ? ' · 🏆 ' + s.mastered + ' mastered' : '') + (D[k.slug] && D[k.slug].at ? ' · saved ' + esc(when(D[k.slug].at)) : '') + '</small></div></div>' +
        '<div class="hs-kid-state"><span class="hs-pill is-' + s.state + '">' + esc(s.label) + '</span>' + (s.state === 'doing' || s.state === 'done' || s.state === 'planning' ? '<div class="hl-bar"><i style="width:' + Math.min(100, s.pct) + '%"></i></div>' : '') + '</div>';
      var acts = el('div', 'hs-kid-acts');
      if (s.topics) acts.appendChild(levelSwitch(k.slug));
      var t = el('a', 'hl-btn is-quiet', s.topics ? 'Topics' : 'Set topics'); t.href = '#topics/' + k.slug; acts.appendChild(t);
      if (D[k.slug] && D[k.slug].plan && E.items(D[k.slug].plan).length) { var p = el('a', 'hl-btn', 'Plan & reports'); p.href = '#kid/' + k.slug; acts.appendChild(p); }
      row.appendChild(acts);
      list.appendChild(row);
    });
    app.appendChild(list);
  }

  // Difficulty: Medium (the default) or Hard. Facilitators only: Risers and
  // families never see it. Saves straight away.
  function levelSwitch(slug) {
    var a = G.kids[slug] || {}, box = el('div', 'hs-level');
    ['Medium', 'Hard'].forEach(function (name) {
      var hard = name === 'Hard', on = !!a.challenge === hard;
      box.appendChild(btn('hs-lv' + (on ? ' is-on' : '') + (hard ? ' is-hard' : ''), name, function () {
        if (on) return;
        saveGaps(function (l) { if (l.kids[slug]) l.kids[slug].challenge = hard; }).then(function (ok) { if (ok) { toast(kidOf(slug).name + ': ' + name); overview(); } });
      }));
    });
    box.title = 'Difficulty (only facilitators see this)';
    return box;
  }

  /* ---------- topics for one Riser ---------- */
  function topicsView(slug) {
    var k = kidOf(slug);
    var a = JSON.parse(JSON.stringify(G.kids[slug] || { topics: [], strengths: [], note: '', custom: [] }));
    a.topics = a.topics || []; a.strengths = a.strengths || []; a.custom = a.custom || [];
    var sent = D[slug] && D[slug].plan && D[slug].plan._submitted;
    head(esc(k.name) + '’s topics', 'Tap a topic once for <b>🧱 Build it</b> (a gap to build from the ground up), twice for <b>✨ Polish it</b> (nearly there), again to take it off. Add every gap from their report: the Riser chooses which to work on, and sees them in learning order (what helps with what). Building a topic takes about 1¾ hours, polishing one about 1¼.',
      '<a href="#">&larr; Holiday Plans</a>');
    if (sent) app.appendChild(el('p', 'hl-banner', '⚠️ ' + esc(k.name) + ' has already sent their plan. Changing topics now won’t change it: open their plan again (on Plan &amp; work) if they need to redo it.'));
    function find(id) { return a.topics.filter(function (x) { return x.id === id; })[0]; }
    var box = el('section', 'hl-card');
    function paint() {
      box.innerHTML = '';
      var countLine = el('p', 'hs-count', '<b>' + a.topics.length + '</b> topics · ' + a.topics.filter(function (x) { return x.level !== 'nearly'; }).length + ' to build, ' + a.topics.filter(function (x) { return x.level === 'nearly'; }).length + ' to polish · about ' +
        E.fmtMins(a.topics.reduce(function (s, x) { return s + E.NEEDS[x.level === 'nearly' ? 'nearly' : 'gap'].mins; }, 0)) + ' of holiday work');
      box.appendChild(countLine);
      ['math', 'lang', 'write'].forEach(function (sub) {
        var S = E.SUBJECTS[sub];
        box.appendChild(el('h3', 'hl-subject', '<span style="background:' + S.soft + ';color:' + S.color + '">' + S.icon + '</span>' + S.name));
        var list = el('div', 'hs-tlist');
        // Their topics first; the rest of the catalogue folded away below.
        var others = el('div', 'hs-tlist'), fold = el('details', 'hs-others', '<summary>＋ Add another ' + S.name + ' topic</summary>');
        E.all().concat(a.custom.map(function (c) { return E.topic(c.id); }).filter(Boolean)).filter(function (t) { return t.subject === sub; }).forEach(function (t) {
          var x = find(t.id), lvl = x ? (x.level === 'nearly' ? 'nearly' : 'gap') : 'off';
          var row = el('div', 'hs-trow is-' + lvl);
          var main = btn('hs-tbtn', '<span>' + t.icon + '</span><b>' + esc(t.name) + '</b><small>' + (t.custom ? 'Extra topic' : t.band === 'A' ? 'Grades 4–6' : 'Grades 6–8') + '</small><em>' + { off: '', gap: '🧱 Build it', nearly: '✨ Polish it' }[lvl] + '</em>', function () {
            if (!x) a.topics.push({ id: t.id, level: 'gap' });
            else if (x.level !== 'nearly') x.level = 'nearly';
            else a.topics = a.topics.filter(function (y) { return y.id !== t.id; });
            paint();
          });
          row.appendChild(main);
          (x ? list : others).appendChild(row);
        });
        if (!list.children.length) list.appendChild(el('p', 'hl-hint', 'None yet.'));
        box.appendChild(list);
        fold.appendChild(others); box.appendChild(fold);
      });
      // Extra topics not in the catalogue.
      box.appendChild(el('h3', 'hl-subject', '<span style="background:#f3f0e8">⭐</span>A topic that isn’t here'));
      var add = el('div', 'hs-add');
      add.innerHTML = '<input class="hl-input" placeholder="e.g. Speed, distance and time" maxlength="60"><select class="hl-input"><option value="math">Maths</option><option value="lang">Language Arts</option><option value="write">Writing</option></select>';
      add.appendChild(btn('hl-btn is-quiet', 'Add', function () {
        var name = add.querySelector('input').value.trim(); if (name.length < 3) return toast('Type the topic’s name.');
        var id = 'c-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 30);
        if (E.topic(id)) return toast('That one’s already there.');
        var c = { id: id, name: name, subject: add.querySelector('select').value };
        a.custom.push(c); E.addCustom([c]); a.topics.push({ id: id, level: 'gap' }); paint();
      }));
      box.appendChild(add);
      box.appendChild(el('p', 'hl-hint', 'Extra topics have no built-in questions, so the app can’t mark them: Risers learn them with videos, teaching, missions, mind maps and writing, and the reports show what they wrote.'));
    }
    paint();
    app.appendChild(box);

    var more = el('section', 'hl-card');
    more.innerHTML = '<h3 class="hs-h">💪 Strengths to celebrate</h3><p class="hl-hint">Shown to them in green. Separate with commas.</p><input class="hl-input hs-str" maxlength="300">' +
      '<h3 class="hs-h">💬 A note for them</h3><textarea class="hl-input hs-note" rows="2" maxlength="400" placeholder="e.g. Your fractions are so close! Let’s make them rock solid."></textarea>' +
      '<h3 class="hs-h">At least how many topics must they choose?</h3><select class="hl-input hs-min"></select>' +
      '<h3 class="hs-h">🚀 Difficulty <small>(only facilitators see this)</small></h3><label class="hs-chal"><input type="checkbox" class="hs-chal-on"> <b>Hard</b>: harder questions where the topic has them, extra “going further” ideas, longer writing, a 10-question Mastery Check (9 to pass) and 45-second Beat the Clock rounds. Unticked is Medium.</label>';
    more.querySelector('.hs-str').value = a.strengths.join(', ');
    more.querySelector('.hs-note').value = a.note || '';
    var sel = more.querySelector('.hs-min');
    [1, 2, 3, 4, 5, 6].forEach(function (n) { var o = el('option', '', n === 3 ? '3 (default)' : String(n)); o.value = n; sel.appendChild(o); });
    sel.value = a.minTopics || 3;
    more.querySelector('.hs-chal-on').checked = !!a.challenge;
    app.appendChild(more);

    var bar = el('div', 'hs-savebar');
    bar.appendChild(btn('hl-btn is-quiet', 'Cancel', function () { location.hash = ''; }));
    bar.appendChild(btn('hl-btn', 'Save ' + esc(k.name) + '’s topics', function () {
      a.strengths = more.querySelector('.hs-str').value.split(',').map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 10);
      a.note = more.querySelector('.hs-note').value.trim();
      a.minTopics = +sel.value;
      a.challenge = more.querySelector('.hs-chal-on').checked;
      a.custom = a.custom.filter(function (c) { return a.topics.some(function (x) { return x.id === c.id; }); });
      if (a.topics.length && a.topics.length < a.minTopics) return toast('They only have ' + a.topics.length + ' topics: lower “at least how many” or add more.');
      saveGaps(function (l) { l.kids[slug] = a; }).then(function (ok) { if (ok) location.hash = ''; });
    }));
    app.appendChild(bar);
  }

  /* ---------- one Riser's plan, progress and reports (read only) ---------- */
  function kidView(slug) {
    var k = kidOf(slug), d = D[slug], plan = d.plan, a = G.kids[slug];
    var p = E.progress(plan, d.work), tr = E.track(plan, d.work);
    head(esc(k.name) + '’s Learning Map', plan._submitted ? 'Sent ' + when(plan._submitted) + '. ' + p.done + ' of ' + p.total + ' activities done · Pace: ' + tr.overall.icon + ' ' + tr.overall.name + ' · Results: ' + E.results(plan, d.work).icon + ' ' + E.results(plan, d.work).name + '. ' + esc(E.results(plan, d.work).line) + ' Every activity is marked by the app and reported to ' + esc(k.name) + ' and their family straight away.' : 'Still planning: not sent yet.', '<a href="#">&larr; Holiday Plans</a>');
    if (plan._submitted) { var pb = el('p', 'hs-printline'); var pl = el('a', 'hl-btn is-quiet', '🖨️ Print ' + esc(k.name) + '’s plan'); pl.href = '#print/' + slug; pb.appendChild(pl); app.appendChild(pb); }
    var hls = E.highlights(plan, d.work);
    if (hls.length) app.appendChild(el('section', 'hl-card', '<h3 class="hs-h">Highlights</h3><ul class="hl-hl-list">' + hls.slice(0, 8).map(function (h) { return '<li class="' + (h.warn ? 'is-warn' : '') + '"><span>' + h.icon + '</span>' + esc(h.text) + '</li>'; }).join('') + '</ul>'));
    var tl = el('section', 'hl-card');
    tl.appendChild(el('h3', 'hs-h', 'Topics'));
    var lv = el('div', 'hl-levels');
    (plan.topics || []).forEach(function (id) {
      var t = E.topic(id); if (!t) return;
      var L = E.LEVELS[E.topicLevel(plan, d.work, id)], as = ((a && a.topics) || []).filter(function (x) { return x.id === id; })[0];
      var need = E.NEEDS[as && as.level === 'nearly' ? 'nearly' : 'gap'];
      lv.appendChild(el('div', 'hl-level is-' + E.topicLevel(plan, d.work, id), '<span class="hl-level-ico">' + L.icon + '</span><div><b>' + esc(t.name) + '</b><small>' + L.name + ' · was ' + need.icon + ' ' + need.label + '</small></div>'));
    });
    tl.appendChild(lv);
    app.appendChild(tl);
    if (plan._submitted) {
      var LBL = { done: '✅ Done', missed: '🔴 Date passed', today: '🟡 Today', planned: '⏳ Coming up', nodate: '⚪ No date' };
      var tb = el('section', 'hl-card');
      tb.appendChild(el('h3', 'hs-h', 'Plan vs Progress'));
      tb.appendChild(el('div', 'hl-table-wrap', '<table class="hl-table"><thead><tr><th>Day</th><th>Planned for</th><th>Activities</th><th>Status</th></tr></thead><tbody>' +
        tr.days.map(function (x) { return '<tr class="is-' + x.state + '"><td>Day ' + (x.i + 1) + '</td><td>' + (x.date ? E.fmtDate(x.date) : '—') + '</td><td>' + x.done + ' / ' + x.total + '</td><td>' + LBL[x.state] + '</td></tr>'; }).join('') + '</tbody></table>'));
      app.appendChild(tb);
    }
    var grid = el('div', 'hs-days');
    plan.days.forEach(function (day, di) {
      if (!day.items.length) return;
      var c = el('section', 'hl-card hs-day', '<h3 class="hs-h">Day ' + (di + 1) + ' <small>' + (day.date ? E.fmtDate(day.date) + ' · ' : '') + E.fmtMins(E.dayMins(day)) + '</small></h3>');
      day.items.forEach(function (it) { c.appendChild(workRow(slug, it)); });
      grid.appendChild(c);
    });
    app.appendChild(grid);
  }

  /* ---------- print: a one-page holiday schedule per Riser ---------- */
  function sentSlugs() {
    return KIDS.filter(function (k) { var d = D[k.slug]; return d && d.plan && d.plan._submitted && E.items(d.plan).length; }).map(function (k) { return k.slug; });
  }
  function printView(slugs) {
    var one = slugs.length === 1;
    head(one ? 'Print ' + esc(kidOf(slugs[0]).name) + '’s plan' : 'Print sent plans', slugs.length ? 'One page per Riser: every day of the break, what they planned for it, and a box to tick. Use “Save as PDF” in the print window to keep a copy.' : 'No Riser has sent a plan yet.', '<a href="' + (one ? '#kid/' + slugs[0] : '#') + '">&larr; ' + (one ? 'Back' : 'Holiday Plans') + '</a>');
    if (!slugs.length) return;
    var bar = el('div', 'hs-printbar no-print');
    bar.appendChild(btn('hl-btn', '🖨️ Print ' + (one ? '' : slugs.length + ' plans'), function () { window.print(); }));
    app.appendChild(bar);
    var dates = E.dates(E.window(G));
    slugs.forEach(function (slug) { app.appendChild(printPage(slug, dates)); });
    document.body.classList.add('hl-printing');
    window.addEventListener('hashchange', function off() { document.body.classList.remove('hl-printing'); window.removeEventListener('hashchange', off); });
  }
  function printPage(slug, dates) {
    var k = kidOf(slug), d = D[slug], plan = d.plan, a = G.kids[slug] || {};
    var byDate = {}, undated = [];
    plan.days.forEach(function (day, di) {
      if (!day.items.length) return;
      if (day.date) (byDate[day.date] = byDate[day.date] || []).push(day); else undated.push(day);
    });
    var used = plan.days.filter(function (x) { return x.items.length; });
    var subj = {};
    (plan.topics || []).forEach(function (id) { var t = E.topic(id); if (t) (subj[t.subject] = subj[t.subject] || []).push(t); });
    var pg = el('section', 'hs-pp');
    var first = E.fmtDate(dates[0], true), last = E.fmtDate(dates[dates.length - 1], true);
    pg.innerHTML = '<header class="hs-pp-head"><img src="../../assets/lifehub-logo.png" alt="LifeHub"><div><h2>' + esc(k.name) + '’s Holiday Plan</h2><p>' + first + ' – ' + last + ' · sent ' + esc(when(plan._submitted)) + (a.challenge ? ' · Hard' : '') + '</p></div></header>' +
      '<div class="hs-pp-sum"><div><b>' + (plan.topics || []).length + '</b><span>topics</span></div><div><b>' + E.items(plan).length + '</b><span>activities</span></div><div><b>' + used.length + '</b><span>Learning Days</span></div><div><b>' + E.fmtMins(E.totalMins(plan)) + '</b><span>in all</span></div></div>' +
      '<div class="hs-pp-topics">' + Object.keys(E.SUBJECTS).filter(function (s) { return subj[s]; }).map(function (s) {
        return '<div><b>' + E.SUBJECTS[s].icon + ' ' + E.SUBJECTS[s].name + '</b><span>' + subj[s].map(function (t) { return esc(t.name); }).join(' · ') + '</span></div>';
      }).join('') + '</div>';
    function itemsHtml(days) {
      return days.map(function (day) { return day.items.map(function (it) {
        var w = window.HL_way(it.way), t = E.topic(it.topic);
        return '<li><i class="hs-box"></i>' + (w ? w.icon + ' ' + esc(w.name) : esc(it.way)) + ' <span>· ' + esc(t ? t.name : it.topic) + '</span><em>' + E.fmtMins(E.mins(it.way, it.topic)) + '</em></li>';
      }).join(''); }).join('');
    }
    var rows = dates.map(function (iso) {
      var days = byDate[iso], dt = E.parseDate(iso), wk = dt.getDay() === 0 || dt.getDay() === 6;
      if (!days) return '<tr class="is-free' + (wk ? ' is-wkend' : '') + '"><td>' + E.fmtDate(iso) + '</td><td class="hs-pp-free">Free day</td><td></td></tr>';
      var mins = days.reduce(function (s, x) { return s + E.dayMins(x); }, 0);
      return '<tr><td><b>' + E.fmtDate(iso) + '</b></td><td><ul>' + itemsHtml(days) + '</ul></td><td>' + E.fmtMins(mins) + '</td></tr>';
    });
    undated.forEach(function (day) {
      rows.push('<tr><td><b>No date yet</b></td><td><ul>' + itemsHtml([day]) + '</ul></td><td>' + E.fmtMins(E.dayMins(day)) + '</td></tr>');
    });
    pg.appendChild(el('table', 'hs-pp-table', '<thead><tr><th>Day</th><th>Plan</th><th>Time</th></tr></thead><tbody>' + rows.join('') + '</tbody>'));
    pg.appendChild(el('p', 'hs-pp-foot', 'Tick each box when it’s done. Every activity is marked by the app on risers.lifehub.in, and the Mastery Check shows when a topic is learned. Days and dates can be moved in the app if plans change.'));
    return pg;
  }

  // How long the last go took, and how often they left the page. Recorded
  // quietly: only facilitators see it.
  function timing(wk, it) {
    var a = (wk.attempts || []).slice(-1)[0];
    if (!a || a.secs == null) return '';
    var mins = Math.max(1, Math.round(a.secs / 60)), expect = E.mins(it.way, it.topic), flags = [];
    if (a.secs < expect * 60 * 0.3) flags.push('🚩 Rushed (' + mins + ' of about ' + expect + ' min)');
    if (a.away >= 5 || (a.secs > 60 && a.awaySecs > a.secs * 0.3)) flags.push('🚩 Left the page a lot');
    return '<p class="hs-time">⏱ ' + mins + ' min' + (a.away ? ' · left the page ' + a.away + '× (' + Math.max(1, Math.round(a.awaySecs / 60)) + ' min away)' : ' · stayed on the page') + (flags.length ? ' <b>' + flags.join(' · ') + '</b>' : '') + '</p>';
  }
  function workRow(slug, it) {
    var d = D[slug], w = window.HL_way(it.way), t = E.topic(it.topic), wk = d.work.items[it.id];
    var row = el('div', 'hs-work' + (wk && wk.done ? ' is-done' : ''));
    if (!w) return row;
    var feel = wk && wk.feel ? { easy: '😎', ok: '🙂', hard: '😅' }[wk.feel] : '';
    var res = wk && wk.total ? E.resultFor(it.way, wk.score, wk.total) : null;
    var score = res ? res.icon + ' ' + res.name + ' · ' + wk.score + '/' + wk.total + (it.way === 'check' ? ' (best ' + wk.best + ')' : '') : '';
    row.innerHTML = '<div class="hs-work-top"><span>' + w.icon + '</span><div><b>' + esc(w.name) + '</b><small>' + esc(t ? t.name : it.topic) + '</small></div><em>' +
      (wk && wk.done ? '✓ ' + when(wk.at) : 'Not yet') + '</em></div>' +
      (wk && wk.done ? '<p class="hs-meta">' + [score, (wk.attempts || []).length > 1 ? wk.attempts.length + ' goes' : '', feel ? 'Felt ' + feel : ''].filter(Boolean).join(' · ') + '</p>' + timing(wk, it) : '');
    if (wk && wk.done) {
      var open = btn('hl-link', '📄 See the report', function () {
        var k = kidOf(slug); open.textContent = 'Loading…';
        window.eot2Fetch(k.group, k.slug, 'holiday-rep-' + it.id).then(function (r) {
          var at = r && r.state && (r.state.attempts || []).slice(-1)[0];
          if (!at) { open.textContent = 'No report saved'; return; }
          var box = el('div', 'hs-rep');
          if (at.note) box.appendChild(el('p', 'hl-hint', esc(at.note)));
          if ((at.qs || []).length) box.appendChild(el('ol', 'hl-review', at.qs.map(function (q) {
            return '<li class="' + (q.ok ? 'is-ok' : 'is-no') + '"><p>' + esc(q.q) + '</p><p class="hl-review-a">' + (q.ok ? '✓ ' + esc(q.given) : '✗ ' + (q.given ? esc(q.given) + ' → ' : '') + '<b>' + esc(q.a) + '</b>' + (q.fixed ? ' (fixed)' : '')) + '</p></li>';
          }).join('')));
          if (at.text) box.appendChild(el('details', 'hs-text', '<summary>What they wrote (' + (at.text.match(/\S+/g) || []).length + ' words)</summary><p>' + esc(at.text).replace(/\n/g, '<br>') + '</p>'));
          if (at.ai) box.appendChild(el('div', 'hl-ai is-ok', '<p class="hl-ai-t">🤖 Coach</p><p>' + esc(at.ai.feedback) + '</p>'));
          if (at.photo) window.eot2Fetch(k.group, k.slug, 'holiday-photo-' + at.photo).then(function (ph) { if (ph && ph.state && ph.state.img) { var img = el('img', 'hs-photo'); img.src = ph.state.img; img.alt = 'Their work'; box.appendChild(img); } });
          open.replaceWith(box);
        });
      });
      row.appendChild(open);
    }
    return row;
  }

  /* ---------- import from the report ---------- */
  var STOP = { and: 1, the: 1, of: 1, a: 1, an: 1, to: 1, in: 1, with: 1, '&': 1, on: 1, for: 1 };
  function words(s) { return String(s).toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(function (w) { return w.length > 1 && !STOP[w]; }); }
  var ALIASES = { 'm-frac-addsub': 'adding subtracting fractions unlike denominators', 'm-frac-equiv': 'equivalent fractions simplifying comparing', 'm-frac-multiply': 'multiplying fractions whole number',
    'm-frac-ops': 'fraction operations dividing fractions mixed numbers', 'm-decimal-ops': 'decimal operations multiplying dividing decimals', 'm-percent': 'percentage percent',
    'm-integers': 'integers negative numbers', 'm-exponents': 'exponents powers indices square roots', 'm-algebra': 'algebraic expressions variables simplifying substitution substitute like terms', 'm-equations': 'linear equations solving',
    'm-ratio': 'ratio proportion rate unitary', 'm-angles': 'angles lines triangles geometry', 'm-area-volume': 'area volume surface circle', 'm-data': 'data handling statistics mean median mode graphs',
    'm-place-value': 'place value large numbers rounding', 'm-add-sub': 'addition subtraction', 'm-multiply': 'multiplication times tables', 'm-divide': 'division long division',
    'm-decimals': 'decimals place value', 'm-measure-time': 'measurement time units conversion', 'm-perimeter-area': 'perimeter area', 'm-factors': 'factors multiples hcf lcm prime',
    'l-parts-of-speech': 'parts speech nouns verbs adjectives adverbs grammar', 'l-tenses': 'tenses verb tense', 'l-agreement': 'subject verb agreement', 'l-punctuation': 'punctuation commas apostrophes capital',
    'l-sentences': 'sentence types simple compound complex fragments run', 'l-voice-speech': 'active passive voice direct indirect reported speech', 'l-vocabulary': 'vocabulary synonyms antonyms prefixes suffixes',
    'l-homophones': 'homophones spelling confusing words', 'l-figurative': 'figurative language simile metaphor', 'l-reading-main': 'reading comprehension main idea inference',
    'm-bar-models': 'bar model word problems model method part whole units comparison problem solving', 'm-pythagoras': 'pythagoras theorem hypotenuse right triangle',
    'm-speed': 'speed distance time rate km', 'm-probability': 'probability chance likely outcomes', 'm-simultaneous': 'simultaneous equations elimination two unknowns',
    'm-linear-graphs': 'linear graphs gradient slope straight line coordinates intercept', 'm-factorise': 'factorising factorise factorisation expanding expansion brackets expressions algebraic manipulation',
    'l-pronouns': 'pronouns subject object possessive who whom', 'l-articles': 'articles determiners a an the much many few little quantifiers', 'l-comparatives': 'comparative superlative adjectives degrees comparison',
    'l-spelling': 'spelling rules plurals suffixes ing ed endings', 'l-clauses': 'clauses complex sentences relative subordinate main clause', 'l-conditionals': 'conditionals if clauses conditional sentences',
    'l-prepositions': 'prepositions preposition time place in on at since for', 'l-conjunctions': 'conjunctions conjunction connectives connecting words joining words linking words because although',
    'w-informational': 'information writing report non chronological explanation expository informative factual',
    'w-paragraphs': 'paragraph structure topic sentence', 'w-narrative': 'narrative story writing', 'w-descriptive': 'descriptive writing', 'w-persuasive': 'persuasive argument opinion writing',
    'm-indian-system': 'indian international number system lakh lakhs crore crores million numeration', 'm-roman': 'roman numerals',
    'm-shapes': 'shapes points lines rays segments polygons circles solids plane geometry', 'm-rational': 'rational numbers number line',
    'm-sets': 'sets union intersection subsets venn', 'l-capitals': 'capital letters capitalisation capitalization proper nouns',
    'l-verbals': 'verbals participles gerunds infinitives verb forms', 'w-notice': 'notice writing notices',
    'w-letters': 'letter email formal informal writing', 'w-summary': 'summary summarising', 'w-sentence-craft': 'sentence variety craft openers', 'w-editing': 'editing proofreading revising' };
  var LEVEL_WORDS = /\b(gap|gaps|weak|not yet|red|struggl\w*|missing|needs?|work|poor|low|fragile|nearly|partial|partly|amber|yellow|developing|almost|emerging|shaky|some|errors|secure|strong|strength|mastered|excellent|green|confident|good|ok|topic)\b/gi;
  function matchTopic(text) {
    var have = words(String(text).replace(LEVEL_WORDS, ' ')), best = null, bestS = 0;
    if (!have.length) return null;
    E.all().forEach(function (t) {
      var keys = words(t.name + ' ' + (ALIASES[t.id] || ''));
      // An exact word counts a little more than one that only starts the same.
      var hit = have.reduce(function (n, w) {
        if (keys.indexOf(w) !== -1) return n + 1;
        return n + (keys.some(function (k) { return (w.length > 4 && k.indexOf(w.slice(0, -1)) === 0) || (k.length > 4 && w.indexOf(k.slice(0, -1)) === 0); }) ? 0.9 : 0);
      }, 0);
      var s = hit / Math.max(2, Math.min(have.length, 5));
      if (s > bestS) { bestS = s; best = t; }
    });
    return bestS >= 0.4 ? best : null;
  }
  function levelIn(text) {
    var s = text.toLowerCase();
    if (/\b(secure|strong|strength|mastered|excellent|green|confident)\b/.test(s)) return 'strength';
    if (/\b(fragile|nearly|partial|partly|amber|yellow|developing|almost|emerging|shaky|some errors)\b/.test(s)) return 'nearly';
    if (/\b(gap|weak|not yet|red|struggl\w*|missing|needs? work|poor|low)\b/.test(s)) return 'gap';
    return 'gap';
  }
  function parse(text) {
    var rows = [], cur = null;
    text.split(/\r?\n/).forEach(function (line) {
      var raw = line.trim(); if (!raw) return;
      var low = ' ' + raw.toLowerCase().replace(/[^a-z ]+/g, ' ') + ' ';
      var who = KIDS.filter(function (k) { return low.indexOf(' ' + k.name.toLowerCase() + ' ') !== -1 || low.indexOf(' ' + k.slug + ' ') !== -1; })[0];
      if (who) cur = who;
      var rest = raw;
      if (who) rest = raw.replace(new RegExp('\\b(' + who.name + '|' + who.slug + ')\\b[:\\-–,]*', 'i'), '').trim();
      // “Benjamin (challenge): …” puts the Riser on the Challenge level.
      if (who && /^\(?challenge\)?\s*[:\-–,]*/i.test(rest)) { rows.push({ kid: who.slug, text: 'Challenge level', topic: '', level: 'challenge' }); rest = rest.replace(/^\(?challenge\)?\s*[:\-–,]*/i, '').trim(); }
      // A line can list several topics: split on ; or |
      rest.split(/[;|]/).forEach(function (bit) {
        bit = bit.trim(); if (!bit || !cur) return;
        var t = matchTopic(bit);
        if (!t && words(bit).length < 2) return;
        rows.push({ kid: cur.slug, text: bit, topic: t ? t.id : '', level: levelIn(bit) });
      });
    });
    return rows;
  }
  function importView() {
    head('Import topics from the report', 'Paste the assessment report (or your notes) below: any layout. Each line that names a Riser switches to them; each topic line is matched to the catalogue. Words like <i>gap / weak</i>, <i>fragile / nearly</i>, <i>secure / strong</i> set the level. “Benjamin (challenge): …” also puts that Riser on the Challenge level. You check every row before anything is saved.', '<a href="#">&larr; Holiday Plans</a>');
    var c = el('section', 'hl-card');
    c.innerHTML = '<textarea class="hl-input hs-paste" rows="10" placeholder="Michael\nAdding fractions – gap\nPercentages – fragile\nPunctuation: commas – gap\nPlace value – secure\n\nKaris: Paragraph writing (weak); Verb tenses (nearly)"></textarea>';
    c.appendChild(btn('hl-btn', 'Find the topics', function () {
      var rows = parse(c.querySelector('textarea').value);
      out.innerHTML = '';
      if (!rows.length) { out.appendChild(el('p', 'hl-hint', 'Nothing found. Make sure each Riser’s name appears before their topics.')); return; }
      var table = el('div', 'hs-imp');
      rows.forEach(function (r) {
        if (r.level === 'challenge') { table.appendChild(el('div', 'hs-imp-row', '<b>' + esc(kidOf(r.kid).name) + '</b><span class="hs-imp-src">🚀 Challenge level: harder work</span>')); return; }
        var line = el('div', 'hs-imp-row' + (r.topic ? '' : ' is-miss'));
        var opts = '<option value="">— not matched: choose —</option>' + E.all().map(function (t) { return '<option value="' + t.id + '"' + (t.id === r.topic ? ' selected' : '') + '>' + esc(E.SUBJECTS[t.subject].name + ': ' + t.name) + '</option>'; }).join('');
        line.innerHTML = '<b>' + esc(kidOf(r.kid).name) + '</b><span class="hs-imp-src">' + esc(r.text) + '</span><select class="hl-input">' + opts + '</select><select class="hl-input hs-lvl"><option value="gap">🧱 Build it</option><option value="nearly">✨ Polish it</option><option value="strength">💪 Strength</option><option value="skip">Skip</option></select>';
        line.querySelector('.hs-lvl').value = r.level;
        line.querySelector('select').addEventListener('change', function (e) { r.topic = e.target.value; line.classList.toggle('is-miss', !r.topic); });
        line.querySelector('.hs-lvl').addEventListener('change', function (e) { r.level = e.target.value; });
        table.appendChild(line);
      });
      out.appendChild(table);
      out.appendChild(el('p', 'hl-hint', 'Strengths are added as text (they don’t need to match). Unmatched topic rows are skipped unless you choose a topic. Existing topics are kept; a matched topic’s level is updated.'));
      out.appendChild(btn('hl-btn', 'Add these to the Risers’ topics', function () {
        saveGaps(function (l) {
          rows.forEach(function (r) {
            if (r.level === 'skip') return;
            var a = l.kids[r.kid] = l.kids[r.kid] || { topics: [], strengths: [], note: '', custom: [] };
            if (r.level === 'challenge') { a.challenge = true; return; }
            a.topics = a.topics || []; a.strengths = a.strengths || [];
            if (r.level === 'strength') { var nm = r.topic ? E.topic(r.topic).name : r.text.replace(/[-–:(].*$/, '').trim(); if (nm && a.strengths.indexOf(nm) === -1) a.strengths.push(nm); return; }
            if (!r.topic) return;
            var x = a.topics.filter(function (y) { return y.id === r.topic; })[0];
            if (x) x.level = r.level; else a.topics.push({ id: r.topic, level: r.level });
          });
        }).then(function (ok) { if (ok) location.hash = ''; });
      }));
    }));
    var out = el('div', 'hs-out');
    c.appendChild(out);
    app.appendChild(c);
  }

  if (!staff) { app.innerHTML = '<section class="hl-empty"><h2>Facilitators only</h2><p>Sign in as a facilitator to see this page.</p></section>'; return; }
  window.addEventListener('hashchange', route);
  loadAll().then(route);
})();
