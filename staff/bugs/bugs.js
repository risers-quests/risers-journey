/* Bugs — problems Risers report with the 🐞 button / "Report a problem"
   (assets/bug-report.js). Reads every Riser's <group>/<kid>/bug-reports;
   the status of each (new, looking at it, fixed) and a short reply live in
   term-3/staff/bug-status: { items: { <reportId>: { status, note, by, at } } }. */
(function () {
  var app = document.getElementById('app');
  var staff = null; try { staff = localStorage.getItem('rj-staff-name'); } catch (e) {}
  var KINDS = { stuck: ['😵', 'Stuck or frozen'], wrong: ['❌', 'Marked wrong, but right'], save: ['💾', 'Work didn’t save'], button: ['👆', 'A button doesn’t work'],
    photo: ['📷', 'Photo won’t upload'], looks: ['🎨', 'Looks broken'], confusing: ['🤔', 'Doesn’t understand what to do'], other: ['💬', 'Something else'] };
  var STATUS = [['new', 'New'], ['working', 'Looking at it'], ['fixed', 'Fixed']];
  var all = [], ST = { items: {} }, filter = 'open';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function when(iso) { var d = new Date(iso); return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ', ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); }
  if (!staff) { app.innerHTML = '<section class="hl-empty"><h2>Facilitators only</h2></section>'; return; }
  app.innerHTML = '<div class="hl-loading"><div class="hl-spin"></div><p>Loading reports…</p></div>';
  var jobs = [window.eot2Fetch('term-3', 'staff', 'bug-status').then(function (r) { ST = (r && r.state) || { items: {} }; ST.items = ST.items || {}; })];
  window.EOT2_KIDS.forEach(function (k) {
    jobs.push(window.eot2Fetch(k.group, k.slug, 'bug-reports').then(function (r) {
      ((r && r.state && r.state.reports) || []).forEach(function (x) { all.push(Object.assign({ kid: k }, x)); });
    }));
  });
  Promise.all(jobs).then(function () { all.sort(function (a, b) { return a.at < b.at ? 1 : -1; }); paint(); });
  function statusOf(id) { return (ST.items[id] && ST.items[id].status) || 'new'; }
  function setStatus(rep, status, note) {
    return window.eot2Fetch('term-3', 'staff', 'bug-status').then(function (r) {
      var latest = (r && r.state) || { items: {} }; latest.items = latest.items || {};
      latest.items[rep.id] = { status: status, note: note || '', by: staff, at: new Date().toISOString() };
      return window.eot2Save('term-3', 'staff', 'bug-status', latest).then(function (res) { if (res.ok) ST = latest; else alert('Not saved: check the internet.'); paint(); });
    });
  }
  function paint() {
    var counts = { open: 0, new: 0, working: 0, fixed: 0, all: all.length };
    all.forEach(function (r) { var s = statusOf(r.id); counts[s]++; if (s !== 'fixed') counts.open++; });
    app.innerHTML = '<div class="eot2-crumb"><a href="../index.html">&larr; Staff Home</a></div><header class="hl-head"><div><p class="hl-eyebrow">Facilitators</p><h1>Bugs</h1><p class="hl-sub">Problems Risers report with the 🐞 button or “Report a problem”. The page, device and time come with each one.</p></div></header>';
    var f = document.createElement('div'); f.className = 'bg-filters';
    [['open', 'Open'], ['new', 'New'], ['working', 'Looking at it'], ['fixed', 'Fixed'], ['all', 'All']].forEach(function (x) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'bg-f' + (filter === x[0] ? ' is-on' : '');
      b.innerHTML = x[1] + '<em>' + counts[x[0]] + '</em>'; b.onclick = function () { filter = x[0]; paint(); }; f.appendChild(b);
    });
    app.appendChild(f);
    var list = all.filter(function (r) { var s = statusOf(r.id); return filter === 'all' || (filter === 'open' ? s !== 'fixed' : s === filter); });
    if (!list.length) { app.insertAdjacentHTML('beforeend', '<section class="hl-empty"><div class="hl-empty-art">🎉</div><h2>' + (all.length ? 'Nothing here' : 'No bugs reported yet') + '</h2></section>'); return; }
    list.forEach(function (r) {
      var s = statusOf(r.id), k = KINDS[r.kind] || KINDS.other, st = ST.items[r.id];
      var c = document.createElement('section'); c.className = 'bg-card is-' + s;
      c.innerHTML = '<div class="bg-top"><span>' + k[0] + '</span><div><b>' + esc(k[1]) + '</b><small>' + esc(r.kid.name) + ' · ' + when(r.at) + ' · ' + esc(r.title || '') + '</small></div></div>' +
        (r.words ? '<p class="bg-words">“' + esc(r.words) + '”</p>' : '') +
        '<p class="bg-meta">Page: <a href="' + esc(r.page) + '" target="_blank" rel="noopener">' + esc(r.page) + '</a> · ' + esc(r.device) + '</p>' +
        (st && st.note ? '<p class="bg-meta">Note: ' + esc(st.note) + ' (' + esc(st.by) + ')</p>' : '');
      if (r.hasShot) {
        var sb = document.createElement('button'); sb.type = 'button'; sb.className = 'hl-link'; sb.textContent = '📷 See their screenshot';
        sb.onclick = function () { sb.textContent = 'Loading…'; window.eot2Fetch(r.kid.group, r.kid.slug, 'bug-shot-' + r.id).then(function (x) { if (!x) { sb.textContent = 'Not found'; return; } var img = document.createElement('img'); img.className = 'bg-shot'; img.src = x.state.img; sb.replaceWith(img); }); };
        c.appendChild(sb);
      }
      var acts = document.createElement('div'); acts.className = 'bg-acts';
      var note = document.createElement('input'); note.placeholder = 'A note (optional)'; note.value = (st && st.note) || '';
      STATUS.forEach(function (x) {
        var b = document.createElement('button'); b.type = 'button'; b.textContent = x[1]; if (s === x[0]) b.className = 'is-on';
        b.onclick = function () { setStatus(r, x[0], note.value.trim()); }; acts.appendChild(b);
      });
      acts.appendChild(note);
      c.appendChild(acts);
      app.appendChild(c);
    });
  }
})();
