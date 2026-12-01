/* Staff home — "Your Risers' assessments", a reminder for Blessy and
   Jeran, each for their own Risers (MINE below).

   Reads those Risers' Assessment Tracking records (week key
   term3-tracking, see term-3/tracking.js) and lists every assessment
   scheduled from START up to today that has no score yet (older ones are
   left out: the reminder began on START), tagged with how
   long ago it was (Today, Yesterday, 2 days ago, A few days ago, …).
   Typing a score saves it straight into that assessment entry (the newest
   copy of the record is fetched first, only the one score changes, and
   the whole record is written back), and the row goes; Undo brings it
   back. The matching observation is brought in step the next time
   Assessment Tracking or Observations is opened for that Riser (syncObs
   there). */
(function () {
  var KEY = 'term3-tracking';
  // The reminder starts here; assessments scheduled before it never show.
  var START = '2026-12-01';
  var MINE = {
    blessy: ['eva', 'elyon', 'gabby', 'owen', 'pranavi'],
    jeran: ['karis', 'michael', 'shalom', 'benjamin', 'zach', 'chris', 'yokesh']
  };
  var MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    return e;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  // Same reading of typed dates as tracking.js ("2026-09-08", "8/9/26", "8 Sept").
  function isoOfText(t) {
    t = String(t || '').trim();
    var m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(t);
    if (m) return m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2);
    m = /^(\d{1,2})[\/.\-](\d{1,2})(?:[\/.\-](\d{2,4}))?$/.exec(t);
    if (m) { var y = m[3] ? (m[3].length === 2 ? '20' + m[3] : m[3]) : '2026'; return y + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2); }
    m = /^(\d{1,2})(?:st|nd|rd|th)?\s+([a-z]+)\.?(?:\s+(\d{4}))?$/i.exec(t);
    var mo = m ? MONTHS.indexOf(m[2].slice(0, 3).toLowerCase()) : -1;
    if (m && mo !== -1) return (m[3] || '2026') + '-' + ('0' + (mo + 1)).slice(-2) + '-' + ('0' + m[1]).slice(-2);
    m = /^([a-z]+)\s+(\d{1,2})(?:st|nd|rd|th)?$/i.exec(t);
    mo = m ? MONTHS.indexOf(m[1].slice(0, 3).toLowerCase()) : -1;
    if (m && mo !== -1) return '2026-' + ('0' + (mo + 1)).slice(-2) + '-' + ('0' + m[2]).slice(-2);
    return '';
  }
  // Today in local time (toISOString would be yesterday before 5:30 am in India).
  function todayIso() {
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  // Whole days from one yyyy-mm-dd to another.
  function dayDiff(from, to) {
    return Math.round((Date.UTC(+to.slice(0, 4), +to.slice(5, 7) - 1, +to.slice(8, 10)) -
      Date.UTC(+from.slice(0, 4), +from.slice(5, 7) - 1, +from.slice(8, 10))) / 864e5);
  }
  function whenText(n) {
    return n === 0 ? 'Today' : n === 1 ? 'Yesterday' : n === 2 ? '2 days ago'
      : n <= 5 ? 'A few days ago' : n <= 13 ? 'Several days ago' : 'Over 2 weeks ago';
  }
  // "38/40" → 95, or "" when it isn't a score.
  function pct(s) {
    var m = /^\s*([\d.]+)\s*\/\s*([\d.]+)\s*$/.exec(s || '');
    if (!m) return '';
    var a = parseFloat(m[1]), b = parseFloat(m[2]);
    return isFinite(a) && isFinite(b) && b > 0 ? Math.round(a / b * 100) : '';
  }
  // The same entry in a fresher copy of the record: by id, or, for entries
  // that have none yet, by position with the same subject and section.
  function findEntry(list, a, i) {
    if (a.id) return list.filter(function (x) { return x.id === a.id; })[0] || null;
    var x = list[i];
    return x && x.subject === a.subject && x.section === a.section && x.scheduled === a.scheduled ? x : null;
  }

  window.RJ_todayAssessments = function (mount, staffId) {
    if (!MINE[staffId]) return;
    var today = todayIso();
    var card = el('section', 'hd-card ta-card');
    card.innerHTML =
      '<div class="ta-head"><h2>Your Risers’ assessments</h2><span class="ta-msg"></span></div>' +
      '<p class="ta-sub">Loading…</p>';
    mount.appendChild(card);
    var msg = card.querySelector('.ta-msg'), sub = card.querySelector('.ta-sub');
    var ul = el('ul', 'ta-list');
    card.appendChild(ul);
    function setMsg(t, cls) { msg.textContent = t; msg.className = 'ta-msg' + (cls ? ' ' + cls : ''); }
    function count() {
      var n = ul.children.length;
      sub.textContent = n ? n + (n === 1 ? ' assessment' : ' assessments') + ' waiting for a score.'
        : 'All scored. Nothing waiting.';
    }

    var kids = window.EOT2_KIDS.filter(function (k) { return MINE[staffId].indexOf(k.slug) !== -1; });
    Promise.all(kids.map(function (k) { return window.eot2Fetch(k.group, k.slug, KEY); })).then(function (rs) {
      var rows = [];
      rs.forEach(function (r, ki) {
        var list = (r && r.state && r.state.assessments) || [];
        list.forEach(function (a, i) {
          var iso = isoOfText(a.scheduled);
          if (!iso || iso < START || String(a.score || '').trim()) return;
          var ago = dayDiff(iso, today);
          if (ago >= 0) rows.push({ kid: kids[ki], a: a, i: i, ago: ago });
        });
      });
      // Today first, then further back; by name within a day.
      rows.sort(function (x, y) { return x.ago - y.ago || x.kid.name.localeCompare(y.kid.name); });
      rows.forEach(function (x) { ul.appendChild(row(x)); });
      count();
    });

    // Writes one score (or '' to undo it) into the newest copy of the record.
    function saveScore(x, v) {
      return window.eot2Fetch(x.kid.group, x.kid.slug, KEY).then(function (r) {
        var rec = r && r.state;
        var entry = rec && findEntry(rec.assessments || [], x.a, x.i);
        if (!entry) return 'gone';
        entry.score = v;
        rec.u = Date.now(); rec.by = staffId;
        return window.eot2Save(x.kid.group, x.kid.slug, KEY, rec).then(function (res) {
          if (res.ok) x.a = entry;
          return res.ok ? 'ok' : 'bad';
        });
      });
    }

    function row(x) {
      var li = el('li', 'ta-row');
      var what = [x.a.subject, x.a.section].filter(function (v) { return String(v || '').trim(); }).map(esc).join(' — ') || 'Assessment';
      li.innerHTML =
        '<div class="ta-who"><strong>' + esc(x.kid.name) + ' <em class="ta-when' + (x.ago ? ' is-late' : '') + '">' + whenText(x.ago) + '</em></strong><span>' + what + '</span></div>' +
        '<label class="ta-score"><span class="ta-label">Score</span><input type="text" inputmode="decimal" placeholder="e.g. 18/20" aria-label="Score for ' + esc(x.kid.name) + '"></label>' +
        '<span class="ta-pct"></span>' +
        '<a class="ta-open" href="term-3/tracking.html?kid=' + encodeURIComponent(x.kid.slug) + '">Open &rarr;</a>';
      var input = li.querySelector('input'), pctEl = li.querySelector('.ta-pct');
      input.addEventListener('input', function () {
        var p = pct(input.value);
        pctEl.textContent = p === '' ? '' : p + '%';
      });
      var busy = false;
      function commit() {
        var v = input.value.trim();
        if (!v || busy) return;
        busy = true; input.disabled = true;
        setMsg('Saving…');
        saveScore(x, v).then(function (res) {
          busy = false; input.disabled = false;
          if (res === 'gone') return setMsg('Not saved — ' + x.kid.name + '’s entry changed. Open Assessment Tracking.', 'is-bad');
          if (res !== 'ok') return setMsg('Not saved — check the connection', 'is-bad');
          var next = li.nextSibling;
          li.remove();
          count();
          setMsg('Saved ' + x.kid.name + ': ' + v + ' ', 'is-ok');
          var undo = el('button', 'ta-undo', 'Undo');
          undo.type = 'button';
          undo.addEventListener('click', function () {
            setMsg('Undoing…');
            saveScore(x, '').then(function (r2) {
              if (r2 !== 'ok') return setMsg('Couldn’t undo — fix it in Assessment Tracking', 'is-bad');
              input.value = ''; pctEl.textContent = '';
              ul.insertBefore(li, next && next.parentNode === ul ? next : null);
              count();
              setMsg('');
              input.focus();
            });
          });
          msg.appendChild(undo);
        });
      }
      input.addEventListener('change', commit);
      input.addEventListener('keydown', function (e) { if (e.key === 'Enter') input.blur(); });
      return li;
    }
  };
})();
