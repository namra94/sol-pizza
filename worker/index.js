/* sol.pizza — the Worker in front of the static site.
   The site is the files in dist/ (build/gen.py). wrangler.jsonc runs this first for
   every address but the careers pages and what they need, which Cloudflare serves
   as they are, so nothing here can get in their way. It
     - keeps /dough/ (the dough calculator, the dough log) behind the kitchen
       password, the secret DOUGH_PASSWORD (README-DEPLOY.md, "The kitchen");
     - keeps the dough log in D1 (the DOUGH_DB binding) and serves it as JSON for
       the pages and as a CSV to download;
     - keeps /backoffice/ behind the staff password, the secret BACKOFFICE_PASSWORD,
       and sends its purchase requests to Google Chat (worker/backoffice.js;
       README-DEPLOY.md, "The back office: purchase requests");
     - keeps the main site behind the site password while the secret SITE_PASSWORD
       is set (README-DEPLOY.md, "The site password");
     - takes the sign-ups for the email list from the form in every footer, from
       everyone, with or without the site password (POST /api/newsletter), keeps the
       list in a database of its own (the PEOPLE_DB binding) and shows it at
       /newsletter-list/, behind the secret NEWSLETTER_PASSWORD (worker/newsletter.js;
       README-DEPLOY.md, "What people send us");
     - takes job applications the same way (POST /api/apply, then the CV by itself,
       PUT /api/apply/<ref>/cv, into the bucket CVS), keeps them in that database and
       shows them at /applications/, behind the secret APPLICATIONS_PASSWORD
       (worker/applications.js);
     - every night, deletes what that database has promised to delete (scheduled(),
       below).
   These are the sections below (KITCHEN, OFFICE, NEWS, HIRING, SITE), each with its
   own password, cookie, pages and API, and the name of its database, so one password
   never opens another.
   Signed in = the section's cookie (sol_dough, sol_office, sol_news, sol_hiring,
   sol_site): an expiry and an HMAC of it keyed with that password, so changing a
   password signs every phone out of its section, and with the secret SESSION_KEY,
   which no person ever types, so no cookie can be made from a guessed password
   (sessionKey(), below). With no password set (a Preview,
   unless it's given one), the kitchen, the back office, the email list and the
   applications stay locked and say so, and the main site is simply open: that
   password is its switch. With no database the calculator works but the log says it
   isn't set up, and so does the back office; the email list and the applications,
   whose pages are nothing without theirs, can't be signed in to until it is bound.
   Anything else that reaches the Worker goes to the static site, which shows the
   page or the 404 page. */

import * as applications from './applications.js';
import * as backoffice from './backoffice.js';
import * as newsletter from './newsletter.js';
import { brief, bytes, connection } from './guard.js';

const SESSION_DAYS = 30;
const PAGE = 50;                        // log entries per page
const MAX_TRIES = 10;                   // wrong passwords per address per 15 minutes
const TRIES_WINDOW = 15 * 60;

// Security headers as dist/_headers sets them on the static site: _headers doesn't
// reach what the Worker answers. The kitchen's pages are private and never cached.
const SECURITY = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
};
const PRIVATE = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow' };

// The places behind a password. The HMAC keys start with the section's key, so
// the kitchen's are what they have always been and every phone stays signed in.
// db: the binding of the database the section keeps its tables in, its sign-in limit
// included. The kitchen's holds the back office's and the main site's too; what people
// send us has one of its own (PEOPLE_DB), so restoring the dough log can't bring back
// someone who asked to be taken off a list.
const KITCHEN = {
  password: 'DOUGH_PASSWORD', cookie: 'sol_dough', key: 'sol-dough', failures: 'dough_login_failures',
  home: '/dough/', login: '/dough/login/', api: '/api/dough/', db: 'DOUGH_DB',
  next: /^\/dough\/[\w\-./?=&%]*$/,     // where signing in may lead
  redirects: {},                         // its redirects' headers, as they have always been
};
const OFFICE = {
  password: 'BACKOFFICE_PASSWORD', cookie: 'sol_office', key: 'sol-office', failures: 'backoffice_login_failures',
  home: '/backoffice/', login: '/backoffice/login/', api: '/api/backoffice/', db: 'DOUGH_DB',
  next: /^\/backoffice\/[\w\-./?=&%]*$/,
  redirects: SECURITY,                   // the security headers go on its redirects too
};
// The email list: not the staff password, which everyone who orders supplies has.
// needs: there is no signing in until its database is bound as well, and the secret
// SESSION_KEY set. Its pages show nothing without the database, and its wrong tries are
// counted there: a password set before the database could be guessed at with no limit.
// And without the key a cookie could be made from a guessed password, with no sign-in at
// all (sessionKey(), below): what is behind this password is people's details.
const NEWS = {
  password: 'NEWSLETTER_PASSWORD', cookie: 'sol_news', key: 'sol-news', failures: 'newsletter_login_failures',
  home: '/newsletter-list/', login: '/newsletter-list/login/', api: '/api/newsletter-list/', db: 'PEOPLE_DB', needs: true,
  next: /^\/newsletter-list\/[\w\-./?=&%]*$/,
  redirects: SECURITY,
};
// The applications: a password of its own again, for the people who hire
const HIRING = {
  password: 'APPLICATIONS_PASSWORD', cookie: 'sol_hiring', key: 'sol-hiring', failures: 'applications_login_failures',
  home: '/applications/', login: '/applications/login/', api: '/api/applications/', db: 'PEOPLE_DB', needs: true,
  next: /^\/applications\/[\w\-./?=&%]*$/,
  redirects: SECURITY,
};
// The main site, in each language: one password and one cookie, a sign-in page each
const SITE = {
  password: 'SITE_PASSWORD', cookie: 'sol_site', key: 'sol-site', failures: 'site_login_failures',
  home: '/', login: '/login/', api: '/api/site/', db: 'DOUGH_DB',
  next: /^\/(?!\/|api\/)[\w\-./?=&%]*$/,  // any page of this site, never //another.site or the API
  redirects: SECURITY,
};
const SITE_VI = { ...SITE, home: '/vi/', login: '/vi/login/', api: '/api/site-vi/' };

// What people send us, and the pages where the team reads it: an error on one of
// these addresses is logged by its kind alone (guard.js, brief()), since an error's own
// sentence can quote what it was given, and nothing a person typed goes in a log.
const PEOPLE = /^\/(api\/(newsletter(-list)?|apply|applications)|newsletter-list|applications)(\/|$)/;

// Is this one of the site's own deploys, answering at an address of Cloudflare's?
// Cloudflare gives the Worker an address ending workers.dev, and every deploy of it one
// more of its own, for good. A Preview has such an address too, but a Preview is given
// no database (wrangler.jsonc, "previews"). One that has a database is a deploy of
// sol.pizza: it runs with the real databases and the secrets it had when it was made, so
// a password changed since still opens it there, and nothing done there is logged. From
// the first deploy with this rule on, the Worker answers "not found" to everything it is
// asked at such an address. (The careers pages, the applicants' notice and the files
// they load never run the Worker, so they are still served there, as on sol.pizza: they
// are public, and their two forms, which do run it, save nothing there. The deploys made
// before this rule stay as they were made, old passwords and all, until they are closed:
// README-DEPLOY.md, "The addresses Cloudflare gives every deploy".)
function elsewhere(url, env) {
  return /\.workers\.dev\.?$/.test(url.hostname) && !!(env.DOUGH_DB || env.PEOPLE_DB || env.CVS);
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    if (elsewhere(url, env)) return new Response('Not found\n', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8', ...SECURITY, ...PRIVATE } });
    try {
      if (path.startsWith('/api/')) return await api(request, env, url, ctx);
      if (path === '/dough' || path.startsWith('/dough/')) return await pages(KITCHEN, request, env, url);
      if (path === '/backoffice' || path.startsWith('/backoffice/')) return await pages(OFFICE, request, env, url);
      if (path === '/newsletter-list' || path.startsWith('/newsletter-list/')) return await pages(NEWS, request, env, url);
      if (path === '/applications' || path.startsWith('/applications/')) return await pages(HIRING, request, env, url);
      return await mainSite(request, env, url);
    } catch (err) {
      // (the start of the address only: /api/apply, /applications. What follows it can be anything)
      if (PEOPLE.test(path)) console.error('error at ' + path.split('/').slice(0, path.startsWith('/api/') ? 3 : 2).join('/') + ': ' + brief(err));
      else console.error(err);
      return json({ error: 'server' }, 500);
    }
  },

  // The nightly tidy (wrangler.jsonc, triggers: 20:00 UTC, which is 03:00 in Hanoi).
  // Cloudflare waits for it to finish; a Preview is never sent one. A night that
  // couldn't do everything ends in an error, which Cloudflare records (Workers →
  // sol-pizza → Settings → Trigger Events), where nobody looks unasked: so it also says
  // so in the applications' Chat space, in the night's own words (nightly(), below:
  // what wasn't done and the failure's kind, never anything a person typed).
  async scheduled(controller, env) {
    try {
      await nightly(env);
    } catch (err) {
      await applications.tellNight(env, err instanceof Error ? err.message : 'nightly: Error');
      throw err;
    }
  },
};

/* Responses ------------------------------------------------------------------ */
function withHeaders(res, headers) {
  const out = new Response(res.body, res);
  for (const [k, v] of Object.entries(headers)) out.headers.set(k, v);
  return out;
}

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...SECURITY, ...PRIVATE },
  });
}

function redirect(to, extra = {}) {
  return new Response(null, { status: 303, headers: { Location: to, ...PRIVATE, ...extra } });
}

/* Signing in ----------------------------------------------------------------- */
const enc = new TextEncoder();

async function hmac(key, data) {
  const k = await crypto.subtle.importKey('raw', enc.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', k, enc.encode(data)));
  return [...sig].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// Compares two strings of the same length without stopping at the first difference
function same(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

// Both sides hashed first, so the comparison takes the same time whatever was typed
async function rightPassword(s, given, env) {
  const key = s.key + '-password';
  return same(await hmac(key, given), await hmac(key, env[s.password]));
}

// What a section's cookie is signed with. Its password is part of it, so changing a
// password signs every phone out of that section. But a cookie signed with the password
// alone can be made by anyone who guesses the password: sent with any request, the
// answer says whether the guess was right, with no sign-in and none of its ten tries;
// and one cookie in the wrong hands lets its holder try passwords at home. So the secret
// SESSION_KEY (64 random characters, put once: README-DEPLOY.md, "The session key") is
// part of the key wherever it is set, and no guess at a password makes a cookie. The
// email list and the applications can't be signed in to without it (needs, above). The
// kitchen, the back office and the main site work without it as they always have, as
// strong as their passwords, and with it once it is there. Changing it signs everyone
// out of everything.
function sessionKey(s, env) {
  const secret = sessionSecret(env);
  return s.key + '-session\n' + (secret ? secret + '\n' : '') + env[s.password];
}

// The session key as it is set, or '' where there is none: not set, blank, or too short
// to be what it is put as (64 random characters, made by a command and never typed). A
// word typed at wrangler's prompt by a slip would be as easy to guess as a password, and
// must not pass for the key: the two pages that need one then say they aren't set up,
// and the slip is seen.
function sessionSecret(env) {
  const secret = typeof env.SESSION_KEY === 'string' ? env.SESSION_KEY.trim() : '';
  return secret.length >= 32 ? secret : '';
}

async function session(s, env, exp) {
  return exp + '.' + (await hmac(sessionKey(s, env), String(exp)));
}

function cookie(s, value, maxAge) {
  return `${s.cookie}=${value}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`;
}

// Can this section be signed in to on this copy of the site? With its password set,
// and, where it needs them (needs, above), its database bound and the session key set.
function setUp(s, env) {
  return !!env[s.password] && (!s.needs || (!!env[s.db] && !!sessionSecret(env)));
}

// A cookie is good until the time it carries, and never for longer than a sign-in gives
// (30 days, and a minute for two clocks that disagree): the time is the cookie's own
// word, and one made to last for ever is turned away.
async function signedIn(s, request, env) {
  if (!setUp(s, env)) return false;
  const m = new RegExp(`(?:^|;\\s*)${s.cookie}=(\\d+)\\.([0-9a-f]{64})(?:;|$)`).exec(request.headers.get('Cookie') || '');
  const now = Date.now() / 1000;
  if (!m || Number(m[1]) < now || Number(m[1]) > now + SESSION_DAYS * 86400 + 60) return false;
  return same(await session(s, env, m[1]), `${m[1]}.${m[2]}`);
}

// Where to go after signing in: a page of the same section, never somewhere else
function safeNext(s, next) {
  return typeof next === 'string' && s.next.test(next) && !next.includes('..') &&
    !next.startsWith(s.login) ? next : s.home;
}

function loginUrl(s, next, flag) {
  const q = [];
  if (flag) q.push(flag + '=1');
  if (next !== s.home) q.push('next=' + encodeURIComponent(next));
  return s.login + (q.length ? '?' + q.join('&') : '');
}

/* The sections' pages -------------------------------------------------------- */
function isLogin(s, path) {
  return [s.login.slice(0, -1), s.login, s.login + 'index.html'].includes(path);
}

// Behind the password while SITE_PASSWORD is set. Without it the site is open, as it
// was before there was a password, and its sign-in page has nothing to do.
async function mainSite(request, env, url) {
  const s = /^\/vi(\/|$)/.test(url.pathname) ? SITE_VI : SITE;
  if (env[s.password]) return pages(s, request, env, url);
  if (isLogin(s, url.pathname)) return redirect(s.home, s.redirects);
  return withHeaders(await env.ASSETS.fetch(request), SECURITY);
}

async function pages(s, request, env, url) {
  const path = url.pathname;
  const next = safeNext(s, url.searchParams.get('next'));
  if (isLogin(s, path)) {
    if (await signedIn(s, request, env)) return redirect(next, s.redirects);
    const flag = !setUp(s, env) ? 'off' : ['wrong', 'wait'].find((f) => url.searchParams.has(f));
    let rewriter = new HTMLRewriter().on('input[name="next"]', {
      element(el) { el.setAttribute('value', next); },
    });
    if (flag) {
      rewriter = rewriter.on(`[data-if="${flag}"]`, { element(el) { el.removeAttribute('hidden'); } });
    }
    return withHeaders(rewriter.transform(await env.ASSETS.fetch(request)), { ...SECURITY, ...PRIVATE });
  }
  if (!(await signedIn(s, request, env))) return redirect(loginUrl(s, safeNext(s, path + url.search)), s.redirects);
  return withHeaders(await env.ASSETS.fetch(request), { ...SECURITY, ...PRIVATE });
}

/* The API -------------------------------------------------------------------- */
async function api(request, env, url, ctx) {
  const path = url.pathname;
  const method = request.method;
  // The forms everyone may send, before any section is picked: they ask for no
  // sign-in, not even the site password's, as the careers pages they are on are open
  // without one
  if (path === '/api/newsletter') return form(await newsletter.signUp(request, url, await people(env)), 'POST');
  // (what may finish after the answer has gone: the line for Google Chat, which the
  // applicant isn't kept waiting for, and a CV on its way into the bucket, whose phone
  // may have gone)
  const later = (promise) => (ctx && ctx.waitUntil ? ctx.waitUntil(promise) : promise);
  if (path === '/api/apply') return form(await applications.apply(request, env, url, await people(env), later), 'POST');
  const file = /^\/api\/apply\/([^/]+)\/cv$/.exec(path);
  if (file) {
    if (!applications.REF.test(file[1])) return json({ error: 'not found' }, 404);
    return form(await applications.cv(request, env, url, await people(env), file[1], later), 'PUT');
  }
  const s = [KITCHEN, OFFICE, NEWS, HIRING, SITE, SITE_VI].find((x) => path.startsWith(x.api));
  if (!s) return json({ error: 'not found' }, 404);
  if (path === s.api + 'login') return login(s, request, env, url);
  if (path === s.api + 'logout') return logout(s, request, url);
  if (s.cookie === SITE.cookie) return json({ error: 'not found' }, 404);    // the main site has no API of its own
  if (!(await signedIn(s, request, env))) return json({ error: 'signed out' }, 401);
  // Changes come from the section's own pages only
  const origin = request.headers.get('Origin');
  if (method !== 'GET' && method !== 'HEAD' && origin && origin !== url.origin) return json({ error: 'forbidden' }, 403);
  if (!env[s.db]) return json({ error: 'no database' }, 503);
  const db = await database(env, s);
  if (s === OFFICE) return office(request, env, url, db);
  if (s === NEWS) return news(request, url, db);
  if (s === HIRING) return hiring(request, env, url, db);

  if (path === '/api/dough/log' && method === 'GET') return list(db, url);
  if (path === '/api/dough/log' && method === 'POST') return add(db, request);
  if (path === '/api/dough/log.csv' && method === 'GET') return csv(db);
  const one = /^\/api\/dough\/log\/(\d+)$/.exec(path);
  if (one && method === 'DELETE') {
    const res = await db.prepare('DELETE FROM dough_log WHERE id = ?').bind(Number(one[1])).run();
    return res.meta.changes ? json({ ok: true }) : json({ error: 'not found' }, 404);
  }
  return json({ error: 'not found' }, 404);
}

// Does a request that changes something come from somewhere else? A browser says where a
// POST comes from (Origin). One that says nothing is let through, as it always was: an
// old browser's own form, and no other site's page can send the cookie with it
// (SameSite=Lax).
function fromElsewhere(request, url) {
  const origin = request.headers.get('Origin');
  return !!origin && origin !== url.origin;
}

// Signing out is the page's own button, a form that posts. A link, or another site's
// page, signs nobody out.
function logout(s, request, url) {
  if (request.method !== 'POST' || fromElsewhere(request, url)) return redirect(s.home, s.redirects);
  return redirect(s.login, { ...s.redirects, 'Set-Cookie': cookie(s, '', 0) });
}

async function login(s, request, env, url) {
  if (request.method !== 'POST') return redirect(s.login, s.redirects);
  // From the sign-in page itself. Another site's page that sent wrong passwords would
  // have them counted against its visitor's own connection, and after ten that
  // connection waits 15 minutes, right password or not.
  if (fromElsewhere(request, url)) return json({ error: 'forbidden' }, 403);
  // A password and an address to go on to: nothing longer is read
  const body = await bytes(request, 4096);
  if (body === null) return json({ error: 'too large' }, 413);
  const form = new URLSearchParams(new TextDecoder().decode(body));
  const next = safeNext(s, form.get('next'));
  if (!setUp(s, env)) return redirect(loginUrl(s, next, 'off'), s.redirects);
  const db = env[s.db] ? await database(env, s) : null;
  // The connection as the forms' limit names it (guard.js): an IPv6 address by its /64,
  // since one phone can take any address in it and start counting afresh with each
  const ip = connection(request);
  const now = Math.floor(Date.now() / 1000);
  if (db) {
    // The try is noted before the password is looked at, by one statement that counts
    // the last 15 minutes' tries and notes this one only if there is room: counted and
    // noted apart, tries sent at the same moment would all get through. A right
    // password takes the connection's notes away again, its own included.
    const [noted] = await db.batch([
      db.prepare(`INSERT INTO ${s.failures} (ip, at) SELECT ?1, ?2
          WHERE (SELECT COUNT(*) FROM ${s.failures} WHERE ip = ?1 AND at > ?3) < ?4`).bind(ip, now, now - TRIES_WINDOW, MAX_TRIES),
      db.prepare(`DELETE FROM ${s.failures} WHERE at < ?`).bind(now - 86400),
    ]);
    if (!noted.meta.changes) return redirect(loginUrl(s, next, 'wait'), s.redirects);
  }
  if (!(await rightPassword(s, String(form.get('password') || ''), env))) return redirect(loginUrl(s, next, 'wrong'), s.redirects);
  if (db) await db.prepare(`DELETE FROM ${s.failures} WHERE ip = ?`).bind(ip).run();
  const maxAge = SESSION_DAYS * 86400;
  return redirect(next, { ...s.redirects, 'Set-Cookie': cookie(s, await session(s, env, now + maxAge), maxAge) });
}

/* The back office's API ------------------------------------------------------ */
// What the forms ask for; the work is in worker/backoffice.js.
async function office(request, env, url, db) {
  const path = url.pathname;
  const method = request.method;
  if (path === '/api/backoffice/form' && method === 'GET') return json(await backoffice.form(env, db));
  if (path === '/api/backoffice/purchases' && method === 'GET') return json(await backoffice.purchases(db));
  if (path === '/api/backoffice/purchase' && method === 'POST') {
    if (!(request.headers.get('Content-Type') || '').startsWith('application/json')) return json({ error: 'json' }, 415);
    let body;
    try { body = await request.json(); } catch { return json({ error: 'json' }, 400); }
    const [status, out] = await backoffice.purchase(env, db, body);
    return json(out, status);
  }
  return json({ error: 'not found' }, 404);
}

/* What people send us: the email list and the applications ------------------- */
// The answer to a form anyone may send: what the form's own file decided, and for a
// request made the wrong way, the way it takes.
function form([status, out], method) {
  return status === 405 ? withHeaders(json(out, status), { Allow: method }) : json(out, status);
}

// The database for what people send us, with both forms' tables made, or null where
// there is none (a Preview): the forms then make a dry run, or say they aren't set up
// (guard.js).
async function people(env) {
  if (!env[NEWS.db]) return null;
  await database(env, NEWS);
  return database(env, HIRING);
}

// What /newsletter-list/ asks for; the work is in worker/newsletter.js.
async function news(request, url, db) {
  const path = url.pathname;
  const method = request.method;
  if (path === '/api/newsletter-list/list' && method === 'GET') return json(await newsletter.list(db));
  if (path === '/api/newsletter-list/list.csv' && method === 'GET') {
    const { name, text } = await newsletter.csv(db);
    return new Response(text, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${name}"`,
        ...SECURITY, ...PRIVATE,
      },
    });
  }
  if (path === '/api/newsletter-list/change' && method === 'POST') {
    const [status, out] = await newsletter.change(request, db);
    return json(out, status);
  }
  return json({ error: 'not found' }, 404);
}

// What /applications/ asks for; the work is in worker/applications.js.
async function hiring(request, env, url, db) {
  const path = url.pathname;
  const method = request.method;
  if (path === '/api/applications/list' && method === 'GET') return json(await applications.list(db, url));
  if (path === '/api/applications/filled' && method === 'POST') return json(...swap(await applications.filled(request, db)));
  const one = /^\/api\/applications\/(\d{1,12})(\/cv|\/replied)?$/.exec(path);
  if (!one) return json({ error: 'not found' }, 404);
  const id = Number(one[1]);
  if (!one[2] && method === 'DELETE') return json(...swap(await applications.remove(env, db, id)));
  if (one[2] === '/replied' && method === 'POST') return json(...swap(await applications.replied(request, db, id)));
  if (one[2] === '/cv' && method === 'GET') {
    // The CV, to keep, never to open in the page: a download, under our own word for
    // what it is (nosniff is in SECURITY), and never cached
    const cv = await applications.download(env, db, id);
    if (!cv) return json({ error: 'not found' }, 404);
    return new Response(cv.body, {
      headers: { 'Content-Type': cv.type, 'Content-Disposition': `attachment; filename="${cv.name}"`, ...SECURITY, ...PRIVATE },
    });
  }
  return json({ error: 'not found' }, 404);
}

// [status, answer], as the forms' files give it, the way json() takes it
function swap([status, out]) {
  return [out, status];
}

/* Every night ---------------------------------------------------------------- */
// What the database for what people send us has promised to delete: the applications
// whose day has come, each with its CV; any CV left with no application; the rows of
// those who left the email list over a year ago; and everything the forms' limits
// kept, so a connection's address is never kept longer than a day. Each of the two by
// itself, so a bucket that can't be reached one night doesn't keep the email list from
// being tidied. The log gets how many went, never who. A night that couldn't do all of
// it ends in an error, so Cloudflare records the run as failed (Workers → sol-pizza →
// Settings → Trigger Events), and not as a good night: the error is our own words and
// the failure's kind (brief()), nothing a person typed.
async function nightly(env) {
  let db;
  try {
    db = await people(env);
  } catch (err) {
    console.error('nightly: ' + brief(err));
    throw new Error('nightly: ' + brief(err));
  }
  // No database: only sol.pizza itself is ever sent a night's run (a Preview never is),
  // so this is the binding gone from the real site, and nothing promised is being
  // deleted. That is a failed night, not a quiet one.
  if (!db) {
    console.error('nightly: no database (PEOPLE_DB)');
    throw new Error('nightly: no database (PEOPLE_DB)');
  }
  const now = Date.now(), undone = [];
  try {
    const gone = await applications.tidy(env, db, now);
    console.log(`nightly: ${gone.rows} applications deleted, ${gone.files} with a CV; ${gone.orphans} CVs with no application deleted`);
    if (gone.held) undone.push(`${gone.held} applications are due but have a CV, and there is no bucket (CVS) to delete it from`);
  } catch (err) {
    undone.push('the applications: ' + brief(err));
  }
  try {
    const left = await newsletter.tidy(db, now);
    console.log(`nightly: ${left} email-list rows deleted, a year after leaving`);
  } catch (err) {
    undone.push('the email list: ' + brief(err));
  }
  for (const what of undone) console.error('nightly: ' + what);
  if (undone.length) throw new Error('nightly: ' + undone.join('; '));
}

/* The log in D1 -------------------------------------------------------------- */
// The tables are made on first use, so a new database (and `wrangler dev`'s local
// one) needs no setup. To change them later, add a migration (README-DEPLOY.md).
// The back office keeps its own tables in the same database (backoffice.SCHEMA).
const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS dough_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    day TEXT NOT NULL,            -- the day it was mixed, YYYY-MM-DD
    logged_at TEXT NOT NULL,      -- when it was logged, UTC, ISO 8601
    made_by TEXT NOT NULL,
    balls INTEGER NOT NULL,
    ball_g REAL NOT NULL,
    dough_g REAL NOT NULL,
    kitchen_c REAL NOT NULL,      -- the kitchen's temperature, °C
    humidity REAL NOT NULL,       -- the kitchen's air humidity, %
    dough_c REAL,                 -- the dough's temperature after mixing, °C, if taken
    notes TEXT NOT NULL DEFAULT '',
    batch TEXT NOT NULL,          -- JSON: the calculator's boxes as they were set
    weights TEXT NOT NULL         -- JSON: what it said to weigh out, in totals
  )`,
  'CREATE INDEX IF NOT EXISTS dough_log_day ON dough_log (day, id)',
  'CREATE TABLE IF NOT EXISTS dough_login_failures (ip TEXT NOT NULL, at INTEGER NOT NULL)',
  'CREATE INDEX IF NOT EXISTS dough_login_failures_ip ON dough_login_failures (ip, at)',
];
const SITE_SCHEMA = [
  'CREATE TABLE IF NOT EXISTS site_login_failures (ip TEXT NOT NULL, at INTEGER NOT NULL)',
  'CREATE INDEX IF NOT EXISTS site_login_failures_ip ON site_login_failures (ip, at)',
];
// The sections whose tables this copy of the Worker has seen made. Only that they are
// made is kept, and only once the database has said so: never the work of making them.
// A request's own work is dropped when its visitor goes away, so a batch kept here to
// wait on could be left unfinished for good, and every later request that needed those
// tables would wait on it and answer nobody, until Cloudflare replaced this copy of the
// Worker. Requests that arrive together each ask for the tables themselves, which
// changes nothing once they are there (check/forms.js cuts a first request off).
const ready = new Set();

function tables(s) {
  if (s === OFFICE) return backoffice.SCHEMA;
  if (s === NEWS) return newsletter.SCHEMA;
  if (s === HIRING) return applications.SCHEMA;
  return s.cookie === SITE.cookie ? SITE_SCHEMA : SCHEMA;
}

// A section's database (s.db names its binding), with the section's tables made
async function database(env, s) {
  const schema = tables(s), db = env[s.db];
  if (!ready.has(schema)) {
    await db.batch(schema.map((sql) => db.prepare(sql)));
    ready.add(schema);
  }
  return db;
}

function entry(row) {
  return { ...row, batch: JSON.parse(row.batch), weights: JSON.parse(row.weights) };
}

// Newest day first; ?before=<day>.<id> continues after the last one shown
async function list(db, url) {
  const before = /^(\d{4}-\d{2}-\d{2})\.(\d+)$/.exec(url.searchParams.get('before') || '');
  const { results } = before
    ? await db.prepare('SELECT * FROM dough_log WHERE day < ?1 OR (day = ?1 AND id < ?2) ORDER BY day DESC, id DESC LIMIT ?3')
      .bind(before[1], Number(before[2]), PAGE + 1).all()
    : await db.prepare('SELECT * FROM dough_log ORDER BY day DESC, id DESC LIMIT ?1').bind(PAGE + 1).all();
  return json({ entries: results.slice(0, PAGE).map(entry), more: results.length > PAGE });
}

// What the calculator sends (dough.js, entry()). It checks every box against its
// range; this checks the shape and that the numbers are sane.
const BATCH_NUMBERS = ['balls', 'ball', 'waste', 'hydration', 'salt', 'yeast', 'oil', 'sugar', 'whole_wheat', 'rye',
  'pf_flour', 'pf_hydration', 'pf_yeast', 't_dough', 't_flour', 't_pf', 't_friction', 't_water'];
const WEIGHTS = ['dough', 'pizza', 'whole_wheat', 'rye', 'water', 'salt', 'yeast', 'oil', 'sugar', 'preferment',
  'water_c', 'ice'];

function isNum(x, lo, hi) { return typeof x === 'number' && Number.isFinite(x) && x >= lo && x <= hi; }

function validDay(day) {
  if (typeof day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  const d = new Date(day + 'T00:00:00Z');
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(day);
}

function check(body) {
  if (!body || typeof body !== 'object') return 'body';
  const { day, made_by: who, notes, kitchen_c: kc, humidity, dough_c: dc, batch, weights } = body;
  if (!validDay(day)) return 'day';
  if (typeof who !== 'string' || !who.trim() || who.length > 60) return 'made_by';
  if (typeof notes !== 'string' || notes.length > 1000) return 'notes';
  if (!isNum(kc, -10, 60)) return 'kitchen_c';
  if (!isNum(humidity, 0, 100)) return 'humidity';
  if (dc !== null && !isNum(dc, -10, 60)) return 'dough_c';
  if (!batch || typeof batch !== 'object' || Array.isArray(batch)) return 'batch';
  for (const [k, v] of Object.entries(batch)) {
    if (k === 'preferment') { if (!['none', 'poolish', 'biga'].includes(v)) return 'batch.preferment'; }
    else if (k === 'temp') { if (typeof v !== 'boolean') return 'batch.temp'; }
    else if (!BATCH_NUMBERS.includes(k) || !isNum(v, -100, 10000)) return 'batch.' + k;
  }
  if (!Number.isInteger(batch.balls) || batch.balls < 1 || !isNum(batch.ball, 1, 10000)) return 'batch.balls';
  if ((batch.whole_wheat || 0) + (batch.rye || 0) > 100) return 'batch.blend';
  if (!weights || typeof weights !== 'object' || Array.isArray(weights)) return 'weights';
  for (const [k, v] of Object.entries(weights)) {
    if (!WEIGHTS.includes(k) || !isNum(v, -1000, 1e7)) return 'weights.' + k;
  }
  if (!isNum(weights.dough, 0, 1e7)) return 'weights.dough';
  return null;
}

async function add(db, request) {
  if (!(request.headers.get('Content-Type') || '').startsWith('application/json')) return json({ error: 'json' }, 415);
  let body;
  try { body = await request.json(); } catch { return json({ error: 'json' }, 400); }
  const problem = check(body);
  if (problem) return json({ error: 'invalid', field: problem }, 400);
  const row = await db.prepare(
    `INSERT INTO dough_log (day, logged_at, made_by, balls, ball_g, dough_g, kitchen_c, humidity, dough_c, notes, batch, weights)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING *`,
  ).bind(body.day, new Date().toISOString(), body.made_by.trim(), body.batch.balls, body.batch.ball, body.weights.dough,
    body.kitchen_c, body.humidity, body.dough_c, body.notes.trim(), JSON.stringify(body.batch),
    JSON.stringify(body.weights)).first();
  return json({ entry: entry(row) }, 201);
}

// The whole log, oldest first, for a spreadsheet. A text cell that starts like a
// formula gets a ' in front, so the spreadsheet shows it rather than runs it.
async function csv(db) {
  const { results } = await db.prepare('SELECT * FROM dough_log ORDER BY day, id').all();
  const cols = [
    ['day', (e) => e.day], ['logged_at', (e) => e.logged_at], ['made_by', (e) => e.made_by],
    ['balls', (e) => e.balls], ['ball_g', (e) => e.ball_g], ['dough_g', (e) => e.dough_g],
    ['pizza_flour_pct', (e) => 100 - (e.batch.whole_wheat || 0) - (e.batch.rye || 0)],
    ['whole_wheat_pct', (e) => e.batch.whole_wheat], ['rye_pct', (e) => e.batch.rye],
    ['hydration_pct', (e) => e.batch.hydration], ['salt_pct', (e) => e.batch.salt],
    ['fresh_yeast_pct', (e) => e.batch.yeast], ['oil_pct', (e) => e.batch.oil], ['sugar_pct', (e) => e.batch.sugar],
    ['preferment', (e) => e.batch.preferment], ['pf_flour_pct', (e) => e.batch.pf_flour],
    ['pf_hydration_pct', (e) => e.batch.pf_hydration], ['pf_yeast_pct', (e) => e.batch.pf_yeast],
    ['kitchen_c', (e) => e.kitchen_c], ['humidity_pct', (e) => e.humidity],
    ['dough_target_c', (e) => e.batch.t_dough], ['dough_c', (e) => e.dough_c],
    ['water_c', (e) => e.weights.water_c], ['ice_g', (e) => e.weights.ice],
    ['pizza_flour_g', (e) => e.weights.pizza], ['whole_wheat_g', (e) => e.weights.whole_wheat],
    ['rye_g', (e) => e.weights.rye], ['water_g', (e) => e.weights.water], ['salt_g', (e) => e.weights.salt],
    ['fresh_yeast_g', (e) => e.weights.yeast], ['oil_g', (e) => e.weights.oil], ['sugar_g', (e) => e.weights.sugar],
    ['preferment_g', (e) => e.weights.preferment], ['notes', (e) => e.notes],
  ];
  const cell = (v) => {
    if (v === null || v === undefined) return '';
    if (typeof v === 'number') return String(v);
    const s = /^[=+\-@\t\r]/.test(v) ? "'" + v : v;
    return '"' + s.replace(/"/g, '""') + '"';
  };
  const lines = [cols.map(([name]) => name).join(',')]
    .concat(results.map(entry).map((e) => cols.map(([, get]) => cell(get(e))).join(',')));
  const today = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);   // Hanoi
  return new Response('﻿' + lines.join('\r\n') + '\r\n', {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="sol-dough-log-${today}.csv"`,
      ...SECURITY, ...PRIVATE,
    },
  });
}
