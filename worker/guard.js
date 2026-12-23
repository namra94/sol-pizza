/* sol.pizza — what the public forms share, for the Worker (worker/index.js answers
   POST /api/newsletter with worker/newsletter.js).
   A form that saves what a person types is open to everyone: it sits on the careers
   pages too, which stay open while the site password is on, so it can't ask for a
   sign-in. What stands in for one is here:
     - a request comes from this site's own pages, or it is turned away (ours());
     - it is JSON, and no longer than the form could make it (json(), bytes());
     - a box no person sees is empty (trapped());
     - each connection may send only so many in an hour and in a day (allowed()). For
       that the connection's address and the time are kept, and nothing else
       (connection()), and never for longer than a day: the nightly tidy deletes them
       all.
   And two rules about what is said and what is kept:
     - never "saved" when it wasn't. A Preview (a workers.dev address) has no database:
       it checks the form as sol.pizza would, saves nothing and says so, a dry run.
       sol.pizza without its database answers 503, and the page says it didn't go
       through (fate());
     - nothing a person typed goes in a log. What is logged about a failure is this
       folder's own words and the error's kind, never its sentence (brief()).
   These are the tested parts of the enquiry form taken out in December 2026
   (worker/enquiry.js on the branch claude/nov-review-3-enquiry). check/forms.js runs
   them here, against a real SQLite database. */

export const HOUR = 3600, DAY = 86400;

/* The request ---------------------------------------------------------------- */
// From this site's own pages only. A browser says where a POST or a PUT comes from
// (Origin), and a newer one how the two are related (Sec-Fetch-Site): another site's
// page is turned away, and so is anything that doesn't say.
export function ours(request, url) {
  const from = request.headers.get('Sec-Fetch-Site');
  return request.headers.get('Origin') === url.origin && (from === null || from === 'same-origin');
}

// The request's body, or null when it is longer than it may be: by what it says of
// itself first (Content-Length), then by what actually arrives, so that nothing longer
// is ever held.
export async function bytes(request, most) {
  if (Number(request.headers.get('Content-Length')) > most) return null;
  if (!request.body) return new Uint8Array(0);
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
  const all = new Uint8Array(size);
  let at = 0;
  for (const chunk of chunks) {
    all.set(chunk, at);
    at += chunk.byteLength;
  }
  return all;
}

// What a form sent: { body }, the JSON as an object, or { refused: [status, answer] }
// for what isn't a form's request: not JSON (415), longer than the form could make it
// (413), or not JSON after all (400). A failure to read it as JSON is never logged or
// repeated: the error's own sentence quotes what was typed.
export async function json(request, most) {
  if (!/^application\/json\s*(;|$)/i.test(request.headers.get('Content-Type') || '')) return { refused: [415, { error: 'json' }] };
  const all = await bytes(request, most);
  if (all === null) return { refused: [413, { error: 'too large' }] };
  let body;
  try { body = JSON.parse(new TextDecoder().decode(all)); } catch { return { refused: [400, { error: 'json' }] }; }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { refused: [400, { error: 'invalid', field: 'body' }] };
  return { body };
}

// The trap: a box no person sees or can reach (the form's "topic"). Only a program
// that fills in whatever it finds puts anything in it.
export function trapped(body) {
  return body.topic !== undefined && body.topic !== '';
}

/* An email address ----------------------------------------------------------- */
// The address in lower case, or null if it isn't one we take:
//   - plain letters only. A Vietnamese keyboard can turn nguyeen@ into nguyễn@, which
//     no mail server would deliver to: better to say so now than to lose the person;
//   - nor a domain with a part that starts xn--, which is how a browser's email box
//     hands a script an accent typed after the @: yahô.com arrives as xn--yah-mna.com,
//     plain letters, and not the address the person meant;
//   - its first character is a letter, a digit or _. A spreadsheet reads a cell that
//     starts with =, + or - as a formula, and the list is downloaded as one;
//   - a name, an @, and a domain of two or more parts, the last one letters first.
// The forms check the same way (build/design/site.js, build/design/apply.js), so the
// pages and the Worker agree on what an address is: check/forms.js holds the three
// patterns to being one.
const ADDRESS = /^(?![^@]*@(?:[^@]*\.)?xn--)[a-z0-9_][a-z0-9._%+'-]{0,63}@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{0,22}[a-z0-9]$/;

export function address(value) {
  if (typeof value !== 'string') return null;
  const typed = value.trim();
  // Before lower case, which would make a plain k of the Kelvin sign
  if (typed.length > 254 || !/^[\x21-\x7e]+$/.test(typed)) return null;
  const s = typed.toLowerCase();
  return ADDRESS.test(s) && !s.includes('..') && !s.includes('.@') ? s : null;
}

/* The limit per connection --------------------------------------------------- */
// What the limit keeps, in a table of the form's own: where a request came from and
// when. Nothing of what was typed. The nightly tidy empties the table (tidy() in the
// form's own file), so no row is kept longer than a day.
export function sends(table) {
  return [
    `CREATE TABLE IF NOT EXISTS ${table} (ip TEXT NOT NULL, at INTEGER NOT NULL)`,
    `CREATE INDEX IF NOT EXISTS ${table}_ip ON ${table} (ip, at)`,
  ];
}

// The connection a request came over, as Cloudflare names it (CF-Connecting-IP, which a
// visitor can't set): an IPv4 address as it is; an IPv6 one by its first four groups,
// its /64, since one phone or one router hands out many addresses under the same /64,
// and counting each alone would give every new one a fresh allowance. "local" where
// there is no such header (the checks). A sign-in's wrong tries are counted by the same
// name (login() in index.js).
export function connection(request) {
  const ip = (request.headers.get('CF-Connecting-IP') || 'local').toLowerCase();
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/.exec(ip);
  if (mapped) return mapped[1];
  if (!ip.includes(':')) return ip;
  const [head, tail = ''] = ip.split('::');
  const h = head ? head.split(':') : [], t = tail ? tail.split(':') : [];
  const groups = ip.includes('::') ? [...h, ...Array(Math.max(0, 8 - h.length - t.length)).fill('0'), ...t] : h;
  return groups.slice(0, 4).map((g) => g.replace(/^0+(?=.)/, '')).join(':') + '::/64';
}

// May this connection send another? One statement counts what it has sent in the last
// hour and the last day and notes this one only if there is room. As two statements,
// everything sent at the same moment would get through: each would count before any of
// the others was noted.
export async function allowed(db, table, ip, now, perHour, perDay) {
  const at = Math.floor(now / 1000);
  const noted = await db.prepare(`INSERT INTO ${table} (ip, at) SELECT ?1, ?2
      WHERE (SELECT COUNT(*) FROM ${table} WHERE ip = ?1 AND at > ?3) < ?4
        AND (SELECT COUNT(*) FROM ${table} WHERE ip = ?1 AND at > ?5) < ?6
      RETURNING 1 AS noted`).bind(ip, at, at - HOUR, perHour, at - DAY, perDay).first();
  return noted !== null;
}

/* What is said, and what is logged ------------------------------------------- */
// Where what a form sent can go: 'save' with a database; without one, 'dry' on a
// Preview (a workers.dev address), whose answer says nothing was saved, and 'off'
// anywhere else, sol.pizza itself, which answers 503.
export function fate(db, url) {
  if (db) return 'save';
  return /\.workers\.dev\.?$/.test(url.hostname) ? 'dry' : 'off';
}

// An error, for the log: its kind and the database's own code words (D1_ERROR,
// SQLITE_CONSTRAINT), never its sentence, which can quote what it was given.
export function brief(err) {
  const name = err && typeof err.name === 'string' && /^[A-Za-z]{1,40}$/.test(err.name) ? err.name : 'Error';
  const codes = String((err && err.message) || '').match(/\b(?:D1|SQLITE)_[A-Z_]{2,40}\b/g) || [];
  return [name, ...new Set(codes)].join(' ');
}

// Hanoi's clock (UTC+7 all year): 2026-12-23, and 2026-12-23 14:05
export function hanoiDay(ms) {
  return new Date(ms + 7 * 3600e3).toISOString().slice(0, 10);
}

export function hanoiTime(ms) {
  return new Date(ms + 7 * 3600e3).toISOString().slice(0, 16).replace('T', ' ');
}
