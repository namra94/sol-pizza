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
    ok(!(await page.isVisible('.sitebar-logo img')), 'the bar has no small logo at the top of the page');
    await page.mouse.wheel(0, 900);
    await page.waitForTimeout(600);
    ok(await page.isVisible('.sitebar-logo img') && (await page.$eval('.sitebar', b => b.getBoundingClientRect().top)) === 0,
       'scrolled: the bar stays at the top with the small logo');
    ok(await page.isVisible('.sitebar .btn-red'), 'scrolled: Book is still there');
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

  // Pages in parts (/booking/, /privacy/): where a page ended up, and whether a part's
  // heading landed clear of the bar that stays at the top (wide screens), in the top half
  const where = async page => { const u = new URL(page.url()); return u.pathname + u.search + u.hash; };
  const lands = async (page, heading) => {
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
    return page.evaluate(h => {
      const bar = document.querySelector('.sitebar'), r = document.querySelector(h).getBoundingClientRect();
      const end = bar && getComputedStyle(bar).display !== 'none' ? Math.max(0, bar.getBoundingClientRect().bottom) : 0;
      return {end: Math.round(end), top: Math.round(r.top), clear: r.top >= end && r.bottom < innerHeight / 2};
    }, heading);
  };

  console.log('One page for booking, Visit and private dining');
  {
    // /booking/ has three parts: the booking box (#book), Visit (#visit) and groups and
    // private dining (#private-dining, its form at #enquire). The old pages lead to their
    // part, and a link to a part lands with its heading clear of the bar at the top.
    const parts = [['#book', '#book h1'], ['#visit', '#s-visit'], ['#private-dining', '#s-private-dining'], ['#enquire', '#s-enquire']];
    const {ctx, page} = await visitor({width: 1280, height: 900});
    await ctx.addInitScript(consent.store, consent.choice({}, V));
    if ((await page.goto(base + '/booking/', {waitUntil: 'domcontentloaded'})).status() !== 200) {
      console.log('  (no /booking/ in this build: not checked)');
    } else {
      const tabs = await page.$$eval('.sitebar .nav-links a', as => as.map(a => a.getAttribute('href')));
      ok(tabs.includes('/booking/#visit') && !tabs.some(t => /private-dining|visit-us/.test(t)),
         'the Visit tab leads to its part of the booking page, and private dining has no tab (' + tabs.join(' ') + ')');
      for (const [from, to] of [['/visit-us/', '/booking/#visit'], ['/private-dining', '/booking/#private-dining'],
                                ['/vi/visit-us', '/vi/booking/#visit'], ['/vi/private-dining/', '/vi/booking/#private-dining'],
                                ['/visit-us/?lang=vi', '/vi/booking/#visit']]) {
        await page.goto(base + from, {waitUntil: 'domcontentloaded'});
        await page.waitForURL(u => u.pathname + u.search + u.hash === to, {timeout: 5000}).catch(() => {});
        ok(await where(page) === to, 'the old address ' + from + ' leads to ' + to + ' (' + await where(page) + ')');
      }
      for (const [hash, heading] of parts) {
        await page.goto('about:blank');                     // a fresh arrival, not a jump within the page
        await page.goto(base + '/booking/' + hash, {waitUntil: 'domcontentloaded'});
        const m = await lands(page, heading);
        ok(m.clear, '/booking/' + hash + ' on a laptop: its heading is clear of the bar at the top (at ' + m.top + 'px, the bar ends at ' + m.end + ')');
      }
      const phone = await visitor({width: 390, height: 844});
      await phone.ctx.addInitScript(consent.store, consent.choice({}, V));
      for (const [hash, heading] of parts) {
        await phone.page.goto('about:blank');
        await phone.page.goto(base + '/vi/booking/' + hash, {waitUntil: 'domcontentloaded'});
        const m = await lands(phone.page, heading);
        ok(m.clear, '/vi/booking/' + hash + ' on a phone: its heading is at the top of the window (at ' + m.top + 'px)');
      }
      await phone.ctx.close();
    }
    await ctx.close();
  }

  console.log('One page for privacy and cookies');
  {
    // /privacy/ has the applicant privacy notice, then the cookie notice at #cookies. The
    // old /privacy/cookies/ leads there, and so does the cookie banner's "Cookie notice"
    // link; the footer has one "Privacy & cookies" link, beside Cookie settings.
    const {ctx, page} = await visitor({width: 1280, height: 900});
    await ctx.addInitScript(consent.store, consent.choice({}, V));
    for (const [from, to] of [['/privacy/cookies/', '/privacy/#cookies'], ['/privacy/cookies', '/privacy/#cookies'],
                              ['/vi/privacy/cookies/', '/vi/privacy/#cookies'], ['/vi/privacy/cookies', '/vi/privacy/#cookies']]) {
      await page.goto(base + from, {waitUntil: 'domcontentloaded'});
      ok(await where(page) === to, 'the old address ' + from + ' leads to ' + to + ' (' + await where(page) + ')');
    }
    for (const lang of ['', '/vi']) {
      await page.goto(base + lang + '/', {waitUntil: 'domcontentloaded'});
      const notice = await page.getAttribute('#consent .consent-text a', 'href');
      const privacy = await page.$$eval('.site-footer nav a', as => as.map(a => a.getAttribute('href')).filter(h => /privacy/.test(h)));
      ok(notice === lang + '/privacy/#cookies' && privacy.join(' ') === lang + '/privacy/' &&
         (await page.$('.site-footer [data-consent-open]')) !== null,
         lang + '/: the banner’s Cookie notice link goes to ' + notice + '; the footer has one privacy link, ' +
         privacy.join(' ') + ', and Cookie settings');
    }
    await page.goto('about:blank');
    await page.goto(base + '/privacy/#cookies', {waitUntil: 'domcontentloaded'});
    const m = await lands(page, '#cookies h1');
    ok(m.clear, '/privacy/#cookies: the cookie notice’s title is clear of the bar at the top (at ' + m.top + 'px, the bar ends at ' + m.end + ')');
    await page.click('#cookies [data-consent-open]');
    ok(await page.isVisible('#consent-settings'), 'the cookie notice’s own Cookie settings button opens the choices');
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
    await page.click('.sitebar .btn-red');
    ok((await events()).includes('book_click'), 'book_click from the Book button');
    // Visit and private dining are on the booking page too: only a link to its #book counts
    const books = async () => (await events()).filter(e => e === 'book_click').length;
    const before = await books();
    await page.click('.sitebar .nav-links a[href="/booking/#visit"]');
    await page.click('.site-footer a[href="/booking/#private-dining"]');
    ok(await books() === before, 'no book_click from the Visit tab or the footer’s Private dining link');
    await page.click('.site-footer a[href="/booking/#book"]');
    ok(await books() === before + 1, 'book_click from the footer’s Booking link');
    await page.click('.site-footer a[href^="tel:"]');
    ok((await events()).includes('call_click'), 'call_click from a phone number');
    await page.click('.footer-cols a[href^="mailto:"]');
    ok((await events()).includes('email_click'), 'email_click from an email address');
    await page.click('.site-footer a[href*="google.com/maps"]');
    ok((await events()).includes('directions_click'), 'directions_click from a map link');
    await ctx.close();
  }

  console.log('Enquiry forms and the newsletter');
  {
    const {ctx, page} = await visitor({width: 390, height: 844});
    await ctx.addInitScript(consent.store, consent.choice({analytics: true}, V));
    const events = () => page.evaluate(() => (window.dataLayer || []).filter(e => e[0] === 'event').map(e => [e[1], e[2] || {}]));
    // The group enquiry, in the booking page's private dining part
    await page.goto(base + '/vi/booking/#enquire', {waitUntil: 'domcontentloaded'});   // (not 'load': that waits for ResDiary)
    if (!(await page.$('#enquire form'))) {
      console.log('  (no /booking/ in this build: its enquiry form is not checked)');
    } else {
      await page.click('#enquire [type="submit"]');
      ok(!(await page.isVisible('#enquire .mailform-done')), 'a form with empty required fields stays put');
      const soon = new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10);
      await page.fill('#f-private-dining-name', 'Lan');
      await page.fill('#f-private-dining-phone', '0900000000');
      await page.fill('#f-private-dining-date', soon);
      await page.fill('#f-private-dining-guests', '12');
      await page.fill('#f-private-dining-notes', 'Sinh nhật');
      await page.click('#enquire [type="submit"]');
      await page.waitForTimeout(300);
      const text = await page.inputValue('#enquire .mailform-done textarea');
      ok(/^Gửi tới: hello@sol\.pizza\nTiêu đề: Private dining — Lan\n/.test(text),
         'the email: to the enquiries inbox, the subject in English with the name (the labels in Vietnamese)');
      ok(/Họ tên: Lan/.test(text) && /Số khách: 12/.test(text) && /Thông tin thêm: Sinh nhật/.test(text) && !/Email:/.test(text),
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
    const group = await page.$('.offer-note a');
    ok(!group || ((await group.getAttribute('href')) === '/booking/#enquire' && (await page.$('#enquire form')) !== null),
       'seven or more: the group enquiry, further down the same page');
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
    if (await page.goto(base + '/booking/#enquire', {waitUntil: 'domcontentloaded'}).then(() => page.$('#enquire form'))) {
      const soon = new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10);
      await page.focus('#f-private-dining-name');
      await page.keyboard.type('Lan');
      await page.keyboard.press('Tab'); await page.keyboard.type('0900000000');
      await page.keyboard.press('Tab');                              // email (optional)
      await page.keyboard.press('Tab'); await page.fill('#f-private-dining-date', soon);
      await page.focus('#f-private-dining-guests');                   // (Tab steps through the date's parts)
      await page.keyboard.type('8');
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
    if (r.status() !== 200) {
      console.log('  (no /events/ in this build: not checked)');
    } else {
      // Each edition in the list carries its last night; the check moves the clock past it
      const eds = await page.$$eval('.ev-up[data-ev]', els => els.map(e => e.getAttribute('data-ev')));
      const upNow = await page.$$eval('.ev-up[data-ev]', els => els.filter(e => e.offsetParent).length);
      ok(eds.length === 0 || upNow === eds.length, 'events: what is coming up shows under Coming up (' + upNow + ')');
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
    await page.goto(base + '/', {waitUntil: 'load'});
    const cards = await page.$$eval('.home-paths .card a', as => as.map(a => a.getAttribute('href')));
    ok(cards.length === 3, 'home: three ways in (' + cards.join(' ') + ')');
    ok(await page.isVisible('.today'), 'home: the opening date or today\'s hours under the buttons');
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
    ok(paths.length >= 3 && paths.includes('/'), '404: the main pages to go to (' + paths.join(' ') + ')');
    await ctx.close();
  }

  await browser.close();
  if (server) server.close();
  console.log(failures ? failures + ' failed' : 'all passed');
  process.exit(failures ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(1); });
