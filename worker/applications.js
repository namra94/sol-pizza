/* sol.pizza — applying for a job, for the Worker (worker/index.js sends POST /api/apply
   and PUT /api/apply/<ref>/cv here, from everyone, and /api/applications/* once
   someone has signed in to /applications/).
   Each open role's page has a window with a form (apply_dialog() in build/gen.py;
   build/design/apply.js): a name, a phone or Zalo number, an email address if they
   like, when they can start, their answer to the role's question, a few lines on the
   jobs they've done or a CV, and a tick box to keep their details for 12 months.
   Nothing else is asked for: the applicants' privacy notice says what we don't ask.
   The form goes first, as JSON; this checks it again, trusting nothing from the
   browser, and keeps it. Then the CV goes by itself, straight into the bucket (the
   binding CVS), so a bad connection can lose the CV but never the application. A CV is
   taken once, within 15 minutes of its application, up to 5 MB, and only if its first
   bytes are a PDF's, a JPEG's or a PNG's: anything else is never stored.
   A role takes applications while build/jobs-data.json lists it, and for an hour after
   it closes, for someone who opened the form in time.
   The page keeps one id for every try, so an application is saved once however often it
   is sent. Sent again with something changed (the form stays open after "that didn't go
   through", and the first try may have been saved with only its answer lost), the row
   takes what the form says now: "we have your application" is then true of the last
   thing they sent, not the first.
   The team reads them at /applications/, behind a password of its own (the secret
   APPLICATIONS_PASSWORD): newest first, by role, with Replied and Delete on each. With
   the secret APPLICATIONS_WEBHOOK_URL, each new one is one line in Google Chat: the
   role and how many wait for a reply, never a name or a number. Without the secret,
   or if Chat says no, the application is saved all the same.
   Deleting is promised, so it is kept: every application carries the day it will be
   deleted (delete_on), 12 months from the day it came at the most. "This role is
   filled" brings that forward to 29 days from now for the role's applications, except
   where the box was ticked: the notice says within 30 days of a role being filled.
   The nightly tidy deletes what is due, the CV first and then the row, and any CV left
   with no application.
   What both public forms share is worker/guard.js. README.md, "Jobs"; README-DEPLOY.md,
   "What people send us". */

import JOBS from '../build/jobs-data.json' with { type: 'json' };
import { post } from './backoffice.js';
import { address, allowed, brief, bytes, connection, DAY, fate, hanoiDay, json, ours, sends, trapped } from './guard.js';

const MAX_BYTES = 32768;          // the form's body: every box filled to the brim in Vietnamese is under 20 KB
const PER_HOUR = 10, PER_DAY = 20;    // applications from one connection
const CV_BYTES = 5 * 1024 * 1024;     // a CV: 5 MB at the most
const CV_MINUTES = 15;            // how long after its application a CV may still come
const GRACE = 3600e3;             // after a role closes, the form someone opened in time still goes: an hour
// Days an application is kept at the most: a day short of 12 months, so that a night the
// tidy misses still keeps the promise. And days after "This role is filled": the notice
// says within 30. The tidy runs at 03:00 in Hanoi (wrangler.jsonc), so its day begins
// then: what comes between midnight and 03:00 counts as the day before (due(), below),
// or those three hours would have no spare night.
const KEPT = 364, AFTER_FILLED = 29, TIDY_HOUR = 3;
const PAGE = 50;                  // applications /applications/ shows at a time
const MOST = { name: 80, phone: 40, start: 120, answer: 2000, jobs: 3000 };   // characters each box takes
const LANGUAGES = ['en', 'vi'];
const WEBHOOK = 'APPLICATIONS_WEBHOOK_URL';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const REF = /^[0-9a-f]{32}$/;
// What a CV may be, by its first bytes, and what the download says it is: our own
// word for it, never the sender's
const TYPES = { pdf: 'application/pdf', jpg: 'image/jpeg', png: 'image/png' };
const SIGNS = [['pdf', [0x25, 0x50, 0x44, 0x46, 0x2d]], ['jpg', [0xff, 0xd8, 0xff]],
  ['png', [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]]];

// The applications, the limit per connection (guard.js) and the page's sign-in limit,
// each made on first use, in the database for what people send us (PEOPLE_DB).
export const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ref TEXT NOT NULL UNIQUE,         -- random, the Worker's own: it names the CV's upload and the CV in the bucket
    request_id TEXT NOT NULL UNIQUE,  -- the browser's id for it: a second tap or a retry never saves it twice
    role TEXT NOT NULL,               -- a slug of build/jobs-data.json
    lang TEXT NOT NULL,               -- en or vi: the page it was sent from
    name TEXT NOT NULL,
    phone TEXT NOT NULL,              -- phone or Zalo, as typed
    email TEXT NOT NULL DEFAULT '',
    start TEXT NOT NULL,              -- when they can start, as typed
    question TEXT NOT NULL,           -- the role's question as it stood that day, in their language
    answer TEXT NOT NULL,
    jobs TEXT NOT NULL DEFAULT '',    -- the jobs they've done, in a few lines
    keep INTEGER NOT NULL DEFAULT 0,  -- 1: they ticked "keep my details for 12 months"
    received_at TEXT NOT NULL,        -- UTC, ISO 8601
    cv_until INTEGER,                 -- Unix seconds: until when its CV may still come; NULL when none is awaited
    cv_type TEXT NOT NULL DEFAULT '', -- pdf, jpg or png once the CV is in the bucket
    cv_bytes INTEGER NOT NULL DEFAULT 0,
    replied_at TEXT,                  -- when Replied was pressed; NULL while it waits for a reply
    delete_on TEXT NOT NULL           -- the day the nightly tidy deletes it, YYYY-MM-DD in Hanoi
  )`,
  'CREATE INDEX IF NOT EXISTS applications_role ON applications (role, id)',
  'CREATE INDEX IF NOT EXISTS applications_due ON applications (delete_on)',
  ...sends('apply_sends'),
  'CREATE TABLE IF NOT EXISTS applications_login_failures (ip TEXT NOT NULL, at INTEGER NOT NULL)',
  'CREATE INDEX IF NOT EXISTS applications_login_failures_ip ON applications_login_failures (ip, at)',
];

/* The roles ------------------------------------------------------------------ */
// A role this round lists, by its slug, or nothing
function listed(slug) {
  return typeof slug === 'string' ? JOBS.roles.find((r) => r.slug === slug && r.listed !== false) : undefined;
}

// When a role closes, in milliseconds: its own time, or the round's when it has none.
// null is open until filled.
function closes(r) {
  if (!('closes' in r)) return Date.parse(JOBS.round.closes);
  return r.closes === null ? null : Date.parse(r.closes);
}

function open(r, now) {
  const end = closes(r);
  return end === null || now <= end + GRACE;
}

// A role's name for the team: the one its applications' subject lines start with, or
// its slug in capitals (Pizza Chef). Its full title is in its description, which the
// Worker doesn't have; the page shows that one (build_applications() in gen.py).
function title(slug) {
  const r = JOBS.roles.find((x) => x.slug === slug);
  return (r && r.subject) || slug.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

/* Text ----------------------------------------------------------------------- */
// Characters nobody sees: control codes, and the ones that only change the way text
// runs. Made from their numbers rather than typed: an editor that turned one into the
// character itself would leave nothing here to read.
const span = (from, to) => String.fromCharCode(from) + '-' + String.fromCharCode(to);
const UNSEEN = new RegExp('[' + span(0x00, 0x08) + span(0x0b, 0x0c) + span(0x0e, 0x1f) + span(0x7f, 0x9f) +
  span(0x200b, 0x200f) + span(0x202a, 0x202e) + span(0x2060, 0x2069) + String.fromCharCode(0xfeff) + ']', 'g');
const BREAK = new RegExp(String.fromCharCode(0x0d, 0x0a) + '|[' + String.fromCharCode(0x0d, 0x2028, 0x2029) + ']', 'g');
const ACCENT = new RegExp('[' + span(0x300, 0x36f) + ']', 'g');

// What someone typed in a box of one line: Vietnamese in one form (NFC), line breaks
// and tabs as spaces, nothing unseen, single spaces. Too long, or not text: undefined.
function line(value, most) {
  if (typeof value !== 'string') return undefined;
  const s = value.normalize('NFC').replace(BREAK, ' ').replace(/[\n\t]/g, ' ').replace(UNSEEN, '').replace(/ {2,}/g, ' ').trim();
  return s.length <= most ? s : undefined;
}

// The same for a box of several lines: its line breaks stay, three or more in a row as two
function lines(value, most) {
  if (typeof value !== 'string') return undefined;
  const s = value.normalize('NFC').replace(BREAK, '\n').replace(/\t/g, ' ').replace(UNSEEN, '')
    .replace(/ +\n/g, '\n').replace(/\n{3,}/g, '\n\n').replace(/ {2,}/g, ' ').trim();
  return s.length <= most ? s : undefined;
}

// The day the tidy deletes what came, or was marked, at this moment: so many days on
// at the most, by the tidy's own day
function due(from, days) {
  return hanoiDay(from - TIDY_HOUR * 3600e3 + days * DAY * 1000);
}

/* Applying ------------------------------------------------------------------- */
// POST /api/apply: [status, answer]. db is null where there is no database; later(p)
// lets a promise finish after the answer has gone (the line for Google Chat).
//   200 { ok }                     saved; with ref when a CV may now be sent to /api/apply/<ref>/cv
//   200 { ok, dry_run }            a Preview: checked, and nothing saved
//   400 { error: 'invalid', field }  a box isn't right: the page points at it
//   400 { error: 'refused' }       the trap was filled in
//   409 { error: 'closed' }        the role isn't open (any more)
//   429 { error: 'limit' }         too many from this connection for now
//   503 { error: 'not set up' }    sol.pizza without its database
// (and 403, 405, 413, 415 and 400 { error: 'json' } for what isn't the form's request).
// For anything but the two 200s the page says the application wasn't sent.
export async function apply(request, env, url, db, later) {
  if (request.method !== 'POST') return [405, { error: 'method' }];
  if (!ours(request, url)) return [403, { error: 'forbidden' }];
  const { body, refused } = await json(request, MAX_BYTES);
  if (refused) return refused;
  if (trapped(body)) return [400, { error: 'refused' }];
  const now = Date.now();
  const to = fate(db, url);
  // Is this one in already? The page sends one id with every try, and only it knows it.
  const id = typeof body.id === 'string' && UUID.test(body.id) ? body.id.toLowerCase() : '';
  const before = to === 'save' && id ? await byRequest(db, id) : null;
  const r = read(body, now, before);
  if (r.closed) return [409, { error: 'closed' }];
  if (r.problem) return [400, { error: 'invalid', field: r.problem }];

  if (to === 'dry') return [200, { ok: true, dry_run: true }];
  if (to === 'off') {
    console.error('apply: no database (PEOPLE_DB)');
    return [503, { error: 'not set up' }];
  }
  // The same application again (a second tap, a retry after the answer was lost on the
  // way): nothing is saved twice. As it was, it gets the first one's answer. With
  // something changed, the row takes what it says now, counted as a sending like any
  // other: the limit holds for every write a visitor can make.
  if (before && same(env, before, r)) return [200, saved(before, now)];
  if (!(await allowed(db, 'apply_sends', connection(request), now, PER_HOUR, PER_DAY))) return [429, { error: 'limit' }];
  if (before) {
    const row = await corrected(env, db, before, r, now);
    if (row) return [200, saved(row, now)];       // (no row: the team deleted it at this very moment, and it goes in afresh)
  }

  const ref = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');
  // A CV is awaited only where there is a bucket to put it in. Without one the
  // application is saved all the same, and the page says the CV didn't go.
  const until = r.cv && env.CVS ? Math.floor(now / 1000) + CV_MINUTES * 60 : null;
  try {
    await db.prepare(`INSERT INTO applications (ref, request_id, role, lang, name, phone, email, start, question, answer, jobs,
        keep, received_at, cv_until, delete_on) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .bind(ref, r.id, r.role.slug, r.lang, r.name, r.phone, r.email, r.start, r.question, r.answer, r.jobs, r.keep ? 1 : 0,
        new Date(now).toISOString(), until, due(now, KEPT)).run();
  } catch (err) {
    const first = await byRequest(db, r.id);       // two taps at once: the other one got there first
    if (first) return [200, saved(first, now)];
    throw err;
  }
  later(tell(env, db, r.role.slug));
  return [200, until === null ? { ok: true } : { ok: true, ref }];
}

function byRequest(db, id) {
  return db.prepare('SELECT * FROM applications WHERE request_id = ?').bind(id).first();
}

// Does the form say what the row already has? Of the CV only whether one is wanted now
// that the row neither has nor awaits: one already in stays, whatever is sent after it.
function same(env, row, r) {
  return row.role === r.role.slug && row.lang === r.lang && row.name === r.name && row.phone === r.phone &&
    row.email === r.email && row.start === r.start && row.answer === r.answer && row.jobs === r.jobs &&
    (row.keep === 1) === r.keep && !wanted(env, row, r);
}

// A CV the form now announces, where there is a bucket and the row has none and awaits none
function wanted(env, row, r) {
  return r.cv && !!env.CVS && row.cv_type === '' && row.cv_until === null;
}

// The row takes what the form says now, and the row as it then stands comes back. A CV
// announced for the first time may come for 15 minutes from here; one that is in, or on
// its way, is left as it is (in the statement itself, so an upload that lands at this
// very moment keeps its mark). The day it came, its reply and the day it goes don't move.
async function corrected(env, db, row, r, now) {
  const until = wanted(env, row, r) ? Math.floor(now / 1000) + CV_MINUTES * 60 : null;
  return db.prepare(`UPDATE applications SET role = ?, lang = ?, name = ?, phone = ?, email = ?, start = ?, question = ?,
      answer = ?, jobs = ?, keep = ?, cv_until = CASE WHEN cv_type = '' THEN COALESCE(cv_until, ?) ELSE NULL END
      WHERE id = ? RETURNING ref, cv_until, cv_type`)
    .bind(r.role.slug, r.lang, r.name, r.phone, r.email, r.start, r.question, r.answer, r.jobs, r.keep ? 1 : 0, until, row.id).first();
}

// What the page is told about an application that is in: with its ref while its CV
// may still come
function saved(row, now) {
  return row.cv_type === '' && row.cv_until !== null && row.cv_until >= now / 1000 ? { ok: true, ref: row.ref } : { ok: true };
}

// The application as it will be kept, read from the form, or { problem: field } for
// the first box that isn't right, or { closed } for a role that isn't open. Nothing
// else in the body counts. Needed: the name, a phone number of 8 digits or more, when
// they can start, the answer, and the jobs they've done unless a CV is coming.
// before: the row this id already has, if any. That application came while its role
// took them, so sending it again is not refused once the role has closed or left the
// round: or someone whose answer was lost in the role's last minutes would be told
// "closed" about an application we have.
function read(body, now, before) {
  const mine = before && typeof body.role === 'string' && before.role === body.role ? JOBS.roles.find((x) => x.slug === body.role) : undefined;
  const role = listed(body.role) || mine;
  if (!role) return typeof body.role === 'string' && JOBS.roles.some((x) => x.slug === body.role) ? { closed: true } : { problem: 'role' };
  if (!open(role, now) && !mine) return { closed: true };
  if (!LANGUAGES.includes(body.lang)) return { problem: 'lang' };
  const id = typeof body.id === 'string' && UUID.test(body.id) ? body.id.toLowerCase() : '';
  if (!id) return { problem: 'id' };
  const name = line(body.name, MOST.name);
  if (!name) return { problem: 'name' };
  const phone = line(body.phone, MOST.phone);
  if (!phone || phone.replace(/\D/g, '').length < 8) return { problem: 'phone' };
  let email = '';
  if (body.email !== undefined && !(typeof body.email === 'string' && !body.email.trim())) {
    email = address(body.email);
    if (!email) return { problem: 'email' };
  }
  const start = line(body.start, MOST.start);
  if (!start) return { problem: 'start' };
  const answer = lines(body.answer, MOST.answer);
  if (!answer) return { problem: 'answer' };
  const jobs = lines(body.jobs ?? '', MOST.jobs);
  if (jobs === undefined) return { problem: 'jobs' };
  const cv = body.cv === true;
  if (!jobs && !cv) return { problem: 'jobs' };
  return {
    role, lang: body.lang, id, name, phone, email, start, answer, jobs, cv, keep: body.keep === true,
    question: body.lang === 'vi' ? role.question_vi : role.question,
  };
}

// One line for the team in Google Chat: the role, and how many wait for a reply. Our
// own words only: never a name, a number or anything else a person typed. Without the
// secret there is nowhere to say it, and that is fine: the application is saved.
async function tell(env, db, slug) {
  if (typeof env[WEBHOOK] !== 'string' || !env[WEBHOOK].trim()) return;
  try {
    const waiting = await db.prepare('SELECT COUNT(*) AS n FROM applications WHERE replied_at IS NULL').first('n');
    const error = await post(env, WEBHOOK, `📥 New application: ${title(slug)} · ${waiting} waiting for a reply · sol.pizza/applications/`);
    if (error) console.error('apply: ' + error);       // post()'s own words: never the webhook's address
  } catch (err) {
    console.error('apply: Google Chat: ' + brief(err));
  }
}

// One line for the team when a night's run couldn't do everything: what the run itself
// said (worker/index.js, nightly(): its own words and the failure's kind, never anything
// a person typed). Never throws: the night has failed already, and this must not hide
// how. Without the secret there is nowhere to say it.
export async function tellNight(env, what) {
  if (typeof env[WEBHOOK] !== 'string' || !env[WEBHOOK].trim()) return;
  try {
    const error = await post(env, WEBHOOK, `⚠️ Last night’s deleting on sol.pizza didn’t finish (${String(what).replace(/^nightly: /, '')}). ` +
      'What was due is still kept. Cloudflare → Workers → sol-pizza → Settings → Trigger Events has the run.');
    if (error) console.error('nightly: ' + error);
  } catch (err) {
    console.error('nightly: Google Chat: ' + brief(err));
  }
}

/* The CV --------------------------------------------------------------------- */
// PUT /api/apply/<ref>/cv, the file itself as the body: [status, answer].
//   200 { ok }                 in the bucket
//   404                        no application has that ref
//   409 { error: 'taken' }     it has its CV already: one, once
//   410 { error: 'late' }      over 15 minutes after the application, or no CV was awaited
//   413 { error: 'too large' } over 5 MB
//   415 { error: 'type' }      its first bytes aren't a PDF's, a JPEG's or a PNG's: never stored
//   502 { error: 'bucket' }    the bucket didn't take it
//   503 { error: 'not set up' }  no database, or no bucket
// Whatever the answer, the application itself is in: the page says so, and asks for
// the CV by email when it didn't go. later(p) lets a promise finish after the
// connection has gone.
export async function cv(request, env, url, db, ref, later) {
  if (request.method !== 'PUT') return [405, { error: 'method' }];
  if (!ours(request, url)) return [403, { error: 'forbidden' }];
  if (!db || !env.CVS) return [503, { error: 'not set up' }];
  const row = await db.prepare('SELECT cv_until, cv_type FROM applications WHERE ref = ?').bind(ref).first();
  if (!row) return [404, { error: 'not found' }];
  const now = Math.floor(Date.now() / 1000);
  if (row.cv_type) return [409, { error: 'taken' }];
  if (row.cv_until === null || row.cv_until < now) return [410, { error: 'late' }];
  const file = await bytes(request, CV_BYTES);
  if (file === null) return [413, { error: 'too large' }];
  const type = kind(file);
  if (!type) return [415, { error: 'type' }];
  // From here it is one piece of work that must not stop halfway: a phone that goes
  // away once its last byte is sent would otherwise leave a row that says it has a CV
  // the bucket hasn't. later() lets it finish without the connection.
  const stored = store(env, db, ref, file, type, row.cv_until, now);
  if (later) later(stored.catch(() => {}));     // (what went wrong is this request's to report, below)
  return await stored;
}

// Once: the row is marked first, in one statement only one upload can win, and only
// then is the file stored. If the bucket says no, the mark comes off again.
async function store(env, db, ref, file, type, until, now) {
  const mine = await db.prepare(`UPDATE applications SET cv_type = ?, cv_bytes = ?, cv_until = NULL
      WHERE ref = ? AND cv_type = '' AND cv_until >= ?`).bind(type, file.byteLength, ref, now).run();
  if (!mine.meta.changes) return [409, { error: 'taken' }];
  try {
    await env.CVS.put(ref, file, { httpMetadata: { contentType: TYPES[type] } });
  } catch (err) {
    await db.prepare("UPDATE applications SET cv_type = '', cv_bytes = 0, cv_until = ? WHERE ref = ?").bind(until, ref).run();
    console.error('apply: the bucket did not take a CV: ' + brief(err));
    return [502, { error: 'bucket' }];
  }
  return [200, { ok: true }];
}

// pdf, jpg or png by the file's first bytes, or nothing
function kind(file) {
  const found = SIGNS.find(([, sign]) => file.byteLength > sign.length && sign.every((b, i) => file[i] === b));
  return found ? found[0] : '';
}

/* The page, /applications/ --------------------------------------------------- */
// GET /api/applications/list?role=<slug>&before=<id>: the applications, newest first,
// 50 at a time, all of them or one role's; how many there are and how many wait for a
// reply; and the roles, each with its own two numbers and whether it takes
// applications now.
export async function list(db, url) {
  const now = Date.now();
  const slug = url.searchParams.get('role') || '';
  const before = Math.max(0, Math.floor(Number(url.searchParams.get('before')) || 0));
  const { results: counts } = await db.prepare(`SELECT role, COUNT(*) AS n, COALESCE(SUM(replied_at IS NULL), 0) AS waiting
      FROM applications GROUP BY role`).all();
  const { results } = await db.prepare(`SELECT * FROM applications WHERE (?1 = '' OR role = ?1) AND (?2 = 0 OR id < ?2)
      ORDER BY id DESC LIMIT ?3`).bind(slug, before, PAGE + 1).all();
  const by = new Map(counts.map((c) => [c.role, c]));
  // The roles this round lists, in its order, then any other that still has applications
  const slugs = JOBS.roles.filter((r) => r.listed !== false).map((r) => r.slug);
  for (const c of counts) if (!slugs.includes(c.role)) slugs.push(c.role);
  return {
    waiting: counts.reduce((sum, c) => sum + c.waiting, 0),
    total: counts.reduce((sum, c) => sum + c.n, 0),
    roles: slugs.map((s) => {
      const c = by.get(s) || { n: 0, waiting: 0 }, r = listed(s);
      return { slug: s, title: title(s), open: !!r && open(r, now), count: c.n, waiting: c.waiting };
    }),
    applications: results.slice(0, PAGE).map((a) => ({
      id: a.id, role: a.role, title: title(a.role), lang: a.lang, name: a.name, phone: a.phone, email: a.email, start: a.start,
      question: a.question, answer: a.answer, jobs: a.jobs, keep: a.keep === 1, received_at: a.received_at,
      replied_at: a.replied_at, delete_on: a.delete_on, cv: a.cv_type, cv_bytes: a.cv_bytes,
      cv_coming: a.cv_type === '' && a.cv_until !== null && a.cv_until >= now / 1000,
      // (a CV was announced and its time has passed: cv_until is cleared only when one is stored)
      cv_missed: a.cv_type === '' && a.cv_until !== null && a.cv_until < now / 1000,
    })),
    more: results.length > PAGE,
  };
}

// POST /api/applications/<id>/replied { replied }: Replied, on and off
export async function replied(request, db, id) {
  const { body, refused } = await json(request, 256);
  if (refused) return refused;
  if (typeof body.replied !== 'boolean') return [400, { error: 'invalid', field: 'replied' }];
  const at = body.replied ? new Date(Date.now()).toISOString() : null;
  const done = await db.prepare('UPDATE applications SET replied_at = ? WHERE id = ?').bind(at, id).run();
  return done.meta.changes ? [200, { ok: true, replied_at: at }] : [404, { error: 'not found' }];
}

// DELETE /api/applications/<id>: the CV first, then the row. If the bucket says no the
// row stays, so nothing is left behind with no application to find it by.
export async function remove(env, db, id) {
  const row = await db.prepare('SELECT ref, cv_type FROM applications WHERE id = ?').bind(id).first();
  if (!row) return [404, { error: 'not found' }];
  if (row.cv_type) {
    if (!env.CVS) return [503, { error: 'no bucket' }];
    await env.CVS.delete(row.ref);
  }
  await db.prepare('DELETE FROM applications WHERE id = ?').bind(id).run();
  return [200, { ok: true }];
}

// POST /api/applications/filled { role }: "This role is filled". Its applications are
// now deleted in 29 days at the most (due(), above), except where the box was ticked,
// and any that were going sooner still go when they were going.
export async function filled(request, db) {
  const { body, refused } = await json(request, 256);
  if (refused) return refused;
  if (typeof body.role !== 'string' || !/^[a-z0-9-]{1,60}$/.test(body.role)) return [400, { error: 'invalid', field: 'role' }];
  const day = due(Date.now(), AFTER_FILLED);
  const done = await db.prepare('UPDATE applications SET delete_on = ?1 WHERE role = ?2 AND keep = 0 AND delete_on > ?1')
    .bind(day, body.role).run();
  return [200, { ok: true, changed: done.meta.changes, delete_on: day }];
}

// GET /api/applications/<id>/cv: the CV, for index.js to send as a download: its
// bytes, our own word for its type, and a file name made of plain letters (CV, the
// name without its accents, the role).
export async function download(env, db, id) {
  const row = await db.prepare('SELECT ref, cv_type, name, role FROM applications WHERE id = ?').bind(id).first();
  if (!row || !TYPES[row.cv_type] || !env.CVS) return null;
  const object = await env.CVS.get(row.ref);
  if (!object) return null;                   // a database put back to an earlier day: the CV went when its row first did
  const who = row.name.normalize('NFD').replace(ACCENT, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^A-Za-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '').slice(0, 60) || 'applicant';
  return { body: object.body, type: TYPES[row.cv_type], name: `CV-${who}-${row.role}.${row.cv_type}` };
}

/* The nightly tidy ----------------------------------------------------------- */
// Deletes every application whose day has come, the CV first and then the row; any CV
// in the bucket with no application (a database put back to an earlier day leaves
// those; so could an upload that crossed a deletion); and everything the limits kept,
// so a connection's address is never kept longer than a day. Up to 500 applications a
// night: what is left is due again tomorrow.
// What needs no bucket goes first: the applications that have no CV, and the limits'
// rows. So a night the bucket can't be reached still deletes those before it fails,
// and with no bucket at all only the applications that have a CV wait, for the bucket.
// Returns how many of each went, and how many wait for a bucket that isn't there.
export async function tidy(env, db, now) {
  const { results: due } = await db.prepare('SELECT id, ref, cv_type FROM applications WHERE delete_on <= ? ORDER BY id LIMIT 500')
    .bind(hanoiDay(now)).all();
  const withCv = due.filter((a) => a.cv_type);
  let rows = await drop(db, due.filter((a) => !a.cv_type));
  await db.batch([db.prepare('DELETE FROM apply_sends'), db.prepare('DELETE FROM applications_login_failures')]);
  if (!env.CVS) return { rows, files: 0, orphans: 0, held: withCv.length };
  if (withCv.length) {
    await env.CVS.delete(withCv.map((a) => a.ref));
    rows += await drop(db, withCv);
  }
  return { rows, files: withCv.length, orphans: await sweep(env, db, now), held: 0 };
}

// These applications' rows, deleted: how many went
async function drop(db, these) {
  if (!these.length) return 0;
  return (await db.prepare('DELETE FROM applications WHERE id IN (SELECT value FROM json_each(?))')
    .bind(JSON.stringify(these.map((a) => a.id))).run()).meta.changes;
}

// CVs with no application, deleted: those in the bucket for over an hour (a CV on its
// way in is younger than that) whose ref no row has. Only files named as this file
// names a CV: anything else in the bucket isn't ours to delete. Five thousand files a
// night at the most, a thousand at a time.
async function sweep(env, db, now) {
  let gone = 0, cursor;
  for (let page = 0; page < 5; page++) {
    const found = await env.CVS.list({ limit: 1000, cursor });
    const old = found.objects.filter((o) => REF.test(o.key) && now - new Date(o.uploaded).getTime() > 3600e3).map((o) => o.key);
    if (old.length) {
      const { results } = await db.prepare('SELECT ref FROM applications WHERE ref IN (SELECT value FROM json_each(?))')
        .bind(JSON.stringify(old)).all();
      const has = new Set(results.map((r) => r.ref));
      const stray = old.filter((key) => !has.has(key));
      if (stray.length) await env.CVS.delete(stray);
      gone += stray.length;
    }
    if (!found.truncated) break;
    cursor = found.cursor;
  }
  return gone;
}
