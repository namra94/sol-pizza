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

```
npx wrangler deployments list        # note the version id that was live before
npx wrangler rollback <version-id>
```

Don't roll back to a version deployed between the public/full split and the
commit "Whole site public again: HIDDEN = []". Versions carry no message, so go
by date: the first is `3d69d1d0…` (27 Sep 2026, 19:02 UTC). Those serve the
temporary site, home and jobs only, with About, Menu and Booking sent to `/`
with a 302. Versions from before the split serve the whole site as it was then,
without the new home tagline.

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
back to `["/dough", "/dough/*", "/backoffice", "/backoffice/*", "/api/*"]`, which is
harmless but worth doing once we're done.

Previews have no such secret, so they stay open. To try it on one, give that Preview its
own password: `npx wrangler preview secret put SITE_PASSWORD --name <branch>`. On your own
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

Run `npx wrangler secret put DOUGH_PASSWORD` again. Every phone is signed out
and needs the new one. Do this when someone with the password leaves.

### Previews and full-site

Previews don't inherit production settings (`"previews": {}` in
`wrangler.jsonc`), so a branch's Preview URL and full-site have no database and
no password: their `/dough/` stays locked, and nothing on a Preview can touch the
real log. To try the kitchen on a Preview, give that Preview its own password
(`npx wrangler preview secret put DOUGH_PASSWORD --name <branch>`); without a
database there, the calculator works and the log says it isn't set up.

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
requests are in the same database: a restore rewinds those too (and the enquiries' limit
per address, which doesn't matter: "Group enquiries", below).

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

## Group enquiries

The form on the Reservations page (`/booking/#groups`, for groups of ten or more and
private dining) sends its enquiry through the Worker: the page posts it to
`POST /api/enquiry`, and `worker/enquiry.js` checks every field again and passes it on
to a Google Chat space, as one message (README.md, "Enquiries and the newsletter"):

```
📩 GROUP ENQUIRY
Name: Lan
Phone or Zalo: 0900000000
Email: lan@example. com
Date: Sat 19 Dec 2026
Guests: 12
Occasion: Sinh nhật
Budget per person: —
Notes: —
Language: Vietnamese
_Sent from sol.pizza/booking_
```

The labels are English and always the same, whatever language the guest used
(**Language** says which page they wrote from, so the answer can be in it). A dash
stands where nothing was typed, and the date comes with its day of the week. What the
guest typed is there as typed, with one change, the same as in a purchase request
(above): nothing typed can make a mention or a link, so `<` and `>` go as `‹` and `›`,
and an address is opened up with a space. **That includes the email address**, which
arrives as `lan@example. com`: take the space out to write back. `npm run check`
proves it (`check/enquiry.js`).

**Which space.** One that the people who answer enquiries read. **Never Supply**: an
agent reads Supply's messages by their labels, and guests' names and numbers don't
belong there. The Worker reads only `ENQUIRY_WEBHOOK_URL` for an enquiry and never
`CHAT_WEBHOOK_URL`, so the code can't send one to Supply; what it can't know is which
space a webhook's address belongs to. Make the webhook in the right space, and never
paste Supply's address into this secret.

**Nothing is kept.** The Worker passes the enquiry on and answers the page. No table
has it, and no log line has a word a guest typed. The one thing kept is what the limit
per address needs ("The limits and the data", below).

### The secret

| Secret | What it is |
| --- | --- |
| `ENQUIRY_WEBHOOK_URL` | The incoming webhook into the space where enquiries land (below) |

```
npx wrangler secret put ENQUIRY_WEBHOOK_URL     # paste the webhook's address
```

It goes straight into Cloudflare: never into the repo, a chat or a ticket. It takes
effect at once, with no build.

**Without it, sol.pizza takes no enquiries.** The endpoint answers "not set up", and
the guest reads "Sorry, your enquiry wasn't sent", with the hotline and the email
address to use instead (and Zalo, once `ZALO` is set in `build/gen.py`). The page
never says "sent" when it wasn't. So set the secret as soon as the form is live, or
before: a Worker that doesn't read the secret yet ignores it, and a secret stays put
when a new version of the site is deployed.

### Creating the webhook

In a browser: webhooks can't be set up from the Chat app on a phone.

1. chat.google.com → the space where enquiries should land (make one first if there
   is none, with the people who answer them) → the arrow next to its name →
   **Apps & integrations** → **Add webhooks**.
2. Name it "Sol website" (the avatar's address can stay empty) → **Save**.
3. On the webhook's line, **⋮** → **Copy link**: that's the webhook's address
   (`https://chat.googleapis.com/v1/spaces/…`). Paste it into
   `npx wrangler secret put ENQUIRY_WEBHOOK_URL`.
4. Send one test enquiry from sol.pizza ("The production test", below).

Anyone with that address can post to the space. If it ever leaks: the same
**Apps & integrations** page → remove the webhook, add a new one, and put the new
address as above. If **Add webhooks** can't be clicked, incoming webhooks are off for
the organisation: a Google Workspace admin turns them on
(https://support.google.com/a/answer/7651360).

### When an enquiry doesn't send

The guest is told only that it wasn't sent, and how else to reach us: what they typed
stays in the form, with the message ready to copy. Why it didn't is in the Worker's
logs (Cloudflare → Workers → sol-pizza; `observability` is on in `wrangler.jsonc`), or
live with `npx wrangler tail`, as one line:

| The log says | What it means |
| --- | --- |
| `enquiry: ENQUIRY_WEBHOOK_URL is not set` | The secret is missing: "The secret", above |
| `enquiry: ENQUIRY_WEBHOOK_URL is not a web address` | Something other than the webhook's address was pasted in |
| `enquiry: Google Chat answered 404: NOT_FOUND` | The webhook was removed, or its address is cut short: make a new one |
| `enquiry: Google Chat answered 429…` | Chat takes one message a second in a space: the guest's second try works |
| `enquiry: Google Chat could not be reached…` | No answer from Google in 10 seconds, or no connection: the guest's second try works |

The line is the HTTP status and Google's own status word, never the webhook's address
and never anything the guest typed. An enquiry the Worker turns away itself (a field
that isn't right, too many from one address) leaves no line.

### The limits and the data

The Worker trusts nothing from the page. It takes JSON only, from this site's own
pages only, 8 KB at most, and checks each field again: a name, a phone or Zalo number,
an email address that looks like one, a date from today in Hanoi to two years on, ten
to 500 guests. The form also has a box no guest sees or can reach: a program that
fills in every box it finds fills that one too, and is turned away. There is no
CAPTCHA.

One internet address can send **five enquiries in an hour and ten in a day**; after
that the page says that several have come from this connection, and gives the hotline
and the email address. For that, and only for that, the Worker keeps one table in the
kitchen's database (`sol-dough`, through `DOUGH_DB`), beside the sign-in limits:

- `enquiry_sends`: the address an enquiry came from, and when. Nothing of the enquiry
  itself. Rows over a day old go when the next enquiry comes in, as the sign-in
  limits' do. To see how many it holds:
  `npx wrangler d1 execute sol-dough --remote --command "SELECT COUNT(*) FROM enquiry_sends"`.
  To lift the limit for everyone (after a busy test, say):
  `npx wrangler d1 execute sol-dough --remote --command "DELETE FROM enquiry_sends"`.

If junk ever gets through: the two numbers are `PER_HOUR` and `PER_DAY` in
`worker/enquiry.js`, and Cloudflare's bot script can be switched back on
(LAUNCH-CHECKLIST.md, section 6). A CAPTCHA would be the step after that; none is
built.

While `SITE_PASSWORD` is set, the endpoint asks for the site's sign-in, like the page
the form is on ("The site password", above).

### Previews and full-site

A Preview has no secrets and no database (`"previews": {}` in `wrangler.jsonc`), so
nothing can be sent from one. There the form completes as a **dry run**: the Worker
checks the enquiry as it would on sol.pizza, posts nothing, and the page says
"Preview: nothing was sent", with the message the team would have received. That is
how a reviewer tries the form on a pull request. A Preview keeps no limit per
address either: it has no database to keep one in.

Only a Preview does this by itself (an address ending `.workers.dev`, with no
`ENQUIRY_WEBHOOK_URL`). sol.pizza without the secret fails, as above. Don't give a
Preview the secret (`npx wrangler preview secret put …`): it would then send for
real, to the team's space.

### On your own machine

`.dev.vars` (copied from `.dev.vars.example`) has `ENQUIRY_DRY_RUN=1`. Run
`npm run build`, then `npx wrangler dev`, and open
`http://localhost:8787/booking/#groups`: the form completes as a dry run, as on a
Preview. Never set `ENQUIRY_DRY_RUN` on the real site: every guest would be told
nothing was sent.

- The limit per address works here, in the local database: the sixth enquiry in an
  hour gets the "several have come from this connection" message. To clear it:
  `npx wrangler d1 execute sol-dough --local --command "DELETE FROM enquiry_sends"`.
- The Worker's side (the message, every field, where it goes and never goes, what a
  failed post says, the limit) is checked without a browser or `wrangler dev`:
  `node check/enquiry.js`, which `npm run check` runs too. The page's side is in
  `check/behaviour.js`, with the Worker stood in for; neither ever sends a real
  enquiry. Run against a Preview URL, `behaviour.js` also sends one dry run through
  that Preview's own Worker.

### The production test

Once the branch is merged (Workers Builds deploys it) and the secret is set. What is
sent is real: it lands in the team's space, so say it's a test.

1. Open sol.pizza/booking/#groups (signed in, while the site password is on).
2. Fill the form: the name **TEST**, any phone number, your own email address, a date,
   10 guests, and under **Anything else**:
   `TEST — ignore <users/all> https://example.com`. Press **Send enquiry**: the button
   says "Sending…", then the form gives way to "Thank you. Your enquiry has been sent."
3. In the space: the 📩 message, once, its last lines
   `Notes: TEST — ignore ‹users/all› https: //example. com` and `Language: English`.
   Nobody is mentioned, and nothing in it is a link.
4. Reload the page, turn on airplane mode, fill the form and send again: "Sorry, your
   enquiry wasn't sent", everything typed is still there, and the hotline and
   hello@sol.pizza are links. Airplane mode off, **Send enquiry** again: it arrives.
