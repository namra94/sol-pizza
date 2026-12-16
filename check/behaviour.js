// What the guest pages do, in a real browser: the language addresses and the EN · VI
// choice, the cookie banner (and that nothing optional loads before a yes), the
// header, the phone bar, the events, the booking frame, the enquiry form (with the
// Worker stood in for: sent, not sent, a dry run, from the keyboard), that no two
// lines sit together on any page, and that the kitchen and the back office have none
// of it.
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

// What gen.py is set to, for the facts the pages are built from: {ZALO: '…', RESDIARY_URL: '…', …}
function setting() {
  const gen = fs.readFileSync(path.resolve(__dirname, '..', 'build', 'gen.py'), 'utf8');
  return Object.fromEntries([...gen.matchAll(/^([A-Z][A-Z_]+) *= '([^'\r\n]*)'/gm)].map(m => [m[1], m[2]]));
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
  // Every public page, in both languages: the sitemap's, and those kept out of search
  const everyPage = async () => [...(await (await fetch(base + '/sitemap.xml')).text()).matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map(m => new URL(m[1]).pathname)
    .concat(...['', '/vi'].map(l => ['/privacy/', '/jobs/restaurant-accountant', '/login/', '/no-such-page/'].map(p => l + p)));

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
    ok((await page.getAttribute('#consent .consent-text a', 'href')) === '/privacy/#cookies',
       'its Cookie notice link goes to the notice’s part of the privacy page');
    ok(await page.$eval('#consent', b => getComputedStyle(b).borderTopWidth === '1px' && getComputedStyle(b, '::before').content === 'none'),
       'one line along its top, not two');
    ok(await page.evaluate(() => {
      const [all, none, settings] = ['all', 'none', 'settings'].map(w => document.querySelector('#consent [data-consent="' + w + '"]').getBoundingClientRect());
      return all.right === none.left && Math.abs(all.bottom - settings.top) < 0.5 && Math.abs(settings.right - none.right) < 0.5;
    }), 'its three buttons share the lines between them');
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
    // Beside it: Zalo on Vietnamese pages (Call there too without a Zalo number), Call on English
    // ones; neither until online booking is live, when Directions is next (README, "Booking")
    const second = async () => page.$eval('.actionbar .btn-red + a', a => [a.textContent.trim(), a.getAttribute('href'), a.getAttribute('data-track')].join(' '));
    const {ZALO, RESDIARY_URL} = setting(), zalo = await second();
    await page.goto(base + '/menu/');
    const call = await second();
    ok(RESDIARY_URL ? zalo === (ZALO ? 'Zalo https://zalo.me/' + ZALO + ' zalo_click' : 'Gọi tel:+84866161600 call_click') &&
                      call === 'Call tel:+84866161600 call_click' : /^Chỉ đường .* directions_click$/.test(zalo) && /^Directions .* directions_click$/.test(call),
       '…then ' + (RESDIARY_URL ? (ZALO ? 'Zalo' : 'Gọi') + ' on Vietnamese pages and Call on English ones' : 'Directions, until online booking is live') +
       ' (' + zalo + ' | ' + call + ')');
    await page.goto(base + '/vi/menu/');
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
    // Three tabs (the summary of the website review, December 2026), the same in the bar and in
    // the phone's nav sheet, in each language, with the red Book button beside them. The footer
    // lists them first, in the same order, then Events (while public), Careers and Press
    const want = {en: [['Menu', '/menu/'], ['About', '/about/'], ['Reservations', '/booking/']],
                  vi: [['Thực đơn', '/vi/menu/'], ['Giới thiệu', '/vi/about/'], ['Đặt chỗ', '/vi/booking/']]};
    const more = {en: ['/menu/', '/about/', '/booking/'].concat(eventsPublic ? ['/events/'] : [], ['/jobs/', '/press/']),
                  vi: ['/vi/menu/', '/vi/about/', '/vi/booking/'].concat(eventsPublic ? ['/vi/events/'] : [], ['/vi/jobs/', '/vi/press/'])};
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
      ok(book.length === 1 && book[0][1] === want[lang][2][1] + '#book' && book[0][0] === (lang === 'vi' ? 'Đặt bàn' : 'Book'),
         lang + ': and the red Book button stays, to the same page (' + book.map(t => t.join(' ')).join(', ') + ')');
      const footer = (await links('.footer-cols nav a')).map(t => t[1]);
      ok(JSON.stringify(footer.slice(0, more[lang].length)) === JSON.stringify(more[lang]),
         lang + ': the footer lists Menu, About, Reservations, ' + (eventsPublic ? 'Events, ' : '') + 'Careers, Press, then the legal pages (' +
         footer.join(' ') + ')');
      const notices = (await links('.site-footer a')).filter(t => /\/privacy\//.test(t[1]));
      ok(JSON.stringify(notices) === JSON.stringify([lang === 'vi' ? ['Bảo mật & cookie', '/vi/privacy/'] : ['Privacy & cookies', '/privacy/']]) &&
         (await page.$('.site-footer [data-consent-open]')) !== null,
         lang + ': with one link for the notices, beside Cookie settings (' + notices.map(t => t.join(' ')).join(', ') + ')');
      await ctx.close();
    }
    // Which tab is the current one
    const {ctx, page} = await visitor();
    await ctx.addInitScript(consent.store, consent.choice({}, V));
    const current = async p => {
      await page.goto(base + p, {waitUntil: 'domcontentloaded'});
      return page.$$eval('.sitebar .nav-links a[aria-current]', as => as.map(a => a.textContent.trim() + '=' + a.getAttribute('aria-current')).join(' '));
    };
    const marks = [await current('/booking/'), await current('/about/'), await current('/menu/wine/'), await current('/jobs/'), await current('/jobs/waiter/')];
    ok(marks.join(' | ') === 'Reservations=page | About=page | Menu=true |  | ',
       'the current tab: Reservations on /booking/, About on /about/, Menu on the menus, none on the careers pages, which the footer leads to (' +
       marks.join(' | ') + ')');
    await page.goto(base + '/booking/', {waitUntil: 'domcontentloaded'});
    const mark = await page.evaluate(() => {
      const tab = document.querySelector('.sitebar .nav-links a[aria-current]'), line = getComputedStyle(tab, '::after');
      return {foot: tab.getBoundingClientRect().bottom - parseFloat(line.bottom) - document.querySelector('.sitebar').getBoundingClientRect().bottom,
              thick: line.borderBottomWidth, underline: getComputedStyle(tab).textDecorationLine};
    });
    ok(Math.abs(mark.foot) < 0.5 && mark.thick === '3px' && mark.underline === 'none',
       'it is marked on the bar’s own rule, thicker there, with no second line above it (' + JSON.stringify(mark) + ')');
    await page.hover('.sitebar [data-menu-link]');
    ok(await page.isVisible('.sitebar .subnav-drop') &&
       (await page.$eval('.sitebar .nav-links a[aria-current]', a => getComputedStyle(a, '::after').content)) === 'none',
       'and with Food / Wine / Bar open over that rule, no mark is left without it');
    await ctx.close();
  }
  {
    // Visit, private dining and the cookie notice are parts of other pages now. Their old
    // addresses lead to those parts, in the same language, with a 302 for now (src/_redirects).
    const moved = [['/visit-us/', '/#visit'], ['/visit-us', '/#visit'], ['/vi/visit-us/', '/vi/#visit'], ['/visit/', '/#visit'],
                   ['/private-dining/', '/booking/#groups'], ['/private-dining', '/booking/#groups'],
                   ['/vi/private-dining/', '/vi/booking/#groups'],
                   ['/privacy/cookies/', '/privacy/#cookies'], ['/privacy/cookies', '/privacy/#cookies'],
                   ['/vi/privacy/cookies/', '/vi/privacy/#cookies'], ['/vi/privacy/cookies', '/vi/privacy/#cookies']];
    const wrong = [];
    for (const [from, to] of moved) {
      const r = await fetch(base + from, {redirect: 'manual'});
      const where = new URL(r.headers.get('location') || '/nowhere', base);
      if (r.status !== 302 || where.pathname + where.hash !== to) wrong.push(from + ' → ' + r.status + ' ' + where.pathname + where.hash);
    }
    ok(!wrong.length, 'old addresses: /visit-us/ and /visit/ go to the home page’s Visit section, /private-dining/ to the groups part of ' +
       '/booking/, /privacy/cookies/ to the cookie part of /privacy/, each with a 302' + (wrong.length ? ' (' + wrong.join('; ') + ')' : ''));
    const stray = [];
    for (const p of await everyPage()) if (/\/privacy\/cookies/.test(await (await fetch(base + p)).text())) stray.push(p);
    ok(!stray.length, 'and no page mentions the cookie notice’s old address any more' + (stray.length ? ' (' + stray.join(' ') + ')' : ''));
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
                      await lands('/vi/private-dining/', '/vi/booking/', 'groups'), await lands('/booking/#enquire', '/booking/', 'enquire'),
                      await lands('/privacy/cookies/', '/privacy/', 'cookies'), await lands('/privacy/cookies/?lang=vi', '/vi/privacy/', 'cookies')];
    ok(landings.every(l => l.ok), 'and the browser lands on the part itself, below the bar, in the right language (' +
       landings.map(l => l.text).join('; ') + ')');
    // The privacy page: its title and its description (what a shared link shows) are for both notices,
    // and each notice is there under its own title, in each language
    for (const [p, name, both, want] of [
      ['/privacy/', 'Privacy and cookies — Sol', /job applicants.*your browser/, 'Applicant privacy notice | Cookies on sol.pizza'],
      ['/vi/privacy/', 'Bảo mật và cookie — Sol', /ứng viên.*trình duyệt/, 'Thông báo bảo mật dành cho ứng viên | Cookie trên sol.pizza']]) {
      await page.goto(base + p, {waitUntil: 'domcontentloaded'});
      const tab = await page.title();
      const shared = await page.$$eval('meta[name="description"], meta[property="og:description"]', ms => ms.map(m => m.content));
      const titles = await page.$$eval('main h1', hs => hs.map(h => h.textContent.trim()).join(' | '));
      const tables = await page.$$eval('#cookies table', ts => ts.length);
      await page.click('#cookies [data-consent-open]');
      ok(tab === name && shared.length === 2 && shared.every(d => both.test(d)),
         p + ': its title and description are for both notices (' + tab + ': ' + shared[0] + ')');
      ok(titles === want && tables === 3 && await page.isVisible('#consent-settings'),
         p + ': the applicants’ notice, then the cookie notice with its tables and its own Cookie settings button, which opens the choices (' +
         titles + ')');
      await page.reload({waitUntil: 'domcontentloaded'});
    }
    await page.goto(base + '/privacy/#cookies', {waitUntil: 'domcontentloaded'});
    await page.click('.sitebar [data-lang-link="vi"]');
    await page.waitForURL(u => new URL(u).pathname === '/vi/privacy/');
    ok(new URL(page.url()).hash === '#cookies', 'VI, pressed while reading the cookie notice, opens the same notice in Vietnamese (' +
       new URL(page.url()).pathname + new URL(page.url()).hash + ')');
    // ... and only while it is being read: the links follow the address, there and back
    const goes = async hash => {
      await page.waitForFunction(h => location.hash === h, hash);
      await page.waitForTimeout(100);                                  // (the links change just after the address does)
      return page.$$eval('[data-lang-link="vi"]', as => [...new Set(as.map(a => new URL(a.href).pathname + new URL(a.href).hash))].join(' and '));
    };
    const vi = [];
    await page.goto(base + '/booking/', {waitUntil: 'domcontentloaded'});
    vi.push(await goes(''));
    await page.click('main a[href="/booking/#groups"]');
    vi.push(await goes('#groups'));
    await page.goBack({waitUntil: 'commit'});
    vi.push(await goes(''));
    await page.goto(base + '/privacy/#cookies', {waitUntil: 'domcontentloaded'});
    await page.click('#cookies a[href="/privacy/#en"]');
    vi.push(await goes('#en'));
    ok(vi.join(', ') === '/vi/booking/, /vi/booking/#groups, /vi/booking/, /vi/privacy/',
       'EN · VI go to the part being read, and to the top again once it has been left (' + vi.join(', ') + ')');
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
    // each row is a link with its event. Zalo's, WhatsApp's and Messenger's addresses are made
    // from ZALO, WHATSAPP and FACEBOOK (build/gen.py); an empty one has no row. Until online
    // booking is live they are text to copy, and none is a link (README, "Booking").
    const set = setting();
    const WAYS = [['tel:+84866161600', 'call_click']].concat(
      set.ZALO ? [['https://zalo.me/' + set.ZALO, 'zalo_click']] : [], set.WHATSAPP ? [['https://wa.me/' + set.WHATSAPP, 'whatsapp_click']] : [],
      set.FACEBOOK ? [['https://m.me/' + set.FACEBOOK.replace(/\/$/, '').split(/[/=]/).pop(), 'messenger_click']] : [],
      [['mailto:hello@sol.pizza', 'email_click'], ['https://www.instagram.com/solhanoi/', 'instagram_click']]);
    await page.goto(base + '/booking/', {waitUntil: 'domcontentloaded'});
    const tap = !!(await page.$('.book-widget'));
    for (const [p, list] of [['/booking/', '.reach .book-contact'], ['/', '#visit .book-contact']]) {
      await page.goto(base + p, {waitUntil: 'domcontentloaded'});
      await page.evaluate(() => document.addEventListener('click', e => e.preventDefault()));
      const rows = await page.$$eval(list + ' > div', ds => ds.map(d => {
        const a = d.querySelector('dd a');
        return a ? [d.querySelector('dt').textContent.trim(), a.getAttribute('href'), a.getAttribute('data-track')] : [d.querySelector('dt').textContent.trim()];
      }));
      if (!tap) {
        ok(rows.length === 3 && rows.every(r => !r[1]), p + ': before online booking, the phone, the email and Instagram are text to ' +
           'copy, not links (' + rows.map(r => r[0] + (r[1] ? ' a link' : '')).join(', ') + ')');
        continue;
      }
      ok(JSON.stringify(rows.map(r => r.slice(1))) === JSON.stringify(WAYS), p + ': ' + rows.length + ' ways to reach us, each a link to its ' +
         'own place with its own event (' + rows.map(r => r[0] + ' ' + (r[1] || 'no link') + ' ' + (r[2] || '')).join(', ') + ')');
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
      // The form posts to the Worker (POST /api/enquiry). Here the check stands in for
      // the Worker, to see what the page sends and what it does with each answer; the
      // Worker's own part is checked without a browser (enquiry.js). So nothing in this
      // file ever sends a real enquiry, whatever address it runs against.
      let asked = [], answer = {status: 200, body: {ok: true}};
      const stub = p => p.route('**/api/enquiry', async route => {
        const req = route.request();
        let body = null;
        try { body = JSON.parse(req.postData() || 'null'); } catch (e) { /* not JSON */ }
        asked.push({method: req.method(), type: req.headers()['content-type'] || '', body});
        if (answer === 'offline') return route.abort('failed');
        if (answer.wait) await new Promise(r => setTimeout(r, answer.wait));
        await route.fulfill({status: answer.status, contentType: 'application/json', body: JSON.stringify(answer.body)});
      });
      await stub(page);
      const form = '#enquire form[data-enquiry]';
      const gone = () => page.isVisible('#enquire .enquiry-done');
      const press = async () => { await page.click(form + ' [type="submit"]'); await page.waitForTimeout(250); };
      ok((await page.textContent(form + ' [type="submit"] .enquiry-go')) === 'Gửi yêu cầu' && await page.isHidden(form + ' .enquiry-going'),
         'the button says Send enquiry (Gửi yêu cầu)');
      await press();
      ok(!(await gone()) && !asked.length, 'a form with empty required fields stays put, and nothing is sent');
      const soon = new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10);
      await page.fill('#f-private-dining-name', 'Lan');
      await page.fill('#f-private-dining-phone', '0900000000');
      await page.fill('#f-private-dining-date', soon);
      await page.fill('#f-private-dining-notes', 'Sinh nhật');
      const guests = await page.$eval('#f-private-dining-guests', el => [el.value, el.min, el.required].join(' '));
      ok(guests === '10 10 true', 'the number of guests starts at ten, the fewest a group is (' + guests + ')');
      await press();
      ok(!(await gone()) && !asked.length && await page.$eval('#f-private-dining-email', el => el.required && !el.validity.valid),
         'the email address is required: without it the form stays put');
      await page.fill('#f-private-dining-email', 'lan@example,com');
      await press();
      ok(!asked.length && await page.$eval('#f-private-dining-email', el => !el.validity.valid),
         'an email address typed with a comma (gmail,com) is caught before anything is sent');
      await page.fill('#f-private-dining-email', 'lan@example.com');
      await page.fill('#f-private-dining-guests', '9');
      await press();
      const hint = await page.$eval('#f-private-dining-guests', el => {
        const said = document.getElementById(el.getAttribute('aria-describedby'));
        return said ? said.textContent.trim() + ' → ' + said.querySelector('a').getAttribute('href') : '';
      });
      ok(!(await gone()) && !asked.length && /chín khách trở xuống/.test(hint) && hint.endsWith('→ /vi/booking/#book'),
         'nine guests can’t be sent as a group, and the box says, in the page’s language, that nine or fewer book online above (' + hint + ')');
      const day = await page.$eval('#f-private-dining-date', el => el.min + ' ' + el.max);
      const hanoi = new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);
      ok(day.startsWith(hanoi + ' ') && day.slice(11) > soon, 'the date runs from today in Hanoi to two years on (' + day + ')');
      await page.fill('#f-private-dining-guests', '12');

      // It didn't go: the Worker says no, or can't be reached
      answer = {status: 502, body: {error: 'chat'}};
      await press();
      const sentAs = asked[0] || {};
      const wanted = {kind: 'private-dining', lang: 'vi', name: 'Lan', phone: '0900000000', email: 'lan@example.com', date: soon,
                      guests: 12, occasion: '', budget: '', notes: 'Sinh nhật', topic: ''};
      ok(asked.length === 1 && sentAs.method === 'POST' && /^application\/json/.test(sentAs.type) &&
         JSON.stringify(Object.entries(sentAs.body || {}).sort()) === JSON.stringify(Object.entries(wanted).sort()),
         'pressing Send posts the fields to the Worker as JSON: the form, the page’s language, every box, the number of guests as a ' +
         'number, the trap empty (' + JSON.stringify(sentAs.body) + ')');
      const failed = await page.evaluate(() => {
        const f = document.querySelector('#enquire form'), box = f.querySelector('.enquiry-fail');
        const shown = e => !!(e && e.offsetParent !== null);
        const mail = box.querySelector('[data-enquiry-mail]');
        return {
          box: shown(box), said: shown(box.querySelector('.enquiry-fail-any')) ? box.querySelector('.enquiry-fail-any').textContent : '',
          limit: shown(box.querySelector('.enquiry-fail-limit')), form: shown(f.querySelector('.enquiry-fields')),
          done: shown(f.nextElementSibling), name: f.querySelector('[name="name"]').value, notes: f.querySelector('[name="notes"]').value,
          call: (box.querySelector('a[href^="tel:"]') || {}).href || '', mail: mail ? mail.getAttribute('href') : '',
          ways: box.querySelector('.enquiry-ways').textContent,
          zalo: [document.querySelector('.reach a[data-track="zalo_click"]'), box.querySelector('a[data-track="zalo_click"]')]
            .map(a => a ? a.getAttribute('href') : ''),
          tap: !!document.querySelector('.reach a[href^="tel:"]'),      // contact is a tap away (online booking is live)
          copy: box.querySelector('textarea').value, focus: box.contains(document.activeElement),
          button: f.querySelector('[type="submit"]').getAttribute('aria-disabled'),
        };
      });
      ok(failed.box && /chưa được gửi đi/.test(failed.said) && /vẫn còn nguyên/.test(failed.said) && !failed.done,
         'when it doesn’t go, the form says so plainly, in the page’s language, and never that it was sent');
      ok(failed.form && failed.name === 'Lan' && failed.notes === 'Sinh nhật' && failed.button === 'false',
         'what was typed stays, and the button is ready to try again');
      ok((failed.tap ? failed.call === 'tel:+84866161600' : !failed.call) && /\+84 866 161 600/.test(failed.ways) &&
         failed.mail.startsWith('mailto:hello@sol.pizza?subject=Private%20dining%20%E2%80%94%20Lan&body=') &&
         failed.mail.includes(encodeURIComponent('Số khách: 12')),
         'with the hotline and the address to write to' + (failed.tap ? ' as links' : ' (the hotline as text, as on the rest ' +
         'of the page until online booking is live)') + '; the email link carries the message');
      ok(failed.zalo[0] === failed.zalo[1], failed.zalo[0] ? 'and Zalo, as a link, the one the page’s other ways to reach us use'
         : 'and no Zalo link until there is a Zalo number, here as on the rest of the page');
      ok(/^Họ tên: Lan\n/.test(failed.copy) && /Email: lan@example\.com/.test(failed.copy) && /Số khách: 12/.test(failed.copy) &&
         /Thông tin thêm: Sinh nhật/.test(failed.copy) && !/Dịp tổ chức/.test(failed.copy),
         'and the message ready to copy: the details under the page’s own labels, the empty ones left out');
      ok(failed.focus, 'the focus moves to what happened, so a screen reader reads it');
      answer = 'offline';
      await press();
      ok(await page.isVisible('#enquire .enquiry-fail-any') && !(await gone()), 'with no connection: the same, and what was typed stays');
      answer = {status: 429, body: {error: 'limit'}};
      await press();
      ok(await page.isVisible('#enquire .enquiry-fail-limit') && !(await page.isVisible('#enquire .enquiry-fail-any')) && !(await gone()),
         'too many from one address: it says that this one wasn’t sent and to reach us another way, not to try again');
      ok(!(await events()).some(e => e[0] === 'enquiry_submit'), 'no enquiry_submit for an enquiry that didn’t go');

      // The Worker finds a field wrong that the browser let through: that field says so
      answer = {status: 400, body: {error: 'invalid', field: 'email'}};
      await press();
      const marked = await page.evaluate(() => {
        const el = document.querySelector('#f-private-dining-email');
        return {said: el.validationMessage, focus: document.activeElement === el,
                box: document.querySelector('#enquire .enquiry-fail').hidden};
      });
      await page.fill('#f-private-dining-email', 'lan@example.com');
      ok(/kiểm tra lại địa chỉ email/.test(marked.said) && marked.focus && marked.box && !(await gone()) &&
         await page.$eval('#f-private-dining-email', el => el.validity.valid),
         'a field the Worker turns down says so itself, with the focus on it, until it is changed (' + marked.said + ')');

      // It goes: while it does the button says so, and a second press sends nothing more
      asked = [];
      answer = {status: 200, body: {ok: true}, wait: 700};
      await page.click(form + ' [type="submit"]');
      await page.waitForTimeout(150);
      const going = await page.evaluate(() => {
        const f = document.querySelector('#enquire form'), b = f.querySelector('[type="submit"]');
        return {busy: f.getAttribute('aria-busy'), off: b.getAttribute('aria-disabled'),
                says: [...b.children].filter(s => !s.hidden).map(s => s.textContent).join(''),
                heard: f.querySelector('.enquiry-status').textContent, focus: document.activeElement === b};
      });
      await page.$eval(form + ' [type="submit"]', b => b.click());      // a second press, while the first is on its way
      ok(going.busy === 'true' && going.off === 'true' && /^Đang gửi/.test(going.says) && /^Đang gửi/.test(going.heard) && going.focus,
         'while it goes: the button says Sending (and a screen reader hears it), and keeps the focus (' + going.says + ')');
      await page.waitForSelector('#enquire .enquiry-done:not([hidden])', {timeout: 5000}).catch(() => {});
      // (the page scrolls the confirmation into view, smoothly: look once it has stopped)
      for (let y = -1, i = 0; i < 30; i++) {
        await page.waitForTimeout(150);
        const now = await page.evaluate(() => Math.round(scrollY));
        if (now === y) break;
        y = now;
      }
      const went = await page.evaluate(() => {
        const f = document.querySelector('#enquire form'), box = f.nextElementSibling;
        const shown = e => !!(e && e.offsetParent !== null);
        const r = box.getBoundingClientRect();
        return {form: shown(f), box: shown(box), said: shown(box.querySelector('.enquiry-done-sent')) ? box.querySelector('.enquiry-done-sent').textContent : '',
                preview: shown(box.querySelector('.enquiry-done-preview')), focus: document.activeElement === box.querySelector('.enquiry-done-sent'),
                seen: r.top >= 8 && r.bottom <= innerHeight - 8, at: Math.round(r.top) + '–' + Math.round(r.bottom) + ' of ' + innerHeight};
      });
      ok(asked.length === 1, 'pressing Send twice sends one enquiry (' + asked.length + ')');
      ok(!went.form && went.box && /Cảm ơn bạn/.test(went.said) && /đã được gửi đi/.test(went.said) && !went.preview,
         'sent: the form gives way to the confirmation, in the page’s language');
      ok(/sớm liên hệ/.test(went.said) && !/\d/.test(went.said), 'which promises only that we’ll be in touch soon: no day, no hour');
      ok(went.focus && went.seen, 'the focus moves to it and it is on screen, clear of the window’s edges, so nobody misses it (' +
         went.at + ' px)');
      const sent = (await events()).filter(e => e[0] === 'enquiry_submit');
      ok(sent.length === 1 && sent[0][1].content_category === 'Private dining' && sent[0][1].enquiry_type === 'private-dining',
         'enquiry_submit fires once, when it has gone, as Private dining (' + sent.length + ')');
      await page.evaluate(() => document.addEventListener('click', e => e.preventDefault()));
      await page.click('.footer-news .btn');
      ok((await events()).some(e => e[0] === 'newsletter_signup'), 'newsletter_signup from the footer');
      ok(/^mailto:hello@sol\.pizza\?subject=Newsletter&body=Vui/.test(await page.getAttribute('.footer-news .btn', 'href')),
         'the newsletter email asks, in Vietnamese, to be added');

      // A dry run (a Preview, or wrangler dev): the page never says "sent"
      const fill = async p => {
        await p.fill('#f-private-dining-name', 'Lan');
        await p.fill('#f-private-dining-phone', '0900000000');
        await p.fill('#f-private-dining-email', 'lan@example.com');
        await p.fill('#f-private-dining-date', soon);
        await p.fill('#f-private-dining-guests', '12');
      };
      const preview = async p => p.evaluate(() => {
        const box = document.querySelector('#enquire .enquiry-done'), shown = e => !!(e && e.offsetParent !== null);
        return {said: shown(box.querySelector('.enquiry-done-preview')) ? box.querySelector('.enquiry-done-preview').textContent : '',
                sent: shown(box.querySelector('.enquiry-done-sent')), message: shown(box.querySelector('pre')) ? box.querySelector('pre').textContent : ''};
      });
      await page.goto(base + '/booking/', {waitUntil: 'domcontentloaded'});
      await fill(page);
      answer = {status: 200, body: {ok: true, dry_run: true, message: '📩 GROUP ENQUIRY\nName: Lan'}};
      await press();
      const dry = await preview(page);
      ok(/^Preview: nothing was sent\./.test(dry.said) && !dry.sent && dry.message === '📩 GROUP ENQUIRY\nName: Lan' &&
         !(await events()).some(e => e[0] === 'enquiry_submit'),
         'a dry run says “Preview: nothing was sent”, shows the message the team would get, and fires no enquiry_submit');
      // On a Preview the Worker itself is there, with no secrets: one real dry run, end
      // to end. Never on sol.pizza, where an enquiry would reach the team.
      if (/\.workers\.dev$/.test(new URL(base).hostname)) {
        await page.unroute('**/api/enquiry');
        await page.goto(base + '/booking/', {waitUntil: 'domcontentloaded'});
        await fill(page);
        await page.fill('#f-private-dining-notes', 'TEST <users/all> https://example.com');
        await page.click(form + ' [type="submit"]');
        await page.waitForSelector('#enquire .enquiry-done:not([hidden]), #enquire .enquiry-fail:not([hidden])', {timeout: 20000}).catch(() => {});
        const real = await preview(page);
        ok(/^Preview: nothing was sent\./.test(real.said) && /^📩 GROUP ENQUIRY\nName: Lan\n/.test(real.message) &&
           real.message.includes('Notes: TEST ‹users/all› https: //example. com') && real.message.includes('\nLanguage: English\n'),
           'on this Preview, through the Worker itself: a dry run, with the message as the team would get it (nothing was sent)');
      } else {
        console.log('  (not a Preview: the Worker’s own dry run is not tried here; enquiry.js checks the Worker)');
      }
    }
    await page.goto(base + '/booking/', {waitUntil: 'domcontentloaded'});
    const live = await page.evaluate(() => !!document.querySelector('.book-widget') || document.documentElement.classList.contains('is-open'));
    if (live) console.log('  (online booking or opening day: no opening-week form to check)');
    else {
      ok(await page.isVisible('#f-opening-week-name'), 'before online booking: the opening-week form on /booking/');
      // It sends the way the group enquiry does (the Worker stood in for again: nothing is sent)
      let sentAs = null;
      await page.unroute('**/api/enquiry');
      await page.route('**/api/enquiry', route => {
        try { sentAs = JSON.parse(route.request().postData()); } catch (e) { sentAs = null; }
        return route.fulfill({status: 200, contentType: 'application/json', body: '{"ok":true}'});
      });
      await page.fill('#f-opening-week-name', 'Lan');
      await page.fill('#f-opening-week-phone', '0900000000');
      await page.fill('#f-opening-week-guests', '4');
      await page.fill('#f-opening-week-night', 'Friday, about 7pm');
      await page.click('form[data-enquiry="opening-week"] [type="submit"]');
      await page.waitForTimeout(300);
      const wanted = {kind: 'opening-week', lang: 'en', name: 'Lan', phone: '0900000000', email: '', guests: 4,
                      night: 'Friday, about 7pm', notes: '', topic: ''};
      ok(sentAs && JSON.stringify(Object.entries(sentAs).sort()) === JSON.stringify(Object.entries(wanted).sort()) &&
         await page.isVisible('form[data-enquiry="opening-week"] + .enquiry-done .enquiry-done-sent'),
         'and it sends the way the group enquiry does: to the Worker, as opening-week, then the confirmation (' +
         JSON.stringify(sentAs) + ')');
    }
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
    const en = setting().RESDIARY_URL, vi = setting().RESDIARY_URL_VI || en;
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
      // (the Worker is stood in for here too: nothing is sent)
      let posts = 0;
      await page.route('**/api/enquiry', route => {
        posts++;
        return route.fulfill({status: 200, contentType: 'application/json', body: '{"ok":true}'});
      });
      const soon = new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10);
      await page.focus('#f-private-dining-name');
      await page.keyboard.type('Lan');
      await page.keyboard.press('Tab'); await page.keyboard.type('0900000000');
      await page.keyboard.press('Tab'); await page.keyboard.type('lan@example.com');
      await page.keyboard.press('Tab'); await page.fill('#f-private-dining-date', soon);
      await page.focus('#f-private-dining-guests');                   // (Tab steps through the date's parts)
      await page.keyboard.press('ControlOrMeta+a');                   // over the ten it starts at
      await page.keyboard.type('14');
      // On from there to the button: the link under the guests, the three optional boxes,
      // then Send. The box no guest sees sits between them and takes no stop.
      const stops = [];
      for (let i = 0; i < 5; i++) {
        await page.keyboard.press('Tab');
        stops.push(await page.evaluate(() => document.activeElement.name || document.activeElement.type || document.activeElement.tagName));
      }
      ok(stops.join(' ') === 'A occasion budget notes submit', 'Tab goes on through the optional boxes to Send, and never into the box ' +
         'no guest sees (' + stops.join(' ') + ')');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(400);
      const landed = await page.evaluate(() => {
        const box = document.querySelector('#enquire .enquiry-done');
        return !box.hidden && box.contains(document.activeElement);
      });
      ok(posts === 1 && landed, 'an enquiry form fills and sends from the keyboard, and the focus lands on the confirmation');
    }
    await ctx.close();
  }

  console.log('Single lines');
  {
    // Arman wants no double lines (December 2026): where two would meet with nothing but paper
    // between them, there is one. This measures the lines on every public page, those across it
    // and the upright ones, on a phone and a laptop:
    //   a rule: an edge drawn across a part of the page that isn't a closed box
    //   a box's edge, unless the box is filled (a red button, a form's white field)
    //   an underline: a link's own
    // Two rules with nothing between them, however far apart (up to 130px: the space before the
    // footer is 120), two boxes one right under the other or side by side, a box right under a
    // rule (or over one), and an underline right above either are double lines. Only borders can
    // be measured, so a line drawn any other way (a ::before or ::after, an outline, a shadow) is
    // reported as it is: the one there should be is the current tab's mark, on the bar's own rule.
    const doubled = () => {
      const clear = c => /rgba\(.*, 0\)|transparent/.test(c), paper = getComputedStyle(document.body).backgroundColor;
      const drawn = (s, side) => parseFloat(s['border' + side + 'Width']) > 0 && s['border' + side + 'Style'] !== 'none' &&
                                 !clear(s['border' + side + 'Color']);
      const name = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : e.classList.length ? '.' + [...e.classList].join('.') : '');
      const across = [], upright = [], things = [], out = [];            // a line: p0 to p1 thick, q0 to q1 long
      const layer = e => { for (; e; e = e.parentElement) if (getComputedStyle(e).position === 'fixed') return e; return null; };
      for (const e of document.body.querySelectorAll('*')) {
        const s = getComputedStyle(e), r = e.getBoundingClientRect();
        if (s.visibility === 'hidden' || !r.width || !r.height) continue;
        for (const p of ['::before', '::after']) {
          const q = getComputedStyle(e, p);
          if (q.content === 'none' || q.content === 'normal' || e.matches('.sitebar .nav-links a[aria-current]')) continue;
          if (drawn(q, 'Top') || drawn(q, 'Bottom') || (parseFloat(q.height) <= 3 && parseFloat(q.width) >= 30 && !clear(q.backgroundColor))) {
            out.push(name(e) + p + ' draws a line');
          }
        }
        if (s.boxShadow !== 'none' || (s.outlineStyle !== 'none' && !e.matches('.gated'))) out.push(name(e) + ' has an outline or a shadow');
        const own = layer(e), filled = s.backgroundImage !== 'none' || !(clear(s.backgroundColor) || s.backgroundColor === paper);
        const sides = drawn(s, 'Left') || drawn(s, 'Right');
        if (/^(img|svg|iframe|input|textarea)$/i.test(e.tagName) || (sides && filled)) { things.push({own, r}); continue; }
        const kind = sides ? 'box' : e.tagName === 'A' || /^inline/.test(s.display) ? 'underline' : 'rule';
        const wide = {own, e, kind, q0: r.left, q1: r.right}, tall = {own, e, kind, q0: r.top, q1: r.bottom};
        if (drawn(s, 'Top')) across.push({...wide, p0: r.top, p1: r.top + parseFloat(s.borderTopWidth)});
        if (drawn(s, 'Bottom')) across.push({...wide, p0: r.bottom - parseFloat(s.borderBottomWidth), p1: r.bottom});
        if (drawn(s, 'Left')) upright.push({...tall, p0: r.left, p1: r.left + parseFloat(s.borderLeftWidth)});
        if (drawn(s, 'Right')) upright.push({...tall, p0: r.right - parseFloat(s.borderRightWidth), p1: r.right});
      }
      for (let n, w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); (n = w.nextNode());) {
        if (!n.data.trim() || !n.parentElement.offsetParent || n.parentElement.closest('.visually-hidden')) continue;
        const range = document.createRange(), own = layer(n.parentElement);
        range.selectNodeContents(n);
        for (const r of range.getClientRects()) things.push({own, r});
      }
      const far = {'rule rule': 130, 'box box': 45, 'rule box': 45, 'box rule': 45, 'underline rule': 20, 'underline box': 20};
      for (const [lines, p0, p1, q0, q1] of [[across, 'top', 'bottom', 'left', 'right'], [upright, 'left', 'right', 'top', 'bottom']]) {
        for (const a of lines) for (const b of lines) {
          const gap = b.p0 - a.p1, from = Math.max(a.q0, b.q0), to = Math.min(a.q1, b.q1);
          if (a.e === b.e || a.own !== b.own || gap < 0 || !(gap <= far[a.kind + ' ' + b.kind]) || to - from < 30) continue;
          if (things.some(t => t.own === a.own && t.r[p1] > a.p1 + 1 && t.r[p0] < b.p0 - 1 && t.r[q1] > from && t.r[q0] < to)) continue;
          out.push(name(a.e) + ' and ' + name(b.e) + ', ' + Math.round(gap) + 'px' + (lines === upright ? ' side by side' : ''));
        }
      }
      return [...new Set(out)];
    };
    const found = [], pages = await everyPage();
    for (const width of [390, 1280]) {
      for (const [list, first] of [[pages, false], [['/', '/vi/'], true]]) {                   // then a first visit, the cookie banner up
        const {ctx, page} = await visitor({width, height: 900});
        if (!first) await ctx.addInitScript(consent.store, consent.choice({}, V));
        for (const p of list) {
          await page.goto(base + p, {waitUntil: 'domcontentloaded'});      // (not 'load': that waits for ResDiary)
          // the sections that fade in, where they end up
          await page.addStyleTag({content: '.reveal { transform: none !important; transition: none !important; }'});
          for (const d of await page.evaluate(doubled)) found.push(p + ' at ' + width + (first ? ', first visit' : '') + ': ' + d);
        }
        await ctx.close();
      }
    }
    ok(pages.length > 20 && !found.length, 'no two lines with nothing between them, on ' + pages.length + ' pages at a phone’s width and ' +
       'a laptop’s, nor in the cookie banner' + (found.length ? ' (' + found.join('; ') + ')' : ''));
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
    ok(home.about === '/about/', 'home: About Sol leads to the About page');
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
    const {FACEBOOK} = setting();
    if (FACEBOOK) {
      ok(rest.sameAs.includes(FACEBOOK) && (await page.$$eval('.site-footer a', as => as.map(a => a.getAttribute('href')))).includes(FACEBOOK),
         'the Facebook page is in the structured data and in the footer (' + FACEBOOK + ')');
    }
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
