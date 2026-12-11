/* Risers Journey sign-in page. First: I'm a Riser / a parent / a
   facilitator. Then tap your name (a parent taps their child's) and type
   your 6-digit PIN.
   A facilitator's very first time: make their PIN with the set-up code.
   A parent's first time, or a forgotten parent PIN: show they're the
   family with their child's PIN, then choose their own parent PIN. */
(function () {
  var app = document.getElementById('si-app');
  var params = new URLSearchParams(location.search);
  var state = null;

  // Whoever was here before is gone: forget their name on this device.
  try { localStorage.removeItem('imm-l3-kid'); localStorage.removeItem('rj-staff-name'); localStorage.removeItem('rj-parent'); } catch (e) {}

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function api(path, body) {
    var opts = { credentials: 'same-origin', headers: {} };
    if (body !== undefined) {
      opts.method = 'POST';
      opts.headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(body);
    }
    return fetch('/api/auth/' + path, opts).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) { d.status = r.status; return d; });
    }, function () { return { status: 0, error: 'No connection. Check the internet and try again.' }; });
  }

  // Where to go once signed in: the page they asked for, if it's on this site.
  function destination(role) {
    var next = params.get('next') || '';
    if (/^\/(?!\/)/.test(next) && next.indexOf('/signin') !== 0) {
      // A facilitator asking for the Risers' home goes to the staff home.
      if (role === 'staff' && /^\/(index\.html)?(\?|$)/.test(next)) return '/staff/';
      if (role === 'staff' || !/^\/staff(\/|$)/.test(next)) return next;
      // A parent only goes on to their own pages; the gate takes them home otherwise.
    }
    return role === 'staff' ? '/staff/' : '/';
  }

  function show(html, narrow) {
    app.className = 'si-card' + (narrow ? ' is-narrow' : '');
    app.innerHTML = html;
  }

  function load() {
    api('state').then(function (s) {
      state = s;
      if (s.status === 503 || s.configured === false) {
        show('<h1>Sign-in isn’t switched on yet</h1><p class="si-sub">Please try again later.</p>', true);
      } else if (!s.status || s.status >= 500) {
        show('<h1>Can’t reach Risers Journey</h1><p class="si-sub">' + esc(s.error || 'Check the internet and try again.') + '</p>' +
          '<button class="si-btn" type="button" id="si-retry">Try again</button>', true);
        document.getElementById('si-retry').onclick = load;
      } else if (s.user) {
        location.replace(destination(s.user.role));
      } else {
        chooseRole();
      }
    });
  }

  /* ---------- who's using it ---------- */

  var ROLES = [
    { id: 'kid', label: 'I’m a Riser', sub: 'See your quests, your week and your term.' },
    { id: 'parent', label: 'I’m a parent', sub: 'Your weekly check-in, and how your child is getting on.' },
    { id: 'staff', label: 'I’m a facilitator', sub: 'The staff workspace.' }
  ];

  function chooseRole() {
    document.onkeydown = null;
    var idle = params.get('idle') === '1';
    show(
      (idle ? '<p class="si-ok">You were signed out after ' + (state.idleMinutes || 15) + ' quiet minutes.</p>' : '') +
      '<h1>Welcome to Risers Journey</h1>' +
      '<p class="si-sub">Who’s signing in?</p>' +
      '<div class="si-roles">' + ROLES.map(function (r) {
        return '<button type="button" class="si-role" data-role="' + r.id + '"><strong>' + r.label + '</strong><span>' + r.sub + '</span></button>';
      }).join('') + '</div>', true);
    Array.prototype.forEach.call(app.querySelectorAll('.si-role'), function (b) {
      b.onclick = function () { params.delete('idle'); pickName(b.getAttribute('data-role')); };
    });
  }

  function pickName(role, okMessage) {
    document.onkeydown = null;
    var list = role === 'staff' ? state.staff : state.kids;
    // The pretend Riser (tester, "Aarav") is for staff trying things out:
    // parents never see them, and Risers only after pressing and holding
    // the "Who's using Risers Journey?" heading for 2 seconds (hidden option).
    var showTester = role === 'kid' && pickName.tester;
    if (!showTester) list = list.filter(function (p) { return p.id !== 'tester'; });
    show(
      (okMessage ? '<p class="si-ok">' + esc(okMessage) + '</p>' : '') +
      '<h1>' + (role === 'staff' ? 'Facilitators' : role === 'parent' ? 'Whose parent are you?' : 'Who’s using Risers Journey?') + '</h1>' +
      '<p class="si-sub">' + (role === 'parent' ? 'Tap your child’s name.' : 'Tap your name.') + '</p>' +
      '<div class="si-names">' + list.map(function (p) {
        return '<button type="button" class="si-name' + (role === 'staff' ? ' is-staff' : '') + '" data-id="' + esc(p.id) + '">' +
          '<span class="si-av">' + esc(p.name.charAt(0)) + '</span>' + esc(p.name) + '</button>';
      }).join('') + '</div>' +
      '<div class="si-links"><button class="si-link" type="button" id="si-switch">&larr; Back</button></div>');
    Array.prototype.forEach.call(app.querySelectorAll('.si-name'), function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-id');
        enterPin(role, list.filter(function (p) { return p.id === id; })[0]);
      };
    });
    document.getElementById('si-switch').onclick = chooseRole;
    if (role === 'kid' && !showTester) {
      var h = app.querySelector('h1'), hold = null;
      var stop = function () { clearTimeout(hold); };
      h.addEventListener('pointerdown', function () {
        stop();
        hold = setTimeout(function () { pickName.tester = true; pickName(role, okMessage); }, 2000);
      });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { h.addEventListener(ev, stop); });
      h.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      h.style.webkitUserSelect = h.style.userSelect = 'none';
      h.style.webkitTouchCallout = 'none';
    }
  }

  function enterPin(role, person) {
    var length = 6;
    var pin = '', busy = false;
    show(
      '<div class="si-who"><span class="si-av">' + esc(person.name.charAt(0)) + '</span><h1>Hi, ' + esc(person.name) + (role === 'parent' ? '’s family' : '') + '</h1></div>' +
      '<p class="si-sub" style="margin-bottom:4px">Type your ' + (role === 'parent' ? 'parent PIN' : length + '-digit PIN') + '.</p>' +
      '<div class="si-dots" aria-hidden="true">' + new Array(length + 1).join('<span class="si-dot"></span>') + '</div>' +
      '<input class="si-hidden-input" id="si-pin" type="password" inputmode="numeric" autocomplete="off" aria-label="PIN" maxlength="' + length + '">' +
      '<div class="si-pad">' +
        [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return '<button type="button" class="si-key" data-k="' + n + '">' + n + '</button>'; }).join('') +
        '<button type="button" class="si-key is-quiet" data-k="back" aria-label="Delete">Delete</button>' +
        '<button type="button" class="si-key" data-k="0">0</button>' +
        '<button type="button" class="si-key is-quiet" data-k="cancel">Not me</button>' +
      '</div>' +
      '<p class="si-err" id="si-err"></p>' +
      (role === 'parent' ? '<div class="si-links"><button class="si-link" type="button" id="si-first">First time, or forgot your PIN? Set it with your child’s PIN</button></div>' : ''), true);
    if (role === 'parent') document.getElementById('si-first').onclick = function () { parentSetup(person); };
    var dots = app.querySelectorAll('.si-dot'), err = document.getElementById('si-err'), input = document.getElementById('si-pin');
    function draw() {
      Array.prototype.forEach.call(dots, function (d, i) { d.classList.toggle('is-on', i < pin.length); });
    }
    function submit() {
      busy = true;
      Array.prototype.forEach.call(app.querySelectorAll('.si-key'), function (k) { k.disabled = true; });
      api('signin', { role: role, id: person.id, pin: pin }).then(function (r) {
        if (r.ok) {
          try {
            if (role === 'kid' || role === 'parent') { localStorage.setItem('imm-l3-kid', person.id); }
            else { localStorage.setItem('rj-staff-name', person.id); }
            if (role === 'parent') localStorage.setItem('rj-parent', '1');
          } catch (e) {}
          location.replace(destination(role));
          return;
        }
        if (r.nopin && role === 'staff') return firstPin(person);
        if (r.nopin && role === 'parent') return parentSetup(person);
        busy = false;
        pin = ''; draw();
        Array.prototype.forEach.call(app.querySelectorAll('.si-key'), function (k) { k.disabled = false; });
        err.textContent = r.error || 'That didn’t work. Try again.';
      });
    }
    function press(k) {
      if (busy) return;
      if (k === 'cancel') return pickName(role);
      err.textContent = '';
      if (k === 'back') pin = pin.slice(0, -1);
      else if (/^\d$/.test(k) && pin.length < length) pin += k;
      draw();
      if (pin.length === length) submit();
    }
    Array.prototype.forEach.call(app.querySelectorAll('.si-key'), function (b) {
      b.onclick = function () { press(b.getAttribute('data-k')); };
    });
    // A keyboard works too.
    document.onkeydown = function (e) {
      if (!document.getElementById('si-pin')) { document.onkeydown = null; return; }
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === 'Backspace') press('back');
      else if (e.key === 'Escape') press('cancel');
    };
    input.blur();
  }

  /* A facilitator's very first sign-in: make their own PIN, with the
     set-up code as proof. */
  function firstPin(person) {
    document.onkeydown = null;
    show(
      '<div class="si-who"><span class="si-av">' + esc(person.name.charAt(0)) + '</span><h1>Make your PIN, ' + esc(person.name) + '</h1></div>' +
      '<p class="si-sub">You don’t have a PIN yet. Type the set-up code, then choose a 6-digit PIN you’ll remember.</p>' +
      '<input id="si-scode" class="si-field" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="14" placeholder="Set-up code">' +
      '<input id="si-p1" class="si-field" style="margin-top:10px" type="password" inputmode="numeric" autocomplete="new-password" maxlength="6" placeholder="New PIN">' +
      '<input id="si-p2" class="si-field" style="margin-top:10px" type="password" inputmode="numeric" autocomplete="new-password" maxlength="6" placeholder="PIN again">' +
      '<button class="si-btn" type="button" id="si-fgo">Save my PIN and sign in</button>' +
      '<p class="si-err" id="si-err"></p>' +
      '<div class="si-links"><button class="si-link" type="button" id="si-back">Back</button></div>', true);
    var err = document.getElementById('si-err'), go = document.getElementById('si-fgo');
    document.getElementById('si-back').onclick = function () { pickName('staff'); };
    go.onclick = function () {
      var p1 = document.getElementById('si-p1').value, p2 = document.getElementById('si-p2').value;
      err.textContent = '';
      if (!/^\d{6}$/.test(p1)) { err.textContent = 'Your PIN is 6 digits.'; return; }
      if (p1 !== p2) { err.textContent = 'The two PINs don’t match.'; return; }
      if (/^(\d)\1+$/.test(p1) || '01234567890'.indexOf(p1) !== -1 || '09876543210'.indexOf(p1) !== -1) { err.textContent = 'Too easy to guess. Pick another.'; return; }
      go.disabled = true;
      api('first-pin', { id: person.id, setupCode: document.getElementById('si-scode').value, pin: p1 }).then(function (r) {
        go.disabled = false;
        if (r.ok) {
          try { localStorage.setItem('rj-staff-name', person.id); } catch (e) {}
          location.replace('/staff/sign-in/');
          return;
        }
        err.textContent = r.error || 'Not saved.';
      });
    };
  }

  /* A parent's PIN, first time or forgotten: their child's PIN shows
     they're the family; then they choose their own parent PIN (a new one
     replaces the old). */
  function parentSetup(person) {
    document.onkeydown = null;
    var name = esc(person.name);
    show(
      '<div class="si-who"><span class="si-av">' + esc(person.name.charAt(0)) + '</span><h1>Set your parent PIN</h1></div>' +
      '<p class="si-sub">First, type ' + name + '’s PIN (the one ' + name + ' signs in with), so we know you’re ' + name + '’s family. Then choose your own 6-digit parent PIN.</p>' +
      '<input id="si-cpin" class="si-field" type="password" inputmode="numeric" autocomplete="off" maxlength="6" placeholder="' + name + '’s PIN">' +
      '<input id="si-p1" class="si-field" style="margin-top:10px" type="password" inputmode="numeric" autocomplete="new-password" maxlength="6" placeholder="Your new parent PIN">' +
      '<input id="si-p2" class="si-field" style="margin-top:10px" type="password" inputmode="numeric" autocomplete="new-password" maxlength="6" placeholder="Parent PIN again">' +
      '<button class="si-btn" type="button" id="si-pgo">Save my PIN and sign in</button>' +
      '<p class="si-err" id="si-err"></p>' +
      '<p class="si-sub" style="margin-top:14px;font-size:.88rem">Use a different PIN from ' + name + '’s, and keep it to yourselves: it’s what lets you tick the parents’ part of the check-in.</p>' +
      '<div class="si-links"><button class="si-link" type="button" id="si-back">&larr; Back</button></div>', true);
    var err = document.getElementById('si-err'), go = document.getElementById('si-pgo');
    document.getElementById('si-back').onclick = function () { enterPin('parent', person); };
    go.onclick = function () {
      var c = document.getElementById('si-cpin').value, p1 = document.getElementById('si-p1').value, p2 = document.getElementById('si-p2').value;
      err.textContent = '';
      if (!/^\d{6}$/.test(c)) { err.textContent = person.name + '’s PIN is 6 digits.'; return; }
      if (!/^\d{6}$/.test(p1)) { err.textContent = 'Your parent PIN is 6 digits.'; return; }
      if (p1 !== p2) { err.textContent = 'The two parent PINs don’t match.'; return; }
      if (p1 === c) { err.textContent = 'Choose a different PIN from ' + person.name + '’s.'; return; }
      if (/^(\d)\1+$/.test(p1) || '01234567890'.indexOf(p1) !== -1 || '09876543210'.indexOf(p1) !== -1) { err.textContent = 'Too easy to guess. Pick another.'; return; }
      go.disabled = true;
      api('parent-setup', { id: person.id, childPin: c, pin: p1 }).then(function (r) {
        go.disabled = false;
        if (r.ok) {
          try { localStorage.setItem('imm-l3-kid', person.id); localStorage.setItem('rj-parent', '1'); } catch (e) {}
          location.replace('/');
          return;
        }
        err.textContent = r.error || 'Not saved.';
      });
    };
  }

  load();
})();
