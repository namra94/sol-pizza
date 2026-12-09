// Accessibility: axe-core (WCAG 2.2 A and AA) on every page in dist/, in both
// languages, at a phone's width and a laptop's, with the cookie banner open (a first
// visit) and after a choice, plus the nav sheet open on a phone, and the enquiry
// form's two endings (not sent, sent). Best-practice findings are listed but don't
// fail the check.
//   node axe.js                 the local build (../dist)
//   node axe.js <base URL>      a Preview URL or sol.pizza (the same pages)
const {chromium} = require('playwright');
const AxeBuilder = require('@axe-core/playwright').default;
const fs = require('fs'), path = require('path');
const serve = require('./serve.js');
const consent = require('./consent.js');

const DIST = path.resolve(__dirname, '..', 'dist');
const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
// What's inside the booking frame is ResDiary's markup, not ours: its findings go to ResDiary
// and don't fail this check. In axe's terms: the head and body inside that frame, so the
// <iframe> element stays in and its title is still checked (a plain '.book-widget iframe'
// would leave out the element too, and 'html' on its own excludes nothing: axe's starting
// point wins over an exclusion of the same element).
const RESDIARY_FRAME_CONTENT = ['.book-widget iframe', 'html > *'];

// The enquiry form's two endings, on the pages that have it: the box that says an
// enquiry didn't go (what was typed still in the form), then the confirmation that
// takes the form's place. The Worker is stood in for, so nothing is sent, whatever
// address this runs against.
async function enquire(page, status) {
  await page.unroute('**/api/enquiry');
  await page.route('**/api/enquiry', r => r.fulfill({status, contentType: 'application/json',
    body: JSON.stringify(status === 200 ? {ok: true} : {error: 'chat'})}));
  await page.fill('#f-private-dining-name', 'Lan');
  await page.fill('#f-private-dining-phone', '0900000000');
  await page.fill('#f-private-dining-email', 'lan@example.com');
  await page.fill('#f-private-dining-date', new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10));
  // (pressed from inside the page: on a first visit the cookie banner can lie over the button)
  await page.$eval('#enquire form [type="submit"]', b => b.click());
  await page.waitForSelector('#enquire ' + (status === 200 ? '.enquiry-done' : '.enquiry-fail') + ':not([hidden])');
}

function pages() {
  const out = [];
  (function walk(dir) {
    for (const f of fs.readdirSync(dir).sort()) {
      const p = path.join(dir, f);
      if (fs.statSync(p).isDirectory()) walk(p);
      else if (f.endsWith('.html')) {
        const rel = '/' + path.relative(DIST, p).split(path.sep).join('/');
        out.push(rel.endsWith('/index.html') ? rel.slice(0, -10) : rel === '/index.html' ? '/' : rel.replace(/\.html$/, ''));
      }
    }
  })(DIST);
  return out.map(p => p === '' ? '/' : p).filter(p => !/^\/(vi\/)?404$/.test(p)).concat(['/no-such-page', '/vi/no-such-page']);
}

(async () => {
  let base = process.argv[2], server = null;
  if (!base) { server = await serve(DIST, 8898); base = 'http://localhost:8898'; }
  base = base.replace(/\/$/, '');
  const V = await consent.versionAt(base);
  const browser = await chromium.launch(process.env.CHROME_PATH ? {executablePath: process.env.CHROME_PATH} : {});
  const list = pages();
  let violations = 0, practice = 0, runs = 0;
  const seen = new Map();
  for (const [label, viewport, choice] of [['phone, first visit', {width: 390, height: 844}, null],
                                            ['laptop, after a choice', {width: 1280, height: 900}, 'none']]) {
    const ctx = await browser.newContext({viewport});
    await ctx.route(/googletagmanager|google-analytics|facebook|typekit/, r => r.fulfill({status: 204, body: ''}));
    if (choice) await ctx.addInitScript(consent.store, consent.choice({}, V));
    const page = await ctx.newPage();
    for (const p of list) {
      // A ResDiary that never answers holds up the booking pages' load event, not their content
      await page.goto(base + p, {waitUntil: 'load'}).catch(async e => {
        if (!(await page.$('.book-widget iframe'))) throw e;
        console.log('(%s: the booking frame has not finished loading)', p);
      });
      // Sections below the first screen fade in as they come into view (.reveal). Here they
      // show from the start, so every part of a page is checked, at the contrast a guest sees.
      // The bar's small logo and Book button fade in too, once a page has scrolled (the
      // enquiry form's endings scroll it): here they are there at once, so they are checked
      // as a guest ends up seeing them, never part of the way through the fade.
      await page.addStyleTag({content: '.reveal { opacity: 1 !important; transform: none !important; transition: none !important; } ' +
        '.sitebar-logo, .sitebar-end .btn { transition: none !important; }'});
      // A state: its name, and what brings it about: a button to press (Esc undoes it) or a function
      const states = [['', null]];
      if (!choice && viewport.width < 1024 && (await page.$('[data-sheet-open]'))) states.push(['nav sheet open', '[data-sheet-open]']);
      if (await page.$('#enquire form[data-enquiry="private-dining"]')) {
        states.push(['an enquiry that didn’t go', pg => enquire(pg, 502)], ['an enquiry sent', pg => enquire(pg, 200)]);
      }
      for (const [state, click] of states) {
        if (typeof click === 'function') await click(page);
        else if (click) { await page.click(click); await page.waitForTimeout(100); }
        const r = await new AxeBuilder({page}).withTags(WCAG.concat(['best-practice'])).exclude(RESDIARY_FRAME_CONTENT).analyze();
        runs++;
        for (const v of r.violations) {
          const wcag = v.tags.some(t => WCAG.includes(t));
          const key = v.id + ' ' + p + ' ' + label + ' ' + state;
          if (seen.has(key)) continue;
          seen.set(key, 1);
          if (wcag) violations++; else practice++;
          console.log('%s %s on %s (%s%s): %s', wcag ? 'VIOLATION' : 'best practice', v.id, p, label,
                      state ? ', ' + state : '', v.nodes.slice(0, 3).map(n => n.target.join(' ')).join(' | '));
        }
        if (typeof click === 'string') await page.keyboard.press('Escape');
      }
    }
    await ctx.close();
  }
  await browser.close();
  if (server) server.close();
  console.log('axe: %d pages, %d runs, %d WCAG violations, %d best-practice notes', list.length, runs, violations, practice);
  process.exit(violations ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
