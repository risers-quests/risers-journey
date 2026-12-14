/* Holiday Learning Map — the facilitators' page (staff/holiday/).

   Overview   every Riser: topics set?, plan sent?, how far they've got
   #topics/x  choose a Riser's topics from the catalogue (gap / nearly
              there, must-do), their strengths, a note, extra topics
   #kid/x     their plan and every activity's work: scores, photos,
              writing, AI feedback; mark it OK or ask them to redo it;
              open their plan again so they can change it
   #review    everything waiting for a facilitator, across all Risers
   #import    paste the assessment report; it finds the Risers and topics

   Records (see term-3/holiday/holiday-engine.js for their shapes):
     term-3/staff/holiday-gaps      everyone's topics, and open/closed
     <group>/<kid>/holiday-plan     the Riser's plan (read here)
     <group>/<kid>/holiday-work     their work (read here)
     <group>/<kid>/holiday-staff    reviews and "reopened" (written here) */
(function () {
  var E = window.HL, app = document.getElementById('app');
  var staff = null; try { staff = localStorage.getItem('rj-staff-name'); } catch (e) {}
  var KIDS = window.EOT2_KIDS.slice();
  var G = { open: false, kids: {} }, D = {}; // D[slug] = { plan, work, rev }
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
  function loadAll() {
    app.innerHTML = '<div class="hl-loading"><div class="hl-spin"></div><p>Loading everyone’s maps…</p></div>';
    var jobs = [window.eot2Fetch('term-3', 'staff', 'holiday-gaps').then(function (r) { G = (r && r.state) || { open: false, kids: {} }; G.kids = G.kids || {}; })];
    KIDS.forEach(function (k) {
      jobs.push(Promise.all([
        window.eot2Fetch(k.group, k.slug, 'holiday-plan'),
        window.eot2Fetch(k.group, k.slug, 'holiday-work'),
        window.eot2Fetch(k.group, k.slug, 'holiday-staff')
      ]).then(function (r) {
        D[k.slug] = { plan: r[0] && r[0].state, work: (r[1] && r[1].state) || { items: {} }, rev: (r[2] && r[2].state) || { reviews: {} } };
        D[k.slug].work.items = D[k.slug].work.items || {}; D[k.slug].rev.reviews = D[k.slug].rev.reviews || {};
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
  function saveRev(slug) {
    var k = kidOf(slug);
    return window.eot2Save(k.group, k.slug, 'holiday-staff', D[slug].rev).then(function (r) {
      toast(r.ok ? 'Saved: ' + k.name + ' will see it' : 'Not saved: try again.', r.ok ? 'ok' : 'err'); return r.ok;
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
    var p = E.progress(plan, d.work);
    s.state = p.done === p.total ? 'done' : 'doing'; s.pct = p.pct;
    s.label = p.done === p.total ? 'Finished!' : p.done + ' / ' + p.total + ' activities';
    s.mastered = plan.topics.filter(function (id) { return E.mastered(plan, d.work, id); }).length;
    s.waiting = queue(slug).length;
    return s;
  }
  function queue(slug) {
    var d = D[slug], out = [];
    if (!d || !d.plan || !d.plan._submitted) return out;
    E.items(d.plan).forEach(function (x) {
      var w = d.work.items[x.item.id], rv = d.rev.reviews[x.item.id];
      if (!w || !w.done) return;
      var redoneSince = rv && rv.ok === false && w.at > rv.at;
      if ((w.status === 'review' && !rv) || redoneSince || (w.needsHelp && !rv)) out.push(x);
    });
    return out;
  }

  /* ---------- routing ---------- */
  function route() {
    if (!loaded) return;
    var h = location.hash.replace(/^#/, ''), m;
    window.scrollTo(0, 0);
    if ((m = /^topics\/(.+)$/.exec(h)) && kidOf(m[1])) return topicsView(m[1]);
    if ((m = /^kid\/(.+)$/.exec(h)) && kidOf(m[1])) return kidView(m[1]);
    if (h === 'review') return reviewView();
    if (h === 'import') return importView();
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
    var waiting = KIDS.reduce(function (n, k) { return n + queue(k.slug).length; }, 0);
    var qa = el('a', 'hs-tile' + (waiting ? ' is-alert' : ''), '<b>' + waiting + '</b><span>waiting for you to check</span>'); qa.href = '#review'; top.appendChild(qa);
    var ia = el('a', 'hs-tile', '<b>📋</b><span>Import topics from the report</span>'); ia.href = '#import'; top.appendChild(ia);
    var pa = el('a', 'hs-tile', '<b>👀</b><span>Try it as a Riser (sample topics)</span>'); pa.href = '../../term-3/holiday/index.html?view=staff'; pa.target = '_blank'; top.appendChild(pa);
    app.appendChild(top);

    var list = el('section', 'hl-card hs-kids');
    KIDS.forEach(function (k) {
      var s = summary(k.slug);
      var row = el('div', 'hs-kid is-' + s.state);
      row.innerHTML = '<div class="hs-kid-name"><span class="hs-av">' + k.name.charAt(0) + '</span><div><b>' + esc(k.name) + (k.slug === 'tester' ? ' <small>(pretend Riser)</small>' : '') + '</b><small>' + (s.topics ? s.topics + ' topic' + (s.topics > 1 ? 's' : '') : 'No topics') + (s.mastered ? ' · 🏆 ' + s.mastered + ' mastered' : '') + '</small></div></div>' +
        '<div class="hs-kid-state"><span class="hs-pill is-' + s.state + '">' + esc(s.label) + '</span>' + (s.state === 'doing' || s.state === 'done' || s.state === 'planning' ? '<div class="hl-bar"><i style="width:' + Math.min(100, s.pct) + '%"></i></div>' : '') + '</div>';
      var acts = el('div', 'hs-kid-acts');
      var t = el('a', 'hl-btn is-quiet', s.topics ? 'Topics' : 'Set topics'); t.href = '#topics/' + k.slug; acts.appendChild(t);
      if (D[k.slug] && D[k.slug].plan && E.items(D[k.slug].plan).length) { var p = el('a', 'hl-btn', 'Plan & work' + (s.waiting ? ' <em class="hs-badge">' + s.waiting + '</em>' : '')); p.href = '#kid/' + k.slug; acts.appendChild(p); }
      row.appendChild(acts);
      list.appendChild(row);
    });
    app.appendChild(list);
  }

  /* ---------- topics for one Riser ---------- */
  function topicsView(slug) {
    var k = kidOf(slug);
    var a = JSON.parse(JSON.stringify(G.kids[slug] || { topics: [], strengths: [], note: '', custom: [] }));
    a.topics = a.topics || []; a.strengths = a.strengths || []; a.custom = a.custom || [];
    var sent = D[slug] && D[slug].plan && D[slug].plan._submitted;
    head(esc(k.name) + '’s topics', 'Tap a topic once for <b>Gap</b> (needs the most work), twice for <b>Nearly there</b>, again to take it off. <b>Must do</b> topics are on their map whatever they choose. Aim for 3–5 topics: the map asks about 1¾ hours for a gap and 1¼ for nearly there.',
      '<a href="#">&larr; Holiday Plans</a>');
    if (sent) app.appendChild(el('p', 'hl-banner', '⚠️ ' + esc(k.name) + ' has already sent their plan. Changing topics now won’t change it: open their plan again (on Plan &amp; work) if they need to redo it.'));
    function find(id) { return a.topics.filter(function (x) { return x.id === id; })[0]; }
    var box = el('section', 'hl-card');
    function paint() {
      box.innerHTML = '';
      var countLine = el('p', 'hs-count', '<b>' + a.topics.length + '</b> topics · ' + a.topics.filter(function (x) { return x.level !== 'nearly'; }).length + ' gap, ' + a.topics.filter(function (x) { return x.level === 'nearly'; }).length + ' nearly there · about ' +
        E.fmtMins(a.topics.reduce(function (s, x) { return s + E.NEEDS[x.level === 'nearly' ? 'nearly' : 'gap'].mins; }, 0)) + ' of holiday work');
      box.appendChild(countLine);
      ['math', 'lang', 'write'].forEach(function (sub) {
        var S = E.SUBJECTS[sub];
        box.appendChild(el('h3', 'hl-subject', '<span style="background:' + S.soft + ';color:' + S.color + '">' + S.icon + '</span>' + S.name));
        var list = el('div', 'hs-tlist');
        E.all().concat(a.custom.map(function (c) { return E.topic(c.id); }).filter(Boolean)).filter(function (t) { return t.subject === sub; }).forEach(function (t) {
          var x = find(t.id), lvl = x ? (x.level === 'nearly' ? 'nearly' : 'gap') : 'off';
          var row = el('div', 'hs-trow is-' + lvl);
          var main = btn('hs-tbtn', '<span>' + t.icon + '</span><b>' + esc(t.name) + '</b><small>' + (t.custom ? 'Extra topic' : t.band === 'A' ? 'Grades 4–6' : 'Grades 6–8') + '</small><em>' + { off: '', gap: '🔴 Gap', nearly: '🟡 Nearly' }[lvl] + '</em>', function () {
            if (!x) a.topics.push({ id: t.id, level: 'gap' });
            else if (x.level !== 'nearly') x.level = 'nearly';
            else a.topics = a.topics.filter(function (y) { return y.id !== t.id; });
            paint();
          });
          row.appendChild(main);
          if (x) {
            var must = el('label', 'hs-must', '<input type="checkbox"' + (x.must ? ' checked' : '') + '> Must do');
            must.querySelector('input').addEventListener('change', function (e) { x.must = e.target.checked; });
            row.appendChild(must);
          }
          list.appendChild(row);
        });
        box.appendChild(list);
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
      box.appendChild(el('p', 'hl-hint', 'Extra topics have no built-in questions, so Risers learn them with videos, their textbook, teaching, missions, mind maps and writing; you check the photos.'));
    }
    paint();
    app.appendChild(box);

    var more = el('section', 'hl-card');
    more.innerHTML = '<h3 class="hs-h">💪 Strengths to celebrate</h3><p class="hl-hint">Shown to them in green. Separate with commas.</p><input class="hl-input hs-str" maxlength="300">' +
      '<h3 class="hs-h">💬 A note for them</h3><textarea class="hl-input hs-note" rows="2" maxlength="400" placeholder="e.g. Your fractions are so close! Let’s make them rock solid."></textarea>' +
      '<h3 class="hs-h">At least how many topics must they choose?</h3><select class="hl-input hs-min"></select>';
    more.querySelector('.hs-str').value = a.strengths.join(', ');
    more.querySelector('.hs-note').value = a.note || '';
    var sel = more.querySelector('.hs-min');
    [1, 2, 3, 4, 5, 6].forEach(function (n) { var o = el('option', '', n === 3 ? '3 (default)' : String(n)); o.value = n; sel.appendChild(o); });
    sel.value = a.minTopics || 3;
    app.appendChild(more);

    var bar = el('div', 'hs-savebar');
    bar.appendChild(btn('hl-btn is-quiet', 'Cancel', function () { location.hash = ''; }));
    bar.appendChild(btn('hl-btn', 'Save ' + esc(k.name) + '’s topics', function () {
      a.strengths = more.querySelector('.hs-str').value.split(',').map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 10);
      a.note = more.querySelector('.hs-note').value.trim();
      a.minTopics = +sel.value;
      a.custom = a.custom.filter(function (c) { return a.topics.some(function (x) { return x.id === c.id; }); });
      if (a.topics.length && a.topics.length < a.minTopics) return toast('They only have ' + a.topics.length + ' topics: lower “at least how many” or add more.');
      saveGaps(function (l) { l.kids[slug] = a; }).then(function (ok) { if (ok) location.hash = ''; });
    }));
    app.appendChild(bar);
  }

  /* ---------- one Riser's plan and work ---------- */
  function kidView(slug) {
    var k = kidOf(slug), d = D[slug], plan = d.plan, a = G.kids[slug];
    head(esc(k.name) + '’s Learning Map', plan._submitted ? 'Sent ' + when(plan._submitted) + '. ' + E.progress(plan, d.work).done + ' of ' + E.items(plan).length + ' activities done.' : 'Still planning: not sent yet.', '<a href="#">&larr; Holiday Plans</a>');
    var tools = el('div', 'hs-tools');
    if (plan._submitted) tools.appendChild(btn('hl-btn is-quiet', '✏️ Let them change their plan', function () {
      var note = prompt('Open ' + k.name + '’s plan again so they can change it and send it again. A note for them (optional):', '');
      if (note === null) return;
      d.rev.reopened = new Date().toISOString(); d.rev.note = note.trim();
      saveRev(slug);
    }));
    app.appendChild(tools);
    var m = E.meter(plan, a);
    var tl = el('section', 'hl-card');
    tl.appendChild(el('h3', 'hs-h', 'Topics'));
    m.topics.forEach(function (st) {
      var t = E.topic(st.id); if (!t) return;
      var mastered = E.mastered(plan, d.work, st.id);
      tl.appendChild(el('div', 'hl-mtopic' + (st.ready ? ' is-ready' : ''), '<div class="hl-mtopic-head"><span>' + t.icon + ' ' + esc(t.name) + (mastered ? ' 🏆' : '') + '</span><b>' + E.fmtMins(st.mins) + '</b></div>' + (st.ready ? '<p class="hl-praise">' + esc(E.praise(st)) + '</p>' : '<p class="hl-hint">' + st.todo.map(function (x) { return esc(x.text); }).join(' · ') + '</p>')));
    });
    app.appendChild(tl);
    var grid = el('div', 'hs-days');
    plan.days.forEach(function (day, di) {
      if (!day.items.length) return;
      var c = el('section', 'hl-card hs-day', '<h3 class="hs-h">Day ' + (di + 1) + ' <small>' + E.fmtMins(E.dayMins(day)) + '</small></h3>');
      day.items.forEach(function (it) { c.appendChild(workRow(slug, it)); });
      grid.appendChild(c);
    });
    app.appendChild(grid);
  }

  function workRow(slug, it) {
    var d = D[slug], w = window.HL_way(it.way), t = E.topic(it.topic), wk = d.work.items[it.id], rv = d.rev.reviews[it.id];
    var row = el('div', 'hs-work' + (wk && wk.done ? ' is-done' : ''));
    var feel = wk && wk.feel ? { easy: '😎', ok: '🙂', hard: '😅' }[wk.feel] : '';
    var score = wk && wk.total ? (it.way === 'check' ? 'Best ' + wk.best + '/' + wk.total + (wk.checkTries > 1 ? ' (' + wk.checkTries + ' tries)' : '') : wk.score + '/' + wk.total + ' first try') : wk && wk.rounds ? 'Rounds: ' + wk.rounds.join(', ') : '';
    row.innerHTML = '<div class="hs-work-top"><span>' + w.icon + '</span><div><b>' + esc(w.name) + '</b><small>' + esc(t ? t.name : it.topic) + '</small></div><em>' +
      (wk && wk.done ? '✓ ' + when(wk.at) : 'Not yet') + '</em></div>' +
      (wk && wk.done ? '<p class="hs-meta">' + [score, feel ? 'Felt ' + feel : '', wk.who ? 'Taught: ' + esc(wk.who) + (wk.gotIt ? ' (' + esc(wk.gotIt) + ')' : '') : '', wk.selfMark ? 'Self-marked: ' + esc(wk.selfMark) : '', wk.kind ? esc(wk.kind) : '', wk.needsHelp ? '<b class="hs-help">Needs your help: 3 tries</b>' : ''].filter(Boolean).join(' · ') + '</p>' : '');
    if (wk && wk.done) {
      if (wk.text) {
        var tx = el('details', 'hs-text', '<summary>' + (it.way === 'write' || it.way === 'create' ? 'Their writing (' + (wk.text.match(/\S+/g) || []).length + ' words)' : 'What they wrote') + '</summary><p>' + esc(wk.text).replace(/\n/g, '<br>') + '</p>' +
          (wk.firstDraft && wk.firstDraft !== wk.text ? '<p class="hl-hint"><b>First draft:</b><br>' + esc(wk.firstDraft).replace(/\n/g, '<br>') + '</p>' : ''));
        row.appendChild(tx);
      }
      if (wk.photo) {
        var ph = btn('hl-link', '📷 See their photo', function () {
          var k = kidOf(slug); ph.textContent = 'Loading…';
          window.eot2Fetch(k.group, k.slug, 'holiday-photo-' + wk.photo).then(function (r) {
            if (!r || !r.state) { ph.textContent = 'Photo not found'; return; }
            var img = el('img', 'hs-photo'); img.src = r.state.img; img.alt = 'Their work'; ph.replaceWith(img);
            img.addEventListener('click', function () { window.open().document.write('<img src="' + r.state.img + '" style="max-width:100%">'); });
          });
        });
        row.appendChild(ph);
      }
      if (wk.ai) row.appendChild(el('div', 'hl-ai ' + (wk.ai.verdict === 'try-again' ? 'is-redo' : 'is-ok'), '<p class="hl-ai-t">🤖 ' + esc(wk.ai.verdict) + '</p><p>' + esc(wk.ai.feedback) + '</p>'));
      var rb = el('div', 'hs-review');
      if (rv) rb.appendChild(el('p', 'hs-rv ' + (rv.ok ? 'is-ok' : 'is-redo'), (rv.ok ? '👍 Checked' : '↺ Asked to redo') + ' by ' + esc(rv.by || '') + ', ' + when(rv.at) + (rv.note ? ': “' + esc(rv.note) + '”' : '')));
      var note = el('input', 'hl-input'); note.placeholder = 'A note for them (optional)'; note.maxLength = 300;
      rb.appendChild(note);
      var b = el('div', 'hs-rbtns');
      b.appendChild(btn('hl-btn', '👍 Looks good', function () { review(slug, it.id, true, note.value); }));
      b.appendChild(btn('hl-btn is-quiet', '↺ Ask them to redo it', function () { if (!note.value.trim()) { toast('Tell them what to fix, in the note.'); note.focus(); return; } review(slug, it.id, false, note.value); }));
      rb.appendChild(b);
      row.appendChild(rb);
    }
    return row;
  }
  function review(slug, itemId, ok, note) {
    D[slug].rev.reviews[itemId] = { ok: ok, note: (note || '').trim(), by: staff || 'staff', at: new Date().toISOString() };
    saveRev(slug).then(function () { route(); });
  }

  /* ---------- the review queue ---------- */
  function reviewView() {
    head('Waiting for you', 'Photos and writing the AI checker didn’t check (or that you asked them to redo), and Mastery Checks a Riser couldn’t pass in 3 tries.', '<a href="#">&larr; Holiday Plans</a>');
    var n = 0;
    KIDS.forEach(function (k) {
      var q = queue(k.slug); if (!q.length) return;
      n += q.length;
      var c = el('section', 'hl-card', '<h3 class="hs-h">' + esc(k.name) + ' <small>' + q.length + '</small></h3>');
      q.forEach(function (x) { c.appendChild(workRow(k.slug, x.item)); });
      app.appendChild(c);
    });
    if (!n) app.appendChild(el('section', 'hl-empty', '<div class="hl-empty-art">🎉</div><h2>All checked</h2><p>Nothing is waiting for you.</p>'));
  }

  /* ---------- import from the report ---------- */
  var STOP = { and: 1, the: 1, of: 1, a: 1, an: 1, to: 1, in: 1, with: 1, '&': 1, on: 1, for: 1 };
  function words(s) { return String(s).toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(function (w) { return w.length > 1 && !STOP[w]; }); }
  var ALIASES = { 'm-frac-addsub': 'adding subtracting fractions unlike denominators', 'm-frac-equiv': 'equivalent fractions simplifying comparing', 'm-frac-multiply': 'multiplying fractions whole number',
    'm-frac-ops': 'fraction operations dividing fractions mixed numbers', 'm-decimal-ops': 'decimal operations multiplying dividing decimals', 'm-percent': 'percentage percent',
    'm-integers': 'integers negative numbers', 'm-exponents': 'exponents powers indices square roots', 'm-algebra': 'algebraic expressions variables', 'm-equations': 'linear equations solving',
    'm-ratio': 'ratio proportion rate unitary', 'm-angles': 'angles lines triangles geometry', 'm-area-volume': 'area volume surface circle', 'm-data': 'data handling statistics mean median mode graphs',
    'm-place-value': 'place value large numbers rounding', 'm-add-sub': 'addition subtraction', 'm-multiply': 'multiplication times tables', 'm-divide': 'division long division',
    'm-decimals': 'decimals place value', 'm-measure-time': 'measurement time units conversion', 'm-perimeter-area': 'perimeter area', 'm-factors': 'factors multiples hcf lcm prime',
    'l-parts-of-speech': 'parts speech nouns verbs adjectives adverbs grammar', 'l-tenses': 'tenses verb tense', 'l-agreement': 'subject verb agreement', 'l-punctuation': 'punctuation commas apostrophes capital',
    'l-sentences': 'sentence types simple compound complex fragments run', 'l-voice-speech': 'active passive voice direct indirect reported speech', 'l-vocabulary': 'vocabulary synonyms antonyms prefixes suffixes',
    'l-homophones': 'homophones spelling confusing words', 'l-figurative': 'figurative language simile metaphor', 'l-reading-main': 'reading comprehension main idea inference',
    'w-paragraphs': 'paragraph structure topic sentence', 'w-narrative': 'narrative story writing', 'w-descriptive': 'descriptive writing', 'w-persuasive': 'persuasive argument opinion writing',
    'w-letters': 'letter email formal informal writing', 'w-summary': 'summary summarising', 'w-sentence-craft': 'sentence variety craft openers', 'w-editing': 'editing proofreading revising' };
  var LEVEL_WORDS = /\b(gap|gaps|weak|not yet|red|struggl\w*|missing|needs?|work|poor|low|fragile|nearly|partial|partly|amber|yellow|developing|almost|emerging|shaky|some|errors|secure|strong|strength|mastered|excellent|green|confident|good|ok|topic)\b/gi;
  function matchTopic(text) {
    var have = words(String(text).replace(LEVEL_WORDS, ' ')), best = null, bestS = 0;
    if (!have.length) return null;
    E.all().forEach(function (t) {
      var keys = words(t.name + ' ' + (ALIASES[t.id] || ''));
      var hit = have.filter(function (w) { return keys.some(function (k) { return k === w || (w.length > 4 && k.indexOf(w.slice(0, -1)) === 0) || (k.length > 4 && w.indexOf(k.slice(0, -1)) === 0); }); }).length;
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
    head('Import topics from the report', 'Paste the assessment report (or your notes) below: any layout. Each line that names a Riser switches to them; each topic line is matched to the catalogue. Words like <i>gap / weak</i>, <i>fragile / nearly</i>, <i>secure / strong</i> set the level. You check every row before anything is saved.', '<a href="#">&larr; Holiday Plans</a>');
    var c = el('section', 'hl-card');
    c.innerHTML = '<textarea class="hl-input hs-paste" rows="10" placeholder="Michael\nAdding fractions – gap\nPercentages – fragile\nPunctuation: commas – gap\nPlace value – secure\n\nKaris: Paragraph writing (weak); Verb tenses (nearly)"></textarea>';
    c.appendChild(btn('hl-btn', 'Find the topics', function () {
      var rows = parse(c.querySelector('textarea').value);
      out.innerHTML = '';
      if (!rows.length) { out.appendChild(el('p', 'hl-hint', 'Nothing found. Make sure each Riser’s name appears before their topics.')); return; }
      var table = el('div', 'hs-imp');
      rows.forEach(function (r) {
        var line = el('div', 'hs-imp-row' + (r.topic ? '' : ' is-miss'));
        var opts = '<option value="">— not matched: choose —</option>' + E.all().map(function (t) { return '<option value="' + t.id + '"' + (t.id === r.topic ? ' selected' : '') + '>' + esc(E.SUBJECTS[t.subject].name + ': ' + t.name) + '</option>'; }).join('');
        line.innerHTML = '<b>' + esc(kidOf(r.kid).name) + '</b><span class="hs-imp-src">' + esc(r.text) + '</span><select class="hl-input">' + opts + '</select><select class="hl-input hs-lvl"><option value="gap">🔴 Gap</option><option value="nearly">🟡 Nearly</option><option value="strength">💪 Strength</option><option value="skip">Skip</option></select>';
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
