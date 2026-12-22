// What the guest pages do, in a real browser: the language addresses and the EN · VI
// choice, the cookie banner (and that nothing optional loads before a yes), the
// header, the phone bar, each role closing at its own time, the events, the Reservations
// page and its booking frame, the newsletter's form (this check answers POST /api/newsletter
// itself: serve.js has no Worker, and nothing is ever saved on a real site), that no two
// lines sit together on any page, the menus' room on a phone, and that the kitchen and the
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

// What gen.py is set to, for the facts the pages are built from: {ZALO: '…', RESDIARY_URL: '…', …}
function setting() {
  const gen = fs.readFileSync(path.resolve(__dirname, '..', 'build', 'gen.py'), 'utf8');
  return Object.fromEntries([...gen.matchAll(/^([A-Z][A-Z_]+) *= '([^'\r\n]*)'/gm)].map(m => [m[1], m[2]]));
}

// The ways to reach us, as Contact us on the Reservations page gives them once online booking is
// live (reach_rows() in gen.py): where each row's link leads, and its event. Zalo's, WhatsApp's and
// Messenger's addresses are made from ZALO, WHATSAPP and FACEBOOK; an empty one has no row.
function ways() {
  const set = setting();
  return [['tel:+84866161600', 'call_click']].concat(
    set.ZALO ? [['https://zalo.me/' + set.ZALO, 'zalo_click']] : [], set.WHATSAPP ? [['https://wa.me/' + set.WHATSAPP, 'whatsapp_click']] : [],
    set.FACEBOOK ? [['https://m.me/' + set.FACEBOOK.replace(/\/$/, '').split(/[/=]/).pop(), 'messenger_click']] : [],
    [['mailto:hello@sol.pizza', 'email_click'], ['https://www.instagram.com/solhanoi/', 'instagram_click']]);
}

// The roles on /jobs/ and when each closes, from build/jobs-data.json: its own "closes", or the
// round's. null is open until filled.
const JOBS = require('../build/jobs-data.json');
const ROLES = JOBS.roles.filter(r => r.listed !== false).map(r => ({slug: r.slug,
  closes: 'closes' in r ? r.closes && Date.parse(r.closes) : Date.parse(JOBS.round.closes)}));
const openAt = (role, time) => role.closes === null || time <= role.closes;

// The Worker's own code (worker/index.js and everything it imports, its JSON included), to ask it
// something here with no server: check/worker.js loads it.
const {load: theWorker} = require('./worker.js');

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
  {
    // What people send us is read on pages of the same shell, each place behind a password of its
    // own: the email list at /newsletter-list/. The same holds: no banner, phone bar, new header
    // or analytics, noindex, nothing wider than a small phone, no /vi/ copy. And a tile on
    // /backoffice/ leads there and says it has its own password (here, where the pages are files;
    // on a Preview or sol.pizza the back office shows its sign-in page first).
    const pages = ['/newsletter-list/', '/newsletter-list/login/'];
    const found = [], bare = [], indexed = [], wide = [], analytics = [], copies = [];
    for (const lang of ['en', 'vi']) {
      const {ctx, page, tools} = await visitor({width: 360, height: 740});
      await ctx.addInitScript(l => localStorage.setItem('sol-lang', l), lang);
      for (const p of pages) {
        const r = await page.goto(base + p, {waitUntil: 'load'});
        await page.waitForTimeout(300);
        const where = p + ' (' + lang + ')';
        if (r.status() === 200 && new URL(page.url()).pathname.startsWith(pages[0]) &&
            await page.evaluate(() => document.documentElement.lang) === lang) found.push(where);
        if ((await page.$('#consent')) || (await page.$('.actionbar')) || (await page.$('.sitebar'))) bare.push(where);
        if (!/noindex/.test((await page.getAttribute('meta[name="robots"]', 'content')) || '')) indexed.push(where);
        if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) wide.push(where);
      }
      analytics.push(...tools);
      if (lang === 'vi') for (const p of pages) if ((await page.goto(base + '/vi' + p)).status() !== 404) copies.push('/vi' + p);
      if (server) {
        await page.goto(base + '/backoffice/', {waitUntil: 'load'});
        const tile = await page.evaluate(() => { const a = document.querySelector('.office-tile[href="/newsletter-list/"]'); return a ? a.innerText.replace(/\s+/g, ' ').trim() : ''; });
        ok(/(its own password|mật khẩu riêng)\.$/.test(tile), 'the back office (' + lang + '): a tile leads to the email list and says it has its own password (' + tile + ')');
      }
      await ctx.close();
    }
    ok(found.length === pages.length * 2 && !copies.length, 'the email list: its page and its sign-in page are in the build, in both languages, with no /vi/ copy (' +
       found.length + ' of 4' + (copies.length ? '; ' + copies.join(' ') : '') + ')');
    ok(!bare.length && !indexed.length && !analytics.length && !wide.length, 'the email list: no banner, phone bar, new header or analytics, noindex, and it fits a ' +
       '360px phone in English and Vietnamese' + (bare.concat(indexed, wide).length ? ' (' + bare.concat(indexed, wide).join(' ') + ')' : ''));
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
    // Each role closes at its own instant (ROLES, above). A role's page has its Apply buttons
    // while it is open, and the closed note and the phone bar (Book) after; its card on /jobs/
    // closes with it, and only that card. Built after the instant, they are closed as they come;
    // built before, a script closes them then (tested on the clock both sides). A role open until
    // it is filled never closes, and while any role is open, so are the lead on /jobs/, "Build it
    // with us" on /about/ and "Want to work with us?" on the home page.
    const sample = ROLES.find(r => r.slug === 'pizza-chef'), pages = [sample].concat(ROLES.filter(r => r.closes === null));
    const builtClosed = /<html[^>]*class="[^"]*round-closed/.test(await (await fetch(base + '/jobs/pizza-chef/')).text());
    for (const when of builtClosed ? [Date.now()] : [sample.closes - 3600e3, sample.closes + 3600e3]) {
      const time = builtClosed ? 'built after the Pizza Chef closed: ' : 'an hour ' + (when < sample.closes ? 'before' : 'after') + ' the Pizza Chef closes: ';
      const {ctx, page} = await visitor({width: 390, height: 844});
      await ctx.addInitScript(consent.store, consent.choice({}, V));
      await page.clock.setFixedTime(new Date(when));
      for (const role of pages) {
        await page.goto(base + '/jobs/' + role.slug + '/');
        const bar = await page.isVisible('.actionbar'), apply = await page.locator('.apply-btn:visible').count(),
              note = await page.locator('.round-note:visible').count();
        ok(openAt(role, when) ? !bar && apply > 0 && note === 0 : bar && apply === 0 && note === 1,
           time + '/jobs/' + role.slug + '/ has ' + (openAt(role, when) ? 'Apply, and no phone bar or closed note' :
           'the closed note and the phone bar, and no Apply button') + ' (' + apply + ' Apply)');
      }
      await page.goto(base + '/jobs/');
      const cards = await page.$$eval('.role', els => els.map(e => e.id.replace('role-', '') + ': ' +
        ['.apply-btn', '.round-note'].map(s => [...e.querySelectorAll(s)].some(x => x.offsetParent) ? s : '').join('')).sort().join(', '));
      ok(cards === ROLES.map(r => r.slug + ': ' + (openAt(r, when) ? '.apply-btn' : '.round-note')).sort().join(', '),
         time + 'on /jobs/, each role still open has its Apply button, and each closed one says so instead (' + cards + ')');
      const hiring = ROLES.some(r => openAt(r, when)), calls = [await page.isVisible('.page-lead .round-live')];
      for (const [p, call] of [['/about/', '[aria-labelledby="s-join"]'], ['/', '.home-jobs']]) {
        await page.goto(base + p);
        calls.push(await page.isVisible(call));
      }
      ok(calls.every(c => c === hiring), time + (hiring ? 'a role is open, so /jobs/, /about/ and the home page say we’re hiring' :
         'no role is open, so /jobs/, /about/ and the home page don’t say we’re hiring') + ' (' + calls.join(' ') + ')');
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
    const marks = [await current('/booking/'), await current('/about/'), await current('/menu/wine/'), await current('/jobs/'), await current('/jobs/pizza-chef/')];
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
    const moved = [['/visit-us/', '/booking/#visit'], ['/visit-us', '/booking/#visit'], ['/vi/visit-us/', '/vi/booking/#visit'],
                   ['/vi/visit-us', '/vi/booking/#visit'], ['/visit/', '/booking/#visit'], ['/visit', '/booking/#visit'],
                   ['/vi/visit/', '/vi/booking/#visit'], ['/vi/visit', '/vi/booking/#visit'],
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
    ok(!wrong.length, 'old addresses: /visit-us/ and /visit/ go to the Visit part of /booking/, /private-dining/ to its groups part, ' +
       '/privacy/cookies/ to the cookie part of /privacy/, each with a 302' + (wrong.length ? ' (' + wrong.join('; ') + ')' : ''));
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
    const landings = [await lands('/visit-us/', '/booking/', 'visit'), await lands('/visit/?lang=vi', '/vi/booking/', 'visit'),
                      await lands('/booking/#delivery', '/booking/', 'delivery'),
                      await lands('/booking/#contact', '/booking/', 'contact'), await lands('/vi/booking/#contact', '/vi/booking/', 'contact'),
                      await lands('/vi/private-dining/', '/vi/booking/', 'groups'),
                      await lands('/privacy/cookies/', '/privacy/', 'cookies'), await lands('/privacy/cookies/?lang=vi', '/vi/privacy/', 'cookies')];
    ok(landings.every(l => l.ok), 'and the browser lands on the part itself, below the bar, in the right language (' +
       landings.map(l => l.text).join('; ') + ')');
    // On the Reservations page, the "contact us" in a line of text (under the booking form, which is
    // there with the widget; "Eight or more?"; Groups and private dining) leads to Contact us, which
    // lands the same way: its heading below the bar, in the upper half of the window
    const pressed = [];
    for (const p of ['/booking/', '/vi/booking/']) {
      await page.goto(base + p, {waitUntil: 'domcontentloaded'});
      for (const sel of ['.book-fallback a', '.offer-note a', '#groups .section-intro a']) {
        if (!(await page.$(sel))) continue;
        await page.evaluate(() => { history.replaceState(null, '', location.pathname); scrollTo(0, 0); });
        await page.click(sel);
        await page.waitForTimeout(300);
        pressed.push(await page.evaluate(where => {
          const h = document.getElementById('s-contact'), bar = document.querySelector('.sitebar');
          const top = h ? Math.round(h.getBoundingClientRect().top) : null, under = Math.round(bar.getBoundingClientRect().bottom);
          return {ok: location.hash === '#contact' && top !== null && top >= under && top < innerHeight / 2,
                  text: where + ' → ' + location.hash + (top === null ? ', no Contact us' : ', its heading ' + top + 'px down, the bar ends at ' + under)};
        }, p + ' ' + sel));
      }
    }
    ok(pressed.length >= 4 && pressed.every(x => x.ok), 'each “contact us” on the Reservations page leads to Contact us, its heading clear of the bar (' +
       pressed.map(x => x.text).join('; ') + ')');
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
    await page.evaluate(() => { location.hash = '#groups'; });         // as a link to that part would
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
    // A link to another part of the Reservations page isn't a booking (the 404 page has both; the
    // footer's link names no event of its own, so it is site.js that tells them apart)
    await page.goto(base + '/no-such-page/', {waitUntil: 'load'});
    await page.evaluate(() => document.addEventListener('click', e => e.preventDefault()));
    const booked = async sel => { const n = (await events()).filter(e => e === 'book_click').length; await page.click(sel);
                                  return (await events()).filter(e => e === 'book_click').length - n; };
    const counts = [await booked('.paths-404 a[href="/booking/#visit"]'), await booked('.footer-cols a[href="/booking/"]')];
    await page.goto(base + '/booking/', {waitUntil: 'domcontentloaded'});
    await page.evaluate(() => document.addEventListener('click', e => e.preventDefault()));
    counts.push(await booked('.sitebar [data-lang-link="vi"]'));
    ok(counts.join() === '0,1,0', 'book_click from a link to the booking page, not from one to its Visit section, nor from VI on the page itself (' +
       counts.join(', ') + ')');
    // The ways to reach us, in Contact us on the Reservations page (#contact): each row is a link
    // with its event (ways(), above). Until online booking is live they are text to copy, and none
    // is a link (README, "Booking").
    const WAYS = ways();
    await page.goto(base + '/booking/', {waitUntil: 'domcontentloaded'});
    const tap = !!(await page.$('.book-widget'));
    for (const [p, list] of [['/booking/', '#contact .book-contact'], ['/vi/booking/', '#contact .book-contact']]) {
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

  console.log('Reservations and the newsletter');
  {
    const {ctx, page} = await visitor({width: 390, height: 844});
    await ctx.addInitScript(consent.store, consent.choice({analytics: true}, V));
    const events = () => page.evaluate(() => (window.dataLayer || []).filter(e => e[0] === 'event').map(e => e[1]));
    const set = setting(), WAYS = ways();
    // A group is eight or more, and books with us, not online (the summary of the website review,
    // December 2026); seven or fewer book online. There is no form on the page, and no line sends by
    // email. The ways to reach us are in one place, Contact us (#contact), after Delivery and before
    // Visit: the lines that gave them before (under the booking form, and in Groups and private
    // dining) say "contact us" and lead there, and nothing else between the header and the footer
    // names or opens one. Delivery is the restaurant's own, within 3 km, ordered by phone or message
    // ("call us or send us a message", with no link: Contact us is next): no fee, hours, minimum
    // order or delivery app is decided, so none is named. Visit is the page's last section.
    const soon = set.SITE_STATE === 'preopening';
    const SAYS = {
      en: {title: 'Book a table', contact: 'Contact us', group: 'Eight or more? Contact us.', trouble: 'Trouble with the booking form? Contact us.',
           groups: 'For groups of eight or more and private dining, please contact us.', eight: /eight or more/,
           other: /\b((six|seven|nine|ten) or more|(six|eight|nine|ten) or fewer)\b/i,
           delivery: ['We deliver within 3 km of the restaurant', ', from the day we open', '. To order, call us or send us a message.'],
           hours: /^Monday ?Closed \/ Tuesday to Sunday ?[\d.]+[ap]m–[\d.]+[ap]m$/, menu: ['Delivery within 3 km of the restaurant', ', from the day we open', ': to order, call us or send us a message.']},
      vi: {title: 'Đặt bàn', contact: 'Liên hệ', group: 'Nhóm từ tám khách trở lên? Hãy liên hệ với chúng tôi.',
           trouble: 'Không đặt được qua biểu mẫu? Hãy liên hệ với chúng tôi.',
           groups: 'Với nhóm từ tám khách trở lên hoặc tiệc riêng, vui lòng liên hệ với chúng tôi.', eight: /tám khách/,
           other: /(sáu|bảy|chín|mười) (khách|người) trở lên|(sáu|tám|chín|mười) (khách|người) trở xuống/i,
           delivery: ['Chúng tôi giao hàng trong bán kính 3 km quanh nhà hàng', ', kể từ ngày khai trương',
                      '. Để đặt món, bạn cứ gọi điện hoặc nhắn tin cho chúng tôi.'],
           hours: /^Thứ Hai ?Đóng cửa \/ Thứ Ba đến Chủ Nhật ?\d\d:\d\d – \d\d:\d\d$/,
           menu: ['Giao hàng trong bán kính 3 km quanh nhà hàng', ', kể từ ngày khai trương',
                  ': để đặt món, bạn cứ gọi điện hoặc nhắn tin cho chúng tôi.']},
    };
    for (const [lang, p] of [['en', '/booking/'], ['vi', '/vi/booking/']]) {
      const r = await page.goto(base + p, {waitUntil: 'domcontentloaded'});      // (not 'load': that waits for ResDiary)
      if (r.status() !== 200 || !(await page.$('.page-booking'))) {
        console.log('  (no ' + p + ' in this build: not checked)');
        continue;
      }
      const say = SAYS[lang];
      const at = await page.evaluate(() => {
        const main = document.querySelector('main'), text = e => e ? e.textContent.replace(/\s+/g, ' ').trim() : '';
        // each link in a part: where it leads, and its event if it names one
        const links = sel => [...document.querySelectorAll(sel + ' a')].map(a => a.getAttribute('href') + (a.hasAttribute('data-track') ? ' ' + a.getAttribute('data-track') : ''));
        // Between the header and the footer (main: this page has no phone bar), what opens a phone,
        // a chat or a mail app, and, outside Contact us, what names a number, an app or the address
        const contact = document.getElementById('contact'), shown = main.cloneNode(true);
        shown.querySelectorAll('script, style, template').forEach(e => e.remove());
        const rest = shown.cloneNode(true);
        rest.querySelectorAll('#contact').forEach(e => e.remove());
        const opens = /^(tel|sms|mailto):|^https:\/\/((www|api)\.)?(zalo\.me|wa\.me|m\.me|whatsapp\.com|messenger\.com|facebook\.com|instagram\.com)\//i;
        return {
          live: !!document.querySelector('.book-widget'), open: document.documentElement.classList.contains('is-open'),
          title: [...document.querySelectorAll('#book > *')].map(e => e.tagName).join(' '), h1: text(document.querySelector('#book h1')),
          over: (w => !!w && w.parentElement.firstElementChild === w && document.querySelector('#book').closest('.wrap').nextElementSibling.contains(w))(
            document.querySelector('.book-widget')),
          trouble: text(document.querySelector('.book-fallback')), troubleLinks: links('.book-fallback'),
          group: text(document.querySelector('.offer-note')), groupLinks: links('.offer-note'),
          groups: text(document.querySelector('#groups .section-intro p:last-child')), groupsLinks: links('#groups .section-intro'),
          fields: main.querySelectorAll('form, input, textarea, select, #enquire').length,
          mail: [...main.querySelectorAll('a[href^="mailto:"]')].map(a => (a.closest('#contact') ? 'contact ' : '') + a.getAttribute('href')),
          said: text(main) + ' ' + [...document.querySelectorAll('meta[name="description"], meta[property="og:description"]')].map(m => m.content).join(' '),
          described: document.querySelector('meta[name="description"]').content,
          order: [...document.querySelectorAll('#book, .offer.booking, [aria-labelledby="s-terms"], #groups, #delivery, #contact, #visit')]
            .map(e => e.id ? '#' + e.id : e.className === 'prose-section' ? 'terms' : '.' + e.className.split(' ').pop()).join(' '),
          last: main.lastElementChild.id,
          contactH: text(document.querySelector('#contact h2')), rows: contact ? [...contact.querySelectorAll('.book-contact dt')].map(text) : [],
          apps: [...main.querySelectorAll('a[href]')].filter(a => opens.test(a.getAttribute('href')))
            .map(a => (contact && contact.contains(a) ? '' : 'outside Contact us: ') + a.getAttribute('href')),
          named: text(rest).match(/866\s?161\s?600|@sol\.pizza|@solhanoi|\b(zalo|whatsapp|messenger|facebook|instagram)\b/gi) || [],
          once: ['hello@sol.pizza', '@solhanoi'].map(w => text(shown).split(w).length - 1).join(),
          // (what shows: before opening and once open can both be in the page)
          delivery: document.querySelector('#delivery .section-intro p:last-child').innerText.replace(/\s+/g, ' ').trim(),
          deliveryLinks: links('#delivery'), deliverySays: text(document.querySelector('#delivery')),
          hours: [...document.querySelectorAll('#visit .hours > div')].map(text).join(' / '),
          maps: ['search', 'dir'].map(k => document.querySelectorAll('#visit a[href*="google.com/maps/' + k + '"]').length).join(' '),
          directions: (document.querySelector('#visit a[href*="google.com/maps/dir"]') || document.body).getAttribute('data-track'),
          reach: document.querySelectorAll('#visit .book-contact, #visit a[href^="tel:"], #visit a[href^="mailto:"]').length,
          know: document.querySelectorAll('#visit .gtk-items > div').length, knowTitle: !!document.querySelector('#visit #s-gtk'),
        };
      });
      ok(at.h1 === say.title && (at.live ? at.title === 'P H1' && at.over : /^P H1 P$/.test(at.title)), p + ': over the booking box, its title and no ' +
         'line about how to book' + (at.live ? ', then the widget' : ' but the one until the widget is in') + ' (' + at.title + ': ' + at.h1 + ')');
      if (at.live) {
        ok(at.trouble === say.trouble && at.troubleLinks.join() === '#contact',
           p + ': trouble with the booking form: contact us, a link to Contact us (' + at.trouble + ' ' + at.troubleLinks.join(', ') + ')');
      }
      ok(at.group === say.group && at.groupLinks.join() === '#contact', p + ': eight or more: contact us, a link to Contact us (' + at.group + ' ' +
         at.groupLinks.join(', ') + ')');
      ok(at.groups === say.groups && at.groupsLinks.join() === '#contact', p + ': groups and private dining: contact us, a link to Contact us (' +
         at.groups + ' ' + at.groupsLinks.join(', ') + ')');
      const other = at.said.match(say.other);
      ok(say.eight.test(at.described) && !other, p + ': a group starts at eight, in the page and its description, and at no other ' +
         'number (' + (other ? other[0] : at.described) + ')');
      ok(at.fields === 0 && JSON.stringify(at.mail) === (at.live ? '["contact mailto:hello@sol.pizza"]' : '[]'),
         p + ': no form on the page, and no line that sends by email: the one address is in Contact us (' + at.mail.join(', ') + ')');
      ok(at.order.replace(' terms', '') === '#book .booking #groups #delivery #contact #visit' && at.last === 'visit',
         p + ': the page runs: the booking box, groups and private dining, delivery, Contact us, then Visit, last (' + at.order + ')');
      // The phone, each app and the email address: a row each in Contact us, and nowhere else between the
      // header and the footer (the number shows again in Zalo's and WhatsApp's rows: the hotline is on both)
      const rows = at.live ? WAYS.length : 3;
      ok(at.contactH === say.contact && at.rows.length === rows && new Set(at.rows).size === rows &&
         at.apps.join(' ') === (at.live ? WAYS.map(w => w[0]).join(' ') : '') && !at.named.length && at.once === '1,1',
         p + ': Contact us has ' + (at.live ? 'the phone, each app and the email address, a row each' : 'the phone, the email address and Instagram, ' +
         'a row each, as text to copy') + ', and nothing else on the page names one or opens a phone, chat or mail app (' + at.contactH + ': ' +
         at.rows.join(', ') + (at.named.length ? '; also ' + at.named.join(', ') : '') +
         (at.apps.some(a => a.startsWith('outside')) ? '; ' + at.apps.filter(a => a.startsWith('outside')).join(', ') : '') + ')');
      ok(at.delivery === say.delivery.filter((x, i) => i !== 1 || (soon && !at.open)).join('') && !at.deliveryLinks.length &&
         !/\d/.test(at.deliverySays.replace(/3 km/g, '')) && !/grab|shopee|\bfee\b|phí|minimum|tối thiểu/i.test(at.deliverySays),
         p + ': delivery, how far and how to order, with no link of its own (Contact us is next), and no fee, hours, minimum order or app (' +
         at.delivery + ')');
      ok(say.hours.test(at.hours) && at.maps === '1 1' && at.directions === 'directions_click' && at.reach === 0 && at.knowTitle === at.know > 0,
         p + ': Visit has the hours with the closed day and the address with Open in Google Maps and Directions, not the ways to reach us again, and ' +
         'Good to know only with something in it (' + at.hours + '; ' + at.know + ' answers)');
      // Each "contact us" looks like the page's other links in a line, red and underlined, and pressing
      // it sends no event (the rows in Contact us send theirs: Events, above)
      const lines = (at.live ? ['.book-fallback a'] : []).concat('.offer-note a', '#groups .section-intro a');
      await page.evaluate(() => document.addEventListener('click', e => e.preventDefault()));
      const before = await events();
      for (const sel of lines) await page.click(sel);
      const sent = (await events()).slice(before.length);
      const plain = await page.$$eval(lines.join(', '), as => as.filter(a => {
        const s = getComputedStyle(a); return s.color === getComputedStyle(a.parentElement).color || !(parseFloat(s.borderBottomWidth) > 0);
      }).map(a => a.parentElement.className + ' ' + a.textContent));
      ok(!sent.length && !plain.length, p + ': each “contact us” looks like a link and sends no event of its own (' +
         (sent.concat(plain).join('; ') || lines.length + ' links, red and underlined, nothing sent') + ')');
      // The menus say it too, in one line under Good to know
      const menus = [];
      for (const m of ['/menu/', '/menu/wine/', '/menu/bar/']) {
        await page.goto(base + (lang === 'vi' ? '/vi' : '') + m, {waitUntil: 'domcontentloaded'});
        menus.push(await page.$$eval('.good-to-know li', (ls, line) => ls.filter(l => l.innerText.replace(/\s+/g, ' ').trim() === line).length,
                                     say.menu.filter((x, i) => i !== 1 || (soon && !at.open)).join('')));
      }
      ok(menus.join() === '1,1,1', lang + ': each menu’s Good to know says how far we deliver, ' + (soon && !at.open ? 'from the day we open, ' : '') +
         'and how to order (' + menus.join(', ') + ')');
    }
    // The map, in Visit: Google's frame, only once a guest asks for it
    await page.setViewportSize({width: 1280, height: 900});
    await page.goto(base + '/booking/', {waitUntil: 'domcontentloaded'});
    if (!(await page.$('.map-panel[data-map]'))) {
      console.log('  (no map address yet, MAPS_EMBED in build/gen.py: the map panel is not checked)');
    } else {
      const google = [];
      await ctx.route(/google\.com\/maps\/embed/, x => { google.push(x.request().url()); x.fulfill({status: 200, contentType: 'text/html', body: '<p>map</p>'}); });
      await page.reload({waitUntil: 'domcontentloaded'});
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
    // The booking form is ResDiary's, in its frame. A page for guests has one form of its own, the
    // newsletter's (in its footer; on the home page, in the page): an email box, its button and the
    // trap. Nothing else on a page asks for anything, but the cookie choices and the site password's
    // sign-in page. (So no two forms can ask for an email address under different rules.)
    const asking = [];
    for (const p of (await everyPage()).filter(x => !/\/login\/$/.test(x))) {
      await page.goto(base + p, {waitUntil: 'domcontentloaded'});
      const found = await page.evaluate(() => {
        const ours = e => !e.closest('#consent');
        const forms = [...document.querySelectorAll('form')].filter(ours), news = forms.filter(f => f.matches('form[data-newsletter]'));
        return {
          forms: forms.length, news: news.length,
          stray: [...document.querySelectorAll('input, textarea, select')].filter(e => ours(e) && !e.closest('form[data-newsletter]')).length,
          boxes: news.length === 1 ? [...news[0].querySelectorAll('input, textarea, select, button')].map(e => e.tagName.toLowerCase() + ' ' + e.type + ' ' + e.name).join(', ') : '',
          where: news.length === 1 ? (news[0].closest('.site-footer') ? 'footer' : news[0].closest('main') ? 'main' : 'elsewhere') : '',
        };
      });
      const home = /^\/(vi\/)?$/.test(p);
      if (found.forms !== 1 || found.news !== 1 || found.stray || found.boxes !== 'input email email, button submit , input text topic' ||
          found.where !== (home ? 'main' : 'footer')) asking.push(p + ' ' + JSON.stringify(found));
    }
    ok(!asking.length, 'each page for guests has one form of its own and no more: the newsletter’s, with an email box, its button and the trap, in ' +
       'the footer (on the home page, in the page); the booking form is ResDiary’s' + (asking.length ? ' (' + asking.join('; ') + ')' : ''));
    // The address the old enquiry form posted to: the Worker answers 404, as for any address it
    // doesn't know. Here its own code says so; on a Preview or sol.pizza, the Worker itself does.
    const post = {method: 'POST', headers: {'Content-Type': 'application/json', Origin: server ? 'https://sol.pizza' : base}, body: '{"kind":"private-dining"}'};
    const gone = server ? await (await theWorker()).fetch(new Request('https://sol.pizza/api/enquiry', post), {}) : await fetch(base + '/api/enquiry', post);
    ok(gone.status === 404, 'nothing takes an enquiry any more: POST /api/enquiry answers 404 (' + gone.status + ')');
    // The newsletter's form, in every footer but the home page's (which has it in the page): one
    // email address, posted to the Worker, and the form says plainly whether it was saved. Here the
    // check answers POST /api/newsletter itself, as the Worker would in each case (check/forms.js
    // proves the Worker's side), so nothing is ever saved, even on sol.pizza.
    const posts = [];
    let answer = null, hold = 0;
    await page.route('**/api/newsletter', async route => {
      posts.push(route.request().postDataJSON());
      if (hold) await new Promise(done => setTimeout(done, hold));
      if (answer) await route.fulfill(answer); else await route.abort();
    });
    const says = (status, body) => ({status, contentType: 'application/json; charset=utf-8', body: JSON.stringify(body)});
    const news = () => page.evaluate(() => {
      const form = document.querySelector('form[data-newsletter]'), box = form.querySelector('input[type="email"]'), at = document.activeElement;
      return {
        line: form.querySelector('.news-line').textContent.trim(), marked: box.getAttribute('aria-invalid') === 'true', typed: box.value,
        shown: !form.hidden && !!form.offsetParent, button: [...form.querySelectorAll('button span')].filter(s => !s.hidden).map(s => s.textContent).join(''),
        done: [...form.parentNode.querySelectorAll('[data-news-done]')].filter(e => !e.hidden).map(e => e.getAttribute('data-news-done') + ': ' + e.textContent.trim()).join(' | '),
        focus: at === box ? 'the box' : at.getAttribute('data-news-done') || at.tagName,
      };
    });
    const sent = async () => (await events()).filter(e => e === 'newsletter_signup').length;
    const send = async address => { await page.fill('#news-email', address); await page.click('.news-form button'); await page.waitForTimeout(250); return news(); };
    const VI = {
      invalid: 'Địa chỉ email này có vẻ chưa đúng. Bạn vui lòng kiểm tra lại.',
      failed: 'Rất tiếc, đăng ký của bạn chưa được gửi đi, nên bạn chưa có tên trong danh sách. Bạn vui lòng thử lại, hoặc viết cho chúng tôi qua hello@sol.pizza.',
      limit: 'Rất tiếc, đã có quá nhiều lượt đăng ký từ kết nối này. Bạn vui lòng thử lại vào ngày mai, hoặc viết cho chúng tôi qua hello@sol.pizza.',
      saved: 'saved: Cảm ơn bạn. Bạn đã có tên trong danh sách nhận tin của Sol.',
      preview: 'preview: Đây là bản xem trước của trang web: địa chỉ của bạn chưa được lưu.',
    };
    await page.setViewportSize({width: 390, height: 844});
    await page.goto(base + '/vi/jobs/', {waitUntil: 'load'});
    const start = await page.evaluate(() => {
      const form = document.querySelector('.footer-news form[data-newsletter]'), box = form.querySelector('input[type="email"]'), button = form.querySelector('button');
      return {
        label: form.querySelector('label[for="' + box.id + '"]').textContent.trim(), outlined: button.className,
        button: [...button.querySelectorAll('span')].filter(s => !s.hidden).map(s => s.textContent).join(''),
        under: Math.round(button.getBoundingClientRect().top - box.getBoundingClientRect().bottom), track: button.hasAttribute('data-track'),
        note: form.querySelector('.news-note').textContent.trim(), nojs: getComputedStyle(form.parentNode.querySelector('.news-nojs')).display,
        trap: (t => t.getBoundingClientRect().right < 0 && t.tabIndex === -1 && !!t.closest('[aria-hidden="true"]'))(form.querySelector('[name="topic"]')),
      };
    });
    ok(start.label === 'Địa chỉ email của bạn' && start.button === 'Đăng ký' && start.outlined === 'btn btn-outline btn-sm' && start.under >= 0 && !start.track &&
       start.note === 'Khi đăng ký, bạn đồng ý để Sol (Công ty TNHH Aurelian) gửi cho bạn những tin này qua email. Muốn ngừng nhận tin, hãy viết cho chúng tôi qua hello@sol.pizza.' &&
       start.nojs === 'none' && start.trap,
       'the newsletter, in a footer: one email box, labelled, its outlined button under it on a phone, the consent under them, and a trap no guest sees (' +
       start.label + ' · ' + start.button + ')');
    let n = await send('nguyễn@example.com');
    const plus = await send('+84912345678@example.com');
    ok(n.line === VI.invalid && n.marked && n.focus === 'the box' && plus.line === VI.invalid && posts.length === 0 && n.shown,
       'not an address (an accent from a Vietnamese keyboard; a + first): the line under the box says so in words, the box keeps the focus, and nothing is sent (' +
       n.line + ')');
    await page.fill('#news-email', 'lan');
    ok((await news()).line === '', 'typing in the box again takes that line away');
    answer = says(400, {error: 'invalid', field: 'email'});
    n = await send('lan@example.com');
    answer = says(429, {error: 'limit'});
    const limit = await send('lan@example.com');
    answer = says(503, {error: 'not set up'});
    const off = await send('lan@example.com');
    answer = null;                                    // the connection drops
    const dropped = await send('lan@example.com');
    ok(n.line === VI.invalid && limit.line === VI.limit && off.line === VI.failed && dropped.line === VI.failed && dropped.typed === 'lan@example.com' &&
       dropped.shown && dropped.button === 'Đăng ký' && !dropped.done && posts.length === 4 && (await sent()) === 0,
       'refused by the Worker, too many from this connection, not set up, or no connection: the line says which, what was typed stays, and no event is ' +
       'sent (' + [n.line, limit.line, off.line].map(l => l.slice(0, 24) + '…').join(' / ') + ')');
    answer = says(200, {ok: true, dry_run: true});
    n = await send('lan@example.com');
    ok(n.done === VI.preview && !n.shown && n.focus === 'preview' && (await sent()) === 0,
       'on a Preview, which keeps nothing: the form gives way to a line that says so, and no event is sent (' + n.done + ')');
    // Saved: two quick taps send one request, and the event goes once, when it is saved
    await page.goto(base + '/vi/jobs/', {waitUntil: 'load'});
    posts.length = 0;
    answer = says(200, {ok: true});
    hold = 600;
    await page.fill('#news-email', '  Lan.Nguyen@Example.com ');
    const tap = () => page.evaluate(() => document.querySelector('.news-form button').click());
    await page.evaluate(() => { const b = document.querySelector('.news-form button'); b.click(); b.click(); });
    await page.waitForTimeout(150);
    const going = await news();
    await tap();
    const early = await sent();
    await page.waitForTimeout(900);
    n = await news();
    hold = 0;
    ok(going.button === 'Đang gửi…' && early === 0 && posts.length === 1 &&
       JSON.stringify(posts[0]) === JSON.stringify({email: 'lan.nguyen@example.com', lang: 'vi', page: '/vi/jobs/', topic: ''}),
       'while it goes the button says so, three taps send one request, and it carries the address in lower case, the page’s language and the page (' +
       JSON.stringify(posts[0]) + ')');
    const told = await page.evaluate(() => JSON.stringify(window.dataLayer || []) + ' ' + location.href);
    ok(n.done === VI.saved && !n.shown && n.focus === 'saved' && (await sent()) === 1 && !/lan\.nguyen|example\.com/i.test(told),
       'saved: the form gives way to “you’re on the list”, which takes the focus; newsletter_signup is sent once, then and not on the press, and ' +
       'the address goes into no event and not into the address bar (' + n.done + ')');
    // The home page has it in the page, with the red button beside the box on a laptop
    await page.setViewportSize({width: 1280, height: 900});
    await page.goto(base + '/', {waitUntil: 'load'});
    const home = await page.evaluate(() => {
      const form = document.querySelector('main .home-news form[data-newsletter]'), box = form.querySelector('input[type="email"]').getBoundingClientRect(),
            button = form.querySelector('button'), b = button.getBoundingClientRect();
      return {beside: b.left >= box.right && Math.abs(b.top - box.top) < 2 && Math.abs(b.height - box.height) < 2, cls: button.className,
              footer: document.querySelectorAll('.site-footer form').length};
    });
    posts.length = 0;
    n = await send('guest@example.com');
    ok(home.beside && home.cls === 'btn btn-red' && home.footer === 0 && n.done === 'saved: Thank you. You’re on the list.' && posts[0].lang === 'en' && posts[0].page === '/',
       'the home page: the same form in the page, not in the footer, its red button beside the box and as tall, and it says so in English (' + n.done + ')');
    // Without JavaScript there is no form: a line gives the address to write to
    {
      const plain = await browser.newContext({javaScriptEnabled: false, viewport: {width: 390, height: 844}});
      const still = await plain.newPage();
      await still.goto(base + '/vi/menu/', {waitUntil: 'domcontentloaded'});
      const got = await still.evaluate(() => { const s = document.querySelector('.footer-news'), a = s.querySelector('.news-nojs a'); return {
        form: getComputedStyle(s.querySelector('form')).display, line: s.querySelector('.news-nojs').textContent.trim(), href: a.getAttribute('href')}; }).catch(() => null);
      // (a page without scripts can't be asked anything by one: read it instead)
      const html = got ? '' : await still.content();
      ok(got ? got.form === 'none' && got.line === 'Để đăng ký, hãy viết cho chúng tôi qua hello@sol.pizza.' && /^mailto:hello@sol\.pizza\?subject=Newsletter&body=Vui/.test(got.href)
             : /class="news-nojs">Để đăng ký, hãy viết cho chúng tôi qua <a href="mailto:hello@sol\.pizza\?subject=Newsletter&amp;body=Vui/.test(html),
         'without JavaScript: no form, and a line with the address to write to, which opens the email the button used to');
      await plain.close();
    }
    // The Worker's side of it, asked once in a way that can save nothing: an address that isn't one.
    // Here its own code answers; on a Preview or sol.pizza, the Worker itself does.
    const junk = {method: 'POST', headers: {'Content-Type': 'application/json', Origin: server ? 'https://sol.pizza' : base},
                  body: JSON.stringify({email: 'not an address', lang: 'en', page: '/', topic: ''})};
    const refused = server ? await (await theWorker()).fetch(new Request('https://sol.pizza/api/newsletter', junk), {}) : await fetch(base + '/api/newsletter', junk);
    const why = await refused.json().catch(() => ({}));
    ok(refused.status === 400 && why.error === 'invalid' && why.field === 'email', 'POST /api/newsletter is answered by the Worker, which refuses what isn’t an ' +
       'address (' + refused.status + ' ' + JSON.stringify(why) + ')');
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
    // The cookie choices and the menu work from the keyboard alone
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

  console.log('The menus');
  {
    // Nothing about children, on any page for guests (the summary of the website review). The
    // careers pages are about something else, and so is the line on alcohol and under-18s
    const about = [];
    for (const p of (await everyPage()).filter(x => !/\/(jobs|privacy)\//.test(x))) {
      const said = /\bchild(ren)?\b|\bkids?\b|high chair|trẻ em|trẻ nhỏ|các bé|ghế ăn/i.exec((await (await fetch(base + p)).text()).replace(/<script[\s\S]*?<\/script>/g, ''));
      if (said) about.push(p + ': ' + said[0]);
    }
    ok(!about.length, 'no page for guests says anything about children' + (about.length ? ' (' + about.join('; ') + ')' : ''));
    // Easy to read on a phone (website review: "too little leading, items too close together"):
    // the space between two dishes plainly more than the space inside one, descriptions of 15px
    // or more with room for Vietnamese accents, clear space over each section, long names and
    // details that wrap inside the page, and tabs a thumb can hit. On screen: paper is tighter
    // on purpose (site.css, print).
    const tight = [], said = [];
    for (const width of [360, 390, 430, 1280]) {
      const {ctx, page} = await visitor({width, height: 900});
      await ctx.addInitScript(consent.store, consent.choice({}, V));
      for (const p of ['/menu/', '/menu/wine/', '/menu/bar/', '/vi/menu/', '/vi/menu/wine/', '/vi/menu/bar/']) {
        await page.goto(base + p, {waitUntil: 'load'});
        await page.evaluate(() => document.fonts.ready);
        const m = await page.evaluate(() => {
          const all = (s, r) => [...(r || document).querySelectorAll(s)], box = e => e.getBoundingClientRect(), least = a => Math.min(...a);
          const between = [], inside = [], past = [];
          for (const ul of all('.menu-grid')) {
            const lis = all('li', ul);
            for (const [i, li] of lis.entries()) {
              const under = all('.item-desc, .item-price', li)[0];
              if (under) inside.push(box(under).top - box(all('.item-name', li)[0]).bottom);
              // (the next in its column by order, not by place: one printed over another is less than no space)
              const next = lis.slice(i + 1).find(x => Math.abs(box(x).left - box(li).left) < 2);
              if (next) between.push(box(next).top - box(li).bottom);
              const text = document.createRange();
              text.selectNodeContents(li);
              if ([...text.getClientRects()].some(r => r.right > box(ul).right + 1)) past.push(all('.item-name', li)[0].textContent.trim());
            }
          }
          const desc = all('.item-desc').map(e => getComputedStyle(e));
          return {
            between: least(between), inside: Math.max(...inside), closest: least(inside), size: least(desc.map(s => parseFloat(s.fontSize))),
            names: least(all('.item-name').map(e => parseFloat(getComputedStyle(e).lineHeight) / parseFloat(getComputedStyle(e).fontSize))),
            leading: least(desc.map(s => parseFloat(s.lineHeight) / parseFloat(s.fontSize))),
            over: least(all('.menu-section').map(s => box(s).top - box(s.previousElementSibling).bottom)),
            tabs: least(all('.subnav-static a').map(a => box(a).height)), past, sideways: document.documentElement.scrollWidth > innerWidth,
          };
        });
        const good = m.between >= 5 * m.inside && m.closest >= 4 && m.names >= 1.3 && m.size >= 15 && m.leading >= 1.55 && m.over >= 2 * m.between &&
                     m.tabs >= 44 && !m.past.length && !m.sideways;
        if (!good) tight.push(p + ' at ' + width + ' ' + JSON.stringify(m));
        if (p === '/menu/') said.push(width + ': ' + m.between + 'px between dishes, ' + m.inside + ' inside one, ' + m.over + ' over a section, text ' +
                                      m.size + 'px, tabs ' + m.tabs + 'px');
      }
      await ctx.close();
    }
    ok(!tight.length, 'Food, Wine and Bar in both languages, on three phones and a laptop: room between dishes and over sections, nothing past the ' +
       'edge, tabs at least 44px tall (' + (tight.length ? tight.join('; ') : said.join('; ')) + ')');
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
    // The home page: one long page, its sections one under another, the newsletter last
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
        jobs: [...document.querySelectorAll('.home-jobs a')].map(a => a.getAttribute('href') + ' ' + a.className).join(', '),
      };
    });
    // (press quotes and the team join them, each in its place, once their content is in)
    const names = home.order.split(' '), at = n => names.indexOf(n);
    ok(at('.hero') === 0 && at('.home-about') === 1 && at('.home-news') > 1 && names.slice(at('.home-news') + 1).every(n => n === '.wrap') &&
       (eventsPublic ? at('.after-dark') > 1 && at('.after-dark') < at('.home-news') : at('.after-dark') < 0),
       'home: the hero, About Sol, ' + (eventsPublic ? 'the next Eclipse, ' : '') + 'then the newsletter, last; Visit is on the Reservations page (' +
       home.order + ')');
    const hiring = ROLES.some(r => openAt(r, Date.now()));
    ok(hiring ? at('.home-jobs') > at('.home-about') && at('.home-jobs') === at('.home-news') - 1 && home.jobs === '/jobs/ btn btn-outline' :
                at('.home-jobs') < 0,
       'home: ' + (hiring ? '“Want to work with us?” sits between About Sol and the newsletter, with one outlined button, to /jobs/ (' + home.jobs + ')' :
       'no role is open, so no “Want to work with us?”'));
    ok(home.old === 0 && home.stacked, 'home: no row of section cards, tabs or carousel: the sections sit one under another');
    ok(home.fade, 'home: every section below the hero fades in as it comes into view, the hero never');
    ok(home.about === '/about/', 'home: About Sol leads to the About page');
    await page.goto(base + '/vi/', {waitUntil: 'load'});
    if (hiring) ok((await page.getAttribute('.home-jobs a', 'href')) === '/vi/jobs/', 'home: in Vietnamese that button leads to /vi/jobs/');
    // what search engines read: the restaurant in the page's language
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
    ok(buttons.join(' ') === '/menu/ /booking/' && paths.join(' ') === ['/', '/about/'].concat(eventsPublic ? ['/events/'] : [], ['/booking/#visit', '/jobs/']).join(' '),
       '404: Menu and Reservations as buttons, then the home page, About, ' + (eventsPublic ? 'Events, ' : '') + 'Visit (on the Reservations ' +
       'page) and Careers (' + buttons.concat(paths).join(' ') + ')');
    await ctx.close();
  }

  await browser.close();
  if (server) server.close();
  console.log(failures ? failures + ' failed' : 'all passed');
  process.exit(failures ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(1); });
