/* Sol — the guest pages' script (every page but the kitchen's). No dependencies;
   loaded with defer. The head script (build/gen.py, _head_script()) has already
   set <html> classes before first paint: consent-ask (no cookie choice yet),
   is-open (from opening day), ann-<id> (an announcement showing), js.
   1. The header: on a wide screen (1024px and up), Food / Wine / Bar under Menu,
      and the bar's small logo and Book button once the big logo has scrolled away;
      narrower, the nav sheet behind the menu button.
   2. EN · VI: links to the page in the other language, at the same part of it
      (/privacy/#cookies); the choice is remembered (localStorage sol-lang), and the
      home page opens in it next time.
   3. Cookies: the banner, the choice (localStorage sol-consent), and the tools it
      allows. Nothing optional loads before a choice: Google Analytics (gtag.js,
      consent mode in its basic form) only after a yes to Analytics, the Meta Pixel
      (and pixel.js, the careers events) only after a yes to Advertising.
   4. Events: what guests do (book, call, directions, menus, enquiries…), to GA4
      and, with the Advertising yes, to Meta. ?debug_analytics=1 logs every one to
      the console (and turns on GA4 DebugView); ?debug_analytics=0 stops it. And the
      enquiry forms, which post to the Worker and say plainly whether the enquiry
      went (4b).
   5. Announcements: closing one keeps it closed (localStorage sol-ann-<id>). And
      today's hours on the home page (5b).
   6. Slow fades for .reveal, never for anyone who asks for less motion.
   7. The map in the home page's Visit section: Google's frame, only once a guest
      presses "Show the map". */
(function () {
  'use strict';
  var root = document.documentElement;
  var store = null;
  try { store = window.localStorage; } catch (e) { /* blocked */ }
  function get(k) { try { return store.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { store.setItem(k, v); } catch (e) { /* private mode */ } }
  function drop(k) { try { store.removeItem(k); } catch (e) { /* private mode */ } }
  var wide = window.matchMedia('(min-width: 1024px)');

  /* 1. The header ------------------------------------------------------- */
  var bar = document.querySelector('[data-sitebar]');
  if (bar) {
    var trigger = bar.querySelector('[data-menu-link]');
    var timer = 0;
    var openTabs = function () { clearTimeout(timer); bar.classList.add('is-open'); };
    var closeTabs = function () { clearTimeout(timer); bar.classList.remove('is-open'); };
    var closeSoon = function () { clearTimeout(timer); timer = setTimeout(closeTabs, 250); };
    if (trigger) {
      trigger.addEventListener('mouseenter', function () { if (wide.matches) openTabs(); });
      trigger.addEventListener('focus', function () { if (wide.matches) openTabs(); });
      bar.addEventListener('mouseleave', closeSoon);
      // Pointing at or tabbing to anything else in the bar closes the tabs. (Keyboard
      // users reach Food / Wine / Bar through the Menu link: /menu/ always shows them.)
      bar.querySelectorAll('.sitebar-in a, .sitebar-in button').forEach(function (el) {
        if (el === trigger) return;
        el.addEventListener('mouseenter', closeSoon);
        el.addEventListener('focus', closeTabs);
      });
      bar.querySelectorAll('.subnav').forEach(function (el) {
        el.addEventListener('mouseenter', function () { clearTimeout(timer); });
      });
      bar.addEventListener('focusout', function (e) { if (!bar.contains(e.relatedTarget)) closeTabs(); });
      document.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape' || !bar.classList.contains('is-open')) return;
        if (bar.contains(document.activeElement) && document.activeElement !== trigger) trigger.focus();
        closeTabs();
      });
    }
    // The small logo and the Book button appear once the masthead has scrolled out of
    // sight (site.css: .is-stuck). A browser that can't tell shows them all the time.
    var mark = document.querySelector('.sitebar-mark');
    if (mark && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        bar.classList.toggle('is-stuck', !entries[entries.length - 1].isIntersecting);
      }).observe(mark);
    } else {
      bar.classList.add('is-stuck');
    }
  }

  var sheet = document.getElementById('navsheet');
  var burger = document.querySelector('[data-sheet-open]');
  if (sheet && burger) {
    var closeBtn = sheet.querySelector('[data-sheet-close]');
    var openSheet = function () {
      sheet.hidden = false;
      burger.setAttribute('aria-expanded', 'true');
      root.classList.add('sheet-open');
      (closeBtn || sheet).focus();
    };
    var closeSheet = function (returnFocus) {
      if (sheet.hidden) return;
      sheet.hidden = true;
      burger.setAttribute('aria-expanded', 'false');
      root.classList.remove('sheet-open');
      if (returnFocus !== false) burger.focus();
    };
    burger.addEventListener('click', openSheet);
    if (closeBtn) closeBtn.addEventListener('click', function () { closeSheet(); });
    // Listen on the document: a tap on empty space inside the sheet moves focus to <body>.
    document.addEventListener('keydown', function (e) {
      if (sheet.hidden) return;
      if (e.key === 'Escape') { closeSheet(); return; }
      if (e.key !== 'Tab') return;
      var items = sheet.querySelectorAll('a[href], button:not([disabled])');
      var first = items[0], last = items[items.length - 1];
      var inside = sheet.contains(document.activeElement) && document.activeElement !== sheet;
      if (!inside) { (e.shiftKey ? last : first).focus(); e.preventDefault(); }
      else if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault(); }
      else if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault(); }
    });
    // Following a link (including one to the page it's on) closes the sheet.
    sheet.querySelectorAll('a[href]').forEach(function (a) {
      a.addEventListener('click', function () { closeSheet(false); });
    });
    var onResize = function (mq) { if (mq.matches) closeSheet(false); };
    if (wide.addEventListener) wide.addEventListener('change', onResize);
    else if (wide.addListener) wide.addListener(onResize);
  }

  /* 2. EN · VI ---------------------------------------------------------- */
  function langChoice(e) {
    var a = e.target.closest && e.target.closest('[data-lang-link]');
    if (a) put('sol-lang', a.getAttribute('data-lang-link'));
  }
  document.addEventListener('click', langChoice);
  document.addEventListener('auxclick', langChoice);      // opened in a new tab

  // The links go to the part being read (the cookie notice, the groups form, Visit), for
  // as long as the address names it. (#en and #vi are languages, not parts: the head script.)
  function langPart() {
    var part = /^#(en|vi)$/.test(location.hash) ? '' : location.hash;
    document.querySelectorAll('[data-lang-link]').forEach(function (a) { if (a.hash !== part) a.hash = part; });
  }
  langPart();
  window.addEventListener('hashchange', langPart);

  /* 3. Cookies ---------------------------------------------------------- */
  var CONSENT_VERSION = Number('__CONSENT_VERSION__');   // build/gen.py CONSENT_VERSION fills it in
  var GA = '__GA_ID__', PIXEL = '__FB_PIXEL__';
  var debugParam = /[?&]debug_analytics=([01])(?:&|$)/.exec(location.search);
  if (debugParam) { if (debugParam[1] === '1') put('sol-debug', '1'); else drop('sol-debug'); }
  var debug = get('sol-debug') === '1';

  function readConsent() {
    try {
      var c = JSON.parse(get('sol-consent'));
      if (c && c.v === CONSENT_VERSION && Date.now() - Date.parse(c.t) < 31536e6) return c;
    } catch (e) { /* none, or unreadable */ }
    return null;
  }
  var consent = readConsent();
  var started = {};
  var pending = [];

  function addScript(src) {
    var s = document.createElement('script');
    s.async = true;
    s.src = src;
    document.head.appendChild(s);
  }

  // The tools' queues start straight away, so nothing a guest does is lost; their
  // scripts load once the page has finished loading, out of the way of the page.
  function startAnalytics() {
    if (started.ga) return;
    started.ga = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    var ads = consent.ads ? 'granted' : 'denied';
    window.gtag('consent', 'default', {analytics_storage: 'granted', ad_storage: ads, ad_user_data: ads,
                                       ad_personalization: ads});
    window.gtag('js', new Date());
    window.gtag('config', GA, debug ? {debug_mode: true} : {});
    whenLoaded(function () { addScript('https://www.googletagmanager.com/gtag/js?id=' + GA); });
  }

  function startPixel() {
    if (started.px) return;
    started.px = true;
    // Meta's base code, its script loaded once the page has
    var n = window.fbq = function () {
      if (n.callMethod) n.callMethod.apply(n, arguments); else n.queue.push(arguments);
    };
    if (!window._fbq) window._fbq = n;
    n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
    window.fbq('init', PIXEL);
    window.fbq('track', 'PageView');
    whenLoaded(function () {
      addScript('https://connect.facebook.net/en_US/fbevents.js');
      addScript('/pixel.js');             // the careers events (ViewContent, ExpandJD, Lead)
    });
  }

  function whenLoaded(fn) {
    if (document.readyState === 'complete') setTimeout(fn, 0);
    else window.addEventListener('load', function () { setTimeout(fn, 0); });
  }

  function startTools() {
    if (!consent) return;
    if (consent.analytics) startAnalytics();
    if (consent.ads) startPixel();
    var queued = pending;
    pending = [];
    queued.forEach(function (e) { send(e[0], e[1]); });
  }

  // Saying no: remove what the tool left in the browser (from a yes now taken back, an
  // older one that ran out, or the days before the banner).
  function forget(analytics, ads) {
    var names = document.cookie.split(';').map(function (c) { return c.split('=')[0].trim(); });
    var host = location.hostname.split('.');
    names.forEach(function (name) {
      var mine = (analytics && /^(_ga|_gid|_gat|_gcl_)/.test(name)) || (ads && /^(_fbp|_fbc)$/.test(name));
      if (!mine) return;
      for (var i = 0; i < host.length - 1; i++) {
        var domain = host.slice(i).join('.');
        document.cookie = name + '=; Max-Age=0; path=/; domain=' + domain;
        document.cookie = name + '=; Max-Age=0; path=/; domain=.' + domain;
      }
      document.cookie = name + '=; Max-Age=0; path=/';
    });
    if (ads) { drop('lastExternalReferrer'); drop('lastExternalReferrerTime'); }
  }

  var banner = document.getElementById('consent');
  var settings = document.getElementById('consent-settings');
  var opener = null;

  // While the banner is up, the page keeps room for it below the footer and scrolls
  // whatever has the focus clear of it (site.css, --consent-h).
  function roomForBanner() {
    if (banner) root.style.setProperty('--consent-h', banner.offsetHeight + 'px');
  }
  if (banner) {
    if ('ResizeObserver' in window) new ResizeObserver(roomForBanner).observe(banner);
    else window.addEventListener('resize', roomForBanner);
    roomForBanner();
  }

  function showSettings(show) {
    if (!banner || !settings) return;
    settings.hidden = !show;
    var toggle = banner.querySelector('[data-consent="settings"]');
    var saveBtn = banner.querySelector('[data-consent="save"]');
    if (toggle) toggle.setAttribute('aria-expanded', String(show));
    if (saveBtn) saveBtn.hidden = !show;
    if (show) {
      settings.querySelector('[name="analytics"]').checked = !!(consent && consent.analytics);
      settings.querySelector('[name="ads"]').checked = !!(consent && consent.ads);
    }
  }

  function choose(analytics, ads) {
    consent = {v: CONSENT_VERSION, t: new Date().toISOString(), analytics: !!analytics, ads: !!ads};
    put('sol-consent', JSON.stringify(consent));
    var hadFocus = banner && banner.contains(document.activeElement);
    root.classList.remove('consent-ask', 'consent-open');
    showSettings(false);
    if (debug) console.log('[sol] cookie choice', JSON.stringify(consent));
    forget(!consent.analytics, !consent.ads);
    // A tool already running on this page would only set its cookies again: reload without it
    if ((started.ga && !consent.analytics) || (started.px && !consent.ads)) {
      location.reload();
      return;
    }
    startTools();
    if (hadFocus) {
      if (opener && document.contains(opener)) opener.focus();
      else {
        var main = document.getElementById('main');
        if (main) { main.setAttribute('tabindex', '-1'); main.focus({preventScroll: true}); }
      }
    }
    opener = null;
  }

  if (banner) {
    banner.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-consent]');
      if (!b) return;
      var what = b.getAttribute('data-consent');
      if (what === 'all') choose(true, true);
      else if (what === 'none') choose(false, false);
      else if (what === 'settings') showSettings(settings.hidden);
      else if (what === 'save') {
        choose(settings.querySelector('[name="analytics"]').checked, settings.querySelector('[name="ads"]').checked);
      }
    });
  }
  // Cookie settings (the footer, the cookie notice): the banner again, its choices open
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-consent-open]');
    if (!b || !banner) return;
    opener = b;
    root.classList.add('consent-open');
    showSettings(true);
    var first = banner.querySelector('input, button');
    if (first) first.focus();
  });
  if (consent) startTools();

  /* 4. Events ----------------------------------------------------------- */
  // GA4 event name: the Meta event it maps to, with the Advertising yes only.
  var META = {
    book_click: ['trackCustom', 'BookClick'],
    booking_complete: ['track', 'Schedule'],
    call_click: ['track', 'Contact', {contact_method: 'call'}],
    zalo_click: ['track', 'Contact', {contact_method: 'zalo'}],
    whatsapp_click: ['track', 'Contact', {contact_method: 'whatsapp'}],
    messenger_click: ['track', 'Contact', {contact_method: 'messenger'}],
    instagram_click: ['track', 'Contact', {contact_method: 'instagram'}],
    email_click: ['track', 'Contact', {contact_method: 'email'}],
    directions_click: ['track', 'FindLocation'],
    menu_view: ['track', 'ViewContent', {content_type: 'menu'}],
    newsletter_signup: ['track', 'Lead', {content_category: 'Newsletter'}],
    enquiry_submit: ['track', 'Lead']             // once an enquiry has gone; content_category: the form's (Private dining, Opening week)
  };

  function send(name, params) {
    if (consent.analytics && window.gtag) window.gtag('event', name, params);
    var m = META[name];
    // A click on an applications inbox is pixel.js's Lead already
    if (consent.ads && window.fbq && m && !/^(jobs|careers)@sol\.pizza$/.test(params.address)) {
      var data = {};
      [m[2] || {}, params].forEach(function (o) { for (var k in o) data[k] = o[k]; });
      window.fbq(m[0], m[1], data);
    }
  }

  // Events wait on this page until there is a choice, and go nowhere without a yes.
  function track(name, params) {
    params = params || {};
    if (debug) {
      console.log('[sol] event', name, JSON.stringify(params),
                  !consent ? '(waiting for a cookie choice)' :
                  (consent.analytics ? 'GA4 ' : '') + (consent.ads ? 'Meta' : '') ||
                  '(not sent: no to both)');
    }
    if (!consent) { pending.push([name, params]); return; }
    send(name, params);
  }
  window.solTrack = track;

  function where(el) {
    if (el.closest('.actionbar')) return 'phone_bar';
    if (el.closest('.sitebar, .site-top, .navsheet')) return 'header';
    if (el.closest('.site-footer')) return 'footer';
    if (el.closest('.ann')) return 'announcement';
    return 'page';
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href], [data-track]');
    if (!a) return;
    var name = a.getAttribute('data-track');
    var href = a.getAttribute('href') || '';
    if (!name) {
      if (/^tel:/.test(href)) name = 'call_click';
      else if (/^mailto:/.test(href)) name = 'email_click';
      else if (/^https:\/\/zalo\.me\//.test(href)) name = 'zalo_click';
      else if (/^https:\/\/wa\.me\//.test(href)) name = 'whatsapp_click';
      else if (/^https:\/\/(www\.)?google\.[a-z.]+\/maps|^https:\/\/maps\.app\.goo\.gl\//.test(href)) name = 'directions_click';
      else if (/^(\/vi)?\/booking\/(#|$)/.test(href)) name = 'book_click';
    }
    if (!name) return;
    var params = {link_location: where(a)};
    if (name === 'email_click') params.address = href.replace(/^mailto:/, '').split('?')[0];
    if (a.getAttribute('data-booking')) params.booking_for = a.getAttribute('data-booking');   // an Eclipse edition
    track(name, params);
  }, true);

  var section = document.body.getAttribute('data-menu');
  if (section) track('menu_view', {menu_section: section});

  /* 4b. Enquiry forms --------------------------------------------------- */
  // A form that sends an enquiry to the team (gen.py, enquiry_form()). Pressing Send
  // checks the fields (the browser's own checks: what is needed, the email's shape, the
  // fewest guests, a date from today on), then posts them as JSON to the Worker
  // (POST /api/enquiry; worker/enquiry.js checks every one again and passes the enquiry
  // on to the team's chat, keeping nothing). While it goes, the button says so.
  //   Sent: the form gives way to the confirmation, which takes the focus, so everyone
  //   learns it went (a screen reader reads it), and enquiry_submit fires, once.
  //   A Preview has nowhere to send to: its confirmation says "Preview: nothing was
  //   sent" instead, with the message the team would get, and no event fires.
  //   Not sent: nothing typed is lost. If the Worker names a field, that field says so.
  //   Otherwise the form says plainly that the enquiry didn't go, with the hotline, Zalo
  //   and the address to write to (its link carries the message) and the message ready
  //   to copy.
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form.matches || !form.matches('form[data-enquiry]')) return;
    e.preventDefault();
    if (form.hasAttribute('data-sending')) return;      // one at a time, however often Send is pressed
    var data = {kind: form.getAttribute('data-enquiry'), lang: root.lang === 'vi' ? 'vi' : 'en'};
    var lines = [];                                     // the message as the guest would write it, to copy
    form.querySelectorAll('input[name], textarea[name]').forEach(function (el) {
      var value = (el.value || '').trim();
      data[el.name] = el.type === 'number' ? Number(value) : value;
      var label = form.querySelector('.field label[for="' + el.id + '"] .field-name');
      if (value && label) lines.push(label.textContent.trim() + ': ' + value);
    });
    var button = form.querySelector('[type="submit"]');
    var status = form.querySelector('.enquiry-status');
    var fail = form.querySelector('.enquiry-fail');
    var done = form.nextElementSibling;
    var timer = 0;

    function going(on) {
      if (on) form.setAttribute('data-sending', ''); else form.removeAttribute('data-sending');
      form.setAttribute('aria-busy', on ? 'true' : 'false');
      button.setAttribute('aria-disabled', on ? 'true' : 'false');
      button.querySelector('.enquiry-go').hidden = on;
      button.querySelector('.enquiry-going').hidden = !on;
      status.textContent = on ? button.querySelector('.enquiry-going').textContent : '';
    }
    // What happened, where nobody can miss it: on screen, and with the focus, so a screen
    // reader reads it and the keyboard carries on from there
    function show(box, line) {
      box.hidden = false;
      line.hidden = false;
      line.focus({preventScroll: true});
      box.scrollIntoView({block: 'nearest', behavior: calm ? 'auto' : 'smooth'});
    }
    function settle(code, out) {
      clearTimeout(timer);
      going(false);
      if (code === 200 && out.ok === true) {
        var preview = out.dry_run === true;
        if (!preview && !form.hasAttribute('data-sent')) {
          form.setAttribute('data-sent', '');
          track('enquiry_submit', {enquiry_type: data.kind, content_category: form.getAttribute('data-category')});
        }
        var would = done.querySelector('.enquiry-done-message');
        would.textContent = preview && typeof out.message === 'string' ? out.message : '';
        would.hidden = !would.textContent;
        done.querySelector('.enquiry-done-sent').hidden = true;
        done.querySelector('.enquiry-done-preview').hidden = true;
        form.hidden = true;
        show(done, done.querySelector(preview ? '.enquiry-done-preview' : '.enquiry-done-sent'));
        return;
      }
      // The Worker found a field wrong that the browser let through: that field says so
      var field = code === 400 && out.error === 'invalid' && /^[a-z]+$/.test(out.field || '') &&
        form.querySelector('.field [name="' + out.field + '"]');
      if (field) {
        var say = form.querySelector('[data-say="' + out.field + '"]') || form.querySelector('[data-say="check"]');
        field.setCustomValidity(say.textContent);
        field.addEventListener('input', function clear() {
          field.setCustomValidity('');
          field.removeEventListener('input', clear);
        });
        field.reportValidity();
        return;
      }
      var limit = code === 429;
      fail.querySelector('.enquiry-fail-any').hidden = true;
      fail.querySelector('.enquiry-fail-limit').hidden = true;
      var copy = fail.querySelector('textarea');
      copy.value = lines.join('\n');
      copy.rows = Math.min(10, lines.length + 1);
      var mail = fail.querySelector('[data-enquiry-mail]');
      if (mail) {
        mail.href = 'mailto:' + form.getAttribute('data-to') +
          '?subject=' + encodeURIComponent(form.getAttribute('data-subject') + data.name) +
          '&body=' + encodeURIComponent(lines.join('\r\n'));
      }
      show(fail, fail.querySelector(limit ? '.enquiry-fail-limit' : '.enquiry-fail-any'));
    }

    fail.hidden = true;
    going(true);
    if (!window.fetch) { settle(0, {}); return; }
    var stop = window.AbortController ? new AbortController() : null;
    timer = setTimeout(function () { if (stop) stop.abort(); }, 20000);
    window.fetch('/api/enquiry', {
      method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(data),
      credentials: 'same-origin', signal: stop ? stop.signal : undefined
    }).then(function (res) {
      return res.json().then(function (out) { return [res.status, out && typeof out === 'object' ? out : {}]; },
                             function () { return [res.status, {}]; });
    }).then(function (r) { settle(r[0], r[1]); }, function () { settle(0, {}); });
  });
  // A date to ask for runs from today, Hanoi's today, to two years on, as the Worker has it
  var hanoiNow = Date.now() + 7 * 36e5;
  document.querySelectorAll('form[data-enquiry] input[type="date"]').forEach(function (el) {
    el.min = new Date(hanoiNow).toISOString().slice(0, 10);
    el.max = new Date(hanoiNow + 730 * 864e5).toISOString().slice(0, 10);
  });

  /* 5. Announcements ---------------------------------------------------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-ann-close]');
    if (!b) return;
    var id = b.getAttribute('data-ann-close');
    put('sol-ann-' + id, '1');
    root.classList.remove('ann-' + id);
    // the focus was on the button just hidden: on to the next thing, the logo
    var next = document.querySelector(wide.matches ? '.masthead a' : '.mbar a');
    if (next) next.focus({preventScroll: true});
  });

  /* 5b. Today's hours (the home page, once open): open or closed today, Hanoi time */
  document.querySelectorAll('[data-today]').forEach(function (el) {
    var days = el.getAttribute('data-today').split(',').map(Number);
    var hanoi = new Date(Date.now() + 7 * 36e5);              // UTC+7, no daylight saving
    var open = days.indexOf((hanoi.getUTCDay() + 6) % 7) >= 0;  // 0 is Monday, as in gen.py
    el.querySelector('.today-week').hidden = true;
    el.querySelector(open ? '.today-open' : '.today-closed').hidden = false;
  });

  /* 6. Slow fades ------------------------------------------------------- */
  var fades = document.querySelectorAll('.reveal');
  if (fades.length && 'IntersectionObserver' in window &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); seen.unobserve(e.target); }
      });
    }, {rootMargin: '0px 0px -8% 0px'});
    fades.forEach(function (el) { seen.observe(el); });
  } else {
    fades.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* 7. The map ---------------------------------------------------------- */
  // The Visit section's panel (gen.py, visit_map()) holds the address and a button.
  // Nothing comes from Google until the button is pressed: then its frame fills the
  // panel, which keeps its size, so nothing on the page moves. The frame's title is the
  // panel's own words ("Map: Sol, No 7…"), in the page's language; the focus goes to the
  // frame, where the button that had it was.
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-map-show]');
    var panel = b && b.closest('[data-map]');
    if (!panel) return;
    var title = [];
    panel.querySelectorAll('[data-map-title]').forEach(function (el) { title.push(el.textContent.trim()); });
    var frame = document.createElement('iframe');
    frame.title = title.join(': ');
    frame.setAttribute('allowfullscreen', '');
    frame.setAttribute('referrerpolicy', 'no-referrer-when-downgrade');
    frame.src = panel.getAttribute('data-map');
    panel.textContent = '';
    panel.appendChild(frame);
    frame.focus();
  });
})();
