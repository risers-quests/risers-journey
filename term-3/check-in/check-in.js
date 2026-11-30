/* Term 3 Check-in — each week, the family and staff tick whether they
   did what they agreed at the Term 2 Conference (the "Parent will…",
   "Child will…" and "Teacher will…" parts of the MOM's Part 2 idea, as
   submitted).

   - The family's page: the agreement, then one row per school week. A
     week opens on its first day; in an open week each side marks its own
     part "Done" or "Not this week", with a comment that must be written
     before the tick is saved: what was done, or why not. Signed in as the
     Riser, they tick the child's part; signed in as a parent (the
     parents' sign-in), the parents' part. A save writes only that side,
     onto the latest saved record, so the two never overwrite each other. Saved under week key
     term3-agreements as
     { weeks: { <first day>: { parent: { v: 'yes'|'no', note, at }, child: … } } }.
   - Staff's own part is ticked by staff on ?view=staff&kid=<slug> and
     kept in its own record, term3-agreements-staff, as { weeks: { <first
     day>: { v, note, at, by } } }, so a family's save and a staff save never
     overwrite each other. Families see staff's ticks, read only.
   - Staff, ?view=staff: every Riser by week. ?view=staff&kid=<slug>:
     one Riser's agreement and weeks, with Edit wording; the family's
     ticks are read only there.

   The agreement is shown tidied (capitals, spacing, a lone "i", full
   stops), or as
   staff reworded it here (state.text[i] = { idea, parent, child, staff }). The
   conference notes themselves are never changed. */
(function () {
  var KEY = 'term3-agreements';
  var STAFF_KEY = 'term3-agreements-staff';
  var MOM_KEY = 'term2-mom';
  var app = document.getElementById('app');
  var params = new URLSearchParams(location.search);

  // School weeks of Term 3: 26 October to 21 January, with the December
  // holidays (19 December to 4 January) off.
  var WEEKS = [
    ['2026-10-26', '2026-10-30'], ['2026-11-02', '2026-11-06'], ['2026-11-09', '2026-11-13'],
    ['2026-11-16', '2026-11-20'], ['2026-11-23', '2026-11-27'], ['2026-11-30', '2026-12-04'],
    ['2026-12-07', '2026-12-11'], ['2026-12-14', '2026-12-18'],
    ['2027-01-05', '2027-01-08'], ['2027-01-11', '2027-01-15'], ['2027-01-18', '2027-01-21']
  ].map(function (w, i) { return { n: i + 1, start: w[0], end: w[1] }; });
  var HOLIDAY_AFTER = 8; // the holidays come after week 8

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
  function text(s) { return esc(s).replace(/\n/g, '<br>'); }
  function filled(v) { return v && String(v).trim(); }
  function day(iso) { var p = iso.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function fmt(iso) { return day(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); }
  function range(w) { return fmt(w.start) + ' – ' + fmt(w.end); }
  function today() { var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  // Before term starts, a Riser trying it out (assets/brand.js LH_TRIAL)
  // can tick any week.
  var TRIAL = false;
  function isOpen(w) { return TRIAL && today() < day(WEEKS[0].start) || today() >= day(w.start); }
  function isNow(w) { var t = today(); return t >= day(w.start) && t <= day(w.end); }

  // Light clean-up for display: spacing, capitals, a lone "i", the child's name, a full stop.
  function tidy(s, name) {
    var nameRe = name ? new RegExp('\\b' + name + '\\b', 'gi') : null;
    return String(s || '').split('\n').map(function (line) {
      line = line.replace(/\s+/g, ' ').trim()
        .replace(/\s+([,.;:!?])/g, '$1')
        .replace(/([,.;:!?])(?=[A-Za-z])/g, '$1 ')
        .replace(/\bi\b/g, 'I')
        .replace(nameRe || /$^/, name || '')
        .replace(/([.!?]\s+)([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); });
      line = line.replace(/^((?:[•\-*]|\d+[.)])\s*)?([a-z])/, function (m, a, b) { return (a || '') + b.toUpperCase(); });
      // Full stop at the end of a sentence (not on a list item).
      return /^(?:[•\-*]|\d+[.)])/.test(line) || !/[A-Za-z0-9)]$/.test(line) ? line : line + '.';
    }).filter(function (l, i, all) { return l || (i && all[i - 1]); }).join('\n').trim();
  }

  // The family's agreements from the submitted MOM Part 2, as shown here.
  function agreements(mom, state, name) {
    var sub = mom && mom.p2_sub;
    var edits = (state && state.text) || [];
    return ((sub && sub.p2_ideas) || []).filter(function (i) { return filled(i.parent) || filled(i.child) || filled(i.staff); }).map(function (i, n) {
      var e = edits[n] || {};
      return {
        idea: filled(e.idea) ? e.idea : tidy(i.idea, name),
        parent: filled(e.parent) ? e.parent : tidy(i.parent, name),
        child: filled(e.child) ? e.child : tidy(i.child, name),
        staff: filled(e.staff) ? e.staff : tidy(i.staff, name),
        edited: !!(e.idea || e.parent || e.child || e.staff)
      };
    });
  }
  function agreementHtml(list, kid) {
    return list.map(function (i) {
      return '<div class="ci-agree">' +
        (filled(i.idea) ? '<p class="ci-idea"><span>Our idea</span>' + text(i.idea) + '</p>' : '') +
        (filled(i.parent) ? '<p class="ci-part"><span>What we, as parents, agreed to do</span>' + text(i.parent) + '</p>' : '') +
        (filled(i.child) ? '<p class="ci-child"><span>What ' + esc(kid.name) + ' agreed to do</span>' + text(i.child) + '</p>' : '') +
        (filled(i.staff) ? '<p class="ci-staff"><span>What staff agreed to do</span>' + text(i.staff) + '</p>' : '') + '</div>';
    }).join('');
  }

  /* ---------- the family ---------- */

  var PARENT = !!(window.RJ_SESSION && window.RJ_SESSION.role === 'parent');
  var SIDE = PARENT ? 'parent' : 'child';

  function renderKid(kid) {
    TRIAL = (window.LH_TRIAL || []).indexOf(kid.slug) !== -1;
    app.innerHTML = '';
    app.appendChild(el('div', 'eot2-crumb', PARENT ? '<a href="../../index.html">&larr; Home</a>' : '<a href="../index.html">&larr; Term 3</a>'));
    app.appendChild(el('div', 'eot2-form-header',
      '<div><h1>' + (PARENT ? 'Weekly Check-in' : 'Term 3 Check-in') + '</h1><div class="eot2-sub">' +
        (PARENT ? 'Each week, tick whether you did your part of what you agreed at the Term 2 Conference, with a short note. ' + esc(kid.name) + ' ticks their own part when they sign in.'
          : 'Each week, parents, child and staff each tick whether they did their part of what you agreed at the Term 2 Conference. Your parents tick their part from their own sign-in.') + '</div></div>' +
      '<div class="eot2-status eot2-status-offline" id="save-status">Loading&hellip;</div>'));
    var status = document.getElementById('save-status');
    function setStatus(mode, t) { status.className = 'eot2-status eot2-status-' + mode; status.textContent = t; }
    var body = el('div', 'ci-body');
    app.appendChild(body);

    Promise.all([
      window.eot2Fetch(kid.group, kid.slug, MOM_KEY),
      window.eot2Fetch(kid.group, kid.slug, KEY),
      window.eot2Fetch(kid.group, kid.slug, STAFF_KEY)
    ]).then(function (r) {
      var state = (r[1] && r[1].state) || {};
      state.weeks = state.weeks || {};
      var staffWeeks = ((r[2] && r[2].state) || {}).weeks || {};
      var list = agreements(r[0] && r[0].state, state, kid.name);
      setStatus('saved', 'Saved');
      if (!list.length) {
        body.appendChild(el('p', 'ci-wait', 'Your agreement from the Term 2 Conference will show here once your conference notes are ready.'));
        return;
      }
      body.insertAdjacentHTML('beforeend', agreementHtml(list, kid));

      var timer = null;
      function save() {
        setStatus('saving', 'Saving…');
        if (timer) clearTimeout(timer);
        timer = setTimeout(function () {
          // Only this side's ticks, onto the latest saved record.
          window.eot2Fetch(kid.group, kid.slug, KEY).then(function (d) {
            // Couldn't read it (or nothing saved yet): save what this page has,
            // which holds everything it loaded, as before.
            var latest = (d && d.state) || JSON.parse(JSON.stringify(state));
            latest.weeks = latest.weeks || {};
            WEEKS.forEach(function (w) {
              var mine = (state.weeks[w.start] || {})[SIDE];
              var rec = latest.weeks[w.start] || {};
              if (rec.v && !rec.parent) { rec.parent = { v: rec.v, at: rec.at }; delete rec.v; delete rec.at; }
              if (mine) rec[SIDE] = mine; else delete rec[SIDE];
              if (Object.keys(rec).length) latest.weeks[w.start] = rec; else delete latest.weeks[w.start];
            });
            return window.eot2Save(kid.group, kid.slug, KEY, latest).then(function (res) {
              if (res.ok) {
                // Keep the other side's latest ticks on screen's record too.
                WEEKS.forEach(function (w) {
                  var other = (latest.weeks[w.start] || {})[SIDE === 'parent' ? 'child' : 'parent'];
                  var rec = state.weeks[w.start] || {};
                  if (other) rec[SIDE === 'parent' ? 'child' : 'parent'] = other;
                  if (Object.keys(rec).length) state.weeks[w.start] = rec;
                });
              }
              setStatus(res.ok ? 'saved' : 'offline', res.ok ? 'Saved' : 'Not synced');
            });
          });
        }, 400);
      }
      body.appendChild(weeksEl(state, staffWeeks, [SIDE], save, whoFor(list, kid)));
    });
  }

  // Who ticks: the parents' part, the child's part and staff's part, each
  // on its own.
  function whoFor(list, kid) {
    var who = [];
    if (!list.length || list.some(function (x) { return filled(x.parent); })) who.push({ id: 'parent', label: 'Parents' });
    if (!list.length || list.some(function (x) { return filled(x.child); })) who.push({ id: 'child', label: kid.name });
    if (list.some(function (x) { return filled(x.staff); })) who.push({ id: 'staff', label: 'Staff' });
    return who;
  }
  // One week's tick for one side. Older records held a single tick ({ v })
  // for the parents. Staff's ticks are their own record (staffWeeks).
  function mark(state, start, id, staffWeeks) {
    if (id === 'staff') return ((staffWeeks || {})[start] || {}).v;
    var rec = state.weeks[start] || {};
    return rec[id] ? rec[id].v : id === 'parent' ? rec.v : undefined;
  }
  // The comment that goes with a tick: what was done, or why not.
  function noteOf(state, start, id, staffWeeks) {
    if (id === 'staff') return ((staffWeeks || {})[start] || {}).note || '';
    var rec = state.weeks[start] || {};
    return (rec[id] && rec[id].note) || '';
  }
  var NOTE_LABEL = { yes: 'What was done?', no: 'Comments' };
  var NOTE_HINT = { yes: 'Write what was done this week.', no: 'Why not, and what happens next?' };

  /* The weeks, one card each. editable: the side ticked here ("Your
     part", shown first and highlighted); the other sides are small cards
     beside it, read only. The header of each week sums up all three
     (Parents ✓ · Aarav – · Staff ✓). Every week starts folded and opens
     with a tap; an open week still missing your tick says so. */
  var MARK_TEXT = { yes: '✓ Done', no: 'Not this week' };
  function chip(v) { return '<span class="ci-mark ci-mark-' + (v || 'none') + '">' + (MARK_TEXT[v] || 'Not ticked') + '</span>'; }

  function weeksEl(state, staffWeeks, editable, onChange, who) {
    var box = el('div', 'ci-weeks');
    var mine = who.filter(function (p) { return editable.indexOf(p.id) !== -1; });
    var others = who.filter(function (p) { return editable.indexOf(p.id) === -1; });
    WEEKS.forEach(function (w) {
      var open = isOpen(w);
      var row = el('section', 'ci-week' + (isNow(w) ? ' is-now' : '') + (open ? '' : ' is-later'));
      var head = el('button', 'ci-week-head');
      head.type = 'button';
      var sum = el('span', 'ci-sum');
      head.innerHTML = '<span class="ci-when"><strong>Week ' + w.n + (isNow(w) ? ' <em>This week</em>' : '') + '</strong><span>' + range(w) + '</span></span>';
      head.appendChild(sum);
      row.appendChild(head);
      var body = el('div', 'ci-week-body');
      row.appendChild(body);
      box.appendChild(row);
      if (w.n === HOLIDAY_AFTER) box.appendChild(el('div', 'ci-holiday', 'December holidays &middot; 19 Dec – 4 Jan'));

      function drawSum() {
        var needsMe = open && mine.some(function (p) { return !mark(state, w.start, p.id, staffWeeks); });
        row.classList.toggle('needs-me', needsMe);
        sum.innerHTML = !open ? '<span class="ci-later">Opens ' + fmt(w.start) + '</span>' : (needsMe ? '<span class="ci-need">Your tick needed</span>' : '') + who.map(function (p) {
          var v = mark(state, w.start, p.id, staffWeeks);
          return '<span class="ci-dot ci-dot-' + (v || 'none') + '" title="' + esc(p.label) + ': ' + (MARK_TEXT[v] || 'Not ticked') + '"><i>' + (v === 'yes' ? '✓' : v === 'no' ? '✗' : '–') + '</i>' + esc(p.label) + '</span>';
        }).join('');
      }
      drawSum();
      if (!open) { head.disabled = true; return; }

      var unfolded = false;
      function fold() { row.classList.toggle('is-open', unfolded); head.setAttribute('aria-expanded', unfolded); }
      head.addEventListener('click', function () { unfolded = !unfolded; fold(); });
      fold();

      mine.forEach(function (p) { body.appendChild(yourPart(p)); });
      if (others.length) {
        var grid = el('div', 'ci-others');
        others.forEach(function (p) {
          var v = mark(state, w.start, p.id, staffWeeks), said = noteOf(state, w.start, p.id, staffWeeks);
          grid.appendChild(el('div', 'ci-other', '<div class="ci-other-top"><b>' + esc(p.label) + '</b>' + chip(v) + '</div>' +
            (v && said ? '<p>' + text(said) + '</p>' : '')));
        });
        body.appendChild(grid);
      }

      // Your part: the tick and its comment. Once saved it reads as a
      // sentence, with "Change"; a tick is saved only with its comment.
      function yourPart(p) {
        var card = el('div', 'ci-mine');
        var draft, editing = false;
        function put(val, note) {
          if (p.id === 'staff') {
            if (val) staffWeeks[w.start] = { v: val, note: note, at: new Date().toISOString(), by: staffName() };
            else delete staffWeeks[w.start];
            onChange(w.start);
            return;
          }
          var rec = state.weeks[w.start] || {};
          if (rec.v && !rec.parent) { rec.parent = { v: rec.v, at: rec.at }; delete rec.v; delete rec.at; }
          if (val) rec[p.id] = { v: val, note: note, at: new Date().toISOString() }; else delete rec[p.id];
          if (Object.keys(rec).length) state.weeks[w.start] = rec; else delete state.weeks[w.start];
          onChange();
        }
        function paint() {
          var saved = mark(state, w.start, p.id, staffWeeks), savedNote = noteOf(state, w.start, p.id, staffWeeks);
          drawSum();
          card.innerHTML = '<div class="ci-mine-top"><b>Your part' + (p.id === 'child' ? '' : ' &middot; ' + esc(p.label)) + '</b>' +
            (saved && !editing ? chip(saved) : '') + '</div>';
          if (saved && savedNote && !editing) {
            card.insertAdjacentHTML('beforeend', '<p class="ci-said">' + text(savedNote) + '</p>');
            var ch = el('button', 'ci-change', 'Change');
            ch.type = 'button';
            ch.addEventListener('click', function () { editing = true; draft = saved; paint(); });
            card.appendChild(ch);
            return;
          }
          var cur = draft || saved;
          var q = el('p', 'ci-q', 'Did you do your part this week?');
          card.appendChild(q);
          var ctl = el('div', 'ci-ctl');
          [['yes', '✓ Done'], ['no', 'Not this week']].forEach(function (o) {
            var b = el('button', 'ci-btn ci-btn-' + o[0] + (cur === o[0] ? ' is-on' : ''), o[1]);
            b.type = 'button';
            b.setAttribute('aria-pressed', cur === o[0]);
            b.addEventListener('click', function () { draft = o[0]; editing = true; paint(); var ta = card.querySelector('textarea'); if (ta) ta.focus(); });
            ctl.appendChild(b);
          });
          card.appendChild(ctl);
          if (!cur) return;
          var keep = saved === cur ? savedNote : '';
          var note = el('div', 'ci-note', '<label><span>' + NOTE_LABEL[cur] + ' <em>required</em></span>' +
            '<textarea rows="3" placeholder="' + NOTE_HINT[cur] + '">' + esc(keep) + '</textarea></label>' +
            '<div class="ci-note-bar"><button type="button" class="ci-note-save">Save</button>' +
            (saved || editing ? '<button type="button" class="ci-cancel">Cancel</button>' : '') +
            (saved ? '<button type="button" class="ci-clear">Remove tick</button>' : '') + '<small></small></div>');
          card.appendChild(note);
          var ta = note.querySelector('textarea'), bt = note.querySelector('.ci-note-save'), msg = note.querySelector('small');
          function check() {
            var t = ta.value.trim();
            bt.disabled = !t;
            msg.textContent = t ? '' : 'Write a short comment to save.';
            msg.className = t ? '' : 'is-need';
          }
          ta.addEventListener('input', check);
          bt.addEventListener('click', function () {
            var t = ta.value.trim();
            if (!t) return;
            put(cur, t);
            draft = undefined; editing = false;
            paint();
          });
          var cancel = note.querySelector('.ci-cancel');
          if (cancel) cancel.addEventListener('click', function () { draft = undefined; editing = false; paint(); });
          var clear = note.querySelector('.ci-clear');
          if (clear) clear.addEventListener('click', function () { put(null); draft = undefined; editing = false; paint(); });
          check();
        }
        paint();
        return card;
      }
    });
    return box;
  }

  /* ---------- staff ---------- */

  function renderStaffKid(kid) {
    app.innerHTML = '';
    app.appendChild(el('div', 'eot2-crumb', '<a href="index.html?view=staff">&larr; Term 3 Check-ins</a>'));
    app.appendChild(el('div', 'eot2-head', '<h1>Term 3 Check-in &mdash; ' + esc(kid.name) + '</h1>'));
    var body = el('div', 'ci-body', '<p class="ci-wait">Loading…</p>');
    app.appendChild(body);
    Promise.all([
      window.eot2Fetch(kid.group, kid.slug, MOM_KEY),
      window.eot2Fetch(kid.group, kid.slug, KEY),
      window.eot2Fetch(kid.group, kid.slug, STAFF_KEY)
    ]).then(function (r) {
      var mom = r[0] && r[0].state;
      var state = (r[1] && r[1].state) || {};
      state.weeks = state.weeks || {};
      var staffWeeks = ((r[2] && r[2].state) || {}).weeks || {};
      var status = el('p', 'ci-saved');
      // Staff's tick for one week, onto the newest copy of their record.
      function saveStaff(start) {
        status.textContent = 'Saving…';
        window.eot2Fetch(kid.group, kid.slug, STAFF_KEY).then(function (d) {
          var latest = ((d && d.state) || {}).weeks || {};
          if (staffWeeks[start]) latest[start] = staffWeeks[start]; else delete latest[start];
          staffWeeks = latest;
          return window.eot2Save(kid.group, kid.slug, STAFF_KEY, { weeks: latest });
        }).then(function (res) {
          status.textContent = res && res.ok ? 'Saved' : 'Not saved — check the connection and try again.';
        });
      }
      function draw() {
        var list = agreements(mom, state, kid.name);
        body.innerHTML = '';
        if (!list.length) {
          body.appendChild(el('p', 'ci-wait', 'No agreement yet. It comes from the submitted Minutes of Meeting, Part 2.'));
        } else {
          body.insertAdjacentHTML('beforeend', agreementHtml(list, kid));
          var bar = el('div', 'ci-editbar', list.some(function (x) { return x.edited; }) ? '<span>Reworded for this page. The conference notes are unchanged.</span>' : '');
          var edit = el('button', 'eot2-btn eot2-btn-secondary', 'Edit wording');
          edit.type = 'button';
          edit.addEventListener('click', function () { editor(list); });
          bar.appendChild(edit);
          body.appendChild(bar);
        }
        var who = whoFor(list, kid);
        if (who.some(function (x) { return x.id === 'staff'; })) body.appendChild(el('p', 'ci-hint', 'Tick staff’s part each week. The family ticks theirs on their own page.'));
        body.appendChild(weeksEl(state, staffWeeks, ['staff'], saveStaff, who));
        body.appendChild(status);
      }
      function editor(list) {
        body.innerHTML = '<p class="ci-wait">Polish the wording families see here. The conference notes stay as they are.</p>';
        var fields = list.map(function (x) {
          var box = el('div', 'ci-agree ci-edit');
          var idea = el('textarea', 'eot2-textarea'); idea.rows = 3; idea.value = x.idea || '';
          var parent = el('textarea', 'eot2-textarea'); parent.rows = 3; parent.value = x.parent || '';
          var child = el('textarea', 'eot2-textarea'); child.rows = 3; child.value = x.child || '';
          var staff = el('textarea', 'eot2-textarea'); staff.rows = 3; staff.value = x.staff || '';
          box.appendChild(el('span', '', 'Our idea')); box.appendChild(idea);
          box.appendChild(el('span', '', 'What we, as parents, agreed to do')); box.appendChild(parent);
          box.appendChild(el('span', '', 'What ' + esc(kid.name) + ' agreed to do')); box.appendChild(child);
          box.appendChild(el('span', '', 'What staff agreed to do')); box.appendChild(staff);
          body.appendChild(box);
          return { idea: idea, parent: parent, child: child, staff: staff };
        });
        var acts = el('div', 'ci-editbar');
        var save = el('button', 'eot2-btn', 'Save');
        var reset = el('button', 'eot2-btn eot2-btn-secondary', 'Use the conference wording');
        var cancel = el('button', 'eot2-btn eot2-btn-secondary', 'Cancel');
        var msg = el('span', 'ci-msg');
        [save, reset, cancel].forEach(function (b) { b.type = 'button'; acts.appendChild(b); });
        acts.appendChild(msg);
        body.appendChild(acts);
        function store(text) {
          msg.textContent = 'Saving…';
          // Start from the latest copy so a family's ticks aren't lost.
          window.eot2Fetch(kid.group, kid.slug, KEY).then(function (d) {
            var latest = (d && d.state) || {};
            latest.weeks = latest.weeks || {};
            if (text) latest.text = text; else delete latest.text;
            return window.eot2Save(kid.group, kid.slug, KEY, latest).then(function (res) {
              if (!res.ok) { msg.textContent = 'Not saved — check the connection and try again.'; return; }
              state = latest;
              draw();
            });
          });
        }
        save.addEventListener('click', function () {
          store(fields.map(function (f) { return { idea: f.idea.value.trim(), parent: f.parent.value.trim(), child: f.child.value.trim(), staff: f.staff.value.trim() }; }));
        });
        reset.addEventListener('click', function () { store(null); });
        cancel.addEventListener('click', draw);
      }
      draw();
    });
  }

  function renderStaffAll() {
    app.innerHTML = '';
    app.appendChild(el('div', 'eot2-crumb', '<a href="../../staff/term-3/index.html">&larr; Term 3</a>'));
    app.appendChild(el('div', 'eot2-head', '<h1>Term 3 Check-ins</h1><p>Each week, parents, their child and staff each tick whether they did their part of the Term 2 Conference agreement. 26 Oct – 21 Jan, with the December holidays off.</p>'));
    var wrap = el('div', 'ci-table-wrap', '<p class="ci-wait">Loading…</p>');
    app.appendChild(wrap);
    Promise.all(window.EOT2_KIDS.map(function (k) {
      return Promise.all([window.eot2Fetch(k.group, k.slug, MOM_KEY), window.eot2Fetch(k.group, k.slug, KEY), window.eot2Fetch(k.group, k.slug, STAFF_KEY)])
        .then(function (r) { return { kid: k, agreed: agreements(r[0] && r[0].state, r[1] && r[1].state, k.name).length > 0, weeks: ((r[1] && r[1].state) || {}).weeks || {}, staffWeeks: ((r[2] && r[2].state) || {}).weeks || {} }; });
    })).then(function (rows) {
      var head = '<tr><th>Riser</th><th>Agreement</th>' + WEEKS.map(function (w) {
        return '<th class="' + (isNow(w) ? 'is-now' : '') + '" title="' + range(w) + '">W' + w.n + '<small>' + fmt(w.start) + '</small></th>';
      }).join('') + '</tr>';
      var bodyRows = rows.map(function (r) {
        return '<tr><td><a href="index.html?view=staff&kid=' + r.kid.slug + '">' + r.kid.name + '</a></td>' +
          '<td>' + (r.agreed ? '<span class="ci-mark ci-mark-yes">Ready</span>' : '<span class="ci-mark ci-mark-none">Not yet</span>') + '</td>' +
          WEEKS.map(function (w) {
            if (!isOpen(w)) return '<td class="ci-cell' + (isNow(w) ? ' is-now' : '') + '"></td>';
            var st = { weeks: r.weeks };
            return '<td class="ci-cell' + (isNow(w) ? ' is-now' : '') + '">' + [['parent', 'P'], ['child', 'C'], ['staff', 'S']].map(function (p) {
              var v = mark(st, w.start, p[0], r.staffWeeks), n = v ? noteOf(st, w.start, p[0], r.staffWeeks) : '';
              return '<span class="ci-pc ci-cell-' + (v || 'none') + '"' + (n ? ' title="' + esc(n) + '"' : '') + '><small>' + p[1] + '</small>' + (v === 'yes' ? '✓' : v === 'no' ? '✗' : '–') + (n ? '<i class="ci-has-note">•</i>' : '') + '</span>';
            }).join('') + '</td>';
          }).join('') + '</tr>';
      }).join('');
      wrap.innerHTML = '<table class="ci-table"><thead>' + head + '</thead><tbody>' + bodyRows + '</tbody></table>' +
        '<p class="ci-key"><b>P</b> Parents <b>C</b> Child <b>S</b> Staff &nbsp;&middot;&nbsp; <span class="ci-cell-yes">✓</span> Done <span class="ci-cell-no">✗</span> Not this week <span class="ci-cell-none">–</span> Not ticked &nbsp;&middot;&nbsp; <span>•</span> has a comment: point at it to read it, or open the Riser</p>';
    });
  }

  function staffName() { try { return localStorage.getItem('rj-staff-name') || ''; } catch (e) { return ''; } }

  if (params.get('view') === 'staff') {
    var staff = null;
    try { staff = localStorage.getItem('rj-staff-name'); } catch (e) {}
    if (!staff) { location.replace('../../index.html'); return; }
    var k = params.get('kid') && window.EOT2_findKid(params.get('kid'));
    if (k) renderStaffKid(k); else renderStaffAll();
    return;
  }
  var kid = window.EOT2_signedInKid();
  if (kid) renderKid(kid); else window.EOT2_leaveWithoutKid('index.html?view=staff', '../../index.html');
})();
