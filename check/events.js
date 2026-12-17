// Events, only while there is one (website review, November 2026). Most of the time
// build/events-data.json has no edition coming up, so the other checks never see the home
// page's Eclipse block or the links to Events. This builds the public site twice more, in a
// copy (out/events/, never committed: the repo's own data is not touched), with a test
// edition in it:
//   1. next month: the block, the links and /events/ are there, in both languages
//   2. the same build once its last night is over, before anyone rebuilds: the browser
//      hides the block and the links
//   3. yesterday, the build after that: none of it, and /events/ goes to the home page
//   node events.js
const {chromium} = require('playwright');
const {spawnSync} = require('child_process');
const fs = require('fs'), path = require('path');
const serve = require('./serve.js');
const consent = require('./consent.js');

const ROOT = path.resolve(__dirname, '..');
const COPY = path.join(__dirname, 'out', 'events'), LINK = path.join(COPY, 'node_modules'), DIST = path.join(COPY, 'dist');
const SLUG = 'a-test-edition';
let failures = 0;
function ok(cond, what) {
  console.log((cond ? '  ok   ' : '  FAIL ') + what);
  if (!cond) failures++;
}

// A day in Hanoi, so many days from today: YYYY-MM-DD
const hanoi = days => new Date(Date.now() + 7 * 36e5 + days * 864e5).toISOString().slice(0, 10);

// The copy goes whole, but never through its link to the repo's packages: that goes first
function clear() {
  for (const remove of [fs.unlinkSync, fs.rmdirSync]) {
    try { if (fs.lstatSync(LINK).isSymbolicLink()) remove(LINK); } catch (e) { /* not there, or the other call's to do */ }
  }
  if (fs.existsSync(LINK)) throw new Error('could not take the link out of ' + COPY);
  fs.rmSync(COPY, {recursive: true, force: true});
}

// The public build with one edition, on a day: what npm run build does, in the copy
function build(day) {
  const file = path.join(COPY, 'build', 'events-data.json');
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  data.editions = [{slug: SLUG, edition: 1, dates: [day], times: '18:00–23:00', summary_en: 'A test edition, for the checks: one night at the oven.',
                    summary_vi: 'Một lần thử, để kiểm tra: một đêm bên lò nướng.', chefs: [], menu_en: [], menu_vi: [], price: null, booking: '', image: ''}];
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
  const r = spawnSync('python3', ['build/gen.py', '--public'], {cwd: COPY, encoding: 'utf8', env: {...process.env, PYTHONUTF8: '1'}});
  if (r.status !== 0) throw new Error('the build with an edition on ' + day + ' failed:\n' + (r.error || r.stdout + r.stderr));
}

async function main() {
  clear();
  let browser = null, server = null;
  // What a guest sees about events on the home page, a menu and the 404 page, in both
  // languages, at a moment: [blocks on the home page, links to Events on each page]
  async function seen(moment) {
    const ctx = await browser.newContext({viewport: {width: 1280, height: 900}});
    await ctx.route(/typekit|googletagmanager|facebook|resdiary/, r => r.fulfill({status: 204, body: ''}));
    await ctx.addInitScript(consent.store, consent.choice({}));
    const page = await ctx.newPage();
    if (moment) await page.clock.setFixedTime(new Date(moment));
    const out = {blocks: [], links: []};
    for (const lang of ['', '/vi']) for (const p of ['/', '/menu/', '/no-such-page/']) {
      await page.goto('http://localhost:8895' + lang + p, {waitUntil: 'load'});
      const shown = sel => page.$$eval(sel, els => els.filter(e => e.getClientRects().length).length);
      if (p === '/') out.blocks.push(await shown('.next-ev'));
      // (the home page's own button leads to the edition's page: it is part of the block)
      out.links.push(await shown('.site-footer a[href$="/events/"]') + await shown('.paths-404 a[href$="/events/"]'));
    }
    await ctx.close();
    return 'blocks ' + out.blocks.join(',') + '; links ' + out.links.join(',');
  }
  const here = 'blocks 1,1; links 1,1,2,1,1,2', gone = 'blocks 0,0; links 0,0,0,0,0,0';
  const events = async () => {
    const r = await Promise.all(['/events/', '/vi/events/'].map(p => fetch('http://localhost:8895' + p, {redirect: 'manual'})));
    return r.map(x => x.status + (x.headers.get('location') ? ' ' + x.headers.get('location') : '')).join(', ');
  };
  const inSitemap = () => (fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8').match(/<loc>[^<]*\/events\/[^<]*<\/loc>/g) || []).length;

  try {
    fs.mkdirSync(COPY, {recursive: true});
    for (const f of ['build', 'src', 'CONTENT-NEEDED.md']) fs.cpSync(path.join(ROOT, f), path.join(COPY, f), {recursive: true});
    fs.symlinkSync(path.join(ROOT, 'node_modules'), LINK, 'junction');
    // Every page public in the copy, whatever is taken down by hand just now (HIDDEN), and no
    // announcement: one about a real edition would link to a page the copy doesn't have
    const gen = path.join(COPY, 'build', 'gen.py'), bar = path.join(COPY, 'build', 'announcements.json');
    fs.writeFileSync(gen, fs.readFileSync(gen, 'utf8').replace(/^HIDDEN = .*$/m, 'HIDDEN = []'));
    fs.writeFileSync(bar, JSON.stringify({...JSON.parse(fs.readFileSync(bar, 'utf8')), announcements: []}));
    browser = await chromium.launch(process.env.CHROME_PATH ? {executablePath: process.env.CHROME_PATH} : {});

    const day = hanoi(30), after = hanoi(31);
    console.log('An edition next month (' + day + ')');
    build(day);
    server = await serve(DIST, 8895);
    let now = await seen(null);
    ok(now === here, 'the home page has its block, and every footer and the 404 page a link to Events, in both languages (' + now + ')');
    now = await events();
    ok(now === '200, 200' && inSitemap() === 4, '/events/ is a page, and it and the edition’s are in the sitemap in both languages (' + now + '; ' + inSitemap() + ')');

    console.log('The same build, with nobody rebuilding');
    now = await seen(day + 'T22:00:00+07:00');
    ok(now === here, 'on its last night, at 22:00: all still there (' + now + ')');
    now = await seen(after + 'T00:30:00+07:00');
    ok(now === gone, 'half an hour into the next day: the browser hides the block and every link to Events (' + now + ')');
    server.close();

    console.log('The next build, its last night past (' + hanoi(-1) + ')');
    build(hanoi(-1));
    server = await serve(DIST, 8895);
    now = await seen(null);
    ok(now === gone, 'no block on the home page and no link to Events anywhere (' + now + ')');
    const mentions = ['index.html', 'vi/index.html', 'menu/index.html', '404.html'].filter(f => /next-ev|\/events\//.test(fs.readFileSync(path.join(DIST, f), 'utf8')));
    ok(!mentions.length, 'not even in the pages’ source' + (mentions.length ? ' (' + mentions.join(', ') + ')' : ''));
    now = await events();
    ok(now === '302 /, 302 /vi/' && inSitemap() === 0 && !fs.existsSync(path.join(DIST, 'events')),
       '/events/ goes to the home page in the same language, and is out of the sitemap (' + now + '; ' + inSitemap() + ')');
  } finally {
    if (server) server.close();
    if (browser) await browser.close();
    clear();
  }
  console.log(failures ? failures + ' failed' : 'all passed');
  process.exit(failures ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(1); });
