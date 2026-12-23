/* Sol — the applications (/applications/). No dependencies; load with `defer`.
   Fetches them from the Worker (GET /api/applications/list, worker/applications.js),
   newest first, 50 at a time, all of them or one role's, and fills a copy of
   #application for each: the name, the role, when it came, the phone as call and Zalo
   links, the email address, when they can start, their answer under the question they
   were asked, the jobs they've done, the CV as a download, and the day it will be
   deleted. Replied is pressed and unpressed (POST …/<id>/replied); Delete asks first
   (DELETE …/<id>); "This role is filled" asks first too, then brings the role's
   applications forward to 29 days from now (POST …/filled).
   build/gen.py (build_applications) writes the template and #roles, the roles' titles,
   every line in both languages; this fills in the numbers and the dates in the page's
   language and redraws them when EN / VI switches it.
   Everything a person typed goes on the page as text (textContent), never as HTML. A
   link made from it takes only what its kind allows: the digits of a phone number, an
   email address the Worker has already checked. */
(function () {
  'use strict';
  var list = document.getElementById('application-list');
  var tpl = document.getElementById('application');
  var rolesTpl = document.getElementById('roles');
  var tools = document.getElementById('app-tools');
  var pick = document.getElementById('app-role');
  var filledBox = document.getElementById('app-filled');
  var more = document.querySelector('[data-more]');
  if (!list || !tpl || !rolesTpl || !tools || !pick || !filledBox || !more) return;
  var root = document.documentElement;
  var titles = {};                           // a role's slug: [English, Vietnamese], as its description has them
  rolesTpl.content.querySelectorAll('[data-role]').forEach(function (el) {
    titles[el.getAttribute('data-role')] = [el.getAttribute('data-en'), el.getAttribute('data-vi')];
  });
  var apps = [], roles = [], all = { count: 0, waiting: 0 };
  var role = '';                             // the role chosen: '' is all of them
  var asked = 0;                             // how many times the list has been asked for: only the last answer counts
  var acting = false;
  var filled = null;                         // what "This role is filled" last did: { changed, day }

  function vi() { return root.lang === 'vi'; }
  function locale() { return vi() ? 'vi-VN' : 'en-GB'; }
  function number(x) { return new Intl.NumberFormat(locale()).format(x); }
  function when(iso) {                       // Wed 23 Dec 2026, 14:05 (Hanoi time)
    return new Intl.DateTimeFormat(locale(), {
      weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
      hour12: false, timeZone: 'Asia/Ho_Chi_Minh'
    }).format(new Date(iso));
  }
  function day(ymd) {                        // a plain day, YYYY-MM-DD: Tue 21 Dec 2027
    return new Intl.DateTimeFormat(locale(), {
      weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'
    }).format(new Date(ymd + 'T00:00:00Z'));
  }
  function size(bytes) {                     // 340 KB, 1.2 MB / 1,2 MB
    return bytes < 1048576 ? number(Math.max(1, Math.round(bytes / 1024))) + ' KB'
      : new Intl.NumberFormat(locale(), { maximumFractionDigits: 1 }).format(bytes / 1048576) + ' MB';
  }
  // A role's title in the page's language; one this build no longer has, as the Worker names it
  function title(slug, fallback) {
    return Object.prototype.hasOwnProperty.call(titles, slug) ? titles[slug][vi() ? 1 : 0] : fallback || slug;
  }

  // The page's own lines (loading, empty, failed…): data-state, one at a time
  function state(key) {
    document.querySelectorAll('[data-state]').forEach(function (el) {
      el.hidden = el.getAttribute('data-state') !== key;
    });
  }
  function out(name, text) {
    document.querySelectorAll('[data-out="' + name + '"]').forEach(function (el) { el.textContent = text; });
  }
  function failed(res) {
    state(res && res.status === 401 ? 'signed-out' : res && res.status === 503 ? 'off' : 'failed');
  }
  function count(slug) {
    for (var i = 0; i < roles.length; i++) if (roles[i].slug === slug) return roles[i];
    return null;
  }

  /* One application --------------------------------------------------------- */
  function card(a) {
    var el = tpl.content.firstElementChild.cloneNode(true);
    function slot(key, text) {
      el.querySelectorAll('[data-slot="' + key + '"]').forEach(function (s) { s.textContent = text; });
    }
    function cond(key, on) {
      el.querySelectorAll('[data-if="' + key + '"]').forEach(function (s) { s.hidden = !on; });
    }
    function link(key, href, text) {
      el.querySelectorAll('[data-link="' + key + '"]').forEach(function (l) {
        l.setAttribute('href', href);
        if (text !== undefined) l.textContent = text;
      });
    }
    slot('name', a.name);
    slot('role', title(a.role, a.title));
    slot('time', when(a.received_at));
    slot('phone', a.phone);
    // To call, and to open Zalo: the number's digits and nothing else of what was typed.
    // Zalo takes a Vietnamese number as it is dialled at home, from 0.
    var digits = a.phone.replace(/\D/g, '');
    cond('phone-links', digits.length >= 8);
    link('call', 'tel:' + (/^\s*\+/.test(a.phone) ? '+' : '') + digits);
    link('zalo', 'https://zalo.me/' + digits.replace(/^84(?=\d{9}$)/, '0'));
    cond('email', !!a.email);
    // (the Worker has checked the address; a % in it is written out, so nothing in it reads as code)
    link('email', 'mailto:' + encodeURIComponent(a.email).replace('%40', '@'), a.email);
    slot('start', a.start);
    cond('en', a.lang !== 'vi');
    cond('vi', a.lang === 'vi');
    slot('question', a.question);
    slot('answer', a.answer);
    cond('jobs', !!a.jobs);
    slot('jobs', a.jobs);
    cond('cv', !!a.cv);
    cond('cv-coming', !a.cv && a.cv_coming);
    cond('cv-none', !a.cv && !a.cv_coming);
    link('cv', '/api/applications/' + a.id + '/cv');
    slot('cv_kind', (a.cv || '').toUpperCase());
    slot('cv_size', size(a.cv_bytes || 0));
    slot('delete_on', day(a.delete_on));
    cond('keep', a.keep);
    var waiting = !a.replied_at;
    cond('waiting', waiting);
    cond('replied', !waiting);
    el.classList.toggle('is-waiting', waiting);
    var mark = el.querySelector('[data-replied]');
    mark.setAttribute('aria-pressed', String(!waiting));
    mark.addEventListener('click', function () { reply(a, mark); });
    var del = el.querySelector('[data-delete]');
    del.addEventListener('click', function () { remove(a, del); });
    return el;
  }

  /* The page ---------------------------------------------------------------- */
  function render() {
    // The roles to choose from, each with how many it has
    var options = [['', pick.getAttribute(vi() ? 'data-all-vi' : 'data-all-en') + ' (' + number(all.count) + ')']]
      .concat(roles.map(function (r) { return [r.slug, title(r.slug, r.title) + ' (' + number(r.count) + ')']; }));
    pick.textContent = '';
    options.forEach(function (o) {
      var option = document.createElement('option');
      option.value = o[0];
      option.textContent = o[1];
      pick.appendChild(option);
    });
    pick.value = role;
    var shown = role ? count(role) || { count: 0, waiting: 0 } : all;
    out('waiting', number(shown.waiting));
    out('total', number(shown.count));
    filledBox.hidden = !role;
    filledBox.querySelectorAll('[data-filled-line]').forEach(function (el) {
      el.hidden = !filled || el.getAttribute('data-filled-line') !== (filled.changed ? 'changed' : 'none');
    });
    if (filled) {
      out('filled_n', number(filled.changed));
      out('filled_day', day(filled.day));
    }
    list.textContent = '';
    apps.forEach(function (a) { list.appendChild(card(a)); });
  }

  // The applications from the start, or the next 50 after the last one shown
  function load(next) {
    var mine = ++asked;                      // another role chosen meanwhile: this answer is dropped
    more.disabled = true;
    if (!next && !apps.length) state('loading');
    var last = next && apps.length ? apps[apps.length - 1].id : 0;
    fetch('/api/applications/list?role=' + encodeURIComponent(role) + (last ? '&before=' + last : ''), {
      credentials: 'same-origin', headers: { Accept: 'application/json' }
    }).then(function (res) {
      if (mine !== asked) return;
      if (!res.ok) { failed(res); return; }
      return res.json().then(function (d) {
        if (mine !== asked) return;
        apps = (next ? apps : []).concat(d.applications || []);
        roles = d.roles || [];
        all = { count: d.total || 0, waiting: d.waiting || 0 };
        more.hidden = !d.more;
        tools.hidden = false;
        state(apps.length ? null : 'empty');
        render();
      });
    }, function () { if (mine === asked) failed(null); }).then(function () {
      if (mine === asked) more.disabled = false;
    });
  }

  // A change to one application: [status, answer], status 0 when no answer came
  function act(path, method, body) {
    return fetch('/api/applications/' + path, {
      method: method, credentials: 'same-origin',
      headers: body ? { 'Content-Type': 'application/json', Accept: 'application/json' } : { Accept: 'application/json' },
      body: body ? JSON.stringify(body) : undefined
    }).then(function (res) {
      return res.json().then(function (d) { return [res.status, d && typeof d === 'object' ? d : {}]; },
                             function () { return [res.status, {}]; });
    }, function () { return [0, {}]; });
  }
  // What didn't work, in a line; true when it did
  function went(r) {
    if (r[0] === 200 && r[1].ok === true) { state(apps.length ? null : 'empty'); return true; }
    state(r[0] === 401 ? 'signed-out' : 'act-failed');
    return false;
  }
  // The numbers over the list follow a change without asking the Worker again
  function tally(a, total, waiting) {
    var r = count(a.role);
    all.count += total;
    all.waiting += waiting;
    if (r) { r.count += total; r.waiting += waiting; }
  }

  function reply(a, button) {
    if (acting) return;
    acting = true;
    button.disabled = true;
    var now = !a.replied_at;                 // pressed: it has been replied to
    act(a.id + '/replied', 'POST', { replied: now }).then(function (r) {
      acting = false;
      button.disabled = false;
      if (!went(r)) return;
      a.replied_at = r[1].replied_at || null;
      tally(a, 0, now ? -1 : 1);
      render();
    });
  }

  function remove(a, button) {
    if (acting || !window.confirm(button.getAttribute(vi() ? 'data-confirm-vi' : 'data-confirm-en'))) return;
    acting = true;
    button.disabled = true;
    act(String(a.id), 'DELETE').then(function (r) {
      acting = false;
      button.disabled = false;
      // (gone already, from another phone: it is gone here too)
      if (r[0] !== 404 && !went(r)) return;
      apps = apps.filter(function (x) { return x.id !== a.id; });
      tally(a, -1, a.replied_at ? 0 : -1);
      state(apps.length ? null : 'empty');
      render();
    });
  }

  filledBox.querySelector('[data-filled]').addEventListener('click', function (e) {
    var button = e.currentTarget;
    if (acting || !role || !window.confirm(button.getAttribute(vi() ? 'data-confirm-vi' : 'data-confirm-en'))) return;
    acting = true;
    button.disabled = true;
    act('filled', 'POST', { role: role }).then(function (r) {
      acting = false;
      button.disabled = false;
      if (!went(r)) return;
      filled = { changed: r[1].changed || 0, day: r[1].delete_on };
      apps = [];
      load(false);                           // every date on the page may have moved
    });
  });

  pick.addEventListener('change', function () {
    role = pick.value;
    filled = null;
    apps = [];
    list.textContent = '';
    load(false);
  });
  more.addEventListener('click', function () { load(true); });

  // EN / VI: the titles, the dates and the numbers follow the page's language.
  if (window.MutationObserver) {
    new MutationObserver(render).observe(root, { attributes: true, attributeFilter: ['lang'] });
  }

  load(false);
})();
