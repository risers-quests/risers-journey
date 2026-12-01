/* Staff home — "Assessments", a reminder for Blessy and Jeran, each for
   their own Risers (MINE below).

   Reads those Risers' Assessment Tracking records (week key
   term3-tracking, see term-3/tracking.js) and lists the assessments whose
   Scheduled date is today or up to DAYS - 1 days before, so a score not
   typed on the day stays on the list for three days. Each has a Score box. Typing a score saves it straight into
   that assessment entry: the newest copy of the record is fetched first,
   only the one score changes, and the whole record is written back.
   The matching observation is brought in step the next time Assessment
   Tracking or Observations is opened for that Riser (syncObs there). */
(function () {
  var KEY = 'term3-tracking';
  var DAYS = 3;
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
  // A day in local time, n days before today (toISOString would be
  // yesterday before 5:30 am in India).
  function isoDaysAgo(n) {
    var d = new Date();
    d.setDate(d.getDate() - n);
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  // "38/40" → 95, or "" when it isn't a score.
  function pct(s) {
    var m = /^\s*([\d.]+)\s*\/\s*([\d.]+)\s*$/.exec(s || '');
    if (!m) return '';
    var a = parseFloat(m[1]), b = parseFloat(m[2]);
    return isFinite(a) && isFinite(b) && b > 0 ? Math.round(a / b * 100) : '';
  }
  // 0 = today, 1 = yesterday, … or -1 when it's outside the window.
  function daysAgo(a, days) { return days.indexOf(isoOfText(a.scheduled)); }
  var WHEN = ['Today', 'Yesterday', '2 days ago'];
  // The same entry in a fresher copy of the record: by id, or, for entries
  // that have none yet, by position with the same subject and section.
  function findEntry(list, a, i) {
    if (a.id) return list.filter(function (x) { return x.id === a.id; })[0] || null;
    var x = list[i];
    return x && x.subject === a.subject && x.section === a.section && x.scheduled === a.scheduled ? x : null;
  }

  window.RJ_todayAssessments = function (mount, staffId) {
    if (!MINE[staffId]) return;
    var days = [];
    for (var n = 0; n < DAYS; n++) days.push(isoDaysAgo(n));
    var card = el('section', 'hd-card ta-card');
    card.innerHTML =
      '<div class="ta-head"><h2>Your Risers’ assessments</h2><span class="ta-msg"></span></div>' +
      '<p class="ta-empty">Loading…</p>';
    mount.appendChild(card);
    var msg = card.querySelector('.ta-msg');
    function setMsg(t, cls) { msg.textContent = t; msg.className = 'ta-msg' + (cls ? ' ' + cls : ''); }

    var kids = window.EOT2_KIDS.filter(function (k) { return MINE[staffId].indexOf(k.slug) !== -1; }).sort(function (a, b) { return a.name.localeCompare(b.name); });
    Promise.all(kids.map(function (k) { return window.eot2Fetch(k.group, k.slug, KEY); })).then(function (rs) {
      var rows = [];
      rs.forEach(function (r, ki) {
        var list = (r && r.state && r.state.assessments) || [];
        list.forEach(function (a, i) {
          var ago = daysAgo(a, days);
          if (ago !== -1) rows.push({ kid: kids[ki], a: a, i: i, ago: ago });
        });
      });
      // Today first, then older; by name within a day.
      rows.sort(function (x, y) { return x.ago - y.ago || x.kid.name.localeCompare(y.kid.name); });
      var empty = card.querySelector('.ta-empty');
      if (!rows.length) { empty.textContent = 'None of your Risers has an assessment scheduled today or in the last two days.'; return; }
      empty.remove();
      var left = rows.filter(function (x) { return !String(x.a.score || '').trim(); }).length;
      card.querySelector('h2').insertAdjacentHTML('afterend',
        '<p class="ta-sub">Today and the last two days · ' + rows.length + (rows.length === 1 ? ' assessment' : ' assessments') + ' · ' +
        '<span class="ta-left">' + left + '</span> still to score</p>');
      var ul = el('ul', 'ta-list');
      rows.forEach(function (x) { ul.appendChild(row(x)); });
      card.appendChild(ul);
    });

    function countLeft() {
      var n = card.querySelectorAll('.ta-row:not(.is-done)').length;
      var s = card.querySelector('.ta-left');
      if (s) s.textContent = n;
    }

    function row(x) {
      var li = el('li', 'ta-row');
      var what = [x.a.subject, x.a.section].filter(function (v) { return String(v || '').trim(); }).map(esc).join(' — ') || 'Assessment';
      li.innerHTML =
        '<div class="ta-who"><strong>' + esc(x.kid.name) + ' <em class="ta-when' + (x.ago ? ' is-late' : '') + '">' + WHEN[x.ago] + '</em></strong><span>' + what + '</span></div>' +
        '<label class="ta-score"><span class="ta-label">Score</span><input type="text" inputmode="decimal" placeholder="e.g. 18/20" aria-label="Score for ' + esc(x.kid.name) + '"></label>' +
        '<span class="ta-pct"></span>' +
        '<a class="ta-open" href="term-3/tracking.html?kid=' + encodeURIComponent(x.kid.slug) + '">Open &rarr;</a>';
      var input = li.querySelector('input'), pctEl = li.querySelector('.ta-pct');
      input.value = x.a.score || '';
      var saved = input.value;
      function paint() {
        var p = pct(input.value);
        pctEl.textContent = p === '' ? '' : p + '%';
        li.classList.toggle('is-done', !!input.value.trim());
        countLeft();
      }
      paint();
      input.addEventListener('input', paint);
      function commit() {
        var v = input.value.trim();
        if (v === saved) return;
        setMsg('Saving…');
        window.eot2Fetch(x.kid.group, x.kid.slug, KEY).then(function (r) {
          var rec = r && r.state;
          var entry = rec && findEntry(rec.assessments || [], x.a, x.i);
          if (!entry) {
            setMsg('Not saved — ' + x.kid.name + '’s entry changed. Open Assessment Tracking.', 'is-bad');
            return;
          }
          entry.score = v;
          rec.u = Date.now(); rec.by = staffId;
          return window.eot2Save(x.kid.group, x.kid.slug, KEY, rec).then(function (res) {
            if (res.ok) { saved = v; x.a = entry; }
            setMsg(res.ok ? 'Saved' : 'Not saved — check the connection', res.ok ? 'is-ok' : 'is-bad');
          });
        });
      }
      input.addEventListener('change', commit);
      input.addEventListener('keydown', function (e) { if (e.key === 'Enter') input.blur(); });
      return li;
    }
  };
})();
