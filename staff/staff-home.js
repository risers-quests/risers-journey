/* Risers Journey — Staff home. The one sign-in for the staff side (name
   only, from the fixed list of three), then the same calm launchpad as the
   kid Home: a greeting and one tile per category. Each category's
   details — the Risers' quest progress, Term 2 Conference status — live only
   on that category's own page. */
(function () {
  var STAFF_KEY = 'rj-staff-name';
  // Jeran's Admin console (a Google Apps Script web app that only the
  // LifeHub admin Google account can open; see admin-tool/SETUP.md). Paste
  // its /exec address here once it's deployed. No data lives on this site.
  var ADMIN_CONSOLE_URL = '';
  var app = document.getElementById('app');
  var STAFF_NAMES = window.EOT2_STAFF_RATERS.filter(function (r) { return r.id !== 'consolidated'; });

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    return e;
  }

  function showGate() {
    app.innerHTML = '';
    var gate = el('div', 'name-gate');
    var options = STAFF_NAMES.map(function (r) { return '<option value="' + r.id + '">' + r.label + '</option>'; }).join('');
    gate.innerHTML =
      '<h1>Risers Journey &mdash; Staff</h1>' +
      '<p>Who are you?</p>' +
      '<select id="staff-select">' + options + '</select>' +
      '<button type="button" class="btn btn-primary" id="staff-go-btn">Go &rarr;</button>';
    app.appendChild(gate);
    document.getElementById('staff-go-btn').addEventListener('click', function () {
      var id = document.getElementById('staff-select').value;
      try { localStorage.setItem(STAFF_KEY, id); } catch (e) {}
      // Reload so the app shell (navigation, profile) picks up the sign-in.
      location.reload();
    });
  }

  function renderHome(staffInfo) {
    var h = new Date().getHours();
    var hello = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
    app.innerHTML = '';
    app.appendChild(el('header', 'hd-welcome',
      '<p class="hd-eyebrow">' + new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) + '</p>' +
      '<h1>' + hello + ', ' + staffInfo.label + '</h1>' +
      '<p>Where would you like to go today?</p>'));
    // Blessy's and Jeran's reminder: their Risers' assessments from today
    // and the last two days, with a box to type each score
    // (today-assessments.js; it does nothing for anyone else).
    if (window.RJ_todayAssessments) window.RJ_todayAssessments(app, staffInfo.id);
    app.appendChild(el('div', 'hd-groups', window.LH_tileGroups([
      { title: 'This term', tiles: [
        { title: 'Term 3', desc: 'Quests, weekly check-ins and assessments.', href: 'term-3/index.html', icon: 'skills', tone: 'amber' }] },
      { title: 'Skill Check', tiles: [
        { title: 'Skill Check', desc: 'Maths, Language Arts and Writing, Grades 3 to 8: start a check or try the questions.', href: '../diagnostic/', icon: 'check', tone: 'green' },
        { title: 'Reports', desc: 'Every Riser’s Skill Check reports: what to work on, mistakes and strengths.', href: 'reports/index.html', icon: 'paper', tone: 'rose' }] },
      { title: 'Risers', tiles: [
        { title: 'Risers’ grades', desc: 'The grade each Riser works at in Maths, Language Arts and Writing.', href: 'risers/index.html', icon: 'sel', tone: 'violet' },
        { title: 'Risers’ links', desc: 'Each Riser’s own sign-in link.', href: 'links/index.html', icon: 'link', tone: 'slate' }] },
      { title: 'Past terms', tiles: [
        { title: 'Term 2', desc: 'The Term 2 conference and quests.', href: 'term-2/index.html', icon: 'term', tone: 'slate' },
        { title: 'Term 1', desc: 'The Term 1 conference.', href: 'term-1/index.html', icon: 'conf', tone: 'violet' }] },
      { title: 'Admin', tiles: staffInfo.id === 'jeran' ? [
        { title: 'Admin', desc: 'Fees, payments, reminders and emails waiting for a reply.', href: ADMIN_CONSOLE_URL, icon: 'paper', tone: 'slate', soon: !ADMIN_CONSOLE_URL }] : [] }
    ])));
  }

  function init() {
    var id = null;
    try { id = localStorage.getItem(STAFF_KEY); } catch (e) {}
    var info = id ? STAFF_NAMES.filter(function (r) { return r.id === id; })[0] : null;
    if (info) { renderHome(info); } else { showGate(); }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
