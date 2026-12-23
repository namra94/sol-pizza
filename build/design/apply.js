/* Sol — applying for a job (an open role's page, /jobs/<slug>/). No dependencies; loaded
   with `defer` after site.js, whose solTrack it uses, and only on the page of a role
   that is open, in a build with the application form (APPLY_FORM in build/gen.py).
   build/gen.py (apply_dialog()) writes the window, a <dialog id="apply-window">, with
   every line it can say in the page's language; this opens it, checks what was typed,
   sends it to the Worker (worker/applications.js) and says plainly what happened.
   1. Opening and closing. Where the browser can open the window, every Apply button on
      the page leads to it: its address becomes #apply, so pressing one is no longer a
      click on an email (which is Meta's Lead in src/pixel.js: opening the window is not
      one). Where it can't, or if this file never loads, the buttons stay the emails
      they were built as. /jobs/<slug>/#apply opens the window by itself, so an ad or a
      card on /jobs/ can lead straight to it; a role that has closed never opens it.
      (#apply names no part of the page: a browser would move the focus to that part
      after the page loads, away from the window's title.) The Back button closes a
      window the page's own button opened, as it would a page; reached by its address,
      Back goes where it always does, to the page before (on Android the phone's back
      button closes any open window first: the browser's own rule). Closing keeps what
      was typed.
   2. Checking. Needed: the name, a phone number of 8 digits or more, when they can
      start, the answer, and the jobs they've done or a CV. What is missing is said in
      words under its own box, and the first such box takes the focus. A file that isn't
      a CV we take is said so and taken out of its box again, so it never holds the rest
      of the form back. The Worker checks everything again.
   3. Sending. The form goes first, as JSON; then the CV by itself (PUT), so a bad
      connection can lose the CV but never the application. Saved: the form gives way
      to the thank-you, and application_sent is sent, once. Saved without its CV: it
      says so, and where to email it. Not saved: it says so, and what was typed stays.
      On a Preview, which keeps nothing: it says nothing was sent, and no event goes.
   Nothing typed goes anywhere else: not into the address bar, an event or the console. */
(function () {
  'use strict';
  var win = document.getElementById('apply-window');
  // A browser that can't open the window keeps the Apply buttons as built: emails
  if (!win || !win.showModal || !window.fetch) return;
  var root = document.documentElement;
  var form = win.querySelector('form[data-apply-form]');
  var done = win.querySelector('.apply-done');
  var heading = win.querySelector('h2');
  var line = form.querySelector('.apply-line');
  var button = form.querySelector('[type="submit"]');
  var fileBox = form.querySelector('input[type="file"]');        // none without CV_UPLOAD
  var slug = document.body.getAttribute('data-slug');
  var role = document.body.getAttribute('data-role');             // its English title, as pixel.js names it
  var closes = Date.parse(win.getAttribute('data-closes') || '');  // not a number: open until filled
  var CV_BYTES = 5 * 1024 * 1024;       // CV_BYTES in worker/applications.js
  var id = '';                          // this application's id: the same one for every try, so it is saved once
  var sent = false;                     // the application is in: it never goes again

  /* 1. Opening and closing ------------------------------------------------ */
  // Once the role's time has passed, the page closes as it would on its next load
  // (site.css, .round-closed: the closed note shows, the Apply buttons go). A window
  // that is open at that moment stays open, and the Worker takes what it sends for an
  // hour more; shut, it doesn't open again: a closed role never opens it.
  function open() {
    if (closes && Date.now() > closes) root.classList.add('round-closed');
    return !root.classList.contains('round-closed');
  }

  // Did this page's own button put #apply in the address? Then it is an entry of its own
  // in the history, marked as such, with the page's own address before it: the mark
  // stays with the entry through a reload, Back and Forward.
  function mine() {
    try { return !!(history.state && history.state.apply); } catch (e) { return false; }
  }

  function show(push) {
    if (!open()) return;
    if (push && location.hash !== '#apply') {
      try { history.pushState({apply: 1}, '', '#apply'); } catch (e) { /* the address stays as it is */ }
    }
    if (!win.open) win.showModal();
    // The focus goes to the window's title, or to what it said last: a screen reader reads
    // it, and on a phone no keyboard covers the form before it has been seen
    (done.hidden ? heading : done.querySelector('[data-apply-result]:not([hidden])') || heading).focus();
  }
  function hide() { if (win.open) win.close(); }

  // The address follows the window: Back closes it, Forward opens it again
  function follow() {
    if (location.hash === '#apply') show(false);
    else hide();
  }
  window.addEventListener('popstate', follow);
  window.addEventListener('hashchange', follow);
  // Closed with its button or Esc: the address goes back to the page's own. Where the
  // page's button opened it, that is the entry before. Reached by its address (a card on
  // /jobs/, an ad) there is no such entry, so the address is put right where it stands;
  // that tells nobody, and EN · VI follow the address (langPart() in site.js, on
  // hashchange), so they are put right here: or the other language would open with the
  // window over it.
  win.addEventListener('close', function () {
    if (location.hash !== '#apply') return;
    if (mine()) { history.back(); return; }
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { return; }
    Array.prototype.forEach.call(document.querySelectorAll('[data-lang-link]'), function (link) {
      if (link.hash === '#apply') link.hash = '';
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll('a.apply-btn[data-apply]'), function (a) {
    a.setAttribute('data-form-open', '');       // the page's script (APPLY_SCRIPT in gen.py) now leaves it alone
    a.setAttribute('href', '#apply');
    a.setAttribute('aria-haspopup', 'dialog');  // a screen reader says it opens a window
  });
  var pressed = null;                   // where the mouse went down: a drag out of a box is not a click outside
  win.addEventListener('mousedown', function (e) { pressed = e.target; });
  // On the dimmed page around the window, not in it: a press on the window's own scrollbar
  // lands on the window too
  function outside(e) {
    var r = win.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  }
  document.addEventListener('click', function (e) {
    var at = e.target;
    if (!at.closest) return;
    if (at.closest('a[data-form-open]')) { e.preventDefault(); show(true); return; }
    if (at.closest('[data-apply-close]')) { hide(); return; }
    if (at === win && pressed === win && outside(e)) hide();
  });
  if (location.hash === '#apply') show(false);

  /* 2. Checking ------------------------------------------------------------ */
  // An email address as the Worker takes one (ADDRESS and address() in worker/guard.js)
  var ADDRESS = /^(?![^@]*@(?:[^@]*\.)?xn--)[a-z0-9_][a-z0-9._%+'-]{0,63}@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{0,22}[a-z0-9]$/;
  function address(value) {
    var typed = value.trim();
    if (typed.length > 254 || !/^[\x21-\x7e]+$/.test(typed)) return '';
    var s = typed.toLowerCase();
    return ADDRESS.test(s) && s.indexOf('..') < 0 && s.indexOf('.@') < 0 ? s : '';
  }

  function box(name) { return document.getElementById('apply-' + name); }
  function typed(name) { return box(name).value.trim(); }
  function words(key) { return form.querySelector('[data-apply-words] [data-say="' + key + '"]'); }
  // Under a box, in words, what is wrong with it; no key takes the line away
  function say(name, key) {
    var el = box(name), p = document.getElementById('apply-' + name + '-say');
    p.textContent = '';
    if (key) p.appendChild(words(key).cloneNode(true));
    p.hidden = !key;
    if (key) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
  }
  // Over the button: that it didn't go, or that the role has closed
  function tell(key) {
    line.textContent = '';
    if (key) line.appendChild(words(key).cloneNode(true));
  }

  function chosen() { return fileBox && fileBox.files && fileBox.files[0] || null; }
  // A PDF, a JPG or a PNG of 5 MB at the most, by what the browser says of it: the
  // Worker reads the file's first bytes
  function fits(file) {
    return file.size > 0 && file.size <= CV_BYTES &&
      (/^(application\/pdf|image\/jpeg|image\/png)$/.test(file.type) || (!file.type && /\.(pdf|jpe?g|png)$/i.test(file.name)));
  }

  // What is wrong, box by box, said under each; the first such box, or null
  function check() {
    var wrong = {};
    ['name', 'phone', 'start', 'answer'].forEach(function (name) { if (!typed(name)) wrong[name] = 'empty'; });
    if (!wrong.phone && typed('phone').replace(/\D/g, '').length < 8) wrong.phone = 'phone';
    if (typed('email') && !address(typed('email'))) wrong.email = 'email';
    var file = chosen();
    if (file && !fits(file)) wrong.cv = 'file';
    if (!typed('jobs') && !file) wrong.jobs = fileBox ? 'jobs' : 'empty';
    var first = null;
    ['name', 'phone', 'email', 'start', 'answer', 'jobs', 'cv'].forEach(function (name) {
      if (!box(name)) return;
      say(name, wrong[name] || '');
      if (wrong[name] && !first) first = box(name);
    });
    return first;
  }
  // Typing in a box, or choosing a file, takes its line away; the jobs' line goes with either
  function settle(e) {
    var name = (e.target.id || '').replace(/^apply-/, '');
    if (!e.target.id || !document.getElementById(e.target.id + '-say')) return;
    if (name === 'cv') {
      // (choosing a file tells the page twice, input and then change: once is enough, and
      // the second time would take away the line the first had just put there)
      if (e.type !== 'change') return;
      // A file that doesn't fit is said so and taken out of the box again. Left in, it
      // would hold the whole form back, jobs typed or not, and a phone has no way to
      // unchoose a file.
      var unfit = !!chosen() && !fits(chosen());
      if (unfit) fileBox.value = '';
      say('cv', unfit ? 'file' : '');
    } else say(name, '');
    if ((name === 'cv' || name === 'jobs') && (typed('jobs') || chosen())) say('jobs', '');
    tell('');
  }
  form.addEventListener('input', settle);
  form.addEventListener('change', settle);

  /* 3. Sending ------------------------------------------------------------- */
  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    var b = new Uint8Array(16);
    crypto.getRandomValues(b);
    b[6] = (b[6] & 15) | 64;
    b[8] = (b[8] & 63) | 128;
    var h = Array.prototype.map.call(b, function (x) { return (x + 256).toString(16).slice(1); }).join('');
    return h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20);
  }

  function going(on) {
    if (on) form.setAttribute('data-sending', ''); else form.removeAttribute('data-sending');
    button.setAttribute('aria-disabled', on ? 'true' : 'false');
    button.querySelector('[data-apply-go]').hidden = on;
    button.querySelector('[data-apply-going]').hidden = !on;
  }
  // The form gives way to what happened, which takes the focus, so nobody misses it
  function finish(key) {
    going(false);
    Array.prototype.forEach.call(done.querySelectorAll('[data-apply-result]'), function (p) {
      p.hidden = p.getAttribute('data-apply-result') !== key;
    });
    form.hidden = true;
    done.hidden = false;
    win.scrollTop = 0;
    done.querySelector('[data-apply-result="' + key + '"]').focus();
  }
  // A request to the Worker, given so many seconds: [status, answer], status 0 when no
  // answer came. Cloudflare can answer in the Worker's place with a page that isn't
  // JSON: that is an answer with nothing in it. The wait ends by itself when the time
  // is up, in a browser that can't stop a request too; whichever comes first counts.
  function ask(url, options, seconds) {
    return new Promise(function (resolve) {
      var over = false;
      var stop = window.AbortController ? new AbortController() : null;
      function finish(r) {
        if (over) return;
        over = true;
        clearTimeout(timer);
        resolve(r);
      }
      var timer = setTimeout(function () { if (stop) stop.abort(); finish([0, {}]); }, seconds * 1000);
      options.credentials = 'same-origin';
      if (stop) options.signal = stop.signal;
      window.fetch(url, options).then(function (res) {
        return res.json().then(function (out) { return [res.status, out && typeof out === 'object' ? out : {}]; },
                               function () { return [res.status, {}]; });
      }).then(finish, function () { finish([0, {}]); });
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (sent || form.hasAttribute('data-sending')) return;       // one at a time, however often the button is pressed
    tell('');
    var first = check();
    if (first) {
      // (Enter pressed in that very box: the focus leaves it and comes back, so a screen
      // reader reads the box again, now with what is wrong under it)
      if (document.activeElement === first) first.blur();
      first.focus();
      // (and what is wrong with it, under it: on a phone the keyboard comes up over the window's foot)
      document.getElementById(first.id + '-say').scrollIntoView({block: 'nearest'});
      return;
    }
    var file = chosen();
    if (!id) id = uuid();
    var data = {
      role: slug, lang: root.lang === 'vi' ? 'vi' : 'en', id: id, name: typed('name'), phone: typed('phone'),
      email: address(typed('email')), start: typed('start'), answer: typed('answer'), jobs: typed('jobs'), cv: !!file,
      keep: form.querySelector('[name="keep"]').checked, topic: form.querySelector('[name="topic"]').value
    };
    going(true);
    ask('/api/apply', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(data)}, 30).then(function (r) {
      var code = r[0], out = r[1];
      if (code === 200 && out.ok === true) {
        if (out.dry_run === true) { finish('preview'); return; }
        sent = true;
        if (window.solTrack) window.solTrack('application_sent', {content_name: role});
        if (!file) { finish('saved'); return; }
        // The Worker gives the CV's address only when it has somewhere to put the file
        if (typeof out.ref !== 'string' || !/^[0-9a-f]{32}$/.test(out.ref)) { finish('cv-failed'); return; }
        ask('/api/apply/' + out.ref + '/cv', {method: 'PUT', body: file}, 180).then(function (up) {
          finish(up[0] === 200 && up[1].ok === true ? 'saved' : 'cv-failed');
        });
        return;
      }
      going(false);
      // The Worker found a box wrong that this page let through: that box says so
      var keys = {name: 'empty', phone: 'phone', email: 'email', start: 'empty', answer: 'empty', jobs: fileBox ? 'jobs' : 'empty'};
      if (code === 400 && out.error === 'invalid' && Object.prototype.hasOwnProperty.call(keys, out.field) && box(out.field)) {
        say(out.field, keys[out.field]);
        box(out.field).focus();
        document.getElementById('apply-' + out.field + '-say').scrollIntoView({block: 'nearest'});
        return;
      }
      if (code === 409 && out.error === 'closed') { tell('closed'); return; }
      tell('failed');
    });
  });
})();
