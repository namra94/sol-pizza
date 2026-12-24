# Deploying sol.pizza

The site is a Cloudflare Worker with static assets (`wrangler.jsonc`, Worker name
`sol-pizza`) in the Cloudflare account **Polarized Jar**
(`8c4ec4948dc4732b29398c10fcb2020b`, pinned as `account_id` in `wrangler.jsonc`).
Everything is generated from `build/gen.py`; nothing binary lives in git: fonts
come from npm, the share-card PNGs are unpacked from `build/assets.b64.json`.

The login arman@sol.pizza also sees a second account, "Arman@sol.pizza's
Account", which has an older `sol-pizza` Worker that doesn't serve the domain.
Deploy and roll back in Polarized Jar only.

## Cloudflare Workers Builds (automatic on every push to main)

Connected. Workers → sol-pizza → Settings → Builds:

| Setting              | Value                              |
| -------------------- | ---------------------------------- |
| Production branch    | `main`                             |
| Build command        | `npm run build`                    |
| Deploy command       | `npx wrangler deploy`              |
| Preview command      | `npx wrangler preview` (other branches) |
| Root directory       | `/`                                |

The build image has Node 24 and Python 3.13, which is all the build needs. Each
build shows up as a "Workers Builds: sol-pizza" check on the commit in GitHub.
`npm run build` builds the **public** site (every page not in `HIDDEN`, which is
empty: the whole site; see "Build modes" in `build/README.md`), except on the
`full-site` branch below, and every build log starts with the mode it built.

A push to any other branch runs a **preview build**: the same build, then
`npx wrangler preview`, which puts that branch on its own Preview URL (posted on
the pull request) and leaves sol.pizza alone. The URL is the branch name, with
`/` as `-`, then `-sol-pizza.polarized-jar.workers.dev`: the branch `public-cut`
is at `https://public-cut-sol-pizza.polarized-jar.workers.dev`. A pull request's
preview shows the public site, as `main` would deploy it. It needs the
`"previews": {}` block in `wrangler.jsonc`; without it every preview build fails.
Preview URLs are public unless Cloudflare Access protects them.

## full-site: the whole site on a Preview URL

One stable link always shows `main` built in full, with `noindex`. While
`HIDDEN` (in `build/gen.py`) is empty it matches sol.pizza; a page taken down
stays reviewable there:

**https://full-site-sol-pizza.polarized-jar.workers.dev**

That is the Preview URL of the branch `full-site`. The GitHub Actions workflow
`.github/workflows/full-site.yml` force-pushes `main` to `full-site` on every push
to `main`, and on `full-site` the build sees `WORKERS_CI_BRANCH=full-site` and
builds the full site: every page, as `npm run build:full` does, with `noindex`
(`X-Robots-Tag: noindex` on every response, `Disallow: /` in `robots.txt`) so
the preview stays out of search. It never touches sol.pizza: `full-site` isn't
the production branch.

- **Never commit to `full-site`.** It is a mirror of `main`, and the next push
  to `main` overwrites it. Work on a branch and merge to `main` as usual.
- To mirror by hand: GitHub → Actions → Mirror main to full-site → Run
  workflow. That only moves `full-site` when `main` has moved; to rebuild the
  same commit (say its `full-site` build failed), rerun that build from its
  check on GitHub (the "Workers Builds: sol-pizza" check → Details → Rerun).
- `full-site` is the same commit as `main`, so each commit on `main` gets two
  "Workers Builds: sol-pizza" runs under one check name, the production deploy
  and the `full-site` preview, and GitHub shows the later one. To see whether
  sol.pizza deployed, look at Workers → sol-pizza → Deployments, not only the
  check on the commit.
- Never make `full-site` the production branch in Workers Builds: sol.pizza
  would serve the full site with `noindex`.
- To see the full build of a branch before it's merged, run `npm run build:full`
  and `npx wrangler dev` on your machine.

## full/…: a full preview for each pull request

A pull request's own preview shows the public site, as `main` would deploy it. To see the
sections still waiting for content before merging, each branch Claude works on has a
full twin: `.github/workflows/full-preview.yml` copies every push to `claude/<name>` to
`full/claude/<name>`, Workers Builds builds that as the full site (every page and
section, the "Content needed" markers, `noindex`), and it gets its own Preview URL:

**`https://full-claude-<name>-sol-pizza.polarized-jar.workers.dev`**

(for `claude/intl-1-foundations`: `https://full-claude-intl-1-foundations-sol-pizza.polarized-jar.workers.dev`).

- **Never commit to a `full/…` branch.** It's a copy; the next push overwrites it.
  Deleting `claude/<name>` deletes its copy.
- Like every preview, it's public but kept out of search. LAUNCH-CHECKLIST.md
  ("Previews") says how to put the previews behind a login.

## By hand

Only if Workers Builds is off; otherwise a push already deploys.

```
npm ci
npx wrangler login     # once
npm run deploy         # builds the public site into ./dist, then wrangler deploy
```

Always deploy with `npm run deploy`: it builds the public site
(`python3 build/gen.py --public`) right before `wrangler deploy`, so a full
build left in `./dist` by `npm run build:full` can't reach sol.pizza.

## Rolling back

The safer way back is the ordinary one: revert the change on `main` and merge. A deploy
keeps every secret as it is.

`npx wrangler rollback` is for when `main` can't be deployed:

```
npx wrangler deployments list        # note the version id that was live just before
npx wrangler rollback <version-id>
```

A version is the whole Worker as it was: its code and pages, **and its secrets and
bindings as they stood that day**. So rolling back also puts back that day's passwords
and webhook addresses, and takes away any database or bucket bound since.

- Go back to the deployment right before the bad one, whatever its Source says: a
  secret change is a version too, and that one has today's secrets. An older one, such
  as the last deploy from before a password was changed, makes the old password the
  live one again.
- When wrangler lists secrets that have changed since that version and asks whether to
  go on, a yes makes that version's old values the live ones until the next deploy. If
  one of them is a password changed because someone left, answer no and revert on
  `main` instead. (After a no, wrangler still prints that it deployed: look at
  `npx wrangler deployments list`.)
- Afterwards, revert the change on `main` and merge. While a rolled-back version is
  live, `npx wrangler secret put` is refused, and what wrangler then suggests builds on
  the bad version: follow none of it. The merge's deploy brings every secret back as it
  was before the rollback. Check with `npx wrangler versions view <the live id>`, sign
  in with today's passwords, and send one TEST sign-up and one TEST application.
- Once `SESSION_KEY` is set, going back past the first deploy that reads it signs
  everyone out of all five places, and so does coming forward again: tell the kitchen.

Don't roll back to a version deployed between the public/full split and the
commit "Whole site public again: HIDDEN = []". Versions carry no message, so go
by date: the first is `3d69d1d0…` (27 Sep 2026, 19:02 UTC). Those serve the
temporary site, home and jobs only, with About, Menu and Booking sent to `/`
with a 302. Versions from before the split serve the whole site as it was then,
without the new home tagline.

## Signing in: two things every password leans on

Five places have a password of their own: the main site, the kitchen, the back office,
the email list and the applications. Two things hold for all five.

### The session key

Signing in sets a cookie, good for 30 days and no longer. It is signed with the place's
password, so changing a password signs everyone out of that place, and with a secret no
person ever types, `SESSION_KEY`. Without that secret a cookie could be made from a
guessed password alone and tried against the site as fast as it answers, with none of
the ten tries the sign-in page allows. So:

- with no `SESSION_KEY`, `/newsletter-list/` and `/applications/` say signing in isn't
  set up, whatever their passwords: what is behind them is people's details. The main
  site, the kitchen and the back office work without it as they always have, as strong
  as their passwords;
- with it, every cookie of all five is signed with it too.

Everyone is signed out of all five places, and signs in once more with the password
they have, at the moment the key and a deploy that reads it are both live. That is
whenever the key is put again. The first time, it is the put itself if the change that
reads the key is already deployed, and that change's deploy if the key was put before
it: the Worker from before ignores the key. So tell the kitchen first and choose a time
outside service: wrong tries are counted per Wi-Fi ("Changing the password", under "The
kitchen").

Put it from this folder. The line makes 64 random characters and hands them straight to
Cloudflare: nobody sees them, and there is nothing to remember.

```
node -e "process.stdout.write(require('crypto').randomBytes(32).toString('hex'))" | npx wrangler secret put SESSION_KEY
```

Then look at the page, which is the real test: `sol.pizza/applications/login/` must not
say that signing in isn't set up. If it does, the key didn't arrive, or is shorter than
32 characters, which the Worker takes for none: run the line again.
`npx wrangler secret list` shows only that something by that name is there. Put the key
again if a phone or a laptop that was signed in is lost.

A password still has to be one nobody would guess: four or five unrelated words, or a
password manager's own. The ten tries per connection slow a guesser down at the sign-in
page. They don't stop one who has many connections.

### The addresses Cloudflare gives every deploy

Cloudflare gives the Worker an address of its own, `sol-pizza.polarized-jar.workers.dev`,
and every deploy one more, `<eight characters>-sol-pizza.polarized-jar.workers.dev` (the
start of the version's id, which GitHub's check on each commit of `main` shows to
anyone). Each is that deploy as it was made: its pages, its code, **the secrets it had
that day**, and the real databases. Nothing done there shows in the Worker's logs.

- From the first deploy with this rule (`elsewhere()` in `worker/index.js`), the Worker
  answers "not found" to everything it is asked at a `workers.dev` address that has a
  database. To see it, open the home page or `/dough/` there. The careers pages, the
  applicants' notice and their files never run the Worker, so they still show there,
  and their forms say it didn't go through. A Preview has no database, and works as
  before. `check/forms.js` holds the Worker to that.
- The deploys made before it stay as they were made, for as long as Cloudflare keeps
  them: 30 days at the least, and the 100 most recent with no end. On 24 Dec 2026, the
  day the rule went live, 22 of them still asked for the kitchen's password at their own
  address, back to 6 Oct, and those from before the site had its password (6 Nov) showed
  the whole site of their day. The newest of them is `85dda0b0` (24 Dec 2026, 02:39 in
  Hanoi), the only one with the people's database and both pages' passwords, and with
  nothing that was mended after it. At their addresses a password changed since **still
  works as it was**. So until they are closed, changing a password locks nobody out, and
  what was mended doesn't hold there: a guess at a password can be tried there with no
  limit. To list them: GitHub's check on each commit of `main` names its version, and
  `npx wrangler versions list` shows the last ten.
- To close them: Cloudflare → **Workers & Pages** → `sol-pizza` → **Settings** →
  **Domains & Routes**, and switch **Version URLs** off. Cloudflare has renamed it: it
  was Preview URLs, and a newer screen has it on the Domains tab, under Worker URL, as
  Preview. It is one switch, the one whose address begins `*-sol-pizza`. It closes every
  such address at once and takes the branch Previews with it, `full-site` and `full/…`
  too: `npx wrangler dev` is then the way to look at a change before it is merged. Or
  keep the Previews and put a login in front of them all (LAUNCH-CHECKLIST.md, section 7).
- Then try the newest, and the oldest with the kitchen's sign-in:
  `https://85dda0b0-sol-pizza.polarized-jar.workers.dev/jobs/` must no longer show the
  careers page, nor `https://e0e7cd1b-sol-pizza.polarized-jar.workers.dev/dough/login/`
  the kitchen's sign-in.
- With the switch off, every branch build says its Preview has no address, and how to
  give it one: `preview_urls: true` in `wrangler.jsonc`. Don't, unless the login is in
  front first: that line opens every older deploy's address again. `npm run check`
  refuses it.
- `wrangler.jsonc` names neither switch. A deploy turns the Worker's own `workers.dev`
  address back on, where the Worker now answers "not found", and leaves the other as
  the dashboard has it.
- A Preview that is given a password of its own to try something has neither of these
  two things: it counts no wrong tries and has no session key. Make that password a
  throwaway, never one used on sol.pizza, and take it off when the trying is done
  (`npx wrangler preview secret delete <NAME> --name <branch>`).

## The site password

While the secret `SITE_PASSWORD` is set on the `sol-pizza` Worker, every page but the
careers pages asks for it (`README.md`, "The site password"). The secret is the switch.

To turn it on, or to change the password, from this folder:

```
npx wrangler secret put SITE_PASSWORD     # type the password when asked
```

It takes effect at once, with no build. Changing it signs everyone out. After 10 wrong
tries from one address, signing in from it waits 15 minutes.

To turn it off and open the whole site again:

```
npx wrangler secret delete SITE_PASSWORD
```

That also takes effect at once. The sign-in page then goes to the home page. Every page
but careers keeps running the Worker until `run_worker_first` in `wrangler.jsonc` is put
back to `["/dough", "/dough/*", "/backoffice", "/backoffice/*", "/newsletter-list",
"/newsletter-list/*", "/applications", "/applications/*", "/api/*"]`, which is harmless
but worth doing once we're done. Every place with a password of its own must be on that
list: one left off would be served without its password (`npm run check` looks, for all
four: `check/forms.js`, "The configuration").

Previews have no such secret, so they stay open. To try it on one, give that Preview a
password of its own, a throwaway and never the real one ("The addresses Cloudflare gives
every deploy"): `npx wrangler preview secret put SITE_PASSWORD --name <branch>`. On your own
machine, set it in `.dev.vars` and run `npx wrangler dev`; to clear a local lockout:
`npx wrangler d1 execute sol-dough --local --command "DELETE FROM site_login_failures"`.

While it's on, search engines get a redirect to a `noindex` page for everything behind
it, so those pages start to drop out of Google, and they come back some time after it's
off. The careers pages stay in search as they were.

## The kitchen: password and dough log

`/dough/` (the dough calculator and the dough log) is behind the kitchen
password, and the log is kept in a D1 database. Both live in the Cloudflare
account, not the repo: the Worker's own code (`worker/index.js`, which runs first
for every address but the careers pages) reads the password from the secret `DOUGH_PASSWORD`
and the log from the binding `DOUGH_DB` (`wrangler.jsonc`). Without the
password, `/dough/` says signing in isn't set up and lets no one in.

### Setting it up (done 6 Oct 2026)

Both are in place: the database `sol-dough` (Polarized Jar, Eastern North
America; its id is in `wrangler.jsonc` and isn't a secret) and the secret
`DOUGH_PASSWORD` on the `sol-pizza` Worker. The Worker makes the log's tables
itself the first time it's used. Were they ever lost, from this folder:

```
npx wrangler d1 create sol-dough           # then put the database_id it prints into wrangler.jsonc
npx wrangler secret put DOUGH_PASSWORD     # type the kitchen password when asked
```

Use a passphrase the kitchen can type on a phone but nobody would guess: four
or five unrelated words. After 10 wrong tries from one address, signing in from
it waits 15 minutes.

### Changing the password

Do this when someone with the password leaves. Every phone is signed out and needs the
new one. In this order:

1. Close the addresses of the older deploys ("The addresses Cloudflare gives every
   deploy", above). Until then the old password still works at each of them.
2. Give people the new password, and pick a time outside service. Wrong tries are
   counted per connection, and the kitchen's Wi-Fi is one connection: ten tries with the
   old password inside 15 minutes and nobody on that Wi-Fi can sign in for 15 minutes,
   with the new one either. A phone on mobile data is not affected.
3. `npx wrangler secret put DOUGH_PASSWORD`, and type the new one when asked.
4. To see that it took: `npx wrangler deployments list` has a new entry with the Source
   "Secret Change" (its time is in UTC, seven hours behind Hanoi), and a signed-in phone
   is asked to sign in again.

The same goes for the other four passwords.

### Previews and full-site

Previews don't inherit production settings (`"previews": {}` in
`wrangler.jsonc`), so a branch's Preview URL and full-site have no database and
no password: their `/dough/` stays locked, and nothing on a Preview can touch the
real log. To try the kitchen on a Preview, give that Preview a password of its own, a
throwaway and never the kitchen's (`npx wrangler preview secret put DOUGH_PASSWORD --name
<branch>`); without a database there, the calculator works and the log says it isn't set
up.

### On your own machine

Copy `.dev.vars.example` to `.dev.vars` (git-ignored) and run `npm run build`
then `npx wrangler dev`: it signs in with the test password in that file and
keeps a local log in `.wrangler/` that never touches the real one. To clear a
local lockout: `npx wrangler d1 execute sol-dough --local --command "DELETE FROM dough_login_failures"`.

### The log's data

The log holds each batch, the kitchen's readings, notes and the name typed
under "Mixed by". To look at it outside the site:
`npx wrangler d1 execute sol-dough --remote --command "SELECT day, made_by, balls, ball_g FROM dough_log ORDER BY day DESC LIMIT 20"`.
D1's Time Travel can put the whole database back to an earlier minute (how far
back depends on the Cloudflare plan): `npx wrangler d1 time-travel restore sol-dough --timestamp=<when>`.
It rewinds everything logged since, so download the CSV first. The back office's
requests are in the same database: a restore rewinds those too.

## The back office: purchase requests

`/backoffice/` is for the team, behind one shared **staff password**, separate
from the kitchen's (README.md, "The back office"). Its first tool is the
**purchase request** (`/backoffice/purchase/`): anyone with the staff password
asks for **items only** on a phone (what, how much, for which station and by
when), and the Worker posts it to Google Chat, in the space **Sol · Supply**
("Supply" below and on the pages), as a 📝 **PURCHASE REQUEST**. Staff never
pick a supplier, a brand or a price: management chooses the supplier and the
brand when they order.

In Supply:

1. **The station's approver** reacts to the 📝 request: ✅ approved, or ❌
   declined, with the reason in the thread. The message mentions the Kitchen
   approver for a Kitchen request, the Bar & FOH approver for Bar and FOH.
2. **Management places the order**: they choose the supplier and the brand, and
   post the 🛒 orders with the Order Sheet's Order helper, one per supplier, so
   one request can become several orders. Arman's ✅ rules apply to those 🛒
   orders, as they always have: over 5,000,000đ before VAT, or a supplier that
   isn't Active.
3. **Once the orders are posted**, someone reacts 🛒 on the 📝 request.

| On | Reaction | Means |
| --- | --- | --- |
| a 📝 request | ✅ | Approved by the station's approver |
| | ❌ | Declined: the reason is in the thread |
| | 🛒 | Ordered: its 🛒 orders are posted |
| a 🛒 order | ✅ 📦 🚚 ❌ 🗂️ | As before: approved, ordered on Zalo, received and checked, cancelled, filed |

The website never posts a 🛒 order, and a 📝 request never has a 🛒 in it (one
typed in is left out): in Supply a 🛒 is an order to a supplier, and the Order
desk agent reads it that way. For the same reason the 📝 message's labels never
change once it's live.

The message mentions the station's approver and no one else, and nothing a
person types can make a mention or a link in it. Google Chat reads `<users/…>`
as a mention and `<address|words>` as a link, turns any web address it finds
into a link, and has no way to write `<` or `>` as plain text. So in a name, an
item, a unit or a note, `<` and `>` go as `‹` and `›`, and an address is opened
up with a space where it would start (`https: //…`, `www. …`, `example. com`):
still readable, never a link. That reaches a few ordinary words too
(`S.Pellegrino` goes as `S. Pellegrino`); a dot before a single letter or a
number stays as typed (`D.O.P.`, `2.5 kg`). Only the message changes: the
request is kept as typed, and Recent requests shows it that way.
`npm run check` proves it (`check/backoffice.js`).

Where its data is:

- **The requests** are kept in D1 (`backoffice_requests`), in the kitchen's
  database `sol-dough` through the same `DOUGH_DB` binding, next to the dough
  log. The Worker makes its tables the first time it's used.
- **What the form suggests** comes from those requests: the names that asked
  before, and the items asked for at each station, most-asked first, each with
  the unit used most (never a note). Nothing is kept anywhere else, and nothing
  about suppliers, brands, prices or people is in this repo, which is public.
- **Who it mentions** in Google Chat: the Google user ids in `wrangler.jsonc`
  (`vars`: `CHAT_APPROVER_KITCHEN`, `CHAT_APPROVER_BAR_FOH`), each in quotes:
  they're too long to be numbers. They aren't secrets. If an approver changes,
  change the id there. To find one: Google Contacts (contacts.google.com) →
  **Directory** → open the person: the id is the number at the end of the
  page's address. Without an id (digits and nothing else), the message names
  the role as text ("Kitchen approver") and mentions no one.

### The two secrets

| Secret | What it is |
| --- | --- |
| `BACKOFFICE_PASSWORD` | The staff password |
| `CHAT_WEBHOOK_URL` | The incoming webhook into Supply (below) |

```
npx wrangler secret put BACKOFFICE_PASSWORD     # type the staff password when asked
npx wrangler secret put CHAT_WEBHOOK_URL        # paste the webhook's address
```

Each one goes straight into Cloudflare: never into the repo, a chat or a
ticket. Without `BACKOFFICE_PASSWORD`, `/backoffice/` says signing in isn't set
up and lets no one in. Without `CHAT_WEBHOOK_URL`, requests are kept but marked
failed, and the sender sees why.

When Google Chat doesn't take a request, the sender is told the HTTP status and
Google's word for it ("Google Chat answered 404: NOT_FOUND"), or that there was
no answer, and to send it again: it's never posted twice. The webhook's address
is never part of what they're told. Chat takes one message a second in a space,
so of two requests sent in the same second the later one may be refused (429):
sending it again works.

The staff password: four or five unrelated words, easy to type on a phone.
After 10 wrong tries from one address, signing in from it waits 15 minutes.
Staff stay signed in on a phone for 30 days. **To change it** (when someone
with it leaves), run `npx wrangler secret put BACKOFFICE_PASSWORD` again: every
phone is signed out of the back office (not the kitchen) and needs the new one.
Read "Changing the password" under "The kitchen" first: the older deploys' addresses,
and the ten tries from one Wi-Fi, hold here too.

### Creating the Chat webhook

In a browser: webhooks can't be set up from the Chat app on a phone.

1. chat.google.com → the space **Sol · Supply** → the arrow next to its name →
   **Apps & integrations** → **Add webhooks**.
2. Name it "Sol Back Office" (the avatar's address can stay empty) → **Save**.
3. On the webhook's line, **⋮** → **Copy link**: that's the webhook's address
   (`https://chat.googleapis.com/v1/spaces/…`). Paste it into
   `npx wrangler secret put CHAT_WEBHOOK_URL`.

Anyone with that address can post to Supply. If it ever leaks: the same
**Apps & integrations** page → remove the webhook, add a new one, and put the
new address as above. If **Add webhooks** can't be clicked, incoming webhooks
are off for the organisation: a Google Workspace admin turns them on
(https://support.google.com/a/answer/7651360).

### Retiring Slack

Until the team moved to Google Chat (13 Nov 2026) the requests went to Slack's
#supply, through the secret `SLACK_WEBHOOK_URL`. Nothing reads it now. Once a
real request has arrived in Supply:

1. `npx wrangler secret delete SLACK_WEBHOOK_URL`.
2. In Slack, remove the webhook that address belonged to (api.slack.com/apps →
   Sol Back Office → **Incoming Webhooks**), or the app itself: until then the
   old address can still post to #supply.

### Retiring the Order Sheet's web app

Before staff asked for items only, the form read the Order Sheet's suppliers,
items and prices through an Apps Script web app bound to the sheet, set up with
#15. Nothing reads it now. Once this is live:

1. `npx wrangler secret delete ORDER_GUIDE_URL`.
2. In the Order Sheet, open **Extensions** → **Apps Script** → **Deploy** →
   **Manage deployments**, and archive the web app.
3. Delete the code that was pasted from `tools/order-sheet.gs` (no longer in
   this repo; its history has it). If it was merged into another file, take out
   only its part.
4. **Project Settings** (the gear) → **Script properties**: delete `TOKEN`.

The Order Sheet itself, its Order helper and the 🛒 format stay as they are.

### Previews and full-site

Locked, like the kitchen: a Preview gets no database, no passwords and no vars
(`"previews": {}` in `wrangler.jsonc`), so its `/backoffice/` says signing in
isn't set up, and nothing on a Preview can reach Google Chat.

### On your own machine

`.dev.vars` (copied from `.dev.vars.example`) has the test password
`local-office-test` and `BACKOFFICE_DRY_RUN=1`. Run `npm run build`, then
`npx wrangler dev`, and sign in at `http://localhost:8787/backoffice/`. In a dry
run requests are kept in the local database but never posted: the page shows the
message instead. There's no sample data: the form suggests nothing until a few
dry-run requests have been sent, then their names and items. Never set
`BACKOFFICE_DRY_RUN` on the real site.

- Stop `wrangler dev` before `npm run build`: a build empties `dist/`, and
  `wrangler dev` can stop with an error when files vanish under it.
- To clear a local lockout:
  `npx wrangler d1 execute sol-dough --local --command "DELETE FROM backoffice_login_failures"`.
- The requests sent locally:
  `npx wrangler d1 execute sol-dough --local --command "SELECT ref, slack_status, station, requested_by FROM backoffice_requests ORDER BY id DESC LIMIT 10"`.
- The message itself (its lines, what becomes of markup someone types, what a
  failed post says) is checked without a browser or `wrangler dev`:
  `node check/backoffice.js`, which `npm run check` runs too.

### The production smoke test

Once the branch is merged (Workers Builds deploys it):

1. On a phone, open sol.pizza/backoffice/ and sign in with the staff password.
2. **Purchase request**: any station, one item, and the note **TEST — ignore**.
   Preview the message, then **Send to Supply**: the page says "Sent to Supply"
   with a ref, `REQ-…`.
3. In Supply: the 📝 message, mentioning the station's approver by name (a
   real mention, not `<users/…>` as text). React ❌ to it (declined), so nobody
   orders it.
4. **Recent requests**: it's there, "Sent to Google Chat".

### The data

- `backoffice_requests`: each request: its ref (`REQ-YYMMDD-HHMM`, Hanoi time;
  `-2`, `-3`… for more in the same minute), the browser's request id (a retry
  never posts twice), who asked, the station, when it's needed, the items (name,
  quantity, unit, note), the note, the message and what Google Chat said (in
  `slack_status` and `slack_error`: the columns were named when requests went
  to Slack, and kept, so there was nothing to migrate). To look:
  `npx wrangler d1 execute sol-dough --remote --command "SELECT ref, created_at, requested_by, station, slack_status FROM backoffice_requests ORDER BY id DESC LIMIT 20"`.
- `backoffice_login_failures`: wrong passwords, for the 15-minute wait.
- Two tables from before staff asked for items only, left as they were. Nothing
  reads or writes them:
  - `backoffice_purchases`: the 🛒-format requests sent until then, each with
    its supplier. They aren't on Recent requests. To look:
    `npx wrangler d1 execute sol-dough --remote --command "SELECT ref, created_at, requested_by, supplier, slack_status FROM backoffice_purchases ORDER BY id DESC"`.
  - `backoffice_guide`: the Order Sheet's copy the form read then (one row).

  Once Arman is happy, drop them (D1's Time Travel, under "The log's data",
  rewinds the whole database if one is ever needed back):

  ```
  npx wrangler d1 execute sol-dough --remote --command "DROP TABLE IF EXISTS backoffice_guide"
  npx wrangler d1 execute sol-dough --remote --command "DROP TABLE IF EXISTS backoffice_purchases"
  ```

## What people send us

Two forms save what people type: the newsletter's, in every footer (`README.md`, "The
newsletter"), and the application form on each open role's page (`README.md`, "Jobs").
The team reads them at `/newsletter-list/` and `/applications/`. What they need lives in
the Cloudflare account, not the repo:

- a D1 database of their own, `sol-people` (the binding `PEOPLE_DB` in `wrangler.jsonc`);
- a private R2 bucket for the CVs, `sol-cvs` (the binding `CVS`);
- four secrets: `NEWSLETTER_PASSWORD`, `APPLICATIONS_PASSWORD`, `SESSION_KEY`, without
  which neither page can be signed in to ("The session key"), and, for the line in
  Google Chat, `APPLICATIONS_WEBHOOK_URL`.

The Worker's side is `worker/guard.js`, `worker/newsletter.js` and
`worker/applications.js`. Without the database bound, sol.pizza answers both forms with
"that didn't go through" (503), never with "you're on the list" or "we have your
application", and `npm run check` says which binding is missing (`check/forms.js`, "The
configuration").

In place since 24 Dec 2026: the database and the bucket, made and bound, and the two
passwords, the webhook's address and the session key (`npx wrangler secret list` shows
their names, never what they are). Don't put the session key again without a reason: each
put signs everyone out of all five places ("The session key", above).

### The database (made and bound on 24 Dec 2026)

`sol-people` is not the kitchen's `sol-dough`, on purpose. D1's Time Travel puts a whole
database back to an earlier minute, and restoring the dough log must never put back
someone who asked to be taken off the list, or an application that was deleted.

It is in place: `sol-people`, in the Polarized Jar account, in APAC, bound as `PEOPLE_DB`
in `wrangler.jsonc`. Were it ever lost, from this folder, so the pinned `account_id` is
used (if wrangler isn't signed in, run `npx wrangler login` first):

```
npx wrangler d1 create sol-people --location apac
```

If wrangler offers to add the binding to `wrangler.jsonc` itself, say no: it would name
it `sol_people`, and the Worker looks for `PEOPLE_DB`. The command prints the new
database's id (`npx wrangler d1 info sol-people` shows it again). Put it, by hand, in
place of the old one in the second entry of `d1_databases` in `wrangler.jsonc`:

```
{
  "binding": "PEOPLE_DB",
  "database_name": "sol-people",
  "database_id": "<the id>"
}
```

A binding goes in only once its database exists, and with its `database_id`: a binding
to something missing stops every deploy. The id isn't a secret.

The Worker makes its tables the first time they're used:

- `newsletter`: each address in lower case, the language to write in (`en` or `vi`), the
  page it signed up on (`staff` for one added on `/newsletter-list/`), when it signed up,
  and when it left (empty while it's on the list). One live row for an address: the
  database itself refuses a second.
- `applications`: each application: the role, the language of the page it came from, the
  name, the phone or Zalo number, the email address if one was given, when they can
  start, the question as it was asked and their answer, the jobs they've done, whether
  they ticked "keep my details for 12 months", when it came, when it was replied to, its
  CV's kind and size once that is in the bucket, and the day it will be deleted. And two
  ids: the browser's, so a second tap or a retry is never saved twice, and a random one
  of the Worker's own, which names the CV in the bucket.
- `newsletter_sends` and `apply_sends`: for the limit per connection (30 sign-ups an
  hour and 100 a day; 10 applications an hour and 20 a day), the connection's address
  and the time, and nothing of what was typed. An IPv6 address is kept as its first four
  groups, as one phone or router hands out many. The nightly run deletes every row, so
  none is kept longer than a day (and the counts start again at 03:00).
- `newsletter_login_failures` and `applications_login_failures`: wrong passwords at the
  two sign-in pages, for the 15-minute wait.

### The bucket (made and bound on 24 Dec 2026)

A CV goes into a private R2 bucket, `sol-cvs`, under a random name that only its
application's row has. It is in place: in the Polarized Jar account, in APAC, bound as
`CVS` in `wrangler.jsonc`, and `CV_UPLOAD` is `True` in `build/gen.py`, so the form has
its CV box.

For some hours of 24 Dec 2026, between the database's binding and the bucket's, the form
had no CV box. An application of those hours shows "None" under CV on `/applications/`.
A CV emailed for it is in the mailbox of jobs@, not on the page, and the site never
deletes that one: delete it by hand when the role is filled, as with any application
that came by email.

Were the bucket ever lost, in this order:

1. R2 has to be on for the account. It is a subscription with a free allowance (10 GB,
   far more than CVs need): dash.cloudflare.com → **Polarized Jar** → **Storage &
   databases** → **R2** → **Overview**. (The photographs' bucket needs R2 too:
   LAUNCH-CHECKLIST.md, section 14.)
2. Make the bucket, from this folder:

   ```
   npx wrangler r2 bucket create sol-cvs --location apac
   ```

   Say no if wrangler offers to write the config. It did write it on 24 Dec 2026: it
   named the binding `sol_cvs`, where the Worker looks for `CVS`, added `"remote": true`
   and set the whole file out again in its own way. `git restore wrangler.jsonc` puts
   the file back.
3. The binding, by hand, in `wrangler.jsonc`, after `d1_databases`:

   ```
   "r2_buckets": [
     {
       "binding": "CVS",
       "bucket_name": "sol-cvs"
     }
   ],
   ```

4. `npm run check` must pass: it fails if the CV box is on and no bucket is bound
   (`check/forms.js`, "The configuration"). Then merge, and do steps 5 to 7 of the
   production test, with a CV.

To take the CV box off the form: `CV_UPLOAD = False` in `build/gen.py`, **and nothing
else**. Leave `r2_buckets` as it is for as long as any application has a CV: Delete, the
download and the nightly run all need the bucket. The form then has no CV box and asks
for the jobs they've done instead, and the line under the Apply buttons still gives the
address to email a CV to.

Only where the bucket itself is gone does the binding come out too. In this order, or
the applications that had a CV can't be deleted and every night fails from the first
one that is due:

1. `npx wrangler d1 execute sol-people --remote --command "UPDATE applications SET cv_type = '', cv_bytes = 0, cv_until = 0 WHERE cv_type <> ''"`.
   The page then says of each "Attached, but it didn't arrive. Ask for it.", which is
   now so.
2. Take `r2_buckets` out of `wrangler.jsonc`, set `CV_UPLOAD = False`, and merge.

The entry in `wrangler.jsonc` is the binding's name and the bucket's, and nothing more.
`"remote": true`, which wrangler writes when it is let, would make `npx wrangler dev` on
this machine use the real bucket with a local database: trying the nightly run there
would delete every real CV, as files no application has. `npm run check` refuses it.

- **Make the bucket before the binding reaches `main`.** A deploy that finds a bucket
  binding with no bucket makes one itself, wherever Cloudflare chooses, and the place of
  a bucket can't be changed afterwards, even by deleting it and making it again.
- **Private, always: no custom domain and no r2.dev address.** A new bucket has neither.
  To confirm: `npx wrangler r2 bucket dev-url get sol-cvs` and
  `npx wrangler r2 bucket domain list sol-cvs`. A CV reaches a browser only through
  `/applications/`, after signing in, as a download. (The photographs' bucket,
  `sol-media`, is public on purpose: never put the two together.)
- **Nothing else goes in it.** Every night the Worker deletes any file there that is
  named like a CV and that no application has.
- **A CV is a stranger's file.** It is taken by its first bytes and comes as a download,
  never opened in the page, but nothing has scanned it as Gmail scans an attachment.
  Open it in the browser's or the phone's own viewer, kept up to date, and don't follow
  links inside it.
- **A downloaded CV is a copy the site can't delete.** Read it and delete the file, and
  never download one on a shared computer. The same for the email list's CSV: delete it
  once the email has gone, and take a new one each time.

With the CV box in the form and no bucket bound, an application is saved all the same,
and its sender is told: "We have your application, but your CV didn't upload. Please
email it to jobs@sol.pizza."

A CV is taken once, within 15 minutes of its application, up to 5 MB, and only if its
first bytes are a PDF's, a JPG's or a PNG's: anything else is never stored. A photo
straight from an iPhone's Files app can be an HEIC: the form says it needs a PDF, JPG or
PNG and takes the file out of its box again, so the application still goes with the jobs
typed in, and the applicant can email the CV.

### The secrets

| Secret | What it is |
| --- | --- |
| `NEWSLETTER_PASSWORD` | The password of `/newsletter-list/` |
| `APPLICATIONS_PASSWORD` | The password of `/applications/` |
| `APPLICATIONS_WEBHOOK_URL` | Where the line about a new application goes in Google Chat (below). The forms work without it |
| `SESSION_KEY` | What every sign-in's cookie is signed with, beside the password. Without it these two pages can't be signed in to ("The session key", above) |

```
npx wrangler secret put NEWSLETTER_PASSWORD        # type the password when asked
npx wrangler secret put APPLICATIONS_PASSWORD      # type the password when asked
npx wrangler secret put APPLICATIONS_WEBHOOK_URL   # paste the webhook's address
```

Each one goes straight into Cloudflare: never into the repo, a chat or a ticket.

The two passwords are each their own, and neither is the staff password, which everyone
who orders supplies has. Give the list's only to the people who send Sol's emails, and
the applications' only to the people who hire. Without its password a page says signing
in isn't set up and lets no one in; the forms work all the same. After 10 wrong tries
from one connection, signing in from it waits 15 minutes. The tries are counted in
`sol-people`, so until that database is bound the two pages say signing in isn't set up
there either, password or no password: bind the database first. They say the same until
`SESSION_KEY` is set. Staff stay signed in for 30 days. Running the command again changes
a password and signs everyone out of that page (and of nothing else): do it when someone
who had it leaves, after closing the older deploys' addresses ("Changing the password",
under "The kitchen").

### The line in Google Chat

With `APPLICATIONS_WEBHOOK_URL`, each new application is one line in a Chat space:

> 📥 New application: Pizza Chef · 3 waiting for a reply · sol.pizza/applications/

The role and how many wait for a reply, never a name or a number: the applications stay
on `/applications/`, behind its password. Without the secret, or when Chat says no, the
application is saved all the same and the applicant is told so. When Chat says no, the
Worker's log has one line with what it answered ("apply: Google Chat answered 404:
NOT_FOUND"), never the webhook's address. Without the secret there is no line at all.

The line is tried once, as its application arrives. One that came before the webhook was
set, or while Chat said no, is never announced later, only counted in the next line's
"waiting for a reply". The form promises a reply within 5 working days, so **open
`/applications/` every working day, whatever Chat shows**. After changing the webhook,
and after any rollback, send one TEST application and watch for its line.

To make the webhook, in a browser (it can't be done from the Chat app on a phone):

1. chat.google.com → the space the line should go to → the arrow next to its name →
   **Apps & integrations** → **Add webhooks**. Use a space with only the people who
   hire, not Supply: the line says little, but it does say who is being hired for.
2. Name it "Sol Applications" → **Save**.
3. On the webhook's line, **⋮** → **Copy link**, and paste it into
   `npx wrangler secret put APPLICATIONS_WEBHOOK_URL`.

It is a different secret from the back office's `CHAT_WEBHOOK_URL`, so neither can post
to the other's space. Anyone with the address can post to that space: if it leaks,
remove the webhook on the same page, add a new one, and put the new address.

### Every night

`triggers` in `wrangler.jsonc` runs the Worker at 20:00 UTC, which is 03:00 in Hanoi
(`scheduled()` in `worker/index.js`). It deletes what the database has promised to
delete:

- each application whose day has come, its CV first and then its row ("Deleting
  applications", below);
- any CV in the bucket with no application, once it is over an hour old;
- each row of the email list a year after its person left (366 days: Decree 91/2020 asks
  for a year at least);
- everything the limits kept, the forms' and the two sign-ins': the address of a
  connection is never kept longer than a day.

The Worker's log gets two lines, how many went and never whose, and Workers → sol-pizza →
**Settings** → **Trigger Events** → **View events** shows each night's run. The two halves run each by
itself: if the bucket can't be reached one night, the applications that have a CV wait
for the next night, and the email list is tidied all the same. A night that couldn't do
all of it is shown there as failed, and the log says what wasn't done ("nightly: the
applications: …"). So is a night that finds no database: only sol.pizza itself is sent a
night's run, so that is the binding gone. Nobody opens Trigger Events unasked, so a
failed night also says so in the applications' Chat space, in the run's own words: "⚠️
Last night's deleting on sol.pizza didn't finish (…)". A night that fails or is missed
loses nothing: the next one takes everything that is due. But the promises have one
spare night, and the connections' addresses none: look the same day. Previews are never
sent one. (Cloudflare can miss a run in the quarter hour after a deploy: don't merge
just before 03:00.)

### Deleting applications

The applicants' privacy notice promises that we delete an application within 30 days of
its role being filled or withdrawn, and keep it for 12 months only if its sender asked.
So each application carries the day it will be deleted, shown on `/applications/`:

- at first, 364 days after it came at the most: nothing stays past 12 months, even
  when the night it is due is missed;
- **This role is filled**, on `/applications/` once a role is chosen, brings that to 29
  days from the press at the most for that role's applications, except where the sender
  ticked "Keep my details for 12 months". Press it the day a role is filled, and also if
  a role is withdrawn. It covers the applications that are there: if one comes in
  afterwards, press it again (the page says so while the role is still open), and take
  the role off the site the same day (`README.md`, "Taking a role off for a round").
- **Delete**, on each application, deletes it now, with its CV.

(The days are counted by the nightly run's own day, which begins at 03:00 in Hanoi: what
comes, or is pressed, between midnight and then counts as the day before. So "364" and
"29" are a few hours short for those, never long.)

Two things the page has no button for. Both need the application's number, which the
page doesn't show:
`npx wrangler d1 execute sol-people --remote --command "SELECT id, role, name, received_at, keep, delete_on FROM applications ORDER BY id DESC LIMIT 20"`
(what it prints is people's details: keep it out of the repo folder and out of chats).

- **Someone asks us later to keep their details for 12 months** (the notice says "tell
  us, or tick the box"): for their application,
  `npx wrangler d1 execute sol-people --remote --command "UPDATE applications SET keep = 1, delete_on = date(received_at, '+4 hours', '+364 days') WHERE id = <its number>"`.
  That is the day it was first given: 364 days from when it came, never more.
- **This role is filled was pressed for the wrong role**: put its applications back to
  their first day,
  `npx wrangler d1 execute sol-people --remote --command "UPDATE applications SET delete_on = date(received_at, '+4 hours', '+364 days') WHERE role = '<slug>' AND keep = 0"`.

If we hire someone, their application becomes part of their employment record: copy it
there before its day comes. The site deletes it with the rest.

When someone asks what we hold on them, or to put it right. The pages can show and
delete an application, and take an address off the list. They can't show someone who
has left the list, nor change a box. Run these from this folder. What they print is
people's details: keep it out of the repo folder and out of chats. wrangler also keeps
what it prints, in its own logs folder (`C:\Users\<you>\.wrangler\logs`), for 30 days:
delete the newest files there afterwards.

- by address, on the list and among the applications:
  `npx wrangler d1 execute sol-people --remote --command "SELECT * FROM newsletter WHERE email = lower('<address>')"`,
  `npx wrangler d1 execute sol-people --remote --command "SELECT id, role, lang, name, phone, email, start, question, answer, jobs, keep, received_at, replied_at, cv_type, delete_on FROM applications WHERE email = lower('<address>')"`;
- by phone number, however it was typed, by its last 7 digits:
  `npx wrangler d1 execute sol-people --remote --command "SELECT id, role, lang, name, phone, email, start, question, answer, jobs, keep, received_at, replied_at, cv_type, delete_on FROM applications WHERE replace(replace(replace(replace(replace(replace(phone,' ',''),'.',''),'-',''),'(',''),')',''),'+','') LIKE '%<its last 7 digits>'"`.
  Where `cv_type` isn't empty, their CV is on `/applications/` to download;
- to put one box right, by the application's number:
  `npx wrangler d1 execute sol-people --remote --command "UPDATE applications SET phone = '<the right number>' WHERE id = <its number>"`
  (or `name`, `email`, `start`).

A deleted row can still be brought back for a time by restoring the whole database (D1's
Time Travel: 7 days on the Free plan, 30 on a paid one). Its CV can't: R2 keeps no
history. LAUNCH-CHECKLIST.md, section 15, asks the lawyer about that.

### Nothing typed in a log, or in Google Chat

The Worker writes no name, number or address to a log, and an error on these addresses
is logged by its kind alone (`brief()` in `worker/guard.js`): an error's own sentence can
quote what it was given. Cloudflare's own Workers Logs keep each request's address and
headers for up to seven days, the visitor's connection among them, and never what was
sent in it. So what a person types travels only in the request's body: never in an
address, a header or an event. A CV's place in the bucket is a random name, not the
applicant's. `npm run check` proves the Worker's part (`check/forms.js`).

The limit per connection reads Cloudflare's `CF-Connecting-IP` header. If the zone ever
removes it (the Managed Transform "Remove visitor IP headers", under **Rules**), every
guest counts as one connection, and the 31st sign-up or the 11th application of the hour
is refused for everyone. Leave that transform off.

### Previews and full-site

A Preview gets no database, no bucket and no secrets (`"previews": {}` in
`wrangler.jsonc`). Its forms check what is typed as sol.pizza would, save nothing, and
say so: "This is a preview of the site: your address wasn't saved." and "This is a
preview of the site: nothing was sent." Its `/newsletter-list/` and `/applications/` say
signing in isn't set up. Never give Previews the database or the bucket, in `previews` or
in the dashboard's settings for Previews: every Preview is a public address.

"A Preview" here is a `workers.dev` address with no database. One that has a database is
a deploy of sol.pizza itself at an address of Cloudflare's. From the first deploy with
that rule it answers "not found" there. The older ones still answer as the site, and
save what is sent, until they are closed ("The addresses Cloudflare gives every deploy").

### On your own machine

`.dev.vars` (copied from `.dev.vars.example`) has the test passwords `local-news-test`
and `local-hiring-test`, and a test `SESSION_KEY`. (A `.dev.vars` copied before 24 Dec
2026 has no key: add the line from `.dev.vars.example`, or these two pages say signing in
isn't set up.) Run `npm run build`, then `npx wrangler dev`. The forms save to
a database and a bucket of this machine's own, under `.wrangler/`;
`http://localhost:8787/newsletter-list/` and `http://localhost:8787/applications/` show
them. Nothing reaches the real list, the real applications, the real bucket or Google
Chat.

- What the local database has:
  `npx wrangler d1 execute sol-people --local --command "SELECT email, lang, page, joined_at, left_at FROM newsletter ORDER BY id DESC LIMIT 20"`,
  or `"SELECT id, role, name, received_at, cv_type, delete_on FROM applications ORDER BY id DESC LIMIT 20"`.
- To clear a local lockout, or a limit after many tries:
  `npx wrangler d1 execute sol-people --local --command "DELETE FROM newsletter_login_failures"`
  (or `applications_login_failures`, `newsletter_sends`, `apply_sends`).
- To run the nightly deletion now:
  `curl "http://localhost:8787/cdn-cgi/local/scheduled?cron=0+20+*+*+*"`.
- The Worker's side is checked without a browser or `wrangler dev`, against a real SQLite
  database: `node check/forms.js`, which `npm run check` runs too.

### The data, and restoring it

To look at it outside the site:
`npx wrangler d1 execute sol-people --remote --command "SELECT COUNT(*) FROM newsletter WHERE left_at IS NULL"`.
Whatever such a command prints is people's details: keep it out of the repo folder (the
repo is public), out of chats, and delete it when done.

**After restoring `sol-people`, take off again whoever had left, and delete again what
had been deleted.** Time Travel
(`npx wrangler d1 time-travel restore sol-people --timestamp=<when>`) puts the whole
database back to that minute: everyone who left the list since is on it again, and
emailing them would be emailing after a refusal; and every application deleted since is
back as a row. And everyone who signed up or applied since is gone, though each was told
"you're on the list" or "we have your application". `<when>` is a time with its zone,
such as `2026-12-24T14:00:00+07:00`: wrangler refuses one without.

To get one thing back, an application deleted by mistake, there is a shorter way: the
restore prints a bookmark to undo it. Restore, copy what was lost off `/applications/`,
and go back to that bookmark at once:
`npx wrangler d1 time-travel restore sol-people --bookmark=<the bookmark it printed>`.
The database is as it was, and nothing is lost but what arrived in those minutes. Not
across 03:00: that night's run deletes the CVs of applications the restored database
doesn't have.

To stay at the earlier minute, before restoring:

0. Keep what came since. Download the list's CSV on `/newsletter-list/`, and export the
   database to a file. The file holds everyone's details: keep it outside the repo
   folder.
   `npx wrangler d1 export sol-people --remote --output=<a folder outside the repo>/sol-people.sql`.
   It asks whether to go on: for those seconds the forms can't save. It also prints a
   link to the file, good for an hour: paste it nowhere. Whoever maintains the site can
   put back from the file the sign-ups and the applications that came after the minute,
   each as it was but under a new number: the applications before the next 03:00, or
   their CVs go as files no application has.

1. Save who is off the list now, in a file outside the repo folder. Not everyone who
   ever left: someone who left and signed up again is on the list, and stays on it.
   `npx wrangler d1 execute sol-people --remote --command "SELECT DISTINCT email FROM newsletter WHERE left_at IS NOT NULL AND email NOT IN (SELECT email FROM newsletter WHERE left_at IS NULL)"`.
2. Save the day each application goes, in the same kind of file (numbers, roles and
   days: no names):
   `npx wrangler d1 execute sol-people --remote --command "SELECT id, role, delete_on, received_at FROM applications"`.
3. Restore.
4. On `/newsletter-list/`, paste what the command printed, as it is (the box finds the
   addresses in it), and press **Take off the list**. It says which it took off and which
   were already off.
5. The applications. Don't press **This role is filled** again for a role that was
   marked before: that would count 29 days from today. Put each such role's day back as
   step 2 saved it:
   `npx wrangler d1 execute sol-people --remote --command "UPDATE applications SET delete_on = '<its day>' WHERE role = '<slug>' AND keep = 0 AND delete_on > '<its day>'"`.
   Then run step 2's command again. An application whose number isn't in the saved
   list, and which came before the minute you restored to, had been deleted and is
   back: delete each of those again. One that came after the restore is new: leave it.
   `npx wrangler d1 execute sol-people --remote --command "DELETE FROM applications WHERE id IN (<their numbers>) AND received_at < '<the minute, in UTC: 2026-12-24T07:00:00.000Z for 14:00 in Hanoi>'"`.
   (The page shows no numbers, so this can't be done there. Their CVs went when they
   were first deleted, and R2 keeps no history.)
6. A row of the list that was deleted by hand since that minute is back too (the
   production test's own, or a guest who asked us to delete their address: their email to
   hello@ says who). Delete it again, with the command in step 4 of the production test.
7. Delete the files, the export too, once what came since is back.

Until they are put back, the sign-ups and applications since that minute are gone: say
so to whoever sends the emails and whoever hires. The CVs of those applications are
still in the bucket, with no application: the next night deletes them.

### The production test

Do this once the database and the bucket are bound and the secrets are set:

1. On a phone, open sol.pizza/jobs/ and sign up in the footer with an address of your own:
   "Thank you. You're on the list." (Every page has the same footer. While the site
   password is on, the careers pages are the ones open to everyone.)
2. Open sol.pizza/newsletter-list/, sign in: the address is there, with the page and the
   time. Download the CSV and open it.
3. Paste the address into the box and press **Take off the list**: it says it was taken
   off, and the count goes down by one.
4. To delete the test row rather than keep it for its year (the address in lower case,
   as the list keeps it):
   `npx wrangler d1 execute sol-people --remote --command "DELETE FROM newsletter WHERE email = '<your address>'"`.
5. On the phone, open an open role on sol.pizza/jobs/, press **Apply**, fill the form in
   with **TEST** as the name, attach a small PDF or a photo, and send: "Thank you. We
   have your application."
6. In Google Chat: the 📥 line, with the role and "1 waiting for a reply".
7. Open sol.pizza/applications/, sign in: the application is there. Press **Download the
   CV**: the file you sent. Press **Replied**, then **Delete**, and confirm: it is gone,
   and its CV with it.
