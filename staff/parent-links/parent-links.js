/* Staff → Parents' forms: the one link for all Risers' parents (no
   sign-in), and one list of every Riser with both forms side by side:
   sent (and when) or not yet. Only 10th Boards goes out now, to the
   families ticked here; Next year at LifeHub is no longer sent (its
   column shows answers already in) (kept in its approval
   record, term-3/staff/grade10-approval: { approved, kids, by, at }).
   A status opens that family's answers on the form's own page. */
(function () {
  var app = document.getElementById('app');
  var STAFF = '';
  try { STAFF = localStorage.getItem('rj-staff-name') || ''; } catch (e) {}
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; }
  function day(iso) { return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); }

  var NY = { week: 'term3-next-year', page: '/term-3/next-year/index.html', title: 'Next year at LifeHub' };
  // Always get 10th Boards: the four oldest Risers' families (the same
  // list as GRADE10_FAMILIES in api/auth.ts). More can be ticked here.
  var G10_ALWAYS = ['benjamin', 'karis', 'michael', 'shalom'];
  var G10 = { week: 'term3-grade10', page: '/term-3/grade10/index.html', title: '10th Boards', approval: 'grade10-approval' };

  app.appendChild(el('header', 'hd-welcome', '<h1>Parents’ forms</h1><p>One link, now only for the 10th Boards form: the families ticked below pick their child (only those children are listed) and fill it in. No sign-in. Next year at LifeHub is no longer sent; answers already in still show.</p>'));
  var wrap = el('div', 'sg');
  app.appendChild(wrap);
  var linkSec = el('section', 'sg-sec', '<h2>The link</h2><p>Loading…</p>');
  var listSec = el('section', 'sg-sec', '<h2>Who has sent them</h2><p>Loading…</p>');
  wrap.appendChild(linkSec);
  wrap.appendChild(listSec);

  fetch('/api/auth/parent-form', { credentials: 'same-origin' }).then(function (r) { return r.json(); }).then(function (r) {
    if (!r.ok) { linkSec.querySelector('p').textContent = r.error || 'Couldn’t load.'; return; }
    var msg = 'Dear parents, before we meet about the 10th boards, please fill in this short form: ' + r.link;
    linkSec.innerHTML = '<h2>The link</h2><p class="sg-code" style="font-size:1.2rem;letter-spacing:0">' + esc(r.link) + '</p>' +
      '<p><button class="sg-btn" type="button" id="pl-copy">Copy link</button> ' +
      '<a class="sg-btn is-quiet" style="text-decoration:none;display:inline-block" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(msg) + '">Send on WhatsApp</a> ' +
      '<span class="sg-msg" id="pl-msg"></span></p>' +
      '<p>Anyone with the link can send answers for any child, so share it only with parents. It never shows saved answers. If a form is sent twice for a child, the earlier answers are kept.</p>';
    document.getElementById('pl-copy').onclick = function () {
      var done = function () { document.getElementById('pl-msg').textContent = 'Copied.'; };
      if (navigator.clipboard) navigator.clipboard.writeText(r.link).then(done, function () { prompt('Copy this link:', r.link); });
      else prompt('Copy this link:', r.link);
    };
  }, function () { linkSec.querySelector('p').textContent = 'Couldn’t load. Check the connection.'; });

  // ---- the list ----
  // Not the pretend Riser (tester, "Aarav"): parents never see them.
  var kids = window.EOT2_KIDS.filter(function (k) { return k.slug !== 'tester'; }).sort(function (a, b) { return a.name.localeCompare(b.name); });
  var jobs = [window.eot2Fetch('term-3', 'staff', G10.approval)];
  kids.forEach(function (k) { jobs.push(window.eot2Fetch(k.group, k.slug, NY.week), window.eot2Fetch(k.group, k.slug, G10.week)); });
  Promise.all(jobs).then(function (rs) {
    var ap = (rs[0] && rs[0].state) || { kids: [] };
    ap.kids = ap.kids || [];
    var rows = kids.map(function (k, i) {
      return { kid: k, ny: (rs[1 + i * 2] && rs[1 + i * 2].state) || {}, g10: (rs[2 + i * 2] && rs[2 + i * 2].state) || {} };
    });

    function status(form, k, rec) {
      if (rec._sent) {
        return '<a class="pl-st is-sent" href="' + form.page + '?view=staff&kid=' + encodeURIComponent(k.slug) + '">✓ Sent ' + esc(day(rec._sent)) +
          (rec._earlier && rec._earlier.length ? ' (again)' : '') + '</a>' +
          (form === G10 ? ' <a class="pl-pdf" href="' + form.page + '?view=staff&kid=' + encodeURIComponent(k.slug) + '&pdf=1">PDF</a>' : '');
      }
      return '<span class="pl-st">Not yet</span>';
    }

    function paint() {
      var nySent = rows.filter(function (x) { return x.ny._sent; }).length;
      var g10Kids = rows.filter(function (x) { return ap.kids.indexOf(x.kid.slug) !== -1 || G10_ALWAYS.indexOf(x.kid.slug) !== -1; });
      var g10Sent = g10Kids.filter(function (x) { return x.g10._sent; }).length;
      listSec.innerHTML = '<h2>Who has sent them</h2>' +
        '<p>' + NY.title + ': <strong>' + nySent + ' of ' + rows.length + '</strong> sent · ' + G10.title + ': <strong>' + g10Sent + ' of ' + g10Kids.length + '</strong> sent. ' +
        'Only ' + G10.title + ' is sent now: tick the families who get it. ' + NY.title + ' is no longer sent. Tap a ✓ to read the answers, or PDF to save them as a PDF to share.</p>' +
        '<div class="pl-table"><div class="pl-row pl-headrow"><span>Riser</span><span>' + NY.title + '</span><span>' + G10.title + '</span></div></div>' +
        '<p class="pl-foot"><a href="' + NY.page + '?view=staff">Preview ' + NY.title + '</a> · <a href="' + G10.page + '?view=staff">Preview ' + G10.title + '</a> <span class="sg-msg" id="pl-save"></span></p>';
      var table = listSec.querySelector('.pl-table');
      rows.forEach(function (x) {
        var always = G10_ALWAYS.indexOf(x.kid.slug) !== -1;
        var gets = always || ap.kids.indexOf(x.kid.slug) !== -1;
        var row = el('div', 'pl-row');
        row.innerHTML = '<span class="pl-name">' + esc(x.kid.name) + '</span>' +
          '<span><em class="pl-lab">' + NY.title + '</em>' + status(NY, x.kid, x.ny) + '</span>' +
          '<span><em class="pl-lab">' + G10.title + '</em><label class="pl-gets"' + (always ? ' title="Always gets it (one of the four oldest)"' : '') + '><input type="checkbox"' + (gets ? ' checked' : '') + (always ? ' disabled' : '') + ' aria-label="' + esc(x.kid.name) + ' gets ' + G10.title + '"></label>' +
          (gets || x.g10._sent ? status(G10, x.kid, x.g10) : '<span class="pl-st is-off">Not for this family</span>') + '</span>';
        row.querySelector('input').addEventListener('change', function () { setGets(x.kid.slug, this.checked); });
        table.appendChild(row);
      });
    }

    // Saves who gets 10th Boards into the newest copy of its record.
    function setGets(slug, on) {
      var m = document.getElementById('pl-save');
      m.className = 'sg-msg'; m.textContent = 'Saving…';
      window.eot2Fetch('term-3', 'staff', G10.approval).then(function (r) {
        var latest = (r && r.state) || {};
        var list = (latest.kids || []).filter(function (s) { return s !== slug; });
        if (on) list.push(slug);
        var next = Object.assign({}, latest, { approved: true, kids: list, by: STAFF, at: new Date().toISOString() });
        return window.eot2Save('term-3', 'staff', G10.approval, next).then(function (res) {
          if (!res.ok) { paint(); var e2 = document.getElementById('pl-save'); e2.className = 'sg-msg is-err'; e2.textContent = 'Not saved — check the connection.'; return; }
          ap = next;
          paint();
          var m2 = document.getElementById('pl-save');
          m2.textContent = 'Saved.';
        });
      });
    }

    paint();
  });
})();
