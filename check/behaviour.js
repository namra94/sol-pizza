// What the guest pages do, in a real browser: the language addresses and the EN · VI
// choice, the cookie banner (and that nothing optional loads before a yes), the
// header, the phone bar, each role closing at its own time, the events, the Reservations
// page and its booking frame, the newsletter's form and the window for applying for a job
// (this check answers POST /api/newsletter and POST /api/apply itself: serve.js has no
// Worker, and nothing is ever saved on a real site), that no two lines sit together on any
// page, the menus' room on a phone, and that the kitchen, the back office and the two pages
// for what people send us have none of it.
//   node behaviour.js                 the local build (../dist), served by serve.js
//   node behaviour.js <base URL>      a Preview URL or sol.pizza
const {chromium} = require('playwright');
const fs = require('fs'), path = require('path');
const serve = require('./serve.js');
const consent = require('./consent.js');

const TOOLS = /googletagmanager\.com|google-analytics\.com|connect\.facebook\.net|facebook\.com\/tr/;
let failures = 0, notRun = 0;
function ok(cond, what) {
  console.log((cond ? '  ok   ' : '  FAIL ') + what);
  if (!cond) failures++;
}

// What gen.py is set to, for the facts the pages are built from: {ZALO: '…', RESDIARY_URL: '…', …}
function setting() {
  const gen = fs.readFileSync(path.resolve(__dirname, '..', 'build', 'gen.py'), 'utf8');
  return Object.fromEntries([...gen.matchAll(/^([A-Z][A-Z_]+) *= '([^'\r\n]*)'/gm)].map(m => [m[1], m[2]]));
}

// The switches gen.py is built with: {APPLY_FORM: true, CV_UPLOAD: true, …}
function flags() {
  const gen = fs.readFileSync(path.resolve(__dirname, '..', 'build', 'gen.py'), 'utf8');
  return Object.fromEntries([...gen.matchAll(/^([A-Z][A-Z_]+) *= *(True|False)\b/gm)].map(m => [m[1], m[2] === 'True']));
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
const {load: theWorker, d1, r2} = require('./worker.js');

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
    // A no is kept to, and not only where and when it was said. Meta's script keeps more in
    // the browser than its two cookies: a third where Meta's settings say so (_fbleid, a
    // Lead's own id), and in the browser's storage where the visit came from and, for a
    // visit from one of our ads, a copy of the ad's click id (multiFbc), a mark (aemSource)
    // and, inside Meta's own apps, the id once more (fbcEbpOrigin). A no removes the three
    // cookies and the five names. And what turns up after a no (Google's script writes its
    // cookie once more as its page goes) is gone at the next page.
    const {ctx, page} = await visitor();
    const host = new URL(base).hostname;
    const KEPT = ['lastExternalReferrer', 'lastExternalReferrerTime', 'multiFbc', 'aemSource', 'fbcEbpOrigin'];
    const plant = async () => {
      await ctx.addCookies(['_fbp', '_fbc', '_fbleid'].map(name => ({name, value: 'fb.1.1.made-up', domain: host, path: '/'})));
      await page.evaluate(keys => keys.forEach(k => localStorage.setItem(k, 'fb.1.1.made-up')), KEPT);
    };
    const left = async () => (await page.evaluate(keys => keys.filter(k => localStorage.getItem(k) !== null), KEPT))
      .concat((await ctx.cookies()).map(c => c.name).filter(n => /^_fb/.test(n)));
    await page.goto(base + '/jobs/', {waitUntil: 'load'});
    await page.click('[data-consent="all"]');
    await page.waitForTimeout(300);
    await plant();
    await page.click('.site-footer [data-consent-open]');
    await page.uncheck('#consent [name="ads"]');
    await Promise.all([page.waitForNavigation(), page.click('[data-consent="save"]')]);
    let still = await left();
    ok(still.length === 0, 'a yes to Advertising taken back removes the three cookies Meta’s script can write and the five names it keeps in the browser’s storage, the copies of an ad’s click id among them (' +
       (still.join(', ') || 'none left') + ')');
    await plant();
    await page.goto(base + '/privacy/', {waitUntil: 'load'});
    still = await left();
    ok(still.length === 0, 'and whatever of Meta’s turns up after that no is gone when the next page opens (' + (still.join(', ') || 'none left') + ')');
    await ctx.addCookies(['_ga', '_ga_SLBWDVH550'].map(name => ({name, value: 'GA1.1.123.456', domain: host, path: '/'})));
    await page.evaluate(consent.store, consent.choice({}, V));          // a no to Analytics as well
    await page.goto(base + '/jobs/', {waitUntil: 'load'});
    const google = (await ctx.cookies()).map(c => c.name).filter(n => /^_ga/.test(n));
    ok(google.length === 0, 'and the same for Google’s after a no to Analytics (' + (google.join(', ') || 'none left') + ')');
    await ctx.close();
  }
  {
    // Kept to in another tab. A tool the choice no longer allows can't be taken out of the
    // page it runs on, so a tab left open loads again without it; a choice that stops nothing
    // is taken up as the page stands, with no loading again (someone may be half way through
    // the application form there).
    const {ctx, page, tools} = await visitor();
    await page.goto(base + '/jobs/', {waitUntil: 'load'});
    await page.click('[data-consent="all"]');
    await page.waitForTimeout(1500);
    await page.evaluate(() => { window.asLeft = true; });
    const tab = await ctx.newPage();
    await tab.goto(base + '/privacy/', {waitUntil: 'load'});
    await tab.waitForTimeout(1500);
    tools.length = 0;
    await tab.click('.site-footer [data-consent-open]');
    await tab.uncheck('#consent [name="ads"]');
    await Promise.all([tab.waitForNavigation(), tab.click('[data-consent="save"]')]);
    const again = await page.waitForFunction(() => !window.asLeft, null, {timeout: 5000}).then(() => true, () => false);
    await page.waitForLoadState('load');
    await page.waitForTimeout(1500);
    const first = await page.evaluate(() => ({fbq: typeof window.fbq, gtag: typeof window.gtag}));
    ok(again && first.fbq === 'undefined' && first.gtag === 'function' && !tools.some(u => /facebook/.test(u)),
       'a yes to Advertising taken back in another tab: the first tab, left open, loads again without the pixel, and keeps Google Analytics (' +
       (again ? 'loaded again' : 'NOT loaded again') + ', ' + JSON.stringify(first) + ')');
    await ctx.close();

    const {ctx: ctx2, page: waiting} = await visitor();
    await waiting.goto(base + '/jobs/', {waitUntil: 'load'});
    await waiting.evaluate(() => { window.asLeft = true; });
    const other = await ctx2.newPage();
    await other.goto(base + '/privacy/', {waitUntil: 'load'});
    await other.click('[data-consent="all"]');
    await waiting.waitForFunction(() => typeof window.fbq === 'function', null, {timeout: 5000}).catch(() => {});
    const took = await waiting.evaluate(() => ({asLeft: !!window.asLeft, asking: document.documentElement.classList.contains('consent-ask'),
                                                  fbq: typeof window.fbq, gtag: typeof window.gtag}));
    ok(took.asLeft && !took.asking && !(await waiting.isVisible('#consent')) && took.fbq === 'function' && took.gtag === 'function',
       'a choice made in another tab while the banner is still up here: the banner goes and the tools start, and the page is not loaded again (' + JSON.stringify(took) + ')');
    // (and a yes added in that other tab to a no: the same, with no banner in it)
    await other.click('.site-footer [data-consent-open]');
    await other.uncheck('#consent [name="ads"]');
    await Promise.all([other.waitForNavigation(), other.click('[data-consent="save"]')]);
    await waiting.waitForFunction(() => !window.asLeft, null, {timeout: 5000}).catch(() => {});
    await waiting.waitForLoadState('load');
    await waiting.waitForTimeout(1200);
    await waiting.evaluate(() => { window.asLeft = true; });
    await other.click('.site-footer [data-consent-open]');
    await other.check('#consent [name="ads"]');
    await other.click('[data-consent="save"]');
    await waiting.waitForFunction(() => typeof window.fbq === 'function', null, {timeout: 5000}).catch(() => {});
    const added = await waiting.evaluate(() => ({asLeft: !!window.asLeft, fbq: typeof window.fbq, gtag: typeof window.gtag}));
    ok(added.asLeft && added.fbq === 'function' && added.gtag === 'function',
       'a yes to Advertising added in another tab: the pixel starts here too, and the page is not loaded again (' + JSON.stringify(added) + ')');
    // (and the other tool's half: Analytics taken back there, then added again)
    await other.click('.site-footer [data-consent-open]');
    await other.uncheck('#consent [name="analytics"]');
    await Promise.all([other.waitForNavigation(), other.click('[data-consent="save"]')]);
    await waiting.waitForFunction(() => !window.asLeft, null, {timeout: 5000}).catch(() => {});
    await waiting.waitForLoadState('load');
    await waiting.waitForTimeout(1200);
    await waiting.evaluate(() => { window.asLeft = true; });
    await other.click('.site-footer [data-consent-open]');
    await other.check('#consent [name="analytics"]');
    await other.click('[data-consent="save"]');
    await waiting.waitForFunction(() => typeof window.gtag === 'function', null, {timeout: 5000}).catch(() => {});
    const added2 = await waiting.evaluate(() => ({asLeft: !!window.asLeft, fbq: typeof window.fbq, gtag: typeof window.gtag}));
    ok(added2.asLeft && added2.fbq === 'function' && added2.gtag === 'function',
       'a yes to Analytics added in another tab: Google Analytics starts here too, and the page is not loaded again (' + JSON.stringify(added2) + ')');
    await ctx2.close();

    // A choice taken up from another tab is this page's to keep to from then on. When the
    // site's storage is emptied over there (all of it at once: the browser then names no
    // key), the tools here run on no stored yes: the page loads again without them, and asks.
    const {ctx: ctx3, page: took2} = await visitor();
    await took2.goto(base + '/jobs/', {waitUntil: 'load'});
    const third = await ctx3.newPage();
    await third.goto(base + '/privacy/', {waitUntil: 'load'});
    await third.click('[data-consent="all"]');
    await took2.waitForFunction(() => typeof window.fbq === 'function', null, {timeout: 5000}).catch(() => {});
    await took2.evaluate(() => { window.asLeft = true; });
    await third.evaluate(() => localStorage.clear());
    const emptied = await took2.waitForFunction(() => !window.asLeft, null, {timeout: 5000}).then(() => true, () => false);
    await took2.waitForLoadState('load').catch(() => {});
    await took2.waitForTimeout(800);
    const after = await took2.evaluate(() => ({asLeft: !!window.asLeft, asking: document.documentElement.classList.contains('consent-ask'), fbq: typeof window.fbq, gtag: typeof window.gtag}));
    ok(emptied && after.asking && after.fbq === 'undefined' && after.gtag === 'undefined',
       'a choice taken up from another tab, and the site’s storage then emptied there: this page loads again with neither tool, and asks (' +
       (emptied ? 'loaded again' : 'NOT loaded again') + ', ' + JSON.stringify(after) + ')');
    await ctx3.close();
  }
  {
    // Kept to on a page that Back brings out of the browser's memory, just as it was left,
    // its tools still running. Meta's script sends a page view of its own for such a page,
    // so the page's return is kept from the tools' own listeners, and the page loads again.
    // The browser these checks run in keeps no page in memory (Playwright starts it that
    // way), so first the page is told what a browser tells such a page; then, where
    // Playwright's full Chromium is installed, Back itself.
    for (const twice of [false, true]) {
      const {ctx, page, tools} = await visitor();
      await page.goto(base + '/jobs/', {waitUntil: 'load'});
      await page.click('[data-consent="all"]');
      await page.waitForTimeout(1500);
      // (a listener of a tool's kind, added after the site's as theirs are)
      await page.evaluate(() => { window.asLeft = true; window.addEventListener('pageshow', () => sessionStorage.setItem('a-tool-heard', 'yes')); });
      await page.evaluate(consent.store, consent.choice({}, V));          // a no, as a later page stores it
      tools.length = 0;
      let docs = 0;
      page.on('request', r => { if (r.isNavigationRequest() && r.frame() === page.mainFrame()) docs++; });
      await page.evaluate(both => {
        if (both) document.dispatchEvent(new Event('visibilitychange'));
        window.dispatchEvent(new PageTransitionEvent('pageshow', {persisted: true}));
      }, twice).catch(() => {});
      const again = await page.waitForFunction(() => !window.asLeft, null, {timeout: 5000}).then(() => true, () => false);
      await page.waitForLoadState('load').catch(() => {});
      await page.waitForTimeout(1200);
      const now = await page.evaluate(() => ({asLeft: !!window.asLeft, fbq: typeof window.fbq, gtag: typeof window.gtag, heard: sessionStorage.getItem('a-tool-heard')}));
      ok(again && docs === 1 && !now.asLeft && now.fbq === 'undefined' && now.gtag === 'undefined' && now.heard === null && tools.length === 0,
         'a page told ' + (twice ? 'twice (that it can be seen, then that it is shown) ' : '') + 'it is back from memory after a no on a later page: it is asked for once more, loads again with neither tool, asks for nothing of theirs, and a tool’s own listener never hears of the return (' +
         (again ? 'loaded again' : 'NOT loaded again') + ', asked for ' + docs + ' times, ' + JSON.stringify(now) + ', ' + tools.length + ' requests)');
      await ctx.close();
    }

    {
      // A tab that slept hears nothing of a change made in another tab: when it is looked
      // at again, it reads the choice for itself.
      const {ctx, page, tools} = await visitor();
      await page.goto(base + '/jobs/', {waitUntil: 'load'});
      await page.click('[data-consent="all"]');
      await page.waitForTimeout(1500);
      await page.evaluate(() => { window.asLeft = true; });
      await page.evaluate(consent.store, consent.choice({analytics: true}, V));     // Advertising taken back elsewhere, unheard here
      tools.length = 0;
      const loaded = page.waitForNavigation({timeout: 5000}).then(() => true, () => false);
      await page.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); }).catch(() => {});
      const again = await loaded;
      await page.waitForTimeout(1200);
      const now = await page.evaluate(() => ({asLeft: !!window.asLeft, fbq: typeof window.fbq, gtag: typeof window.gtag}));
      ok(again && !now.asLeft && now.fbq === 'undefined' && now.gtag === 'function' && !tools.some(u => /facebook/.test(u)),
         'a tab told it is looked at again after Advertising was taken back where it couldn’t hear: it loads again without the pixel, and keeps Google Analytics (' +
         (again ? 'loaded again' : 'NOT loaded again') + ', ' + JSON.stringify(now) + ')');
      await ctx.close();
    }
    {
      // The same for the other tool: Analytics taken back elsewhere, the pixel left alone.
      const {ctx, page, tools} = await visitor();
      await page.goto(base + '/jobs/', {waitUntil: 'load'});
      await page.click('[data-consent="all"]');
      await page.waitForTimeout(1500);
      await page.evaluate(() => { window.asLeft = true; });
      await page.evaluate(consent.store, consent.choice({ads: true}, V));           // Analytics taken back elsewhere, unheard here
      tools.length = 0;
      const loaded = page.waitForNavigation({timeout: 5000}).then(() => true, () => false);
      await page.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); }).catch(() => {});
      const again = await loaded;
      await page.waitForTimeout(1200);
      const now = await page.evaluate(() => ({asLeft: !!window.asLeft, fbq: typeof window.fbq, gtag: typeof window.gtag}));
      ok(again && !now.asLeft && now.gtag === 'undefined' && now.fbq === 'function' && !tools.some(u => /google/.test(u)),
         'a tab told it is looked at again after Analytics was taken back where it couldn’t hear: it loads again without Google Analytics, and keeps the pixel (' +
         (again ? 'loaded again' : 'NOT loaded again') + ', ' + JSON.stringify(now) + ')');
      await ctx.close();
    }
    {
      // A browser that keeps nothing (some private modes): the choice lives on the page
      // alone. Finding none stored is then no reason for the page to load itself again,
      // which would ask the visitor all over, and lose a form half filled in.
      const {ctx, page} = await visitor();
      await ctx.addInitScript(() => { Storage.prototype.setItem = function () { throw new Error('nothing is kept here'); }; });
      await page.goto(base + '/jobs/', {waitUntil: 'load'});
      await page.click('[data-consent="all"]');
      await page.waitForTimeout(800);
      await page.evaluate(() => { window.asLeft = true; });
      await page.evaluate(() => {
        document.dispatchEvent(new Event('visibilitychange'));
        window.dispatchEvent(new PageTransitionEvent('pageshow', {persisted: true}));
      }).catch(() => {});
      await page.waitForTimeout(1500);
      const s = await page.evaluate(() => ({asLeft: !!window.asLeft, fbq: typeof window.fbq, asking: document.documentElement.classList.contains('consent-ask')}));
      ok(s.asLeft && s.fbq === 'function' && !s.asking,
         'in a browser that keeps nothing, a choice holds for the page it was made on: told it is looked at again, the page is not loaded again and does not ask again (' + JSON.stringify(s) + ')');
      await ctx.close();
    }

    {
      // The everyday case: a page that is put away and comes back with its choice unchanged
      // stays as it was left (Cookie settings, if it was open, still open), and the tools
      // hear of its return (Meta's script counts a page view for it).
      const {ctx, page} = await visitor();
      await page.goto(base + '/jobs/', {waitUntil: 'load'});
      await page.click('[data-consent="all"]');
      await page.waitForTimeout(1500);
      await page.click('.site-footer [data-consent-open]');          // Cookie settings, left open
      const heard = await page.evaluate(() => {
        window.asLeft = true;
        const heard = [];
        document.addEventListener('visibilitychange', () => heard.push('seen'));
        window.addEventListener('pageshow', e => heard.push(e.persisted ? 'shown' : 'loaded'));
        window.dispatchEvent(new PageTransitionEvent('pagehide', {persisted: true}));
        document.dispatchEvent(new Event('visibilitychange'));
        window.dispatchEvent(new PageTransitionEvent('pageshow', {persisted: true}));
        return heard.join(' ');
      }).catch(() => '');
      await page.waitForTimeout(800);
      const s = await page.evaluate(() => ({asLeft: !!window.asLeft, fbq: typeof window.fbq, gtag: typeof window.gtag}));
      s.settingsOpen = await page.isVisible('#consent-settings');
      ok(heard === 'seen shown' && s.asLeft && s.fbq === 'function' && s.gtag === 'function' && s.settingsOpen,
         'a page told it is put away and then that it is back from memory, its choice unchanged, stays as it was left, Cookie settings still open, and a tool’s own listeners hear of its return both times it is told (heard: ' +
         (heard || 'nothing') + ', ' + JSON.stringify(s) + ')');
      await ctx.close();
    }
    {
      // On its way out the page is made quiet: each tool the choice no longer allows is told
      // by its own switch to hold back, and no other tool is. Meta's script is told the
      // consent is revoked, with nothing left waiting ahead of that for a script that has
      // not arrived yet (its page view would go first); Google's is switched off for this
      // property. (The tools' scripts are answered with nothing in these checks, so fbq is
      // still the page's own queue: what waits in it is there to read.)
      const GA = setting().GA_ID;
      const told = [];
      for (const [what, choice] of [['both taken back', {}], ['Advertising taken back', {analytics: true}], ['Analytics taken back', {ads: true}], ['the stored choice gone', null]]) {
        const {ctx, page} = await visitor();
        await page.goto(base + '/jobs/', {waitUntil: 'load'});
        await page.click('[data-consent="all"]');
        await page.waitForTimeout(1500);
        if (choice) await page.evaluate(consent.store, consent.choice(choice, V));          // as a later page stores it
        else await page.evaluate(() => localStorage.removeItem('sol-consent'));
        const loaded = page.waitForNavigation({timeout: 5000}).then(() => true, () => false);
        await page.evaluate(ga => {
          document.dispatchEvent(new Event('visibilitychange'));
          sessionStorage.setItem('on-the-way-out', JSON.stringify({meta: [].map.call(window.fbq.queue, q => [].slice.call(q).join(' ')), google: window['ga-disable-' + ga] === true}));
        }, GA).catch(() => {});
        await loaded;
        const out = JSON.parse(await page.evaluate(() => sessionStorage.getItem('on-the-way-out')) || '{}');
        const meta = (out.meta || []).join(', ');
        told.push(what + ': Meta ' + (meta === 'consent revoke' ? 'told, nothing waiting' : /consent revoke/.test(meta) ? 'TOLD WITH MORE WAITING' : 'not told') +
                  ', Google ' + (out.google ? 'off' : 'not off'));
        await ctx.close();
      }
      {
        // (and the same when the no is said on the page itself, by the banner)
        const {ctx, page} = await visitor();
        await page.goto(base + '/jobs/', {waitUntil: 'load'});
        await page.click('[data-consent="all"]');
        await page.waitForTimeout(1500);
        await page.evaluate(ga => addEventListener('pagehide', () => sessionStorage.setItem('on-the-way-out', JSON.stringify({
          meta: [].map.call(window.fbq.queue, q => [].slice.call(q).join(' ')), google: window['ga-disable-' + ga] === true}))), GA);
        await page.click('.site-footer [data-consent-open]');
        await page.uncheck('#consent [name="ads"]');
        await Promise.all([page.waitForNavigation(), page.click('[data-consent="save"]')]);
        const out = JSON.parse(await page.evaluate(() => sessionStorage.getItem('on-the-way-out')) || '{}');
        const meta = (out.meta || []).join(', ');
        told.push('Advertising taken back on the page itself: Meta ' + (meta === 'consent revoke' ? 'told, nothing waiting' : /consent revoke/.test(meta) ? 'TOLD WITH MORE WAITING' : 'not told') +
                  ', Google ' + (out.google ? 'off' : 'not off'));
        await ctx.close();
      }
      ok(told.join('; ') === 'both taken back: Meta told, nothing waiting, Google off; Advertising taken back: Meta told, nothing waiting, Google not off; ' +
                             'Analytics taken back: Meta not told, Google off; the stored choice gone: Meta told, nothing waiting, Google off; ' +
                             'Advertising taken back on the page itself: Meta told, nothing waiting, Google not off',
         'a page that has to load again first tells each tool the choice no longer allows to hold back, and no other: Meta’s script that the consent is revoked, ' +
         'with nothing waiting ahead of that, and Google’s that it is off for this property (' + told.join('; ') + ')');
    }
    // A loading again can be cut short: by the Stop button, by a phone or an email link
    // pressed while it is on its way, by another page opened first. The page then asks
    // again at the next sign of life, for as long as it is still there: when its tab is
    // next looked at; at once when it was put away and comes back, however soon (the
    // second it waits between two askings is for the tellings of one return); whatever
    // the clock says by then; and when a yes has been said again meanwhile too, since the
    // tools it told to hold back start afresh only with a page.
    for (const [how, sentence] of [
      ['later', 'a loading again that is stopped half way is asked for again when the tab is next told it is looked at: the page ends up loaded again with neither tool'],
      ['put away', 'and at once when the page is told it is put away and, within the second, that it is looked at again: it ends up loaded again with neither tool'],
      ['clock back', 'and when the clock was set back an hour meanwhile: it ends up loaded again with neither tool'],
      ['yes again', 'and when it was told it is put away and a yes was said again elsewhere meanwhile: it ends up loaded again, with both tools started afresh'],
    ]) {
      const {ctx, page, tools} = await visitor();
      await page.goto(base + '/jobs/', {waitUntil: 'load'});
      await page.click('[data-consent="all"]');
      await page.waitForTimeout(1500);
      let asked = 0;
      await page.route(u => u.pathname === '/jobs/', async r => {
        if (r.request().resourceType() !== 'document') return r.continue();
        if (++asked === 1) await new Promise(f => setTimeout(f, 3000));     // the first answer is slow
        r.continue().catch(() => {});
      });
      await page.evaluate(consent.store, consent.choice({}, V));          // a no, as a later page stores it
      tools.length = 0;
      // (all set on the page beforehand: nothing can be run in a page while its loading again is on the way)
      await page.evaluate(([how, yes]) => {
        window.asLeft = true;
        const seen = () => document.dispatchEvent(new Event('visibilitychange'));
        const putAway = () => window.dispatchEvent(new PageTransitionEvent('pagehide', {persisted: true}));
        if (how === 'put away') putAway();                                                 // once before it asks, as a page that Back brings out of memory was
        setTimeout(() => window.stop(), 300);                                              // the loading again is stopped
        if (how === 'put away') setTimeout(() => { putAway(); seen(); }, 600);             // and once after, and back at once
        else {
          if (how === 'clock back') setTimeout(() => { const real = Date.now; Date.now = () => real() - 36e5; }, 600);
          if (how === 'yes again') setTimeout(() => { putAway(); localStorage.setItem('sol-consent', JSON.stringify(yes)); }, 600);     // on the page opened instead
          setTimeout(seen, 2000);                                                          // and the tab is looked at again
        }
        seen();
        if (how === 'put away') { const then = Date.now(); Date.now = () => then; }        // (its clock stands still from here: however late a timer goes off, it is back within the second)
      }, [how, {...consent.choice({analytics: true, ads: true}, V), t: new Date().toISOString()}]).catch(() => {});
      const again = await page.waitForFunction(() => !window.asLeft, null, {timeout: 8000}).then(() => true, () => false);
      await page.waitForLoadState('load').catch(() => {});
      await page.waitForTimeout(800);
      const now = await page.evaluate(() => ({asLeft: !!window.asLeft, fbq: typeof window.fbq, gtag: typeof window.gtag}));
      const want = how === 'yes again' ? 'function' : 'undefined';
      ok(again && asked >= 2 && now.fbq === want && now.gtag === want && (how === 'yes again' || tools.length === 0),
         sentence + ' (' + (again ? 'loaded again' : 'NOT loaded again') + ', asked for ' + asked + ' times, ' + JSON.stringify(now) + ', ' + tools.length + ' requests)');
      await ctx.close();
    }
    {
      // A page that stays after all, its loading again cut short, has the choice that stands
      // as its own note. Cookie settings there shows what is stored, since Save, with nothing
      // touched, stores what it shows: not a no to both where one yes still stands, and no
      // yes at all where the stored choice has gone. And our own events go on to the tool
      // that is still allowed, and to no other.
      const oneLeft = 'Cookie settings shows Analytics ticked, a press on the phone number goes to Google';
      const cases = {
        'Advertising taken back elsewhere': oneLeft,
        'Advertising taken back on the page itself': oneLeft,
        'the stored choice gone': 'Cookie settings shows nothing ticked, a press on the phone number goes to neither tool',
      };
      const noted = [];
      for (const how of Object.keys(cases)) {
        const {ctx, page} = await visitor();
        await page.goto(base + '/jobs/', {waitUntil: 'load'});
        await page.click('[data-consent="all"]');
        await page.waitForTimeout(1500);
        let asked = 0;
        await page.route(u => u.pathname === '/jobs/', async r => {
          if (r.request().resourceType() !== 'document') return r.continue();
          if (++asked === 1) await new Promise(f => setTimeout(f, 3000));     // the first answer is slow
          r.continue().catch(() => {});
        });
        const own = how === 'Advertising taken back on the page itself';
        if (own) {
          await page.click('.site-footer [data-consent-open]');
          await page.uncheck('#consent [name="ads"]');
        } else if (how === 'the stored choice gone') await page.evaluate(() => localStorage.removeItem('sol-consent'));
        else await page.evaluate(consent.store, consent.choice({analytics: true}, V));     // as a later page stores it
        await page.evaluate(own => {
          window.asLeft = true;
          setTimeout(() => window.stop(), 300);                                // the loading again is stopped
          setTimeout(() => {                                                   // and the page, still there, is used
            const tel = document.querySelector('a[href^="tel:"]');
            tel.addEventListener('click', e => e.preventDefault());            // (no phone is rung)
            tel.click();
            document.querySelector('.site-footer [data-consent-open]').click();
            window.noted = {
              analytics: document.querySelector('#consent [name="analytics"]').checked,
              ads: document.querySelector('#consent [name="ads"]').checked,
              google: [].some.call(window.dataLayer || [], a => a[0] === 'event' && a[1] === 'call_click'),
              meta: [].map.call(window.fbq.queue, q => [].slice.call(q, 0, 2).join(' ')).join(', '),
            };
          }, 800);
          if (own) document.querySelector('#consent [data-consent="save"]').click();
          else document.dispatchEvent(new Event('visibilitychange'));
        }, own).catch(() => {});
        await page.waitForTimeout(1600);
        const n = await page.evaluate(() => window.asLeft && window.noted || null).catch(() => null);
        noted.push(how + ': ' + (!n ? 'THE PAGE DID NOT STAY' :
                   'Cookie settings shows ' + ([n.analytics && 'Analytics', n.ads && 'Advertising'].filter(Boolean).join(' and ') || 'nothing') + ' ticked, a press on the phone number goes to ' +
                   ([n.google && 'Google', n.meta !== 'consent revoke' && 'Meta (its script was told: ' + n.meta + ')'].filter(Boolean).join(' and ') || 'neither tool')));
        await ctx.close();
      }
      ok(noted.join('; ') === Object.entries(cases).map(c => c.join(': ')).join('; '),
         'a page that stays, its loading again cut short, has the choice that stands as its own note: Cookie settings shows what is stored, and our own events go to the tool still allowed, and no other (' +
         noted.join('; ') + ')');
    }
    {
      // A stored choice that has gone (the site's data cleared, the choice a year old, or one
      // stored by a newer build that asks everyone again). Where no tool runs there is
      // nothing to stop: the page stays as it is (someone may be half way through the
      // application form), and the next page asks. Where the tools run, the page loads
      // again without them, and asks.
      const {ctx, page} = await visitor();
      await page.goto(base + '/jobs/', {waitUntil: 'load'});
      await page.click('[data-consent="none"]');
      const stays = [];
      for (const gone of ['cleared', 'stored by a newer build']) {
        await page.evaluate(([how, v]) => {
          window.asLeft = true;
          if (how === 'cleared') localStorage.removeItem('sol-consent');
          else localStorage.setItem('sol-consent', JSON.stringify({v: v + 1, t: new Date().toISOString(), analytics: false, ads: false}));
          document.dispatchEvent(new Event('visibilitychange'));
          window.dispatchEvent(new PageTransitionEvent('pageshow', {persisted: true}));
        }, [gone, V]).catch(() => {});
        await page.waitForTimeout(1200);
        stays.push(gone + ': ' + (await page.evaluate(() => !!window.asLeft) ? 'stayed' : 'LOADED AGAIN'));
        await page.evaluate(consent.store, consent.choice({}, V));
        await page.reload({waitUntil: 'load'});
      }
      ok(stays.every(s => /stayed/.test(s)), 'the stored choice gone, on a page where neither tool runs: the page is not loaded again (' + stays.join('; ') + ')');
      await ctx.close();

      const {ctx: ctx2, page: running} = await visitor();
      await running.goto(base + '/jobs/', {waitUntil: 'load'});
      await running.click('[data-consent="all"]');
      await running.waitForTimeout(1200);
      const loaded = running.waitForNavigation({timeout: 5000}).then(() => true, () => false);
      await running.evaluate(() => { window.asLeft = true; localStorage.removeItem('sol-consent'); document.dispatchEvent(new Event('visibilitychange')); }).catch(() => {});
      const again = await loaded;
      await running.waitForTimeout(800);
      const s = await running.evaluate(() => ({asLeft: !!window.asLeft, asking: document.documentElement.classList.contains('consent-ask'), fbq: typeof window.fbq, gtag: typeof window.gtag}));
      ok(again && !s.asLeft && s.asking && s.fbq === 'undefined' && s.gtag === 'undefined',
         'the stored choice gone, on a page where the tools run: it loads again with neither, and asks (' + JSON.stringify(s) + ')');
      await ctx2.close();
    }

    let full = null, why = 'CHROME_PATH is set, and this one needs Playwright’s own full Chromium';
    if (!process.env.CHROME_PATH) {
      try { full = await chromium.launch({channel: 'chromium', ignoreDefaultArgs: ['--disable-back-forward-cache']}); }
      catch (e) { why = 'Playwright’s full Chromium did not start: ' + String(e.message).split('\n')[0].slice(0, 140) + '. From the repo’s root: npx --prefix check playwright install chromium'; }
    }
    if (!full) {
      console.log('  (not run here: Back with a page really kept in memory. ' + why + ')');
      notRun++;
    } else {
      const c = await full.newContext({viewport: {width: 1280, height: 900}});
      const asked = [];
      // (what stands in for Meta's script does the one thing of Meta's that matters here: a page view of its own for a page that comes back from memory)
      const standIn = "sessionStorage.setItem('stand-in', 'ran'); addEventListener('pageshow', function (e) { if (e.persisted) new Image().src = 'https://www.facebook.com/tr?ev=PageView&made-up=1'; });";
      await c.route(TOOLS, r => {
        asked.push(r.request().url());
        if (/connect\.facebook\.net\/en_US\/fbevents\.js/.test(r.request().url())) r.fulfill({status: 200, contentType: 'text/javascript', body: standIn});
        else r.fulfill({status: 204, body: ''});
      });
      await c.route(/typekit\.net/, r => r.fulfill({status: 200, contentType: 'text/css', body: ''}));
      // (ahead of the site's own listener, so it hears of the return even when the site keeps it from the tools)
      await c.addInitScript(() => addEventListener('pageshow', e => { if (e.persisted) sessionStorage.setItem('came-from-memory', 'yes'); }, true));
      const p = await c.newPage();
      await p.goto(base + '/jobs/', {waitUntil: 'load'});
      await p.click('[data-consent="all"]');
      await p.waitForTimeout(1500);
      await p.evaluate(() => { window.asLeft = true; });
      const role = await p.evaluate(() => [].map.call(document.querySelectorAll('main a[href]'), a => a.getAttribute('href')).find(h => /^\/jobs\/[a-z0-9-]+\/?$/.test(h)));
      await p.click('main a[href="' + role + '"]');
      await p.waitForURL(u => new URL(u).pathname.replace(/\/$/, '') === role.replace(/\/$/, ''));
      await p.waitForLoadState('load');
      await p.waitForTimeout(1000);
      await p.click('.site-footer [data-consent-open]');
      await p.uncheck('#consent [name="analytics"]');
      await p.uncheck('#consent [name="ads"]');
      await Promise.all([p.waitForNavigation(), p.click('[data-consent="save"]')]);
      await p.waitForTimeout(500);
      asked.length = 0;
      await p.evaluate(() => { history.back(); }).catch(() => {});
      await p.waitForFunction(() => location.pathname === '/jobs/' && document.readyState === 'complete', null, {timeout: 8000}).catch(() => {});
      await p.waitForTimeout(1500);
      const back = await p.evaluate(() => ({path: location.pathname, fromMemory: sessionStorage.getItem('came-from-memory') === 'yes', asLeft: !!window.asLeft,
                                            fbq: typeof window.fbq, gtag: typeof window.gtag, standIn: sessionStorage.getItem('stand-in')}));
      if (!back.fromMemory) {
        console.log('  (not shown this time: the browser did not keep the page in memory, so Back loaded it afresh: ' + JSON.stringify(back) + ')');
        notRun++;
      } else {
        ok(back.path === '/jobs/' && !back.asLeft && back.fbq === 'undefined' && back.gtag === 'undefined' && back.standIn === 'ran' && asked.length === 0,
           'Back, in a browser that kept the first page in memory, after a no on the second: the first page loads again with neither tool, and what stands in for Meta’s script here sends no page view of its own on the way (' +
           JSON.stringify(back) + ', ' + asked.length + ' requests)');
      }
      await full.close();
    }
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
    // own: the email list at /newsletter-list/, the applications at /applications/. The same holds
    // for both: no banner, phone bar, new header or analytics, noindex, nothing wider than a small
    // phone, no /vi/ copy. And a tile on /backoffice/ leads to each and says it has its own
    // password (here, where the pages are files; on a Preview or sol.pizza the back office shows
    // its sign-in page first).
    for (const [name, home] of [['the email list', '/newsletter-list/'], ['the applications', '/applications/']]) {
      const pages = [home, home + 'login/'];
      const found = [], bare = [], indexed = [], wide = [], analytics = [], copies = [];
      for (const lang of ['en', 'vi']) {
        const {ctx, page, tools} = await visitor({width: 360, height: 740});
        await ctx.addInitScript(l => localStorage.setItem('sol-lang', l), lang);
        for (const p of pages) {
          const r = await page.goto(base + p, {waitUntil: 'load'});
          await page.waitForTimeout(300);
          const where = p + ' (' + lang + ')';
          if (r.status() === 200 && new URL(page.url()).pathname.startsWith(home) &&
              await page.evaluate(() => document.documentElement.lang) === lang) found.push(where);
          if ((await page.$('#consent')) || (await page.$('.actionbar')) || (await page.$('.sitebar'))) bare.push(where);
          if (!/noindex/.test((await page.getAttribute('meta[name="robots"]', 'content')) || '')) indexed.push(where);
          if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) wide.push(where);
        }
        analytics.push(...tools);
        if (lang === 'vi') for (const p of pages) if ((await page.goto(base + '/vi' + p)).status() !== 404) copies.push('/vi' + p);
        if (server) {
          await page.goto(base + '/backoffice/', {waitUntil: 'load'});
          const tile = await page.evaluate(href => { const a = document.querySelector('.office-tile[href="' + href + '"]'); return a ? a.innerText.replace(/\s+/g, ' ').trim() : ''; }, home);
          ok(/(its own password|mật khẩu riêng)\.$/.test(tile), 'the back office (' + lang + '): a tile leads to ' + name + ' and says it has its own password (' + tile + ')');
        }
        await ctx.close();
      }
      ok(found.length === pages.length * 2 && !copies.length, name + ': its page and its sign-in page are in the build, in both languages, with no /vi/ copy (' +
         found.length + ' of 4' + (copies.length ? '; ' + copies.join(' ') : '') + ')');
      ok(!bare.length && !indexed.length && !analytics.length && !wide.length, name + ': no banner, phone bar, new header or analytics, noindex, and it fits a ' +
         '360px phone in English and Vietnamese' + (bare.concat(indexed, wide).length ? ' (' + bare.concat(indexed, wide).join(' ') + ')' : ''));
    }
  }
  if (server) {
    // The two pages with something on them. Here they are files, and the check answers their API itself (on a Preview or sol.pizza
    // they lead to their sign-in pages, so there is nothing to see). What a person typed goes on the page as text, however it
    // looks, and nothing a person typed widens a phone: an address with nowhere to break, a name of 80 letters, a long answer.
    const {ctx, page} = await visitor({width: 360, height: 740});
    await ctx.addInitScript(l => localStorage.setItem('sol-lang', l), 'vi');
    const says = (status, body) => ({status, contentType: 'application/json; charset=utf-8', body: JSON.stringify(body)});
    const LONG = 'a'.repeat(64) + '@' + 'b'.repeat(63) + '.' + 'c'.repeat(63) + '.example.com', MARKUP = '<img src=x onerror=alert(1)>';
    page.on('dialog', d => d.accept());              // (the buttons that ask first)
    const wide = () => page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
    const planted = () => page.evaluate(() => document.querySelectorAll('main img, main script, main b').length);
    let drop = false;

    const changes = [];
    await page.route('**/api/newsletter-list/list', route => route.fulfill(says(200, {count: {all: 1284, en: 402, vi: 882}, latest: [
      {email: LONG, lang: 'vi', page: '/vi/menu/', joined_at: '2026-12-23T03:00:00.000Z'},
      {email: 'lan@example.com', lang: 'en', page: 'staff', joined_at: '2026-12-22T03:00:00.000Z'},
      {email: 'minh@example.com', lang: 'vi', page: '', joined_at: '2026-12-21T03:00:00.000Z'}]})));
    await page.route('**/api/newsletter-list/change', route => {
      changes.push(route.request().postDataJSON());
      return drop ? route.abort() : route.fulfill(says(200, {ok: true, action: 'remove', changed: [LONG], already: ['nobody@example.com'], invalid: [MARKUP]}));
    });
    await page.goto(base + '/newsletter-list/', {waitUntil: 'load'});
    await page.waitForTimeout(300);
    const list = await page.evaluate(() => ({
      total: document.querySelector('.news-total').innerText.trim(),            // (innerText: the page holds both languages, and shows one)
      cards: [...document.querySelectorAll('#signup-list > *')].map(c => c.innerText.replace(/\s+/g, ' ').trim()),
      box: !document.getElementById('news-change').hidden,
    }));
    ok(list.total === '1.284 địa chỉ trong danh sách: 402 nhận tin bằng tiếng Anh, 882 bằng tiếng Việt.' && list.cards.length === 3 && list.cards[0].includes(LONG) &&
       !/nhân viên/.test(list.cards[0]) && /do nhân viên thêm$/.test(list.cards[1]) && list.box && !(await wide()),
       'the email list’s page with a list on it: how many, in the page’s language, a card for each of the latest, and an address of 200 letters with ' +
       'nowhere to break doesn’t widen a 360px phone (' + list.total + ')');
    await page.fill('#news-addresses', LONG + '\nnobody@example.com ' + MARKUP);
    await page.click('[data-change="remove"]');
    await page.waitForTimeout(300);
    const took = await page.evaluate(() => ({
      groups: [...document.querySelectorAll('#news-results [data-result]')].filter(g => !g.hidden)
        .map(g => g.getAttribute('data-result') + ': ' + [...g.querySelectorAll('li')].map(li => li.textContent).join(' | ')),
      left: document.getElementById('news-addresses').value,
    }));
    drop = true;
    await page.fill('#news-addresses', 'lan@example.com');
    await page.click('[data-change="remove"]');
    await page.waitForTimeout(300);
    const unsure = await page.$$eval('[data-change-line]', els => els.filter(e => !e.hidden).map(e => e.getAttribute('data-change-line')).join());
    drop = false;
    ok(JSON.stringify(changes[0]) === JSON.stringify({action: 'remove', lang: 'vi', addresses: LONG + '\nnobody@example.com ' + MARKUP}) &&
       JSON.stringify(took.groups) === JSON.stringify(['removed: ' + LONG, 'not-on: nobody@example.com', 'invalid: ' + MARKUP]) && took.left === MARKUP &&
       (await planted()) === 0 && !(await wide()) && unsure === 'unsure',
       'Take off the list asks first, then says what happened to each address, each under its own heading and as text (what looks like markup stays ' +
       'words); what wasn’t an address stays in the box; and when no answer comes back the page doesn’t say that nothing was changed');

    const person = {id: 7, role: 'pizza-chef', title: 'Pizza Chef', lang: 'vi', name: 'N'.repeat(80), phone: '+84 912 345 678 (Zalo)', email: "shane.o'neill@example.ie",
      start: 'Sau Tết', question: 'Đêm đông nhất?', answer: MARKUP + ' ' + 'x'.repeat(2000), jobs: 'Bếp pizza, 2 năm.\nPhụ bếp, 1 năm.', keep: true,
      received_at: '2026-12-23T03:00:00.000Z', replied_at: null, delete_on: '2027-12-22', cv: 'pdf', cv_bytes: 348160, cv_coming: false};
    const other = {...person, id: 6, role: 'sous-chef', title: 'Sous Chef', name: 'Trần Văn Bình', phone: '0987 654 321', email: '', answer: 'An answer.', jobs: '',
      keep: false, cv: '', cv_bytes: 0, cv_missed: true};          // (a CV was attached and never arrived)
    const acts = [];
    let fail = false;
    await page.route('**/api/applications/list*', route => route.fulfill(says(200, {waiting: 2, total: 2, more: false, applications: [person, other],
      roles: [{slug: 'sous-chef', title: 'Sous Chef', open: true, count: 1, waiting: 1}, {slug: 'pizza-chef', title: 'Pizza Chef', open: true, count: 1, waiting: 1}]})));
    await page.route(/\/api\/applications\/(\d+(\/replied)?|filled)$/, route => {
      const q = route.request();
      acts.push(q.method() + ' ' + new URL(q.url()).pathname.replace('/api/applications/', '') + ' ' + (q.postData() || ''));
      if (drop) return route.abort();
      if (fail) return route.fulfill(says(500, {error: 'server'}));
      return route.fulfill(says(200, q.method() === 'DELETE' ? {ok: true} : /filled$/.test(q.url()) ? {ok: true, changed: 1, delete_on: '2027-01-21'}
        : {ok: true, replied_at: '2026-12-23T04:00:00.000Z'}));
    });
    await page.goto(base + '/applications/', {waitUntil: 'load'});
    await page.waitForTimeout(300);
    const state = () => page.evaluate(() => {
      const card = document.querySelector('#application-list > *');
      const href = k => (card && card.querySelector('[data-link="' + k + '"]') || {getAttribute: () => null}).getAttribute('href');
      const text = sel => ((card && card.querySelector(sel)) || {innerText: ''}).innerText.trim();
      return {
        cards: document.querySelectorAll('#application-list > *').length, waiting: document.querySelector('.app-waiting').innerText.trim(),
        roles: [...document.querySelectorAll('#app-role option')].map(o => o.textContent),
        call: href('call'), zalo: href('zalo'), email: href('email'), cv: href('cv'), cvText: text('[data-link="cv"]'),
        // (each card's CV line: the one of its four that shows)
        cvLines: [...document.querySelectorAll('#application-list > *')].map(c => [...c.querySelectorAll('[data-if^="cv"]')].filter(e => !e.hidden)
          .map(e => e.getAttribute('data-if') + ': ' + e.innerText.trim()).join()).join(' | '),
        name: text('[data-slot="name"]'), answer: text('[data-slot="answer"]').slice(0, 28), due: text('[data-slot="delete_on"]'),
        kept: !!card && !card.querySelector('[data-if="keep"]').hidden, pressed: card ? card.querySelector('[data-replied]').getAttribute('aria-pressed') : '',
        filled: [...document.querySelectorAll('[data-filled-line]')].filter(e => !e.hidden).map(e => e.innerText.trim()).join(' | '),
        lines: [...document.querySelectorAll('[data-state]')].filter(e => !e.hidden).map(e => e.getAttribute('data-state')).join(),
        stillOpen: [...document.querySelectorAll('#app-filled [data-if-open]')].filter(e => e.offsetParent).map(e => e.innerText.trim()).join(' | '),
        // (where the keyboard is: on the first card's Replied button, or elsewhere)
        focus: !!card && document.activeElement === card.querySelector('[data-replied]') ? 'the first card’s Replied' : document.activeElement.tagName,
        // (each card's phone: what was typed, and its two links, or none)
        phones: [...document.querySelectorAll('#application-list > *')].map(c => c.querySelector('[data-slot="phone"]').textContent + ' → ' +
          (c.querySelector('[data-if="phone-links"]').hidden ? 'no links' : ['call', 'zalo'].map(k => c.querySelector('[data-link="' + k + '"]').getAttribute('href')).join(' '))),
      };
    });
    // (a day as the page writes it in Vietnamese: the browser's own words for it, which differ a little from one to the next)
    const day = ymd => page.evaluate(d => new Intl.DateTimeFormat('vi-VN', {weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'})
      .format(new Date(d + 'T00:00:00Z')), ymd);
    let s = await state();
    ok(s.cards === 2 && s.waiting === '2 hồ sơ đang chờ trả lời, trên tổng số 2.' && s.roles.length === 3 && s.roles[0] === 'Tất cả vị trí (2)' &&
       s.roles.slice(1).every(r => / \(1\)$/.test(r)) && s.call === 'tel:+84912345678' && s.zalo === 'https://zalo.me/0912345678' &&
       s.email === "mailto:shane.o'neill@example.ie" && s.cv === '/api/applications/7/cv' && s.cvText === 'Tải CV (PDF, 340 KB)' &&
       s.cvLines === 'cv: Tải CV (PDF, 340 KB) | cv-missed: Có đính kèm nhưng chưa tải lên được. Hãy liên hệ để xin lại.' && s.name === 'N'.repeat(80) &&
       s.answer === MARKUP && s.kept && s.due === await day('2027-12-22') && s.pressed === 'false' && (await planted()) === 0 && !(await wide()),
       'the applications’ page with applications on it: how many wait, the roles to choose from, and on each one the phone as a link to call and one ' +
       'to Zalo (the number’s digits only), the email, the CV to download and the day it will be deleted; everything typed is text, and a name of 80 ' +
       'letters and a long answer don’t widen a 360px phone (' + s.call + ' · ' + s.zalo + ' · ' + s.cvText + ')');
    await page.click('#application-list > :first-child [data-replied]');
    await page.waitForTimeout(250);
    const replied = await state();
    await page.click('#application-list > :nth-child(2) [data-delete]');
    await page.waitForTimeout(250);
    const deleted = await state();
    await page.selectOption('#app-role', 'pizza-chef');
    await page.waitForTimeout(300);
    await page.click('[data-filled]');
    await page.waitForTimeout(400);
    const filled = await state();
    drop = true;
    await page.click('#application-list > :first-child [data-replied]');
    await page.waitForTimeout(400);
    const unheard = await state();
    ok(JSON.stringify(acts.slice(0, 3)) === JSON.stringify(['POST 7/replied {"replied":true}', 'DELETE 6 ', 'POST filled {"role":"pizza-chef"}']) &&
       replied.pressed === 'true' && replied.waiting === '1 hồ sơ đang chờ trả lời, trên tổng số 2.' && deleted.cards === 1 &&
       filled.filled === '1 hồ sơ của vị trí sẽ được xóa vào ' + await day('2027-01-21') + '.' && unheard.lines === 'act-unsure',
       'Replied stays pressed and the number waiting follows; Delete asks first and the application goes from the page; “This role is filled” asks ' +
       'first and says how many will be deleted and on which day; and when no answer comes back, the page says it may or may not have been done (' +
       filled.filled + ')');
    ok(replied.focus === 'the first card’s Replied' && deleted.focus === 'the first card’s Replied',
       'after Replied or Delete the list is drawn again, and the keyboard’s place is on the card it was on (or the one now there), not back at the top ' +
       'of the page (' + replied.focus + ')');
    ok(s.stillOpen === '' && filled.stillOpen === 'Vị trí này vẫn đang nhận hồ sơ trên trang web, và nút này chỉ áp dụng cho những hồ sơ đang có ở đây. Nếu sau đó có ' +
       'thêm hồ sơ, hãy bấm lại.',
       'once a role is chosen that still takes applications, the page says by the button that it covers the ones that are there, and to press again ' +
       'for any that come later');
    // What is typed in "Phone or Zalo" isn't always one number
    drop = false;
    person.phone = '0912 345 678 / 0987 654 321';
    other.phone = '(84) 987 654 321';
    await page.reload({waitUntil: 'load'});
    await page.waitForTimeout(300);
    const phones = (await state()).phones;
    ok(JSON.stringify(phones) === JSON.stringify(['0912 345 678 / 0987 654 321 → no links', '(84) 987 654 321 → tel:+84987654321 https://zalo.me/0987654321']),
       'two numbers typed in the one box are shown as typed, with no link that would dial them joined together; a number typed with its country code ' +
       'and no + is dialled with one (' + phones.join(' · ') + ')');
    // A button that fails far down the list: the line that says so is where it can be read
    fail = true;
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.click('#application-list > :last-child [data-replied]');
    await page.waitForTimeout(300);
    const told = await page.evaluate(() => {
      const el = [...document.querySelectorAll('[data-state]')].find(e => !e.hidden), r = el ? el.getBoundingClientRect() : {top: -1, bottom: -1};
      return {key: el ? el.getAttribute('data-state') : '', inView: r.top >= 0 && r.bottom <= innerHeight, down: Math.round(scrollY),
        pressed: document.querySelector('#application-list > :last-child [data-replied]').getAttribute('aria-pressed')};
    });
    ok(told.key === 'act-failed' && told.inView && told.down > 300 && told.pressed === 'false',
       'a button that doesn’t work far down the list says so where it can be read: the line stays at the top of the screen, and the button is not ' +
       'shown as pressed (' + told.down + 'px down the page)');
    await ctx.close();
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
    // December 2026); seven or fewer book online. There is no form in the page but ResDiary's (the footer has the newsletter's), and no line sends by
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
         p + ': no form between the header and the footer but ResDiary’s, and no line that sends by email: the one address is in Contact us (' +
         at.mail.join(', ') + ')');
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
    // trap. An open role's page has one more, the application form in its window, with exactly its
    // boxes. Nothing else on a page asks for anything, but the cookie choices and the site
    // password's sign-in page. (So no two forms can ask for an email address under different rules.)
    const asking = [], applying = [];
    const {APPLY_FORM, CV_UPLOAD} = flags();
    const applyBoxes = ['input text name', 'input tel phone', 'input email email', 'input text start', 'textarea textarea answer', 'textarea textarea jobs']
      .concat(CV_UPLOAD ? ['input file cv'] : [], ['input checkbox keep', 'input text topic', 'button submit ']).join(', ');
    for (const p of (await everyPage()).filter(x => !/\/login\/$/.test(x))) {
      await page.goto(base + p, {waitUntil: 'domcontentloaded'});
      const found = await page.evaluate(() => {
        const ours = e => !e.closest('#consent');
        const boxes = f => [...f.querySelectorAll('input, textarea, select, button')].map(e => e.tagName.toLowerCase() + ' ' + e.type + ' ' + e.name).join(', ');
        const forms = [...document.querySelectorAll('form')].filter(ours), news = forms.filter(f => f.matches('form[data-newsletter]')),
              apply = forms.filter(f => f.matches('dialog.apply-window form[data-apply-form]'));
        return {
          forms: forms.length, news: news.length, apply: apply.length,
          stray: [...document.querySelectorAll('input, textarea, select')].filter(e => ours(e) && !e.closest('form[data-newsletter], dialog.apply-window form[data-apply-form]')).length,
          boxes: news.length === 1 ? boxes(news[0]) : '', applyBoxes: apply.length === 1 ? boxes(apply[0]) : '',
          where: news.length === 1 ? (news[0].closest('.site-footer') ? 'footer' : news[0].closest('main') ? 'main' : 'elsewhere') : '',
        };
      });
      const home = /^\/(vi\/)?$/.test(p);
      // An open role's page has the window; one built while its role was open keeps it once the
      // role has closed (apply.js never opens it then); no other page has one
      const role = ROLES.find(r => new RegExp('^/(vi/)?jobs/' + r.slug + '/$').test(p));
      const may = APPLY_FORM && role ? (openAt(role, Date.now()) ? [1] : [0, 1]) : [0];
      if (found.forms !== 1 + found.apply || found.news !== 1 || found.stray || found.boxes !== 'input email email, button submit , input text topic' ||
          found.where !== (home ? 'main' : 'footer') || !may.includes(found.apply) || (found.apply && found.applyBoxes !== applyBoxes)) asking.push(p + ' ' + JSON.stringify(found));
      if (found.apply) applying.push(p);
    }
    ok(!asking.length, 'each page for guests has one form of its own, the newsletter’s, with an email box, its button and the trap, in the footer (on the home ' +
       'page, in the page); an open role’s page has one more, the application form in its window, with exactly its boxes (' + applying.length + ' pages); ' +
       'and nothing else asks for anything: the booking form is ResDiary’s' + (asking.length ? ' (' + asking.join('; ') + ')' : ''));
    // The address the old enquiry form posted to: the Worker answers 404, as for any address it
    // doesn't know. Here its own code says so; on a Preview or sol.pizza, the Worker itself does.
    const post = {method: 'POST', headers: {'Content-Type': 'application/json', Origin: server ? 'https://sol.pizza' : base}, body: '{"kind":"private-dining"}'};
    const gone = server ? await (await theWorker()).fetch(new Request('https://sol.pizza/api/enquiry', post), {}) : await fetch(base + '/api/enquiry', post);
    ok(gone.status === 404, 'nothing takes an enquiry any more: POST /api/enquiry answers 404 (' + gone.status + ')');
    // The newsletter's form, in every footer but the home page's (which has it in the page): one
    // email address, posted to the Worker, and the form says plainly whether it was saved. Here the
    // check answers POST /api/newsletter itself, as the Worker would in each case (check/forms.js
    // proves the Worker's side), so nothing is ever saved, even on sol.pizza.
    const posts = [], asked = [];
    let answer = null, hold = 0;
    await page.route('**/api/newsletter', async route => {
      posts.push(route.request().postDataJSON());
      asked.push(route.request().method() + ' ' + (route.request().headers()['content-type'] || ''));      // as the Worker takes it, and no other way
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
        // (is the line under the box where a guest can read it: in the window, and not behind the phone bar?)
        seen: (r => r.top >= 0 && r.bottom <= Math.min(innerHeight, ...[...document.querySelectorAll('.actionbar, #consent')].filter(e => e.offsetParent || e.getClientRects().length)
          .map(e => e.getBoundingClientRect().top)))(form.querySelector('.news-line').getBoundingClientRect()),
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
    // (the box hands a script an accent typed after the @ as xn--yah-mna.com: the page must not take that for an address)
    const after = await send('lan@yahô.com');
    ok(n.line === VI.invalid && n.marked && n.focus === 'the box' && plus.line === VI.invalid && after.line === VI.invalid && posts.length === 0 && n.shown && n.seen,
       'not an address (an accent from a Vietnamese keyboard, before the @ or after it; a + first): the line under the box says so in words, where it ' +
       'can be read, the box keeps the focus, and nothing is sent (' + n.line + ')');
    await page.fill('#news-email', 'lan');
    ok((await news()).line === '', 'typing in the box again takes that line away');
    answer = says(400, {error: 'invalid', field: 'email'});
    n = await send('lan@example.com');
    answer = says(429, {error: 'limit'});
    const limit = await send('lan@example.com');
    answer = says(503, {error: 'not set up'});
    await page.evaluate(() => { document.getElementById('news-topic').value = 'a program was here'; });      // the trap, filled in as a program would
    const off = await send('lan@example.com');
    const trap = posts[posts.length - 1].topic;
    await page.evaluate(() => { document.getElementById('news-topic').value = ''; });
    answer = says(500, {error: 'server'});            // the database failed
    const broke = await send('lan@example.com');
    answer = {status: 200, contentType: 'text/html', body: '<p>Sign in to the Wi-Fi</p>'};      // somebody else's page, answered in the Worker's place
    const notOurs = await send('lan@example.com');
    answer = null;                                    // the connection drops
    const dropped = await send('lan@example.com');
    ok(n.line === VI.invalid && limit.line === VI.limit && off.line === VI.failed && broke.line === VI.failed && notOurs.line === VI.failed &&
       dropped.line === VI.failed && dropped.typed === 'lan@example.com' && dropped.shown && dropped.seen && dropped.button === 'Đăng ký' && !dropped.done &&
       posts.length === 6 && (await sent()) === 0,
       'refused by the Worker, too many from this connection, not set up, a failure, an answer that isn’t the Worker’s, or no connection: the line says ' +
       'which, where it can be read, what was typed stays, and no event is sent (' + [n.line, limit.line, off.line].map(l => l.slice(0, 24) + '…').join(' / ') + ')');
    ok(asked.length === 6 && asked.every(x => x === 'POST application/json') && trap === 'a program was here',
       'each sign-up goes as the Worker takes it, a POST of JSON, and carries whatever is in the box no guest sees, so the Worker can turn a program away');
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
    // If the page's script never arrives, the form could send nothing: the line with the address to write to shows in its place
    {
      const {ctx: late, page: lp} = await visitor({width: 390, height: 844});
      await late.addInitScript(consent.store, consent.choice({}, V));
      await late.route(/\/assets\/site\.[^/]*js$/, r => r.abort());
      await lp.goto(base + '/vi/menu/', {waitUntil: 'load'});
      await lp.waitForTimeout(200);
      const got = await lp.evaluate(() => { const s = document.querySelector('.footer-news'); return {
        form: getComputedStyle(s.querySelector('form')).display, line: getComputedStyle(s.querySelector('.news-nojs')).display,
        says: s.querySelector('.news-nojs').textContent.trim()}; });
      ok(got.form === 'none' && got.line !== 'none' && got.says === 'Để đăng ký, hãy viết cho chúng tôi qua hello@sol.pizza.',
         'if the page’s script doesn’t arrive: no form that would do nothing, and the line with the address to write to in its place');
      await late.close();
    }
    // Without JavaScript there is no form: a line gives the address to write to
    {
      const plain = await browser.newContext({javaScriptEnabled: false, viewport: {width: 390, height: 844}});
      await plain.route(/typekit\.net/, r => r.fulfill({status: 200, contentType: 'text/css', body: ''}));
      const still = await plain.newPage();
      // ('load': the form is hidden by the stylesheet, which a page without scripts doesn't wait for)
      await still.goto(base + '/vi/menu/', {waitUntil: 'load'});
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

  console.log('Applying for a job');
  {
    // On an open role's page every Apply button opens a window with the application form
    // (apply_dialog() in build/gen.py; build/design/apply.js). Here the check answers POST /api/apply
    // and the CV's PUT itself, as the Worker would in each case (check/forms.js proves the Worker's
    // side), so nothing is ever saved, even on sol.pizza. The role: one open until filled if there
    // is one, so this runs whatever the day.
    const {APPLY_FORM, CV_UPLOAD} = flags();
    const role = ROLES.find(r => r.closes === null) || ROLES.find(r => openAt(r, Date.now()));
    if (!APPLY_FORM) console.log('  (APPLY_FORM is off in build/gen.py: every Apply button is an email, and there is no window to check)');
    else if (!role) console.log('  (no role is open: no page has the window)');
    else {
      const data = JOBS.roles.find(r => r.slug === role.slug), mail = data.email || 'jobs@sol.pizza';
      const at = '/vi/jobs/' + role.slug + '/', REF = 'c'.repeat(32);
      const PDF = Buffer.concat([Buffer.from('%PDF-1.7\n'), Buffer.alloc(900, 0x20)]);
      const {ctx, page} = await visitor({width: 390, height: 844});
      await ctx.addInitScript(consent.store, consent.choice({analytics: true, ads: true}, V));
      const posts = [], files = [], asked = [];
      let answer = null, upload = null, hold = 0;
      const says = (status, body) => ({status, contentType: 'application/json; charset=utf-8', body: JSON.stringify(body)});
      await page.route('**/api/apply', async route => {
        posts.push(route.request().postDataJSON());
        asked.push(route.request().method() + ' ' + (route.request().headers()['content-type'] || ''));
        if (hold) await new Promise(done => setTimeout(done, hold));
        if (answer) await route.fulfill(answer); else await route.abort();
      });
      await page.route('**/api/apply/*/cv', async route => {
        const r = route.request(), sent = r.postDataBuffer();
        files.push({method: r.method(), path: new URL(r.url()).pathname, bytes: sent ? sent.length : null});
        if (upload) await route.fulfill(upload); else await route.abort();
      });
      // The window as it stands: open or not, what it says under each box and over its button, and where the focus is
      const win = () => page.evaluate(() => {
        const w = document.querySelector('dialog.apply-window'), form = w.querySelector('form'), done = w.querySelector('.apply-done'), at = document.activeElement;
        const said = {};
        for (const p of w.querySelectorAll('.field-say')) if (!p.hidden) said[p.id.replace(/^apply-|-say$/g, '')] = p.textContent.trim();
        return {
          open: w.open, hash: location.hash, said, marked: [...form.querySelectorAll('[aria-invalid="true"]')].map(e => e.name).join(' '),
          line: form.querySelector('.apply-line').textContent.trim(), form: !form.hidden,
          button: [...form.querySelectorAll('button[type="submit"] span')].filter(s => !s.hidden).map(s => s.textContent).join(''),
          done: done.hidden ? '' : [...done.querySelectorAll('[data-apply-result]')].filter(p => !p.hidden)
            .map(p => p.getAttribute('data-apply-result') + ': ' + p.textContent.trim()).join(' | '),
          focus: at.id || at.getAttribute('data-apply-result') || at.tagName,
        };
      });
      // How it looks and what it asks for
      const look = () => page.evaluate(() => {
        const w = document.querySelector('dialog.apply-window'), r = w.getBoundingClientRect(), s = getComputedStyle(w), form = w.querySelector('form');
        const label = id => (form.querySelector('label[for="apply-' + id + '"]') || {textContent: ''}).textContent.trim();
        const tick = form.querySelector('[name="keep"]'), box = tick.getBoundingClientRect();
        return {
          fills: Math.round(r.left) === 0 && Math.round(r.top) === 0 && Math.round(r.width) === innerWidth && Math.round(r.height) === innerHeight,
          boxed: r.width <= 640 && Math.abs((r.left + r.right) / 2 - document.documentElement.clientWidth / 2) < 2 && r.top >= 24 && r.bottom <= innerHeight - 23,
          lines: [parseFloat(s.borderTopWidth) > 0 && s.borderTopStyle !== 'none', parseFloat(s.outlineWidth) > 0 && s.outlineStyle !== 'none', s.boxShadow !== 'none']
            .filter(Boolean).length,
          title: w.querySelector('h2').textContent.trim(), h1: document.querySelector('h1').textContent.trim(),
          labels: ['name', 'phone', 'email', 'start', 'answer', 'jobs', 'cv'].map(label), hint: document.getElementById('apply-start-hint').textContent.trim(),
          tick: tick.closest('label').textContent.trim(), ticked: tick.checked, tickBox: Math.round(box.width) + 'x' + Math.round(box.height),
          send: [...form.querySelectorAll('button[type="submit"] span')].filter(x => !x.hidden).map(x => x.textContent).join(''),
          note: form.querySelector('.apply-note').textContent.trim(), fragment: !!document.getElementById('apply'),
          notice: form.querySelector('.apply-note a').getAttribute('href'),
          trap: (t => t.getBoundingClientRect().right < 0 && t.tabIndex === -1 && !!t.closest('[aria-hidden="true"]'))(form.querySelector('[name="topic"]')),
        };
      });
      const events = () => page.evaluate(() => (window.dataLayer || []).filter(e => e[0] === 'event').map(e => [e[1], e[2] || {}]));
      const meta = () => page.evaluate(() => [].map.call((window.fbq && window.fbq.queue) || [], a => [a[0], a[1], a[2] || {}]));
      const sentEvents = async () => (await events()).filter(e => e[0] === 'application_sent');
      const fill = async (boxes = {}) => {
        for (const [name, value] of Object.entries({name: 'Nguyễn Thị Lan', phone: ' 0912 345 678', email: ' Lan.Nguyen@Example.com', start: 'Sau Tết',
          answer: 'Khoảng 180 bánh.\nLò củi.', jobs: 'Bếp pizza, 2 năm.', ...boxes})) await page.fill('#apply-' + name, value);
      };
      const press = async () => { await page.click('.apply-window button[type="submit"]'); await page.waitForTimeout(400); return win(); };
      const openIt = async () => { await page.click('[data-apply-top] a.apply-btn'); await page.waitForTimeout(200); return win(); };
      // The role's page afresh, at its window's address (by way of a blank page: the same address again would not load it anew)
      const arrive = async () => { await page.goto('about:blank'); await page.goto(base + at + '#apply', {waitUntil: 'load'}); await page.waitForTimeout(500); };
      const VI = {
        empty: 'Bạn vui lòng điền mục này.', phone: 'Bạn vui lòng nhập số điện thoại, từ 8 chữ số trở lên.',
        email: 'Địa chỉ email này có vẻ chưa đúng. Bạn vui lòng kiểm tra lại.', jobs: 'Bạn vui lòng viết vài dòng, hoặc đính kèm CV.',
        file: 'CV cần là tệp PDF, JPG hoặc PNG, tối đa 5 MB.', closed: 'Vị trí này đã hết hạn nhận hồ sơ.',
        failed: 'Rất tiếc, hồ sơ chưa được gửi đi. Những gì bạn đã nhập vẫn còn nguyên: bạn vui lòng thử lại, hoặc gửi email tới ' + mail + '.',
        saved: 'saved: Cảm ơn bạn. Chúng tôi đã nhận được hồ sơ. Chúng tôi sẽ đọc trong vòng 5 ngày làm việc và trả lời bạn, dù kết quả thế nào.',
        cvFailed: 'cv-failed: Chúng tôi đã nhận được hồ sơ, nhưng CV của bạn chưa tải lên được. Bạn vui lòng gửi CV tới ' + mail + '.',
        preview: 'preview: Đây là bản xem trước của trang web: chưa có gì được gửi đi.',
      };

      // As the page comes, on a phone, in Vietnamese
      await page.goto(base + at, {waitUntil: 'load'});
      await page.waitForTimeout(500);             // (pixel.js, which listens for a click on an applications address, loads after the page has)
      const built = await page.evaluate(() => ({
        buttons: [...document.querySelectorAll('a.apply-btn')].map(a => a.getAttribute('href')),
        text: [...document.querySelectorAll('a[data-apply]:not(.apply-btn)')].map(a => a.getAttribute('href').split('?')[0]),
        rather: [...document.querySelectorAll('.no-email')].map(p => p.textContent.trim().split('?')[0] + '?'),
        open: document.querySelector('dialog.apply-window').open,
      }));
      ok(built.buttons.length === 3 && built.buttons.every(h => h === '#apply') && built.text.length > 0 && built.text.every(h => h === 'mailto:' + mail) && !built.open &&
         built.rather.length === 2 && built.rather.every(x => x === 'Muốn gửi qua email?'),
         'an open role’s page: each Apply button leads to the window (#apply), the description’s own address is still an email, and under the buttons is the ' +
         'other way, “Muốn gửi qua email?” (' + built.buttons.join(' ') + ' · ' + built.rather[0] + ')');
      let w = await openIt();
      let seen = await look();
      ok(w.open && w.hash === '#apply' && w.focus === 'apply-h' && seen.fills && seen.lines === 0 && seen.title === 'Ứng tuyển: ' + seen.h1 && !seen.fragment,
         'pressing one opens it: the whole screen on a phone, with no line round it, titled with the role, the title in focus and #apply in the address (' +
         seen.title + ')');
      const labels = ['Họ tên', 'Số điện thoại hoặc Zalo', 'Email (không bắt buộc)', 'Bạn có thể bắt đầu khi nào?', data.question_vi]
        .concat(CV_UPLOAD ? ['Vài dòng về những công việc bạn đã làm (hoặc đính kèm CV)', 'CV của bạn: tệp PDF hoặc ảnh chụp, tối đa 5 MB'] : ['Vài dòng về những công việc bạn đã làm', '']);
      ok(JSON.stringify(seen.labels) === JSON.stringify(labels) && seen.hint === 'Đi làm ngay, sau Tết, hoặc một ngày cụ thể' &&
         seen.tick === 'Lưu thông tin của tôi trong 12 tháng, phòng khi có vị trí khác.' && !seen.ticked && seen.tickBox === '20x20' && seen.send === 'Gửi hồ sơ' &&
         seen.note === 'Khi gửi, bạn đồng ý để Sol (Công ty TNHH Aurelian) dùng thông tin này để xem xét bạn cho vị trí này. Xem thông báo bảo mật dành cho ứng viên.' &&
         /^\/(vi\/)?privacy\/$/.test(seen.notice) && seen.trap,
         'what it asks for: a name, a phone or Zalo number, an email address if they like, when they can start, the role’s own question, the jobs they’ve ' +
         'done' + (CV_UPLOAD ? ' or a CV' : '') + ', and a tick box, not ticked and not stretched (' + seen.tickBox + '); under the button, the line that leads to the applicants’ ' +
         'notice (' + seen.notice + '); and a trap no person sees' +
         (JSON.stringify(seen.labels) === JSON.stringify(labels) ? '' : ' (' + seen.labels.join(' | ') + ')'));
      const quiet = [await events(), await meta()];
      ok(!quiet[0].some(e => /email_click|application_sent/.test(e[0])) && !quiet[1].some(m => m[1] === 'Lead'),
         'opening the window is not a Lead, nor a click on an email: no event is sent');

      // What is missing is said in words, under its own box
      w = await press();
      ok(JSON.stringify(w.said) === JSON.stringify({name: VI.empty, phone: VI.empty, start: VI.empty, answer: VI.empty, jobs: CV_UPLOAD ? VI.jobs : VI.empty}) &&
         w.marked === 'name phone start answer jobs' && w.focus === 'apply-name' && posts.length === 0 && w.open,
         'sent empty: each box that is needed says so in words under it (' + VI.empty + ' / ' + (w.said.jobs || '') + '), the first one takes the focus, and nothing is sent');
      await page.fill('#apply-name', 'Nguyễn Thị Lan');
      const typedIn = await win();
      await page.fill('#apply-phone', '091 2345');
      await page.fill('#apply-email', 'nguyễn@example.com');
      w = await press();
      await page.fill('#apply-email', 'lan@yahô.com');           // (an accent after the @, which the box hands over as xn--yah-mna.com)
      const idn = await press();
      ok(typedIn.said.name === undefined && typedIn.said.phone === VI.empty && w.said.phone === VI.phone && w.said.email === VI.email && w.focus === 'apply-phone' &&
         idn.said.email === VI.email && posts.length === 0,
         'typing in a box takes its line away; a phone number under 8 digits and an email address that isn’t one, an accent after the @ included, are ' +
         'each told so (' + w.said.phone + ')');
      if (CV_UPLOAD) {
        await page.setInputFiles('#apply-cv', {name: 'cv.docx', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          buffer: Buffer.concat([Buffer.from([0x50, 0x4b, 3, 4]), Buffer.alloc(300, 0x20)])});
        const docx = await win();
        const emptied = await page.$eval('#apply-cv', el => el.files.length);
        await page.setInputFiles('#apply-cv', {name: 'cv.pdf', mimeType: 'application/pdf', buffer: Buffer.alloc(5 * 1024 * 1024 + 1, 0x20)});
        const large = await win();
        await fill({jobs: ''});
        w = await press();
        // (the jobs' line was there since the form was sent empty: a file that doesn't fit is no CV, so it stays)
        ok(docx.said.cv === VI.file && docx.said.jobs === VI.jobs && emptied === 0 && large.said.cv === VI.file &&
           (await page.$eval('#apply-cv', el => el.files.length)) === 0 && w.said.cv === undefined && w.said.jobs === VI.jobs && w.focus === 'apply-jobs' && posts.length === 0,
           'a file that isn’t a PDF, a JPG or a PNG, or is over 5 MB: its box says so as soon as it is chosen, and the file is taken out of the box ' +
           'again, so it never holds the form back; with no jobs typed either, the form asks for one of the two (' + docx.said.cv + ')');
      }

      // Closing keeps what was typed, and the address follows the window
      await page.click('.apply-close');
      await page.waitForTimeout(250);
      const shut = await win();
      await openIt();
      const kept = await page.inputValue('#apply-name');
      await page.keyboard.press('Escape');
      await page.waitForTimeout(250);
      const escaped = await win();
      await openIt();
      await page.goBack({waitUntil: 'commit'});
      await page.waitForTimeout(250);
      const back = await win();
      await page.goForward({waitUntil: 'commit'});
      await page.waitForTimeout(250);
      const forward = await win();
      ok(!shut.open && shut.hash === '' && kept === 'Nguyễn Thị Lan' && !escaped.open && escaped.hash === '' && !back.open && back.hash === '' && forward.open &&
         forward.hash === '#apply' && new URL(page.url()).pathname === at,
         'closing it, with its button, Esc or Back, takes #apply off the address and keeps what was typed; Forward opens it again');

      // Sent and saved: one request however often the button is pressed, then the CV by itself
      answer = says(200, CV_UPLOAD ? {ok: true, ref: REF} : {ok: true});
      upload = says(200, {ok: true});
      hold = 500;
      await fill(CV_UPLOAD ? {jobs: ''} : {});
      if (CV_UPLOAD) await page.setInputFiles('#apply-cv', {name: 'CV Lan.pdf', mimeType: 'application/pdf', buffer: PDF});
      await page.evaluate(() => { const b = document.querySelector('.apply-window button[type="submit"]'); b.click(); b.click(); });
      await page.waitForTimeout(150);
      const going = await win();
      await page.evaluate(() => document.querySelector('.apply-window button[type="submit"]').click());
      const early = (await sentEvents()).length;
      await page.waitForTimeout(1200);
      hold = 0;
      w = await win();
      const want = {role: role.slug, lang: 'vi', id: 'x', name: 'Nguyễn Thị Lan', phone: '0912 345 678', email: 'lan.nguyen@example.com', start: 'Sau Tết',
        answer: 'Khoảng 180 bánh.\nLò củi.', jobs: CV_UPLOAD ? '' : 'Bếp pizza, 2 năm.', cv: CV_UPLOAD, keep: false, topic: ''};
      ok(going.button === 'Đang gửi…' && early === 0 && posts.length === 1 && /^[0-9a-f]{8}-[0-9a-f-]{27}$/.test(posts[0].id) &&
         JSON.stringify({...posts[0], id: 'x'}) === JSON.stringify(want),
         'while it goes the button says so, three presses send one request, and it carries the role, the page’s language, an id of its own and what was ' +
         'typed, the email address in lower case (' + JSON.stringify({...(posts[0] || {}), id: '…'}) + ')');
      if (CV_UPLOAD) {
        const up = files[0] || {};
        ok(files.length === 1 && up.method === 'PUT' && up.path === '/api/apply/' + REF + '/cv' && (up.bytes === null || up.bytes === PDF.length),
           'then the CV goes by itself, to the address the answer gave: ' + up.method + ' ' + up.path + ' (' + (up.bytes === null ? 'its size isn’t seen from here' : up.bytes + ' bytes') + ')');
      }
      const told = await page.evaluate(() => JSON.stringify(window.dataLayer || []) + ' ' + JSON.stringify((window.fbq && window.fbq.queue) || []) + ' ' + location.href);
      const named = await page.getAttribute('body', 'data-role');
      let gone = await sentEvents(), leads = (await meta()).filter(m => m[1] === 'Lead');
      ok(w.done === VI.saved && !w.form && w.focus === 'saved' && !!named && gone.length === 1 && JSON.stringify(gone[0][1]) === JSON.stringify({content_name: named}) &&
         leads.length === 1 && leads[0][0] === 'track' && JSON.stringify(leads[0][2]) === JSON.stringify({content_category: 'Job application', content_name: named}) &&
         // (a word from every box that was typed in: with no CV box, the one about past jobs is too)
         !/Nguyễn|0912|example\.com|180 bánh|Sau Tết|2 năm/.test(told),
         'saved: the form gives way to the thank-you, which takes the focus; application_sent is sent once, then and not on the press, with the role and ' +
         'nothing typed, and with Advertising yes it is Meta’s Lead (' + JSON.stringify(leads[0] || []) + ')');
      // Meta's own script, left to itself, reads a form's boxes when its button is pressed:
      // it sends them hashed with its events ("Automatic advanced matching"), and asks Meta
      // about the email address (its "lookup"). The checks never load that script, so they
      // can't see what it does. What they hold the site to is what it tells that script
      // before it starts, and in which order: no automatic set-up, out of the matching, out
      // of the lookup, and only then start. (What those three do was seen in a browser.)
      const told2 = await page.evaluate(() => [].map.call((window.fbq && window.fbq.queue) || [], a => [].slice.call(a)).slice(0, 4));
      const pixelId = (told2[0] || [])[3] || '';
      ok(/^\d{6,}$/.test(pixelId) && JSON.stringify(told2) === JSON.stringify([['set', 'autoConfig', false, pixelId], ['optOut', pixelId, 'AutomaticMatching'],
        ['optOut', pixelId, 'PrivacyPreservingDataLookup'], ['init', pixelId]]),
         'before the pixel starts, the site tells Meta’s script to set nothing up by itself and takes the pixel out of Meta’s matching and of its lookup, ' +
         'the two things that read a form’s boxes (' + JSON.stringify(told2) + ')');
      await page.click('.apply-done [data-apply-close]');
      await page.waitForTimeout(250);
      const after = await win();
      const again = await openIt();
      ok(!after.open && again.open && again.done === VI.saved && !again.form && again.focus === 'saved',
         'its Close button closes the window; opened again it still says the application is in, with no form to send twice');

      // /jobs/<slug>/#apply opens the window by itself. Saved, but the CV didn't go: it says so, and where to email it
      await arrive();
      const byAddress = await win();
      ok(byAddress.open && byAddress.focus === 'apply-h' && byAddress.form, at + '#apply opens the window by itself, so a link or an ad can lead straight to it');
      if (CV_UPLOAD) {
        posts.length = 0;
        files.length = 0;
        answer = says(200, {ok: true, ref: REF});
        upload = says(502, {error: 'bucket'});
        await fill({jobs: ''});
        await page.setInputFiles('#apply-cv', {name: 'cv.png', mimeType: 'image/png', buffer: Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(400)])});
        const lost = await press();
        const link = await page.$eval('.apply-done [data-apply-result="cv-failed"] a', a => a.getAttribute('href'));
        // (pressing that address, to send the CV: the application has had its Lead, and this is not a second one)
        const leadsAt = async () => (await meta()).filter(m => m[1] === 'Lead').length;
        const oneLead = await leadsAt();
        await page.evaluate(() => {
          const a = document.querySelector('.apply-done [data-apply-result="cv-failed"] a');
          a.addEventListener('click', e => e.preventDefault());       // (no email app is opened by the check)
          a.click();
        });
        const stillOne = await leadsAt();
        const once = (await sentEvents()).length;
        // (and where the Worker has no bucket, its answer gives no address for the CV: the same line, and nothing is sent after the form)
        await arrive();
        files.length = 0;
        answer = says(200, {ok: true});
        await fill({jobs: ''});
        await page.setInputFiles('#apply-cv', {name: 'cv.pdf', mimeType: 'application/pdf', buffer: PDF});
        const nowhere = await press();
        ok(lost.done === VI.cvFailed && lost.focus === 'cv-failed' && link === 'mailto:' + mail && once === 1 && nowhere.done === VI.cvFailed && files.length === 0,
           'saved, but the CV didn’t go (the bucket said no, or there is none): it says the application is in and asks for the CV by email, and the event ' +
           'is still sent, once (' + lost.done.slice(0, 60) + '…)');
        ok(oneLead === stillOne && oneLead > 0, 'and pressing the address in that line, to email the CV, is not a second Lead for the same application (' +
           stillOne + ' in all on this page)');
        await arrive();
      }

      // Not saved: it says so, and what was typed stays
      posts.length = 0;
      await fill();
      answer = says(503, {error: 'not set up'});
      const off = await press();
      answer = null;                                    // the connection drops
      const dropped = await press();
      const still = await page.inputValue('#apply-answer');
      answer = says(429, {error: 'limit'});
      const limit = await press();
      answer = says(500, {error: 'server'});            // the database failed
      const broke = await press();
      answer = {status: 200, contentType: 'text/html', body: '<p>Sign in to the Wi-Fi</p>'};      // somebody else's page, answered in the Worker's place
      const notOurs = await press();
      answer = says(409, {error: 'closed'});
      await page.evaluate(() => { document.getElementById('apply-topic').value = 'a program was here'; });      // the trap, filled in as a program would
      const closedNow = await press();
      const trap = posts[posts.length - 1].topic;
      await page.evaluate(() => { document.getElementById('apply-topic').value = ''; });
      answer = says(400, {error: 'invalid', field: 'phone'});
      const refused = await press();
      const none = (await sentEvents()).length;
      ok(off.line === VI.failed && dropped.line === VI.failed && limit.line === VI.failed && broke.line === VI.failed && notOurs.line === VI.failed && off.form &&
         off.open && off.button === 'Gửi hồ sơ' && !off.done && !notOurs.done && still === 'Khoảng 180 bánh.\nLò củi.' && closedNow.line === VI.closed &&
         refused.said.phone === VI.phone && refused.focus === 'apply-phone' && posts.length === 7 && new Set(posts.map(p => p.id)).size === 1 && none === 0,
         'not set up, no connection, too many, a failure, an answer that isn’t the Worker’s, the role closed, or a box the Worker refuses: it says which, ' +
         'what was typed stays, every try carries the same id, and no event is sent (' + [off.line, closedNow.line].map(l => l.slice(0, 30) + '…').join(' / ') + ')');
      ok(asked.every(x => x === 'POST application/json') && trap === 'a program was here',
         'each application goes as the Worker takes it, a POST of JSON, and carries whatever is in the box no person sees');
      answer = says(200, {ok: true, dry_run: true});
      w = await press();
      ok(w.done === VI.preview && !w.form && w.focus === 'preview' && (await sentEvents()).length === 0,
         'on a Preview, which keeps nothing: the form gives way to a line that says so, and no event is sent (' + w.done + ')');

      // A laptop, in English: a box over the page, with one line round it
      await page.setViewportSize({width: 1280, height: 900});
      await page.goto(base + '/jobs/' + role.slug + '/', {waitUntil: 'load'});
      await page.waitForTimeout(500);
      posts.length = 0;
      await openIt();
      seen = await look();
      await page.mouse.click(640, 450);                 // inside the box
      const inside = (await win()).open;
      // (a press on the window's own scrollbar lands on the window itself, within its box: not a click outside)
      const onItsBar = await page.evaluate(() => {
        const w = document.querySelector('dialog.apply-window'), r = w.getBoundingClientRect(), at = {bubbles: true, clientX: r.right - 4, clientY: r.top + 200};
        w.dispatchEvent(new MouseEvent('mousedown', at));
        w.dispatchEvent(new MouseEvent('click', at));
        return w.open;
      });
      await page.mouse.click(12, 12);                   // on the dimmed page
      await page.waitForTimeout(250);
      const outside = (await win()).open;
      const english = ['Your name', 'Phone or Zalo', 'Email (optional)', 'When can you start?', data.question]
        .concat(CV_UPLOAD ? ['The jobs you’ve done, in a few lines (or attach your CV)', 'Your CV: a PDF or a photo, up to 5 MB'] : ['The jobs you’ve done, in a few lines', '']);
      ok(!seen.fills && seen.boxed && seen.lines === 1 && seen.title === 'Apply: ' + seen.h1 && JSON.stringify(seen.labels) === JSON.stringify(english) &&
         seen.hint === 'Right away, after Tết, or a date' && seen.tick === 'Keep my details for 12 months, in case another role opens.' && seen.send === 'Send application' &&
         seen.note === 'By sending this, you agree that Sol (Aurelian Company Limited) may use it to consider you for this role. See the applicant privacy notice.' &&
         seen.notice === '/privacy/' && inside && onItsBar && !outside,
         'on a laptop it is a box over the page, with one line round it and never two, in English on the English page; a click on the dimmed page closes it, ' +
         'one in the box or on its scrollbar doesn’t (' + seen.title + ')');
      await openIt();
      await fill();
      await page.check('.apply-window [name="keep"]');
      answer = says(200, {ok: true});
      w = await press();
      gone = await sentEvents();
      ok(w.done === 'saved: Thank you. We have your application. We’ll read it within 5 working days and reply, whatever the answer.' && posts.length === 1 &&
         posts[0].lang === 'en' && posts[0].keep === true && posts[0].cv === false && posts[0].jobs === 'Bếp pizza, 2 năm.' && gone.length === 1 &&
         gone[0][1].content_name === seen.h1 && files.length === 0,
         'sent without a CV, the box ticked: one request, in English, and the thank-you; the event names the role by its English title (' + (gone[0] || [0, {}])[1].content_name + ')');

      // A card's Apply on /jobs/ leads to the window on its role's page
      await page.goto(base + '/vi/jobs/', {waitUntil: 'load'});
      const cards = await page.$$eval('.role a.apply-btn', as => as.filter(a => a.offsetParent).map(a => a.getAttribute('href')));
      const open = ROLES.filter(r => openAt(r, Date.now())).map(r => '/vi/jobs/' + r.slug + '/#apply');
      await page.click('#role-' + role.slug + ' a.apply-btn');
      await page.waitForURL(base + at + '#apply');
      await page.waitForTimeout(600);
      const landed = await win();
      ok(cards.sort().join() === open.sort().join() && landed.open && landed.focus === 'apply-h',
         'on /jobs/ each open role’s Apply leads to /jobs/<slug>/#apply, in the page’s language, and the window is open on arriving (' + cards.length + ' cards)');
      // Reached by its address and closed: EN · VI lead to the page, not back into the window
      const links = () => page.$$eval('[data-lang-link]', as => as.filter(a => a.hash === '#apply').length + ' of ' + as.length);
      const withIt = await links();
      await page.keyboard.press('Escape');
      await page.waitForTimeout(250);
      const closedBy = await win(), without = await links();
      // And opened by the page's own button, then Back, Forward and Esc: one Back more leaves for the page before
      await openIt();
      await page.goBack({waitUntil: 'commit'});
      await page.waitForTimeout(250);
      await page.goForward({waitUntil: 'commit'});
      await page.waitForTimeout(250);
      const forwardAgain = await win();
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
      const escapedAgain = await win();
      await page.goBack({waitUntil: 'load'});
      await page.waitForTimeout(250);
      ok(/^[1-9]\d* of /.test(withIt) && !closedBy.open && closedBy.hash === '' && /^0 of [1-9]/.test(without) && forwardAgain.open && !escapedAgain.open &&
         escapedAgain.hash === '' && new URL(page.url()).pathname === '/vi/jobs/',
         'reached by its address and closed, the address is the page’s own and EN · VI lead to the page, not back into the window; and after Back, ' +
         'Forward and Esc the history holds the page once: one Back more goes to the page before (' + withIt + ' links had #apply, ' + without + ' after)');
      await ctx.close();

      // Email stays as the other way: in a browser that can't open the window, and without JavaScript
      {
        const {ctx: old, page: op} = await visitor({width: 390, height: 844});
        await old.addInitScript(consent.store, consent.choice({analytics: true, ads: true}, V));
        await old.addInitScript(() => { delete window.HTMLDialogElement.prototype.showModal; });
        await op.goto(base + at, {waitUntil: 'load'});
        await op.waitForTimeout(600);
        await op.evaluate(() => document.addEventListener('click', e => e.preventDefault()));
        const emails = await op.$$eval('a.apply-btn', as => as.map(a => a.getAttribute('href')));
        await op.click('[data-apply-top] a.apply-btn');
        const lead = (await op.evaluate(() => [].map.call((window.fbq && window.fbq.queue) || [], a => a[1]))).filter(n => n === 'Lead').length;
        const stays = await op.evaluate(() => { const w = document.querySelector('dialog.apply-window'); return !w.open && !w.getClientRects().length && location.hash === ''; });
        await op.goto(base + '/vi/jobs/', {waitUntil: 'load'});
        const cardEmails = await op.$$eval('.role a.apply-btn', as => as.filter(a => a.offsetParent).map(a => a.getAttribute('href')));
        ok(emails.length === 3 && emails.every(h => h.startsWith('mailto:' + mail + '?subject=')) && lead === 1 && stays &&
           cardEmails.length > 0 && cardEmails.every(h => /^mailto:/.test(h)),
           'a browser that can’t open the window (no showModal): every Apply button stays the email it was built as, on the role’s page and on /jobs/, ' +
           'and pressing one is the Lead it has always been');
        await old.close();
        // And one that doesn't know <dialog> at all (an iPhone not updated since early 2022).
        // To it the window is a tag it has never heard of, which no rule of its own hides:
        // the page is served here with the tag renamed, which is how such a browser reads it.
        const {ctx: older, page: xp} = await visitor({width: 390, height: 844});
        await older.addInitScript(consent.store, consent.choice({}, V));
        await older.route(u => u.pathname === at, async route => {
          const res = await route.fetch();
          await route.fulfill({response: res, body: (await res.text()).replace(/<dialog /g, '<x-dialog ').replace(/<\/dialog>/g, '</x-dialog>')});
        });
        await xp.goto(base + at, {waitUntil: 'load'});
        await xp.waitForTimeout(500);
        const unknown = await xp.evaluate(() => {
          const w = document.getElementById('apply-window');
          return {tag: w.tagName, drawn: w.getClientRects().length, emails: [...document.querySelectorAll('a.apply-btn')].every(a => /^mailto:/.test(a.getAttribute('href')))};
        });
        ok(unknown.tag === 'X-DIALOG' && unknown.drawn === 0 && unknown.emails,
           'a browser that doesn’t know <dialog>: the form is not drawn at the end of the page, where its Send button would do nothing, and the Apply ' +
           'buttons are emails');
        await older.close();
        const plain = await browser.newContext({javaScriptEnabled: false, viewport: {width: 390, height: 844}});
        const still2 = await plain.newPage();
        await still2.goto(base + at, {waitUntil: 'domcontentloaded'});
        const html = await still2.content();
        const hrefs = [...html.matchAll(/<a class="[^"]*\bapply-btn"[^>]*?\shref="([^"]*)"/g)].map(m => m[1]);
        ok(hrefs.length === 3 && hrefs.every(h => h.startsWith('mailto:' + mail + '?subject=')) && /<dialog class="apply-window" id="apply-window"(?![^>]*\sopen[\s=>])/.test(html),
           'without JavaScript: the Apply buttons are emails, and the window stays shut');
        await plain.close();
      }

      // A role that has closed never opens it: not from its address, and not from a page left open past its time
      // (one that is still open, where there is one: a role that had closed before the build has no window to try)
      const timed = ROLES.find(r => r.closes !== null && openAt(r, Date.now())) || ROLES.find(r => r.closes !== null);
      if (timed) {
        const {ctx: c2, page: late} = await visitor({width: 390, height: 844});
        await c2.addInitScript(consent.store, consent.choice({}, V));
        await late.clock.setFixedTime(new Date(timed.closes + 3600e3));
        await late.goto(base + '/jobs/' + timed.slug + '/#apply', {waitUntil: 'load'});
        await late.waitForTimeout(400);
        const state = () => late.evaluate(() => { const w = document.querySelector('dialog.apply-window'); return {window: !!w, open: !!w && w.open,
          buttons: [...document.querySelectorAll('a.apply-btn')].filter(a => a.offsetParent).length, closed: document.documentElement.classList.contains('round-closed')}; });
        const past = await state();
        let during = null;
        if (past.window && Date.now() < timed.closes) {
          await late.clock.setFixedTime(new Date(timed.closes - 60e3));
          await late.goto(base + '/jobs/' + timed.slug + '/', {waitUntil: 'load'});
          await late.waitForTimeout(400);
          const before = await state();
          await late.clock.setFixedTime(new Date(timed.closes + 60e3));
          await late.evaluate(() => document.querySelector('[data-apply-top] a.apply-btn').click());
          await late.waitForTimeout(250);
          during = {before, after: await state()};
        }
        ok(!past.open && past.buttons === 0 && past.closed && (!during || (during.before.buttons > 0 && !during.before.open && !during.after.open && during.after.closed)),
           'a role that has closed never opens it: /jobs/' + timed.slug + '/#apply an hour after its time shows the closed note and no window' +
           (during ? '; and on a page left open past the time, Apply closes the page instead of opening the window' : ''));
        await c2.close();
      }
    }
  }

  if (server) {
    console.log('The pages and the Worker together');
    // Above, each page is checked against the check's own answers, and check/forms.js checks the Worker against requests of its own
    // making. Here, where the check serves the files, what a page really sends is handed to the Worker's own code, over a real
    // SQLite database and a bucket in memory, and what was kept is looked at: the two fit, or a guest reads "that didn't go through".
    const worker = await theWorker('index.js', {fresh: true}), db = d1(), cvs = r2();
    const {ctx, page} = await visitor({width: 390, height: 844});
    await ctx.addInitScript(consent.store, consent.choice({}, V));
    const went = [];
    const through = async route => {
      const q = route.request(), had = await q.allHeaders(), headers = {};
      for (const k of ['origin', 'content-type', 'sec-fetch-site']) if (had[k]) headers[k] = had[k];
      went.push(q.method() + ' ' + new URL(q.url()).pathname.replace(/[0-9a-f]{32}/, '<ref>') + ' ' + (had['content-type'] || ''));
      const res = await worker.fetch(new Request(q.url(), {method: q.method(), headers, body: q.postDataBuffer() || undefined}),
        {PEOPLE_DB: db, CVS: cvs, ASSETS: {fetch: async () => new Response('')}}, {waitUntil() {}});
      await route.fulfill({status: res.status, contentType: res.headers.get('Content-Type') || 'application/json', body: Buffer.from(await res.arrayBuffer())});
    };
    await page.route('**/api/newsletter', through);
    await page.route('**/api/apply', through);
    await page.route('**/api/apply/*/cv', through);
    const all = sql => db.sqlite.prepare(sql).all().map(r => ({...r}));
    await page.goto(base + '/vi/menu/', {waitUntil: 'load'});
    await page.fill('#news-email', ' Lan.Nguyen@Example.com');
    await page.click('.news-form button');
    await page.waitForTimeout(500);
    const told = await page.$$eval('[data-news-done]', els => els.filter(e => !e.hidden).map(e => e.getAttribute('data-news-done')).join());
    const kept = all('SELECT email, lang, page FROM newsletter');
    ok(told === 'saved' && JSON.stringify(kept) === JSON.stringify([{email: 'lan.nguyen@example.com', lang: 'vi', page: '/vi/menu/'}]),
       'a sign-up typed into a footer, sent by the page and taken by the Worker’s own code: the page says it is on the list, and the list has it (' +
       JSON.stringify(kept) + ')');
    const {APPLY_FORM, CV_UPLOAD} = flags();
    const role = ROLES.find(r => r.closes === null) || ROLES.find(r => openAt(r, Date.now()));
    if (APPLY_FORM && role) {
      const PDF = Buffer.concat([Buffer.from('%PDF-1.7\n'), Buffer.alloc(900, 0x20)]);
      await page.goto(base + '/vi/jobs/' + role.slug + '/#apply', {waitUntil: 'load'});
      await page.waitForTimeout(500);
      for (const [name, value] of Object.entries({name: 'Nguyễn Thị Lan', phone: '0912 345 678', email: 'Lan.Nguyen@Example.com', start: 'Sau Tết',
        answer: 'Khoảng 180 bánh.\nLò củi.', jobs: 'Bếp pizza, 2 năm.'})) await page.fill('#apply-' + name, value);
      if (CV_UPLOAD) await page.setInputFiles('#apply-cv', {name: 'CV Lan.pdf', mimeType: 'application/pdf', buffer: PDF});
      await page.check('.apply-window [name="keep"]');
      await page.click('.apply-window button[type="submit"]');
      await page.waitForTimeout(900);
      const done = await page.$$eval('.apply-done [data-apply-result]', els => els.filter(e => !e.hidden).map(e => e.getAttribute('data-apply-result')).join());
      const rows = all('SELECT role, lang, name, phone, email, start, answer, jobs, keep, cv_type, cv_bytes FROM applications');
      const want = {role: role.slug, lang: 'vi', name: 'Nguyễn Thị Lan', phone: '0912 345 678', email: 'lan.nguyen@example.com', start: 'Sau Tết',
        answer: 'Khoảng 180 bánh.\nLò củi.', jobs: 'Bếp pizza, 2 năm.', keep: 1, cv_type: CV_UPLOAD ? 'pdf' : '', cv_bytes: CV_UPLOAD ? PDF.length : 0};
      const file = [...cvs.files.values()][0];
      ok(done === 'saved' && JSON.stringify(rows) === JSON.stringify([want]) &&
         (CV_UPLOAD ? cvs.files.size === 1 && file.type === 'application/pdf' && Buffer.compare(Buffer.from(file.bytes), PDF) === 0 : cvs.files.size === 0),
         'an application filled in on a role’s page, sent by the page and taken by the Worker’s own code: the page says “we have your application”, the ' +
         'database has it as typed' + (CV_UPLOAD ? ', and the bucket has the CV, byte for byte' : ''));
      ok(JSON.stringify(went) === JSON.stringify(['POST /api/newsletter application/json', 'POST /api/apply application/json']
        .concat(CV_UPLOAD ? ['PUT /api/apply/<ref>/cv application/pdf'] : [])), 'and these were the requests, and no others: ' + went.join(', '));
    }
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
        if (['Top', 'Right', 'Bottom', 'Left'].some(side => drawn(s, side) && s['border' + side + 'Style'] === 'double')) out.push(name(e) + ' has a border drawn double');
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
    // And with the window for applying open, on an open role's page: one line round it on a laptop,
    // none on a phone, and none doubled inside it
    const applying = flags().APPLY_FORM && (ROLES.find(r => r.closes === null) || ROLES.find(r => openAt(r, Date.now())));
    let windows = 0;
    for (const width of applying ? [390, 1280] : []) {
      const {ctx, page} = await visitor({width, height: 900});
      await ctx.addInitScript(consent.store, consent.choice({}, V));
      await ctx.route('**/api/apply', r => r.fulfill({status: 200, contentType: 'application/json; charset=utf-8', body: '{"ok":true}'}));
      for (const p of ['/jobs/' + applying.slug + '/', '/vi/jobs/' + applying.slug + '/']) {
        await page.goto(base + p + '#apply', {waitUntil: 'load'});
        await page.waitForTimeout(400);
        if (!(await page.evaluate(() => document.querySelector('dialog.apply-window').open))) { found.push(p + ' at ' + width + ': the window did not open'); continue; }
        windows++;
        for (const d of await page.evaluate(doubled)) found.push(p + ' at ' + width + ', the window open: ' + d);
        // And once it has said the application is in: the thank-you, with its Close button
        for (const [box, value] of Object.entries({name: 'TEST', phone: '0900 000 000', start: 'Now', answer: 'An answer.', jobs: 'Two years.'})) await page.fill('#apply-' + box, value);
        await page.click('.apply-window button[type="submit"]');
        await page.waitForTimeout(400);
        if (await page.evaluate(() => document.querySelector('.apply-done').hidden)) found.push(p + ' at ' + width + ': the window did not say the application is in');
        for (const d of await page.evaluate(doubled)) found.push(p + ' at ' + width + ', the window saying it is in: ' + d);
      }
      await ctx.close();
    }
    ok(pages.length > 20 && !found.length, 'no two lines with nothing between them, on ' + pages.length + ' pages at a phone’s width and ' +
       'a laptop’s, nor in the cookie banner' + (applying ? ', nor with the window for applying open, as a form and once it has said the application is in (' + windows + ' of 4)' : '') +
       (found.length ? ' (' + found.join('; ') + ')' : ''));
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
  console.log((failures ? failures + ' failed' : 'all passed') + (notRun ? ', ' + notRun + ' not run here (see the note above)' : ''));
  process.exit(failures ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(1); });
