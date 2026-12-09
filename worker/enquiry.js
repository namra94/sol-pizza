/* sol.pizza — guests' enquiries, for the Worker (worker/index.js sends
   POST /api/enquiry here).
   The Reservations page has a form for groups of ten or more and private dining
   (enquiry_form() in build/gen.py; build/design/site.js posts it as JSON). This checks
   it all again, trusting nothing from the browser, and passes it on as one message to
   a Google Chat space of its own, through an incoming webhook (the secret
   ENQUIRY_WEBHOOK_URL). Never to Supply, the back office's space (CHAT_WEBHOOK_URL):
   an agent reads Supply by its labels, and a guest's details don't belong there.
   Nothing is kept: an enquiry is passed on and answered, and that is all. No table has
   it, and no log line has a word a guest typed. The one thing kept is what the limit
   per address needs (enquiry_sends: the address and the time), and its rows go once
   they are a day old, when the next enquiry comes in, as the sign-in limits' do.
   What a guest types goes through the back office's helpers: oneLine() and plain(), so
   each value stays on its label's line and can't become a mention or a link, and
   post(), so that a failed post never shows the webhook's address. The guest is told
   only that it didn't send, and how else to reach us.
   Without the secret, sol.pizza answers "not set up" and the page says the enquiry
   wasn't sent: never "sent" when it wasn't. A Preview (a workers.dev address) has no
   secrets and nowhere to send to, so there, and with ENQUIRY_DRY_RUN=1 (`wrangler dev`,
   the checks), it's a dry run: nothing is posted, and the answer carries the message
   instead. README-DEPLOY.md, "Group enquiries". check/enquiry.js proves all of this
   with no browser, database or network. */

import { hanoiDay, isDay, oneLine, plain, post, when } from './backoffice.js';

export const GROUP_MIN = 10;      // the fewest a group is (GROUP_MIN in build/gen.py): nine or fewer book online
const MOST_GUESTS = 500;          // more than that is a slip of the finger
const MAX_BYTES = 8192;           // the request's body: a form filled to the brim is under 6 KB
const AHEAD = 731;                // the furthest ahead a date may be, in days
// Enquiries taken from one address: five in an hour, ten in a day
const HOUR = 3600, DAY = 86400, PER_HOUR = 5, PER_DAY = 10;
const SECRET = 'ENQUIRY_WEBHOOK_URL';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/;      // the form's own pattern (enquiry_form() in gen.py)
const LANGUAGES = { en: 'English', vi: 'Vietnamese' };

// The forms, by the name each page gives its own (data-enquiry): the message's first
// line, the fewest guests it takes, whether it must have an email address, and its
// lines in order, each [label, field]. The labels are English and never change,
// whatever language the page was in (the Language line says which).
const FORMS = new Map([
  ['private-dining', {
    title: '📩 GROUP ENQUIRY', least: GROUP_MIN, email: true,
    lines: [['Name', 'name'], ['Phone or Zalo', 'phone'], ['Email', 'email'], ['Date', 'date'], ['Guests', 'guests'],
      ['Occasion', 'occasion'], ['Budget per person', 'budget'], ['Notes', 'notes']],
  }],
  // A table for opening week: on /booking/ only until online booking is live
  // (RESDIARY_URL in build/gen.py), so not on the site today
  ['opening-week', {
    title: '📩 OPENING WEEK: A TABLE', least: 1, email: false,
    lines: [['Name', 'name'], ['Phone or Zalo', 'phone'], ['Email', 'email'], ['Guests', 'guests'], ['Night', 'night'],
      ['Notes', 'notes']],
  }],
]);
// What a guest types, by field: the most characters it takes, and whether it's needed
const TEXT = {
  name: [80, true], phone: [40, true], occasion: [120, false], budget: [80, false], night: [120, true],
  notes: [1000, false],
};

// What the limit per address keeps, in the kitchen's database (DOUGH_DB), beside the
// sign-in limits: where an enquiry came from and when. Nothing of the enquiry itself.
export const SCHEMA = [
  'CREATE TABLE IF NOT EXISTS enquiry_sends (ip TEXT NOT NULL, at INTEGER NOT NULL)',
  'CREATE INDEX IF NOT EXISTS enquiry_sends_ip ON enquiry_sends (ip, at)',
];

/* The API -------------------------------------------------------------------- */
// POST /api/enquiry: [status, answer]. db is null where there is no database (a
// Preview): no limit is kept there, and nothing is sent from there either.
//   200 { ok }                     posted to the team's chat
//   200 { ok, dry_run, message }   a dry run: nothing posted, and what would have been
//   400 { error: 'invalid', field }  a field isn't right: the page points at it
//   400 { error: 'refused' }       the trap was filled in
//   429 { error: 'limit' }         too many from this address for now
//   502 { error: 'chat' }          Google Chat didn't take it
//   503 { error: 'not set up' }    no ENQUIRY_WEBHOOK_URL on the real site
// (and 403, 405, 413, 415 and 400 { error: 'json' } for what isn't the form's request).
// For anything but the two 200s the page says the enquiry wasn't sent.
export async function receive(request, env, url, db) {
  if (request.method !== 'POST') return [405, { error: 'method' }];
  // From this site's own pages only. A browser says where a POST comes from (Origin),
  // and a newer one how the two are related (Sec-Fetch-Site): another site's page is
  // turned away, and so is anything that doesn't say.
  const from = request.headers.get('Sec-Fetch-Site');
  if (request.headers.get('Origin') !== url.origin || (from !== null && from !== 'same-origin')) {
    return [403, { error: 'forbidden' }];
  }
  if (!/^application\/json\s*(;|$)/i.test(request.headers.get('Content-Type') || '')) return [415, { error: 'json' }];
  const text = await bodyText(request, MAX_BYTES);
  if (text === null) return [413, { error: 'too large' }];
  let body;
  try { body = JSON.parse(text); } catch { return [400, { error: 'json' }]; }

  const now = Date.now();
  const r = read(body, now);
  if (r.problem === 'trap') return [400, { error: 'refused' }];
  if (r.problem) return [400, { error: 'invalid', field: r.problem }];

  const address = typeof env[SECRET] === 'string' && env[SECRET].trim();
  // A dry run: asked for, or a Preview, which has no secrets and nowhere to send to.
  // Its answer never says "sent": it carries the message instead.
  const dry = env.ENQUIRY_DRY_RUN === '1' || (!address && /\.workers\.dev$/.test(url.hostname));
  if (!dry && !address) {
    console.error('enquiry: ' + SECRET + ' is not set');
    return [503, { error: 'not set up' }];
  }
  if (db && !(await allowed(db, request.headers.get('CF-Connecting-IP') || 'local', now))) return [429, { error: 'limit' }];
  if (dry) return [200, { ok: true, dry_run: true, message: message(r) }];
  const error = await post(env, SECRET, message(r));
  if (error) {
    console.error('enquiry: ' + error);       // post()'s own words: no address, and nothing a guest typed
    return [502, { error: 'chat' }];
  }
  return [200, { ok: true }];
}

// The request's body as text, or null when it is longer than it may be: by what it
// says of itself first (Content-Length), then by what actually arrives.
async function bodyText(request, most) {
  if (Number(request.headers.get('Content-Length')) > most) return null;
  if (!request.body) return '';
  const reader = request.body.getReader();
  const chunks = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > most) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let at = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, at);
    at += chunk.byteLength;
  }
  return new TextDecoder().decode(bytes);
}

/* The limit per address ------------------------------------------------------ */
// May this address send another? Counts what it has sent in the last hour and the
// last day; if there's room, notes this one, and the rows over a day old go with it.
async function allowed(db, ip, now) {
  const at = Math.floor(now / 1000);
  const sent = await db.prepare(`SELECT COUNT(*) AS day, COALESCE(SUM(at > ?1), 0) AS hour FROM enquiry_sends
      WHERE ip = ?2 AND at > ?3`).bind(at - HOUR, ip, at - DAY).first();
  if (sent.hour >= PER_HOUR || sent.day >= PER_DAY) return false;
  await db.batch([
    db.prepare('INSERT INTO enquiry_sends (ip, at) VALUES (?, ?)').bind(ip, at),
    db.prepare('DELETE FROM enquiry_sends WHERE at < ?').bind(at - DAY),
  ]);
  return true;
}

/* The enquiry ---------------------------------------------------------------- */
// The enquiry as it will be posted, read from the form, or { problem: field } for the
// first thing that isn't right ('trap' for the trap). Nothing else in the body counts.
// The limits: a name up to 80 characters, a phone or Zalo number up to 40, an email
// address up to 120 (needed for a group; it must look like one), a date from today in
// Hanoi to two years on, guests from the form's fewest (ten for a group) to 500, the
// occasion and the night up to 120, the budget up to 80, the notes up to 1,000.
function read(body, now) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { problem: 'body' };
  const form = typeof body.kind === 'string' ? FORMS.get(body.kind) : undefined;
  if (!form) return { problem: 'kind' };
  if (typeof body.lang !== 'string' || !Object.hasOwn(LANGUAGES, body.lang)) return { problem: 'lang' };
  // The trap: a box no guest sees or can reach (the form's "topic"). Only a program
  // that fills in whatever it finds puts anything in it.
  if (body.topic !== undefined && body.topic !== '') return { problem: 'trap' };

  const r = { kind: body.kind, lang: body.lang };
  for (const [, field] of form.lines) {
    if (field === 'email') {
      const email = oneLine(body.email ?? '', 120);
      if (email === undefined || (email ? !EMAIL.test(email) : form.email)) return { problem: 'email' };
      r.email = email;
    } else if (field === 'date') {
      // From today on, in Hanoi, where the table is
      if (!isDay(body.date) || body.date < hanoiDay(now) || body.date > hanoiDay(now + AHEAD * 86400e3)) {
        return { problem: 'date' };
      }
      r.date = body.date;
    } else if (field === 'guests') {
      if (!Number.isInteger(body.guests) || body.guests < form.least || body.guests > MOST_GUESTS) return { problem: 'guests' };
      r.guests = body.guests;
    } else {
      const [most, needed] = TEXT[field];
      const value = oneLine(body[field] ?? '', most);
      if (value === undefined || (needed && !value)) return { problem: field };
      r[field] = value;
    }
  }
  return r;
}

// The message for the team's chat. Every label is there every time, in the same
// order, with a dash where nothing was typed, so the block always reads the same way.
// Each value sits on its own label's line, as text and nothing more: oneLine() made it
// one line, and plain() keeps it from being a mention or a link (an email address goes
// as name@example. com, so that isn't one either). The date is written out with its
// day of the week (Sat 19 Dec 2026): Sol is closed on Mondays.
function message(r) {
  const form = FORMS.get(r.kind);
  const lines = [form.title];
  for (const [label, field] of form.lines) {
    const value = field === 'date' ? when(r.date) : field === 'guests' ? String(r.guests) : plain(r[field]);
    lines.push(label + ': ' + (value || '—'));
  }
  lines.push('Language: ' + LANGUAGES[r.lang]);
  lines.push('_Sent from sol.pizza/booking_');
  return lines.join('\n');
}
