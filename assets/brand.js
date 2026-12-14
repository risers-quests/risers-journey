/* LifeHub app shell — the sidebar (desktop) / top bar + bottom tabs
   (phone), signed-in profile chip, and footer shared by every page. The
   page's own #app is moved into the shell's main column untouched, so
   page scripts don't need to know the shell exists.

   Paths are worked out from this script's own URL, so the same tag works
   at any folder depth. data-area="staff" on the script tag (or a staff
   rater/editAs link into a shared Term 2 Conference form, or ?view=staff)
   switches to the
   staff navigation. While nobody is signed in, the shell stays out of the
   way: no navigation, just the logo above the sign-in card. */
(function () {
  var script = document.currentScript;
  var assets = script.src.replace(/[^/]*$/, '');
  var root = assets.replace(/assets\/$/, '');
  var params = new URLSearchParams(location.search);
  var rater = params.get('rater');
  var isStaff = script.getAttribute('data-area') === 'staff' || params.get('view') === 'staff' ||
    !!params.get('editAs') || (!!rater && rater !== 'self');

  var KID_KEY = 'imm-l3-kid';
  var STAFF_KEY = 'rj-staff-name';

  // The private staff reference site (risers-term2-digital-quests-staff-data).
  // staff/staff-links.js reads this too, so it's set in this one place.
  window.LH_STAFF_SITE = 'https://risers-term2-digital-quests-staff-d.vercel.app/';

  var icon = document.createElement('link');
  icon.rel = 'icon';
  icon.href = assets + 'lifehub-mark.png';
  document.head.appendChild(icon);

  // Phones: the app look (assets/mobile.css; its rules start with `html`
  // so they win over page stylesheets loaded after this), full-screen from the home screen,
  // and room for the notch and the home bar.
  // Written in while the page is still loading, like the page's own
  // stylesheets, so nothing is drawn before it is in.
  if (document.readyState === 'loading') document.write('<link rel="stylesheet" href="' + assets + 'mobile.css">');
  // Installable as an app (Android's "Install"): the staff app opens on
  // the staff home, the Risers' on theirs.
  if (!document.querySelector('link[rel=manifest]')) {
    var mf = document.createElement('link');
    mf.rel = 'manifest';
    mf.href = root + (isStaff ? 'staff/' : '') + 'manifest.webmanifest';
    document.head.appendChild(mf);
  }
  var vp = document.querySelector('meta[name=viewport]');
  if (vp && !/viewport-fit/.test(vp.content)) vp.content += ', viewport-fit=cover';
  [['theme-color', '#f7f9f5'], ['mobile-web-app-capable', 'yes'], ['apple-mobile-web-app-capable', 'yes'],
    ['apple-mobile-web-app-status-bar-style', 'default'], ['apple-mobile-web-app-title', 'Risers Journey']].forEach(function (m) {
    if (document.querySelector('meta[name="' + m[0] + '"]')) return;
    var e = document.createElement('meta');
    e.name = m[0]; e.content = m[1];
    document.head.appendChild(e);
  });

  var ICONS = {
    bug: '<path d="M8 8a4 4 0 0 1 8 0"/><rect x="7" y="8" width="10" height="12" rx="5"/><path d="M12 12v8M3 13h4M17 13h4M4 7l3 2M20 7l-3 2M4 19l3-2M20 19l-3-2"/>',
    map: '<path d="M9 4 3 6.5v13.5l6-2.5 6 2.5 6-2.5V4l-6 2.5L9 4Z"/><path d="M9 4v13.5M15 6.5V20"/>',
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/>',
    quests: '<path d="M4 19.5V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2.5Z"/><path d="M8 7h7M8 11h5"/>',
    conf: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h8A2.5 2.5 0 0 1 17 5.5v5a2.5 2.5 0 0 1-2.5 2.5H9l-4 3v-3.2A2.5 2.5 0 0 1 4 10.5v-5Z"/><path d="M20 9.5v5a2.5 2.5 0 0 1-1 2V20l-3-2.5h-4.5"/>',
    term: '<rect x="3" y="4.5" width="18" height="16" rx="2.5"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/><path d="m9 15 2 2 4-4"/>',
    skills: '<path d="M12 3 3 8l9 5 9-5-9-5Z"/><path d="m3 13 9 5 9-5"/>',
    sel: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/>',
    paper: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h6M9 16h4"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    check: '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="m8 12.5 2.8 2.8L16.5 9"/>',
    link: '<path d="M10 13.5a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.2 1.2"/><path d="M14 10.5a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.2-1.2"/>',
    sound: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
    lock: '<rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
    logout: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 17l-5-5 5-5M5 12h11"/>',
  };
  function svg(name, cls) {
    return '<svg class="' + (cls || 'lh-ico') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[name] + '</svg>';
  }

  // Pages reuse the same icon set (Home's category tiles).
  window.LH_ICON = function (name, cls) { return svg(name, cls); };

  // Category tiles for the Home pages: [{ title, desc, href, icon, tone, soon }].
  window.LH_tiles = function (tiles) {
    return tiles.map(function (t) {
      var inner =
        '<span class="hd-tile-ico hd-tone-' + t.tone + '">' + svg(t.icon) + '</span>' +
        '<span class="hd-tile-text">' + (t.soon ? '<em class="hd-tile-soon">Coming soon</em>' : '') +
          '<strong>' + t.title + '</strong><span>' + t.desc + '</span></span>' +
        (t.soon ? '' : '<span class="hd-tile-go" aria-hidden="true">&rarr;</span>');
      return t.soon
        ? '<div class="hd-tile is-soon">' + inner + '</div>'
        : '<a class="hd-tile" href="' + t.href + '">' + inner + '</a>';
    }).join('');
  };

  // Home tiles in labelled groups: [{ title, tiles: [...] }]. Empty groups are left out.
  window.LH_tileGroups = function (groups) {
    return groups.filter(function (g) { return g.tiles.length; }).map(function (g) {
      return '<section class="hd-group"><h2 class="hd-group-title">' + g.title + '</h2><div class="hd-tiles">' + window.LH_tiles(g.tiles) + '</div></section>';
    }).join('');
  };

  // Risers trying Term 3 out before it starts: they can tick any check-in
  // week early. Staff clear their try-out data on Term 3 → Try-out data.
  window.LH_TRIAL = ['benjamin'];

  // Each term's pages, listed under it in the side panel (subs).
  var SUBS = isStaff ? {
    'Term 3': [
      ['Quest boards', 'staff/term-3/board.html'], ['Own Quest Ideas', 'staff/term-3/quests.html#own-ideas'],
      ['Weekly Check-ins', 'term-3/check-in/index.html?view=staff'], ['Schedules', 'term-3/schedule/index.html?view=staff'],
      ['Assessment Tracking', 'staff/term-3/tracking.html'], ['Observations', 'staff/term-3/observations.html'],
      ['Assessments', 'term-3/assessments/index.html?view=staff'],
      ['Passion Finder', 'term-3/passion/index.html?view=staff'],
      ['Beyond the Classroom', 'staff/term-3/opportunities.html'], ['Passions', 'staff/term-3/passions.html'],
      ['Try-out data', 'staff/term-3/try-out.html'], ['Holiday Plans', 'staff/holiday/index.html']],
    'Term 2': [['Term 2 Conference', 'end-of-term-2/staff/index.html'], ['Term 2 Quests', 'staff/quests/index.html']],
    'Term 1': [['Term 1 Conference', 'term-1-conference/index.html?view=staff']],
    'Skill Check': [['Start a Skill Check', 'diagnostic/index.html'], ['Grade 4 questions', 'diagnostic/index.html?preview=more-large-numbers&grade=4'],
      ['Grade 5 questions', 'diagnostic/index.html?preview=more-large-numbers'], ['Grade 8 questions', 'diagnostic/index.html?preview=g8-rational-numbers&grade=8']]
  } : {
    'Term 3': [['Term 3 Quest', 'term-3/quest/index.html'],
      ['Weekly Check-in', 'term-3/check-in/index.html'], ['My Schedule', 'term-3/schedule/index.html'], ['Assessments', 'term-3/assessments/index.html'],
      ['Holiday Learning Map', 'term-3/holiday/index.html']],
    'Term 2': [['Term 2 Conference', 'end-of-term-2/index.html'], ['Term 2 Quests', 'dashboard/index.html']],
    'Term 1': [['Term 1 Conference', 'term-1-conference/index.html']]
  };
  var staffName = (function () { try { return localStorage.getItem(STAFF_KEY) || ''; } catch (e) { return ''; } })();
  var kidKey = (function () { try { return localStorage.getItem(KID_KEY) || ''; } catch (e) { return ''; } })();

  // Tools added for one Riser only (match home.js OWN_TILES).
  var OWN_NAV = {
    karis: [{ label: 'Sound Desk', href: root + 'tools/sound-desk/index.html', icon: 'sound', short: 'Sound', match: /\/tools\/sound-desk\//, noTab: true }]
  };

  // Grouped: this term, Skill Check, Risers / my tools, past terms.
  // noTab: left out of the phone's bottom tab bar (it has little room).
  // A Riser's parents (assets/session.js): their own, shorter menu.
  var isParent = !isStaff && !!(window.RJ_SESSION && window.RJ_SESSION.role === 'parent');
  var NAV = isParent ? [
    { label: 'Home', href: root + 'index.html', icon: 'home', match: /\/(index\.html)?$/, exact: true },
    { section: 'Each week' },
    { label: 'Weekly Check-in', href: root + 'term-3/check-in/index.html', icon: 'check', short: 'Check-in', match: /\/term-3\/check-in\// },
    { section: 'Term 3' },
    { label: 'Quest board', href: root + 'term-3/quest/index.html', icon: 'skills', short: 'Quest', match: /\/term-3\/quest\// },
    { label: 'Schedule', href: root + 'term-3/schedule/index.html', icon: 'clock', short: 'Schedule', match: /\/term-3\/schedule\//, noTab: true },
    { label: 'Holiday Learning Map', href: root + 'term-3/holiday/index.html', icon: 'map', short: 'Holiday', match: /\/term-3\/holiday\// },
    { label: 'Skill Check reports', href: root + 'diagnostic/index.html?child=' + encodeURIComponent(kidKey), icon: 'paper', short: 'Reports', match: /\/diagnostic\// },
    { section: 'Conferences' },
    { label: 'Term 2', href: root + 'end-of-term-2/mom/index.html', icon: 'term', short: 'Term 2', match: /\/end-of-term-2\//, noTab: true },
    { label: 'Term 1', href: root + 'term-1-conference/index.html', icon: 'conf', short: 'Term 1', match: /\/term-1-conference\//, noTab: true }
  ] : isStaff ? [
    // Only the staff Home itself (not end-of-term-2/staff/ and the like).
    { label: 'Home', href: root + 'staff/index.html', icon: 'home', match: new RegExp('^' + new URL(root, location.href).pathname + 'staff/(index\\.html)?$') },
    { section: 'This term' },
    { label: 'Term 3', href: root + 'staff/term-3/index.html', icon: 'skills', short: 'Term 3', match: /\/term-3\/(?!grade10\/|next-year\/)|\/staff\/holiday\// },
    { section: 'Skill Check' },
    { label: 'Skill Check', href: root + 'diagnostic/index.html', icon: 'check', short: 'Skill Check', match: /\/diagnostic\// },
    { label: 'Reports', href: root + 'staff/reports/index.html', icon: 'paper', short: 'Reports', match: /\/staff\/reports\// },
    { section: 'Risers' },
    { label: 'Risers’ grades', href: root + 'staff/risers/index.html', icon: 'sel', short: 'Grades', match: /\/staff\/risers\// },
    { label: 'Parents’ forms', href: root + 'staff/parent-links/index.html', icon: 'link', short: 'Parents', match: /\/staff\/parent-links\/|\/term-3\/(grade10|next-year)\//, noTab: true },
    { label: 'Sign-in & PINs', href: root + 'staff/sign-in/index.html', icon: 'lock', short: 'Sign-in', match: /\/staff\/sign-in\//, noTab: true },
  ].concat(staffName === 'nishitha' ? [
    // Problems Risers report (assets/bug-report.js), for Nishitha.
    { label: 'Bugs', href: root + 'staff/bugs/index.html', icon: 'bug', short: 'Bugs', match: /\/staff\/bugs\//, noTab: true }
  ] : []).concat([
    { section: 'Past terms' },
    { label: 'Term 2', href: root + 'staff/term-2/index.html', icon: 'term', short: 'Term 2', match: /\/(staff\/term-2|end-of-term-2|staff\/quests)\// },
    { label: 'Term 1', href: root + 'staff/term-1/index.html', icon: 'conf', short: 'Term 1', match: /\/(staff\/term-1|term-1-conference)\// }
  ]) : [
    { label: 'Home', href: root + 'index.html', icon: 'home', match: /\/(index\.html)?$/, exact: true },
    { section: 'This term' },
    { label: 'Term 3', href: root + 'term-3/index.html', icon: 'skills', short: 'Term 3', match: /\/term-3\// },
    { section: 'Skill Check' },
    // Skill Check (take one) and My Reports (results) share a page; the address tells them apart.
    { label: 'Skill Check', href: root + 'diagnostic/index.html', icon: 'check', short: 'Skill Check', match: /\/diagnostic\//, notQuery: 'child=' },
    { label: 'My Reports', href: root + 'diagnostic/index.html?child=' + encodeURIComponent(kidKey), icon: 'paper', short: 'Reports', match: /\/diagnostic\//, query: 'child=' }
  ].concat(OWN_NAV[kidKey] ? [{ section: 'My tools' }].concat(OWN_NAV[kidKey]) : []).concat([
    { section: 'Past terms' },
    { label: 'Term 2', href: root + 'term-2/index.html', icon: 'term', short: 'Term 2', match: /\/(term-2|end-of-term-2|dashboard)\// },
    { label: 'Term 1', href: root + 'term-1/index.html', icon: 'conf', short: 'Term 1', match: /\/(term-1|term-1-conference)\// },
    { section: 'Help' },
    // Opens the report form (assets/bug-report.js), on any page.
    { label: 'Report a problem', href: '#report-a-problem', icon: 'bug', noTab: true }
  ]);


  function isActive(item) {
    if (!item.match) return false;
    if (item.query && location.search.indexOf(item.query) === -1) return false;
    if (item.notQuery && location.search.indexOf(item.notQuery) !== -1) return false;
    var path = location.pathname;
    if (item.exact) {
      // Home is the site root only, not every folder's index.html.
      var rootPath = new URL(root, location.href).pathname;
      return path === rootPath || path === rootPath + 'index.html';
    }
    return item.match.test(path);
  }

  function signedInName() {
    var v = null;
    try { v = localStorage.getItem(isStaff ? STAFF_KEY : KID_KEY); } catch (e) {}
    if (!v) return null;
    // The test Riser's id is "tester"; they're shown as Aarav everywhere.
    var n = v === 'tester' ? 'Aarav' : v.charAt(0).toUpperCase() + v.slice(1);
    if (!isStaff && window.RJ_SESSION && window.RJ_SESSION.role === 'parent') return n + '’s family';
    return n;
  }

  function navHtml(compact) {
    return NAV.map(function (item) {
      if (item.section) return compact ? '' : '<div class="lh-nav-section">' + item.section + '</div>';
      if (compact && (item.soon || item.noTab)) return '';
      var cls = 'lh-nav-item' + (isActive(item) ? ' is-active' : '') + (item.soon ? ' is-soon' : '');
      var inner = svg(item.icon) + '<span>' + (compact && item.short ? item.short : item.label) + '</span>' +
        (item.soon ? '<em>Soon</em>' : '');
      if (item.soon) return '<span class="' + cls + '">' + inner + '</span>';
      var subs = !compact && SUBS[item.label];
      var link = '<a class="' + cls + '" href="' + item.href + '"' +
        (isActive(item) ? ' aria-current="page"' : '') + '>' + inner + '</a>';
      if (!subs) return link;
      // A term with its pages: open when you're in that term; ▸ opens the others.
      var open = isActive(item);
      return '<div class="lh-nav-group' + (open ? ' is-open' : '') + '"><div class="lh-nav-row">' + link +
        '<button type="button" class="lh-nav-toggle" aria-label="Show ' + item.label + ' pages" aria-expanded="' + open + '">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></button></div>' +
        '<div class="lh-nav-subs">' + subs.map(function (x) {
          var on = isHere(root + x[1]);
          return '<a class="lh-nav-sub' + (on ? ' is-active' : '') + '" href="' + root + x[1] + '"' + (on ? ' aria-current="page"' : '') + '>' + x[0] + '</a>';
        }).join('') + '</div></div>';
    }).join('');
  }
  // The page a sub link goes to: same path, and its view if it names one.
  function isHere(href) {
    var u = new URL(href, location.href), here = location.pathname.replace(/\/index\.html$/, '/'), there = u.pathname.replace(/\/index\.html$/, '/');
    if (here !== there) return false;
    var want = u.searchParams, have = new URLSearchParams(location.search);
    var ok = true;
    want.forEach(function (v, k) { if (have.get(k) !== v) ok = false; });
    if (!u.searchParams.has('own') && have.has('own')) ok = false;
    return ok && (!u.hash || u.hash === location.hash);
  }

  // "Report a problem" (side panel, phone menu): the form in assets/bug-report.js.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href="#report-a-problem"]');
    if (!a) return;
    e.preventDefault();
    var sh = document.querySelector('.lh-sheet'); if (sh) sh.hidden = true;
    if (window.RJ_reportBug) return window.RJ_reportBug();
    var s = document.createElement('script'); s.src = root + 'assets/bug-report.js';
    s.onload = function () { if (window.RJ_reportBug) window.RJ_reportBug(); };
    document.head.appendChild(s);
  });

  function logout(e) {
    e.preventDefault();
    // Signed in through the server (assets/session.js): sign out there.
    if (window.RJ_SESSION) return window.RJ_SESSION.signOut();
    try { localStorage.removeItem(isStaff ? STAFF_KEY : KID_KEY); } catch (err) {}
    location.href = root + (isStaff ? 'staff/index.html' : 'index.html');
  }

  function build() {
    var app = document.getElementById('app');
    var name = signedInName();
    var homeHref = root + (isStaff ? 'staff/index.html' : 'index.html');
    var logo = '<a class="lh-logo" href="' + homeHref + '"><img src="' + assets + 'lifehub-logo.png" alt="LifeHub — A Homeschooling Cooperative"></a>';
    var footer =
      '<footer class="lh-footer"><span><strong>LifeHub</strong> &middot; A Homeschooling Cooperative</span>' +
      '<span>Connect<i>&bull;</i>Create<i>&bull;</i>Cultivate</span></footer>';

    document.body.classList.add('lh-has-shell', name ? 'lh-signed-in' : 'lh-signed-out');
    if (isStaff) document.body.classList.add('lh-staff');

    var shell = document.createElement('div');
    shell.className = 'lh-shell';

    if (name) {
      var initial = name.charAt(0);
      shell.innerHTML =
        '<aside class="lh-side">' +
          logo +
          '<div class="lh-side-title">Risers Journey<span>' + (isStaff ? 'Staff workspace' : isParent ? 'For parents' : 'Student portal') + '</span></div>' +
          '<nav class="lh-nav" aria-label="Main">' + navHtml(false) + '</nav>' +
          '<div class="lh-profile">' +
            '<span class="lh-avatar">' + initial + '</span>' +
            '<span class="lh-profile-name">' + name + '<small>' + (isStaff ? 'Facilitator' : isParent ? 'Parent' : 'Riser') + '</small></span>' +
            '<a href="#" class="lh-logout" title="Log out" aria-label="Log out">' + svg('logout') + '</a>' +
          '</div>' +
        '</aside>' +
        '<div class="lh-main">' +
          '<header class="lh-topbar">' +
            '<span class="lh-nb-left"><a class="lh-back" href="#" hidden>' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m14.5 5-7 7 7 7"/></svg><span></span></a>' +
              '<a class="lh-nb-mark" href="' + homeHref + '"><img src="' + assets + 'lifehub-mark.png" alt=""><span>Risers Journey</span></a></span>' +
            '<span class="lh-nb-title" aria-hidden="true"></span>' +
            '<button type="button" class="lh-me" aria-label="Your account"><span class="lh-avatar">' + initial + '</span></button>' +
          '</header>' +
        '</div>' +
        '<nav class="lh-tabbar" aria-label="Main">' + navHtml(true) + '</nav>';
    } else {
      shell.innerHTML = '<div class="lh-main"><header class="lh-gatebar">' + logo + '</header></div>';
    }

    document.body.insertBefore(shell, document.body.firstChild);
    var main = shell.querySelector('.lh-main');
    if (app) main.appendChild(app);
    main.insertAdjacentHTML('beforeend', footer);

    Array.prototype.forEach.call(shell.querySelectorAll('.lh-logout'), function (a) { a.addEventListener('click', logout); });
    if (name) phone(shell, name, app);
    Array.prototype.forEach.call(shell.querySelectorAll('.lh-nav-toggle'), function (b) {
      b.addEventListener('click', function () {
        var g = b.closest('.lh-nav-group'), open = g.classList.toggle('is-open');
        b.setAttribute('aria-expanded', open);
      });
    });
    // Pages' own in-page "Log out" links re-render a sign-in card without
    // a reload; send them through the same full logout so the shell resets.
    document.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('#logout-link');
      if (t) { e.stopImmediatePropagation(); logout(e); }
    }, true);
  }

  /* Phones: the navigation bar takes the page's own "← Back" link as its
     back button, shows the page's big title once it scrolls away, and the
     avatar opens an account sheet. Pages draw themselves after loading,
     so this watches #app for them. */
  function phone(shell, name, app) {
    var bar = shell.querySelector('.lh-topbar'), back = bar.querySelector('.lh-back'), title = bar.querySelector('.lh-nb-title');
    var seen = null, io = null;
    function sync() {
      var crumb = app && app.querySelector('.dash-crumb a, .eot2-crumb a');
      if (crumb) {
        back.href = crumb.getAttribute('href');
        back.lastChild.textContent = crumb.textContent.replace(/^\s*[←‹<]\s*/, '');
        back.hidden = false;
      } else back.hidden = true;
      bar.classList.toggle('has-back', !!crumb);
      document.body.classList.toggle('lh-has-back', !!crumb);
      var h1 = app && app.querySelector('h1');
      title.textContent = h1 ? h1.textContent : '';
      if (h1 !== seen) {
        seen = h1;
        if (io) io.disconnect();
        if (h1 && 'IntersectionObserver' in window) {
          io = new IntersectionObserver(function (es) { bar.classList.toggle('is-scrolled', !es[0].isIntersecting); }, { rootMargin: '-56px 0px 0px 0px' });
          io.observe(h1);
        }
      }
      if (!h1) bar.classList.toggle('is-scrolled', window.scrollY > 4);
    }
    if (app) new MutationObserver(sync).observe(app, { childList: true, subtree: true });
    window.addEventListener('scroll', function () { if (!seen) bar.classList.toggle('is-scrolled', window.scrollY > 4); }, { passive: true });
    sync();

    var sheet = document.createElement('div');
    sheet.className = 'lh-sheet';
    sheet.hidden = true;
    sheet.innerHTML = '<div class="lh-sheet-bg"></div><div class="lh-sheet-panel" role="dialog" aria-label="Your account">' +
      '<div class="lh-sheet-grab"></div>' +
      '<div class="lh-sheet-who"><span class="lh-avatar">' + name.charAt(0) + '</span><span><b>' + name + '</b><small>' + (isStaff ? 'Facilitator' : isParent ? 'Parent' : 'Riser') + ' · LifeHub</small></span></div>' +
      '<div class="lh-sheet-list"><a class="lh-sheet-row" href="' + root + (isStaff ? 'staff/index.html' : 'index.html') + '">' + svg('home') + 'Home</a>' +
      (isStaff || isParent ? '' : '<a class="lh-sheet-row" href="#report-a-problem">' + svg('bug') + 'Report a problem</a>') +
      (isStaff && staffName === 'nishitha' ? '<a class="lh-sheet-row" href="' + root + 'staff/bugs/index.html">' + svg('bug') + 'Bugs</a>' : '') +
      '<a class="lh-sheet-row is-danger lh-sheet-out" href="#">' + svg('logout') + 'Log out</a></div>' +
      '<button type="button" class="lh-sheet-row lh-sheet-close">Close</button></div>';
    document.body.appendChild(sheet);
    function close() { sheet.hidden = true; }
    bar.querySelector('.lh-me').addEventListener('click', function () { sheet.hidden = false; });
    sheet.querySelector('.lh-sheet-bg').addEventListener('click', close);
    sheet.querySelector('.lh-sheet-close').addEventListener('click', close);
    sheet.querySelector('.lh-sheet-out').addEventListener('click', logout);
  }

  if (document.body && document.getElementById('app')) build();
  else document.addEventListener('DOMContentLoaded', build);
})();
