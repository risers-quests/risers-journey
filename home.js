/* Risers Journey home, once signed in (signin/): a Riser's launchpad (a
   greeting and one tile per category), or, for a Riser's parents, the
   parents' home (renderParent). */
(function () {
  var KID_KEY = 'imm-l3-kid';

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    return e;
  }
  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // No typing a name: each Riser signs in by opening their own link, so
  // nobody can open someone else's work.
  function showGate() {
    var app = document.getElementById('app');
    app.innerHTML = '';
    app.appendChild(el('div', 'name-gate',
      '<h1>Risers Journey</h1>' +
      '<p>Sign in to see your quests and your term.</p>' +
      '<p><a href="/signin/">Sign in</a>: Riser, parent or facilitator.</p>'));
  }

  // Tools added for one Riser only, keyed by their sign-in name.
  var OWN_TILES = {
    karis: [
      { title: 'Sound Desk', desc: 'Practise live church sound: fix problems by ear, fast.', href: 'tools/sound-desk/index.html', icon: 'sound', tone: 'violet' },
      { title: 'Sound Desk Progress', desc: 'Your stars, your rank and your recent results.', href: 'tools/sound-desk/index.html?progress', icon: 'paper', tone: 'amber' }
    ]
  };

  function renderHome(kidEntry, kidKey) {
    var app = document.getElementById('app');
    var h = new Date().getHours();
    var hello = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
    app.innerHTML = '';
    app.appendChild(el('header', 'hd-welcome',
      '<p class="hd-eyebrow">' + new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) + '</p>' +
      '<h1>' + hello + ', ' + escapeHtml(kidEntry.displayName) + '</h1>' +
      '<p>Where would you like to go today?</p>'));
    app.appendChild(el('div', 'hd-groups', window.LH_tileGroups([
      { title: 'This term', tiles: [
        { title: 'Term 3', desc: 'Your weekly check-in and everything else for this term.', href: 'term-3/index.html', icon: 'skills', tone: 'amber' },
        { title: 'My Holiday Learning Map', desc: 'Plan how you’ll close your learning gaps over the December break, your way.', href: 'term-3/holiday/index.html', icon: 'map', tone: 'green' }] },
      { title: 'Skill Check', tiles: [
        { title: 'Skill Check', desc: 'Show what you know in a subject, one topic at a time.', href: 'diagnostic/', icon: 'check', tone: 'green' },
        { title: 'My Reports', desc: 'Your Skill Check results: what to work on and what you’ve got.', href: 'diagnostic/?child=' + encodeURIComponent(kidKey), icon: 'paper', tone: 'rose' }] },
      { title: 'My tools', tiles: OWN_TILES[kidKey] || [] },
      { title: 'Past terms', tiles: [
        { title: 'Term 2', desc: 'Your Term 2 conference and quests.', href: 'term-2/index.html', icon: 'term', tone: 'slate' },
        { title: 'Term 1', desc: 'Your Term 1 conference.', href: 'term-1/index.html', icon: 'conf', tone: 'violet' }] }
    ])));
  }

  // A Riser's parents: the Weekly Check-in first (theirs to tick), then
  // their child's Term 3, Skill Check reports and conferences, to read.
  function renderParent(kidEntry, kidKey) {
    var app = document.getElementById('app');
    var name = escapeHtml(kidEntry.displayName);
    app.innerHTML = '';
    app.appendChild(el('header', 'hd-welcome',
      '<p class="hd-eyebrow">' + new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) + '</p>' +
      '<h1>Welcome, ' + name + '’s family</h1>' +
      '<p>Tick this week’s check-in, and see how ' + name + ' is getting on.</p>'));
    app.appendChild(el('div', 'hd-groups', window.LH_tileGroups([
      { title: 'Each week', tiles: [
        { title: 'Weekly Check-in', desc: 'Tick your part of what you agreed at the Term 2 Conference, with a short note.', href: 'term-3/check-in/index.html', icon: 'check', tone: 'amber' }] },
      { title: name + '’s Term 3', tiles: [
        { title: 'Quest board', desc: name + '’s team project: their plan, board and photos. To look at.', href: 'term-3/quest/index.html', icon: 'skills', tone: 'green' },
        { title: 'Schedule', desc: name + '’s week at LifeHub, day by day.', href: 'term-3/schedule/index.html', icon: 'clock', tone: 'violet' },
        { title: 'Skill Check reports', desc: 'What ' + name + ' has got, and what to work on next.', href: 'diagnostic/index.html?child=' + encodeURIComponent(kidKey), icon: 'paper', tone: 'rose' }] },
      { title: 'Conferences', tiles: [
        { title: 'Term 2 Conference', desc: 'The notes from your conference, and what you agreed for Term 3.', href: 'end-of-term-2/mom/index.html', icon: 'term', tone: 'slate' },
        { title: 'Term 1 Conference', desc: 'What we talked about at the Term 1 conference.', href: 'term-1-conference/index.html', icon: 'conf', tone: 'violet' }] }
    ])));
    app.appendChild(el('p', 'hd-note', 'The Term 3 Conference notes will be here after the conference in January.'));
    holidayCard(app, name);
  }

  // The December break: how the child's Holiday Learning Map is going, from
  // the same records the map uses. A "New" badge until the family opens it.
  function load(src) {
    return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  }
  function holidayCard(app, name) {
    var box = el('section', 'hd-holiday');
    box.hidden = true;
    app.insertBefore(box, app.querySelector('.hd-groups'));
    var files = ['end-of-term-2/shared/eot2-data.js', 'end-of-term-2/shared/eot2-sync.js', 'term-3/holiday/holiday-ways.js', 'term-3/holiday/holiday-math.js', 'term-3/holiday/holiday-lang.js', 'term-3/holiday/holiday-more.js', 'term-3/holiday/holiday-levels.js', 'term-3/holiday/holiday-engine.js'];
    files.reduce(function (p, f) { return p.then(function () { return load(f); }); }, Promise.resolve()).then(function () {
      var kid = window.EOT2_signedInKid && window.EOT2_signedInKid(), E = window.HL;
      if (!kid || !E) return;
      return Promise.all([window.eot2Fetch('term-3', 'staff', 'holiday-gaps'), window.eot2Fetch(kid.group, kid.slug, 'holiday-plan'), window.eot2Fetch(kid.group, kid.slug, 'holiday-work')]).then(function (r) {
        var gaps = (r[0] && r[0].state) || {}, plan = r[1] && r[1].state, work = (r[2] && r[2].state) || { items: {} };
        if (!gaps.open && !plan) return;
        var assigned = (gaps.kids || {})[kid.slug];
        E.addCustom((assigned && assigned.custom) || []);
        work.items = work.items || {}; work.log = work.log || [];
        var html, link = 'term-3/holiday/index.html';
        if (!plan || !plan._submitted) {
          html = '<div class="hd-hol-top"><span class="hd-hol-ico">🗺️</span><div><p class="hd-eyebrow">December break</p><h2>Holiday Learning Map</h2><p>' + name + ' is still planning: which topics, how, and on which days. You’ll see the plan and a report for every activity here once it’s sent.</p></div></div>';
        } else {
          var tr = E.track(plan, work), p = E.progress(plan, work), seen = '', rs = E.results(plan, work), latest = E.highlights(plan, work)[0];
          try { seen = localStorage.getItem('hl-parent-seen-' + kid.slug) || ''; } catch (e) {}
          var last = work.log[work.log.length - 1], fresh = work.log.filter(function (e) { return e.at > seen; }).length;
          var lastDay = last ? last.at.slice(0, 10) : '', sameDay = work.log.filter(function (e) { return e.at.slice(0, 10) === lastDay; });
          var next = tr.days.filter(function (d) { return d.state === 'today' || d.state === 'planned'; })[0];
          var rows = sameDay.slice(-6).map(function (e) {
            var w = window.HL_way(e.way), t = E.topic(e.topic), res = E.resultFor(e.way, e.score, e.total);
            return '<li>' + (w ? w.icon + ' ' + escapeHtml(w.name) : '') + ' <span>' + (t ? escapeHtml(t.name) : '') + '</span><b>' + (res ? res.icon + ' ' + res.name + ' · ' + e.score + '/' + e.total : '✓ Done') + '</b></li>';
          }).join('');
          html = '<div class="hd-hol-top"><span class="hd-hol-ico">' + tr.overall.icon + '</span><div><p class="hd-eyebrow">December break · Holiday Learning Map' + (fresh && last && seen ? ' <em class="hd-new">' + fresh + ' new</em>' : fresh && !seen ? ' <em class="hd-new">New</em>' : '') + '</p><div class="hd-hol-two"><span><small>Pace</small>' + tr.overall.icon + ' ' + escapeHtml(tr.overall.name) + '</span><span class="is-' + rs.key + '"><small>Results</small>' + rs.icon + ' ' + escapeHtml(rs.name) + '</span></div>' +
            (latest ? '<p class="hd-hol-latest' + (latest.warn ? ' is-warn' : '') + '">' + latest.icon + ' ' + escapeHtml(latest.text) + '</p>' : '<p>' + escapeHtml(rs.key === 'none' ? tr.overall.line : rs.line) + '</p>') + '</div></div>' +
            '<div class="hd-hol-stats"><div><b>' + p.done + ' / ' + p.total + '</b><span>activities done</span></div><div><b>' + (lastDay ? E.fmtDate(lastDay) : '—') + '</b><span>last worked</span></div><div><b>' + (next ? (next.date ? E.fmtDate(next.date) : 'No date') : '—') + '</b><span>next Learning Day</span></div></div>' +
            (rows ? '<p class="hd-hol-sub">On ' + E.fmtDate(lastDay, true) + '</p><ul class="hd-hol-list">' + rows + '</ul>' : '');
        }
        box.innerHTML = html + '<a class="hd-hol-go" href="' + link + '">Open the map and every report →</a>';
        box.hidden = false;
      });
    }).catch(function () {});
  }

  function init() {
    // Signed in as a facilitator: their home is the staff one.
    if (window.RJ_SESSION && window.RJ_SESSION.role === 'staff') { location.replace('staff/'); return; }
    var roster = window.DASHBOARD_ROSTER || {};
    var kid = null;
    try { kid = (localStorage.getItem(KID_KEY) || '').toLowerCase(); } catch (e) {}
    if (kid && roster[kid] && window.RJ_SESSION && window.RJ_SESSION.role === 'parent') {
      renderParent(roster[kid], kid);
    } else if (kid && roster[kid]) {
      renderHome(roster[kid], kid);
    } else {
      showGate();
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
