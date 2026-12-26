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
      (and pixel.js, the careers events) only after a yes to Advertising. A choice is
      kept to on every page and for as long as a page stays open: taken back on a
      later page or in another tab, it stops the tools here as well.
   4. Events: what guests do (book, call, message, directions, menus, a sign-up or an
      application once it is saved…), to GA4 and, with the Advertising yes, to Meta.
      ?debug_analytics=1 logs every one to the console (and turns on GA4 DebugView);
      ?debug_analytics=0 stops it. window.solTrack sends one for another script of
      the site (apply.js, the window for applying).
   5. Announcements: closing one keeps it closed (localStorage sol-ann-<id>). And
      today's hours on the home page (5b).
   6. Slow fades for .reveal, never for anyone who asks for less motion.
   7. The map in the Reservations page's Visit section: Google's frame, only once a
      guest presses "Show the map".
   8. The newsletter's form, in every footer and on the home page: it posts the email
      address to the Worker and says plainly whether it was saved. */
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

  // The links go to the part being read (the cookie notice, groups, Visit), for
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
  var kept = !!consent;                 // is the choice in the browser's storage? Some private modes keep nothing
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
    // Before anything else: Meta's script reads no form. Left to itself it listens for a
    // press on any button and reads the boxes of that button's form (the newsletter's
    // address; a name, a phone number and an address in the application form). With
    // "Automatic advanced matching" on in Events Manager (it was, on 24 Dec 2026, for the
    // pixel the site named then), two things leave: those details, hashed, with an event
    // of its own and with ours; and a question to Meta about the email address alone (its
    // "lookup"). With it off (the pixel the site names now), the question still leaves,
    // and so does Meta's own event at the press, with the names of the form's boxes.
    // The site promises that nothing typed goes to analytics, so this must not rest on a
    // switch in someone's account. Seen in a browser, with made-up details and everything
    // but the fetching of Meta's two scripts stopped before it left: with no automatic
    // set-up the details no longer go with the events, and the question still does; with
    // the pixel also taken out, by name, of the matching and of the lookup, nothing is
    // read from a form at all. (The settings Meta sends afterwards leave alone what a
    // page has opted out of.)
    window.fbq('set', 'autoConfig', false, PIXEL);
    window.fbq('optOut', PIXEL, 'AutomaticMatching');
    window.fbq('optOut', PIXEL, 'PrivacyPreservingDataLookup');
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
  // older one that ran out, or the days before the banner). Meta's script keeps more than
  // its two cookies. A third, _fbleid, holds a Lead's own id where Meta's settings for the
  // pixel say so (they didn't on 24 Dec 2026). And in the browser's storage: where the
  // visit came from and when, and, for a visit that came from one of our ads, a copy of
  // the ad's click id (multiFbc), a mark that the ad's link carried a second id
  // (aemSource), and, in the browsers inside Meta's own apps, the id once more as the app
  // hands it over (fbcEbpOrigin). Left behind, a copy would go to Meta beside the next
  // ad's own, if that browser came in from another of our ads and said yes again.
  function forget(analytics, ads) {
    var names = document.cookie.split(';').map(function (c) { return c.split('=')[0].trim(); });
    var host = location.hostname.split('.');
    names.forEach(function (name) {
      var mine = (analytics && /^(_ga|_gid|_gat|_gcl_)/.test(name)) || (ads && /^(_fbp|_fbc|_fbleid)$/.test(name));
      if (!mine) return;
      for (var i = 0; i < host.length - 1; i++) {
        var domain = host.slice(i).join('.');
        document.cookie = name + '=; Max-Age=0; path=/; domain=' + domain;
        document.cookie = name + '=; Max-Age=0; path=/; domain=.' + domain;
      }
      document.cookie = name + '=; Max-Age=0; path=/';
    });
    if (ads) ['lastExternalReferrer', 'lastExternalReferrerTime', 'multiFbc', 'aemSource', 'fbcEbpOrigin'].forEach(drop);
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
    kept = !!readConsent();
    var hadFocus = banner && banner.contains(document.activeElement);
    root.classList.remove('consent-ask', 'consent-open');
    showSettings(false);
    if (debug) console.log('[sol] cookie choice', JSON.stringify(consent));
    forget(!consent.analytics, !consent.ads);
    // A tool already running on this page would only set its cookies again: reload without it
    if ((started.ga && !consent.analytics) || (started.px && !consent.ads)) {
      leave(consent);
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
  // A choice is kept to on every page, not only at the moment it is made: whatever a tool
  // has left since a no goes when the next page opens. (Google's script writes its cookie
  // once more as the page it is refused on goes, and a page that came back from the
  // browser's memory, below, could put Meta's back before it was stopped.)
  if (consent) {
    forget(!consent.analytics, !consent.ads);
    startTools();
  }

  // And it is kept to for as long as a page stays open. The choice can change where this
  // page can't see it: on a later page, from which Back brings this one out of the
  // browser's memory just as it was left, its tools still running; or in another tab. So
  // the page reads the choice again when it comes back from memory (pageshow), when
  // another tab stores one (storage), and when its own tab is looked at again (a tab that
  // slept heard nothing).
  //   A tool the choice no longer allows can't be taken out of the page it runs on: the
  //   page loads again without it (leave()), as it does when the no is said on the page
  //   itself (choose()). Our listener is ahead of the tools' own, which come with their
  //   scripts once the page has loaded, and keeps the page's return from them: Meta's
  //   script sends a page view of its own for a page that comes back from memory.
  //   A choice that stops nothing (one made elsewhere while the banner was still up here,
  //   a yes added) the page takes up as it stands. It isn't loaded again for that: someone
  //   may be half way through the application form. Nor is a page on which nothing runs
  //   when the stored choice has gone (cleared in the browser, run out, or asked afresh
  //   by a newer build): there is nothing to stop there, and the next page asks.
  //
  // On its way out the page is made quiet. The old page lives on until the new one
  // arrives, and for good if that loading is cut short (Stop, a phone or an email link
  // pressed meanwhile, another page opened first). So each tool the choice no longer
  // allows is told by its own switch to hold back: "consent revoke" for Meta's script,
  // and ga-disable for Google's, which can still send what it was already holding.
  // Where Meta's script hasn't arrived yet, what was waiting for it is dropped, and the
  // no is the first thing it hears. And every later sign of life asks for the page again.
  var asked = 0;                        // when this page last asked to be loaded again (0: it hasn't; 1: it has, and was put away since)
  function leave(now) {
    // (the page's own note is now the choice that stands: nothing more of ours goes to a
    //  tool it no longer allows, and Cookie settings on a page that stays shows what is
    //  stored, not a no to everything that Save would then store)
    consent = now || {analytics: false, ads: false};
    if (started.px && window.fbq && !(now && now.ads)) {
      if (window.fbq.queue) window.fbq.queue.length = 0;
      window.fbq('consent', 'revoke');
    }
    if (started.ga && !(now && now.analytics)) window['ga-disable-' + GA] = true;
    // (a page that comes back from memory is told two or three times in the same instant:
    //  one asking is enough for those. A later sign of life asks again. Below zero: the
    //  clock was set back meanwhile)
    var since = Date.now() - asked;
    if (since > 1000 || since < 0) {
      asked = Date.now();
      location.reload();
    }
  }
  // By what runs here, not by this page's own note of the choice: a page whose loading again
  // was cut short has noted the no, and still runs the tool.
  function keepTo(e) {
    var now = readConsent();
    if (!asked) {
      if (!now && !kept) return;        // nothing is kept in this browser: the choice lives on this page alone
      if (!(started.ga && !(now && now.analytics)) && !(started.px && !(now && now.ads))) {
        if (!now) return;               // the stored choice has gone, and nothing runs here
        if (consent && now.analytics === consent.analytics && now.ads === consent.ads) return;
        consent = now;
        kept = true;
        root.classList.remove('consent-ask', 'consent-open');
        showSettings(false);
        startTools();
        return;
      }
    }
    // (a page that comes back from memory is told that it can be seen again and that it is
    //  shown: whichever comes first decides, and the tools hear of neither)
    if (e) e.stopImmediatePropagation();
    leave(now);
  }
  // (put away before it has loaded again, the page asks at its next sign of life, however
  //  soon that comes: the second above is for the tellings of one return)
  window.addEventListener('pagehide', function () { if (asked) asked = 1; });
  window.addEventListener('pageshow', function (e) { if (e.persisted) keepTo(e); }, true);
  window.addEventListener('storage', function (e) { if (e.key === 'sol-consent' || e.key === null) keepTo(); });
  document.addEventListener('visibilitychange', function (e) { if (document.visibilityState === 'visible') keepTo(e); }, true);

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
    // An application saved by the form (apply.js), with the role as content_name: the
    // same Lead as pixel.js sends for a click on an applications address
    application_sent: ['track', 'Lead', {content_category: 'Job application'}]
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
      // (to the page or its booking box; not to its other parts, such as #visit, nor EN · VI on it)
      else if (/^(\/vi)?\/booking\/(#book)?$/.test(href) && !a.hasAttribute('data-lang-link')) name = 'book_click';
    }
    if (!name) return;
    var params = {link_location: where(a)};
    if (name === 'email_click') params.address = href.replace(/^mailto:/, '').split('?')[0];
    if (a.getAttribute('data-booking')) params.booking_for = a.getAttribute('data-booking');   // an Eclipse edition
    track(name, params);
  }, true);

  var section = document.body.getAttribute('data-menu');
  if (section) track('menu_view', {menu_section: section});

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

  /* 8. The newsletter --------------------------------------------------- */
  // "News from Sol" (gen.py, newsletter()): one email address, posted as JSON to the
  // Worker (POST /api/newsletter; worker/newsletter.js checks it again and keeps it, with
  // the page's language and the page). While it goes the button says so, and pressing
  // it again sends nothing more.
  //   Saved: the form gives way to "You're on the list", which takes the focus, so nobody
  //   misses it (a screen reader reads it), and newsletter_signup fires, once.
  //   A Preview keeps nothing: it says that instead, and no event fires.
  //   Not an address, not saved, or too many from this connection: the line under the box
  //   says which, in words, and what was typed stays. The address is checked here as the
  //   Worker checks it (ADDRESS and address() in worker/guard.js: plain letters only, as a
  //   Vietnamese keyboard can turn nguyeen@ into an address no server delivers to; and
  //   no xn-- in the domain, which is what the box hands over for an accent typed after
  //   the @). The line that says so is brought into view: under the button on a phone, it
  //   can sit behind the cookie banner, the phone bar or the keyboard.
  // Nothing typed goes anywhere else: not into the address bar, an event or the console.
  var ADDRESS = /^(?![^@]*@(?:[^@]*\.)?xn--)[a-z0-9_][a-z0-9._%+'-]{0,63}@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{0,22}[a-z0-9]$/;
  function address(value) {
    var typed = value.trim();
    if (typed.length > 254 || !/^[\x21-\x7e]+$/.test(typed)) return '';
    var s = typed.toLowerCase();
    return ADDRESS.test(s) && s.indexOf('..') < 0 && s.indexOf('.@') < 0 ? s : '';
  }
  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form.matches || !form.matches('form[data-newsletter]')) return;
    e.preventDefault();
    if (form.hasAttribute('data-sending')) return;       // one at a time, however often the button is pressed
    var box = form.querySelector('input[type="email"]');
    var button = form.querySelector('[type="submit"]');
    var line = form.querySelector('.news-line');
    var timer = 0, settled = false;

    // The line under the box: a copy of one of the form's own (data-say), or nothing
    function say(key) {
      var words = key && form.querySelector('[data-news-words] [data-say="' + key + '"]');
      line.textContent = '';
      if (words) line.appendChild(words.cloneNode(true));
      if (key === 'invalid') box.setAttribute('aria-invalid', 'true'); else box.removeAttribute('aria-invalid');
    }
    function going(on) {
      if (on) form.setAttribute('data-sending', ''); else form.removeAttribute('data-sending');
      button.setAttribute('aria-disabled', on ? 'true' : 'false');
      button.querySelector('[data-news-go]').hidden = on;
      button.querySelector('[data-news-going]').hidden = !on;
    }
    // What became of it. Once: the 20 seconds and the answer can both come
    function settle(code, out) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      going(false);
      if (code === 200 && out.ok === true) {
        var preview = out.dry_run === true;
        if (!preview) track('newsletter_signup', {link_location: where(form)});
        var done = form.parentNode.querySelector('[data-news-done="' + (preview ? 'preview' : 'saved') + '"]');
        form.hidden = true;
        done.hidden = false;
        done.focus({preventScroll: true});
        done.scrollIntoView({block: 'nearest'});
        return;
      }
      say(code === 400 && out.error === 'invalid' && out.field === 'email' ? 'invalid' : code === 429 ? 'limit' : 'failed');
      box.focus();
      line.scrollIntoView({block: 'nearest'});
    }

    var email = address(box.value);
    if (!email) { say('invalid'); box.focus(); line.scrollIntoView({block: 'nearest'}); return; }
    say('');
    going(true);
    if (!window.fetch) { settle(0, {}); return; }
    var stop = window.AbortController ? new AbortController() : null;
    // (the wait ends by itself after 20 seconds, in a browser that can't stop a request too)
    timer = setTimeout(function () { if (stop) stop.abort(); settle(0, {}); }, 20000);
    window.fetch('/api/newsletter', {
      method: 'POST', headers: {'Content-Type': 'application/json'}, credentials: 'same-origin',
      body: JSON.stringify({email: email, lang: root.lang === 'vi' ? 'vi' : 'en', page: location.pathname,
                            topic: form.querySelector('[name="topic"]').value}),
      signal: stop ? stop.signal : undefined
    }).then(function (res) {
      return res.json().then(function (out) { return [res.status, out && typeof out === 'object' ? out : {}]; },
                             function () { return [res.status, {}]; });
    }).then(function (r) { settle(r[0], r[1]); }, function () { settle(0, {}); });
  });
  // Typing in the box again takes the line about the last try away
  document.addEventListener('input', function (e) {
    var form = e.target.closest && e.target.closest('form[data-newsletter]');
    if (!form || e.target.type !== 'email') return;
    form.querySelector('.news-line').textContent = '';
    e.target.removeAttribute('aria-invalid');
  });
})();
