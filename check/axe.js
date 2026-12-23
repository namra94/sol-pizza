// Accessibility: axe-core (WCAG 2.2 A and AA) on every page in dist/, in both
// languages, at a phone's width and a laptop's, with the cookie banner open (a first
// visit) and after a choice, plus the nav sheet open on a phone, and on an open role's
// page the window for applying: as it opens, and sent empty, with what is missing said
// under each box. The two pages for what people send us are checked with something on
// them: here the check answers their API (on a Preview or sol.pizza they lead to their
// sign-in pages). Best-practice findings are listed but don't fail the check.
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
    if (server) {
      const json = body => ({status: 200, contentType: 'application/json; charset=utf-8', body: JSON.stringify(body)});
      await ctx.route('**/api/newsletter-list/list', r => r.fulfill(json({count: {all: 3, en: 1, vi: 2}, latest: [
        {email: 'lan.nguyen@example.com', lang: 'vi', page: '/vi/menu/', joined_at: '2026-12-23T03:00:00.000Z'},
        {email: 'guest@example.com', lang: 'en', page: 'staff', joined_at: '2026-12-22T03:00:00.000Z'}]})));
      await ctx.route('**/api/applications/list*', r => r.fulfill(json({waiting: 1, total: 2, more: false,
        roles: [{slug: 'sous-chef', title: 'Sous Chef', open: true, count: 2, waiting: 1}],
        applications: [
          {id: 2, role: 'sous-chef', title: 'Sous Chef', lang: 'vi', name: 'Nguyễn Thị Lan', phone: '0912 345 678', email: 'lan.nguyen@example.com', start: 'Sau Tết',
            question: 'Công thức bột?', answer: 'Bột 00, 65% nước.', jobs: 'Bếp pizza, 2 năm.', keep: true, received_at: '2026-12-23T03:00:00.000Z', replied_at: null,
            delete_on: '2027-12-22', cv: 'pdf', cv_bytes: 348160, cv_coming: false},
          {id: 1, role: 'sous-chef', title: 'Sous Chef', lang: 'en', name: 'Trần Văn Bình', phone: '0987 654 321', email: '', start: 'Now', question: 'Your dough spec?',
            answer: 'Type 00, 65%.', jobs: '', keep: false, received_at: '2026-12-22T03:00:00.000Z', replied_at: '2026-12-22T05:00:00.000Z', delete_on: '2027-12-21',
            cv: '', cv_bytes: 0, cv_coming: false}]})));
    }
    const page = await ctx.newPage();
    for (const p of list) {
      // A ResDiary that never answers holds up the booking pages' load event, not their content
      await page.goto(base + p, {waitUntil: 'load'}).catch(async e => {
        if (!(await page.$('.book-widget iframe'))) throw e;
        console.log('(%s: the booking frame has not finished loading)', p);
      });
      // Sections below the first screen fade in as they come into view (.reveal). Here they
      // show from the start, so every part of a page is checked, at the contrast a guest sees
      await page.addStyleTag({content: '.reveal { opacity: 1 !important; transform: none !important; transition: none !important; }'});
      // A state of the page: its name, and what to press to get there (Escape leaves it again)
      const states = [['', null]];
      if (!choice && viewport.width < 1024 && (await page.$('[data-sheet-open]'))) states.push(['nav sheet open', ['[data-sheet-open]']]);
      if (await page.$('a.apply-btn[data-form-open]')) {          // apply.js has taken the Apply buttons over: the window can open
        states.push(['the application window open', ['[data-apply-top] a.apply-btn']]);
        states.push(['the application window, sent empty', ['[data-apply-top] a.apply-btn', '.apply-window button[type="submit"]']]);
      }
      for (const [state, click] of states) {
        for (const press of click || []) { await page.click(press); await page.waitForTimeout(150); }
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
        // (and the pointer goes back to the corner: left where it pressed, it would hover whatever the
        // next page has there, and a button caught halfway into its hover colours fails on contrast)
        if (click) { await page.keyboard.press('Escape'); await page.mouse.move(0, 0); await page.waitForTimeout(150); }
      }
    }
    await ctx.close();
  }
  await browser.close();
  if (server) server.close();
  console.log('axe: %d pages, %d runs, %d WCAG violations, %d best-practice notes', list.length, runs, violations, practice);
  process.exit(violations ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
