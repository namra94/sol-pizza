// The forms that save what people send, as the Worker takes them: worker/index.js,
// worker/guard.js, worker/newsletter.js and worker/applications.js themselves, run here
// against a real SQLite database (node:sqlite, through check/worker.js), with no
// browser and no network.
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
// 5. The limit per connection: 30 in an hour, 100 in a day, for sign-ups sent together
//    too, kept as the connection's address and the time and nothing else, and deleted
//    every night.
// 6. The list page: behind NEWSLETTER_PASSWORD and no other password; how many, the
//    latest 50, the CSV (Hanoi time, no byte-order mark); taking addresses off and
//    adding them, and what it says of each. Leaving keeps the row with the day; signing
//    up again starts a new one.
// 7. Its own database: the list is in PEOPLE_DB and nothing of it in the kitchen's, so
//    restoring the dough log can't put back someone who asked to be taken off.
// 8. Every night: the rows of those who left over a year ago go, and everything the
//    limits kept; a night that couldn't do it all ends in an error, to be recorded as
//    failed.
// Applying for a job (POST /api/apply, then the CV by itself, PUT /api/apply/<ref>/cv,
// and /applications/ behind its password), with a round of roles of the checks' own in
// place of build/jobs-data.json, and a bucket in memory in place of R2:
// 9.  The request, as for the email list; and every box checked again: what is needed,
//     how long each may be, and what is kept, word for word.
// 10. Saved once: a second tap or a retry saves nothing more and gets the same answer.
//     Never "saved" when it wasn't, a statement that fails included. The limit per
//     connection: 10 in an hour, 20 in a day, for applications sent together too.
// 11. The closing time: until a role closes and for an hour after, by its own time or
//     the round's; and the round as it stands in build/jobs-data.json, by today's clock.
// 12. The CV: once, within 15 minutes of its application, 5 MB at the most, and a PDF,
//     a JPG or a PNG by its first bytes or never stored. The application is in
//     whatever becomes of its CV.
// 13. The applications' page: behind APPLICATIONS_PASSWORD and no other password; the
//     list, by role; Replied; Delete, the CV with it; "This role is filled"; and the CV
//     as a download, never a page.
// 14. Every night: what is due is deleted, the CV with it, and any CV with no
//     application; a night without the bucket leaves nothing half deleted, and ends in
//     an error.
// 15. Telling us: one line in Google Chat, the role and how many wait for a reply,
//     never a name or a number; and the application is saved all the same when Chat
//     says no.
// And for both:
// 16. Nothing a person typed reaches a log or Google Chat, whatever happens.
// 17. The configuration: wrangler.jsonc binds the database and the bucket the forms
//     save to, runs the nightly deletion, gives a Preview nothing, and sends the forms'
//     addresses through the Worker.
const fs = require('fs'), path = require('path');
const {randomUUID, randomBytes, createHmac} = require('crypto');
const {load, d1, r2} = require('./worker.js');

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
// The secret every section's cookie is signed with, beside its password (worker/index.js, sessionKey())
const SESSION_KEY = 'check-session-key-0123456789abcdef0123456789abcdef0123456789abcdef';
const PASSWORDS = {DOUGH_PASSWORD: 'check-dough', BACKOFFICE_PASSWORD: 'check-office', NEWSLETTER_PASSWORD: 'check-news',
  APPLICATIONS_PASSWORD: 'check-hiring', SITE_PASSWORD: 'check-site'};
// probe: something only that section's sign-in opens; locked: what it answers to anyone else
// (an API says 401; the main site has no API of its own, and a page of it leads to its sign-in page)
const SECTIONS = [
  {name: 'the kitchen', password: 'DOUGH_PASSWORD', cookie: 'sol_dough', api: '/api/dough/', probe: '/api/dough/log', locked: 401},
  {name: 'the back office', password: 'BACKOFFICE_PASSWORD', cookie: 'sol_office', api: '/api/backoffice/', probe: '/api/backoffice/purchases', locked: 401},
  {name: 'the email list', password: 'NEWSLETTER_PASSWORD', cookie: 'sol_news', api: '/api/newsletter-list/', probe: '/api/newsletter-list/list', locked: 401},
  {name: 'the applications', password: 'APPLICATIONS_PASSWORD', cookie: 'sol_hiring', api: '/api/applications/', probe: '/api/applications/list', locked: 401},
  {name: 'the main site', password: 'SITE_PASSWORD', cookie: 'sol_site', api: '/api/site/', probe: '/menu/', locked: 303},
];
const ASSETS = {fetch: async () => new Response('<p>a page</p>', {headers: {'Content-Type': 'text/html; charset=utf-8'}})};
// A request that doesn't come from one of this site's own pages, each way a browser can say so
const ELSEWHERE = [
  ['no Origin', {Origin: null}], ['another site’s Origin', {Origin: 'https://example.com'}],
  ['this site over http', {Origin: 'http://sol.pizza'}], ['a Preview’s Origin', {Origin: PREVIEW}], ['Origin: null', {Origin: 'null'}],
  ['an Origin that only starts as ours', {Origin: SITE + '.example.com'}], ['ours at another port', {Origin: SITE + ':8443'}],
  ['Sec-Fetch-Site: cross-site', {'Sec-Fetch-Site': 'cross-site'}], ['Sec-Fetch-Site: same-site', {'Sec-Fetch-Site': 'same-site'}],
  ['Sec-Fetch-Site: none', {'Sec-Fetch-Site': 'none'}],
];
// A round of roles of the checks' own, given to the Worker in place of build/jobs-data.json
// (check/worker.js): what closes when is then up to the check, whatever this month's round is
const JOBS_FILE = 'build/jobs-data.json';
const ROUND = {round: {closes: '2027-03-31T23:59:00+07:00'}, roles: [
  // closes with the round
  {slug: 'pizza-chef', question: 'On your busiest night, how many pizzas did you make?', question_vi: 'Đêm đông nhất, bạn ra bao nhiêu bánh?'},
  // open until filled, and named for the team by its subject
  {slug: 'sous-chef', subject: 'Sous Chef (kitchen)', closes: null, question: 'What is your current dough spec?', question_vi: 'Công thức bột bạn đang dùng là gì?'},
  // a closing time of its own
  {slug: 'line-cook', closes: '2027-02-28T23:59:00+07:00', question: 'Which hot station are you strongest on?', question_vi: 'Bạn đứng vững nhất station nào?'},
  // sitting the round out
  {slug: 'steward', listed: false, question: 'What was your busiest night?', question_vi: 'Tối đông khách nhất của bạn là khi nào?'},
]};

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
    // (a frame of the Worker's is a data: address holding the whole file, as these checks load it: a quarter of a million characters a line)
    console[k] = (...a) => { logged.push(a.map(x => (x instanceof Error ? x.stack || x.message : String(x))).join(' ')
      .replace(/data:text\/javascript;base64,[A-Za-z0-9+/=]+/g, 'worker.js')); };
  }
  // Every word a person could have typed in these checks, to look for in the log
  const typed = new Set();
  const note = v => {
    if (typeof v === 'string') { if (v.trim().length >= 5) typed.add(v.trim()); } else if (v && typeof v === 'object') Object.values(v).forEach(note);
  };

  // A Worker of its own for each database (worker/index.js remembers where it has made its tables)
  const fresh = async () => ({worker: await load('index.js', {fresh: true}), db: d1(), dough: d1()});
  // The same for the applications: with the checks' own round of roles, and a bucket for the CVs
  const hiring = async () => ({worker: await load('index.js', {fresh: true, data: {[JOBS_FILE]: ROUND}}), db: d1(), dough: d1(), cvs: r2()});
  const env = (w, more = {}) => ({ASSETS, PEOPLE_DB: w.db, DOUGH_DB: w.dough, ...(w.cvs ? {CVS: w.cvs} : {}), SESSION_KEY, ...more});
  const rows = (db, sql, ...args) => db.sqlite.prepare(sql).all(...args).map(r => ({...r}));

  // A database that fails, with an error whose own sentence quotes what it was given
  const failing = word => ({prepare: () => { throw new Error('D1_ERROR: near "' + word + '": syntax error'); },
    batch: async () => { throw new Error('D1_ERROR: ' + word); }});
  // A database with its tables that fails as D1 does, when one statement runs: those
  // whose SQL fits the pattern. Returns what puts it right again.
  const failingAt = (db, pattern, message) => {
    const prepare = db.prepare;
    const fail = async () => { throw new Error(message); };
    const dead = () => ({bind: dead, first: fail, all: fail, run: fail, now: () => { throw new Error(message); }});
    db.prepare = sql => (pattern.test(sql) ? dead() : prepare(sql));
    return () => { db.prepare = prepare; };
  };
  // Google Chat: whatever the Worker posts, to any address at all, is kept in calls and
  // answered as chat says. Nothing leaves this computer.
  const realFetch = globalThis.fetch;
  const taken = () => new Response('{}', {status: 200, headers: {'Content-Type': 'application/json; charset=UTF-8'}});
  let calls = [], chat = taken;
  globalThis.fetch = async (url, init) => { calls.push({url: String(url), init}); return chat(url, init); };

  // A sign-up as the form sends it, and the Worker's answer to it
  const body = (email, over = {}) => ({email, lang: 'en', page: '/menu/', topic: '', ...over});
  // o.bytes: a file as the request's body (a CV), which says nothing of what it is unless
  // o.headers does. o.binary: the answer's bytes (a CV coming back) in place of its text.
  async function ask(w, pathname, o = {}) {
    const host = o.host || SITE;
    const method = o.method || 'POST';
    const json = method !== 'GET' && o.bytes === undefined;
    const headers = {Origin: host, 'CF-Connecting-IP': o.ip || A, ...(json ? {'Content-Type': 'application/json'} : {}), ...(o.headers || {})};
    for (const k of Object.keys(headers)) if (headers[k] === null) delete headers[k];
    if (method === 'GET' && !(o.headers && 'Origin' in o.headers)) delete headers.Origin;
    note(o.body);
    if (typeof o.raw === 'string') note(o.raw);
    const request = new Request(host + pathname, {method, headers, redirect: 'manual',
      body: method === 'GET' ? undefined : o.bytes !== undefined ? o.bytes : (o.raw !== undefined ? o.raw : JSON.stringify(o.body))});
    // What the Worker leaves to finish after its answer has gone (ctx.waitUntil: the line
    // for Google Chat) is waited for here, so a check can look at it
    const after = [];
    const res = await w.worker.fetch(request, o.env || env(w), {waitUntil: p => { after.push(p); }});
    await Promise.all(after);
    if (o.binary) return {status: res.status, res, bytes: new Uint8Array(await res.arrayBuffer())};
    // (the bytes as they are: res.text() would take a byte-order mark off the front unseen)
    const text = new TextDecoder('utf-8', {ignoreBOM: true}).decode(await res.arrayBuffer());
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

  // An application as the window sends it (build/design/apply.js), with an id of its own,
  // and the Worker's answer to it
  const application = (over = {}) => ({role: 'pizza-chef', lang: 'vi', id: randomUUID(), name: 'Nguyễn Thị Lan', phone: '0912 345 678', email: '',
    start: 'Sau Tết', answer: 'Khoảng 180 bánh, lò củi, mặt lò 430 độ.', jobs: 'Bếp pizza ở Hà Nội, 2 năm.', cv: false, keep: false, topic: '', ...over});
  const apply = (w, over = {}, o = {}) => ask(w, '/api/apply', {...o, body: o.body || application(over)});
  // (how many applications are kept: none, too, before the Worker has made its tables)
  const count = w => (rows(w.db, "SELECT 1 FROM sqlite_master WHERE name = 'applications'").length ? rows(w.db, 'SELECT COUNT(*) AS n FROM applications')[0].n : 0);
  // A connection of its own for each call, where a check sends more than one connection may in an hour
  let callers = 0;
  const anyone = () => '198.51.100.' + (callers++ % 250 + 1);
  // A file of so many bytes that starts as said (text, or the bytes themselves) and goes on in spaces
  const file = (start, length) => {
    const all = new Uint8Array(length).fill(0x20);
    all.set(Buffer.from(start, 'latin1').subarray(0, length));
    return all;
  };
  const PDF = file('%PDF-1.7\n', 900), JPG = file([0xff, 0xd8, 0xff, 0xe0], 700), PNG = file([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 800);

  try {
    print('The request');
    {
      const w = await fresh();
      at('2026-12-23T03:00:00Z');
      let r = await ask(w, '/api/newsletter', {method: 'GET'});
      ok(r.status === 405 && r.res.headers.get('Allow') === 'POST', 'only a POST is taken (a GET is answered 405, Allow: POST)');
      const turned = [];
      for (const [what, headers] of ELSEWHERE) {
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
      // A long body that arrives in pieces, as it would from far away: the Worker stops taking them
      let taken = 0, dropped = false;
      const pieces = new ReadableStream({pull(c) { taken++; c.enqueue(new Uint8Array(100).fill(0x20)); if (taken === 200) c.close(); },
        cancel() { dropped = true; }}, {highWaterMark: 0});
      const stream = await w.worker.fetch(new Request(SITE + '/api/newsletter', {method: 'POST', duplex: 'half', body: pieces,
        headers: {Origin: SITE, 'CF-Connecting-IP': A, 'Content-Type': 'application/json'}}), env(w), {waitUntil() {}});
      ok(long.status === 413 && said.status === 413 && longest.length === 254 && fits.status === 200 && stream.status === 413 && dropped && taken < 20,
         'not too long: a body over 1,024 bytes is answered 413 and not read to its end (of 200 pieces of one, ' + taken + ' were taken), and the ' +
         'longest address there can be fits (' + [long.status, said.status, fits.status, stream.status].join(', ') + ')');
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
      await fine('an apostrophe in a name', "Shane.O'Neill@example.ie", "shane.o'neill@example.ie");
      await fine('xn-- before the @, where it is only letters', 'xn--lan@example.com', 'xn--lan@example.com');
      await fine('xn-- inside a part of the domain', 'lan@axn--b.com', 'lan@axn--b.com');
      ok(!refused.length, 'kept in lower case, without the spaces around it' + (refused.length ? '\n         ' + refused.join('\n         ') : ''));

      refused.length = 0;
      const before = rows(w.db, 'SELECT COUNT(*) AS n FROM newsletter')[0].n;
      // nguyeen@ typed on a Vietnamese keyboard, and the same letters in their other form
      for (const email of ['nguyễn@example.com', 'nguyê\u0303n@example.com', 'lan@ví-dụ.com', 'đào@example.com', 'lan＠example.com',
        String.fromCharCode(0x212a) + 'im@example.com']) await wrong('an accent or a letter that isn’t plain, ' + JSON.stringify(email), email);
      for (const email of ['=cmd@example.com', '+84912345678@example.com', '-lan@example.com', '@example.com', '.lan@example.com', '"lan"@example.com',
        '%lan@example.com', "'lan@example.com"]) await wrong('a first character a spreadsheet could run, ' + JSON.stringify(email), email);
      // An accent typed after the @ reaches a script as xn--: yahô.com, gmail.côm, a part further in, in capitals
      for (const email of ['lan@xn--yah-mna.com', 'lan@example.xn--cm-8ja', 'lan@mail.xn--yah-mna.com', 'LAN@XN--YAH-MNA.COM']) {
        await wrong('an accent after the @, as a browser’s email box hands it over, ' + JSON.stringify(email), email);
      }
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
      ok(!refused.length && after === before, 'refused, and the page is told it is the address: an accent before the @ (a Vietnamese keyboard’s nguyễn@) ' +
         'or after it (yahô.com, which arrives as xn--yah-mna.com), a first character that isn’t a letter, a digit or _ (a spreadsheet would read =, + ' +
         'and - as a formula), or not the shape of one' +
         (refused.length ? '\n         ' + refused.join('\n         ') : ''));

      const pattern = (file, start) => (new RegExp('^' + start + ' ADDRESS = (\\/.+\\/);$', 'm').exec(fs.readFileSync(path.join(ROOT, file), 'utf8').replace(/\r/g, '')) || [])[1];
      const theirs = pattern('worker/guard.js', 'const'), mine = [pattern('build/design/site.js', ' {2}var'), pattern('build/design/apply.js', ' {2}var')];
      ok(theirs && mine.every(p => p === theirs), 'the forms check an address the way the Worker does: ADDRESS in build/design/site.js and in ' +
         'build/design/apply.js is the one in worker/guard.js');

      refused.length = 0;
      for (const lang of [undefined, 'fr', 'toString', 1, 'EN']) {
        const r = await signUp(w, 'lang@example.com', {over: {lang}});
        if (!(r.status === 400 && r.out.field === 'lang')) refused.push(JSON.stringify(lang) + ': ' + r.status);
      }
      const pages = [];
      for (const [page, kept] of [['/vi/jobs/pizza-chef/', '/vi/jobs/pizza-chef/'], ['/', '/'], ['/jobs/restaurant-accountant', '/jobs/restaurant-accountant'],
        ['/no-such-page-at-all/', '/no-such-page-at-all/'],
        ['/No Such Page/<script>', ''], ['=cmd', ''], ['https://example.com/', ''], [undefined, ''], [7, ''], ['/' + 'a'.repeat(81), '']]) {
        const email = 'page' + pages.length + '@example.com';
        const r = await signUp(w, email, {over: {page}});
        pages.push(r.status === 200 && rows(w.db, 'SELECT page FROM newsletter WHERE email = ?', email)[0].page === kept);
      }
      ok(!refused.length && pages.every(Boolean), 'the language is English or Vietnamese; the page is kept as its path (a made-up one in a path’s ' +
         'shape too: the 404 page has the form), and anything not shaped like one of our paths as no page at all' +
         (refused.length ? ' (' + refused.join(', ') + ')' : ''));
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
      // A first request cut off while the tables are being made (its visitor went away
      // before the database answered): the work of making them never ends. Nothing may be
      // left waiting on it. The next request makes the tables itself and is answered,
      // whichever of the two lots of tables the first one was cut off at, and so is the
      // night's run. (Cloudflare drops a request's own work when its visitor goes, and a
      // Worker that kept that work to wait on would answer nobody after it.)
      {
        const answered = p => Promise.race([p, new Promise(resolve => setTimeout(() => resolve({status: 'no answer'}), 2000))]);
        const stuck = [];
        for (const cutAt of [0, 1]) {            // at the email list's tables, then at the applications'
          const h = await hiring();
          const batch = h.db.batch;
          let n = 0;
          h.db.batch = statements => (n++ === cutAt ? new Promise(() => {}) : batch(statements));
          signUp(h, 'cut-off-' + cutAt + '@example.com').catch(() => {});       // never answered: its batch never comes back
          await new Promise(resolve => setTimeout(resolve, 20));
          const list = await answered(signUp(h, 'after-' + cutAt + '@example.com', {ip: B}));
          const form = await answered(apply(h, {}, {ip: B}));
          const night = await answered(h.worker.scheduled({cron: '0 20 * * *', scheduledTime: Date.now()}, env(h))
            .then(() => ({status: 'ran'}), err => ({status: err.message})));
          if (!(list.status === 200 && list.text === '{"ok":true}' && form.status === 200 && night.status === 'ran' &&
                rows(h.db, 'SELECT email FROM newsletter').map(x => x.email).join() === 'after-' + cutAt + '@example.com' && count(h) === 1)) {
            stuck.push((cutAt ? 'the applications’' : 'the email list’s') + ' tables: ' + [list.status, form.status, night.status].join(', '));
          }
        }
        ok(stuck.length === 0, 'a first request cut off while its tables were being made leaves nothing waiting on it: the next sign-up and the next ' +
           'application are saved, and the night’s run runs' + (stuck.length ? ' (NOT SO, when cut off at ' + stuck.join('; at ') + ')' : ''));
      }
      // And one that has its tables and fails as D1 does, when a statement runs: each of the form's own, in turn
      const w3 = await fresh();
      await signUp(w3, 'here-already@example.com');
      const said = 'D1_ERROR: UNIQUE constraint failed: typed-in-a-statement@example.com: SQLITE_CONSTRAINT';
      const bad = [];
      for (const [what, pattern] of [['noting it for the limit', /INSERT INTO newsletter_sends/], ['keeping the address', /INSERT INTO newsletter \(/]]) {
        const mend = failingAt(w3.db, pattern, said);
        logged.length = 0;
        r = await signUp(w3, 'typed-in-a-statement@example.com', {ip: B});
        mend();
        if (!(r.status === 500 && r.text === '{"error":"server"}' && logged.join('\n') === 'error at /api/newsletter: Error D1_ERROR SQLITE_CONSTRAINT' &&
              rows(w3.db, 'SELECT email FROM newsletter').map(x => x.email).join() === 'here-already@example.com')) bad.push(what + ': ' + r.status + ' ' + logged.join(' | '));
      }
      ok(!bad.length, 'and when one statement fails, the limit’s or the list’s own: 500, nothing kept, and the same kind of line in the log' +
         (bad.length ? ' (' + bad.join('; ') + ')' : ''));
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
      // (and an address that is on the list gets the same answer as one that isn't: over the limit, too, the form doesn't say who is on it)
      const known = await signUp(w, 'limit0@example.com', {ip: A});
      ok(first[200] === 30 && first[429] === 1 && other[200] === 1 && over.status === 429 && over.out.error === 'limit' &&
         !rows(w.db, 'SELECT 1 FROM newsletter WHERE email = ?', 'over@example.com').length && known.status === 429 && known.text === over.text,
         '30 sign-ups from one connection in an hour go, the 31st is answered 429 and not saved, whether or not its address is on the list, and ' +
         'another connection isn’t held up (' + JSON.stringify(first) + ')');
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
      ok(next[200] === 1 && kept.length === 131,
         'a day after the first ones it goes again: the limit counts the last day only (what it kept is deleted in the night, below)');
      ok(kept.every(row => Object.keys(row).join() === 'ip,at') && !/example|limit\d/.test(JSON.stringify(kept)),
         'what the limit keeps is the connection’s address and the time, and nothing of the sign-up: ' + JSON.stringify(kept[kept.length - 1]));
      // Sent together, not one after another: a count taken before the others are noted would let them all through
      const burst = await fresh();
      const together = await Promise.all(Array.from({length: 200}, (x, i) => signUp(burst, 'burst' + i + '@example.com', {ip: A})));
      const went = together.filter(x => x.status === 200).length, held = together.filter(x => x.status === 429).length;
      ok(went === 30 && held === 170 && rows(burst.db, 'SELECT COUNT(*) AS n FROM newsletter')[0].n === 30,
         '200 sign-ups sent at the same moment from one connection: 30 are saved and 170 answered 429, as if they had come one by one (' + went + ' saved)');
      // One phone or router hands out many IPv6 addresses under one /64: the form counts them as one connection
      const six = await fresh();
      for (let i = 0; i < 30; i++) await signUp(six, 'six' + i + '@example.com', {ip: '2001:db8:85a3:8d3::1'});
      const same = await signUp(six, 'six-same@example.com', {ip: '2001:DB8:85A3:8D3:1319:8a2e:370:7348'});
      const next64 = await signUp(six, 'six-next@example.com', {ip: '2001:db8:85a3:8d4::1'});
      const named = [...new Set(rows(six.db, 'SELECT ip FROM newsletter_sends').map(x => x.ip))].join(' ');
      ok(same.status === 429 && next64.status === 200 && named === '2001:db8:85a3:8d3::/64 2001:db8:85a3:8d4::/64',
         'the form counts by the /64: after 30 from one address of it, another address of the same /64 is refused, one of the next /64 goes, and ' +
         'what is kept is the /64, never the whole address (' + named + ')');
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
            if (own ? r.status !== 200 : r.status !== s.locked) opens.push(cookie.split('=')[0] + ' (' + from.name + '’s) at ' + s.name + ': ' + r.status);
          }
        }
      }
      ok(Object.values(cookies).every(Boolean) && !wrong.length && !opens.length,
         'each section’s password signs in to that section and no other, and no section’s cookie opens another: the kitchen’s, the back office’s, ' +
         'the email list’s, the applications’ and the main site’s (' + SECTIONS.length + ' sign-ins, ' + Object.keys(PASSWORDS).length + ' passwords)' +
         (wrong.concat(opens).length ? '\n         ' + wrong.concat(opens).join('\n         ') : ''));
      // (a right password clears its connection's wrong tries: what is left in each table are those after it)
      const tries = rows(w.db, 'SELECT ip FROM newsletter_login_failures'), theirs = rows(w.db, 'SELECT ip FROM applications_login_failures');
      // Even sections given one password by mistake don't share a sign-in: each one's cookie, made with that password, opens only its own
      const one = env(w, Object.fromEntries(Object.keys(PASSWORDS).map(k => [k, 'check-one-for-all'])));
      const made = {}, lent = [];
      for (const s of SECTIONS) made[s.cookie] = (await signIn(w, s, 'check-one-for-all', one)).split('=')[1];
      for (const s of SECTIONS) {
        for (const from of SECTIONS) {
          const r = await ask(w, s.probe, {method: 'GET', env: one, headers: {Cookie: s.cookie + '=' + made[from.cookie]}});
          if (from === s ? r.status !== 200 : r.status !== s.locked) lent.push(from.name + '’s sign-in at ' + s.name + ': ' + r.status);
        }
      }
      const forged = await ask(w, '/api/newsletter-list/list', {method: 'GET', env: e, headers: {Cookie: 'sol_news=9999999999.' + '0'.repeat(64)}});
      const unset = await ask(w, '/api/newsletter-list/list', {method: 'GET', env: env(w), headers: {Cookie: 'sol_news=' + cookies.sol_news}});
      // (nor the cookie a Worker with no password would itself make: anyone could work that one out)
      const nobody = await signIn(w, SECTIONS[2], 'undefined', env(w, {NEWSLETTER_PASSWORD: 'undefined'}));
      const worked = await ask(w, '/api/newsletter-list/list', {method: 'GET', env: env(w), headers: {Cookie: nobody}});
      ok(Object.values(made).every(Boolean) && !lent.length && forged.status === 401 && unset.status === 401 && nobody && worked.status === 401,
         'nor does one section’s sign-in open another if they were ever all given the same password; a made-up cookie doesn’t, and with no ' +
         'NEWSLETTER_PASSWORD set nothing does' + (lent.length ? ' (' + lent.join('; ') + ')' : ''));
      // Not before its database is bound either: the wrong tries are counted there, so a password set first could be guessed at without limit
      const early = {ASSETS, DOUGH_DB: w.dough, SESSION_KEY, ...PASSWORDS};
      const soon = [];
      for (const s of [SECTIONS[2], SECTIONS[3]]) {
        const res = await w.worker.fetch(new Request(SITE + s.api + 'login', {method: 'POST', redirect: 'manual',
          headers: {'Content-Type': 'application/x-www-form-urlencoded', 'CF-Connecting-IP': B}, body: 'password=' + encodeURIComponent(PASSWORDS[s.password])}), early);
        soon.push(res.status + ' ' + res.headers.get('Location') + (res.headers.get('Set-Cookie') ? ' with a cookie' : ''));
      }
      const kitchen = await signIn(w, SECTIONS[0], PASSWORDS.DOUGH_PASSWORD, {ASSETS, ...PASSWORDS});
      ok(soon.join(', ') === '303 /newsletter-list/login/?off=1, 303 /applications/login/?off=1' && kitchen,
         'with its password set and its database not yet bound, the email list and the applications can’t be signed in to, right password or not: ' +
         'their sign-in pages say it isn’t set up (' + soon.join(', ') + '); the kitchen, whose calculator needs no database, still can');
      // A cookie is signed with a secret no person types as well as the password. One made
      // from the right password alone, which is all a guess at the password can make, opens
      // nothing, in any section; nor does one from another key
      const KEYS = {sol_dough: 'sol-dough', sol_office: 'sol-office', sol_news: 'sol-news', sol_hiring: 'sol-hiring', sol_site: 'sol-site'};
      const minted = (s, exp, key) => s.cookie + '=' + exp + '.' +
        createHmac('sha256', KEYS[s.cookie] + '-session\n' + (key ? key + '\n' : '') + PASSWORDS[s.password]).update(String(exp)).digest('hex');
      const inAnHour = Math.floor(Date.now() / 1000) + 3600;
      const guessed = [], genuine = [], keyless = [];
      for (const s of SECTIONS) {
        const bareKey = await ask(w, s.probe, {method: 'GET', env: e, headers: {Cookie: minted(s, inAnHour, '')}});
        const otherKey = await ask(w, s.probe, {method: 'GET', env: e, headers: {Cookie: minted(s, inAnHour, 'another-key')}});
        const withKey = await ask(w, s.probe, {method: 'GET', env: e, headers: {Cookie: minted(s, inAnHour, SESSION_KEY)}});
        if (bareKey.status !== s.locked || otherKey.status !== s.locked) guessed.push(s.name + ': ' + bareKey.status + ', ' + otherKey.status);
        if (withKey.status !== 200) genuine.push(s.name + ': ' + withKey.status);
        // And on a copy of the site with no key at all: the email list and the applications
        // can't be signed in to, and the three older places work as they always have
        const noKey = env(w, {...PASSWORDS, SESSION_KEY: undefined});
        const gotIn = await signIn(w, s, PASSWORDS[s.password], noKey);
        const isOpen = (await ask(w, s.probe, {method: 'GET', env: noKey, headers: {Cookie: minted(s, inAnHour, '')}})).status === 200;
        const needsIt = s.cookie === 'sol_news' || s.cookie === 'sol_hiring';
        if (needsIt ? (gotIn || isOpen) : !(gotIn && isOpen)) keyless.push(s.name + ': ' + (gotIn ? 'signed in' : 'not signed in') + ', ' + (isOpen ? 'opens' : 'locked'));
      }
      const offPage = await w.worker.fetch(new Request(SITE + '/api/applications/login', {method: 'POST', redirect: 'manual',
        headers: {'Content-Type': 'application/x-www-form-urlencoded', 'CF-Connecting-IP': B}, body: 'password=' + encodeURIComponent(PASSWORDS.APPLICATIONS_PASSWORD)}),
        env(w, {...PASSWORDS, SESSION_KEY: '  '}));
      // (nor with one too short to be the key: a word typed by a slip, 31 characters where 32 pass)
      const short = [];
      for (const [key, wanted] of [['x', 'off'], ['correct horse battery staple 31c', 'in'], ['correct horse battery staple 31', 'off'], [String.fromCharCode(0x200b), 'off']]) {
        const res = await w.worker.fetch(new Request(SITE + '/api/applications/login', {method: 'POST', redirect: 'manual',
          headers: {'Content-Type': 'application/x-www-form-urlencoded', 'CF-Connecting-IP': B}, body: 'password=' + encodeURIComponent(PASSWORDS.APPLICATIONS_PASSWORD)}),
          env(w, {...PASSWORDS, SESSION_KEY: key}));
        const got = res.headers.get('Set-Cookie') ? 'in' : /off=1/.test(res.headers.get('Location') || '') ? 'off' : 'other';
        if (got !== wanted) short.push(key.length + ' characters: ' + got);
      }
      ok(!guessed.length && !genuine.length, 'a cookie made from the right password alone, which is all a guessed password can make, opens nothing in any of the five ' +
         'sections, nor does one signed with another key; the cookie a sign-in gives is signed with the secret SESSION_KEY as well' +
         (guessed.concat(genuine).length ? ' (NOT SO: ' + guessed.concat(genuine).join('; ') + ')' : ''));
      ok(!keyless.length && !short.length && offPage.headers.get('Location') === '/applications/login/?off=1',
         'with no SESSION_KEY set (or one of spaces, or one under 32 characters, which a key made by the guide’s command never is), the email list and the ' +
         'applications can’t be signed in to, right password or not, and their sign-in pages say it isn’t set up; the kitchen, the back office and the main ' +
         'site work as they did before there was a key' + (keyless.concat(short).length ? ' (NOT SO: ' + keyless.concat(short).join('; ') + ')' : ''));
      // A cookie is good for 30 days at the most, whatever time it carries
      const DAY_S = 86400, soonest = Math.floor(Date.now() / 1000);
      const lifetimes = [];
      for (const [days, wanted] of [[29, 200], [30, 200], [31, 401], [3650, 401]]) {
        const r = await ask(w, '/api/newsletter-list/list', {method: 'GET', env: e, headers: {Cookie: minted(SECTIONS[2], soonest + days * DAY_S, SESSION_KEY)}});
        if (r.status !== wanted) lifetimes.push(days + ' days: ' + r.status);
      }
      const expired = await ask(w, '/api/newsletter-list/list', {method: 'GET', env: e, headers: {Cookie: minted(SECTIONS[2], soonest - 1, SESSION_KEY)}});
      for (const s of SECTIONS) {
        const month = await ask(w, s.probe, {method: 'GET', env: e, headers: {Cookie: minted(s, soonest + 30 * DAY_S, SESSION_KEY)}});
        const longer = await ask(w, s.probe, {method: 'GET', env: e, headers: {Cookie: minted(s, soonest + 31 * DAY_S, SESSION_KEY)}});
        if (month.status !== 200 || longer.status !== s.locked) lifetimes.push(s.name + ': ' + month.status + ' at 30 days, ' + longer.status + ' at 31');
      }
      ok(!lifetimes.length && expired.status === 401, 'a cookie is taken until the time it carries and never for more than 30 days ahead, in any of the five sections: one made to last ten years is turned away' +
         (lifetimes.length ? ' (NOT SO: ' + lifetimes.join('; ') + ')' : ''));
      // Signing in and out come from our own pages. Another site's page can't use up a
      // visitor's ten tries, nor sign them out; and a sign-in reads a short body and no more
      const posted = (pathname, headers, body) => w.worker.fetch(new Request(SITE + pathname, {method: 'POST', redirect: 'manual',
        headers: {'Content-Type': 'application/x-www-form-urlencoded', 'CF-Connecting-IP': '203.0.113.99', ...headers}, body}), e);
      const triesOf = () => rows(w.db, "SELECT 1 FROM applications_login_failures WHERE ip = '203.0.113.99'").length;
      const fromAfar = await posted('/api/applications/login', {Origin: 'https://example.com'}, 'password=a+wrong+guess');
      const tooLong = await posted('/api/applications/login', {Origin: SITE}, 'password=' + 'x'.repeat(5000));
      const counted = triesOf();
      const fromOurs = await posted('/api/applications/login', {Origin: SITE}, 'password=' + encodeURIComponent(PASSWORDS.APPLICATIONS_PASSWORD) + '&next=%2Fapplications%2F');
      const signOuts = [
        await w.worker.fetch(new Request(SITE + '/api/applications/logout', {redirect: 'manual', headers: {Cookie: 'sol_hiring=' + cookies.sol_hiring}}), e),
        await posted('/api/applications/logout', {Origin: 'https://example.com', Cookie: 'sol_hiring=' + cookies.sol_hiring}, ''),
        await posted('/api/applications/logout', {Origin: SITE, Cookie: 'sol_hiring=' + cookies.sol_hiring}, ''),
        await posted('/api/applications/logout', {Cookie: 'sol_hiring=' + cookies.sol_hiring}, ''),
      ].map(res => res.status + ' ' + res.headers.get('Location') + (res.headers.get('Set-Cookie') ? ' cleared' : ''));
      ok(fromAfar.status === 403 && tooLong.status === 413 && counted === 0 && fromOurs.status === 303 && fromOurs.headers.get('Location') === '/applications/' &&
         !!fromOurs.headers.get('Set-Cookie') &&
         signOuts.join(', ') === '303 /applications/, 303 /applications/, 303 /applications/login/ cleared, 303 /applications/login/ cleared',
         'a sign-in sent from another site’s page is refused before the try is counted, and so is one with a body longer than a password; signing out is ' +
         'the page’s own button, so a link or another site’s page signs nobody out (' + [fromAfar.status, tooLong.status, counted + ' tries noted'].join(', ') + '; ' +
         signOuts.join(', ') + ')');
      // The same at every section's sign-in and sign-out (the main site's two as well), for every Origin that isn't this site's own
      const doors = [];
      for (const api of SECTIONS.map(s => s.api).concat('/api/site-vi/')) {
        for (const [what, headers] of ELSEWHERE.filter(([, h]) => h.Origin)) {
          const tried = await posted(api + 'login', headers, 'password=a+wrong+guess');
          const left = await posted(api + 'logout', headers, '');
          if (tried.status !== 403 || left.headers.get('Set-Cookie')) doors.push(api + ', ' + what + ': ' + tried.status + (left.headers.get('Set-Cookie') ? ', signed out' : ''));
        }
        const link = await w.worker.fetch(new Request(SITE + api + 'logout', {redirect: 'manual'}), e);
        const button = await posted(api + 'logout', {Origin: SITE}, '');
        if (link.headers.get('Set-Cookie') || !button.headers.get('Set-Cookie')) doors.push(api + ': a link ' + (link.headers.get('Set-Cookie') ? 'signs out' : 'does nothing') + ', the button ' + (button.headers.get('Set-Cookie') ? 'signs out' : 'does nothing'));
      }
      const notedAnywhere = [[w.db, 'newsletter_login_failures'], [w.db, 'applications_login_failures'], [w.dough, 'dough_login_failures'], [w.dough, 'backoffice_login_failures'],
        [w.dough, 'site_login_failures']].map(([db, table]) => rows(db, 'SELECT 1 FROM ' + table + " WHERE ip = '203.0.113.99'").length).join(' ');
      ok(!doors.length && notedAnywhere === '0 0 0 0 0', 'and so at each of the six sign-ins and sign-outs (the main site’s two as well), for every Origin that isn’t this site’s own: another ' +
         'site’s, http, a Preview’s, “null”, one that only starts as ours, another port: 403 with no try noted, and nobody signed out; a link signs nobody out, the page’s own button does' +
         (doors.length ? ' (NOT SO: ' + doors.join('; ') + ')' : ' (' + notedAnywhere + ' tries noted)'));
      // The sign-in's body is read here, not by the browser's own FormData: a password as a browser posts it, and where it leads
      const wordy = 'bốn từ + không & liên quan % 41';
      const typedIn = next => w.worker.fetch(new Request(SITE + '/api/applications/login', {method: 'POST', redirect: 'manual',
        headers: {'Content-Type': 'application/x-www-form-urlencoded', Origin: SITE, 'CF-Connecting-IP': '203.0.113.98'},
        body: new URLSearchParams({next, password: wordy}).toString()}), env(w, {...PASSWORDS, APPLICATIONS_PASSWORD: wordy}));
      const onward = await typedIn('/applications/?role=pizza-chef'), astray = await typedIn('//example.com/');
      ok(onward.status === 303 && !!onward.headers.get('Set-Cookie') && onward.headers.get('Location') === '/applications/?role=pizza-chef' &&
         !!astray.headers.get('Set-Cookie') && astray.headers.get('Location') === '/applications/',
         'a password of several words, with spaces, +, &, % and Vietnamese letters, signs in as a browser posts it, and leads on to the page asked for and never to another site (' +
         onward.status + ' ' + onward.headers.get('Location') + ', ' + astray.headers.get('Location') + ')');
      const tables = db => rows(db, "SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%login_failures' ORDER BY name").map(x => x.name);
      const peoples = tables(w.db), kitchens = tables(w.dough);
      ok(tries.length === 2 && theirs.length === 1 && tries.concat(theirs).every(x => x.ip === B) &&
         peoples.join() === 'applications_login_failures,newsletter_login_failures' &&
         kitchens.join() === 'backoffice_login_failures,dough_login_failures,site_login_failures' &&
         !rows(w.dough, "SELECT name FROM sqlite_master WHERE name LIKE 'newsletter%' OR name LIKE 'appl%'").length,
         'the wrong tries at its sign-in are counted in its own database, with the applications’, and the other sections’ in the kitchen’s, as before (' +
         peoples.join(', ') + '; there: ' + kitchens.join(', ') + ')');
      // Ten wrong tries and the connection waits; from an IPv6 address the connection is its /64; and tries sent together are counted one by one
      const NEWS = SECTIONS[2];
      const tryAt = (ip, password) => w.worker.fetch(new Request(SITE + NEWS.api + 'login', {method: 'POST', redirect: 'manual',
        headers: {'Content-Type': 'application/x-www-form-urlencoded', 'CF-Connecting-IP': ip}, body: 'password=' + encodeURIComponent(password)}), e)
        .then(res => (res.headers.get('Set-Cookie') ? 'in' : /\?(wrong|wait)=1/.exec(res.headers.get('Location') || '')[1]));
      const guesses = [];
      for (let i = 0; i < 12; i++) guesses.push(await tryAt('2001:db8:77::' + (i + 1), 'a wrong guess'));
      const right = await tryAt('2001:db8:77::99', PASSWORDS.NEWSLETTER_PASSWORD);
      const elsewhere = await tryAt('2001:db8:78::1', PASSWORDS.NEWSLETTER_PASSWORD);
      const atOnce = await Promise.all(Array.from({length: 40}, () => tryAt('198.51.100.200', 'a wrong guess')));
      ok(guesses.join(' ') === 'wrong '.repeat(10) + 'wait wait' && right === 'wait' && elsewhere === 'in' &&
         atOnce.filter(x => x === 'wrong').length === 10 && atOnce.filter(x => x === 'wait').length === 30,
         'ten wrong passwords from one connection and it waits, the right one too; a connection is the /64 here as well, so changing the end of an ' +
         'IPv6 address starts no new count; and of 40 tries sent together 10 are looked at');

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

      // Taken off a second time, nothing changes: the day someone left is the day they first left, or its year would start again
      at('2026-12-27T02:00:00Z');
      const twice = await change({action: 'remove', addresses: 'guest01@example.com'});
      const leftOnce = rows(w.db, 'SELECT left_at FROM newsletter WHERE email = ?', 'guest01@example.com');
      const again = await change({action: 'remove', addresses: 'guest00@example.com'});          // who left, came back, and now leaves again
      const leftTwice = rows(w.db, 'SELECT left_at FROM newsletter WHERE email = ? ORDER BY id', 'guest00@example.com').map(x => x.left_at);
      ok(JSON.stringify(twice.out.already) === '["guest01@example.com"]' && !twice.out.changed.length && leftOnce.length === 1 &&
         leftOnce[0].left_at === '2026-12-25T02:00:00.000Z' && JSON.stringify(again.out.changed) === '["guest00@example.com"]' &&
         leftTwice.join() === '2026-12-25T02:00:00.000Z,2026-12-27T02:00:00.000Z',
         'taken off again, someone who has left keeps the day they left; someone who came back and leaves again gets a second row with its own day (' +
         leftTwice.join(', ') + ')');
      await signUp(w, 'guest00@example.com', {over: {lang: 'vi', page: '/vi/menu/'}});               // (and is back once more, for what follows)

      r = await change({action: 'add', lang: 'en', addresses: 'New.One@example.com\nguest05@example.com\nnot an address'});
      const added = rows(w.db, 'SELECT lang, page FROM newsletter WHERE email = ?', 'new.one@example.com')[0];
      ok(r.status === 200 && JSON.stringify(r.out) === JSON.stringify({ok: true, action: 'add', changed: ['new.one@example.com'],
        already: ['guest05@example.com'], invalid: ['not', 'an', 'address']}) && JSON.stringify(added) === '{"lang":"en","page":"staff"}',
         'Add to the list: it says which were added, which were on it already and which aren’t addresses; an added one is kept with the language ' +
         'chosen and “staff” as its page (' + JSON.stringify(added) + ')');
      const bad = [];
      for (const [what, b, status] of [['no action', {addresses: 'a@example.com'}, 400], ['another action', {action: 'erase', addresses: 'a@example.com'}, 400],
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
      // As a mail app, a spreadsheet or wrangler hands addresses over: names, brackets, quotes, a table's borders, JSON. The words that
      // aren't addresses don't count towards the 500
      const named = await change({action: 'add', lang: 'vi', addresses: Array.from({length: 300}, (x, i) => 'Nguyen Van Guest <named' + i + '@example.com>').join('\n')});
      const table = await change({action: 'remove', addresses: '┌──────────────────────┐\n│ email                │\n├──────────────────────┤\n│ named0@example.com   │\n└──────────────────────┘'});
      const asJson = await change({action: 'remove', addresses: JSON.stringify([{results: [{email: 'named1@example.com'}, {email: 'named2@example.com'}], success: true}], null, 2)});
      const quoted = await change({action: 'remove', addresses: "'named3@example.com', \"named4@example.com\"; (named5@example.com) mailto:named6@example.com"});
      const irish = await change({action: 'add', lang: 'en', addresses: "O'Neill <shane.o'neill@example.ie>"});
      ok(named.status === 200 && named.out.changed.length === 300 && JSON.stringify(table.out.changed) === '["named0@example.com"]' &&
         JSON.stringify(asJson.out.changed) === '["named1@example.com","named2@example.com"]' &&
         JSON.stringify(quoted.out.changed) === '["named3@example.com","named4@example.com","named5@example.com","named6@example.com"]' &&
         JSON.stringify(irish.out.changed) === '["shane.o\'neill@example.ie"]',
         'pasted as a mail app, a spreadsheet or wrangler writes them (300 lines of Name <address>, a table with its borders, JSON, quotes and ' +
         'brackets, mailto:), each address is found, and the other words don’t count towards the 500');
      // When the box's one statement fails, nothing has changed, and the log has the failure's kind only
      const before = JSON.stringify(rows(w.db, 'SELECT email, left_at FROM newsletter ORDER BY id'));
      const failed = [];
      for (const [b, pattern] of [[{action: 'remove', addresses: 'guest20@example.com typed-in-the-box@example.com'}, /UPDATE newsletter SET left_at/],
        [{action: 'add', lang: 'vi', addresses: 'typed-in-the-box@example.com'}, /INSERT INTO newsletter \(/]]) {
        const mend = failingAt(w.db, pattern, 'D1_ERROR: near "typed-in-the-box@example.com": SQLITE_ERROR');
        logged.length = 0;
        r = await change(b);
        mend();
        failed.push(r.status + ' ' + r.text + ' ' + logged.join(' | '));
      }
      const mendList = failingAt(w.db, /FROM newsletter WHERE left_at IS NULL/, 'D1_ERROR: guest20@example.com: SQLITE_ERROR');
      logged.length = 0;
      const noList = await get('/api/newsletter-list/list');
      mendList();
      ok(failed.every(x => x === '500 {"error":"server"} error at /api/newsletter-list: Error D1_ERROR SQLITE_ERROR') &&
         JSON.stringify(rows(w.db, 'SELECT email, left_at FROM newsletter ORDER BY id')) === before && noList.status === 500 &&
         logged.join('\n') === 'error at /api/newsletter-list: Error D1_ERROR SQLITE_ERROR',
         'when the box’s statement fails, or the list’s: 500, nothing has changed, and the log has the failure’s kind, not the addresses');
    }

    print('The list, in its order');
    {
      // Names that don't sort the way they signed up, and someone who left in the middle
      const w = await fresh();
      const e = env(w, PASSWORDS);
      at(Date.UTC(2026, 11, 23, 2, 59));       // (before signing in: a cookie from a later day than the clock's would look made to last too long)
      const mine = {Cookie: await signIn(w, SECTIONS[2], PASSWORDS.NEWSLETTER_PASSWORD, e)};
      for (const [i, name] of ['zed', 'amy', 'mia', 'bob'].entries()) {
        at(Date.UTC(2026, 11, 23, 3, i));
        await signUp(w, name + '@example.com');
      }
      await ask(w, '/api/newsletter-list/change', {env: e, headers: mine, body: {action: 'remove', addresses: 'bob@example.com'}});
      const latest = (await ask(w, '/api/newsletter-list/list', {method: 'GET', env: e, headers: mine})).out.latest.map(x => x.email.split('@')[0]).join(' ');
      const file = (await ask(w, '/api/newsletter-list/list.csv', {method: 'GET', env: e, headers: mine})).text.split('\r\n').slice(1, -1).map(x => x.split('@')[0]).join(' ');
      ok(latest === 'mia amy zed' && file === 'zed amy mia',
         'the latest are the newest first and the CSV the oldest first, by when they signed up and not by name, and neither has someone who left (' +
         latest + ' · ' + file + ')');
    }

    print('Its own database');
    {
      const w = await fresh();
      at('2026-12-23T03:00:00Z');
      await signUp(w, 'people@example.com');
      const names = db => rows(db, "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name").map(x => x.name);
      const people = names(w.db), dough = names(w.dough);
      ok(people.join() === 'applications,applications_login_failures,apply_sends,newsletter,newsletter_login_failures,newsletter_sends' && !dough.length,
         'the list and the applications, their limits and their sign-in limits are in PEOPLE_DB, and nothing of them in the kitchen’s database, so ' +
         'restoring the dough log can’t put back someone who asked to be taken off (' + people.join(', ') + ')');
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
      put('gone-365-and-most-of-a-day@example.com', '2024-01-01T00:00:00.000Z', '2025-12-21T20:00:01.000Z');   // a second short of 366 days
      put('old-friend@example.com', '2023-01-01T00:00:00.000Z', null);                          // on the list for years
      const now = Math.floor(new Date('2026-12-22T20:00:00Z').getTime() / 1000);
      for (const [table, age] of [['newsletter_sends', 86401], ['newsletter_sends', 3600], ['newsletter_login_failures', 86401], ['newsletter_login_failures', 60]]) {
        w.db.sqlite.prepare('INSERT INTO ' + table + ' (ip, at) VALUES (?, ?)').run(A, now - age);
      }
      at('2026-12-22T20:00:00Z');            // 03:00 on the 23rd in Hanoi
      logged.length = 0;
      // A night's run: '' when it ended well, or the error it ended in
      const night = (worker, e) => worker.scheduled({cron: '0 20 * * *', scheduledTime: Date.now()}, e).then(() => '', err => err.message);
      const ended = await night(w.worker, env(w));
      const still = rows(w.db, 'SELECT email FROM newsletter ORDER BY id').map(x => x.email);
      const sends = rows(w.db, 'SELECT at FROM newsletter_sends').length, tries = rows(w.db, 'SELECT at FROM newsletter_login_failures').length;
      ok(ended === '' && still.join() === 'tidy@example.com,gone-365@example.com,gone-365-and-most-of-a-day@example.com,old-friend@example.com',
         'the row of someone who left over a year ago (366 days, so a leap year is covered) is deleted; one who left 365 days ago, or a second short ' +
         'of 366, stays, and so does everyone on the list, however long (' + still.length + ' rows left of 5)');
      ok(sends === 0 && tries === 0, 'and everything the limits kept goes, an hour old or a day: no connection’s address is kept past the night');
      ok(logged.join('\n') === 'nightly: 0 applications deleted, 0 with a CV; 0 CVs with no application deleted\nnightly: 1 email-list rows deleted, a year after leaving',
         'the log gets how many went, never who (' + logged.join(' | ') + ')');
      logged.length = 0;
      const none = await night(w.worker, {ASSETS});
      const broken = {prepare: () => { throw new Error('D1_ERROR: long-gone@example.com'); }, batch: async () => { throw new Error('D1_ERROR: long-gone@example.com'); }};
      const failed = await night(await load('index.js', {fresh: true}), {ASSETS, PEOPLE_DB: broken});
      ok(none === 'nightly: no database (PEOPLE_DB)' && failed === 'nightly: Error D1_ERROR' &&
         logged.join('\n') === 'nightly: no database (PEOPLE_DB)\nnightly: Error D1_ERROR',
         'with no database the night is a failed one and says which binding is missing (only sol.pizza itself is ever sent a night’s run, so that is the ' +
         'binding gone); with one that fails, the log has the error’s kind and no more; either way the run ends in that error, so Cloudflare records the ' +
         'night as failed (' + logged.join(' | ') + ')');
      // And says so where the team looks: one line in the applications' Chat space, in the
      // night's own words. A good night says nothing; without the secret there is nowhere to say it
      const HOOK2 = 'https://chat.googleapis.com/v1/spaces/AAAA-check-night/messages?key=check-key&token=check-token';
      calls = [];
      await night(await load('index.js', {fresh: true}), {ASSETS, PEOPLE_DB: broken, APPLICATIONS_WEBHOOK_URL: HOOK2});
      const said2 = calls.map(c => c.url === HOOK2 && JSON.parse(c.init.body).text);
      calls = [];
      const quiet = await night(w.worker, env(w, {APPLICATIONS_WEBHOOK_URL: HOOK2}));
      const quietCalls = calls.length;
      chat = () => new Response('{"error":{"status":"NOT_FOUND"}}', {status: 404});
      logged.length = 0;
      const deaf = await night(await load('index.js', {fresh: true}), {ASSETS, PEOPLE_DB: broken, APPLICATIONS_WEBHOOK_URL: HOOK2});
      chat = taken;
      calls = [];
      ok(said2.length === 1 && said2[0] === '⚠️ Last night’s deleting on sol.pizza didn’t finish (Error D1_ERROR). What was due is still kept. ' +
           'Cloudflare → Workers → sol-pizza → Settings → Trigger Events has the run.' && !/example\.com|long-gone/.test(said2[0]) &&
         quiet === '' && quietCalls === 0 && deaf === 'nightly: Error D1_ERROR' &&
         logged.join('\n') === 'nightly: Error D1_ERROR\nnightly: Google Chat answered 404: NOT_FOUND',
         'a night that couldn’t do everything also says so in the applications’ Chat space, once, in its own words and nothing a person typed; a good ' +
         'night says nothing there; and if Chat says no, the night still ends in its own error (' + (said2[0] || 'no line') + ')');
      // One of the tidy's own statements fails: the other half of the night still runs, and the night is still a failed one
      put('long-gone-too@example.com', '2024-01-01T00:00:00.000Z', '2025-12-01T00:00:00.000Z');
      const mend = failingAt(w.db, /DELETE FROM newsletter_sends/, 'D1_ERROR: long-gone-too@example.com: SQLITE_ERROR');
      logged.length = 0;
      const half = await night(w.worker, env(w));
      mend();
      ok(half === 'nightly: the email list: Error D1_ERROR SQLITE_ERROR' && rows(w.db, 'SELECT 1 FROM newsletter WHERE email = ?', 'long-gone-too@example.com').length === 1 &&
         logged.join('\n') === 'nightly: 0 applications deleted, 0 with a CV; 0 CVs with no application deleted\nnightly: the email list: Error D1_ERROR SQLITE_ERROR',
         'when the email list’s own tidy fails, nothing of it is half done, the applications’ half has still run, and the night ends in the error (' + half + ')');
      ok((await night(w.worker, env(w))) === '' && !rows(w.db, 'SELECT 1 FROM newsletter WHERE email = ?', 'long-gone-too@example.com').length,
         'and the next night takes what that one left');
    }

    print('Applying: the request');
    {
      const w = await hiring();
      at('2027-02-01T03:00:00Z');
      let r = await ask(w, '/api/apply', {method: 'GET'});
      ok(r.status === 405 && r.res.headers.get('Allow') === 'POST', 'only a POST is taken (a GET is answered 405, Allow: POST)');
      const turned = [];
      for (const [what, headers] of ELSEWHERE) {
        r = await apply(w, {}, {headers});
        if (r.status !== 403) turned.push(what + ': ' + r.status);
      }
      r = await apply(w, {}, {headers: {'Sec-Fetch-Site': 'same-origin'}});
      ok(!turned.length && r.status === 200 && count(w) === 1,
         'from this site’s own pages only: no Origin, another site’s, or a browser saying it isn’t the same origin, are each answered 403 ' +
         'and nothing is saved' + (turned.length ? ' (' + turned.join(', ') + ')' : ''));
      const types = [];
      for (const type of [null, 'text/plain', 'application/x-www-form-urlencoded', 'multipart/form-data', 'application/jsonp', 'text/json']) {
        r = await apply(w, {}, {headers: {'Content-Type': type}});
        if (r.status !== 415) types.push(type + ': ' + r.status);
      }
      const notJson = await ask(w, '/api/apply', {raw: 'name=Lan&phone=0912345678'});
      const shapes = [];
      for (const raw of ['null', '[]', '"Nguyen Thi Lan"', '12']) {
        r = await ask(w, '/api/apply', {raw});
        if (r.status !== 400 || r.out.error !== 'invalid' || r.out.field !== 'body') shapes.push(raw + ': ' + r.status);
      }
      ok(!types.length && notJson.status === 400 && notJson.out.error === 'json' && !shapes.length && count(w) === 1,
         'JSON only: any other content type is answered 415, a body that isn’t JSON 400, and JSON that isn’t a form 400' +
         (types.concat(shapes).length ? ' (' + types.concat(shapes).join(', ') + ')' : ''));
      const long = await ask(w, '/api/apply', {raw: JSON.stringify(application({jobs: 'a'.repeat(33000)}))});
      const said = await apply(w, {}, {headers: {'Content-Length': '9000000'}});
      const brim = await apply(w, {name: 'ế'.repeat(80), phone: '0'.repeat(40), email: 'x'.repeat(64) + '@' + 'y'.repeat(63) + '.' + 'y'.repeat(63) + '.' + 'y'.repeat(57) + '.com',
        start: 'ế'.repeat(120), answer: 'ế'.repeat(2000), jobs: 'ế'.repeat(3000)});
      ok(long.status === 413 && said.status === 413 && brim.status === 200,
         'not too long: a body over 32,768 bytes is answered 413 and not read to its end, and a form filled to the brim in Vietnamese fits (' +
         [long.status, said.status, brim.status].join(', ') + ')');
      const trapped = [];
      for (const topic of ['x', ' ', 'https://example.com', 0, null, ['a']]) {
        r = await apply(w, {topic});
        if (r.status !== 400 || r.out.error !== 'refused' || r.out.field !== undefined) trapped.push(JSON.stringify(topic));
      }
      const untouched = await apply(w, {topic: undefined});
      ok(!trapped.length && untouched.status === 200 && count(w) === 3,
         'the trap: anything in the box no person sees refuses the application, and nothing is saved; left empty or left out, it goes' +
         (trapped.length ? ' (' + trapped.join(' ') + ')' : ''));
      // The form is on the careers pages, which stay open while the site password is on
      const locked = await apply(w, {}, {env: env(w, {SITE_PASSWORD: PASSWORDS.SITE_PASSWORD})});
      ok(locked.status === 200 && locked.out.ok === true && count(w) === 4, 'while SITE_PASSWORD is set the form still saves, with no sign-in (' + locked.status + ')');
    }

    print('Applying: every box, checked again');
    {
      const w = await hiring();
      at('2027-02-01T03:00:00Z');
      const refused = [];
      const wrong = async (what, over, field) => {
        const before = count(w), r = await apply(w, over);
        if (!(r.status === 400 && r.out.error === 'invalid' && r.out.field === field && count(w) === before)) {
          refused.push(what + ': ' + r.status + ' ' + JSON.stringify(r.out));
        }
      };
      const fine = async (what, over) => {
        const before = count(w), r = await apply(w, over, {ip: anyone()});
        if (!(r.status === 200 && r.out.ok === true && count(w) === before + 1)) refused.push(what + ': ' + r.status + ' ' + JSON.stringify(r.out));
      };
      const said = () => (refused.length ? '\n         ' + refused.join('\n         ') : '');
      await fine('an application as the form sends it', {});
      await wrong('no name', {name: ''}, 'name');
      await wrong('a name of spaces', {name: '   '}, 'name');
      await wrong('a name of 81 characters', {name: 'a'.repeat(81)}, 'name');
      await wrong('a name that isn’t text', {name: ['Nguyen Thi Lan']}, 'name');
      await fine('a name of 80 characters', {name: 'a'.repeat(80)});
      await wrong('no phone', {phone: ''}, 'phone');
      await wrong('a phone number of 7 digits', {phone: '091 2345'}, 'phone');
      await wrong('words where the number goes', {phone: 'Zalo: Lan Nguyen'}, 'phone');
      await wrong('a phone of 41 characters', {phone: '0'.repeat(41)}, 'phone');
      await fine('a phone number of 8 digits', {phone: '0912 3456'});
      await fine('a number with its country code and a word', {phone: '+84 912 345 678 (Zalo)'});
      ok(!refused.length, 'the name and the phone: each needed, each within its length, the phone with 8 digits or more' + said());

      refused.length = 0;
      await fine('no email address', {email: ''});
      await fine('the email box left out', {email: undefined});
      // ('lan@xn--yah-mna.com' is lan@yahô.com as a browser's email box hands it to the page)
      for (const email of ['lan@', 'lan@example', 'nguyễn@example.com', 'lan@xn--yah-mna.com', '=cmd@example.com', 7, null, ['lan@example.com']]) {
        await wrong('the email address ' + JSON.stringify(email), {email}, 'email');
      }
      await fine('an email address with an apostrophe in the name', {email: "Shane.O'Neill@example.ie"});
      await wrong('no start', {start: ''}, 'start');
      await wrong('a start of 121 characters', {start: 'a'.repeat(121)}, 'start');
      await wrong('no answer', {answer: ''}, 'answer');
      await wrong('an answer of spaces and line breaks', {answer: ' \n \n'}, 'answer');
      await wrong('an answer of 2,001 characters', {answer: 'a'.repeat(2001)}, 'answer');
      await fine('an answer of 2,000 characters', {answer: 'a'.repeat(2000)});
      await wrong('no past jobs and no CV', {jobs: '', cv: false}, 'jobs');
      await wrong('no past jobs, and a CV promised in a word, not as true', {jobs: '', cv: 'yes'}, 'jobs');
      await fine('no past jobs, with a CV to come', {jobs: '', cv: true});
      await fine('past jobs and no CV', {jobs: 'Two years on a pizza station.', cv: false});
      await wrong('past jobs of 3,001 characters', {jobs: 'a'.repeat(3001)}, 'jobs');
      await wrong('past jobs that aren’t text', {jobs: {a: 1}}, 'jobs');
      ok(!refused.length, 'the email address may be left out, but must be one if it’s given; when they can start and the answer are needed; ' +
         'and either the jobs they’ve done or a CV' + said());

      refused.length = 0;
      for (const role of [undefined, '', 'head-chef', 'constructor', '__proto__', 7, ['pizza-chef']]) await wrong('the role ' + JSON.stringify(role), {role}, 'role');
      for (const lang of [undefined, 'fr', 'toString', 1]) await wrong('the language ' + JSON.stringify(lang), {lang}, 'lang');
      for (const id of [undefined, '', 'abc', '12345678-1234-1234-1234-1234567890', 7]) await wrong('the id ' + JSON.stringify(id), {id}, 'id');
      ok(!refused.length, 'the rest: a role this round has, a language the site has, and the page’s own id for the application' + said());

      // What is kept, word for word. Characters nobody sees are made from their numbers here:
      // an editor would write them into this file as they are, and nobody would see that either.
      const UNSEEN = String.fromCharCode(0x200b), TURNED = String.fromCharCode(0x202e), BELL = String.fromCharCode(7), BREAK = String.fromCharCode(0x2028);
      const id = randomUUID();
      // (and letters typed in two pieces, as some keyboards send them: e, then its hat, then its tilde)
      const E_PIECES = String.fromCharCode(0x65, 0x302, 0x303), O_PIECES = String.fromCharCode(0x6f, 0x300);
      const r = await apply(w, {id: id.toUpperCase(), lang: 'vi', name: '  Nguy' + E_PIECES + 'n' + UNSEEN + '  Thị\nLan ' + TURNED, phone: ' 0912\t345 678 ',
        email: ' Lan.Nguyen@Example.com ', start: 'Sau Tết' + BELL,
        answer: 'Khoảng 180' + TURNED + ' bánh.\r\nL' + O_PIECES + ' củi.' + BREAK.repeat(4) + 'Mặt l' + O_PIECES + ' 430 độ.' + UNSEEN + '  ',
        jobs: 'Bếp pizza,' + UNSEEN + ' 2 năm.\n\n\n\nPhụ bếp, 1 năm.' + TURNED, keep: true});
      const {id: rowId, ref, request_id: requestId, ...kept} = rows(w.db, 'SELECT * FROM applications WHERE request_id = ?', id)[0] || {};
      const want = {role: 'pizza-chef', lang: 'vi', name: 'Nguyễn Thị Lan', phone: '0912 345 678', email: 'lan.nguyen@example.com', start: 'Sau Tết',
        question: ROUND.roles[0].question_vi, answer: 'Khoảng 180 bánh.\nLò củi.\n\nMặt lò 430 độ.', jobs: 'Bếp pizza, 2 năm.\n\nPhụ bếp, 1 năm.', keep: 1,
        received_at: '2027-02-01T03:00:00.000Z', cv_until: null, cv_type: '', cv_bytes: 0, replied_at: null, delete_on: '2028-01-31'};
      const same = Object.keys(want).length === Object.keys(kept).length && Object.keys(want).every(k => kept[k] === want[k]);
      ok(r.status === 200 && r.text === '{"ok":true}' && /^[0-9a-f]{32}$/.test(ref || '') && rowId > 0 && requestId === id && same,
         'what is kept is what was typed and nothing more: single spaces, the answer’s own line breaks, the address in lower case, nothing unseen in ' +
         'any box, each letter in one form, the question as it was asked in their language, the tick as ticked, and the day it will be deleted, 364 days on' +
         (same ? '' : '\n         kept:   ' + JSON.stringify(kept) + '\n         wanted: ' + JSON.stringify(want)));
      const en = await apply(w, {lang: 'en', keep: 'yes'});
      const last = rows(w.db, 'SELECT question, keep FROM applications ORDER BY id DESC LIMIT 1')[0];
      ok(en.status === 200 && last.question === ROUND.roles[0].question && last.keep === 0,
         'from the English page the question is kept in English; and only a real tick keeps the details for 12 months (' + JSON.stringify(last.keep) + ')');
    }

    print('Applying: saved once');
    {
      const w = await hiring();
      at('2027-02-01T03:00:00Z');
      const sends = () => rows(w.db, 'SELECT COUNT(*) AS n FROM apply_sends')[0].n;
      const one = application({cv: true, jobs: ''});
      const first = await apply(w, {}, {body: one, ip: A});
      const again = await apply(w, {}, {body: one, ip: A});
      const names = rows(w.db, 'SELECT name FROM applications').map(x => x.name);
      ok(first.status === 200 && /^[0-9a-f]{32}$/.test(first.out.ref || '') && again.text === first.text && names.join() === one.name && sends() === 1,
         'a second tap, or a retry after the answer was lost on the way, saves nothing more and gets the first one’s answer, with the same address for ' +
         'the CV; and it doesn’t count towards the limit (' + names.length + ' row)');
      // Sent again with something put right. The form stays open after "that didn't go
      // through", and the first try may be the one that was saved, with only its answer lost.
      at('2027-02-01T03:05:00Z');
      const right = {...one, phone: '0912 345 679', answer: 'Khoảng 200 bánh.', lang: 'en', keep: true};
      const second = await apply(w, {}, {body: right, ip: B});
      const row = rows(w.db, 'SELECT * FROM applications')[0];
      ok(second.text === first.text && count(w) === 1 && row.phone === '0912 345 679' && row.answer === 'Khoảng 200 bánh.' && row.lang === 'en' &&
         row.question === ROUND.roles[0].question && row.keep === 1 && row.name === one.name && row.ref === first.out.ref &&
         row.received_at === '2027-02-01T03:00:00.000Z' && row.delete_on === '2028-01-31' && row.cv_until === Date.parse('2027-02-01T03:00:00Z') / 1000 + 900 && sends() === 2,
         'sent again with something changed (a wrong digit put right, the box ticked): still one row, and it has what the form says now, so “we have your ' +
         'application” is true of the last thing sent, not the first; the day it came, the day it goes and the time its CV has don’t move, and it counts ' +
         'towards the limit like any sending (' + row.phone + ')');
      // The jobs they typed taken out for a CV: the CV may now come, though the first try announced none
      const typed = application();
      const plain = await apply(w, {}, {body: typed, ip: anyone()});
      const swapped = await apply(w, {}, {body: {...typed, jobs: '', cv: true}, ip: anyone()});
      const then = rows(w.db, 'SELECT ref, jobs, cv_until FROM applications WHERE request_id = ?', typed.id)[0];
      const file = await ask(w, '/api/apply/' + swapped.out.ref + '/cv', {method: 'PUT', bytes: PDF});
      const after = await apply(w, {}, {body: {...typed, jobs: 'Typed again.', cv: false}, ip: anyone()});
      const kept = rows(w.db, 'SELECT jobs, cv_type, cv_until FROM applications WHERE request_id = ?', typed.id)[0];
      ok(plain.text === '{"ok":true}' && swapped.out.ref === then.ref && then.jobs === '' && then.cv_until === Date.now() / 1000 + 900 && file.status === 200 &&
         after.text === '{"ok":true}' && JSON.stringify(kept) === JSON.stringify({jobs: 'Typed again.', cv_type: 'pdf', cv_until: null}) && w.cvs.files.has(then.ref),
         'and when the jobs they typed give way to a CV, the CV is given its address and its 15 minutes from then, so the row is never left with neither; ' +
         'a CV that is in stays in, whatever is sent after it');
      // Over the limit, a change is not kept, and is not said to be
      const busy = application();
      const tenth = [];
      for (let i = 0; i < 10; i++) tenth.push((await apply(w, {}, {body: i ? application() : busy, ip: '203.0.113.99'})).status);
      const refused = await apply(w, {}, {body: {...busy, name: 'Changed Over The Limit'}, ip: '203.0.113.99'});
      const asItWas = await apply(w, {}, {body: busy, ip: '203.0.113.99'});
      ok(tenth.every(s => s === 200) && refused.status === 429 && asItWas.text === '{"ok":true}' &&
         rows(w.db, 'SELECT name FROM applications WHERE request_id = ?', busy.id)[0].name === busy.name,
         'a change sent from a connection that is over its limit is answered 429 and not kept, so one id can’t be used to write without end; sent again ' +
         'as it was, it is still told it is in');
      // Deleted by the team at the very moment a correction arrives (here: just before the
      // statement that would write it): there is no row left to correct, and it goes in afresh
      const gone = application();
      await apply(w, {}, {body: gone, ip: anyone()});
      const prepare = w.db.prepare;
      w.db.prepare = sql => {
        if (/UPDATE applications SET role/.test(sql)) w.db.sqlite.prepare('DELETE FROM applications WHERE request_id = ?').run(gone.id);
        return prepare(sql);
      };
      const afresh = await apply(w, {}, {body: {...gone, start: 'Next month'}, ip: anyone()});
      w.db.prepare = prepare;
      const back = rows(w.db, 'SELECT start FROM applications WHERE request_id = ?', gone.id);
      ok(afresh.status === 200 && afresh.out.ok === true && back.length === 1 && back[0].start === 'Next month',
         'and one the team deleted at that very moment is saved as a new application: “we have it” is never said of a row that is gone');
      const two = application(), had = count(w);
      const both = await Promise.all([apply(w, {}, {body: two}), apply(w, {}, {body: two})]);
      ok(both.every(x => x.status === 200 && x.text === '{"ok":true}') && count(w) === had + 1,
         'two taps at the same moment: one row, and both are told it is in (' + (count(w) - had) + ' row more)');
      const other = await apply(w, {});
      ok(other.status === 200 && count(w) === had + 2, 'another application, with an id of its own, is another row');
    }

    print('Applying: never “saved” when it wasn’t');
    {
      const w = await hiring();
      at('2027-02-01T03:00:00Z');
      logged.length = 0;
      let r = await apply(w, {}, {host: PREVIEW, env: {ASSETS}});
      ok(r.status === 200 && r.text === '{"ok":true,"dry_run":true}', 'a Preview has no database: it says so (a dry run), and the page says nothing was sent (' + r.text + ')');
      const bad = await apply(w, {phone: '123'}, {host: PREVIEW, env: {ASSETS}});
      const shut = await apply(w, {role: 'steward'}, {host: PREVIEW, env: {ASSETS}});
      const many = [];
      for (let i = 0; i < 25; i++) many.push((await apply(w, {}, {host: PREVIEW, env: {ASSETS}, ip: A})).out.dry_run === true);
      ok(bad.status === 400 && bad.out.field === 'phone' && shut.status === 409 && many.every(Boolean),
         'a Preview checks the form as sol.pizza would, so a wrong box or a closed role is still refused there; it keeps nothing, so it has no limit');
      r = await apply(w, {}, {env: {ASSETS}});
      ok(r.status === 503 && r.out.error === 'not set up' && r.out.ok === undefined && logged.join('\n') === 'apply: no database (PEOPLE_DB)',
         'sol.pizza without its database: 503 “not set up”, never “saved”, and the log says which binding is missing (' + logged.join(' | ') + ')');
      // A workers.dev address that has a database is no Preview: it is the Worker's own
      // address, or a deploy's own, with the real database and the secrets it had when it
      // was made. Nothing is answered there, whatever is asked: the forms, a sign-in, a page
      const kept = count(w), there = [];
      for (const host of ['https://sol-pizza.example.workers.dev', 'https://85dda0b0-sol-pizza.example.workers.dev']) {
        const sent = await apply(w, {}, {host});
        const list2 = await signUp(w, 'elsewhere@example.com', {host});
        const door = await w.worker.fetch(new Request(host + '/api/applications/login', {method: 'POST', redirect: 'manual',
          headers: {'Content-Type': 'application/x-www-form-urlencoded', Origin: host}, body: 'password=' + encodeURIComponent(PASSWORDS.APPLICATIONS_PASSWORD)}), env(w, PASSWORDS));
        const page2 = await w.worker.fetch(new Request(host + '/applications/', {redirect: 'manual'}), env(w, PASSWORDS));
        const home = await w.worker.fetch(new Request(host + '/', {redirect: 'manual'}), env(w, PASSWORDS));
        there.push([sent.status, list2.status, door.status, page2.status, home.status].join(' ') + (door.headers.get('Set-Cookie') ? ' with a cookie' : ''));
      }
      // (the list's table may not be made yet: nothing asked at such an address gets as far as the database)
      const listed2 = rows(w.db, "SELECT 1 FROM sqlite_master WHERE name = 'newsletter'").length
        ? rows(w.db, "SELECT 1 FROM newsletter WHERE email = 'elsewhere@example.com'").length : 0;
      ok(there.join(', ') === '404 404 404 404 404, 404 404 404 404 404' && count(w) === kept && listed2 === 0,
         'at the Worker’s own workers.dev address, and at a deploy’s own, which have the real database and that deploy’s passwords: “not found” to everything, ' +
         'a form, a sign-in with the right password, a page; nothing is saved and nobody signs in (' + there.join(', ') + ')');
      const oneEach = [];
      for (const [what, e1] of [['the kitchen’s database', {ASSETS, DOUGH_DB: w.dough, ...PASSWORDS}], ['the people’s', {ASSETS, PEOPLE_DB: w.db, ...PASSWORDS}], ['the bucket', {ASSETS, CVS: w.cvs, ...PASSWORDS}]]) {
        const res = await w.worker.fetch(new Request('https://sol-pizza.example.workers.dev/dough/', {redirect: 'manual'}), e1);
        if (res.status !== 404) oneEach.push(what + ' alone: ' + res.status);
      }
      // (a name with a dot after it is the same address, and reaches the same Worker)
      for (const host of ['https://sol-pizza.example.workers.dev.', 'https://85dda0b0-sol-pizza.example.workers.dev.']) {
        const res = await w.worker.fetch(new Request(host + '/dough/', {redirect: 'manual'}), env(w, PASSWORDS));
        if (res.status !== 404) oneEach.push(host + ': ' + res.status + ' ' + res.headers.get('Location'));
      }
      const dottedPreview = await signUp(w, 'dotted@example.com', {host: PREVIEW + '.', env: {ASSETS}});
      if (dottedPreview.text !== '{"ok":true,"dry_run":true}') oneEach.push('a Preview’s address with a dot: ' + dottedPreview.status + ' ' + dottedPreview.text);
      const previewDoor = await w.worker.fetch(new Request(PREVIEW + '/api/dough/login', {method: 'POST', redirect: 'manual',
        headers: {'Content-Type': 'application/x-www-form-urlencoded', Origin: PREVIEW}, body: 'password=' + PASSWORDS.DOUGH_PASSWORD}), {ASSETS, DOUGH_PASSWORD: PASSWORDS.DOUGH_PASSWORD});
      ok(!oneEach.length && previewDoor.status === 303 && !!previewDoor.headers.get('Set-Cookie'), 'and so with any one of the two databases or the bucket bound; a Preview, which has ' +
         'none of them, still signs in to its kitchen when it is given a password' + (oneEach.length ? ' (NOT SO: ' + oneEach.join('; ') + ')' : ' (' + previewDoor.status + ')'));
      logged.length = 0;
      const w2 = {worker: await load('index.js', {fresh: true, data: {[JOBS_FILE]: ROUND}})};
      r = await ask(w2, '/api/apply', {body: application({name: 'Broken Database'}), env: {ASSETS, PEOPLE_DB: failing('Broken Database')}});
      ok(r.status === 500 && r.text === '{"error":"server"}' && logged.join('\n') === 'error at /api/apply: Error D1_ERROR',
         'a database that fails: 500, never “saved”, and the log has the error’s kind, not its sentence (' + logged.join(' | ') + ')');
      // And one that has its tables and fails as D1 does, when a statement runs: each of the form's own, in turn
      const w3 = await hiring();
      await apply(w3);
      const undone = [];
      for (const [what, pattern] of [['looking for the same application', /FROM applications WHERE request_id/], ['noting it for the limit', /INSERT INTO apply_sends/],
        ['keeping the application', /INSERT INTO applications \(/]]) {
        const mend = failingAt(w3.db, pattern, 'D1_ERROR: near "Typed In A Statement": SQLITE_ERROR');
        logged.length = 0;
        r = await apply(w3, {name: 'Typed In A Statement'}, {ip: B});
        mend();
        if (!(r.status === 500 && r.text === '{"error":"server"}' && logged.join('\n') === 'error at /api/apply: Error D1_ERROR SQLITE_ERROR' && count(w3) === 1)) {
          undone.push(what + ': ' + r.status + ' ' + r.text + ' ' + logged.join(' | '));
        }
      }
      ok(!undone.length, 'and when one statement fails, whichever of the form’s it is: 500, nothing kept, and the same kind of line in the log' +
         (undone.length ? ' (' + undone.join('; ') + ')' : ''));
    }

    print('Applying: the limit per connection');
    {
      const w = await hiring();
      const run = async (n, ip) => { const got = {}; for (let i = 0; i < n; i++) { const s = (await apply(w, {}, {ip})).status; got[s] = (got[s] || 0) + 1; } return got; };
      at('2027-02-01T03:00:00Z');
      const first = await run(11, A);
      const other = await run(1, B);
      const over = await apply(w, {name: 'One Too Many'}, {ip: A});
      ok(first[200] === 10 && first[429] === 1 && other[200] === 1 && over.status === 429 && over.out.error === 'limit' && count(w) === 11,
         '10 applications from one connection in an hour go, the 11th is answered 429 and not saved, and another connection isn’t held up (' + JSON.stringify(first) + ')');
      const junk = [];
      for (const b of [{phone: '123'}, {topic: 'x'}, {role: 'steward'}]) junk.push((await apply(w, b, {ip: B})).status);
      const after = await run(9, B);
      ok(junk.join(' ') === '400 400 409' && after[200] === 9, 'what is refused for another reason doesn’t count towards it');
      at('2027-02-01T04:00:01Z');
      const second = await run(11, A);
      at('2027-02-01T05:00:02Z');
      const third = await run(1, A);
      ok(second[200] === 10 && second[429] === 1 && third[429] === 1, 'an hour on, the first connection can apply again, up to 20 in the day: the 21st is refused, however spread out');
      at('2027-02-02T03:30:00Z');            // a day after the first ten, not yet after the rest
      const next = await run(1, A);
      const kept = rows(w.db, 'SELECT * FROM apply_sends');
      ok(next[200] === 1 && kept.length === 31,
         'a day after the first ones it goes again: the limit counts the last day only (what it kept is deleted in the night, below)');
      ok(kept.every(row => Object.keys(row).join() === 'ip,at') && !/Lan|0912|Tết/.test(JSON.stringify(kept)),
         'what the limit keeps is the connection’s address and the time, and nothing of the application: ' + JSON.stringify(kept[kept.length - 1]));
      // Sent together, not one after another
      const burst = await hiring();
      const together = await Promise.all(Array.from({length: 60}, () => apply(burst, {}, {ip: A})));
      const went = together.filter(x => x.status === 200).length, held = together.filter(x => x.status === 429).length;
      ok(went === 10 && held === 50 && count(burst) === 10,
         '60 applications sent at the same moment from one connection: 10 are saved and 50 answered 429, as if they had come one by one (' + went + ' saved)');
    }

    print('Applying: the closing time');
    {
      const w = await hiring();
      const LINE = Date.parse('2027-02-28T23:59:00+07:00'), ALL = Date.parse(ROUND.round.closes), MINUTE = 60e3;
      const tried = [];
      for (const [when, role] of [[LINE - MINUTE, 'line-cook'], [LINE + 59 * MINUTE, 'line-cook'], [LINE + 61 * MINUTE, 'line-cook'], [LINE + 61 * MINUTE, 'pizza-chef'],
        [ALL + 59 * MINUTE, 'pizza-chef'], [ALL + 61 * MINUTE, 'pizza-chef'], [ALL + 400 * 86400e3, 'sous-chef']]) {
        at(when);
        const r = await apply(w, {role});
        tried.push(r.status === 409 ? r.status + ' ' + r.out.error : String(r.status));
      }
      ok(tried.join(', ') === '200, 200, 409 closed, 200, 200, 409 closed, 200' && count(w) === 5,
         'a role takes applications until it closes and for an hour after, for someone who opened the form in time: its own time if it has one, the ' +
         'round’s if not, and any time at all while it is open until filled (' + tried.join(', ') + ')');
      // Saved in the last minute of that hour, its answer lost on the way, and sent again when the hour is over
      const lastOne = application({role: 'line-cook', cv: true, jobs: ''});
      at(LINE + 59 * MINUTE);
      const inTime = await apply(w, {}, {body: lastOne, ip: anyone()});
      at(LINE + 62 * MINUTE);
      const sentAgain = await apply(w, {}, {body: lastOne, ip: anyone()});
      const putRight = await apply(w, {}, {body: {...lastOne, phone: '0912 345 670'}, ip: anyone()});
      const tooLate = await apply(w, {role: 'line-cook'}, {ip: anyone()});
      const elsewhere = await apply(w, {}, {body: {...lastOne, role: 'steward'}, ip: anyone()});
      const theirs = rows(w.db, 'SELECT role, phone FROM applications WHERE request_id = ?', lastOne.id)[0];
      ok(inTime.status === 200 && sentAgain.text === inTime.text && putRight.text === inTime.text && tooLate.status === 409 && elsewhere.status === 409 &&
         JSON.stringify(theirs) === '{"role":"line-cook","phone":"0912 345 670"}' && count(w) === 6,
         'an application that came in time is still answered “we have it” when it is sent again after the hour, and a digit put right in it is kept: ' +
         'closing refuses new applications, not one that is in. A new one, or that one moved to a role that isn’t open, is answered as closed');
      at('2027-02-01T03:00:00Z');
      const out = await apply(w, {role: 'steward'});
      const none = await apply(w, {role: 'head-chef'});
      ok(out.status === 409 && out.out.error === 'closed' && none.status === 400 && none.out.field === 'role' && count(w) === 6,
         'a role sitting the round out is answered as closed, and a role the round doesn’t have is no application at all');
      // And the round as it stands, by today's clock: build/jobs-data.json itself
      Date.now = realNow;
      const live = await fresh(), NOW = require('../' + JOBS_FILE);
      const closes = role => (!('closes' in role) ? Date.parse(NOW.round.closes) : role.closes === null ? null : Date.parse(role.closes));
      const open = role => role.listed !== false && (closes(role) === null || Date.now() <= closes(role) + 3600e3);
      const off = [];
      for (const role of NOW.roles) {
        const r = await apply(live, {role: role.slug}, {ip: anyone()});       // (a round of over ten roles would otherwise meet the limit)
        if (r.status !== (open(role) ? 200 : 409)) off.push(role.slug + ' is ' + (open(role) ? 'open' : 'not open') + ' and answered ' + r.status);
      }
      ok(!off.length, 'the round as it stands in build/jobs-data.json, by today’s clock: ' + (NOW.roles.filter(open).map(x => x.slug).join(', ') || 'no role') +
         ' take' + (NOW.roles.filter(open).length === 1 ? 's' : '') + ' an application, and the other ' + NOW.roles.filter(x => !open(x)).length + ' answer that they have closed' +
         (off.length ? ' (' + off.join('; ') + ')' : ''));
    }

    print('The CV');
    {
      const w = await hiring();
      at('2027-02-01T03:00:00Z');
      // An application that says a CV is coming, and the address it is given for it
      const coming = async () => (await apply(w, {cv: true, jobs: ''}, {ip: anyone()})).out.ref;
      const put = (ref, bytes, o = {}) => ask(w, '/api/apply/' + ref + '/cv', {method: 'PUT', bytes, ...o});
      const row = ref => rows(w.db, 'SELECT cv_type, cv_bytes, cv_until FROM applications WHERE ref = ?', ref)[0];
      const stored = (ref, bytes) => { const f = w.cvs.files.get(ref); return !!f && Buffer.compare(Buffer.from(f.bytes), Buffer.from(bytes)) === 0 && f.type; };
      let ref = await coming();
      const awaited = row(ref);
      let r = await put(ref, PDF, {headers: {'Content-Type': 'text/html'}});
      ok(/^[0-9a-f]{32}$/.test(ref || '') && awaited.cv_until === Date.now() / 1000 + 900 && r.status === 200 && r.text === '{"ok":true}' &&
         stored(ref, PDF) === 'application/pdf' && JSON.stringify(row(ref)) === JSON.stringify({cv_type: 'pdf', cv_bytes: PDF.length, cv_until: null}),
         'the CV goes by itself, to an address only its application was given, straight into the bucket, under our own word for what it is ' +
         '(application/pdf, whatever the sender called it)');
      r = await put(ref, JPG);
      ok(r.status === 409 && r.out.error === 'taken' && stored(ref, PDF) === 'application/pdf', 'once: a second file for the same application is refused, and the first stays');
      const kinds = [];
      for (const [bytes, type, kind] of [[JPG, 'image/jpeg', 'jpg'], [PNG, 'image/png', 'png']]) {
        ref = await coming();
        r = await put(ref, bytes);
        kinds.push(r.status === 200 && stored(ref, bytes) === type && row(ref).cv_type === kind);
      }
      ok(kinds.every(Boolean), 'a photo goes the same way: a JPG as image/jpeg, a PNG as image/png');
      const refused = [];
      ref = await coming();
      for (const [what, bytes] of [['a page of HTML', file('<!DOCTYPE html><script>alert(1)</script>', 500)], ['plain text', file('Curriculum vitae', 500)],
        ['a zip, which a Word file is', file([0x50, 0x4b, 3, 4], 500)], ['a GIF', file('GIF89a', 500)], ['a PDF’s first bytes after a space', file(' %PDF-1.7', 500)],
        ['a PDF’s first bytes and nothing after them', file('%PDF-', 5)], ['an iPhone’s HEIC photo', file([0, 0, 0, 0x18, 0x66, 0x74, 0x79, 0x70, 0x68, 0x65, 0x69, 0x63], 500)],
        ['nothing at all', new Uint8Array(0)]]) {
        r = await put(ref, bytes);
        if (!(r.status === 415 && r.out.error === 'type' && !w.cvs.files.has(ref) && row(ref).cv_type === '')) refused.push(what + ': ' + r.status);
      }
      r = await put(ref, PNG);
      ok(!refused.length && r.status === 200 && w.cvs.files.size === 4,
         'by its first bytes a PDF, a JPG or a PNG, or it is never stored: HTML, text, a zip, a GIF, an HEIC photo, nothing; and the right file can still ' +
         'follow a wrong one' + (refused.length ? ' (' + refused.join(', ') + ')' : ''));

      ref = await coming();
      const over = file('%PDF-1.7\n', 5 * 1024 * 1024 + 1);
      const tooBig = await put(ref, over);
      const lied = await put(ref, over, {headers: {'Content-Length': '1000'}});
      const boasted = await put(ref, PDF, {headers: {'Content-Length': '99999999'}});
      const nothing = !w.cvs.files.has(ref);
      const most = await put(ref, file('%PDF-1.7\n', 5 * 1024 * 1024));
      ok(tooBig.status === 413 && lied.status === 413 && boasted.status === 413 && nothing && most.status === 200 && row(ref).cv_bytes === 5242880,
         '5 MB at the most: a byte more is answered 413 and never stored, whatever the request says of its own length; 5 MB to the byte goes (' +
         [tooBig.status, lied.status, boasted.status, most.status].join(', ') + ')');

      ref = await coming();                                  // sent at 03:00:00
      at('2027-02-01T03:15:00Z');
      const inTime = await put(ref, PDF);
      at('2027-02-01T03:00:00Z');
      ref = await coming();
      at('2027-02-01T03:15:01Z');
      const late = await put(ref, PDF);
      at('2027-02-01T03:00:00Z');
      const without = await apply(w, {cv: false});
      const unasked = await put(rows(w.db, 'SELECT ref FROM applications ORDER BY id DESC LIMIT 1')[0].ref, PDF);
      ok(inTime.status === 200 && late.status === 410 && late.out.error === 'late' && !w.cvs.files.has(ref) && without.text === '{"ok":true}' && unasked.status === 410,
         'within 15 minutes of its application: at 15 minutes it goes, a second later it is answered 410; and an application that announced no CV is ' +
         'given no address for one, and takes none');

      const unknown = await put('0'.repeat(32), PDF);
      const shapes = [];
      for (const bad of ['abc', '0'.repeat(31), '0'.repeat(33), 'A'.repeat(32), '..%2f..%2fapplications']) shapes.push((await put(bad, PDF)).status);
      ref = await coming();
      const posted = await ask(w, '/api/apply/' + ref + '/cv', {method: 'POST', bytes: PDF});
      const got = await ask(w, '/api/apply/' + ref + '/cv', {method: 'GET'});
      const cross = [];
      for (const [what, headers] of ELSEWHERE) {
        r = await put(ref, PDF, {headers});
        if (r.status !== 403) cross.push(what + ': ' + r.status);
      }
      ok(unknown.status === 404 && shapes.join() === '404,404,404,404,404' && posted.status === 405 && posted.res.headers.get('Allow') === 'PUT' && got.status === 405 &&
         !cross.length && !w.cvs.files.has(ref),
         'only a PUT, from this site’s own pages, to the address of an application that is there: anything else is answered 404, 405 or 403, and nothing is stored' +
         (cross.length ? ' (' + cross.join(', ') + ')' : ''));

      const noBucket = env(w, {CVS: undefined});
      const bare = await apply(w, {cv: true, jobs: ''}, {env: noBucket});
      const bareRow = rows(w.db, 'SELECT ref, cv_until FROM applications ORDER BY id DESC LIMIT 1')[0];
      const nowhere = await put(bareRow.ref, PDF, {env: noBucket});
      ok(bare.status === 200 && bare.text === '{"ok":true}' && bareRow.cv_until === null && nowhere.status === 503,
         'with no bucket the application is saved all the same, its answer gives no address for a CV (the page then asks for it by email), and a CV sent anyway is answered 503');
      ref = await coming();
      logged.length = 0;
      w.cvs.broken = true;
      const down = await put(ref, PDF);
      const back = row(ref);
      w.cvs.broken = false;
      const up = await put(ref, PDF);
      ok(down.status === 502 && down.out.error === 'bucket' && back.cv_type === '' && back.cv_until !== null && logged.join('\n') === 'apply: the bucket did not take a CV: Error' &&
         up.status === 200 && row(ref).cv_type === 'pdf',
         'when the bucket doesn’t take it: 502, the application stays as it was, still waiting for its CV, and the log has the error’s kind and no more (' + logged.join(' | ') + ')');
      const preview = await put('0'.repeat(32), PDF, {host: PREVIEW, env: {ASSETS}});
      ok(preview.status === 503, 'on a Preview, which has neither a database nor a bucket: 503 (' + preview.status + ')');
      // A phone that goes away once its last byte is sent: Cloudflare may stop a run whose
      // client has gone, unless the work was handed to waitUntil. Here the bucket takes its
      // time, and the check looks at what was handed over before any answer exists.
      ref = await coming();
      const realPut = w.cvs.put;
      let letGo;
      w.cvs.put = (...a) => new Promise(resolve => { letGo = () => resolve(realPut.apply(w.cvs, a)); });
      const handed = [];
      const answer = w.worker.fetch(new Request(SITE + '/api/apply/' + ref + '/cv', {method: 'PUT', headers: {Origin: SITE, 'CF-Connecting-IP': A}, body: PDF}),
        env(w), {waitUntil: p => { handed.push(p); }});
      for (let i = 0; i < 50 && !letGo; i++) await new Promise(resolve => setImmediate(resolve));
      const marked = row(ref).cv_type, waiting = handed.length;
      letGo();
      await Promise.all(handed);                     // (the answer itself is not awaited before this: the connection has gone)
      w.cvs.put = realPut;
      const arrived = (await answer).status;
      ok(marked === 'pdf' && waiting === 1 && stored(ref, PDF) === 'application/pdf' && row(ref).cv_type === 'pdf' && arrived === 200,
         'the row’s mark and the file are one piece of work, handed to the Worker to finish whatever becomes of the connection: no row is left saying it ' +
         'has a CV that the bucket hasn’t');
      // The database fails as the CV is being marked as taken: nothing is stored, and the CV can still be sent
      ref = await coming();
      const mend = failingAt(w.db, /UPDATE applications SET cv_type = \?/, 'D1_ERROR: ' + ref + ': SQLITE_ERROR');
      logged.length = 0;
      const unmarked = await put(ref, PDF);
      mend();
      const retried = await put(ref, PDF);
      ok(unmarked.status === 500 && unmarked.text === '{"error":"server"}' && logged.join('\n') === 'error at /api/apply: Error D1_ERROR SQLITE_ERROR' &&
         retried.status === 200 && stored(ref, PDF) === 'application/pdf',
         'when the database fails as the CV arrives: 500, nothing is stored, the log has the failure’s kind and not the CV’s address, and sending it again works');
    }

    print('The applications’ page, behind its own password');
    {
      const w = await hiring();
      const e = env(w, PASSWORDS);
      const HIRING = SECTIONS.find(s => s.cookie === 'sol_hiring');
      at('2027-02-01T03:00:00Z');
      const out = [];
      for (const [method, p] of [['GET', 'list'], ['GET', '1/cv'], ['POST', '1/replied'], ['DELETE', '1'], ['POST', 'filled']]) {
        const r = await ask(w, '/api/applications/' + p, {method, env: e, body: {replied: true, role: 'pizza-chef'}});
        if (r.status !== 401 || r.out.error !== 'signed out') out.push(method + ' ' + p + ': ' + r.status);
      }
      const page = await w.worker.fetch(new Request(SITE + '/applications/', {redirect: 'manual'}), e);
      const bare = await w.worker.fetch(new Request(SITE + '/applications', {redirect: 'manual'}), e);
      ok(!out.length && page.status === 303 && page.headers.get('Location') === '/applications/login/' && bare.status === 303 && /no-store/.test(page.headers.get('Cache-Control')),
         'signed out: the list, a CV, Replied, Delete and “This role is filled” each answer 401, and the page itself leads to its sign-in page' +
         (out.length ? ' (' + out.join(', ') + ')' : ''));

      const mine = {Cookie: await signIn(w, HIRING, PASSWORDS.APPLICATIONS_PASSWORD, e)};
      const get = (p, o = {}) => ask(w, '/api/applications/' + p, {method: 'GET', env: e, headers: mine, ...o});
      const act = (p, method, body, o = {}) => ask(w, '/api/applications/' + p, {method, env: e, body, ...o, headers: {...mine, ...(o.headers || {})}});
      // One from an earlier round, for a role this round's data no longer has; then seven, a minute apart
      w.db.sqlite.prepare(`INSERT INTO applications (ref, request_id, role, lang, name, phone, start, question, answer, received_at, delete_on)
        VALUES (?, ?, 'host', 'en', 'Applicant 0', '0900 000 000', 'Now', 'A question', 'An answer', '2026-11-01T03:00:00.000Z', '2027-10-31')`).run('f'.repeat(32), randomUUID());
      for (const [i, role] of ['pizza-chef', 'sous-chef', 'pizza-chef', 'line-cook', 'pizza-chef', 'sous-chef', 'pizza-chef'].entries()) {
        at(Date.UTC(2027, 1, 1, 3, i));
        const r = await apply(w, {role, name: 'Applicant ' + (i + 1), lang: i % 2 ? 'en' : 'vi', keep: i === 2, cv: i === 0, jobs: i === 0 ? '' : 'The jobs of applicant ' + (i + 1)});
        if (i === 0) await ask(w, '/api/apply/' + r.out.ref + '/cv', {method: 'PUT', bytes: PDF});
      }
      let r = await get('list');
      const all = r.out;
      ok(r.status === 200 && all.applications.map(a => a.name).join() === [7, 6, 5, 4, 3, 2, 1, 0].map(n => 'Applicant ' + n).join() && all.total === 8 && all.waiting === 8 &&
         all.more === false && JSON.stringify(all.roles) === JSON.stringify([
           {slug: 'pizza-chef', title: 'Pizza Chef', open: true, count: 4, waiting: 4}, {slug: 'sous-chef', title: 'Sous Chef (kitchen)', open: true, count: 2, waiting: 2},
           {slug: 'line-cook', title: 'Line Cook', open: true, count: 1, waiting: 1}, {slug: 'host', title: 'Host', open: false, count: 1, waiting: 1}]),
         'signed in: the applications, newest first, how many wait for a reply (' + all.waiting + ' of ' + all.total + '), and the roles: this round’s in its order, then ' +
         'any other that still has applications');
      const a1 = all.applications[6];
      const want = {role: 'pizza-chef', title: 'Pizza Chef', lang: 'vi', name: 'Applicant 1', phone: '0912 345 678', email: '', start: 'Sau Tết',
        question: ROUND.roles[0].question_vi, answer: 'Khoảng 180 bánh, lò củi, mặt lò 430 độ.', jobs: '', keep: false, received_at: '2027-02-01T03:00:00.000Z',
        replied_at: null, delete_on: '2028-01-31', cv: 'pdf', cv_bytes: PDF.length, cv_coming: false, cv_missed: false};
      ok(Object.keys(a1).join() === 'id,' + Object.keys(want).join() && Object.keys(want).every(k => a1[k] === want[k]) && all.applications[4].keep === true,
         'each one as it was sent: the name, the role, when it came, the phone, the email address, the start, the question and the answer, the jobs, the CV’s ' +
         'kind and size, whether the box was ticked, and the day it will be deleted; never the address its CV was sent to');
      r = await get('list?role=sous-chef');
      const none = await get('list?role=steward');
      ok(r.out.applications.map(a => a.name).join() === 'Applicant 6,Applicant 2' && r.out.total === 8 && none.status === 200 && none.out.applications.length === 0,
         'one role’s at a time: the Sous Chef’s two, and none for a role nobody applied for');

      // A CV that was announced and hasn't come, in a database of its own
      {
        const c = await hiring(), ce = env(c, PASSWORDS);
        at('2027-02-01T02:59:00Z');           // (before signing in, as above)
        const cmine = {Cookie: await signIn(c, HIRING, PASSWORDS.APPLICATIONS_PASSWORD, ce)};
        const cvs = async () => (await ask(c, '/api/applications/list', {method: 'GET', env: ce, headers: cmine})).out.applications
          .map(a => '“' + a.cv + '” ' + a.cv_coming + (a.cv_missed ? ' missed' : '')).join(', ');
        at('2027-02-01T03:00:00Z');
        await apply(c, {cv: true, jobs: ''});
        await apply(c, {cv: false});
        const awaited = await cvs();
        at('2027-02-01T03:15:01Z');
        const lapsed = await cvs();
        ok(awaited === '“” false, “” true' && lapsed === '“” false, “” false missed',
           'an application whose CV was announced and hasn’t come says so while it still may come (“Not uploaded yet”), and after its 15 minutes that one ' +
           'was attached and didn’t arrive, which is not the “None” of one sent without a CV (' + awaited + ' → ' + lapsed + ')');
        at(Date.UTC(2027, 1, 1, 3, 6));
      }
      const seven = all.applications[0].id;
      at('2027-02-02T01:00:00Z');
      const on = await act(seven + '/replied', 'POST', {replied: true});
      const then = (await get('list')).out;
      const off = await act(seven + '/replied', 'POST', {replied: false});
      const again = (await get('list')).out;
      const odd = [await act(seven + '/replied', 'POST', {replied: 'yes'}), await act('99999/replied', 'POST', {replied: true}),
        await act(seven + '/replied', 'POST', {replied: true}, {headers: {Origin: 'https://example.com'}})].map(x => x.status);
      ok(on.status === 200 && on.out.replied_at === '2027-02-02T01:00:00.000Z' && then.applications[0].replied_at === on.out.replied_at && then.waiting === 7 &&
         then.roles[0].waiting === 3 && off.out.replied_at === null && again.waiting === 8 && odd.join() === '400,404,403',
         'Replied, on and off: it keeps when, and the numbers waiting follow (8, 7, 8); anything but yes or no, an application that isn’t there, or a ' +
         'press from another site’s page changes nothing (' + odd.join(', ') + ')');

      const noBucket = await act(String(a1.id), 'DELETE', undefined, {env: env(w, {...PASSWORDS, CVS: undefined})});
      w.cvs.broken = true;
      logged.length = 0;
      const down = await act(String(a1.id), 'DELETE');
      w.cvs.broken = false;
      const still = rows(w.db, 'SELECT 1 FROM applications WHERE id = ?', a1.id).length === 1 && w.cvs.files.size === 1;
      const gone = await act(String(a1.id), 'DELETE');
      const twice = await act(String(a1.id), 'DELETE');
      ok(noBucket.status === 503 && down.status === 500 && logged.join('\n') === 'error at /api/applications: Error' && still && gone.status === 200 &&
         !rows(w.db, 'SELECT 1 FROM applications WHERE id = ?', a1.id).length && w.cvs.files.size === 0 && twice.status === 404,
         'Delete: the CV goes first and then the application, so nothing is left behind; if the bucket can’t be reached, neither goes (' +
         [noBucket.status, down.status, gone.status, twice.status].join(', ') + ')');

      // "This role is filled", on 10 February: 29 days on is 11 March
      at('2027-02-10T03:00:00Z');
      w.db.sqlite.prepare("UPDATE applications SET delete_on = '2027-02-20' WHERE name = 'Applicant 5'").run();       // going sooner already
      const filled = await act('filled', 'POST', {role: 'pizza-chef'});
      const days = Object.fromEntries(rows(w.db, 'SELECT name, delete_on FROM applications').map(x => [x.name.slice(-1), x.delete_on]));
      const once = await act('filled', 'POST', {role: 'pizza-chef'});
      const bad = [await act('filled', 'POST', {role: 7}), await act('filled', 'POST', {role: 'Pizza Chef'}), await act('filled', 'POST', {})].map(x => x.status);
      ok(filled.status === 200 && JSON.stringify(filled.out) === '{"ok":true,"changed":1,"delete_on":"2027-03-11"}' &&
         JSON.stringify(days) === JSON.stringify({0: '2027-10-31', 2: '2028-01-31', 3: '2028-01-31', 4: '2028-01-31', 5: '2027-02-20', 6: '2028-01-31', 7: '2027-03-11'}) &&
         once.out.changed === 0 && bad.join() === '400,400,400',
         '“This role is filled”: its applications are now deleted in 29 days (11 March), except the one whose sender ticked the box, and one already going ' +
         'sooner keeps its day; the other roles’ are untouched');

      // A CV to download, from someone whose name no file should carry as it is
      const sent = await apply(w, {name: 'Đỗ Thị "Tú" <b>/../x', cv: true, jobs: ''});
      await ask(w, '/api/apply/' + sent.out.ref + '/cv', {method: 'PUT', bytes: JPG});
      const id = rows(w.db, 'SELECT id FROM applications WHERE ref = ?', sent.out.ref)[0].id;
      r = await get(id + '/cv', {binary: true});
      const head = k => r.res.headers.get(k);
      const noCv = await get(seven + '/cv');
      w.cvs.files.delete(sent.out.ref);
      const lost = await get(id + '/cv');
      ok(r.status === 200 && head('Content-Type') === 'image/jpeg' && head('Content-Disposition') === 'attachment; filename="CV-Do-Thi-Tu-b-x-pizza-chef.jpg"' &&
         head('X-Content-Type-Options') === 'nosniff' && /no-store/.test(head('Cache-Control')) && Buffer.compare(Buffer.from(r.bytes), Buffer.from(JPG)) === 0 &&
         noCv.status === 404 && lost.status === 404,
         'the CV comes as a download, never a page: attachment, nosniff, our own content type, never cached, and a file name of plain letters (' +
         head('Content-Disposition') + '); an application without one, or whose file is gone, answers 404');

      // More than a page of them
      const p = await hiring();
      const pe = env(p, PASSWORDS);
      const pmine = {Cookie: await signIn(p, HIRING, PASSWORDS.APPLICATIONS_PASSWORD, pe)};
      const add = p.db.sqlite.prepare(`INSERT INTO applications (ref, request_id, role, lang, name, phone, start, question, answer, received_at, delete_on)
        VALUES (?, ?, 'pizza-chef', 'vi', ?, '0900 000 000', 'Now', 'A question', 'An answer', '2027-02-01T03:00:00.000Z', '2028-01-31')`);
      for (let i = 1; i <= 121; i++) add.run(String(i).padStart(32, '0'), randomUUID(), 'Applicant ' + i);
      const pages = [];
      let before = '';
      for (let i = 0; i < 4 && before !== null; i++) {
        const got = (await ask(p, '/api/applications/list' + before, {method: 'GET', env: pe, headers: pmine})).out;
        pages.push(got.applications.length + (got.more ? '+' : ''));
        before = got.more ? '?before=' + got.applications[got.applications.length - 1].id : null;
      }
      ok(pages.join(' ') === '50+ 50+ 21', '121 of them come 50 at a time, newest first, until there are no more (' + pages.join(' ') + ')');
      // When one of the page's statements fails: 500, nothing changed, and the failure's kind in the log
      const failed = [];
      for (const [what, method, where, body, pattern] of [['the list', 'GET', 'list', undefined, /FROM applications GROUP BY role/],
        ['Replied', 'POST', '5/replied', {replied: true}, /UPDATE applications SET replied_at/], ['Delete', 'DELETE', '5', undefined, /DELETE FROM applications WHERE id/],
        ['This role is filled', 'POST', 'filled', {role: 'pizza-chef'}, /UPDATE applications SET delete_on/]]) {
        const mend = failingAt(p.db, pattern, 'D1_ERROR: near "Applicant 5": SQLITE_ERROR');
        logged.length = 0;
        const r = await ask(p, '/api/applications/' + where, {method, env: pe, headers: pmine, body});
        mend();
        if (!(r.status === 500 && r.text === '{"error":"server"}' && logged.join('\n') === 'error at /api/applications: Error D1_ERROR SQLITE_ERROR')) {
          failed.push(what + ': ' + r.status + ' ' + logged.join(' | '));
        }
      }
      const untouched = rows(p.db, "SELECT COUNT(*) AS n, SUM(replied_at IS NOT NULL) AS replied, SUM(delete_on <> '2028-01-31') AS moved FROM applications")[0];
      ok(!failed.length && untouched.n === 121 && untouched.replied === 0 && untouched.moved === 0,
         'when the database fails under the list, Replied, Delete or “This role is filled”: 500, nothing has changed, and the log has the failure’s kind' +
         (failed.length ? ' (' + failed.join('; ') + ')' : ''));
    }

    print('The day it will be deleted, with a night to spare');
    {
      // The tidy runs at 03:00 in Hanoi. What comes between midnight and then is given the
      // day before's day, so a night the tidy misses still keeps "12 months" and "30 days",
      // to the hour.
      const w = await hiring();
      const e = env(w, PASSWORDS);
      const night = () => w.worker.scheduled({cron: '0 20 * * *', scheduledTime: Date.now()}, e).then(() => '', err => err.message);
      const dayOf = id => (rows(w.db, 'SELECT delete_on FROM applications WHERE request_id = ?', id)[0] || {}).delete_on;
      const early = application(), late = application(), lateKept = application({keep: true});
      at('2027-02-01T17:00:00Z');                    // 00:00 on 2 February in Hanoi
      await apply(w, {}, {body: early, ip: anyone()});
      at('2027-02-01T20:00:01Z');                    // 03:00:01, the night's run just over
      await apply(w, {}, {body: late, ip: anyone()});
      await apply(w, {}, {body: lateKept, ip: anyone()});
      const came = [dayOf(early.id), dayOf(late.id)].join(' ');
      // The first one's own night, 31 January, is missed (the bucket was out, say). The next
      // night is the second one's own.
      at('2028-01-31T20:00:00Z');                    // 03:00 on 1 February 2028 in Hanoi
      await night();
      const left = [dayOf(early.id), dayOf(late.id), dayOf(lateKept.id)].map(d => d || 'gone').join(' ');
      const age = (Date.now() - Date.parse('2027-02-01T17:00:00Z')) / 86400e3;
      ok(came === '2028-01-31 2028-02-01' && left === 'gone gone gone' && age < 365,
         'an application that comes between midnight and 03:00 in Hanoi is given the day before’s day, 364 days on at the most: even when the night ' +
         'it is due is missed, it is gone ' + age + ' days after it came, inside 12 months (' + came + ')');
      const cookie = {Cookie: await signIn(w, SECTIONS.find(s => s.cookie === 'sol_hiring'), PASSWORDS.APPLICATIONS_PASSWORD, e)};
      const fresh2 = application({role: 'sous-chef'});       // (the one role still open a year on: until filled)
      at('2028-02-10T03:00:00Z');
      await apply(w, {}, {body: fresh2, ip: anyone()});
      at('2028-02-10T17:00:01Z');                    // 00:00:01 on 11 February in Hanoi
      const pressed = await ask(w, '/api/applications/filled', {env: e, headers: cookie, body: {role: 'sous-chef'}});
      at('2028-02-11T03:00:00Z');                    // 10:00 the same day
      const sameDay = await ask(w, '/api/applications/filled', {env: e, headers: cookie, body: {role: 'sous-chef'}});
      // The guide's two commands for what the page has no button for (README-DEPLOY.md,
      // "Deleting applications") give an application back the day it was first given:
      // the same sum as the Worker's, written in SQL
      const stamped = [application(), application(), application()];
      for (const [i, when] of ['2028-03-01T16:59:59Z', '2028-03-01T19:59:59Z', '2028-03-01T20:00:00Z'].entries()) {
        at(when);
        await apply(w, {}, {body: {...stamped[i], role: 'sous-chef'}, ip: anyone()});
      }
      const sums = rows(w.db, "SELECT delete_on, date(received_at, '+4 hours', '+364 days') AS guide FROM applications WHERE role = 'sous-chef'");
      const guide = require('fs').readFileSync(require('path').join(__dirname, '..', 'README-DEPLOY.md'), 'utf8');
      ok(sums.length === 4 && sums.every(x => x.delete_on === x.guide || x.delete_on === '2028-03-10') &&
         guide.split("delete_on = date(received_at, '+4 hours', '+364 days')").length === 3,
         'the two commands the guide gives for keeping someone’s details after all, and for a wrong press, put back the very day the Worker first gave ' +
         '(' + sums.map(x => x.guide).join(' ') + ')');
      ok(pressed.out.delete_on === '2028-03-10' && dayOf(fresh2.id) === '2028-03-10' && sameDay.out.delete_on === '2028-03-11' && sameDay.out.changed === 0,
         '“This role is filled” counts its 29 days the same way: pressed just after midnight, the day is the 28th day on, at 03:00, with a night to ' +
         'spare inside the notice’s 30 days (' + pressed.out.delete_on + ')');
    }

    print('Every night: what is due is deleted');
    {
      const w = await hiring();
      // A night's run: '' when it ended well, or the error it ended in
      const night = e => w.worker.scheduled({cron: '0 20 * * *', scheduledTime: Date.now()}, e || env(w)).then(() => '', err => err.message);
      at('2027-03-11T20:00:00Z');            // 03:00 on 12 March in Hanoi
      logged.length = 0;
      const quiet = await night();
      ok(quiet === '' && logged.join('\n') === 'nightly: 0 applications deleted, 0 with a CV; 0 CVs with no application deleted\nnightly: 0 email-list rows deleted, a year after leaving',
         'a night with nothing due deletes nothing, and says so (' + logged.join(' | ') + ')');
      const seed = (name, due, o = {}) => {
        const ref = randomBytes(16).toString('hex');
        w.db.sqlite.prepare(`INSERT INTO applications (ref, request_id, role, lang, name, phone, start, question, answer, keep, received_at, cv_type, cv_bytes, delete_on)
          VALUES (?, ?, 'pizza-chef', 'vi', ?, '0900 000 000', 'Now', 'A question', 'An answer', ?, '2027-01-05T03:00:00.000Z', ?, ?, ?)`)
          .run(ref, randomUUID(), name, o.keep ? 1 : 0, o.cv ? 'pdf' : '', o.cv ? PDF.length : 0, due);
        if (o.cv) w.cvs.files.set(ref, {bytes: PDF, type: 'application/pdf', uploaded: new Date('2027-01-05T03:00:05Z')});
        return ref;
      };
      const names = () => rows(w.db, 'SELECT name FROM applications ORDER BY id').map(x => x.name).join(', ');
      const today = seed('due today', '2027-03-12', {cv: true});
      seed('due yesterday, a night that was missed', '2027-03-11');
      const months = seed('kept for 12 months, and they are up', '2027-03-12', {keep: true, cv: true});
      const tomorrow = seed('due tomorrow', '2027-03-13', {cv: true});
      seed('kept for 12 months, still running', '2027-12-01', {keep: true});
      const hour = 3600e3;
      w.cvs.files.set('a'.repeat(32), {bytes: PDF, type: 'application/pdf', uploaded: new Date(Date.now() - 2 * hour)});       // no application has it
      w.cvs.files.set('b'.repeat(32), {bytes: PDF, type: 'application/pdf', uploaded: new Date(Date.now() - hour / 6)});      // nor this one, ten minutes old
      w.cvs.files.set('notes.txt', {bytes: PDF, type: 'text/plain', uploaded: new Date(Date.now() - 500 * hour)});            // not a CV's name at all
      const s = Math.floor(Date.now() / 1000);
      for (const [table, age] of [['apply_sends', 86401], ['apply_sends', 3600], ['applications_login_failures', 86401], ['applications_login_failures', 60]]) {
        w.db.sqlite.prepare('INSERT INTO ' + table + ' (ip, at) VALUES (?, ?)').run(A, s - age);
      }
      logged.length = 0;
      await night();
      const files = [...w.cvs.files.keys()].sort().join();
      ok(names() === 'due tomorrow, kept for 12 months, still running' && files === [tomorrow, 'b'.repeat(32), 'notes.txt'].sort().join() &&
         !w.cvs.files.has(today) && !w.cvs.files.has(months),
         'what is due goes, the CV with it: today’s, one a missed night left, and one kept for 12 months whose months are up; tomorrow’s stays, with its CV (' + names() + ')');
      ok(logged.join('\n') === 'nightly: 3 applications deleted, 2 with a CV; 1 CVs with no application deleted\nnightly: 0 email-list rows deleted, a year after leaving',
         'a CV with no application goes too, once it is over an hour old (one on its way in is younger); a file that isn’t named as a CV is left alone; ' +
         'and the log gets how many went, never who (' + logged.join(' | ') + ')');
      const sends = rows(w.db, 'SELECT at FROM apply_sends').length, tries = rows(w.db, 'SELECT at FROM applications_login_failures').length;
      ok(sends === 0 && tries === 0, 'and everything the limits kept, an hour old or a day: no connection’s address is kept past the night');

      // A night without the bucket, and a night it can't be reached
      seed('due, with a CV', '2027-03-12', {cv: true});
      seed('due, without one', '2027-03-12');
      logged.length = 0;
      const without = await night(env(w, {CVS: undefined}));
      const held = names();
      const said = logged.join('\n');
      w.cvs.broken = true;
      logged.length = 0;
      const unreached = await night();
      const down = names() + ' / ' + logged.join(' | ');
      w.cvs.broken = false;
      const mended = await night();
      const WAITS = 'nightly: 1 applications are due but have a CV, and there is no bucket (CVS) to delete it from';
      ok(held === 'due tomorrow, kept for 12 months, still running, due, with a CV' && without === WAITS &&
         said === 'nightly: 1 applications deleted, 0 with a CV; 0 CVs with no application deleted\nnightly: 0 email-list rows deleted, a year after leaving\n' + WAITS &&
         unreached === 'nightly: the applications: Error' &&
         down === held + ' / nightly: 0 email-list rows deleted, a year after leaving | nightly: the applications: Error' &&
         mended === '' && names() === 'due tomorrow, kept for 12 months, still running',
         'with no bucket, or one that can’t be reached, an application with a CV waits for the next night rather than leave its CV behind; the email list is ' +
         'still tidied, the log says what wasn’t done, and the night ends in that error, to be recorded as failed (' + unreached + ')');
      at('2028-02-01T20:00:00Z');
      const later = await night();
      ok(later === '' && names() === '' && [...w.cvs.files.keys()].join() === 'notes.txt',
         'nothing stays past its day: a year on, every one of them is gone, each CV with it');
    }

    print('Telling us: one line in Google Chat');
    {
      const HOOK = 'https://chat.googleapis.com/v1/spaces/AAAA-check-hiring/messages?key=check-key-0123456789&token=check-token-abcdefghij%3D';
      const SUPPLY = 'https://chat.googleapis.com/v1/spaces/AAAA-check-supply/messages?key=check-key-9876543210&token=check-token-jihgfedcba%3D';
      const PARTS = [HOOK, 'chat.googleapis.com', '/v1/spaces', 'AAAA-check-hiring', 'check-key-0123456789', 'check-token-abcdefghij'];
      const line = (role, n) => '📥 New application: ' + role + ' · ' + n + ' waiting for a reply · sol.pizza/applications/';
      const w = await hiring();
      const e = env(w, {APPLICATIONS_WEBHOOK_URL: HOOK, CHAT_WEBHOOK_URL: SUPPLY});
      at('2027-02-01T03:00:00Z');
      calls = [];
      chat = taken;
      logged.length = 0;
      const one = application();
      let r = await apply(w, {}, {body: one, env: e});
      const first = calls[0] || {init: {headers: {}}};
      ok(r.status === 200 && r.text === '{"ok":true}' && calls.length === 1 && first.url === HOOK && first.init.method === 'POST' &&
         first.init.headers['Content-Type'] === 'application/json; charset=UTF-8' && first.init.body === JSON.stringify({text: line('Pizza Chef', 1)}) && !logged.length,
         'a new application is one line, posted once, to APPLICATIONS_WEBHOOK_URL: ' + (first.init.body || ''));
      await apply(w, {}, {body: one, env: e});
      await apply(w, {}, {body: {...one, start: 'Sau Tết, ngày 20'}, env: e});      // (the same one, with something put right)
      await apply(w, {role: 'sous-chef'}, {env: e});
      w.db.sqlite.prepare("UPDATE applications SET replied_at = '2027-02-01T03:00:00.000Z' WHERE role = 'sous-chef'").run();
      await apply(w, {role: 'line-cook'}, {env: e});
      const texts = calls.slice(1).map(c => JSON.parse(c.init.body).text);
      ok(texts.join('\n') === line('Sous Chef (kitchen)', 2) + '\n' + line('Line Cook', 2),
         'it has the role and how many wait for a reply, and nothing else; the same application sent again, as it was or put right, is not announced ' +
         'again (' + texts.join(' | ') + ')');
      const every = calls.map(c => c.url + ' ' + c.init.body).join('\n');
      ok(calls.every(c => c.url === HOOK) && ![one.name, one.phone, one.start, one.answer, one.jobs, 'Lan', '0912'].some(word => every.includes(word)),
         'never a name, a number or a word the applicant typed; and never to Supply, the purchase requests’ space (CHAT_WEBHOOK_URL), though it is set too');

      const quiet = [];
      for (const [what, o] of [
        ['only Supply’s webhook set', {env: env(w, {CHAT_WEBHOOK_URL: SUPPLY})}],
        ['no webhook set', {env: env(w)}],
        ['the secret empty', {env: env(w, {APPLICATIONS_WEBHOOK_URL: '   ', CHAT_WEBHOOK_URL: SUPPLY})}],
        ['a Preview, given the secret', {host: PREVIEW, env: {ASSETS, APPLICATIONS_WEBHOOK_URL: HOOK}}],
      ]) {
        calls = [];
        r = await apply(w, {}, {...o, ip: anyone()});
        if (!(r.status === 200 && r.out.ok === true && !calls.length)) quiet.push(what + ': ' + r.status + ', ' + calls.length + ' posted');
      }
      ok(!quiet.length && count(w) === 6, 'without the secret nothing is posted anywhere, and the application is saved all the same; a dry run posts nothing' +
         (quiet.length ? ' (' + quiet.join('; ') + ')' : ''));

      // Google Chat's ways of saying no, and the ways of not reaching it: the application is in
      // all the same, and neither the answer nor the log quotes the webhook's address
      const quote = 'No webhook at ' + HOOK + ' (spaces/AAAA-check-hiring, key check-key-0123456789, token check-token-abcdefghij=)';
      const json = (status, body) => () => new Response(JSON.stringify(body), {status, headers: {'Content-Type': 'application/json; charset=UTF-8'}});
      const refusals = [
        [json(404, {error: {code: 404, message: quote, status: 'NOT_FOUND'}}), 'apply: Google Chat answered 404: NOT_FOUND'],
        [json(429, {error: {code: 429, message: 'Resource has been exhausted (e.g. check quota).', status: 'RESOURCE_EXHAUSTED'}}), 'apply: Google Chat answered 429: RESOURCE_EXHAUSTED'],
        [json(403, {error: {code: 403, message: quote, status: quote}}), 'apply: Google Chat answered 403'],
        [() => new Response('<!DOCTYPE html><p>The requested URL <code>' + HOOK + '</code> was not found.', {status: 404}), 'apply: Google Chat answered 404'],
        [() => { throw new TypeError('fetch failed: ' + HOOK); }, 'apply: Google Chat could not be reached: the connection failed'],
        [() => { throw new DOMException('The operation timed out: ' + HOOK, 'TimeoutError'); }, 'apply: Google Chat could not be reached: no answer in 10 seconds'],
      ];
      const told = [], leaks = [];
      for (const [respond, why] of refusals) {
        chat = respond;
        logged.length = 0;
        const before = count(w);
        r = await apply(w, {name: 'Trần Văn Bình'}, {env: e, ip: anyone()});
        const said = r.text + '\n' + logged.join('\n');
        if (r.status !== 200 || r.text !== '{"ok":true}' || count(w) !== before + 1) told.push(r.status + ' ' + r.text);
        if (logged.join('\n') !== why) told.push('logged ' + JSON.stringify(logged) + ', not ' + JSON.stringify(why));
        if (PARTS.concat(['Trần Văn Bình', 'Bình']).some(part => said.includes(part))) leaks.push(said);
      }
      // (and when the database fails as the line is being made up: saved all the same, and nothing posted)
      chat = taken;
      calls = [];
      logged.length = 0;
      const mend = failingAt(w.db, /SELECT COUNT\(\*\) AS n FROM applications WHERE replied_at IS NULL/, 'D1_ERROR: Trần Văn Bình: SQLITE_ERROR');
      const uncounted = await apply(w, {name: 'Trần Văn Bình'}, {env: e, ip: anyone()});
      mend();
      if (uncounted.text !== '{"ok":true}' || calls.length || logged.join('\n') !== 'apply: Google Chat: Error D1_ERROR SQLITE_ERROR') {
        told.push('the count failed: ' + uncounted.text + ', ' + calls.length + ' posted, logged ' + JSON.stringify(logged));
      }
      chat = taken;
      calls = [];
      logged.length = 0;
      r = await apply(w, {}, {env: env(w, {APPLICATIONS_WEBHOOK_URL: 'spaces/AAAA-check-hiring, pasted by mistake'})});
      ok(!told.length && !leaks.length && r.status === 200 && !calls.length && logged.join('\n') === 'apply: APPLICATIONS_WEBHOOK_URL is not a web address',
         'when Google Chat says no, can’t be reached, or the secret isn’t an address: the application is saved and the applicant is told so; the log has the ' +
         'HTTP status and Google’s status word, and never the webhook’s address or a part of it, in ' + refusals.length + ' answers and errors' +
         (told.concat(leaks).length ? '\n         ' + told.concat(leaks).join('\n         ') : ''));
    }

    print('Nothing typed in a log, or in Google Chat');
    {
      // Everything above, again in one go, with the log kept: the refusals, the limit, a database that fails
      const w = await fresh();
      at('2026-12-23T03:00:00Z');
      logged.length = 0;
      calls = [];
      const e = env(w, PASSWORDS);
      const cookie = await signIn(w, SECTIONS[2], PASSWORDS.NEWSLETTER_PASSWORD, e);
      const secret = 'kim.secret-typed+1@example.com';
      await signUp(w, secret);
      await signUp(w, secret, {over: {topic: 'typed-in-the-trap'}});
      await signUp(w, 'typed-ế-accent@example.com');
      await ask(w, '/api/newsletter', {raw: '{"email": "typed-not-json@example.com", '});
      // (a body wrong from its first character is the kind whose error quotes it)
      await ask(w, '/api/newsletter', {raw: 'typed-whole-body@example.com'});
      await ask(w, '/api/newsletter', {raw: JSON.stringify(body('typed-too-long@example.com', {page: 'x'.repeat(2000)}))});
      for (let i = 0; i < 31; i++) await signUp(w, 'typed-limit' + i + '@example.com');
      await ask(w, '/api/newsletter-list/change', {env: e, headers: {Cookie: cookie}, body: {action: 'remove', addresses: secret + ' typed-not-an-address'}});
      await ask(w, '/api/newsletter-list/change', {env: e, headers: {Cookie: cookie}, raw: '{"action": "typed-broken-json'});
      await ask(w, '/api/newsletter-list/change', {env: e, headers: {Cookie: cookie}, raw: 'typed-whole-body@example.com'});
      await ask(w, '/api/newsletter-list/list', {method: 'GET', env: e, headers: {Cookie: cookie}});
      const broken = {prepare: () => { throw new Error('D1_ERROR: near "typed-in-error@example.com": syntax error'); }, batch: async () => { throw new TypeError('typed-in-error@example.com'); }};
      const w2 = {worker: await load('index.js', {fresh: true})};
      const e2 = {ASSETS, PEOPLE_DB: broken, SESSION_KEY, ...PASSWORDS};
      await ask(w2, '/api/newsletter', {body: body('typed-in-error@example.com'), env: e2});
      // (signed in, so that these get as far as the database that fails: 500, not the 401 of a cookie that isn't taken)
      const reached = [(await ask(w2, '/api/newsletter-list/list', {method: 'GET', env: e2, headers: {Cookie: cookie}})).status,
        (await ask(w2, '/api/newsletter-list/change', {env: e2, headers: {Cookie: cookie}, body: {action: 'add', lang: 'vi', addresses: 'typed-in-error@example.com'}})).status];
      const fromTheList = calls.length;            // what the email list has sent out of the Worker: nothing

      // The applications the same way: every refusal, a closed role, the limit, a CV that is refused and a bucket that fails, the page's own
      // requests, Google Chat saying no in a sentence that quotes, the nightly tidy, and a database that fails
      const h = await hiring();
      at('2027-02-01T03:00:00Z');
      const he = env(h, {...PASSWORDS, APPLICATIONS_WEBHOOK_URL: 'https://chat.googleapis.com/v1/spaces/AAAA-check-typed/messages?key=check-key&token=check-token'});
      const mine = {Cookie: await signIn(h, SECTIONS[3], PASSWORDS.APPLICATIONS_PASSWORD, he)};
      const person = {name: 'typed-name Trần Thị Bình', phone: '0987 654 321 typed-phone', email: 'typed-email@example.com', start: 'typed-start ngay',
        answer: 'typed-answer lò củi\ntyped-second line', jobs: 'typed-jobs hai năm'};
      calls = [];
      chat = () => new Response(JSON.stringify({error: {code: 400, message: 'typed-in-chat ' + person.name, status: 'INVALID_ARGUMENT'}}), {status: 400});
      const sent = await apply(h, {...person, cv: true}, {env: he});
      for (const over of [{topic: 'typed-in-the-trap'}, {phone: 'typed-phone'}, {email: 'typed-ế@example.com'}, {role: 'steward'}, {role: 'typed-role'}, {id: 'typed-id'}]) {
        await apply(h, {...person, ...over}, {env: he});
      }
      await ask(h, '/api/apply', {raw: '{"name": "typed-not-json', env: he});
      await ask(h, '/api/apply', {raw: 'typed-whole-body Trần Thị Bình', env: he});
      await ask(h, '/api/apply', {raw: JSON.stringify(application({...person, jobs: 'typed-too-long ' + 'x'.repeat(40000)})), env: he});
      for (let i = 0; i < 11; i++) await apply(h, {...person, name: 'typed-limit ' + i}, {env: he});
      const cvAt = '/api/apply/' + sent.out.ref + '/cv';
      await ask(h, cvAt, {method: 'PUT', bytes: file('typed-in-a-file that is no CV', 400), env: he});
      h.cvs.broken = true;
      await ask(h, cvAt, {method: 'PUT', bytes: PDF, env: he});
      h.cvs.broken = false;
      await ask(h, cvAt, {method: 'PUT', bytes: PDF, env: he});
      const staff = (p, o = {}) => ask(h, '/api/applications/' + p, {env: he, ...o, headers: mine});
      const oldest = (await staff('list', {method: 'GET'})).out.applications.pop().id;
      await staff(oldest + '/replied', {body: {replied: 'typed-replied'}});
      await staff(oldest + '/replied', {raw: '{"replied": typed-broken'});
      await staff('filled', {body: {role: 'typed-role Pizza'}});
      const done = [await staff(oldest + '/replied', {body: {replied: true}}), await staff('filled', {body: {role: 'pizza-chef'}})].map(x => x.status).join();
      await staff(oldest + '/cv', {method: 'GET', binary: true});
      h.cvs.broken = true;
      await staff(String(oldest), {method: 'DELETE'});
      await h.worker.scheduled({}, he).catch(() => {});          // (a night that ends in an error: its words are checked above)
      h.cvs.broken = false;
      await staff(String(oldest), {method: 'DELETE'});
      const h2 = {worker: await load('index.js', {fresh: true, data: {[JOBS_FILE]: ROUND}})};
      const he2 = {ASSETS, PEOPLE_DB: failing('typed-in-error Trần Thị Bình'), CVS: h.cvs, SESSION_KEY, ...PASSWORDS};
      await ask(h2, '/api/apply', {body: application(person), env: he2});
      await ask(h2, '/api/apply/' + '0'.repeat(32) + '/cv', {method: 'PUT', bytes: PDF, env: he2});
      reached.push((await ask(h2, '/api/applications/list', {method: 'GET', env: he2, headers: mine})).status);
      await h2.worker.scheduled({}, he2).catch(() => {});
      at('2028-03-01T20:00:00Z');
      await h.worker.scheduled({}, he);

      const all = logged.join('\n');
      const found = [...typed].filter(word => all.includes(word));
      const posted = calls.map(c => String(c.init.body)).join('\n');
      const inChat = /typed-|@example\.com|Bình|0987/.test(posted) || Object.values(person).some(v => posted.includes(v));
      // (the log is read for pieces of what was typed, too: a name's last word, a number's first digits)
      ok(logged.length >= 12 && reached.join() === '500,500,500' && !found.length && !/@example\.com|typed-|Bình|0987/.test(all) && done === '200,200' && fromTheList === 0 && calls.length === 11 && !inChat &&
         calls.filter(c => /Last night’s deleting/.test(String(c.init.body))).length === 1,
         'through ' + typed.size + ' things typed in these checks (addresses, pages, names, numbers, answers, the trap, broken JSON, a file), with refusals, ' +
         'the limits, a bucket and a database that fail and Google Chat saying no: the log has ' + logged.length + ' lines and none of them; the email ' +
         'list sends nothing out of the Worker at all, and the ' + calls.length + ' lines for Google Chat, a failed night’s among them, have none of them either (' + (found.length ? 'FOUND ' + found.slice(0, 3).join(', ') : [...new Set(logged)].join(' | ')) + ')');
    }
  } finally {
    Date.now = realNow;
    globalThis.fetch = realFetch;
    for (const k of Object.keys(real)) console[k] = real[k];
  }

  print('The configuration');
  {
    // wrangler.jsonc as the Worker is deployed with it, read as wrangler reads it: comments
    // anywhere outside a string, and a comma after a last entry, are allowed (the lines
    // README-DEPLOY.md gives to paste in end in one). And gen.py's switch for the CV box.
    const jsonc = text => {
      let out = '';
      for (let i = 0, quoted = false; i < text.length; i++) {
        const ch = text[i];
        if (quoted) {
          out += ch;
          if (ch === '\\') out += text[++i]; else if (ch === '"') quoted = false;
        } else if (ch === '"') {
          quoted = true;
          out += ch;
        } else if (ch === '/' && text[i + 1] === '/') {
          while (i + 1 < text.length && text[i + 1] !== '\n') i++;
        } else if (ch === '/' && text[i + 1] === '*') {
          i = text.indexOf('*/', i + 2) + 1;
          if (i < 1) break;
        } else {
          if (ch === '}' || ch === ']') out = out.replace(/,\s*$/, '');
          out += ch;
        }
      }
      return JSON.parse(out);
    };
    let config = {};
    try {
      config = jsonc(fs.readFileSync(path.join(ROOT, 'wrangler.jsonc'), 'utf8'));
      ok(true, 'wrangler.jsonc reads as the configuration it is');
    } catch (err) {
      ok(false, 'wrangler.jsonc reads as the configuration it is (' + err.message + '): everything below is about an empty one');
    }
    const cvBox = /^CV_UPLOAD *= *True\b/m.test(fs.readFileSync(path.join(ROOT, 'build', 'gen.py'), 'utf8'));
    const how = ' (NOT YET. README-DEPLOY.md, “What people send us”, has the command and the lines to add to wrangler.jsonc)';
    const db = (config.d1_databases || []).find(x => x.binding === 'PEOPLE_DB');
    // (a binding goes by its id, and the name beside it is only a label: the kitchen's entry
    // copied and renamed would keep the list and the applications in the dough log's database)
    ok(!!db && db.database_name === 'sol-people' && /^[0-9a-f]{8}-[0-9a-f-]{27}$/.test(db.database_id || '') &&
       (config.d1_databases || []).filter(x => x.database_id === db.database_id).length === 1,
       'the database the forms save to is bound: PEOPLE_DB is sol-people, with an id of its own, not the kitchen’s' +
       (db ? '' : how + '. Until it is, sol.pizza answers both forms with “that didn’t go through”'));
    // (nothing but what wrangler needs to find the thing. "remote": true, which wrangler
    // itself writes when asked to add a binding, makes `npx wrangler dev` use the real
    // database or bucket: a local try of the nightly run would then delete every real CV,
    // none of which is in the local database)
    const plain = (entry, keys) => !!entry && Object.keys(entry).sort().join() === keys.slice().sort().join();
    const bindings = (config.d1_databases || []).concat(config.r2_buckets || []);
    ok(bindings.every(x => !('remote' in x)) && (config.d1_databases || []).every(x => plain(x, ['binding', 'database_name', 'database_id'])) &&
       (config.r2_buckets || []).every(x => plain(x, ['binding', 'bucket_name'])) &&
       (config.r2_buckets || []).length <= 1 && (config.r2_buckets || []).every(x => x.binding === 'CVS' && x.bucket_name === 'sol-cvs'),
       'each binding has its name and its thing’s and nothing else, none is marked “remote”, and the only bucket is the CVs’, bound once as CVS (' +
       bindings.map(x => Object.keys(x).join('+')).join(', ') + ')');
    const cvs = (config.r2_buckets || []).find(x => x.binding === 'CVS');
    if (cvBox) {
      ok(!!cvs && cvs.bucket_name === 'sol-cvs', 'the form has a box for a CV (CV_UPLOAD in build/gen.py), and the bucket the CVs go to is bound: CVS is sol-cvs' +
         (cvs ? '' : how + '. Until it is, an application is saved without its CV, and its sender is asked to email it'));
    } else {
      ok(true, 'the form has no box for a CV (CV_UPLOAD is off in build/gen.py), so it needs no bucket' + (cvs ? ' (one is bound all the same)' : ''));
    }
    ok(((config.triggers || {}).crons || []).join() === '0 20 * * *', 'the nightly deletion runs at 20:00 UTC, which is 03:00 in Hanoi (triggers)');
    ok(JSON.stringify(config.previews) === '{}', 'a Preview is given nothing: no database, no bucket, no password (previews is empty)');
    // (wrangler suggests this line whenever a branch build has no address to show. It
    // would open every older deploy's own address again, each with the passwords it had:
    // README-DEPLOY.md, "The addresses Cloudflare gives every deploy")
    ok(config.preview_urls !== true, 'nothing switches the deploys’ own addresses back on (preview_urls isn’t true)');
    // run_worker_first: the addresses that run the Worker (/* is all of them), but those with a !.
    // A form's address, or a page behind a password, that didn't run it would be served without
    // the Worker: no form, and no password
    const first = (config.assets || {}).run_worker_first || [];
    // (a * stands for anything at all, wherever it is in a pattern: /api* takes /api/apply too)
    const fits = (pattern, p) => new RegExp('^' + pattern.split('*').map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('.*') + '$').test(p);
    const runs = p => first.some(x => !x.startsWith('!') && fits(x, p)) && !first.some(x => x.startsWith('!') && fits(x.slice(1), p));
    const ours = ['/api/newsletter', '/api/apply', '/api/apply/' + '0'.repeat(32) + '/cv', '/api/newsletter-list/list', '/api/applications/list',
      '/newsletter-list', '/newsletter-list/', '/newsletter-list/login/', '/applications', '/applications/', '/applications/login/',
      // (the two older places with a password of their own: README-DEPLOY.md, "The site password", says this check looks at all four)
      '/dough', '/dough/', '/dough/log/', '/dough/login/', '/api/dough/log', '/backoffice', '/backoffice/', '/backoffice/purchase/', '/backoffice/login/',
      '/api/backoffice/purchases'];
    ok(ours.every(runs) && !runs('/jobs/pizza-chef/') && !runs('/assets/apply.js'),
       'the forms’ addresses and every place behind a password of its own (the kitchen, the back office, the email list, the applications) run the ' +
       'Worker, while the careers pages and their files skip it (run_worker_first)' +
       (ours.every(runs) ? '' : ' (' + ours.filter(p => !runs(p)).join(', ') + ')'));
  }

  print(failures ? '\n' + failures + ' failed' : '\nall good');
  process.exit(failures ? 1 : 0);
}

main().catch(err => { console.error(err); process.exit(1); });
