/* Report a problem — for Risers.

   A small 🐞 button (bottom corner) on pages that load this file, and
   window.RJ_reportBug() for the "Report a problem" menu item. A Riser taps
   what went wrong (chips), can add a few words and a screenshot, and it is
   saved to their own record <group>/<kid>/bug-reports, with the page,
   device and time filled in for them. Facilitators read every Riser's
   reports on Staff → Bugs (staff/bugs/), which keeps the status
   (new / looking / fixed) in term-3/staff/bug-status.

   Works on any page: it loads eot2-data.js / eot2-sync.js itself if the
   page hasn't. Staff (no Riser signed in) don't get the button. */
(function () {
  if (window.RJ_reportBug) return;
  var KINDS = [
    ['stuck', '😵', 'It’s stuck or frozen'],
    ['wrong', '❌', 'It marked me wrong, but I was right'],
    ['save', '💾', 'My work didn’t save'],
    ['button', '👆', 'A button doesn’t work'],
    ['photo', '📷', 'My photo won’t upload'],
    ['looks', '🎨', 'Something looks broken'],
    ['confusing', '🤔', 'I don’t understand what to do'],
    ['other', '💬', 'Something else']
  ];
  function load(src) {
    return new Promise(function (res) { var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = res; document.head.appendChild(s); });
  }
  function ready() {
    var p = Promise.resolve();
    if (!window.EOT2_signedInKid) p = p.then(function () { return load('/end-of-term-2/shared/eot2-data.js'); });
    if (!window.eot2Save) p = p.then(function () { return load('/end-of-term-2/shared/eot2-sync.js'); });
    return p;
  }
  function kid() { try { return window.EOT2_signedInKid && window.EOT2_signedInKid(); } catch (e) { return null; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var css = '.rjb-fab{position:fixed;right:16px;bottom:16px;z-index:70;width:46px;height:46px;border-radius:50%;border:1px solid #e3e9df;background:#fff;box-shadow:0 4px 16px rgba(30,42,51,.15);font-size:1.3rem;cursor:pointer}' +
    '.rjb-fab:hover{transform:scale(1.06)}@media(max-width:960px){.rjb-fab{bottom:calc(150px + env(safe-area-inset-bottom));right:12px;width:40px;height:40px;font-size:1.1rem;opacity:.85}}' +
    '.rjb{position:fixed;inset:0;z-index:200;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(30,42,51,.45);font-family:Inter,-apple-system,sans-serif}' +
    '.rjb-box{background:#fff;border-radius:20px;max-width:520px;width:100%;max-height:92vh;overflow:auto;padding:22px;box-shadow:0 20px 60px rgba(0,0,0,.25);color:#1e2a33}' +
    '.rjb-box h2{font-family:Poppins,Inter,sans-serif;font-weight:600;margin:0 0 4px;font-size:1.25rem}.rjb-box p{margin:0 0 12px;color:#56687a;font-size:.92rem}' +
    '.rjb-kinds{display:grid;grid-template-columns:1fr 1fr;gap:8px}.rjb-kind{border:1.5px solid #e3e9df;background:#fff;border-radius:12px;padding:10px;text-align:left;cursor:pointer;font-size:.86rem;display:flex;gap:8px;align-items:center;color:#1e2a33;font-family:inherit}' +
    '.rjb-kind.is-on{border-color:#1e2a33;background:#1e2a33;color:#fff}.rjb-kind span{font-size:1.2rem}' +
    '.rjb textarea{width:100%;box-sizing:border-box;border:1.5px solid #e3e9df;border-radius:12px;padding:10px;font:inherit;font-size:16px;margin-top:12px;min-height:70px}' +
    '.rjb-row{display:flex;gap:8px;justify-content:space-between;align-items:center;margin-top:14px;flex-wrap:wrap}' +
    '.rjb-shot{border:1.5px dashed #c4d5b3;background:#f7f9f5;border-radius:12px;padding:9px 12px;cursor:pointer;font:inherit;font-size:.86rem;color:#1e2a33}' +
    '.rjb-go{border:0;background:#3f7718;color:#fff;font-weight:700;border-radius:12px;padding:11px 22px;cursor:pointer;font:inherit;font-weight:700}.rjb-go:disabled{opacity:.5}' +
    '.rjb-x{border:0;background:none;color:#56687a;cursor:pointer;font:inherit;padding:8px}.rjb-msg{color:#b2475e;font-weight:600;font-size:.86rem;margin-top:8px}' +
    '.rjb-done{text-align:center;padding:16px 0}.rjb-done div{font-size:3rem}@media(max-width:480px){.rjb-kinds{grid-template-columns:1fr}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function shrink(file) {
    return new Promise(function (resolve, reject) {
      var r = new FileReader(); r.onerror = reject;
      r.onload = function () {
        var im = new Image(); im.onerror = reject;
        im.onload = function () {
          // Under the data store's 200,000 characters a record.
          var steps = [[1000, 0.6], [900, 0.5], [800, 0.45], [650, 0.4], [500, 0.4]];
          for (var i = 0; i < steps.length; i++) {
            var s = Math.min(1, steps[i][0] / Math.max(im.width, im.height)), c = document.createElement('canvas');
            c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
            c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
            var u = c.toDataURL('image/jpeg', steps[i][1]);
            if (u.length < 185000) return resolve(u);
          }
          reject(new Error('too big'));
        };
        im.src = r.result;
      };
      r.readAsDataURL(file);
    });
  }
  function device() {
    var ua = navigator.userAgent, os = /iPhone|iPad/.test(ua) ? 'iPhone/iPad' : /Android/.test(ua) ? 'Android' : /Mac/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows' : /CrOS/.test(ua) ? 'Chromebook' : 'Other';
    var br = /Edg\//.test(ua) ? 'Edge' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : /Firefox\//.test(ua) ? 'Firefox' : 'Other';
    return os + ' · ' + br + ' · ' + window.innerWidth + '×' + window.innerHeight;
  }

  window.RJ_reportBug = function () {
    ready().then(function () {
      var k = kid();
      var wrap = document.createElement('div'); wrap.className = 'rjb';
      wrap.setAttribute('role', 'dialog'); wrap.setAttribute('aria-modal', 'true'); wrap.setAttribute('aria-label', 'Report a problem');
      var box = document.createElement('div'); box.className = 'rjb-box'; wrap.appendChild(box);
      function close() { wrap.remove(); document.removeEventListener('keydown', key); }
      function key(e) { if (e.key === 'Escape') close(); }
      document.addEventListener('keydown', key);
      wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });
      if (!k) {
        box.innerHTML = '<h2>🐞 Report a problem</h2><p>Sign in as a Riser first, so we know who to tell when it’s fixed.</p><div class="rjb-row"><span></span><button class="rjb-go" type="button">OK</button></div>';
        box.querySelector('.rjb-go').onclick = close;
        document.body.appendChild(wrap); return;
      }
      var chosen = null, shot = null;
      box.innerHTML = '<h2>🐞 Report a problem</h2><p>Thank you for helping us fix it! What went wrong?</p><div class="rjb-kinds">' +
        KINDS.map(function (x) { return '<button type="button" class="rjb-kind" data-k="' + x[0] + '"><span>' + x[1] + '</span>' + esc(x[2]) + '</button>'; }).join('') + '</div>' +
        '<textarea placeholder="Tell us a bit more (optional): what were you doing?" maxlength="600"></textarea>' +
        '<div class="rjb-row"><button type="button" class="rjb-shot">📷 Add a screenshot (optional)</button><input type="file" accept="image/*" hidden></div>' +
        '<div class="rjb-msg" hidden></div><div class="rjb-row"><button type="button" class="rjb-x">Cancel</button><button type="button" class="rjb-go">Send to my facilitator</button></div>';
      Array.prototype.forEach.call(box.querySelectorAll('.rjb-kind'), function (b) {
        b.onclick = function () { Array.prototype.forEach.call(box.querySelectorAll('.rjb-kind'), function (x) { x.classList.remove('is-on'); }); b.classList.add('is-on'); chosen = b.dataset.k; };
      });
      var file = box.querySelector('input[type=file]'), shotBtn = box.querySelector('.rjb-shot'), msg = box.querySelector('.rjb-msg');
      shotBtn.onclick = function () { file.click(); };
      file.onchange = function () {
        var f = file.files && file.files[0]; if (!f) return;
        shotBtn.textContent = 'Getting it ready…';
        shrink(f).then(function (u) { shot = u; shotBtn.textContent = '✓ Screenshot added'; }, function () { shotBtn.textContent = '📷 That image didn’t work: try another'; });
      };
      box.querySelector('.rjb-x').onclick = close;
      var go = box.querySelector('.rjb-go');
      go.onclick = function () {
        if (!chosen) { msg.hidden = false; msg.textContent = 'Tap what went wrong first.'; return; }
        go.disabled = true; go.textContent = 'Sending…';
        var id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        var rep = { id: id, at: new Date().toISOString(), kind: chosen, words: box.querySelector('textarea').value.trim().slice(0, 600),
          page: location.pathname + location.search + location.hash, title: document.title.replace(/ — Risers Journey$/, ''), device: device(), hasShot: !!shot };
        var saveShot = shot ? window.eot2Save(k.group, k.slug, 'bug-shot-' + id, { img: shot, at: rep.at }) : Promise.resolve({ ok: true });
        saveShot.then(function () { return window.eot2Fetch(k.group, k.slug, 'bug-reports'); }).then(function (r) {
          var state = (r && r.state) || { reports: [] };
          state.reports = (state.reports || []).concat([rep]).slice(-50);
          return window.eot2Save(k.group, k.slug, 'bug-reports', state);
        }).then(function (r) {
          if (!r || !r.ok) { go.disabled = false; go.textContent = 'Try again'; msg.hidden = false; msg.textContent = 'It didn’t send. Check your internet and try again.'; return; }
          box.innerHTML = '<div class="rjb-done"><div>🙌</div><h2>Thank you, ' + esc(k.name) + '!</h2><p>Your facilitator has it now and will fix it as soon as they can.</p><button type="button" class="rjb-go">Close</button></div>';
          box.querySelector('.rjb-go').onclick = close;
        });
      };
      document.body.appendChild(wrap);
    });
  };

  function fab() {
    if (document.querySelector('.rjb-fab')) return;
    var staff = null; try { staff = localStorage.getItem('rj-staff-name'); } catch (e) {}
    var kidSaved = null; try { kidSaved = localStorage.getItem('imm-l3-kid'); } catch (e) {}
    if (!kidSaved || (staff && /[?&](view=staff|preview=1)/.test(location.search))) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'rjb-fab'; b.textContent = '🐞'; b.title = 'Report a problem'; b.setAttribute('aria-label', 'Report a problem');
    b.onclick = window.RJ_reportBug;
    document.body.appendChild(b);
  }
  if (document.body) fab(); else document.addEventListener('DOMContentLoaded', fab);
})();
