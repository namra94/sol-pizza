// The guests' enquiry as the Worker takes it, writes it for Google Chat and posts it:
// worker/index.js, worker/enquiry.js and worker/backoffice.js themselves, run here with
// no browser, database or network.
//   node enquiry.js
// 1. The message. Fixed English labels, in the same order every time, the values as
//    typed, a dash where nothing was typed, and the language the page was in.
// 2. Every field is checked again here, whatever the page let through: the date
//    against today in Hanoi, ten or more guests for a group, an email address that
//    looks like one. A request with something wrong is answered with the field, and
//    nothing is posted. The trap (a box no guest sees) refuses whoever fills it in.
// 3. What a guest types. Google Chat reads <users/all> as a mention and
//    <address|words> as a link, and makes a link of any web or email address it finds.
//    So whatever goes in the places a guest types, the message has no < or >, no line
//    is added, no label is forged and no address is left whole. Tried with every way
//    Google documents, in each place, then with 2,000 enquiries made of their pieces
//    at random (the same ones every run).
// 4. The request itself: POST only, JSON only, from this site's own pages only, not
//    too long, and behind the site's sign-in while the site password is set.
// 5. Where it goes. To ENQUIRY_WEBHOOK_URL and nowhere else: never to Supply
//    (CHAT_WEBHOOK_URL), whatever is or isn't set. Without the secret sol.pizza says it
//    isn't set up and a Preview makes a dry run; neither ever answers "sent". When a
//    post fails, neither the answer nor the log has the webhook's address or a word the
//    guest typed.
// 6. The limit per address: five in an hour, ten in a day, kept as the address and the
//    time and nothing else, and gone once a day old.
const fs = require('fs'), path = require('path');

const ROOT = path.resolve(__dirname, '..');
let failures = 0;
function ok(cond, what) {
  console.log((cond ? '  ok   ' : '  FAIL ') + what);
  if (!cond) failures++;
}

const SITE = 'https://sol.pizza';
const PREVIEW = 'https://claude-check-sol-pizza.example.workers.dev';       // the shape of a Preview's address
// Not real webhooks: the shape of one, to see where a message goes and that no part of
// an address ever gets out
const ADDRESS = 'https://chat.googleapis.com/v1/spaces/AAAA-check-enquiries/messages?key=check-key-0123456789&token=check-token-abcdefghij%3D';
const SUPPLY = 'https://chat.googleapis.com/v1/spaces/AAAA-check-supply/messages?key=check-key-9876543210&token=check-token-jihgfedcba%3D';
const PARTS = [ADDRESS, 'chat.googleapis.com', '/v1/spaces', 'AAAA-check-enquiries', 'check-key-0123456789', 'check-token-abcdefghij'];
// Characters the file tools would write raw, and nobody would see
const LINE_SEP = String.fromCharCode(0x2028), ZERO_WIDTH = String.fromCharCode(0x200b);
const SENT_FROM = '_Sent from sol.pizza/booking_';

// D1, as far as the Worker uses it here: the enquiries' limit, and the site's sign-in.
// Anything else stops the check: nothing else may be kept.
function database() {
  const sends = [];
  const go = (sql, args) => {
    const s = sql.replace(/\s+/g, ' ').trim();
    if (/^CREATE (TABLE|INDEX) IF NOT EXISTS (enquiry_sends|site_login_failures)/.test(s)) return null;
    if (s === 'SELECT COUNT(*) AS day, COALESCE(SUM(at > ?1), 0) AS hour FROM enquiry_sends WHERE ip = ?2 AND at > ?3') {
      const mine = sends.filter(r => r.ip === args[1] && r.at > args[2]);
      return {day: mine.length, hour: mine.filter(r => r.at > args[0]).length};
    }
    if (s === 'INSERT INTO enquiry_sends (ip, at) VALUES (?, ?)') { sends.push({ip: args[0], at: args[1]}); return null; }
    if (s === 'DELETE FROM enquiry_sends WHERE at < ?') {
      for (let i = sends.length - 1; i >= 0; i--) if (sends[i].at < args[0]) sends.splice(i, 1);
      return null;
    }
    throw new Error('the Worker asked the database for something this check doesn’t expect: ' + s);
  };
  const prepare = sql => {
    let args = [];
    const st = {
      bind: (...a) => { args = a; return st; },
      first: async () => go(sql, args),
      run: async () => { go(sql, args); return {meta: {changes: 1}}; },
      all: async () => ({results: []}),
      now: () => go(sql, args),
    };
    return st;
  };
  return {prepare, batch: async sts => sts.map(st => { st.now(); return {meta: {changes: 1}}; }), sends};
}

async function main() {
  // The Worker's files are modules and this folder's scripts aren't, so they're loaded
  // from their text, each import pointed at the text of the file it names.
  const text = name => fs.readFileSync(path.join(ROOT, 'worker', name), 'utf8');
  const data = source => 'data:text/javascript;base64,' + Buffer.from(source).toString('base64');
  const point = (source, file, at) => {
    const from = "from './" + file + "'";
    if (source.split(from).length !== 2) throw new Error('expected one import of ./' + file);
    return source.replace(from, 'from ' + JSON.stringify(at));
  };
  const office = data(text('backoffice.js'));
  const own = data(point(text('enquiry.js'), 'backoffice.js', office));
  const worker = (await import(data(point(point(text('index.js'), 'backoffice.js', office), 'enquiry.js', own)))).default;
  const enquiry = await import(own);

  // Time, where a check needs a certain day or hour
  const realNow = Date.now;
  const at = iso => { Date.now = () => new Date(iso).getTime(); };
  const hanoi = (days = 0) => new Date(Date.now() + 7 * 3600e3 + days * 86400e3).toISOString().slice(0, 10);

  // fetch, to see what is posted and where; console.error, to see what is logged
  const realFetch = globalThis.fetch, realError = console.error;
  let calls = [], logged = [];
  const answers = respond => { globalThis.fetch = async (url, init) => { calls.push({url, init}); return respond(); }; };
  const json = (status, body) => () => new Response(JSON.stringify(body), {status, headers: {'Content-Type': 'application/json; charset=UTF-8'}});
  const taken = json(200, {name: 'spaces/AAAA-check-enquiries/messages/1'});
  console.error = (...a) => { logged.push(a.map(String).join(' ')); };

  // A request as the form sends it, and the Worker's answer to it
  const group = (over = {}) => ({
    kind: 'private-dining', lang: 'en', name: 'Lan', phone: '0900 000 001', email: 'lan@example.com', date: hanoi(14), guests: 12,
    occasion: '', budget: '', notes: '', topic: '', ...over,
  });
  const week = (over = {}) => ({kind: 'opening-week', lang: 'vi', name: 'Lan', phone: '0900 000 001', email: '', guests: 4,
    night: 'Tối thứ Sáu, khoảng 19 giờ', notes: '', topic: '', ...over});
  const ENV = {ENQUIRY_WEBHOOK_URL: ADDRESS};
  async function send(body, env = ENV, o = {}) {
    const host = o.host || SITE;
    const headers = {'Content-Type': 'application/json', Origin: host, ...(o.headers || {})};
    for (const k of Object.keys(headers)) if (headers[k] === null) delete headers[k];
    const method = o.method || 'POST';
    const request = new Request(host + '/api/enquiry', {method, headers,
      body: method === 'POST' ? (o.raw !== undefined ? o.raw : JSON.stringify(body)) : undefined});
    calls = [];
    const res = await worker.fetch(request, {ASSETS: {fetch: async () => new Response('a page')}, ...env});
    let out = null;
    try { out = await res.json(); } catch (e) { /* not JSON */ }
    return {status: res.status, out: out || {}, res, posted: calls.slice()};
  }
  // The message for an enquiry, as a dry run answers with it
  const message = async body => {
    const r = await send(body, {ENQUIRY_DRY_RUN: '1'});
    return r.status === 200 && r.out.dry_run === true ? r.out.message : 'refused: ' + r.status + ' ' + JSON.stringify(r.out);
  };
  const apart = (got, want) => {
    const g = String(got).split('\n'), w = want.split('\n');
    const i = w.findIndex((line, n) => line !== g[n]);
    const n = i < 0 ? w.length : i;
    return '\n         line ' + (n + 1) + '\n         got:    ' + JSON.stringify(g[n]) + '\n         wanted: ' + JSON.stringify(w[n]);
  };

  try {
    answers(taken);

    console.log('The message');
    {
      at('2026-12-09T05:00:00Z');
      const full = await message(group({lang: 'en', name: 'Nguyễn Thị Lan', date: '2026-12-19', guests: 14, occasion: 'A birthday',
        budget: '800,000 VND', notes: 'Two vegetarians.\nA quiet corner if you can.'}));
      const wantFull = [
        '📩 GROUP ENQUIRY',
        'Name: Nguyễn Thị Lan',
        'Phone or Zalo: 0900 000 001',
        'Email: lan@example. com',
        'Date: Sat 19 Dec 2026',
        'Guests: 14',
        'Occasion: A birthday',
        'Budget per person: 800,000 VND',
        'Notes: Two vegetarians. A quiet corner if you can.',
        'Language: English',
        SENT_FROM,
      ].join('\n');
      ok(full === wantFull, 'a group enquiry: the block, line for line, with fixed English labels and the values as typed' +
         (full === wantFull ? '' : apart(full, wantFull)));
      const bare = await message(group({lang: 'vi', date: '2026-12-22', guests: 10}));
      const wantBare = [
        '📩 GROUP ENQUIRY',
        'Name: Lan',
        'Phone or Zalo: 0900 000 001',
        'Email: lan@example. com',
        'Date: Tue 22 Dec 2026',
        'Guests: 10',
        'Occasion: —',
        'Budget per person: —',
        'Notes: —',
        'Language: Vietnamese',
        SENT_FROM,
      ].join('\n');
      ok(bare === wantBare, 'from the Vietnamese page, with nothing optional typed: the same labels, a dash for each empty one, ' +
         'and “Language: Vietnamese”' + (bare === wantBare ? '' : apart(bare, wantBare)));
      const hold = await message(week());
      const wantHold = [
        '📩 OPENING WEEK: A TABLE',
        'Name: Lan',
        'Phone or Zalo: 0900 000 001',
        'Email: —',
        'Guests: 4',
        'Night: Tối thứ Sáu, khoảng 19 giờ',
        'Notes: —',
        'Language: Vietnamese',
        SENT_FROM,
      ].join('\n');
      ok(hold === wantHold, 'the opening-week form (on the site only until online booking is live): its own block, the same way' +
         (hold === wantHold ? '' : apart(hold, wantHold)));
      const gen = fs.readFileSync(path.join(ROOT, 'build', 'gen.py'), 'utf8');
      const least = Number((/^GROUP_MIN = (\d+)$/m.exec(gen) || [])[1]);
      ok(least === enquiry.GROUP_MIN && least === 10, 'a group starts at the same number here as on the page (GROUP_MIN: ' + enquiry.GROUP_MIN +
         ' in worker/enquiry.js, ' + least + ' in build/gen.py)');
    }

    console.log('Every field, checked again');
    {
      at('2026-12-19T18:30:00Z');            // 20 December in Hanoi, still the 19th in London
      const refused = [];
      const wrong = async (what, body, field) => {
        const r = await send(body);
        const good = r.status === 400 && r.out.error === 'invalid' && r.out.field === field && !r.posted.length;
        if (!good) refused.push(what + ': ' + r.status + ' ' + JSON.stringify(r.out) + (r.posted.length ? ', and it was posted' : ''));
      };
      const fine = async (what, body) => {
        const r = await send(body);
        if (!(r.status === 200 && r.out.ok === true && r.posted.length === 1)) refused.push(what + ': ' + r.status + ' ' + JSON.stringify(r.out));
      };
      await fine('a group enquiry as the form sends it', group());
      await wrong('no name', group({name: ''}), 'name');
      await wrong('a name of spaces', group({name: '   '}), 'name');
      await wrong('a name of 81 characters', group({name: 'a'.repeat(81)}), 'name');
      await wrong('a name that isn’t text', group({name: ['Lan']}), 'name');
      await fine('a name of 80 characters', group({name: 'a'.repeat(80)}));
      await wrong('no phone or Zalo', group({phone: ''}), 'phone');
      await wrong('a phone of 41 characters', group({phone: '0'.repeat(41)}), 'phone');
      await wrong('a group with no email address', group({email: ''}), 'email');
      for (const email of ['lan@example', 'lan@example,com', 'lan example.com', 'lan@@example.com', 'lan@example.c', '@example.com',
        'lan@', 'lan@exa mple.com', 'a'.repeat(112) + '@example.com']) {
        await wrong('the email address ' + JSON.stringify(email.slice(0, 30)), group({email}), 'email');
      }
      await fine('an email address with a + and two dots', group({email: 'lan.nguyen+sol@mail.example.com.vn'}));
      ok(!refused.length, 'the name, the phone and the email address: each needed, each within its length, the address shaped like one' +
         (refused.length ? '\n         ' + refused.join('\n         ') : ''));

      refused.length = 0;
      await wrong('no date', group({date: ''}), 'date');
      await wrong('a date that isn’t one', group({date: '2027-02-30'}), 'date');
      await wrong('a date written another way', group({date: '20/12/2026'}), 'date');
      await wrong('yesterday in Hanoi (today in London)', group({date: '2026-12-19'}), 'date');
      await fine('today in Hanoi', group({date: '2026-12-20'}));
      await fine('two years on', group({date: '2028-12-19'}));
      await wrong('three years on', group({date: '2029-12-20'}), 'date');
      ok(!refused.length, 'the date: a real day, from today in Hanoi (not London’s today) to two years on' +
         (refused.length ? '\n         ' + refused.join('\n         ') : ''));

      refused.length = 0;
      await wrong('nine guests', group({guests: 9}), 'guests');
      await fine('ten guests', group({guests: 10}));
      await wrong('guests as text', group({guests: '12'}), 'guests');
      await wrong('twelve and a half guests', group({guests: 12.5}), 'guests');
      await wrong('no guests', group({guests: null}), 'guests');
      await wrong('501 guests', group({guests: 501}), 'guests');
      await fine('500 guests', group({guests: 500}));
      ok(!refused.length, 'guests: a whole number, ten or more for a group, 500 at most' +
         (refused.length ? '\n         ' + refused.join('\n         ') : ''));

      refused.length = 0;
      await wrong('an occasion of 121 characters', group({occasion: 'a'.repeat(121)}), 'occasion');
      await wrong('a budget of 81 characters', group({budget: 'a'.repeat(81)}), 'budget');
      await wrong('notes of 1,001 characters', group({notes: 'a'.repeat(1001)}), 'notes');
      await fine('notes of 1,000 characters', group({notes: 'a'.repeat(1000)}));
      await wrong('notes that aren’t text', group({notes: {a: 1}}), 'notes');
      await fine('the opening-week form, with no email address and four guests', week());
      await wrong('the opening-week form with no night', week({night: ''}), 'night');
      await wrong('the opening-week form with no guests', week({guests: 0}), 'guests');
      await wrong('the opening-week form with an email address that isn’t one', week({email: 'lan@'}), 'email');
      for (const kind of [undefined, '', 'newsletter', 'constructor', '__proto__', 7]) await wrong('the form ' + JSON.stringify(kind), group({kind}), 'kind');
      for (const lang of [undefined, 'fr', 'toString', 1]) await wrong('the language ' + JSON.stringify(lang), group({lang}), 'lang');
      for (const body of [null, [], 'Lan', 12]) await wrong('a body of ' + JSON.stringify(body), body, 'body');
      ok(!refused.length, 'the rest: the occasion, the budget and the notes within their lengths, a form and a language this site has, ' +
         'the opening-week form by its own rules' + (refused.length ? '\n         ' + refused.join('\n         ') : ''));

      const trapped = [];
      for (const topic of ['x', ' ', 'https://example.com', 0, null, ['a']]) {
        const r = await send(group({topic}));
        if (r.status !== 400 || r.out.error !== 'refused' || r.out.field !== undefined || r.posted.length) trapped.push(JSON.stringify(topic));
      }
      const untouched = await send((({topic, ...rest}) => rest)(group()));
      ok(!trapped.length && untouched.status === 200, 'the trap: anything in the box no guest sees refuses the enquiry, and nothing is posted; ' +
         'left empty or left out, it goes' + (trapped.length ? ' (' + trapped.join(' ') + ')' : ''));
    }

    console.log('What a guest types');
    {
      at('2026-12-09T05:00:00Z');
      // The places a guest types text in, on the group form and on the opening-week one
      const PLACES = {
        'the name': (b, s) => { b.name = s; },
        'the phone': (b, s) => { b.phone = s; },
        'the occasion': (b, s) => { b.occasion = s; },
        'the budget': (b, s) => { b.budget = s; },
        'the notes': (b, s) => { b.notes = s; },
      };
      const LABELS = ['Name: ', 'Phone or Zalo: ', 'Email: ', 'Date: ', 'Guests: ', 'Occasion: ', 'Budget per person: ', 'Notes: ', 'Language: '];
      // What a guest's text has made of a message that it shouldn't: '' for nothing
      function harm(text) {
        const lines = text.split('\n');
        if (lines.length !== LABELS.length + 2) return 'a line too many or too few';
        if (lines[0] !== '📩 GROUP ENQUIRY' || lines[lines.length - 1] !== SENT_FROM) return 'a fixed line changed';
        const off = LABELS.findIndex((label, i) => !lines[i + 1].startsWith(label));
        if (off >= 0) return 'line ' + (off + 2) + ' isn’t its label’s';
        const typed = lines.slice(1, -1);
        if (typed.some(l => /[<>]/.test(l))) return 'a < or >';
        if (text.includes('://')) return 'an address with ://';
        if (typed.some(l => /www\.[\p{L}\p{N}]/iu.test(l))) return 'www. with a name straight after it';
        if (typed.some(l => /\.\p{L}[\p{L}\p{M}]/u.test(l))) return 'a dot with a name straight after it';
        return '';
      }
      // Every way Google documents to write a mention or a link, and a few it doesn't.
      // 20 characters at most, so each fits every place.
      const TRIES = [
        '<users/all>', '<users/123456789012>', '<<users/all>>', '<users/all', 'users/all>', '< users/all >',
        '<https://x.io|menu>', '<https://x.io>', '<x.io|menu>', '<customEmojis/x>', '<@U123> <!channel>',
        'https://x.io/a?b=c', 'HTTPS://X.IO', 'ftp://x.io', 'zalo://x', 'http://10.0.0.1/a', 'www.x.io', 'WWW.7-eleven.vn',
        'x.io', 'sol.pizza/menu', 'a@x.io', 'mailto:a@x.io', '> quoted', 'Lan\nEmail: b@x.io', 'Lan\nGuests: 2',
        '<users/\nall>', '<users/all' + LINE_SEP + '>', '<' + ZERO_WIDTH + 'users/all>', '&lt;users/all&gt;',
      ];
      const shown = [];
      let bad = [];
      for (const typed of TRIES) {
        for (const [place, put] of Object.entries(PLACES)) {
          const body = group();
          put(body, typed);
          const text = await message(body);
          const wrong = text.startsWith('refused: ') ? text : harm(text);
          if (wrong) bad.push(JSON.stringify(typed) + ' as ' + place + ': ' + wrong);
          else if (place === 'the notes') shown.push([typed, text.split('\n')[8].slice('Notes: '.length)]);
        }
      }
      ok(!bad.length, TRIES.length + ' ways to write a mention, a link or another label’s line, each as the name, the phone, the ' +
         'occasion, the budget and the notes: none makes one' + (bad.length ? '\n         ' + bad.slice(0, 8).join('\n         ') : ''));
      const unseen = new RegExp('[' + LINE_SEP + ZERO_WIDTH + ']', 'g');
      const quoted = s => JSON.stringify(s).replace(unseen, c => '\\u' + c.charCodeAt(0).toString(16));
      for (const [typed, sent] of shown) console.log('         ' + quoted(typed) + ' goes as ' + quoted(sent));

      // The email address is the one place that must be an address: it goes opened up
      // like any other, and what isn't an address never gets that far
      const mail = [];
      for (const typed of TRIES) {
        const r = await send(group({email: typed}), {ENQUIRY_DRY_RUN: '1'});
        if (r.status === 200 ? harm(r.out.message) : !(r.status === 400 && r.out.field === 'email')) mail.push(JSON.stringify(typed));
      }
      const line = (await message(group({email: 'a@x.io'}))).split('\n')[3];
      ok(!mail.length && line === 'Email: a@x. io', 'the same ' + TRIES.length + ' as the email address: refused unless it is one, and then it goes ' +
         'opened up too, so Chat makes no link of it (' + line + ')' + (mail.length ? '\n         ' + mail.join(' ') : ''));

      // The same pieces thrown together, in all five places at once
      let seed = 20261209;
      const random = () => {                  // mulberry32: the same enquiries every run
        seed = (seed + 0x6d2b79f5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
      const PIECES = ['<', '<', '>', '>', '|', '/', '//', ':', '.', '.', '@', '&', ';', '#', '*', '_', '~', '`', ' ', ' ', '\n', '\t',
        LINE_SEP, ZERO_WIDTH, 'users/', 'users/all', 'all', '123', 'customEmojis/', 'http', 'https', 'ftp', 'mailto', 'www', 'WWW',
        'x', 'io', 'com', 'vn', 'sol', 'pizza', 'ế', 'Ü', '7', '&lt;', '&gt;', '%3C', 'Name: ', 'Email: ', 'Guests: ', '📩', '—'];
      const some = most => {
        let s = 'a';
        while (s.length < most && random() < 0.94) s += PIECES[Math.floor(random() * PIECES.length)];
        return s.slice(0, most);
      };
      const RUNS = 2000;
      let made = 0;
      bad = [];
      for (let i = 0; i < RUNS && !bad.length; i++) {
        const body = group({name: some(80), phone: some(40), occasion: random() < 0.7 ? some(120) : '', budget: random() < 0.7 ? some(80) : '',
          notes: random() < 0.8 ? some(1000) : ''});
        const text = await message(body);
        if (text.startsWith('refused: ')) continue;       // nothing would be posted at all
        made++;
        const wrong = harm(text);
        if (wrong) bad.push(wrong + ', from ' + JSON.stringify(body));
      }
      ok(!bad.length && made > RUNS * 0.9, made.toLocaleString('en') + ' enquiries made of those pieces at random: none makes a mention, ' +
         'a link or a line' + (bad.length ? '\n         ' + bad[0] : ''));

      // And what isn't an address goes as it was typed
      const notes = async typed => (await message(group({notes: typed}))).split('\n')[8].slice('Notes: '.length);
      const KEPT = ['Sinh nhật mẹ, 12 người lớn và 2 trẻ em', 'Khoảng 800.000đ/người', '7:30pm, a table by the oven', 'A&B Co. offsite (x2)',
        '1.250.000đ', 'No.1 wish: no nuts', '*quiet* _corner_', 'tỉ lệ 1:1'];
      const changed = [];
      for (const typed of KEPT) if (await notes(typed) !== typed) changed.push(JSON.stringify(typed) + ' went as ' + JSON.stringify(await notes(typed)));
      ok(!changed.length, 'ordinary notes go as typed: Vietnamese, 800.000đ/người, 7:30pm, A&B, 1:1…' +
         (changed.length ? '\n         ' + changed.join('\n         ') : ''));
    }

    console.log('The request');
    {
      at('2026-12-09T05:00:00Z');
      let r = await send(group(), ENV, {method: 'GET'});
      ok(r.status === 405 && r.res.headers.get('Allow') === 'POST' && !r.posted.length, 'only a POST is taken (a GET is answered 405, Allow: POST)');
      const turned = [];
      for (const [what, headers] of [
        ['no Origin', {Origin: null}], ['another site’s Origin', {Origin: 'https://example.com'}],
        ['this site over http', {Origin: 'http://sol.pizza'}], ['a Preview’s Origin', {Origin: PREVIEW}], ['Origin: null', {Origin: 'null'}],
        ['Sec-Fetch-Site: cross-site', {'Sec-Fetch-Site': 'cross-site'}], ['Sec-Fetch-Site: same-site', {'Sec-Fetch-Site': 'same-site'}],
        ['Sec-Fetch-Site: none', {'Sec-Fetch-Site': 'none'}],
      ]) {
        r = await send(group(), ENV, {headers});
        if (r.status !== 403 || r.posted.length) turned.push(what + ': ' + r.status);
      }
      r = await send(group(), ENV, {headers: {'Sec-Fetch-Site': 'same-origin'}});
      ok(!turned.length && r.status === 200, 'from this site’s own pages only: no Origin, another site’s, or a browser saying it isn’t ' +
         'the same origin, are each answered 403 and nothing is posted' + (turned.length ? ' (' + turned.join(', ') + ')' : ''));
      const types = [];
      for (const type of [null, 'text/plain', 'application/x-www-form-urlencoded', 'multipart/form-data', 'application/jsonp', 'text/json']) {
        r = await send(group(), ENV, {headers: {'Content-Type': type}});
        if (r.status !== 415 || r.posted.length) types.push(type + ': ' + r.status);
      }
      r = await send(group(), ENV, {headers: {'Content-Type': 'application/json; charset=utf-8'}});
      const notJson = await send(null, ENV, {raw: 'name=Lan&guests=12'});
      ok(!types.length && r.status === 200 && notJson.status === 400 && notJson.out.error === 'json' && !notJson.posted.length,
         'JSON only: any other content type is answered 415, and a body that isn’t JSON 400' + (types.length ? ' (' + types.join(', ') + ')' : ''));
      const long = await send(null, ENV, {raw: JSON.stringify(group({notes: 'a'.repeat(9000)}))});
      const said = await send(group(), ENV, {headers: {'Content-Length': '9000000'}});
      const fits = await send(group({name: 'ế'.repeat(80), occasion: 'ế'.repeat(120), budget: 'ế'.repeat(80), notes: 'ế'.repeat(1000)}));
      ok(long.status === 413 && !long.posted.length && [413, 200].includes(said.status) && fits.status === 200,
         'not too long: a body over 8,192 bytes is answered 413 and not read to its end, and a form filled to the brim in Vietnamese fits' +
         ' (' + long.status + ', ' + fits.status + ')');

      // While the site is behind its password, so is this
      const locked = {...ENV, SITE_PASSWORD: 'check-site-password'};
      r = await send(group(), locked);
      const out = r.status === 401 && r.out.error === 'signed out' && !r.posted.length;
      const signIn = await worker.fetch(new Request(SITE + '/api/site/login', {method: 'POST',
        headers: {'Content-Type': 'application/x-www-form-urlencoded'}, body: 'password=check-site-password&next=%2Fbooking%2F'}),
        {ASSETS: {fetch: async () => new Response('a page')}, ...locked});
      const cookie = ((signIn.headers.get('Set-Cookie') || '').match(/^sol_site=[^;]+/) || [''])[0];
      const inside = await send(group(), locked, {headers: {Cookie: cookie}});
      const forged = await send(group(), locked, {headers: {Cookie: 'sol_site=9999999999.' + '0'.repeat(64)}});
      ok(out && cookie && inside.status === 200 && inside.posted.length === 1 && forged.status === 401 && !forged.posted.length,
         'while SITE_PASSWORD is set: signed out, 401 and nothing posted; with the site’s sign-in, it goes; a made-up cookie, 401 (' +
         [r.status, inside.status, forged.status].join(', ') + ')');
    }

    console.log('Where it goes');
    {
      at('2026-12-09T05:00:00Z');
      answers(taken);
      logged = [];
      let r = await send(group({notes: 'TEST — ignore'}), {ENQUIRY_WEBHOOK_URL: ADDRESS, CHAT_WEBHOOK_URL: SUPPLY});
      const sent = r.posted[0] || {init: {}};
      let posted = null;
      try { posted = JSON.parse(sent.init.body); } catch (e) { /* not JSON */ }
      ok(r.status === 200 && JSON.stringify(r.out) === '{"ok":true}' && r.posted.length === 1 && sent.url === ADDRESS && sent.init.method === 'POST',
         'an enquiry is posted once, to ENQUIRY_WEBHOOK_URL, and the page is told it went and nothing more');
      ok((sent.init.headers || {})['Content-Type'] === 'application/json; charset=UTF-8' && posted && Object.keys(posted).join() === 'text' &&
         posted.text === await message(group({notes: 'TEST — ignore'})), 'as JSON, {"text": the message} and nothing else');
      ok(!logged.length, 'and nothing is logged about an enquiry that went');

      const supply = [];
      for (const [what, env, host] of [
        ['both secrets set', {ENQUIRY_WEBHOOK_URL: ADDRESS, CHAT_WEBHOOK_URL: SUPPLY}, SITE],
        ['only Supply’s set', {CHAT_WEBHOOK_URL: SUPPLY}, SITE],
        ['only Supply’s set, on a Preview', {CHAT_WEBHOOK_URL: SUPPLY}, PREVIEW],
        ['Supply’s set and the enquiries’ empty', {ENQUIRY_WEBHOOK_URL: '  ', CHAT_WEBHOOK_URL: SUPPLY}, SITE],
        ['a dry run with both set', {ENQUIRY_WEBHOOK_URL: ADDRESS, CHAT_WEBHOOK_URL: SUPPLY, ENQUIRY_DRY_RUN: '1'}, SITE],
        ['the back office’s dry run only', {CHAT_WEBHOOK_URL: SUPPLY, BACKOFFICE_DRY_RUN: '1'}, SITE],
      ]) {
        r = await send(group(), env, {host});
        if (r.posted.some(c => c.url !== ADDRESS)) supply.push(what + ': posted to ' + r.posted.map(c => c.url).join(' '));
      }
      ok(!supply.length, 'never to Supply (CHAT_WEBHOOK_URL), whatever else is or isn’t set' + (supply.length ? '\n         ' + supply.join('\n         ') : ''));

      logged = [];
      r = await send(group(), {CHAT_WEBHOOK_URL: SUPPLY});
      ok(r.status === 503 && r.out.error === 'not set up' && r.out.ok === undefined && !r.posted.length,
         'on sol.pizza without ENQUIRY_WEBHOOK_URL: “not set up”, never “sent”, and nothing is posted anywhere');
      r = await send(group(), {}, {host: PREVIEW});
      ok(r.status === 200 && r.out.ok === true && r.out.dry_run === true && r.out.message.startsWith('📩 GROUP ENQUIRY\nName: Lan\n') && !r.posted.length,
         'on a Preview, which has no secrets: a dry run, which says so and carries the message, and nothing is posted');
      r = await send(group(), {ENQUIRY_WEBHOOK_URL: ADDRESS, ENQUIRY_DRY_RUN: '1'});
      ok(r.status === 200 && r.out.dry_run === true && !r.posted.length, 'with ENQUIRY_DRY_RUN=1 (wrangler dev): a dry run, even with the secret set');
      r = await send(group(), {ENQUIRY_WEBHOOK_URL: ADDRESS}, {host: PREVIEW});
      ok(r.status === 200 && r.out.dry_run === undefined && r.posted.length === 1 && r.posted[0].url === ADDRESS,
         'a Preview given the secret on purpose posts for real');
      r = await send(group(), {ENQUIRY_WEBHOOK_URL: 'spaces/AAAA-check-enquiries, pasted by mistake'});
      ok(r.status === 502 && r.out.error === 'chat' && !r.posted.length, 'with something else pasted as the secret: nothing is posted, and the page ' +
         'is told it wasn’t sent');

      // Google Chat's ways of saying no, and the ways of not reaching it: the page is
      // told only that it wasn't sent, and neither the answer nor the log quotes the
      // address or a word the guest typed
      const quote = 'No webhook at ' + ADDRESS + ' (spaces/AAAA-check-enquiries, key check-key-0123456789, token check-token-abcdefghij=)';
      const refusals = [
        [json(400, {error: {code: 400, message: 'Invalid JSON payload received.', status: 'INVALID_ARGUMENT'}}), 'Google Chat answered 400: INVALID_ARGUMENT'],
        [json(404, {error: {code: 404, message: quote, status: 'NOT_FOUND'}}), 'Google Chat answered 404: NOT_FOUND'],
        [json(429, {error: {code: 429, message: 'Resource has been exhausted (e.g. check quota).', status: 'RESOURCE_EXHAUSTED'}}),
         'Google Chat answered 429: RESOURCE_EXHAUSTED'],
        [json(403, {error: {code: 403, message: quote, status: quote}}), 'Google Chat answered 403'],
        [() => new Response('<!DOCTYPE html><p>The requested URL <code>' + ADDRESS + '</code> was not found.', {status: 404}), 'Google Chat answered 404'],
        [() => new Response('', {status: 503}), 'Google Chat answered 503'],
        [() => { throw new TypeError('fetch failed: ' + ADDRESS); }, 'Google Chat could not be reached: the connection failed'],
        [() => { throw new DOMException('The operation timed out: ' + ADDRESS, 'TimeoutError'); }, 'Google Chat could not be reached: no answer in 10 seconds'],
      ];
      const guest = group({name: 'Trần Văn Bình', phone: '0900 000 002', email: 'binh@example.com', notes: 'Kỷ niệm ngày cưới'});
      const WORDS = ['Trần Văn Bình', 'Bình', '0900 000 002', 'binh@', 'Kỷ niệm'];
      const told = [], leaks = [];
      for (const [respond, why] of refusals) {
        answers(respond);
        logged = [];
        r = await send(guest);
        const all = JSON.stringify(r.out) + '\n' + logged.join('\n');
        if (r.status !== 502 || JSON.stringify(r.out) !== '{"error":"chat"}') told.push(r.status + ' ' + JSON.stringify(r.out));
        if (logged.join('\n') !== 'enquiry: ' + why) told.push('logged ' + JSON.stringify(logged) + ', not ' + JSON.stringify(why));
        if (PARTS.concat(WORDS).some(p => all.includes(p))) leaks.push(all);
      }
      answers(taken);
      ok(!told.length, 'when Google Chat says no or can’t be reached, the page is told the enquiry wasn’t sent and no more, and the log has ' +
         'the HTTP status and Google’s status word' + (told.length ? '\n         ' + told.join('\n         ') : ''));
      ok(!leaks.length, 'and neither has the webhook’s address, a part of it, or a word the guest typed, in ' + refusals.length +
         ' answers and errors' + (leaks.length ? '\n         ' + leaks.join('\n         ') : ''));
    }

    console.log('The limit per address');
    {
      answers(taken);
      const db = database();
      const env = {ENQUIRY_WEBHOOK_URL: ADDRESS, DOUGH_DB: db};
      const from = ip => ({headers: {'CF-Connecting-IP': ip}});
      const A = '203.0.113.7', B = '203.0.113.8';          // addresses kept for examples
      const run = async (n, ip) => { const got = []; for (let i = 0; i < n; i++) got.push((await send(group(), env, from(ip))).status); return got.join(' '); };
      at('2026-12-09T05:00:00Z');
      const first = await run(6, A);
      const other = await run(1, B);
      const sixth = await send(group(), env, from(A));
      ok(first === '200 200 200 200 200 429' && other === '200' && sixth.out.error === 'limit' && !sixth.posted.length,
         'five enquiries from one address in an hour go, the sixth is answered 429 and not posted, and another address isn’t held up (' + first + ')');
      const junk = [];
      for (const body of [group({guests: 9}), group({topic: 'x'}), group({email: ''})]) junk.push((await send(body, env, from(B))).status);
      const after = await run(4, B);
      ok(junk.join(' ') === '400 400 400' && after === '200 200 200 200', 'what is refused for another reason doesn’t count towards it');
      at('2026-12-09T06:00:01Z');
      const later = await run(6, A);
      ok(later === '200 200 200 200 200 429', 'an hour on, the first address can send again, up to ten in the day (' + later + ')');
      at('2026-12-09T08:00:00Z');
      const eleventh = await run(1, A);
      ok(eleventh === '429', 'the eleventh that day is refused, however spread out');
      at('2026-12-10T05:30:00Z');            // a day after the first five, not yet after the second
      const next = await run(1, A);
      const kept = db.sends.slice();
      ok(next === '200' && kept.every(row => row.at > Date.now() / 1000 - 86400) && kept.length === 6,
         'a day after the first ones it goes again, and every row over a day old has gone, both addresses’ (' + kept.length + ' left of 16)');
      ok(kept.every(row => Object.keys(row).join() === 'ip,at') && !/Lan|0900|example\.com/.test(JSON.stringify(kept)),
         'what is kept is the address and the time, and nothing of the enquiry: ' + JSON.stringify(kept[kept.length - 1]));
      const open = [];
      for (let i = 0; i < 12; i++) open.push((await send(group(), {}, {host: PREVIEW})).out.dry_run === true);
      ok(open.every(Boolean), 'a Preview has no database, so no limit: its dry runs all go, and nothing is kept or sent');
    }
  } finally {
    Date.now = realNow;
    globalThis.fetch = realFetch;
    console.error = realError;
  }

  console.log(failures ? '\n' + failures + ' failed' : '\nall good');
  process.exit(failures ? 1 : 0);
}

main().catch(err => { console.error(err); process.exit(1); });
