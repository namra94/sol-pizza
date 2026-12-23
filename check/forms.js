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
// 5. The limit per connection: 30 in an hour, 100 in a day, kept as the connection's
//    address and the time and nothing else, and gone once a day old.
// 6. The list page: behind NEWSLETTER_PASSWORD and no other password; how many, the
//    latest 50, the CSV (Hanoi time, no byte-order mark); taking addresses off and
//    adding them, and what it says of each. Leaving keeps the row with the day; signing
//    up again starts a new one.
// 7. Its own database: the list is in PEOPLE_DB and nothing of it in the kitchen's, so
//    restoring the dough log can't put back someone who asked to be taken off.
// 8. Every night: the rows of those who left over a year ago go, and what the limits kept.
// Applying for a job (POST /api/apply, then the CV by itself, PUT /api/apply/<ref>/cv,
// and /applications/ behind its password), with a round of roles of the checks' own in
// place of build/jobs-data.json, and a bucket in memory in place of R2:
// 9.  The request, as for the email list; and every box checked again: what is needed,
//     how long each may be, and what is kept, word for word.
// 10. Saved once: a second tap or a retry saves nothing more and gets the same answer.
//     Never "saved" when it wasn't. The limit per connection: 10 in an hour, 20 in a day.
// 11. The closing time: until a role closes and for an hour after, by its own time or
//     the round's; and the round as it stands in build/jobs-data.json, by today's clock.
// 12. The CV: once, within 15 minutes of its application, 5 MB at the most, and a PDF,
//     a JPG or a PNG by its first bytes or never stored. The application is in
//     whatever becomes of its CV.
// 13. The applications' page: behind APPLICATIONS_PASSWORD and no other password; the
//     list, by role; Replied; Delete, the CV with it; "This role is filled"; and the CV
//     as a download, never a page.
// 14. Every night: what is due is deleted, the CV with it, and any CV with no
//     application; a night without the bucket leaves nothing half deleted.
// 15. Telling us: one line in Google Chat, the role and how many wait for a reply,
//     never a name or a number; and the application is saved all the same when Chat
//     says no.
// And for both:
// 16. Nothing a person typed reaches a log or Google Chat, whatever happens.
// 17. The configuration: wrangler.jsonc binds the database and the bucket the forms
//     save to, runs the nightly deletion, gives a Preview nothing, and sends the forms'
//     addresses through the Worker.
const fs = require('fs'), path = require('path');
const {randomUUID, randomBytes} = require('crypto');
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
  APPLICATIONS_PASSWORD: 'check-hiring', SITE_PASSWORD: 'check-site'};
const SECTIONS = [
  {name: 'the kitchen', password: 'DOUGH_PASSWORD', cookie: 'sol_dough', api: '/api/dough/', probe: '/api/dough/log'},
  {name: 'the back office', password: 'BACKOFFICE_PASSWORD', cookie: 'sol_office', api: '/api/backoffice/', probe: '/api/backoffice/purchases'},
  {name: 'the email list', password: 'NEWSLETTER_PASSWORD', cookie: 'sol_news', api: '/api/newsletter-list/', probe: '/api/newsletter-list/list'},
  {name: 'the applications', password: 'APPLICATIONS_PASSWORD', cookie: 'sol_hiring', api: '/api/applications/', probe: '/api/applications/list'},
];
const ASSETS = {fetch: async () => new Response('<p>a page</p>', {headers: {'Content-Type': 'text/html; charset=utf-8'}})};
// A request that doesn't come from one of this site's own pages, each way a browser can say so
const ELSEWHERE = [
  ['no Origin', {Origin: null}], ['another site’s Origin', {Origin: 'https://example.com'}],
  ['this site over http', {Origin: 'http://sol.pizza'}], ['a Preview’s Origin', {Origin: PREVIEW}], ['Origin: null', {Origin: 'null'}],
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
  {slug: 'sous-chef', subject: 'Sous Chef', closes: null, question: 'What is your current dough spec?', question_vi: 'Công thức bột bạn đang dùng là gì?'},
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
    console[k] = (...a) => { logged.push(a.map(x => (x instanceof Error ? x.stack || x.message : String(x))).join(' ')); };
  }
  // Every word a person could have typed in these checks, to look for in the log
  const typed = new Set();
  const note = v => {
    if (typeof v === 'string') { if (v.trim().length >= 5) typed.add(v.trim()); } else if (v && typeof v === 'object') Object.values(v).forEach(note);
  };

  // A Worker of its own for each database (worker/index.js remembers where it has made its tables)
  const fresh = async () => ({worker: await load('index.js', {fresh: true}), db: d1(), dough: d1()});
  // The same for the applications: with the checks' own round of roles, and a bucket for the CVs
  const hiring = async () => ({worker: await load('index.js', {fresh: true, data: {[JOBS_FILE]: ROUND}}), db: d1(), dough: d1(), cvs: bucket()});
  const env = (w, more = {}) => ({ASSETS, PEOPLE_DB: w.db, DOUGH_DB: w.dough, ...(w.cvs ? {CVS: w.cvs} : {}), ...more});
  const rows = (db, sql, ...args) => db.sqlite.prepare(sql).all(...args).map(r => ({...r}));

  // Cloudflare R2, as far as the Worker uses it, in memory: put, get, delete (one name or
  // several) and list. files is what it holds, for a check to look inside; broken makes
  // every call fail, with an error whose own sentence names the file.
  function bucket() {
    const files = new Map();
    const b = {
      files, broken: false,
      reach(what) { if (b.broken) throw new Error('R2: could not reach the bucket for ' + what + ' (10001)'); },
      async put(key, value, options = {}) {
        b.reach(key);
        files.set(key, {bytes: new Uint8Array(value), type: (options.httpMetadata || {}).contentType || '', uploaded: new Date(Date.now())});
      },
      async get(key) {
        b.reach(key);
        const f = files.get(key);
        return f ? {body: new Blob([f.bytes]).stream(), size: f.bytes.length} : null;
      },
      async delete(keys) {
        b.reach(keys);
        for (const key of [].concat(keys)) files.delete(key);
      },
      async list({limit = 1000, cursor} = {}) {
        b.reach('its list');
        const all = [...files.keys()].sort(), from = Number(cursor) || 0, more = from + limit < all.length;
        return {objects: all.slice(from, from + limit).map(key => ({key, size: files.get(key).bytes.length, uploaded: files.get(key).uploaded})),
          truncated: more, cursor: more ? String(from + limit) : undefined};
      },
    };
    return b;
  }
  // A database that fails, with an error whose own sentence quotes what it was given
  const failing = word => ({prepare: () => { throw new Error('D1_ERROR: near "' + word + '": syntax error'); },
    batch: async () => { throw new Error('D1_ERROR: ' + word); }});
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
         'the email list’s, the applications’ and the site’s' + (wrong.concat(opens).length ? '\n         ' + wrong.concat(opens).join('\n         ') : ''));
      // Even two sections given the same password by mistake don't share a sign-in
      const same = env(w, {...PASSWORDS, NEWSLETTER_PASSWORD: PASSWORDS.BACKOFFICE_PASSWORD});
      const office = (await signIn(w, SECTIONS[1], PASSWORDS.BACKOFFICE_PASSWORD, same)).split('=')[1];
      const borrowed = await ask(w, '/api/newsletter-list/list', {method: 'GET', env: same, headers: {Cookie: 'sol_news=' + office}});
      const forged = await ask(w, '/api/newsletter-list/list', {method: 'GET', env: e, headers: {Cookie: 'sol_news=9999999999.' + '0'.repeat(64)}});
      const unset = await ask(w, '/api/newsletter-list/list', {method: 'GET', env: env(w), headers: {Cookie: 'sol_news=' + cookies.sol_news}});
      // (and the same between the two pages that share a database)
      const twins = env(w, {...PASSWORDS, APPLICATIONS_PASSWORD: PASSWORDS.NEWSLETTER_PASSWORD});
      const lent = await ask(w, '/api/applications/list', {method: 'GET', env: twins, headers: {Cookie: 'sol_hiring=' + cookies.sol_news}});
      ok(office && borrowed.status === 401 && lent.status === 401 && forged.status === 401 && unset.status === 401,
         'nor does the back office’s cookie open the list if the two were ever given the same password, nor the list’s the applications; a made-up ' +
         'cookie doesn’t, and with no NEWSLETTER_PASSWORD set nothing does');
      // (a right password clears its connection's wrong tries: what is left are those after it)
      const tries = rows(w.db, 'SELECT ip FROM newsletter_login_failures'), theirs = rows(w.db, 'SELECT ip FROM applications_login_failures');
      const tables = db => rows(db, "SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%login_failures' ORDER BY name").map(x => x.name);
      const peoples = tables(w.db), kitchens = tables(w.dough);
      ok(tries.length === 2 && theirs.length === 1 && tries.concat(theirs).every(x => x.ip === B) &&
         peoples.join() === 'applications_login_failures,newsletter_login_failures' && kitchens.join() === 'backoffice_login_failures,dough_login_failures' &&
         !rows(w.dough, "SELECT name FROM sqlite_master WHERE name LIKE 'newsletter%' OR name LIKE 'appl%'").length,
         'the wrong tries at its sign-in are counted in its own database, with the applications’, and the other sections’ in the kitchen’s, as before (' +
         peoples.join(', ') + '; there: ' + kitchens.join(', ') + ')');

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
      ok(logged.join('\n') === 'nightly: 0 applications deleted, 0 with a CV; 0 CVs with no application deleted\nnightly: 1 email-list rows deleted, a year after leaving',
         'the log gets how many went, never who (' + logged.join(' | ') + ')');
      logged.length = 0;
      await w.worker.scheduled({cron: '0 20 * * *', scheduledTime: Date.now()}, {ASSETS});
      const broken = {prepare: () => { throw new Error('D1_ERROR: long-gone@example.com'); }, batch: async () => { throw new Error('D1_ERROR: long-gone@example.com'); }};
      await (await load('index.js', {fresh: true})).scheduled({}, {ASSETS, PEOPLE_DB: broken});
      ok(logged.join('\n') === 'nightly: Error D1_ERROR', 'with no database (a Preview) it does nothing; with one that fails, the log has the error’s kind and no more (' +
         logged.join(' | ') + ')');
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
      for (const email of ['lan@', 'lan@example', 'nguyễn@example.com', '=cmd@example.com', 7, null, ['lan@example.com']]) {
        await wrong('the email address ' + JSON.stringify(email), {email}, 'email');
      }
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
      const r = await apply(w, {id: id.toUpperCase(), lang: 'vi', name: '  Nguyễn' + UNSEEN + '  Thị\nLan ' + TURNED, phone: ' 0912\t345 678 ',
        email: ' Lan.Nguyen@Example.com ', start: 'Sau Tết' + BELL, answer: 'Khoảng 180 bánh.\r\nLò củi.' + BREAK.repeat(4) + 'Mặt lò 430 độ.  ',
        jobs: 'Bếp pizza, 2 năm.\n\n\n\nPhụ bếp, 1 năm.', keep: true});
      const {id: rowId, ref, request_id: requestId, ...kept} = rows(w.db, 'SELECT * FROM applications WHERE request_id = ?', id)[0] || {};
      const want = {role: 'pizza-chef', lang: 'vi', name: 'Nguyễn Thị Lan', phone: '0912 345 678', email: 'lan.nguyen@example.com', start: 'Sau Tết',
        question: ROUND.roles[0].question_vi, answer: 'Khoảng 180 bánh.\nLò củi.\n\nMặt lò 430 độ.', jobs: 'Bếp pizza, 2 năm.\n\nPhụ bếp, 1 năm.', keep: 1,
        received_at: '2027-02-01T03:00:00.000Z', cv_until: null, cv_type: '', cv_bytes: 0, replied_at: null, delete_on: '2028-01-31'};
      const same = Object.keys(want).length === Object.keys(kept).length && Object.keys(want).every(k => kept[k] === want[k]);
      ok(r.status === 200 && r.text === '{"ok":true}' && /^[0-9a-f]{32}$/.test(ref || '') && rowId > 0 && requestId === id && same,
         'what is kept is what was typed and nothing more: single spaces, the answer’s own line breaks, the address in lower case, nothing unseen, the ' +
         'question as it was asked in their language, the tick as ticked, and the day it will be deleted, 364 days on' +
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
      const one = application({cv: true, jobs: ''});
      const first = await apply(w, {}, {body: one, ip: A});
      const again = await apply(w, {}, {body: one, ip: A});
      const changed = await apply(w, {}, {body: {...one, name: 'Somebody Else'}, ip: B});
      const names = rows(w.db, 'SELECT name FROM applications').map(x => x.name);
      ok(first.status === 200 && /^[0-9a-f]{32}$/.test(first.out.ref || '') && again.text === first.text && changed.text === first.text &&
         names.join() === one.name && rows(w.db, 'SELECT COUNT(*) AS n FROM apply_sends')[0].n === 1,
         'a second tap, or a retry after the answer was lost on the way, saves nothing more and gets the first one’s answer, with the same address for ' +
         'the CV; and it doesn’t count towards the limit (' + names.length + ' row)');
      const two = application();
      const both = await Promise.all([apply(w, {}, {body: two}), apply(w, {}, {body: two})]);
      ok(both.every(x => x.status === 200 && x.text === '{"ok":true}') && count(w) === 2, 'two taps at the same moment: one row, and both are told it is in (' + count(w) + ' rows)');
      const other = await apply(w, {});
      ok(other.status === 200 && count(w) === 3, 'another application, with an id of its own, is another row');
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
      r = await apply(w, {}, {host: 'https://sol-pizza.example.workers.dev'});
      ok(r.status === 200 && r.out.dry_run === undefined && count(w) === 1,
         'the Worker’s own workers.dev address has the database: there an application is saved, as on sol.pizza (a dry run is for no database, not for the address)');
      logged.length = 0;
      const w2 = {worker: await load('index.js', {fresh: true, data: {[JOBS_FILE]: ROUND}})};
      r = await ask(w2, '/api/apply', {body: application({name: 'Broken Database'}), env: {ASSETS, PEOPLE_DB: failing('Broken Database')}});
      ok(r.status === 500 && r.text === '{"error":"server"}' && logged.join('\n') === 'error at /api/apply: Error D1_ERROR',
         'a database that fails: 500, never “saved”, and the log has the error’s kind, not its sentence (' + logged.join(' | ') + ')');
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
      ok(next[200] === 1 && kept.every(row => row.at > Date.now() / 1000 - 86400) && kept.length === 11,
         'a day after the first ones it goes again, and every row over a day old has gone, both connections’ (' + kept.length + ' left of 31)');
      ok(kept.every(row => Object.keys(row).join() === 'ip,at') && !/Lan|0912|Tết/.test(JSON.stringify(kept)),
         'what the limit keeps is the connection’s address and the time, and nothing of the application: ' + JSON.stringify(kept[kept.length - 1]));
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
      at('2027-02-01T03:00:00Z');
      const out = await apply(w, {role: 'steward'});
      const none = await apply(w, {role: 'head-chef'});
      ok(out.status === 409 && out.out.error === 'closed' && none.status === 400 && none.out.field === 'role' && count(w) === 5,
         'a role sitting the round out is answered as closed, and a role the round doesn’t have is no application at all');
      // And the round as it stands, by today's clock: build/jobs-data.json itself
      Date.now = realNow;
      const live = await fresh(), NOW = require('../' + JOBS_FILE);
      const closes = role => (!('closes' in role) ? Date.parse(NOW.round.closes) : role.closes === null ? null : Date.parse(role.closes));
      const open = role => role.listed !== false && (closes(role) === null || Date.now() <= closes(role) + 3600e3);
      const off = [];
      for (const role of NOW.roles) {
        const r = await apply(live, {role: role.slug});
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
           {slug: 'pizza-chef', title: 'Pizza Chef', open: true, count: 4, waiting: 4}, {slug: 'sous-chef', title: 'Sous Chef', open: true, count: 2, waiting: 2},
           {slug: 'line-cook', title: 'Line Cook', open: true, count: 1, waiting: 1}, {slug: 'host', title: 'Host', open: false, count: 1, waiting: 1}]),
         'signed in: the applications, newest first, how many wait for a reply (' + all.waiting + ' of ' + all.total + '), and the roles: this round’s in its order, then ' +
         'any other that still has applications');
      const a1 = all.applications[6];
      const want = {role: 'pizza-chef', title: 'Pizza Chef', lang: 'vi', name: 'Applicant 1', phone: '0912 345 678', email: '', start: 'Sau Tết',
        question: ROUND.roles[0].question_vi, answer: 'Khoảng 180 bánh, lò củi, mặt lò 430 độ.', jobs: '', keep: false, received_at: '2027-02-01T03:00:00.000Z',
        replied_at: null, delete_on: '2028-01-31', cv: 'pdf', cv_bytes: PDF.length, cv_coming: false};
      ok(Object.keys(a1).join() === 'id,' + Object.keys(want).join() && Object.keys(want).every(k => a1[k] === want[k]) && all.applications[4].keep === true,
         'each one as it was sent: the name, the role, when it came, the phone, the email address, the start, the question and the answer, the jobs, the CV’s ' +
         'kind and size, whether the box was ticked, and the day it will be deleted; never the address its CV was sent to');
      r = await get('list?role=sous-chef');
      const none = await get('list?role=steward');
      ok(r.out.applications.map(a => a.name).join() === 'Applicant 6,Applicant 2' && r.out.total === 8 && none.status === 200 && none.out.applications.length === 0,
         'one role’s at a time: the Sous Chef’s two, and none for a role nobody applied for');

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
    }

    print('Every night: what is due is deleted');
    {
      const w = await hiring();
      const night = e => w.worker.scheduled({cron: '0 20 * * *', scheduledTime: Date.now()}, e || env(w));
      at('2027-03-11T20:00:00Z');            // 03:00 on 12 March in Hanoi
      logged.length = 0;
      await night();
      ok(logged.join('\n') === 'nightly: 0 applications deleted, 0 with a CV; 0 CVs with no application deleted\nnightly: 0 email-list rows deleted, a year after leaving',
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
      const sends = rows(w.db, 'SELECT at FROM apply_sends').map(x => s - x.at), tries = rows(w.db, 'SELECT at FROM applications_login_failures').map(x => s - x.at);
      ok(sends.join() === '3600' && tries.join() === '60', 'and what the limits kept over a day ago');

      // A night without the bucket, and a night it can't be reached
      seed('due, with a CV', '2027-03-12', {cv: true});
      seed('due, without one', '2027-03-12');
      logged.length = 0;
      await night(env(w, {CVS: undefined}));
      const held = names();
      const said = logged.join('\n');
      w.cvs.broken = true;
      logged.length = 0;
      await night();
      const down = names() + ' / ' + logged.join(' | ');
      w.cvs.broken = false;
      await night();
      ok(held === 'due tomorrow, kept for 12 months, still running, due, with a CV' &&
         said === 'nightly: 1 applications deleted, 0 with a CV; 0 CVs with no application deleted\n' +
           'nightly: 1 applications are due but have a CV, and there is no bucket (CVS) to delete it from\nnightly: 0 email-list rows deleted, a year after leaving' &&
         down === held + ' / nightly: the applications: Error | nightly: 0 email-list rows deleted, a year after leaving' &&
         names() === 'due tomorrow, kept for 12 months, still running',
         'with no bucket, or one that can’t be reached, an application with a CV waits for the next night rather than leave its CV behind, the log says so, and ' +
         'the email list is still tidied');
      at('2028-02-01T20:00:00Z');
      await night();
      ok(names() === '' && [...w.cvs.files.keys()].join() === 'notes.txt', 'nothing stays past its day: a year on, every one of them is gone, each CV with it');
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
      await apply(w, {role: 'sous-chef'}, {env: e});
      w.db.sqlite.prepare("UPDATE applications SET replied_at = '2027-02-01T03:00:00.000Z' WHERE role = 'sous-chef'").run();
      await apply(w, {role: 'line-cook'}, {env: e});
      const texts = calls.slice(1).map(c => JSON.parse(c.init.body).text);
      ok(texts.join('\n') === line('Sous Chef', 2) + '\n' + line('Line Cook', 2),
         'it has the role and how many wait for a reply, and nothing else; the same application sent again is not announced again (' + texts.join(' | ') + ')');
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
      await staff(oldest + '/cv', {method: 'GET', binary: true});
      h.cvs.broken = true;
      await staff(String(oldest), {method: 'DELETE'});
      await h.worker.scheduled({}, he);
      h.cvs.broken = false;
      await staff(String(oldest), {method: 'DELETE'});
      const h2 = {worker: await load('index.js', {fresh: true, data: {[JOBS_FILE]: ROUND}})};
      const he2 = {ASSETS, PEOPLE_DB: failing('typed-in-error Trần Thị Bình'), CVS: h.cvs, ...PASSWORDS};
      await ask(h2, '/api/apply', {body: application(person), env: he2});
      await ask(h2, '/api/apply/' + '0'.repeat(32) + '/cv', {method: 'PUT', bytes: PDF, env: he2});
      await ask(h2, '/api/applications/list', {method: 'GET', env: he2, headers: mine});
      await h2.worker.scheduled({}, he2);
      at('2028-03-01T20:00:00Z');
      await h.worker.scheduled({}, he);

      const all = logged.join('\n');
      const found = [...typed].filter(word => all.includes(word));
      const posted = calls.map(c => String(c.init.body)).join('\n');
      const inChat = /typed-|@example\.com|Bình|0987/.test(posted) || Object.values(person).some(v => posted.includes(v));
      ok(logged.length >= 12 && !found.length && !/@example\.com|typed-/.test(all) && calls.length === 10 && !inChat,
         'through ' + typed.size + ' things typed in these checks (addresses, pages, names, numbers, answers, the trap, broken JSON, a file), with refusals, ' +
         'the limits, a bucket and a database that fail and Google Chat saying no: the log has ' + logged.length + ' lines and none of them, nor have the ' +
         calls.length + ' lines for Google Chat (' + (found.length ? 'FOUND ' + found.slice(0, 3).join(', ') : [...new Set(logged)].join(' | ')) + ')');
    }
  } finally {
    Date.now = realNow;
    globalThis.fetch = realFetch;
    for (const k of Object.keys(real)) console[k] = real[k];
  }

  print('The configuration');
  {
    // wrangler.jsonc as the Worker is deployed with it (its comments are whole lines), and
    // gen.py's switch for the CV box
    const config = JSON.parse(fs.readFileSync(path.join(ROOT, 'wrangler.jsonc'), 'utf8').replace(/^\s*\/\/.*$/gm, ''));
    const cvBox = /^CV_UPLOAD *= *True\b/m.test(fs.readFileSync(path.join(ROOT, 'build', 'gen.py'), 'utf8'));
    const how = ' (NOT YET. README-DEPLOY.md, “What people send us”, has the command and the lines to add to wrangler.jsonc)';
    const db = (config.d1_databases || []).find(x => x.binding === 'PEOPLE_DB');
    ok(!!db && db.database_name === 'sol-people' && /^[0-9a-f]{8}-[0-9a-f-]{27}$/.test(db.database_id || ''),
       'the database the forms save to is bound: PEOPLE_DB is sol-people, with its id' +
       (db ? '' : how + '. Until it is, sol.pizza answers both forms with “that didn’t go through”'));
    const cvs = (config.r2_buckets || []).find(x => x.binding === 'CVS');
    if (cvBox) {
      ok(!!cvs && cvs.bucket_name === 'sol-cvs', 'the form has a box for a CV (CV_UPLOAD in build/gen.py), and the bucket the CVs go to is bound: CVS is sol-cvs' +
         (cvs ? '' : how + '. Until it is, an application is saved without its CV, and its sender is asked to email it'));
    } else {
      ok(true, 'the form has no box for a CV (CV_UPLOAD is off in build/gen.py), so it needs no bucket' + (cvs ? ' (one is bound all the same)' : ''));
    }
    ok(((config.triggers || {}).crons || []).join() === '0 20 * * *', 'the nightly deletion runs at 20:00 UTC, which is 03:00 in Hanoi (triggers)');
    ok(JSON.stringify(config.previews) === '{}', 'a Preview is given nothing: no database, no bucket, no password (previews is empty)');
    // run_worker_first: the addresses that run the Worker (/* is all of them), but those with a !.
    // A form's address, or a page behind a password, that didn't run it would be served without
    // the Worker: no form, and no password
    const first = (config.assets || {}).run_worker_first || [];
    const fits = (pattern, p) => (pattern.endsWith('/*') ? p.startsWith(pattern.slice(0, -1)) : p === pattern);
    const runs = p => first.some(x => !x.startsWith('!') && fits(x, p)) && !first.some(x => x.startsWith('!') && fits(x.slice(1), p));
    const ours = ['/api/newsletter', '/api/apply', '/api/apply/' + '0'.repeat(32) + '/cv', '/api/newsletter-list/list', '/api/applications/list',
      '/newsletter-list', '/newsletter-list/', '/newsletter-list/login/', '/applications', '/applications/', '/applications/login/'];
    ok(ours.every(runs) && !runs('/jobs/pizza-chef/') && !runs('/assets/apply.js'),
       'the forms’ addresses and the two pages behind their passwords run the Worker, while the careers pages and their files skip it (run_worker_first)' +
       (ours.every(runs) ? '' : ' (' + ours.filter(p => !runs(p)).join(', ') + ')'));
  }

  print(failures ? '\n' + failures + ' failed' : '\nall good');
  process.exit(failures ? 1 : 0);
}

main().catch(err => { console.error(err); process.exit(1); });
