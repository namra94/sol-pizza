// The forms that save what people send, as the Worker takes them: worker/index.js,
// worker/guard.js and worker/newsletter.js themselves, run here against a real SQLite
// database (node:sqlite, through check/worker.js), with no browser and no network.
//   node forms.js
// The email list (POST /api/newsletter, and /newsletter-list/ behind its password):
// 1. The request: POST only, JSON only, from this site's own pages only, not too long,
//    and the trap (a box no person sees) empty. It needs no sign-in, not even the site
//    password's: the form is on the careers pages, which stay open while that is on.
// 2. The address: kept in lower case; refused with an accent in it, or when it doesn't
//    start with a letter, a digit or _; and the page's own check is the same one.
// 3. Saved once: the address, the language, the page and when, and nothing else.
//    Signing up twice changes nothing and gets the same answer, so the form can't be
//    used to find out who is on the list.
// 4. Never "saved" when it wasn't: a Preview has no database and says so (a dry run);
//    sol.pizza without one answers 503; a database that fails answers 500.
// 5. The limit per connection: 30 in an hour, 100 in a day, kept as the connection's
//    address and the time and nothing else, and gone once a day old.
// 6. The list page: behind NEWSLETTER_PASSWORD and no other password; how many, the
//    latest 50, the CSV (Hanoi time, no byte-order mark); taking addresses off and
//    adding them, and what it says of each. Leaving keeps the row with the day; signing
//    up again starts a new one.
// 7. Its own database: the list is in PEOPLE_DB and nothing of it in the kitchen's, so
//    restoring the dough log can't put back someone who asked to be taken off.
// 8. Every night: the rows of those who left over a year ago go, and what the limits kept.
// 9. Nothing a person typed reaches a log, whatever happens.
const fs = require('fs'), path = require('path');
const {load, d1} = require('./worker.js');

const ROOT = path.resolve(__dirname, '..');
const print = console.log.bind(console);
let failures = 0;
function ok(cond, what) {
  print((cond ? '  ok   ' : '  FAIL ') + what);
  if (!cond) failures++;
}

const SITE = 'https://sol.pizza';
const PREVIEW = 'https://claude-check-sol-pizza.example.workers.dev';       // the shape of a Preview's address
// Connections' addresses kept for examples (RFC 5737), and made-up passwords
const A = '203.0.113.7', B = '203.0.113.8';
const PASSWORDS = {DOUGH_PASSWORD: 'check-dough', BACKOFFICE_PASSWORD: 'check-office', NEWSLETTER_PASSWORD: 'check-news',
  SITE_PASSWORD: 'check-site'};
const SECTIONS = [
  {name: 'the kitchen', password: 'DOUGH_PASSWORD', cookie: 'sol_dough', api: '/api/dough/', probe: '/api/dough/log'},
  {name: 'the back office', password: 'BACKOFFICE_PASSWORD', cookie: 'sol_office', api: '/api/backoffice/', probe: '/api/backoffice/purchases'},
  {name: 'the email list', password: 'NEWSLETTER_PASSWORD', cookie: 'sol_news', api: '/api/newsletter-list/', probe: '/api/newsletter-list/list'},
];
const ASSETS = {fetch: async () => new Response('<p>a page</p>', {headers: {'Content-Type': 'text/html; charset=utf-8'}})};

async function main() {
  const guard = await load('guard.js');

  // Time, where a check needs a certain day or hour
  const realNow = Date.now;
  const at = iso => { const t = new Date(iso).getTime(); Date.now = () => t; };

  // The log: everything the Worker writes with console, to see that nothing typed is in it
  const real = {};
  const logged = [];
  for (const k of ['log', 'info', 'warn', 'error', 'debug']) {
    real[k] = console[k];
    console[k] = (...a) => { logged.push(a.map(x => (x instanceof Error ? x.stack || x.message : String(x))).join(' ')); };
  }
  // Every word a person could have typed in these checks, to look for in the log
  const typed = new Set();
  const note = v => {
    if (typeof v === 'string') { if (v.trim().length >= 5) typed.add(v.trim()); } else if (v && typeof v === 'object') Object.values(v).forEach(note);
  };

  // A Worker of its own for each database (worker/index.js remembers where it has made its tables)
  const fresh = async () => ({worker: await load('index.js', {fresh: true}), db: d1(), dough: d1()});
  const env = (w, more = {}) => ({ASSETS, PEOPLE_DB: w.db, DOUGH_DB: w.dough, ...more});
  const rows = (db, sql, ...args) => db.sqlite.prepare(sql).all(...args).map(r => ({...r}));

  // A sign-up as the form sends it, and the Worker's answer to it
  const body = (email, over = {}) => ({email, lang: 'en', page: '/menu/', topic: '', ...over});
  async function ask(w, pathname, o = {}) {
    const host = o.host || SITE;
    const method = o.method || 'POST';
    const headers = {Origin: host, 'CF-Connecting-IP': o.ip || A, ...(method === 'GET' ? {} : {'Content-Type': 'application/json'}), ...(o.headers || {})};
    for (const k of Object.keys(headers)) if (headers[k] === null) delete headers[k];
    if (method === 'GET' && !(o.headers && 'Origin' in o.headers)) delete headers.Origin;
    note(o.body);
    if (typeof o.raw === 'string') note(o.raw);
    const request = new Request(host + pathname, {method, headers, redirect: 'manual',
      body: method === 'GET' ? undefined : (o.raw !== undefined ? o.raw : JSON.stringify(o.body))});
    const res = await w.worker.fetch(request, o.env || env(w));
    const text = await res.text();
    let out = {};
    try { out = JSON.parse(text); } catch (e) { /* not JSON */ }
    return {status: res.status, out, text, res};
  }
  const signUp = (w, email, o = {}) => ask(w, '/api/newsletter', {...o, body: o.body || body(email, o.over)});
  // Signing in to a section: its cookie ("sol_news=…"), or '' when the password isn't right
  async function signIn(w, section, password, e) {
    const res = await w.worker.fetch(new Request(SITE + section.api + 'login', {method: 'POST', redirect: 'manual',
      headers: {'Content-Type': 'application/x-www-form-urlencoded', 'CF-Connecting-IP': B},
      body: 'password=' + encodeURIComponent(password)}), e);
    return ((res.headers.get('Set-Cookie') || '').match(/^[a-z_]+=\d+\.[0-9a-f]{64}/) || [''])[0];
  }

  try {
    print('The request');
    {
      const w = await fresh();
      at('2026-12-23T03:00:00Z');
      let r = await ask(w, '/api/newsletter', {method: 'GET'});
      ok(r.status === 405 && r.res.headers.get('Allow') === 'POST', 'only a POST is taken (a GET is answered 405, Allow: POST)');
      const turned = [];
      for (const [what, headers] of [
        ['no Origin', {Origin: null}], ['another site’s Origin', {Origin: 'https://example.com'}],
        ['this site over http', {Origin: 'http://sol.pizza'}], ['a Preview’s Origin', {Origin: PREVIEW}], ['Origin: null', {Origin: 'null'}],
        ['Sec-Fetch-Site: cross-site', {'Sec-Fetch-Site': 'cross-site'}], ['Sec-Fetch-Site: same-site', {'Sec-Fetch-Site': 'same-site'}],
        ['Sec-Fetch-Site: none', {'Sec-Fetch-Site': 'none'}],
      ]) {
        r = await signUp(w, 'origin@example.com', {headers});
        if (r.status !== 403) turned.push(what + ': ' + r.status);
      }
      r = await signUp(w, 'origin@example.com', {headers: {'Sec-Fetch-Site': 'same-origin'}});
      ok(!turned.length && r.status === 200 && rows(w.db, 'SELECT email FROM newsletter').length === 1,
         'from this site’s own pages only: no Origin, another site’s, or a browser saying it isn’t the same origin, are each answered 403 ' +
         'and nothing is saved' + (turned.length ? ' (' + turned.join(', ') + ')' : ''));
      const types = [];
      for (const type of [null, 'text/plain', 'application/x-www-form-urlencoded', 'multipart/form-data', 'application/jsonp', 'text/json']) {
        r = await signUp(w, 'type@example.com', {headers: {'Content-Type': type}});
        if (r.status !== 415) types.push(type + ': ' + r.status);
      }
      const notJson = await ask(w, '/api/newsletter', {raw: 'email=form@example.com&lang=en'});
      const shapes = [];
      for (const raw of ['null', '[]', '"shape@example.com"', '12']) {
        r = await ask(w, '/api/newsletter', {raw});
        if (r.status !== 400 || r.out.error !== 'invalid' || r.out.field !== 'body') shapes.push(raw + ': ' + r.status);
      }
      ok(!types.length && notJson.status === 400 && notJson.out.error === 'json' && !shapes.length,
         'JSON only: any other content type is answered 415, a body that isn’t JSON 400, and JSON that isn’t a form 400' +
         (types.concat(shapes).length ? ' (' + types.concat(shapes).join(', ') + ')' : ''));
      const long = await ask(w, '/api/newsletter', {raw: JSON.stringify(body('long@example.com', {page: '/' + 'a'.repeat(1100)}))});
      const said = await signUp(w, 'said@example.com', {headers: {'Content-Length': '9000000'}});
      const longest = 'x'.repeat(64) + '@' + 'y'.repeat(63) + '.' + 'y'.repeat(63) + '.' + 'y'.repeat(57) + '.com';
      const fits = await signUp(w, longest);
      ok(long.status === 413 && said.status === 413 && longest.length === 254 && fits.status === 200,
         'not too long: a body over 1,024 bytes is answered 413 and not read to its end, and the longest address there can be fits (' +
         [long.status, said.status, fits.status].join(', ') + ')');
      const trapped = [];
      for (const topic of ['x', ' ', 'https://example.com', 0, null, ['a']]) {
        r = await signUp(w, 'trap@example.com', {over: {topic}});
        if (r.status !== 400 || r.out.error !== 'refused' || r.out.field !== undefined) trapped.push(JSON.stringify(topic));
      }
      const untouched = await ask(w, '/api/newsletter', {body: {email: 'no-trap@example.com', lang: 'en', page: '/'}});
      const kept = rows(w.db, 'SELECT email FROM newsletter ORDER BY id').map(x => x.email);
      ok(!trapped.length && untouched.status === 200 && JSON.stringify(kept) === JSON.stringify(['origin@example.com', longest, 'no-trap@example.com']),
         'the trap: anything in the box no person sees refuses the sign-up, and nothing is saved; left empty or left out, it goes' +
         (trapped.length ? ' (' + trapped.join(' ') + ')' : ' (' + kept.length + ' rows from all of the above)'));
      // The form is on the careers pages, which stay open while the site password is on
      const locked = await signUp(w, 'careers@example.com', {env: env(w, {SITE_PASSWORD: PASSWORDS.SITE_PASSWORD})});
      const page = await w.worker.fetch(new Request(SITE + '/menu/', {redirect: 'manual'}), env(w, {SITE_PASSWORD: PASSWORDS.SITE_PASSWORD}));
      ok(locked.status === 200 && locked.out.ok === true && page.status === 303,
         'while SITE_PASSWORD is set the form still saves, with no sign-in (' + locked.status + '), though the pages behind the password ask for one (' +
         page.status + ' to ' + page.headers.get('Location') + ')');
    }

    print('The address');
    {
      const w = await fresh();
      at('2026-12-23T03:00:00Z');
      const refused = [];
      const wrong = async (what, email) => {
        const r = await signUp(w, email);
        if (!(r.status === 400 && r.out.error === 'invalid' && r.out.field === 'email')) refused.push(what + ': ' + r.status + ' ' + JSON.stringify(r.out));
      };
      const fine = async (what, email, kept) => {
        const r = await signUp(w, email);
        const row = rows(w.db, 'SELECT email FROM newsletter ORDER BY id DESC LIMIT 1')[0];
        if (!(r.status === 200 && r.out.ok === true && row && row.email === kept)) refused.push(what + ': ' + r.status + ', kept ' + JSON.stringify(row));
      };
      await fine('capitals', 'Lan.Nguyen@Example.COM', 'lan.nguyen@example.com');
      await fine('spaces around it', '  minh@example.com ', 'minh@example.com');
      await fine('a + and two dots after the @', 'lan.nguyen+sol@mail.example.com.vn', 'lan.nguyen+sol@mail.example.com.vn');
      await fine('an underscore first', '_lan@example.com', '_lan@example.com');
      await fine('a digit first', '84lan@example.com', '84lan@example.com');
      ok(!refused.length, 'kept in lower case, without the spaces around it' + (refused.length ? '\n         ' + refused.join('\n         ') : ''));

      refused.length = 0;
      const before = rows(w.db, 'SELECT COUNT(*) AS n FROM newsletter')[0].n;
      // nguyeen@ typed on a Vietnamese keyboard, and the same letters in their other form
      for (const email of ['nguyễn@example.com', 'nguyê\u0303n@example.com', 'lan@ví-dụ.com', 'đào@example.com', 'lan＠example.com',
        String.fromCharCode(0x212a) + 'im@example.com']) await wrong('an accent or a letter that isn’t plain, ' + JSON.stringify(email), email);
      for (const email of ['=cmd@example.com', '+84912345678@example.com', '-lan@example.com', '@example.com', '.lan@example.com', '"lan"@example.com',
        '%lan@example.com', "'lan@example.com"]) await wrong('a first character a spreadsheet could run, ' + JSON.stringify(email), email);
      for (const email of ['', '   ', 'lan', 'lan@', 'lan@example', 'lan@example,com', 'lan example.com', 'lan@@example.com', 'lan@example.c', 'lan@exa mple.com',
        'lan..nguyen@example.com', 'lan.@example.com', 'lan@-example.com', 'lan@example-.com', 'lan@example.com.', 'lan@10.0.0.1', 'lan@example.com\nBcc: x@example.com',
        'x'.repeat(65) + '@example.com', 'a@' + 'y'.repeat(64) + '.com', 'lan@' + 'y'.repeat(60) + '.' + 'y'.repeat(60) + '.' + 'y'.repeat(60) + '.' + 'y'.repeat(60) + '.com.vn.example.org']) {
        await wrong('not the shape of an address, ' + JSON.stringify(email.slice(0, 30)), email);
      }
      for (const email of [undefined, null, 7, ['lan@example.com'], {a: 1}]) {
        const r = await ask(w, '/api/newsletter', {body: {email, lang: 'en', page: '/', topic: ''}});
        if (!(r.status === 400 && r.out.field === 'email')) refused.push('an address that isn’t text, ' + JSON.stringify(email) + ': ' + r.status);
      }
      const after = rows(w.db, 'SELECT COUNT(*) AS n FROM newsletter')[0].n;
      ok(!refused.length && after === before, 'refused, and the page is told it is the address: an accent (a Vietnamese keyboard’s nguyễn@), a first ' +
         'character that isn’t a letter, a digit or _ (a spreadsheet would read =, + and - as a formula), or not the shape of one' +
         (refused.length ? '\n         ' + refused.join('\n         ') : ''));

      const mine = /^ {2}var ADDRESS = (\/.+\/);$/m.exec(fs.readFileSync(path.join(ROOT, 'build', 'design', 'site.js'), 'utf8').replace(/\r/g, ''));
      const theirs = /^const ADDRESS = (\/.+\/);$/m.exec(fs.readFileSync(path.join(ROOT, 'worker', 'guard.js'), 'utf8').replace(/\r/g, ''));
      ok(mine && theirs && mine[1] === theirs[1], 'the form checks an address the way the Worker does: ADDRESS in build/design/site.js is the one in worker/guard.js');

      refused.length = 0;
      for (const lang of [undefined, 'fr', 'toString', 1, 'EN']) {
        const r = await signUp(w, 'lang@example.com', {over: {lang}});
        if (!(r.status === 400 && r.out.field === 'lang')) refused.push(JSON.stringify(lang) + ': ' + r.status);
      }
      const pages = [];
      for (const [page, kept] of [['/vi/jobs/pizza-chef/', '/vi/jobs/pizza-chef/'], ['/', '/'], ['/jobs/restaurant-accountant', '/jobs/restaurant-accountant'],
        ['/No Such Page/<script>', ''], ['=cmd', ''], ['https://example.com/', ''], [undefined, ''], [7, ''], ['/' + 'a'.repeat(81), '']]) {
        const email = 'page' + pages.length + '@example.com';
        const r = await signUp(w, email, {over: {page}});
        pages.push(r.status === 200 && rows(w.db, 'SELECT page FROM newsletter WHERE email = ?', email)[0].page === kept);
      }
      ok(!refused.length && pages.every(Boolean), 'the language is English or Vietnamese; the page is kept as its path, and anything else (a made-up ' +
         'address behind a 404 page) as no page at all' + (refused.length ? ' (' + refused.join(', ') + ')' : ''));
    }

    print('Saved once');
    {
      const w = await fresh();
      at('2026-12-23T03:00:00Z');
      const first = await signUp(w, 'Lan@example.com', {over: {lang: 'vi', page: '/vi/jobs/'}});
      const all = rows(w.db, 'SELECT * FROM newsletter');
      ok(first.status === 200 && first.text === '{"ok":true}' && all.length === 1 &&
         JSON.stringify(all[0]) === JSON.stringify({id: 1, email: 'lan@example.com', lang: 'vi', page: '/vi/jobs/', joined_at: '2026-12-23T03:00:00.000Z', left_at: null}),
         'a sign-up keeps the address, the language, the page and when, and nothing else, and the page is told it is on the list and no more (' +
         JSON.stringify(all[0]) + ')');
      at('2026-12-24T09:00:00Z');
      const again = await signUp(w, 'lan@example.com', {over: {lang: 'en', page: '/'}, ip: B});
      const shout = await signUp(w, 'LAN@EXAMPLE.COM', {over: {lang: 'en', page: '/menu/'}});
      const after = rows(w.db, 'SELECT * FROM newsletter');
      ok(again.status === first.status && again.text === first.text && shout.text === first.text && JSON.stringify(after) === JSON.stringify(all) &&
         [...again.res.headers].join() === [...first.res.headers].join(),
         'signing up again, from anywhere and in any capitals, changes nothing and gets the same answer as the first time, so the form can’t be ' +
         'used to find out who is on the list (' + after.length + ' row)');
      const cached = first.res.headers.get('Cache-Control');
      ok(/no-store/.test(cached) && first.res.headers.get('X-Content-Type-Options') === 'nosniff', 'the answer is never kept by a cache (' + cached + ')');
    }

    print('Never “saved” when it wasn’t');
    {
      const w = await fresh();
      at('2026-12-23T03:00:00Z');
      logged.length = 0;
      let r = await signUp(w, 'preview@example.com', {host: PREVIEW, env: {ASSETS}});
      ok(r.status === 200 && r.text === '{"ok":true,"dry_run":true}', 'a Preview has no database: it says so (a dry run), and the page says nothing was saved (' +
         r.text + ')');
      r = await signUp(w, 'nguyễn@example.com', {host: PREVIEW, env: {ASSETS}});
      const trap = await signUp(w, 'preview@example.com', {host: PREVIEW, env: {ASSETS}, over: {topic: 'x'}});
      const many = [];
      for (let i = 0; i < 40; i++) many.push((await signUp(w, 'preview' + i + '@example.com', {host: PREVIEW, env: {ASSETS}})).out.dry_run === true);
      ok(r.status === 400 && r.out.field === 'email' && trap.status === 400 && many.every(Boolean),
         'a Preview checks the form as sol.pizza would, so a wrong address is still refused there; it keeps nothing, so it has no limit');
      r = await signUp(w, 'real@example.com', {env: {ASSETS}});
      ok(r.status === 503 && r.out.error === 'not set up' && r.out.ok === undefined && logged.join('\n') === 'newsletter: no database (PEOPLE_DB)',
         'sol.pizza without its database: 503 “not set up”, never “saved”, and the log says which binding is missing (' + logged.join(' | ') + ')');
      r = await signUp(w, 'local@example.com', {host: 'http://localhost:8787', env: {ASSETS}});
      ok(r.status === 503, 'and so does any address that isn’t a Preview’s (wrangler dev without its database: ' + r.status + ')');
      // A database that fails, with an error whose own sentence quotes what it was given
      logged.length = 0;
      const broken = {prepare: () => { throw new Error('D1_ERROR: no such table for broken@example.com: SQLITE_ERROR'); }, batch: async () => { throw new Error('D1_ERROR: broken@example.com'); }};
      const w2 = {worker: await load('index.js', {fresh: true})};
      r = await ask(w2, '/api/newsletter', {body: body('broken@example.com'), env: {ASSETS, PEOPLE_DB: broken}});
      ok(r.status === 500 && r.text === '{"error":"server"}' && logged.length === 1 && /^error at \/api\/newsletter: Error D1_ERROR/.test(logged[0]) &&
         !logged[0].includes('broken@'), 'a database that fails: 500, never “saved”, and the log has the error’s kind, not its sentence (' + logged[0] + ')');
    }

    print('The limit per connection');
    {
      const w = await fresh();
      let n = 0;
      const run = async (count, ip) => { const got = {}; for (let i = 0; i < count; i++) { const s = (await signUp(w, 'limit' + (n++) + '@example.com', {ip})).status; got[s] = (got[s] || 0) + 1; } return got; };
      at('2026-12-23T03:00:00Z');
      const first = await run(31, A);
      const other = await run(1, B);
      const over = await signUp(w, 'over@example.com', {ip: A});
      ok(first[200] === 30 && first[429] === 1 && other[200] === 1 && over.status === 429 && over.out.error === 'limit' &&
         !rows(w.db, 'SELECT 1 FROM newsletter WHERE email = ?', 'over@example.com').length,
         '30 sign-ups from one connection in an hour go, the 31st is answered 429 and not saved, and another connection isn’t held up (' +
         JSON.stringify(first) + ')');
      const junk = [];
      for (const b of [body('nguyễn@example.com'), body('junk@example.com', {topic: 'x'}), body('junk@example.com', {lang: 'fr'})]) {
        junk.push((await ask(w, '/api/newsletter', {body: b, ip: B})).status);
      }
      const after = await run(29, B);
      ok(junk.join(' ') === '400 400 400' && after[200] === 29, 'what is refused for another reason doesn’t count towards it');
      at('2026-12-23T04:00:01Z');
      const second = await run(31, A);
      at('2026-12-23T05:00:02Z');
      const third = await run(31, A);
      at('2026-12-23T06:00:03Z');
      const fourth = await run(11, A);
      ok(second[200] === 30 && third[200] === 30 && fourth[200] === 10 && fourth[429] === 1,
         'an hour on, the first connection can sign up again, up to 100 in the day: the 101st is refused, however spread out (' +
         [first, second, third, fourth].map(g => g[200]).join(' + ') + ')');
      at('2026-12-24T03:30:00Z');            // a day after the first thirty, not yet after the rest
      const next = await run(1, A);
      const kept = rows(w.db, 'SELECT * FROM newsletter_sends');
      ok(next[200] === 1 && kept.every(row => row.at > Date.now() / 1000 - 86400) && kept.length === 71,
         'a day after the first ones it goes again, and every row over a day old has gone, both connections’ (' + kept.length + ' left of 131)');
      ok(kept.every(row => Object.keys(row).join() === 'ip,at') && !/example|limit\d/.test(JSON.stringify(kept)),
         'what the limit keeps is the connection’s address and the time, and nothing of the sign-up: ' + JSON.stringify(kept[kept.length - 1]));
      // One phone or one router hands out many IPv6 addresses under the same /64: they are one connection
      const names = ['2001:0DB8:85A3:08D3::1', '2001:db8:85a3:8d3:1319:8a2e:370:7348', '2001:db8:85a3:8d4::1', '::ffff:203.0.113.7', '203.0.113.7', null]
        .map(ip => guard.connection(new Request(SITE, {headers: ip ? {'CF-Connecting-IP': ip} : {}})));
      ok(names.join(' ') === '2001:db8:85a3:8d3::/64 2001:db8:85a3:8d3::/64 2001:db8:85a3:8d4::/64 203.0.113.7 203.0.113.7 local',
         'a connection is an IPv4 address, or an IPv6 one’s /64, so the addresses one phone or router hands out count as one (' + names.slice(0, 3).join(', ') + ')');
    }

    print('The list page, behind its own password');
    {
      const w = await fresh();
      const e = env(w, PASSWORDS);
      at('2026-12-23T03:00:00Z');
      const out = [];
      for (const [method, p] of [['GET', '/api/newsletter-list/list'], ['GET', '/api/newsletter-list/list.csv'], ['POST', '/api/newsletter-list/change']]) {
        const r = await ask(w, p, {method, env: e, body: {action: 'remove', addresses: 'out@example.com'}});
        if (r.status !== 401 || r.out.error !== 'signed out') out.push(method + ' ' + p + ': ' + r.status);
      }
      const page = await w.worker.fetch(new Request(SITE + '/newsletter-list/', {redirect: 'manual'}), e);
      const bare = await w.worker.fetch(new Request(SITE + '/newsletter-list', {redirect: 'manual'}), e);
      ok(!out.length && page.status === 303 && page.headers.get('Location') === '/newsletter-list/login/' && bare.status === 303 &&
         /no-store/.test(page.headers.get('Cache-Control')),
         'signed out: the list, the CSV and the box each answer 401, and the page itself leads to its sign-in page');

      // One password for each section, and each opens only its own
      const cookies = {};
      const wrong = [];
      for (const s of SECTIONS) {
        for (const other of Object.keys(PASSWORDS)) {
          const got = await signIn(w, s, PASSWORDS[other], e);
          if (other === s.password) cookies[s.cookie] = got.split('=')[1];
          else if (got) wrong.push(other + ' signs in to ' + s.name);
        }
      }
      const opens = [];
      for (const s of SECTIONS) {
        for (const from of SECTIONS) {
          // another section's cookie as it is, and its value under this section's name
          for (const cookie of [from.cookie + '=' + cookies[from.cookie], s.cookie + '=' + cookies[from.cookie]]) {
            const r = await ask(w, s.probe, {method: 'GET', env: e, headers: {Cookie: cookie}});
            const own = from === s;
            if (own ? r.status !== 200 : r.status !== 401) opens.push(cookie.split('=')[0] + ' (' + from.name + '’s) at ' + s.name + ': ' + r.status);
          }
        }
      }
      ok(Object.values(cookies).every(Boolean) && !wrong.length && !opens.length,
         'each section’s password signs in to that section and no other, and no section’s cookie opens another: the kitchen’s, the back office’s, ' +
         'the email list’s and the site’s' + (wrong.concat(opens).length ? '\n         ' + wrong.concat(opens).join('\n         ') : ''));
      // Even two sections given the same password by mistake don't share a sign-in
      const same = env(w, {...PASSWORDS, NEWSLETTER_PASSWORD: PASSWORDS.BACKOFFICE_PASSWORD});
      const office = (await signIn(w, SECTIONS[1], PASSWORDS.BACKOFFICE_PASSWORD, same)).split('=')[1];
      const borrowed = await ask(w, '/api/newsletter-list/list', {method: 'GET', env: same, headers: {Cookie: 'sol_news=' + office}});
      const forged = await ask(w, '/api/newsletter-list/list', {method: 'GET', env: e, headers: {Cookie: 'sol_news=9999999999.' + '0'.repeat(64)}});
      const unset = await ask(w, '/api/newsletter-list/list', {method: 'GET', env: env(w), headers: {Cookie: 'sol_news=' + cookies.sol_news}});
      ok(office && borrowed.status === 401 && forged.status === 401 && unset.status === 401,
         'nor does the back office’s cookie open the list if the two were ever given the same password; a made-up cookie doesn’t, and with no ' +
         'NEWSLETTER_PASSWORD set nothing does');
      // (a right password clears its connection's wrong tries: what is left are those after it)
      const tries = rows(w.db, 'SELECT ip FROM newsletter_login_failures');
      const elsewhere = rows(w.db, "SELECT name FROM sqlite_master WHERE name LIKE '%login_failures' AND name <> 'newsletter_login_failures'");
      const kitchens = rows(w.dough, "SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%login_failures' ORDER BY name").map(x => x.name);
      ok(tries.length === 1 && tries[0].ip === B && !elsewhere.length && !rows(w.dough, "SELECT name FROM sqlite_master WHERE name LIKE 'newsletter%'").length &&
         kitchens.join() === 'backoffice_login_failures,dough_login_failures',
         'the wrong tries at its sign-in are counted in its own database, and the other sections’ in the kitchen’s, as before (' +
         tries.length + ' row here; there: ' + kitchens.join(', ') + ')');

      const mine = {Cookie: 'sol_news=' + cookies.sol_news};
      const get = p => ask(w, p, {method: 'GET', env: e, headers: mine});
      const change = (b, headers = {}) => ask(w, '/api/newsletter-list/change', {env: e, headers: {...mine, ...headers}, body: b});
      // 60 sign-ups, a minute apart: 40 from Vietnamese pages, 20 from English ones
      for (let i = 0; i < 60; i++) {
        at(new Date(Date.UTC(2026, 11, 23, 3, i)).toISOString());
        await signUp(w, 'guest' + String(i).padStart(2, '0') + '@example.com', {ip: i % 2 ? A : B, over: {lang: i % 3 ? 'vi' : 'en', page: i % 3 ? '/vi/' : '/menu/wine/'}});
      }
      let r = await get('/api/newsletter-list/list');
      ok(r.status === 200 && JSON.stringify(r.out.count) === '{"all":60,"en":20,"vi":40}' && r.out.latest.length === 50 &&
         r.out.latest[0].email === 'guest59@example.com' && r.out.latest[49].email === 'guest10@example.com' &&
         Object.keys(r.out.latest[0]).join() === 'email,lang,page,joined_at',
         'signed in: how many are on the list, in each language, and the latest 50, newest first (' + JSON.stringify(r.out.count) + ')');

      r = await get('/api/newsletter-list/list.csv');
      const lines = r.text.split('\r\n');
      ok(r.status === 200 && r.res.headers.get('Content-Type') === 'text/csv; charset=utf-8' &&
         /^attachment; filename="sol-newsletter-2026-12-23\.csv"$/.test(r.res.headers.get('Content-Disposition')) && r.text.charCodeAt(0) === 0x65 &&
         lines[0] === 'email,language,date,page' && lines.length === 62 && lines[61] === '' &&
         lines[1] === 'guest00@example.com,en,2026-12-23 10:00,/menu/wine/' && lines[60] === 'guest59@example.com,vi,2026-12-23 10:59,/vi/',
         'the CSV: everyone on the list, oldest first, with the language, the date in Hanoi time and the page, and no byte-order mark before “email” (' +
         lines[1] + ')');

      at('2026-12-25T02:00:00Z');
      r = await change({action: 'remove', addresses: 'Guest00@example.com, guest01@example.com;guest02@example.com\nLan Nguyen <guest03@example.com>\n\n nobody@example.com  guest00@example.com nguyễn@example.com =cmd@example.com'});
      const left = rows(w.db, 'SELECT email, left_at FROM newsletter WHERE left_at IS NOT NULL ORDER BY id');
      ok(r.status === 200 && JSON.stringify(r.out) === JSON.stringify({ok: true, action: 'remove',
        changed: ['guest00@example.com', 'guest01@example.com', 'guest02@example.com', 'guest03@example.com'], already: ['nobody@example.com'],
        invalid: ['Lan', 'Nguyen', 'nguyễn@example.com', '=cmd@example.com']}) &&
         left.length === 4 && left.every(x => x.left_at === '2026-12-25T02:00:00.000Z'),
         'Take off the list: pasted one to a line or with commas, semicolons or spaces between them, in any capitals; it says which were taken ' +
         'off, which weren’t on the list, and which aren’t addresses, and each row keeps the day it left');
      r = await get('/api/newsletter-list/list');
      const csv = (await get('/api/newsletter-list/list.csv')).text;
      ok(r.out.count.all === 56 && !csv.includes('guest00@') && csv.split('\r\n').length === 58, 'those who left are off the list and out of the CSV (' + r.out.count.all + ' left)');

      at('2026-12-26T02:00:00Z');
      const back = await signUp(w, 'guest00@example.com', {over: {lang: 'vi', page: '/vi/menu/'}});
      const both = rows(w.db, 'SELECT lang, page, joined_at, left_at FROM newsletter WHERE email = ? ORDER BY id', 'guest00@example.com');
      ok(back.text === '{"ok":true}' && both.length === 2 && both[0].left_at && both[1].left_at === null && both[1].page === '/vi/menu/' &&
         both[1].joined_at === '2026-12-26T02:00:00.000Z', 'signing up again after leaving starts a new row; the old one stays, with the day it left');

      r = await change({action: 'add', lang: 'en', addresses: 'New.One@example.com\nguest05@example.com\nnot an address'});
      const added = rows(w.db, 'SELECT lang, page FROM newsletter WHERE email = ?', 'new.one@example.com')[0];
      ok(r.status === 200 && JSON.stringify(r.out) === JSON.stringify({ok: true, action: 'add', changed: ['new.one@example.com'],
        already: ['guest05@example.com'], invalid: ['not', 'an', 'address']}) && JSON.stringify(added) === '{"lang":"en","page":"staff"}',
         'Add to the list: it says which were added, which were on it already and which aren’t addresses; an added one is kept with the language ' +
         'chosen and “staff” as its page (' + JSON.stringify(added) + ')');
      const bad = [];
      for (const [what, b, status] of [['no action', {addresses: 'a@example.com'}, 400], ['another action', {action: 'delete', addresses: 'a@example.com'}, 400],
        ['adding with no language', {action: 'add', addresses: 'a@example.com'}, 400], ['addresses that aren’t text', {action: 'remove', addresses: ['a@example.com']}, 400],
        ['501 addresses', {action: 'remove', addresses: Array.from({length: 501}, (x, i) => 'm' + i + '@example.com').join('\n')}, 400]]) {
        r = await change(b);
        if (r.status !== status) bad.push(what + ': ' + r.status);
      }
      const most = await change({action: 'add', lang: 'vi', addresses: Array.from({length: 500}, (x, i) => 'm' + i + '@example.com').join(', ')});
      const cross = await change({action: 'remove', addresses: 'guest10@example.com'}, {Origin: 'https://example.com'});
      const form = await ask(w, '/api/newsletter-list/change', {env: e, headers: {...mine, 'Content-Type': 'text/plain'}, raw: 'action=remove'});
      ok(!bad.length && most.status === 200 && most.out.changed.length === 500 && cross.status === 403 && form.status === 415 &&
         rows(w.db, 'SELECT 1 FROM newsletter WHERE email = ? AND left_at IS NULL', 'guest10@example.com').length === 1,
         'the box takes 500 addresses in one go and no more, JSON only, and from this site’s own pages only' + (bad.length ? ' (' + bad.join(', ') + ')' : ''));
    }

    print('Its own database');
    {
      const w = await fresh();
      at('2026-12-23T03:00:00Z');
      await signUp(w, 'people@example.com');
      const names = db => rows(db, "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name").map(x => x.name);
      const people = names(w.db), dough = names(w.dough);
      ok(people.join() === 'newsletter,newsletter_login_failures,newsletter_sends' && !dough.length,
         'the list, its limit and its sign-in limit are in PEOPLE_DB, and nothing of them in the kitchen’s database, so restoring the dough log ' +
         'can’t put back someone who asked to be taken off (' + people.join(', ') + ')');
      const twice = (() => { try { w.db.sqlite.prepare("INSERT INTO newsletter (email, lang, page, joined_at) VALUES ('people@example.com', 'en', '/', 'x')").run(); return true; } catch (err) { return false; } })();
      ok(!twice, 'the database itself refuses a second live row for an address');
    }

    print('Every night');
    {
      const w = await fresh();
      at('2026-12-23T03:00:00Z');
      await signUp(w, 'tidy@example.com');            // makes the tables
      const put = (email, joined, left) => w.db.sqlite.prepare('INSERT INTO newsletter (email, lang, page, joined_at, left_at) VALUES (?, ?, ?, ?, ?)')
        .run(email, 'vi', '/vi/', joined, left);
      put('long-gone@example.com', '2024-01-01T00:00:00.000Z', '2025-12-21T19:59:59.000Z');     // left 366 days and a second before tonight
      put('gone-365@example.com', '2024-01-01T00:00:00.000Z', '2025-12-22T20:00:00.000Z');      // left 365 days before: a year to the minute
      put('old-friend@example.com', '2023-01-01T00:00:00.000Z', null);                          // on the list for years
      const now = Math.floor(new Date('2026-12-22T20:00:00Z').getTime() / 1000);
      for (const [table, age] of [['newsletter_sends', 86401], ['newsletter_sends', 3600], ['newsletter_login_failures', 86401], ['newsletter_login_failures', 60]]) {
        w.db.sqlite.prepare('INSERT INTO ' + table + ' (ip, at) VALUES (?, ?)').run(A, now - age);
      }
      at('2026-12-22T20:00:00Z');            // 03:00 on the 23rd in Hanoi
      logged.length = 0;
      await w.worker.scheduled({cron: '0 20 * * *', scheduledTime: Date.now()}, env(w));
      const still = rows(w.db, 'SELECT email FROM newsletter ORDER BY id').map(x => x.email);
      const sends = rows(w.db, 'SELECT at FROM newsletter_sends').map(x => now - x.at), tries = rows(w.db, 'SELECT at FROM newsletter_login_failures').map(x => now - x.at);
      ok(still.join() === 'tidy@example.com,gone-365@example.com,old-friend@example.com',
         'the row of someone who left over a year ago (366 days, so a leap year is covered) is deleted; one who left a year ago to the minute ' +
         'stays, and so does everyone on the list, however long (' + still.length + ' rows left of 4)');
      ok(sends.every(age => age <= 86400) && tries.join() === '60', 'and what the limits kept over a day ago goes too');
      ok(logged.join('\n') === 'nightly: 1 email-list rows deleted, a year after leaving', 'the log gets how many went, never who (' + logged.join(' | ') + ')');
      logged.length = 0;
      await w.worker.scheduled({cron: '0 20 * * *', scheduledTime: Date.now()}, {ASSETS});
      const broken = {prepare: () => { throw new Error('D1_ERROR: long-gone@example.com'); }, batch: async () => { throw new Error('D1_ERROR: long-gone@example.com'); }};
      await (await load('index.js', {fresh: true})).scheduled({}, {ASSETS, PEOPLE_DB: broken});
      ok(logged.join('\n') === 'nightly: Error D1_ERROR', 'with no database (a Preview) it does nothing; with one that fails, the log has the error’s kind and no more (' +
         logged.join(' | ') + ')');
    }

    print('Nothing typed in a log');
    {
      // Everything above, again in one go, with the log kept: the refusals, the limit, a database that fails
      const w = await fresh();
      at('2026-12-23T03:00:00Z');
      logged.length = 0;
      const e = env(w, PASSWORDS);
      const cookie = await signIn(w, SECTIONS[2], PASSWORDS.NEWSLETTER_PASSWORD, e);
      const secret = 'kim.secret-typed+1@example.com';
      await signUp(w, secret);
      await signUp(w, secret, {over: {topic: 'typed-in-the-trap'}});
      await signUp(w, 'typed-ế-accent@example.com');
      await ask(w, '/api/newsletter', {raw: '{"email": "typed-not-json@example.com", '});
      await ask(w, '/api/newsletter', {raw: JSON.stringify(body('typed-too-long@example.com', {page: 'x'.repeat(2000)}))});
      for (let i = 0; i < 31; i++) await signUp(w, 'typed-limit' + i + '@example.com');
      await ask(w, '/api/newsletter-list/change', {env: e, headers: {Cookie: cookie}, body: {action: 'remove', addresses: secret + ' typed-not-an-address'}});
      await ask(w, '/api/newsletter-list/change', {env: e, headers: {Cookie: cookie}, raw: '{"action": "typed-broken-json'});
      await ask(w, '/api/newsletter-list/list', {method: 'GET', env: e, headers: {Cookie: cookie}});
      const broken = {prepare: () => { throw new Error('D1_ERROR: near "typed-in-error@example.com": syntax error'); }, batch: async () => { throw new TypeError('typed-in-error@example.com'); }};
      const w2 = {worker: await load('index.js', {fresh: true})};
      const e2 = {ASSETS, PEOPLE_DB: broken, ...PASSWORDS};
      await ask(w2, '/api/newsletter', {body: body('typed-in-error@example.com'), env: e2});
      await ask(w2, '/api/newsletter-list/list', {method: 'GET', env: e2, headers: {Cookie: cookie}});
      await ask(w2, '/api/newsletter-list/change', {env: e2, headers: {Cookie: cookie}, body: {action: 'add', lang: 'vi', addresses: 'typed-in-error@example.com'}});
      const all = logged.join('\n');
      const found = [...typed].filter(word => all.includes(word));
      ok(logged.length >= 3 && !found.length && !/@example\.com|typed-/.test(all),
         'through ' + typed.size + ' things typed in these checks (addresses, pages, the trap, broken JSON), with refusals, the limit and a database ' +
         'that fails: the log has ' + logged.length + ' lines and none of them (' + (found.length ? 'FOUND ' + found.slice(0, 3).join(', ') : [...new Set(logged)].join(' | ')) + ')');
    }
  } finally {
    Date.now = realNow;
    for (const k of Object.keys(real)) console[k] = real[k];
  }

  print(failures ? '\n' + failures + ' failed' : '\nall good');
  process.exit(failures ? 1 : 0);
}

main().catch(err => { console.error(err); process.exit(1); });
