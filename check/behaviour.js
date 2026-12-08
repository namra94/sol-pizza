// What the guest pages do, in a real browser: the language addresses and the EN · VI
// choice, the cookie banner (and that nothing optional loads before a yes), the
// header, the phone bar, the events, the booking frame, and that the kitchen and the
// back office have none of it.
//   node behaviour.js                 the local build (../dist), served by serve.js
//   node behaviour.js <base URL>      a Preview URL or sol.pizza
const {chromium} = require('playwright');
const fs = require('fs'), path = require('path');
const serve = require('./serve.js');
const consent = require('./consent.js');

const TOOLS = /googletagmanager\.com|google-analytics\.com|connect\.facebook\.net|facebook\.com\/tr/;
let failures = 0;
function ok(cond, what) {
  console.log((cond ? '  ok   ' : '  FAIL ') + what);
  if (!cond) failures++;
}

async function main() {
  let base = process.argv[2];
  let server = null;
  if (!base) {
    server = await serve(path.resolve(__dirname, '..', 'dist'), 8899);
    base = 'http://localhost:8899';
  }
  base = base.replace(/\/$/, '');
  const V = await consent.versionAt(base);       // the cookie choice's version this site asks for
  const browser = await chromium.launch(process.env.CHROME_PATH ? {executablePath: process.env.CHROME_PATH} : {});

  // A fresh visitor: records every request to an analytics or advertising host,
  // and answers them with nothing (no data leaves this check).
  async function visitor(viewport) {
    const ctx = await browser.newContext({viewport: viewport || {width: 1280, height: 900}});
    const tools = [];
    await ctx.route(TOOLS, r => { tools.push(r.request().url()); r.fulfill({status: 204, body: ''}); });
    await ctx.route(/typekit\.net/, r => r.fulfill({status: 200, contentType: 'text/css', body: ''}));
    const page = await ctx.newPage();
    return {ctx, page, tools};
  }
  const html = p => p.evaluate(() => ({lang: document.documentElement.lang, cls: document.documentElement.className,
                                         path: location.pathname + location.search + location.hash}));

  console.log('Languages');
  {
    const {ctx, page} = await visitor();
    await page.goto(base + '/?lang=vi');
    let h = await html(page);
    ok(h.path === '/vi/' && h.lang === 'vi', 'an old /?lang=vi link opens /vi/ in Vietnamese (' + h.path + ')');
    await page.goto(base + '/about/?lang=vi&utm_source=test#main');
    h = await html(page);
    ok(h.path === '/vi/about/?utm_source=test#main', '?lang=vi keeps the other parameters and the hash (' + h.path + ')');
    await page.goto(base + '/privacy/#vi');
    h = await html(page);
    ok(h.path === '/vi/privacy/' && h.lang === 'vi', '/privacy/#vi opens /vi/privacy/ (' + h.path + ')');
    await page.goto(base + '/story/?lang=vi');
    h = await html(page);
    ok(h.path === '/vi/about/', 'an old address with ?lang=vi lands on its /vi/ page (' + h.path + ')');
    await ctx.close();
  }
  {
    const {ctx, page} = await visitor();
    await page.goto(base + '/menu/');
    await page.click('.sitebar [data-lang-link="vi"]');
    await page.waitForURL(/\/vi\/menu\/$/);
    ok(await page.evaluate(() => localStorage.getItem('sol-lang')) === 'vi', 'VI on /menu/ goes to /vi/menu/ and is remembered');
    await page.goto(base + '/');
    let h = await html(page);
    ok(h.path === '/vi/', 'the home page then opens in Vietnamese (' + h.path + ')');
    await page.goto(base + '/menu/wine/');
    h = await html(page);
    ok(h.path === '/menu/wine/' && h.lang === 'en', 'a link to an English page still opens in English (' + h.path + ')');
    await page.goto(base + '/vi/');
    await page.click('.sitebar [data-lang-link="en"]');
    await page.waitForURL(u => new URL(u).pathname === '/');
    await page.goto(base + '/');
    h = await html(page);
    ok(h.path === '/' && h.lang === 'en', 'EN is remembered too (' + h.path + ')');
    await ctx.close();
  }
  {
    const {ctx, page} = await visitor();
    let r = await page.goto(base + '/vi/no-such-page/');
    let h = await html(page);
    ok(r.status() === 404 && h.lang === 'vi', 'a missing /vi/ address: the Vietnamese 404 (' + r.status() + ', ' + h.lang + ')');
    r = await page.goto(base + '/no-such-page/');
    h = await html(page);
    ok(r.status() === 404 && h.lang === 'en', 'a missing address: the English 404');
    await page.goto(base + '/vi/jobs/restaurant-accountant');
    ok(await page.$eval('.vi-note', el => el.closest('[lang]').getAttribute('lang')) === 'vi',
       'a filled role: its Vietnamese note is marked Vietnamese inside the English description');
    await page.goto(base + '/vi//example.com/#en');
    await page.waitForTimeout(300);
    ok(new URL(page.url()).origin === new URL(base).origin,
       '/vi//example.com/#en stays on this site (' + page.url() + ')');
    await ctx.close();
  }

  console.log('Cookies');
  {
    const {ctx, page, tools} = await visitor({width: 390, height: 844});
    await page.goto(base + '/', {waitUntil: 'load'});
    await page.waitForTimeout(1500);
    ok(await page.isVisible('#consent'), 'the banner shows to a first visitor');
    ok(tools.length === 0, 'nothing optional loads before a choice (' + tools.length + ' requests)');
    ok(!(await page.isVisible('.actionbar')), 'the phone bar waits behind the banner');
    const sizes = await page.$$eval('#consent [data-consent="all"], #consent [data-consent="none"], #consent [data-consent="settings"]',
      bs => bs.map(b => [b.className, Math.round(b.getBoundingClientRect().height)].join(' ')));
    ok(new Set(sizes).size === 1, 'Accept all, Reject all and Settings look alike (' + sizes.join(' | ') + ')');
    await page.click('[data-consent="none"]');
    ok(!(await page.isVisible('#consent')), 'Reject all closes the banner');
    ok(await page.isVisible('.actionbar'), 'the phone bar appears');
    await page.reload({waitUntil: 'load'});
    await page.waitForTimeout(1500);
    ok(!(await page.isVisible('#consent')) && tools.length === 0, 'after Reject all: no banner, still nothing loaded');
    await page.click('.site-footer [data-consent-open]');
    ok(await page.isVisible('#consent-settings'), 'Cookie settings in the footer reopens it, with the choices');
    ok(!(await page.isChecked('#consent [name="analytics"]')) && !(await page.isChecked('#consent [name="ads"]')),
       'the choices start unticked');
    await page.check('#consent [name="analytics"]');
    await page.click('[data-consent="save"]');
    await page.waitForTimeout(1500);
    ok(tools.some(u => /googletagmanager/.test(u)) && !tools.some(u => /facebook/.test(u)),
       'a yes to Analytics alone loads Google Analytics and not the Meta Pixel');
    tools.length = 0;
    await page.click('.site-footer [data-consent-open]');
    await page.uncheck('#consent [name="analytics"]');
    await Promise.all([page.waitForNavigation(), page.click('[data-consent="save"]')]);
    await page.waitForTimeout(1500);
    ok(tools.length === 0, 'taking the yes back: the page reloads without it');
    await page.click('.site-footer [data-consent-open]');
    await page.click('[data-consent="all"]');
    await page.waitForTimeout(1500);
    ok(tools.some(u => /googletagmanager/.test(u)) && tools.some(u => /connect\.facebook\.net/.test(u)),
       'Accept all loads both');
    await ctx.close();
  }
  {
    // A visitor from before the banner (or with a yes that has run out) still has the
    // tools' cookies: a no removes them.
    const {ctx, page} = await visitor({width: 1280, height: 800});
    const host = new URL(base).hostname;
    await ctx.addCookies(['_ga', '_ga_SLBWDVH550', '_fbp'].map(name => ({name, value: 'GA1.1.123.456', domain: host, path: '/'})));
    await page.goto(base + '/about/', {waitUntil: 'load'});
    // the banner never hides what has the focus: the footer's last control, focused,
    // sits clear of it
    await page.focus('.site-footer [data-consent-open]');
    await page.waitForTimeout(200);
    const gap = await page.evaluate(() => document.querySelector('#consent').getBoundingClientRect().top -
                                          document.querySelector('.site-footer [data-consent-open]').getBoundingClientRect().bottom);
    ok(gap >= 0, 'the banner never covers the focus: Cookie settings sits ' + Math.round(gap) + 'px above it');
    await page.click('[data-consent="none"]');
    await page.waitForTimeout(300);
    const left = (await ctx.cookies()).map(c => c.name).filter(n => /^_ga|^_fbp/.test(n));
    ok(left.length === 0, 'Reject all removes cookies from before the banner (' + (left.join(', ') || 'none left') + ')');
    await ctx.close();
  }
  {
    const {ctx, page, tools} = await visitor();
    await page.goto(base + '/dough/login/', {waitUntil: 'load'});
    await page.waitForTimeout(1000);
    ok((await page.$('#consent')) === null && (await page.$('.actionbar')) === null && (await page.$('.sitebar')) === null,
       'the kitchen: no banner, phone bar or new header');
    ok(tools.length === 0, 'the kitchen: no analytics');
    await ctx.close();
  }
  {
    // The back office, in the kitchen's shell. Here its pages are files in the public
    // build; on a Preview or sol.pizza the Worker shows its sign-in page until someone
    // signs in. Either way: no banner, phone bar, new header or analytics, noindex, and
    // nothing wider than a small phone, in English or Vietnamese.
    const pages = ['/backoffice/', '/backoffice/login/', '/backoffice/purchase/', '/backoffice/purchases/'];
    const found = [], bare = [], indexed = [], wide = [], analytics = [], supplier = [];
    for (const lang of ['en', 'vi']) {
      const {ctx, page, tools} = await visitor({width: 360, height: 740});
      await ctx.addInitScript(l => localStorage.setItem('sol-lang', l), lang);   // as its EN / VI switch does
      for (const p of pages) {
        const r = await page.goto(base + p, {waitUntil: 'load'});
        await page.waitForTimeout(300);
        const where = p + ' (' + lang + ')';
        if (r.status() === 200 && new URL(page.url()).pathname.startsWith('/backoffice/') &&
            await page.evaluate(() => document.documentElement.lang) === lang) found.push(where);
        if ((await page.$('#consent')) || (await page.$('.actionbar')) || (await page.$('.sitebar'))) bare.push(where);
        if (!/noindex/.test((await page.getAttribute('meta[name="robots"]', 'content')) || '')) indexed.push(where);
        if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) wide.push(where);
        // Staff ask for items only: no supplier field, and no line about the guide the form
        // once read from the Order Sheet, in either language (the whole page: its hidden
        // lines and the item row's template too)
        if (p === '/backoffice/purchase/' && await page.evaluate(() => {
          const all = document.documentElement.outerHTML;
          return /\b(name|id|data-name|for|data-for)="[^"]*supplier/i.test(all) || /order\s+guide|danh\s+mục\s+hàng/i.test(all);
        })) supplier.push(where);
      }
      analytics.push(...tools);
      if (lang === 'vi') ok((await page.goto(base + '/vi/backoffice/')).status() === 404, 'the back office: no /vi/ copy');
      await ctx.close();
    }
    ok(found.length === pages.length * 2, 'the back office: its four pages are in the build, in both languages (' + found.length + ' of 8)');
    ok(!bare.length, 'the back office: no banner, phone bar or new header' + (bare.length ? ' (' + bare.join(' ') + ')' : ''));
    ok(!indexed.length && !analytics.length, 'the back office: noindex, no analytics' + (indexed.length ? ' (' + indexed.join(' ') + ')' : ''));
    ok(!wide.length, 'the back office: fits a 360px phone in English and Vietnamese' + (wide.length ? ' (' + wide.join(' ') + ')' : ''));
    ok(!supplier.length, 'the back office: the purchase request asks for items only, with no supplier field or Order Sheet guide, ' +
       'in English or Vietnamese' +
       (supplier.length ? ' (' + supplier.join(' ') + ')' : ''));
  }

  console.log('Header and phone bar');
  {
    const {ctx, page} = await visitor();
    await ctx.addInitScript(consent.store, consent.choice({}, V));
    await page.goto(base + '/about/');
    // Where the bar's parts sit across it, and what Tab reaches in it
    const across = () => page.$$eval('.sitebar .nav-links, .sitebar .lang, .sitebar .btn-red',
      els => els.map(e => Math.round(e.getBoundingClientRect().left) + ' ' + Math.round(e.getBoundingClientRect().width)).join(' | '));
    const tabStops = async () => {
      const seen = [];
      await page.focus('.sitebar .nav-links a');
      for (let i = 0; i < 12; i++) {
        seen.push(await page.evaluate(() => {
          const a = document.activeElement;
          return !a.closest('.sitebar') ? 'out' : a.matches('.btn-red') ? 'book' : a.matches('[data-lang-link]') ? 'lang' : 'tab';
        }));
        if (seen[seen.length - 1] === 'out') break;
        await page.keyboard.press('Tab');
      }
      return seen;
    };
    ok(!(await page.isVisible('.sitebar-logo img')), 'the bar has no small logo at the top of the page');
    ok((await page.$('.sitebar .btn-red')) !== null && !(await page.isVisible('.sitebar .btn-red')),
       'at the top of the page: Book isn’t in the bar yet');
    const atTop = await across();
    let stops = await tabStops();
    ok(stops.includes('lang') && !stops.includes('book'), 'at the top of the page: Tab goes from the tabs to EN · VI, never to the hidden Book');
    ok(await page.$eval('.sitebar', b => b.querySelector('.lang').getBoundingClientRect().right >
                                         b.querySelector('.nav-links').getBoundingClientRect().right + 100 &&
                                         b.querySelector('.wrap').getBoundingClientRect().right - b.querySelector('.lang').getBoundingClientRect().right < 40),
       'at the top of the page: the tabs in the middle, EN · VI at the right edge');
    await page.mouse.wheel(0, 900);
    await page.waitForTimeout(600);
    ok(await page.isVisible('.sitebar-logo img') && (await page.$eval('.sitebar', b => b.getBoundingClientRect().top)) === 0,
       'scrolled: the bar stays at the top with the small logo');
    ok(await page.isVisible('.sitebar .btn-red') && (await page.$eval('.sitebar .btn-red', b => getComputedStyle(b).opacity)) === '1',
       'scrolled: Book has faded in');
    ok((await across()) === atTop, 'scrolled: nothing else in the bar has moved (' + atTop + ')');
    stops = await tabStops();
    ok(stops.indexOf('book') > 0 && stops.indexOf('book') < stops.indexOf('lang'), 'scrolled: Tab reaches Book, between the tabs and EN · VI');
    await page.hover('.sitebar [data-menu-link]');
    ok(await page.isVisible('.sitebar .subnav-drop'), 'Food / Wine / Bar open under Menu');
    await ctx.close();
  }
  {
    const {ctx, page} = await visitor({width: 390, height: 844});
    await ctx.addInitScript(consent.store, consent.choice({}, V));
    await page.goto(base + '/vi/menu/');
    ok(await page.isVisible('.actionbar') && (await page.textContent('.actionbar .btn-red')).trim() === 'Đặt bàn',
       'phones: the Vietnamese phone bar with Đặt bàn');
    ok((await page.getAttribute('.actionbar .btn-red', 'href')) === '/vi/booking/#book', '…which books in Vietnamese');
    await page.click('[data-sheet-open]');
    ok(await page.isVisible('#navsheet'), 'the menu button opens the nav sheet');
    await page.keyboard.press('Escape');
    ok(!(await page.isVisible('#navsheet')), 'Escape closes it');
    await page.goto(base + '/vi/booking/', {waitUntil: 'domcontentloaded'});   // (not 'load': that waits for ResDiary)
    ok((await page.$('.actionbar')) === null, 'no phone bar on the booking page');
    await ctx.close();
  }
  {
    // A role page: the Apply buttons while its round is open, the phone bar (Book) once it
    // has closed. Built after the closing instant, the page is closed as it comes; built
    // before, the head script closes it at that instant (tested on the clock both sides).
    const closes = new Date(require('../build/jobs-data.json').round.closes);
    const html = await (await fetch(base + '/jobs/waiter/')).text();
    const builtClosed = /<html[^>]*class="[^"]*round-closed/.test(html);
    for (const [when, closedNow] of builtClosed ? [[null, true]] : [[closes.getTime() - 3600e3, false], [closes.getTime() + 3600e3, true]]) {
      const {ctx, page} = await visitor({width: 390, height: 844});
      await ctx.addInitScript(consent.store, consent.choice({}, V));
      if (when) await page.clock.setFixedTime(new Date(when));
      await page.goto(base + '/jobs/waiter/');
      const bar = await page.isVisible('.actionbar'), apply = await page.locator('.apply-btn:visible').count();
      ok(closedNow ? bar && apply === 0 : !bar && apply > 0,
         'a role page, ' + (builtClosed ? 'built after its round closed' : closedNow ? 'after its round closes' :
         'while its round is open') + ': ' + (closedNow ? 'the phone bar, no Apply button' : 'Apply, no phone bar'));
      await ctx.close();
    }
  }

  console.log('Tabs, the footer and old addresses');
  // Is Events public in this build? Only while an Eclipse edition is coming up: with none,
  // its address goes to the home page (build/gen.py, HIDE).
  const eventsPublic = (await fetch(base + '/events/', {redirect: 'manual'})).status === 200;
  {
    // Three tabs (website review, November 2026), the same in the bar and in the phone's nav
    // sheet, in each language, with the red Book button beside them
    const want = {en: [['Menu', '/menu/'], ['Reservations', '/booking/'], ['Careers', '/jobs/']],
                  vi: [['Thực đơn', '/vi/menu/'], ['Đặt chỗ', '/vi/booking/'], ['Tuyển dụng', '/vi/jobs/']]};
    const more = {en: ['/menu/', '/booking/', '/about/'].concat(eventsPublic ? ['/events/'] : [], ['/jobs/', '/press/']),
                  vi: ['/vi/menu/', '/vi/booking/', '/vi/about/'].concat(eventsPublic ? ['/vi/events/'] : [], ['/vi/jobs/', '/vi/press/'])};
    for (const [lang, home] of [['en', '/'], ['vi', '/vi/']]) {
      const {ctx, page} = await visitor();
      await ctx.addInitScript(consent.store, consent.choice({}, V));
      await page.goto(base + home);
      const links = sel => page.$$eval(sel, as => as.map(a => [a.textContent.trim(), a.getAttribute('href')]));
      const bar = await links('.sitebar .nav-links a'), sheet = await links('#navsheet .navsheet-pages a');
      ok(JSON.stringify(bar) === JSON.stringify(want[lang]), lang + ': the bar’s tabs are ' + want[lang].map(t => t[0]).join(' · ') +
         ' (' + bar.map(t => t.join(' ')).join(', ') + ')');
      ok(JSON.stringify(sheet) === JSON.stringify(want[lang]), lang + ': the nav sheet lists the same three');
      const book = await links('.sitebar .btn-red');
      ok(book.length === 1 && book[0][1] === want[lang][1][1] + '#book' && book[0][0] === (lang === 'vi' ? 'Đặt bàn' : 'Book'),
         lang + ': and the red Book button stays, to the same page (' + book.map(t => t.join(' ')).join(', ') + ')');
      const footer = (await links('.footer-cols nav a')).map(t => t[1]);
      ok(JSON.stringify(footer.slice(0, more[lang].length)) === JSON.stringify(more[lang]),
         lang + ': the footer lists Menu, Reservations, About, ' + (eventsPublic ? 'Events, ' : '') + 'Careers, Press, then the legal pages (' +
         footer.join(' ') + ')');
      await ctx.close();
    }
    // Which tab is the current one
    const {ctx, page} = await visitor();
    await ctx.addInitScript(consent.store, consent.choice({}, V));
    const current = async p => {
      await page.goto(base + p, {waitUntil: 'domcontentloaded'});
      return page.$$eval('.sitebar .nav-links a[aria-current]', as => as.map(a => a.textContent.trim() + '=' + a.getAttribute('aria-current')).join(' '));
    };
    const marks = [await current('/booking/'), await current('/jobs/'), await current('/jobs/waiter/'), await current('/menu/wine/'), await current('/about/')];
    ok(marks.join(' | ') === 'Reservations=page | Careers=page | Careers=true | Menu=true | ',
       'the current tab: Reservations on /booking/, Careers on the jobs pages, Menu on the menus, none on /about/ (' + marks.join(' | ') + ')');
    await ctx.close();
  }
  {
    // Visit and private dining are parts of other pages now. Their old addresses lead to
    // those parts, in the same language, with a 302 for now (src/_redirects).
    const moved = [['/visit-us/', '/#visit'], ['/visit-us', '/#visit'], ['/vi/visit-us/', '/vi/#visit'], ['/visit/', '/#visit'],
                   ['/private-dining/', '/booking/#groups'], ['/private-dining', '/booking/#groups'],
                   ['/vi/private-dining/', '/vi/booking/#groups']];
    const wrong = [];
    for (const [from, to] of moved) {
      const r = await fetch(base + from, {redirect: 'manual'});
      const where = new URL(r.headers.get('location') || '/nowhere', base);
      if (r.status !== 302 || where.pathname + where.hash !== to) wrong.push(from + ' → ' + r.status + ' ' + where.pathname + where.hash);
    }
    ok(!wrong.length, 'old addresses: /visit-us/ and /visit/ go to the home page’s Visit section, /private-dining/ to the groups part of ' +
       '/booking/, each with a 302' + (wrong.length ? ' (' + wrong.join('; ') + ')' : ''));
    if (!eventsPublic) {
      const r = await fetch(base + '/vi/events/', {redirect: 'manual'});
      ok(r.status === 302 && new URL(r.headers.get('location'), base).pathname === '/vi/',
         'no edition coming up: /events/ goes to the home page in the same language, with a 302 (' + r.status + ')');
    }
    // Where the browser ends up, and that the part it asked for is in view, clear of the bar
    const {ctx, page} = await visitor();
    await ctx.addInitScript(consent.store, consent.choice({}, V));
    const lands = async (from, path, id) => {
      await page.goto(base + from, {waitUntil: 'domcontentloaded'});
      await page.waitForTimeout(700);
      const at = new URL(page.url());
      const top = await page.evaluate(i => {
        const el = document.getElementById(i), bar = document.querySelector('.sitebar');
        return el ? [Math.round(el.getBoundingClientRect().top), Math.round(bar.getBoundingClientRect().bottom), innerHeight] : null;
      }, id);
      return {ok: at.pathname + at.hash === path + '#' + id && !!top && top[0] >= top[1] && top[0] < top[2] / 2,
              text: from + ' → ' + at.pathname + at.search + at.hash + (top ? ', #' + id + ' ' + top[0] + 'px down, the bar ends at ' + top[1] : ', no #' + id)};
    };
    const landings = [await lands('/visit-us/', '/', 'visit'), await lands('/visit/?lang=vi', '/vi/', 'visit'),
                      await lands('/vi/private-dining/', '/vi/booking/', 'groups'), await lands('/booking/#enquire', '/booking/', 'enquire')];
    ok(landings.every(l => l.ok), 'and the browser lands on the part itself, below the bar, in the right language (' +
       landings.map(l => l.text).join('; ') + ')');
    await ctx.close();
  }

  console.log('Events');
  {
    const {ctx, page} = await visitor();
    await ctx.addInitScript(consent.store, consent.choice({analytics: true, ads: true}, V));
    await page.goto(base + '/menu/wine/', {waitUntil: 'load'});
    await page.waitForTimeout(500);
    const events = () => page.evaluate(() => (window.dataLayer || []).filter(e => e[0] === 'event').map(e => e[1]));
    ok((await events()).includes('menu_view'), 'menu_view on a menu page');
    await page.evaluate(() => document.addEventListener('click', e => e.preventDefault()));
    await page.mouse.wheel(0, 900);                 // the bar's Book button is there once the page has scrolled
    await page.waitForTimeout(600);
    await page.click('.sitebar .btn-red');
    ok((await events()).includes('book_click'), 'book_click from the Book button');
    await page.click('.site-footer a[href^="tel:"]');
    ok((await events()).includes('call_click'), 'call_click from a phone number');
    await page.click('.footer-cols a[href^="mailto:"]');
    ok((await events()).includes('email_click'), 'email_click from an email address');
    await page.click('.site-footer a[href*="google.com/maps"]');
    ok((await events()).includes('directions_click'), 'directions_click from a map link');
    // The ways to reach us, on the Reservations page and in the home page's Visit section:
    // each row is a link with its event (Zalo, WhatsApp and Messenger once we have them)
    const EVENT = [[/^tel:/, 'call_click'], [/^https:\/\/zalo\.me\//, 'zalo_click'], [/^https:\/\/wa\.me\//, 'whatsapp_click'],
                   [/^https:\/\/m\.me\//, 'messenger_click'], [/^mailto:/, 'email_click'], [/instagram\.com/, 'instagram_click']];
    for (const [p, list] of [['/booking/', '.reach .book-contact'], ['/', '#visit .book-contact']]) {
      await page.goto(base + p, {waitUntil: 'domcontentloaded'});
      await page.evaluate(() => document.addEventListener('click', e => e.preventDefault()));
      const rows = await page.$$eval(list + ' > div', ds => ds.map(d => {
        const a = d.querySelector('dd a');
        return a ? [d.querySelector('dt').textContent.trim(), a.getAttribute('href'), a.getAttribute('data-track')] : [d.querySelector('dt').textContent.trim()];
      }));
      const off = rows.filter(r => !r[1] || (EVENT.find(e => e[0].test(r[1])) || [])[1] !== r[2]);
      ok(rows.length >= 3 && !off.length, p + ': ' + rows.length + ' ways to reach us, each a link with its own event (' +
         rows.map(r => r[0] + ' ' + (r[2] || 'no link')).join(', ') + ')');
      for (const [, , name] of rows) await page.click(list + ' a[data-track="' + name + '"]');
      const sent = await events();
      ok(rows.every(r => sent.includes(r[2])), p + ': and pressing each sends it (' + rows.map(r => r[2]).filter(n => sent.includes(n)).join(', ') + ')');
    }
    await ctx.close();
  }

  console.log('Enquiry forms and the newsletter');
  {
    const {ctx, page} = await visitor({width: 390, height: 844});
    await ctx.addInitScript(consent.store, consent.choice({analytics: true}, V));
    const events = () => page.evaluate(() => (window.dataLayer || []).filter(e => e[0] === 'event').map(e => [e[1], e[2] || {}]));
    // The group enquiry is on the Reservations page now, under #groups (and still at #enquire)
    await page.goto(base + '/vi/booking/', {waitUntil: 'domcontentloaded'});      // (not 'load': that waits for ResDiary)
    if (!(await page.$('#groups #enquire form'))) {
      console.log('  (no /booking/ in this build: its group enquiry form is not checked)');
    } else {
      const intro = await page.textContent('#groups .section-intro p');
      ok(/từ mười khách trở lên/.test(intro) && /\+84 866 161 600/.test(intro),
         'groups and private dining, on the Reservations page: for ten or more, the hotline or the form below');
      const sentIt = () => page.isVisible('#enquire .mailform-done');
      await page.click('#enquire [type="submit"]');
      ok(!(await sentIt()), 'a form with empty required fields stays put');
      const soon = new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10);
      await page.fill('#f-private-dining-name', 'Lan');
      await page.fill('#f-private-dining-phone', '0900000000');
      await page.fill('#f-private-dining-date', soon);
      await page.fill('#f-private-dining-notes', 'Sinh nhật');
      const guests = await page.$eval('#f-private-dining-guests', el => [el.value, el.min, el.required].join(' '));
      ok(guests === '10 10 true', 'the number of guests starts at ten, the fewest a group is (' + guests + ')');
      await page.click('#enquire [type="submit"]');
      ok(!(await sentIt()) && await page.$eval('#f-private-dining-email', el => el.required && !el.validity.valid),
         'the email address is required now: without it the form stays put');
      await page.fill('#f-private-dining-email', 'lan@example.com');
      await page.fill('#f-private-dining-guests', '9');
      await page.click('#enquire [type="submit"]');
      const hint = await page.$eval('#f-private-dining-guests', el => {
        const said = document.getElementById(el.getAttribute('aria-describedby'));
        return said ? said.textContent.trim() + ' → ' + said.querySelector('a').getAttribute('href') : '';
      });
      ok(!(await sentIt()) && /chín khách trở xuống/.test(hint) && hint.endsWith('→ /vi/booking/#book'),
         'nine guests can’t be sent as a group, and the box says, in the page’s language, that nine or fewer book online above (' + hint + ')');
      await page.fill('#f-private-dining-guests', '12');
      await page.click('#enquire [type="submit"]');
      await page.waitForTimeout(300);
      const text = await page.inputValue('#enquire .mailform-done textarea');
      ok(/^Gửi tới: hello@sol\.pizza\nTiêu đề: Private dining — Lan\n/.test(text),
         'the email: to the enquiries inbox, the subject in English with the name (the labels in Vietnamese)');
      ok(/Họ tên: Lan/.test(text) && /Email: lan@example\.com/.test(text) && /Số khách: 12/.test(text) &&
         /Thông tin thêm: Sinh nhật/.test(text) && !/Dịp tổ chức/.test(text),
         'the details in Vietnamese, the empty ones left out');
      ok(await page.evaluate(() => document.querySelector('#enquire .mailform-done').contains(document.activeElement)),
         'after Send the focus moves to what happened, and the copy');
      await page.click('#enquire [type="submit"]');
      const sent = (await events()).filter(e => e[0] === 'enquiry_submit');
      ok(sent.length === 1 && sent[0][1].content_category === 'Private dining',
         'enquiry_submit once per form, as Private dining (' + sent.length + ')');
      await page.evaluate(() => document.addEventListener('click', e => e.preventDefault()));
      await page.click('.footer-news .btn');
      ok((await events()).some(e => e[0] === 'newsletter_signup'), 'newsletter_signup from the footer');
      ok(/^mailto:hello@sol\.pizza\?subject=Newsletter&body=Vui/.test(await page.getAttribute('.footer-news .btn', 'href')),
         'the newsletter email asks, in Vietnamese, to be added');
    }
    await page.goto(base + '/booking/', {waitUntil: 'domcontentloaded'});
    const live = await page.evaluate(() => !!document.querySelector('.book-widget') || document.documentElement.classList.contains('is-open'));
    if (live) console.log('  (online booking or opening day: no opening-week form to check)');
    else ok(await page.isVisible('#f-opening-week-name'), 'before online booking: the opening-week form on /booking/');
    // The Reservations page, top to bottom: the booking box with nothing but its title over
    // the widget, other ways to reach us, groups and private dining, the hours and address
    const title = await page.$$eval('#book > *', els => els.map(e => e.tagName + (e.textContent.trim() ? '' : ' (empty)')).join(' '));
    ok(live ? title === 'P H1' : /^P H1 P$/.test(title), 'the booking box’s title: the eyebrow and “Book a table”' +
       (live ? ', and no line under them' : ', and how to book until the widget is in') + ' (' + title + ')');
    const order = await page.$$eval('#book, .offer.booking, .reach, #groups, #enquire, .booking-visit', els => els.map(e =>
      e.id ? '#' + e.id : '.' + e.className.split(' ').pop()).join(' '));
    ok(order === '#book .booking .reach #groups #enquire .booking-visit', 'the page runs: the booking box, other ways to reach us, groups and ' +
       'private dining with the enquiry form, the hours and address (' + order + ')');
    const group = await page.$('.offer.booking .offer-note a');
    ok(group && (await group.getAttribute('href')) === '/booking/#groups' && /^Ten or more\?/.test(await page.textContent('.offer.booking .offer-note')),
       'ten or more: the line under the widget leads to the group enquiry, further down the page');
    ok((await page.getAttribute('.booking-visit a', 'href')) === '/#visit', 'and the hours and address lead to the home page’s Visit section');
    const site = await (await fetch(base + '/')).text() + await (await fetch(base + '/booking/')).text();
    ok(!/seven or more/i.test(site) && !/bảy (người|khách)/.test(await (await fetch(base + '/vi/booking/')).text()),
       'nowhere does a group start at seven any more');
    await ctx.close();
  }

  console.log('Online booking');
  {
    // With an address in RESDIARY_URL (build/gen.py): each language's booking page has one
    // frame, visible, and ResDiary's first step shows in it. The widget's own frames (Stripe's)
    // sit inside that one, so only the page's direct children count, and of those only ones
    // with an address (on sol.pizza, Cloudflare's bot script adds a hidden blank frame). This
    // loads the first step and presses nothing: Next would hold a real table. A frame that
    // answers and stays blank fails (that's what ?includeJquery=false does); a ResDiary this
    // machine can't reach is only logged.
    const gen = fs.readFileSync(path.resolve(__dirname, '..', 'build', 'gen.py'), 'utf8');
    const address = name => (new RegExp('^' + name + " = '(.*)'", 'm').exec(gen) || [])[1] || '';
    const en = address('RESDIARY_URL'), vi = address('RESDIARY_URL_VI') || en;
    if (!en) console.log('  (RESDIARY_URL is empty: no booking frame to check)');
    for (const [p, url] of en ? [['/booking/', en], ['/vi/booking/', vi]] : []) {
      const {ctx, page} = await visitor({width: 390, height: 844});
      await ctx.addInitScript(consent.store, consent.choice({}, V));
      let status = null;
      const waiting = new Set(), failed = [], errors = [];
      const resdiary = r => /(^|\.)resdiary\.com$/.test(new URL(r.url()).hostname);
      page.on('request', r => { if (resdiary(r)) waiting.add(r); });
      page.on('requestfinished', r => waiting.delete(r));
      page.on('response', r => { if (r.request().isNavigationRequest() && r.url().startsWith(url)) status = r.status(); });
      page.on('requestfailed', r => {
        waiting.delete(r);
        if (resdiary(r) && r.failure().errorText !== 'net::ERR_ABORTED') failed.push(new URL(r.url()).hostname + ' ' + r.failure().errorText);
      });
      page.on('pageerror', e => errors.push(e.message));
      await page.goto(base + p, {waitUntil: 'domcontentloaded'});
      const frame = page.locator('.book-widget iframe');
      const visible = await frame.filter({visible: true}).count();
      const all = await page.locator('.book-widget iframe, iframe[src*="resdiary.com"]').count();
      ok(visible === 1 && all === 1, p + ': one visible booking frame (' + visible + ' visible, ' + all + ' on the page)');
      if (visible) {
        await frame.first().scrollIntoViewIfNeeded();      // it loads lazily
        const shown = await frame.first().contentFrame().getByText('Party size').filter({visible: true}).first()
          .waitFor({timeout: 30000}).then(() => true, () => false);
        const down = shown ? null : failed[0] || (waiting.size && 'no answer from ' + new URL([...waiting][0].url()).hostname) ||
                     (status >= 500 || status === 403 || status === 429 ? 'it answered ' + status : null);
        if (down) console.log('  (' + p + ": ResDiary can't be reached from here, " + down + ': the first step is not checked)');
        else ok(shown, p + ': the frame shows the first step, "Party size"' + (errors.length ? ' (' + errors[0] + ')' : ''));
        const loaded = page.mainFrame().childFrames().map(f => f.url()).filter(u => /^https?:/.test(u));
        ok(down ? loaded.length <= 1 : loaded.length === 1 && loaded[0].startsWith(url), p + ': only that frame loads (' + loaded.join(' ') + ')');
      }
      await ctx.close();
    }
  }

  console.log('Keyboard');
  {
    // The cookie choices, the menu and the enquiry forms work from the keyboard alone
    const {ctx, page} = await visitor({width: 390, height: 844});
    await page.goto(base + '/about/', {waitUntil: 'load'});
    let reached = false;
    for (let i = 0; i < 80 && !reached; i++) {
      await page.keyboard.press('Tab');
      reached = await page.evaluate(() => !!(document.activeElement && document.activeElement.closest('#consent')));
    }
    ok(reached, 'Tab reaches the cookie banner');
    await page.focus('#consent [data-consent="none"]');
    await page.keyboard.press('Enter');
    ok(!(await page.isVisible('#consent')), 'Enter on Reject all closes the banner');
    await page.focus('[data-sheet-open]');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(150);
    const inside = await page.evaluate(() => !!document.activeElement.closest('#navsheet'));
    ok((await page.isVisible('#navsheet')) && inside, 'Enter on the menu button opens the menu, with the focus in it');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(150);
    ok(!(await page.isVisible('#navsheet')) &&
       await page.evaluate(() => document.activeElement.matches('[data-sheet-open]')),
       'Escape closes it, and the focus goes back to the button');
    if (await page.goto(base + '/booking/', {waitUntil: 'domcontentloaded'}).then(() => page.$('#enquire form'))) {
      const soon = new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10);
      await page.focus('#f-private-dining-name');
      await page.keyboard.type('Lan');
      await page.keyboard.press('Tab'); await page.keyboard.type('0900000000');
      await page.keyboard.press('Tab'); await page.keyboard.type('lan@example.com');
      await page.keyboard.press('Tab'); await page.fill('#f-private-dining-date', soon);
      await page.focus('#f-private-dining-guests');                   // (Tab steps through the date's parts)
      await page.keyboard.press('ControlOrMeta+a');                   // over the ten it starts at
      await page.keyboard.type('14');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(300);
      ok(await page.isVisible('#enquire .mailform-done'), 'an enquiry form fills and sends from the keyboard');
    }
    await ctx.close();
  }

  console.log('Pages: events, the home page, 404');
  {
    const {ctx, page} = await visitor({width: 1280, height: 900});
    await ctx.addInitScript(consent.store, consent.choice({}, V));
    const r = await page.goto(base + '/events/', {waitUntil: 'load'});
    const sitemap = await (await fetch(base + '/sitemap.xml')).text();
    if (!eventsPublic) {
      // No Eclipse edition coming up: nothing about events is shown, anywhere
      ok(r.status() === 200 && new URL(page.url()).pathname === '/', 'no edition coming up: /events/ opens the home page');
      const shown = await page.evaluate(() => [...document.querySelectorAll('.next-ev, a[href*="/events/"]')].length);
      ok(shown === 0 && !/\/events\//.test(sitemap), 'no edition coming up: the home page has no events block or link, and the sitemap ' +
         'no /events/ (' + shown + ' on the page)');
    } else {
      // Each edition in the list carries its last night; the check moves the clock past it
      const eds = await page.$$eval('.ev-up[data-ev]', els => els.map(e => e.getAttribute('data-ev')));
      const upNow = await page.$$eval('.ev-up[data-ev]', els => els.filter(e => e.offsetParent).length);
      ok(eds.length > 0 && upNow === eds.length, 'events: what is coming up shows under Coming up (' + upNow + ')');
      ok(/\/events\/<\/loc>/.test(sitemap), 'events: /events/ is in the sitemap while an edition is coming up');
      {
        const home = await ctx.newPage();
        await home.goto(base + '/', {waitUntil: 'load'});
        const next = await home.$$eval('.next-ev', els => els.filter(e => e.offsetParent).map(e => e.getAttribute('data-ev')));
        ok(next.length === 1 && next[0] === eds[0], 'events: the home page shows the next Eclipse, and only that one (' + next.join(' ') + ')');
        await home.close();
      }
      if (eds.length) {
        const ctx2 = await browser.newContext({viewport: {width: 1280, height: 900}});
        await ctx2.route(/googletagmanager|google-analytics|facebook|typekit/, x => x.fulfill({status: 204, body: ''}));
        const later = await ctx2.newPage();
        await later.clock.setFixedTime(new Date('2031-01-01T00:00:00+07:00'));
        await later.goto(base + '/events/', {waitUntil: 'load'});
        const state = await later.evaluate(() => ({
          up: [...document.querySelectorAll('.ev-up[data-ev]')].filter(e => e.offsetParent).length,
          past: [...document.querySelectorAll('.ev-past[data-ev]')].filter(e => e.offsetParent).length,
          none: !!document.querySelector('.ev-none-msg') && !!document.querySelector('.ev-none-msg').offsetParent}));
        ok(state.up === 0 && state.past >= eds.length && state.none,
           'events: once over, an edition moves to Past by itself, and "nothing announced" shows (' + JSON.stringify(state) + ')');
        await later.goto(base + '/', {waitUntil: 'load'});
        ok(!(await later.isVisible('.next-ev')), 'the home page drops the next Eclipse once it is over');
        await ctx2.close();
      }
    }
    // The home page: one long page, its sections one under another, Visit last
    await page.goto(base + '/', {waitUntil: 'load'});
    ok(await page.isVisible('.today'), 'home: the opening date or today\'s hours under the buttons');
    const home = await page.evaluate(() => {
      // what the page shows, top to bottom (an edition that isn't the next one is in the page, not shown)
      const kids = [...document.querySelector('main').children].filter(e => getComputedStyle(e).display !== 'none');
      const below = kids.filter(e => !e.matches('.hero, .band-hero'));          // the hero's photo is part of the first screen
      const name = e => e.id ? '#' + e.id : '.' + (e.querySelector('.home-news') ? 'home-news' : e.className.split(' ')[0]);
      const box = e => e.getBoundingClientRect();
      return {
        order: [kids[0]].concat(below).map(name).join(' '),
        fade: below.every(e => e.classList.contains('reveal')) && !kids[0].classList.contains('reveal'),
        old: document.querySelectorAll('.home-paths, [role="tablist"], [role="tab"]').length,
        stacked: kids.every((e, i) => i === 0 || box(e).top >= box(kids[i - 1]).bottom - 1),
        about: (document.querySelector('.home-about a.link-sc') || {getAttribute: () => ''}).getAttribute('href'),
      };
    });
    // (press quotes and the team join them, each in its place, once their content is in)
    const names = home.order.split(' '), at = n => names.indexOf(n);
    ok(at('.hero') === 0 && at('.home-about') === 1 && at('.home-news') > 1 && names[names.length - 1] === '#visit' &&
       (eventsPublic ? at('.after-dark') > 1 && at('.after-dark') < at('.home-news') : at('.after-dark') < 0),
       'home: the hero, About Sol, ' + (eventsPublic ? 'the next Eclipse, ' : '') + 'the newsletter, then Visit, last (' + home.order + ')');
    ok(home.old === 0 && home.stacked, 'home: no row of section cards, tabs or carousel: the sections sit one under another');
    ok(home.fade, 'home: every section below the hero fades in as it comes into view, the hero never');
    ok(home.about === '/about/', 'home: About Sol leads to the About page, which has no tab');
    const visit = await page.evaluate(() => {
      const v = document.getElementById('visit'), q = s => v.querySelector(s), all = s => [...v.querySelectorAll(s)];
      return {
        hours: all('.hours > div').map(d => d.textContent.replace(/\s+/g, ' ').trim()).join(' / '),
        maps: all('a[href*="google.com/maps/search"]').length + ' ' + all('a[href*="google.com/maps/dir"][data-track="directions_click"]').length,
        reach: all('.book-contact a[data-track]').length,
        know: !!q('#s-gtk') && all('.gtk-items > div').length,
        heading: q('h2').textContent.trim(),
      };
    });
    ok(/Closed/.test(visit.hours) && /Tuesday to Sunday/.test(visit.hours) && visit.maps === '1 1' && visit.reach >= 3 && visit.know >= 1,
       'home: Visit has the hours with the closed day, the address with Open in Google Maps and Directions, the ways to reach us and Good to ' +
       'know (' + visit.hours + '; ' + visit.reach + ' links; ' + visit.know + ' answers)');
    // The map: Google's frame, only once a guest asks for it
    if (!(await page.$('.map-panel[data-map]'))) {
      console.log('  (no map address yet, MAPS_EMBED in build/gen.py: the map panel is not checked)');
    } else {
      const google = [];
      await ctx.route(/google\.com\/maps\/embed/, x => { google.push(x.request().url()); x.fulfill({status: 200, contentType: 'text/html', body: '<p>map</p>'}); });
      await page.reload({waitUntil: 'load'});
      await page.locator('.map-panel').scrollIntoViewIfNeeded();
      await page.waitForTimeout(800);
      const box = () => page.$eval('.map-panel', e => { const r = e.getBoundingClientRect(); return Math.round(r.width) + 'x' + Math.round(r.height) + '@' + Math.round(r.top + scrollY); });
      const before = await box();
      ok(google.length === 0 && (await page.$('.map-panel iframe')) === null, 'the map: nothing comes from Google until a guest asks');
      await page.click('[data-map-show]');
      await page.waitForTimeout(500);
      const frame = await page.$eval('.map-panel iframe', f => ({src: f.getAttribute('src'), title: f.title, focus: document.activeElement === f}));
      ok(google.length === 1 && frame.src === await page.getAttribute('.map-panel', 'data-map') && /^Map: Sol, No 7/.test(frame.title) && frame.focus,
         'the map: “Show the map” loads Google’s frame, titled in the page’s language, with the focus on it (' + frame.title + ')');
      ok((await box()) === before, 'the map: the panel keeps its size and place, so nothing moves (' + before + ')');
    }
    // what search engines read: the restaurant in the page's language
    await page.goto(base + '/vi/', {waitUntil: 'load'});
    const ld = await page.$$eval('script[type="application/ld+json"]', ss => ss.map(x => JSON.parse(x.textContent)));
    const rest = ld.find(x => x['@type'] === 'Restaurant');
    ok(rest && rest.address.addressRegion === 'Hà Nội' && rest.url.endsWith('/vi/') && ld.some(x => x['@type'] === 'WebSite'),
       'structured data: the restaurant in Vietnamese on /vi/, and the site\'s name');
    await page.goto(base + '/menu/wine/', {waitUntil: 'load'});
    const crumbs = await page.$$eval('script[type="application/ld+json"]', ss => ss.map(x => JSON.parse(x.textContent))
      .filter(x => x['@type'] === 'BreadcrumbList').map(x => x.itemListElement.map(i => i.name).join(' › ')));
    ok(crumbs[0] === 'Sol › Menu › Wine list', 'structured data: the breadcrumb (' + crumbs[0] + ')');
    await page.goto(base + '/no-such-page/');
    const paths = await page.$$eval('.paths-404 a', as => as.map(a => a.getAttribute('href')));
    const buttons = await page.$$eval('.page-404 main .actions a', as => as.map(a => a.getAttribute('href')));
    ok(buttons.join(' ') === '/menu/ /booking/' && paths.join(' ') === ['/', '/about/'].concat(eventsPublic ? ['/events/'] : [], ['/#visit', '/jobs/']).join(' '),
       '404: Menu and Reservations as buttons, then the home page, About, ' + (eventsPublic ? 'Events, ' : '') + 'Visit (the home page’s ' +
       'section) and Careers (' + buttons.concat(paths).join(' ') + ')');
    await ctx.close();
  }

  await browser.close();
  if (server) server.close();
  console.log(failures ? failures + ' failed' : 'all passed');
  process.exit(failures ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(1); });
