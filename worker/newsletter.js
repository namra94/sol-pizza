/* sol.pizza — the email list, for the Worker (worker/index.js sends POST
   /api/newsletter here, from everyone, and /api/newsletter-list/* once someone has
   signed in to /newsletter-list/).
   "News from Sol" in every footer, and on the home page, is a form: one email address
   (newsletter() in build/gen.py; build/design/site.js posts it as JSON). This checks it
   again, trusting nothing from the browser, and keeps the address, in lower case, with
   the language of the page, the page, and when. Nothing else is asked for or kept.
   The list is in a database of its own (the PEOPLE_DB binding, sol-people), not the
   kitchen's: restoring the dough log must never put back someone who asked to be taken
   off. Each address has one live row. Signing up twice changes nothing and gets the
   same answer as once, so the form can't be used to find out who is on the list.
   Leaving doesn't delete the row: it fills in left_at, the record that we were asked to
   stop and when, and the nightly tidy deletes the row a year later. Signing up again
   starts a new row.
   The team reads the list at /newsletter-list/, behind a password of its own (the
   secret NEWSLETTER_PASSWORD): how many, the latest, a CSV for whatever sends the
   emails, and a box to take addresses off or add them.
   What both public forms share (our own pages only, JSON, the trap, the limit per
   connection, a Preview's dry run, nothing typed in a log) is worker/guard.js.
   README.md, "The newsletter"; README-DEPLOY.md, "What people send us". */

import { address, allowed, connection, DAY, fate, hanoiDay, hanoiTime, json, ours, sends, trapped } from './guard.js';

const MAX_BYTES = 1024;           // a sign-up's body: the longest address (254 characters) and the rest is under 400
const PER_HOUR = 30, PER_DAY = 100;   // sign-ups from one connection: everyone on Sol's Wi-Fi shares one
const LATEST = 50;                // the sign-ups /newsletter-list/ shows
const PASTED_BYTES = 65536;       // the box on /newsletter-list/: its request's body
const PASTED = 500;               // and the addresses it takes in one go
// Days a row stays once its person has left: the record that we were asked to stop, and
// when. A year at the least, in a leap year too (Decree 91/2020 asks for that record to
// be kept for a year at least), so the row goes on the night after its 366th day.
const KEPT_AFTER_LEAVING = 366;
const LANGUAGES = ['en', 'vi'];
// The page someone signed up on, as its path (/vi/menu/wine/). Anything not shaped like
// one of our paths is kept as no page at all. (A made-up address in that shape is kept
// as typed: the 404 page has the form too.)
const PAGE = /^\/[a-z0-9/-]{0,80}$/;
const STAFF = 'staff';            // "page" for an address the team added on /newsletter-list/

// The list, the limit per connection (guard.js) and the list page's sign-in limit,
// each made on first use, so a new database needs no setup.
export const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS newsletter (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL,          -- in lower case
    lang TEXT NOT NULL,           -- en or vi: the language to write to them in
    page TEXT NOT NULL,           -- the page they signed up on; staff: added on /newsletter-list/
    joined_at TEXT NOT NULL,      -- when they signed up, UTC, ISO 8601
    left_at TEXT                  -- when they were taken off; NULL while they are on the list
  )`,
  // One live row per address; the rows of those who left don't count
  'CREATE UNIQUE INDEX IF NOT EXISTS newsletter_live ON newsletter (email) WHERE left_at IS NULL',
  'CREATE INDEX IF NOT EXISTS newsletter_left ON newsletter (left_at)',
  ...sends('newsletter_sends'),
  'CREATE TABLE IF NOT EXISTS newsletter_login_failures (ip TEXT NOT NULL, at INTEGER NOT NULL)',
  'CREATE INDEX IF NOT EXISTS newsletter_login_failures_ip ON newsletter_login_failures (ip, at)',
];

/* Signing up ----------------------------------------------------------------- */
// POST /api/newsletter: [status, answer]. db is null where there is no database.
//   200 { ok }                     on the list (now, or already: the same answer)
//   200 { ok, dry_run }            a Preview: checked, and nothing saved
//   400 { error: 'invalid', field: 'email' }   not an address we take: the page says so
//   400 { error: 'refused' }       the trap was filled in
//   429 { error: 'limit' }         too many from this connection for now
//   503 { error: 'not set up' }    sol.pizza without its database
// (and 403, 405, 413, 415 and 400 { error: 'json' } for what isn't the form's request).
// For anything but the two 200s the page says the address wasn't saved.
export async function signUp(request, url, db) {
  if (request.method !== 'POST') return [405, { error: 'method' }];
  if (!ours(request, url)) return [403, { error: 'forbidden' }];
  const { body, refused } = await json(request, MAX_BYTES);
  if (refused) return refused;
  if (trapped(body)) return [400, { error: 'refused' }];
  const email = address(body.email);
  if (!email) return [400, { error: 'invalid', field: 'email' }];
  if (!LANGUAGES.includes(body.lang)) return [400, { error: 'invalid', field: 'lang' }];
  const page = typeof body.page === 'string' && PAGE.test(body.page) ? body.page : '';

  const to = fate(db, url);
  if (to === 'dry') return [200, { ok: true, dry_run: true }];
  if (to === 'off') {
    console.error('newsletter: no database (PEOPLE_DB)');
    return [503, { error: 'not set up' }];
  }
  const now = Date.now();
  if (!(await allowed(db, 'newsletter_sends', connection(request), now, PER_HOUR, PER_DAY))) return [429, { error: 'limit' }];
  await join(db, email, body.lang, page, now).run();
  return [200, { ok: true }];
}

// Puts an address on the list, unless it is on it: then nothing changes, not even its
// language or its page. (The WHERE repeats the index's own, so SQLite knows which one.)
function join(db, email, lang, page, now) {
  return db.prepare(`INSERT INTO newsletter (email, lang, page, joined_at) VALUES (?, ?, ?, ?)
      ON CONFLICT (email) WHERE left_at IS NULL DO NOTHING`).bind(email, lang, page, new Date(now).toISOString());
}

/* The list page -------------------------------------------------------------- */
// GET /api/newsletter-list/list: how many are on the list, in each language, and the
// latest 50, newest first
export async function list(db) {
  const n = await db.prepare("SELECT COUNT(*) AS every, COALESCE(SUM(lang = 'vi'), 0) AS vi FROM newsletter WHERE left_at IS NULL")
    .first();
  const { results } = await db.prepare(`SELECT email, lang, page, joined_at FROM newsletter WHERE left_at IS NULL
      ORDER BY id DESC LIMIT ?`).bind(LATEST).all();
  return { count: { all: n.every, en: n.every - n.vi, vi: n.vi }, latest: results };
}

// GET /api/newsletter-list/list.csv: everyone on the list, oldest first, for whatever
// sends the emails: the address, the language, when they signed up (Hanoi time) and the
// page. No byte-order mark: a tool that reads the first line as the columns' names
// would take it as part of "email". Every cell is safe in a spreadsheet as it is: an
// address can't start with =, + or - (guard.js), and a page starts with / or is "staff".
export async function csv(db) {
  const { results } = await db.prepare('SELECT email, lang, page, joined_at FROM newsletter WHERE left_at IS NULL ORDER BY id').all();
  const lines = ['email,language,date,page'].concat(results.map((r) =>
    [r.email, r.lang, hanoiTime(Date.parse(r.joined_at)), r.page].join(',')));
  return { name: `sol-newsletter-${hanoiDay(Date.now())}.csv`, text: lines.join('\r\n') + '\r\n' };
}

// POST /api/newsletter-list/change: [status, answer]. Takes the pasted addresses off
// the list ({ action: 'remove' }) or puts them on it ({ action: 'add', lang }), and
// says what happened to each: changed, already so (not on the list, or on it), or not
// an address. The addresses come one to a line, or with commas or spaces between them,
// or as a mail app or a spreadsheet copies them: Lan <lan@example.com>, "lan@…", a
// table with its borders, the JSON wrangler writes to a file. Whatever stands between
// two addresses and can't be part of one divides them; 500 addresses at the most, and
// the words that aren't addresses don't count towards that.
export async function change(request, db) {
  const { body, refused } = await json(request, PASTED_BYTES);
  if (refused) return refused;
  const { action, lang } = body;
  if (action !== 'add' && action !== 'remove') return [400, { error: 'invalid', field: 'action' }];
  if (action === 'add' && !LANGUAGES.includes(lang)) return [400, { error: 'invalid', field: 'lang' }];
  if (typeof body.addresses !== 'string') return [400, { error: 'invalid', field: 'addresses' }];
  // (an apostrophe can be part of an address, o'neill@, so it divides nothing: one at
  // either end of a word, as a quote mark, comes off)
  const typed = body.addresses.split(/[\s,;<>"()[\]{}:|]+/).map((one) => one.replace(/^'+|'+$/g, '')).filter(Boolean);

  const good = new Set(), invalid = [];
  for (const one of typed) {
    const email = address(one);
    if (email) good.add(email);
    else if (invalid.length < PASTED) invalid.push(one.slice(0, 254));
  }
  if (good.size > PASTED) return [400, { error: 'too many', most: PASTED }];
  // One statement for them all, so it is all of them or none: if it fails, nothing has
  // changed, and the page can say so. The addresses go in as one JSON list (a
  // statement takes 100 values at most, and the box takes 500 addresses); what comes
  // back is the addresses it changed.
  const emails = [...good], when = new Date(Date.now()).toISOString();
  const { results } = await (action === 'add'
    ? db.prepare(`INSERT INTO newsletter (email, lang, page, joined_at) SELECT value, ?1, ?2, ?3 FROM json_each(?4) WHERE true
        ON CONFLICT (email) WHERE left_at IS NULL DO NOTHING RETURNING email`).bind(lang, STAFF, when, JSON.stringify(emails))
    : db.prepare(`UPDATE newsletter SET left_at = ?1 WHERE left_at IS NULL AND email IN (SELECT value FROM json_each(?2))
        RETURNING email`).bind(when, JSON.stringify(emails))).all();
  const done = new Set(results.map((r) => r.email));
  return [200, {
    ok: true, action, changed: emails.filter((email) => done.has(email)), already: emails.filter((email) => !done.has(email)), invalid,
  }];
}

/* The nightly tidy ----------------------------------------------------------- */
// Deletes the rows of those who left over a year ago (366 days), and everything the
// limits kept: a connection's address is then never kept longer than a day, whether or
// not anyone signs up in between. (The counts so start again each night at 03:00.)
// Returns how many rows of the list went.
export async function tidy(db, now) {
  const done = await db.batch([
    db.prepare('DELETE FROM newsletter WHERE left_at IS NOT NULL AND left_at < ?')
      .bind(new Date(now - KEPT_AFTER_LEAVING * DAY * 1000).toISOString()),
    db.prepare('DELETE FROM newsletter_sends'),
    db.prepare('DELETE FROM newsletter_login_failures'),
  ]);
  return done[0].meta.changes;
}
