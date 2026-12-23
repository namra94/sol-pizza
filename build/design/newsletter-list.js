/* Sol — the email list (/newsletter-list/). No dependencies; load with `defer`.
   Fetches the list from the Worker (GET /api/newsletter-list/list, worker/newsletter.js):
   how many are on it, in each language, and the latest 50, newest first, a copy of
   #signup for each. The box under it takes addresses off the list or adds them
   (POST /api/newsletter-list/change); the page then says what happened to each one,
   and the list is fetched again.
   build/gen.py (build_news_list) writes every line in both languages; this fills in
   the numbers and the dates in the page's language and redraws them when EN / VI
   switches it. An address, like everything a person typed, goes on the page as text
   (textContent), never as HTML. */
(function () {
  'use strict';
  var list = document.getElementById('signup-list');
  var tpl = document.getElementById('signup');
  var form = document.getElementById('news-change');
  if (!list || !tpl || !form) return;
  var root = document.documentElement;
  var count = document.getElementById('news-count');
  var latest = document.getElementById('news-latest');
  var results = document.getElementById('news-results');
  var box = form.querySelector('textarea');
  var data = null;                           // what the Worker last sent
  var changing = false;

  function vi() { return root.lang === 'vi'; }
  function number(x) { return new Intl.NumberFormat(vi() ? 'vi-VN' : 'en-GB').format(x); }
  function when(iso) {                       // Wed 23 Dec 2026, 14:05 (Hanoi time)
    return new Intl.DateTimeFormat(vi() ? 'vi-VN' : 'en-GB', {
      weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
      hour12: false, timeZone: 'Asia/Ho_Chi_Minh'
    }).format(new Date(iso));
  }

  // The page's own lines (loading, failed…): data-state, one at a time
  function state(key) {
    document.querySelectorAll('[data-state]').forEach(function (el) {
      el.hidden = el.getAttribute('data-state') !== key;
    });
  }
  // The box's own (sending, failed…): data-change-line, one at a time
  function line(key) {
    form.querySelectorAll('[data-change-line]').forEach(function (el) {
      el.hidden = el.getAttribute('data-change-line') !== key;
    });
  }

  function card(r) {
    var el = tpl.content.firstElementChild.cloneNode(true);
    function slot(key, text) {
      el.querySelectorAll('[data-slot="' + key + '"]').forEach(function (s) { s.textContent = text; });
    }
    function cond(key, on) {
      el.querySelectorAll('[data-if="' + key + '"]').forEach(function (s) { s.hidden = !on; });
    }
    slot('email', r.email);
    slot('time', when(r.joined_at));
    cond('en', r.lang !== 'vi');
    cond('vi', r.lang === 'vi');
    cond('staff', r.page === 'staff');
    cond('page', !!r.page && r.page !== 'staff');
    slot('page', r.page);
    return el;
  }

  function render() {
    if (!data) return;
    ['all', 'en', 'vi'].forEach(function (k) {
      count.querySelectorAll('[data-slot="' + k + '"]').forEach(function (s) { s.textContent = number(data.count[k]); });
    });
    list.textContent = '';
    data.latest.forEach(function (r) { list.appendChild(card(r)); });
    latest.querySelector('[data-if="none"]').hidden = data.latest.length > 0;
  }

  function load() {
    return fetch('/api/newsletter-list/list', { credentials: 'same-origin', headers: { Accept: 'application/json' } })
      .then(function (res) {
        if (!res.ok) {
          state(res.status === 401 ? 'signed-out' : res.status === 503 ? 'off' : 'failed');
          return;
        }
        return res.json().then(function (d) {
          data = d;
          state(null);
          count.hidden = latest.hidden = form.hidden = false;
          render();
        });
      }).catch(function () { state('failed'); });
  }

  /* Taking off, adding ------------------------------------------------------ */
  // What happened to each address, under its own heading; a heading with none stays away
  function show(groups) {
    results.querySelectorAll('[data-result]').forEach(function (group) {
      var key = group.getAttribute('data-result'), items = groups[key] || [];
      var ul = group.querySelector('[data-list]');
      ul.textContent = '';
      items.forEach(function (text) {
        var li = document.createElement('li');
        li.textContent = text;
        ul.appendChild(li);
      });
      group.hidden = !items.length;
    });
    results.hidden = false;
    results.focus({ preventScroll: true });
    results.scrollIntoView({ block: 'nearest' });
  }

  function change(button) {
    if (changing) return;
    var action = button.getAttribute('data-change');
    if (!box.value.trim()) { line('empty'); box.focus(); return; }
    var ask = button.getAttribute(vi() ? 'data-confirm-vi' : 'data-confirm-en');
    if (ask && !window.confirm(ask)) return;
    var lang = form.querySelector('input[name="lang"]:checked');
    changing = true;
    results.hidden = true;
    line('sending');
    fetch('/api/newsletter-list/change', {
      method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: action, lang: lang ? lang.value : 'vi', addresses: box.value })
    }).then(function (res) {
      return res.json().then(function (out) { return [res.status, out && typeof out === 'object' ? out : {}]; },
                             function () { return [res.status, {}]; });
    }).then(function (r) {
      var code = r[0], out = r[1];
      if (code !== 200 || out.ok !== true) {
        line(code === 401 ? 'signed-out' : code === 400 && out.error === 'too many' ? 'too-many' : 'failed');
        return;
      }
      line(null);
      // What was pasted has been dealt with: only what wasn't an address stays, to put right
      box.value = (out.invalid || []).join('\n');
      var groups = { invalid: out.invalid };
      groups[action === 'add' ? 'added' : 'removed'] = out.changed;
      groups[action === 'add' ? 'on' : 'not-on'] = out.already;
      show(groups);
      return load();
      // No answer came back: the list may have changed all the same, so it is fetched again
      // and the line doesn't say that nothing was changed
    }, function () { line('unsure'); return load(); }).then(function () { changing = false; });
  }

  form.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-change]');
    if (b) change(b);
  });
  form.addEventListener('submit', function (e) { e.preventDefault(); });

  // EN / VI: the numbers and the dates follow the page's language.
  if (window.MutationObserver) {
    new MutationObserver(render).observe(root, { attributes: true, attributeFilter: ['lang'] });
  }

  state('loading');
  load();
})();
