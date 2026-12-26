# Launch checklist

Everything the site needs that lives outside this repo: DNS, Cloudflare settings,
Google, ResDiary and the opening day itself. These are steps for a person with the
logins (the code never changes them). Tick them off as you go.

Cloudflare: the account is **Polarized Jar**, the zone is **sol.pizza** (see
`README-DEPLOY.md`). The login also sees a second account with an unused `sol-pizza`
Worker: make every change in Polarized Jar.

---

## Do now

### 1. www.sol.pizza goes to sol.pizza

`www.sol.pizza` has no DNS record today, so it doesn't load.

1. Cloudflare → sol.pizza → **DNS** → **Records** → **Add record**:
   type `AAAA`, name `www`, IPv6 address `100::`, proxy status **Proxied** (orange
   cloud). (`100::` is a placeholder: the redirect below answers before anything
   would try to reach it.)
2. **Rules** → **Redirect Rules** → **Create rule** (or the "Redirect from WWW to root"
   template):
   - If: **Hostname** equals `www.sol.pizza`
   - Then: **Dynamic**, expression `concat("https://sol.pizza", http.request.uri.path)`,
     status **301**, **Preserve query string** on.
3. Check: `https://www.sol.pizza/menu/` lands on `https://sol.pizza/menu/`.

### 2. Mail: SPF and DMARC (Google Workspace)

sol.pizza's mail runs on Google Workspace, and DKIM is already set up. Without SPF and
DMARC, mail from @sol.pizza is easier to spoof and more likely to land in spam.

**Both records went in on 12 Nov 2026** (steps 1 to 3), added in Cloudflare and checked
from public DNS that night: `sol.pizza` has one `v=spf1` record,
`v=spf1 include:_spf.google.com ~all`, and `_dmarc.sol.pizza` has
`v=DMARC1; p=none; rua=mailto:dmarc@sol.pizza; fo=1`. As far as we know only Google
Workspace sends mail as @sol.pizza (nothing in this repo sends any), so the SPF record
has no other `include:`. The reports go to the group dmarc@sol.pizza. The MX, DKIM and
google-site-verification records are as they were. **Still open: step 4**, from about
26 Nov 2026, once two weeks of reports are in; and step 5, Google's own check.

1. First, list everything that sends mail **as** an @sol.pizza address: Google Workspace,
   and maybe ResDiary's confirmations, CukCuk, a newsletter tool. Each one needs its own
   `include:` in the SPF record (its help pages give it).
2. Cloudflare → sol.pizza → **DNS** → **Add record**: type `TXT`, name `@`, content
   `v=spf1 include:_spf.google.com ~all` (other senders' `include:`s go before `~all`).
   There must be only one SPF record: if a `v=spf1` record already exists, edit it.
3. Create an address for DMARC reports in Google Workspace (for example a group
   `dmarc@sol.pizza`), then **Add record**: type `TXT`, name `_dmarc`, content
   `v=DMARC1; p=none; rua=mailto:dmarc@sol.pizza; fo=1`.
4. After two to four weeks of reports showing only your own senders, change `p=none` to
   `p=quarantine`, and later to `p=reject`.
5. Check with Google's https://toolbox.googleapps.com/apps/checkmx/ (domain `sol.pizza`).

Never turn on **Cloudflare Email Routing** for sol.pizza: it replaces the MX records and
mail to Google Workspace stops arriving.

### 3. Share cards: ask Facebook to look again

The share cards changed (new fonts, one per language, nothing out of date). Facebook and
Zalo keep the old picture until they look again. Once this is on sol.pizza:

1. https://developers.facebook.com/tools/debug/ → paste each address → **Scrape Again**:
   `https://sol.pizza/`, `/vi/`, `/menu/`, `/menu/wine/`, `/about/`, `/booking/`,
   `/press/`, `/jobs/`, and `/events/` while it's public (only while an Eclipse edition
   is coming up).
2. Zalo has no such tool: its previews update by themselves within a few days.

### 4. Adobe Fonts: show the hand-written line straight away

https://fonts.adobe.com → **My Adobe Fonts** → **Web Projects** → the project with kit
`umo0non` → **Font display**: **swap** → **Save**. (Today it's "auto", which can hide
the hand-written line for up to three seconds.) While there, remove Gryphius MVB and
Gryphius MVB Small Caps from the project: the site doesn't use them, and the kit gets
lighter. Keep the Creative Cloud plan behind the project active.

### 5. Old `?lang=vi` links: a 301 at the edge (optional)

The pages already send `sol.pizza/menu/?lang=vi` to `/vi/menu/` themselves, a moment after
they load. A Redirect Rule does it before anything loads, with a 301 search engines
understand:

**Rules** → **Redirect Rules** → **Create rule** → **Edit expression**:

```
(http.host eq "sol.pizza" and http.request.uri.query contains "lang=vi"
 and not starts_with(http.request.uri.path, "/vi/")
 and http.request.uri.path ne "/vi"
 and not http.request.uri.path contains "."
 and not starts_with(http.request.uri.path, "/dough")
 and not starts_with(http.request.uri.path, "/backoffice")
 and not starts_with(http.request.uri.path, "/newsletter-list")
 and not starts_with(http.request.uri.path, "/applications")
 and not starts_with(http.request.uri.path, "/api/")
 and not starts_with(http.request.uri.path, "/careers")
 and not http.request.uri.path in {"/story" "/story/" "/visit" "/visit/" "/wine" "/wine/"
   "/wines" "/wine-list" "/winelist" "/drinks" "/book" "/book/" "/reservations" "/reservations/"
   "/visit-us" "/visit-us/" "/private-dining" "/private-dining/"
   "/privacy/cookies" "/privacy/cookies/"})
```

Then: **Dynamic**, `concat("https://sol.pizza/vi", http.request.uri.path)`, **301**,
**Preserve query string** on. Check: `https://sol.pizza/about/?lang=vi` goes to
`https://sol.pizza/vi/about/?lang=vi`, and `https://sol.pizza/story/?lang=vi` still
reaches `/vi/about/`. Left out: the kitchen (`/dough/`), the back office
(`/backoffice/`), the email list (`/newsletter-list/`) and the applications
(`/applications/`), which have no Vietnamese address (if the rule is already in place,
add the `/backoffice`, `/newsletter-list` and `/applications` lines to it), files
(addresses with a dot), and the old addresses in `src/_redirects`: those go to their new
page first, which then opens in Vietnamese. If `src/_redirects` gains an address, add it
to the list in braces: `/visit-us`, `/private-dining` and `/privacy/cookies` joined it in
December 2026, so if the rule is already in place, add those six entries to it.

### 6. Cloudflare's bot script (decide)

On sol.pizza (not on previews) Cloudflare adds a bot-detection script to the first page
of every visit. Measured on a phone (Lighthouse, 13 October): it blocks the page for
170–260 ms, against a budget of 200 ms and 0–20 ms without it, and a deprecated browser
feature in it takes Best Practices from 100 to 81 (the budget is 95). It also sets the
`cf_clearance` cookie (listed in the cookie notice). The site has two forms of its own,
the newsletter's in every footer and the application form on each open role's page, and
neither leans on this script: the Worker takes what they send only from our own pages,
turns away whoever fills in a box no person sees, and limits each connection (README.md,
"The newsletter" and "Jobs"). The booking form is ResDiary's, in its own frame, and the
sign-ins limit tries themselves. To switch the script off:
**Security** → **Bots** → **JavaScript Detections** off (and **Bot Fight Mode** off, if
it's on). Keep it if you'd rather have the protection: `npm run check -- https://sol.pizza`
then reports those two budgets as missed on every page, naming this section, while a
preview shows the same pages without it.

### 7. Previews, and the addresses of older deploys: who can reach them

- [ ] **Before any password is changed.** Since #36 (24 Dec 2026) the Worker answers
      "not found" at a deploy's own address. Every deploy of sol.pizza made before #36 is
      still open at an address of its own, with the passwords it had that day and the
      real databases (README-DEPLOY.md, "The addresses Cloudflare gives every deploy").
      That afternoon 22 of them still asked for the kitchen's password at their own
      address, back to 6 Oct 2026, and those from before the site had its password
      (6 Nov) showed the whole site of their day to anyone. The newest is `85dda0b0`, of
      24 Dec 2026 at 02:39 in Hanoi, the only one with the email list and the
      applications. A password changed since still works there as it was, and nothing
      mended since holds there: a sign-in's cookie is still made from the password alone,
      so a guess can be tried with no limit. At `85dda0b0` and the one before it the
      careers pages still name the older pixel, with Meta's script left to read the
      forms. Close them: either switch **Version URLs** off for `sol-pizza` (older screens
      say Preview URLs), which takes the branch Previews too, or put the login below in
      front of them. Then neither
      `https://85dda0b0-sol-pizza.polarized-jar.workers.dev/jobs/` nor
      `https://e0e7cd1b-sol-pizza.polarized-jar.workers.dev/dough/login/` (the oldest of
      the 22) may show a page. At the address of a deploy from #36 on, try its home page:
      the careers pages don't run the Worker and still show.

Pull request previews and the full previews are public addresses, kept out of search
(`noindex`) but not secret: the full ones show drafts and "Content needed" markers. To
put them behind a login: Cloudflare **Zero Trust** → **Access** → **Applications** → add
a self-hosted application for `*-sol-pizza.polarized-jar.workers.dev`, allowing your
team's email addresses (free for up to 50 people). sol.pizza itself stays public.

---

## Before opening

### 8. Google Business Profile

The listing is "Sol Hanoi" and still carries Sol Pizza's reviews.

- [ ] Name: as decided (the site says "Sol", with "Sol Hanoi" as its other name).
- [ ] Address: the full address, with its street: Số 7, ngõ 88 Quảng An, Tây Hồ, Hà Nội.
      Check the pin is on the new building (it drives directions everywhere).
- [ ] Opening date: set it, so the listing shows "Opening on …".
- [ ] Hours: Tuesday to Sunday, 17:00–23:00, closed Monday (none are set today), and
      special hours for holidays and Tết.
- [ ] Links: website `https://sol.pizza/`, menu `https://sol.pizza/menu/`, reservations
      `https://sol.pizza/booking/`.
- [ ] Photos: the room, the food, the outside, once they're shot.
- [ ] Ask ResDiary whether **Reserve with Google** works for restaurants in Vietnam.

### 9. ResDiary

- [x] Widget: ResDiary → **Promote** → **Widget configurator** → **Embed Code**: the
      widget's address, without `?includeJquery=false`, is in `RESDIARY_URL` in
      `build/gen.py` (README.md, "Booking"). The widget is on `/booking/` and
      `/vi/booking/`, and the phone number, Call and Zalo are tappable across the site.
- [ ] **Stop online bookings at seven guests.** Decided in the summary of the website
      review, December 2026: a group is eight or more, and gets in touch with us (the
      site's "Eight or more? Contact us."); seven or fewer book online, and the site says
      so. Seen on 16 Dec 2026: the widget's list goes from 1 to 15 (ResDiary's own
      setting), with tables for up to 12. Set the largest party that can book online to 7
      in ResDiary.
- [ ] The rest of the diary against the site. Seen in the widget on 4 Nov 2026, and again
      on 16 Dec: it offers tables on Mondays, when the site says closed; from the next
      evening, with no opening date set; the first at 5:30pm, when the site says 5pm; and
      the last at 10:30pm with the table back by midnight, when the site says 11pm.
      Decide each, and set it in ResDiary (or change the site).
- [ ] **A mistyped email address is easy to miss in the widget**: it is why Linh couldn't
      press Next. Tried on 16 Dec 2026: the widget says "A Valid Email is Required",
      in small red letters under the box, but every box has a red border already, so the
      one with the mistake looks like the rest; and **Next** turns grey once it's pressed
      (ResDiary's own colour for that), which reads as switched off. It also refuses an
      address with a space after it, which phones add by themselves. None of that is ours to
      change on the page. In the **Widget configurator**, try a quieter colour for the boxes'
      borders, and one for a pressed button if it has the setting; or ask ResDiary.
- [ ] The widget's last step asks guests to accept the "Booking Terms And Conditions", and
      all they say is "Thank you for your booking. We look forward to welcoming you." Put
      the real terms there (CONTENT-NEEDED.md, "Booking terms"), or take them out so nobody
      is asked.
- [ ] The small Sol logo under the widget's Next button (Quoc Anh asked, November 2026):
      it comes from the widget's theme, not from this site. To change or remove it:
      ResDiary → **Promote** → **Widget configurator** → **Custom Logo**.
- [ ] Deposits: if guests pay a deposit inside the widget, set `RESDIARY_PAYMENTS = True`
      in `build/gen.py`: the site then allows payment in the widget's frame. Ask ResDiary
      whether the payment step comes from another address, which needs allowing too.
- [ ] Languages: ask whether the widget can open in Vietnamese (a separate widget
      address, or a setting). If it's a separate address, it goes in `RESDIARY_URL_VI`.
- [ ] Analytics: the site counts clicks on Book (`book_click`), after a yes to Analytics.
      The widget doesn't wait for a yes: the site's cookie banner doesn't reach inside its
      frame. Watched on 4 Nov 2026, on a first visit to `/booking/` before any cookie
      choice, the frame asks for:
      - Google's tag, `gtag.js`, with Google Analytics `G-14S4ZH4PS8` (not ours, which is
        `G-SLBWDVH550`), and through it Google's ad servers
        (`googleads.g.doubleclick.net`, and `www.google.com` for `/rmkt/collect`,
        `/ccm/collect` and `/pagead/1p-user-list/`) for two Google Ads accounts that aren't
        ours (`AW-11291730780`, `AW-16698495462`), each told the widget was opened, and on
        which site;
      - Cloudflare Insights (`static.cloudflareinsights.com`, `/cdn-cgi/rum`);
      - Stripe (`js.stripe.com`, `m.stripe.network`, `m.stripe.com`), though deposits are
        off, which sets a cookie, `m`, on `m.stripe.com` for 13 months.

      Ask ResDiary whether Google's tags can be turned off for Sol's widget. Ask the lawyer
      whether the cookie notice (`/privacy/#cookies`) needs a line until then. (Watched from
      a PC with AdGuard, which stops the ad servers and Cloudflare Insights, and in Google's
      PageSpeed Insights, which has no blocker and where they all went through. No Google
      Analytics hit, `/g/collect`, showed in either. On a PC with a blocker, this list can't
      be checked from the browser alone.)

### 10. The phone, the messages, the newsletter and the applications

Groups of eight or more and private dinners book with us, not online: the Reservations
page sends them to Contact us (`/booking/#contact`), which gives Zalo, WhatsApp, Messenger,
the email address and Instagram beside the number. The newsletter is a form since December
2026: it saves each address to the email list, which the team reads at
`sol.pizza/newsletter-list/` (README.md, "The newsletter"). It tells people to write to
hello@sol.pizza (`ENQUIRIES` in `build/gen.py`) to stop, or if the form didn't save.

- [ ] Decide who answers the hotline and the messages, and when. The site promises no
      reply time.
- [x] `SESSION_KEY` is set (README-DEPLOY.md, "The session key"): without it nobody can
      sign in to the email list or the applications. It was put on 24 Dec 2026, before
      #36, the change that reads it, was merged; that change's deploy signed everyone out
      of all five places, once. Don't put it again unless one of those two sign-in pages
      says signing in isn't set up, a phone or a laptop that was signed in is lost, or
      someone may have seen the key: every new put signs everyone out of all five places
      again.
- [ ] The email list's database and its password (README-DEPLOY.md, "What people send
      us"). `sol-people` is made and bound, and `NEWSLETTER_PASSWORD` is set (24 Dec
      2026). Still to do: its production test, in the same section, to its end: one real
      sign-up, taken off again, and its row deleted.
- [ ] Decide who holds that password: the people who send Sol's emails, and nobody else.
      It isn't the staff password.
- [ ] Everyone who asked by email before the form (the button used to open an email with
      the subject `Newsletter`): on `sol.pizza/newsletter-list/`, paste their addresses,
      choose the language to write to them in, and press **Add to the list**. Keep their
      emails: they are the record that they asked.
- [ ] In Gmail, keep a label for the newsletter, **Subject** `Newsletter`: a guest without
      JavaScript is still told to write, and that email has this subject. Add them to the
      list. A request to stop has no such subject: it comes as a reply to a newsletter, or
      as an email of the guest's own, under any subject or none. So whoever reads hello@
      looks for those every day, takes the person off the list the same day and sends them
      the one confirmation. The filter this list used to ask for, **Subject**
      `"Private dining —"`, no longer applies: delete it if it was made.
- [ ] Before the first email goes out: choose the tool that sends it (it takes the list's
      CSV), and go through what each email must carry (README.md, "The newsletter": `[QC]`
      in the subject, who we are, how to stop, the confirmation, the records) with the
      lawyer (section 15).

Applying for a job is a form too since December 2026, in a window on each open role's
page; the team reads the applications at `sol.pizza/applications/` (README.md, "Jobs").
Email still works: jobs@sol.pizza, and careers@ for the role that uses it.

- [ ] The applications' password and the webhook for the line in Google Chat
      (README-DEPLOY.md, "What people send us"). `APPLICATIONS_PASSWORD` and
      `APPLICATIONS_WEBHOOK_URL` are set (24 Dec 2026). Still to do: the production test
      in the same section, to its end: one real application with a CV, the 📥 line seen
      in Chat, the CV downloaded, and the application deleted again.
- [x] The bucket for the CVs: `sol-cvs` is made (APAC, private, no public address) and
      bound as `CVS`, and the form has its CV box (24 Dec 2026; README-DEPLOY.md, "The
      bucket"). R2 is on for the account, which section 14 here needs too.
- [ ] Decide who holds the applications' password. The applicants' notice names who may see an
      application: "the General Director and, where relevant to the role, the manager of
      the venue you applied to. Nobody else." Give it to them only, or have the lawyer
      change that line first. And which Chat space gets the line about a new application:
      one with only those people.
- [ ] The five passwords are each four or five unrelated words, or a password
      manager's own: a password a person made up can be guessed, whatever the site does.
- [ ] Someone opens `sol.pizza/applications/` every working day. The line in Chat is
      tried once: if it is missed, nothing else says an application is waiting, and the
      form promises a reply within 5 working days.
- [ ] Decide who presses **This role is filled**, the day a role is filled or withdrawn:
      the site then deletes that role's applications 29 days later at the most, as the
      applicants' notice promises. It covers the applications that are there: for any
      that come in afterwards, press it again. For someone we hire, copy their
      application to their employment record first (README-DEPLOY.md, "Deleting
      applications").
- [ ] Applications still arrive by email and through Meta's forms. The site deletes only
      what came through its own form: deleting the others within 30 days of a role being
      filled is still done by hand, as before.
- [ ] Job ads: link them to the form itself, `https://sol.pizza/vi/jobs/<slug>/#apply` (or
      without `/vi` for English).

### 11. Search

- [ ] Google Search Console: add `sol.pizza` as a **Domain** property and verify it
      with the TXT record it gives (Cloudflare → DNS → Add record): that covers every
      address. (Or a **URL prefix** property verified with the HTML tag: its code goes in
      `GOOGLE_VERIFICATION` in `build/gen.py`; merge, wait for sol.pizza to show it, then
      press **Verify**.) Then **Sitemaps** → submit `https://sol.pizza/sitemap.xml` (both
      languages are in it).
- [ ] The structured data, once: https://validator.schema.org on `https://sol.pizza/`
      (the restaurant), `/menu/` (the menu) and `/events/`: no errors. Google's Rich
      Results Test (https://search.google.com/test/rich-results) shows only what Google
      turns into results: the breadcrumbs on any page below the home page, and an Eclipse
      edition on its own page once it has its details (Google has no result for menus).
- [ ] Bing Webmaster Tools: **Import from Google Search Console**.

### 12. Analytics

- [ ] GA4 (`G-SLBWDVH550`): **Admin** → **Events**: mark `book_click`, `call_click`,
      `zalo_click`, `whatsapp_click`, `messenger_click`, `directions_click`,
      `newsletter_signup` and `application_sent` as key events (they appear after the first
      visitor who says yes).
- [ ] GA4: **Admin** → **Data retention**: 14 months, unless the lawyer says shorter.
- [x] Meta Events Manager → the pixel (`1786868679256524`) → **Settings** → **Automatic
      advanced matching**: off, and it stays off. Anyone can read what Meta's settings
      switch on for a pixel, in
      `https://connect.facebook.net/signals/config/1786868679256524` (a change takes
      about 20 minutes to show): on 24 Dec 2026 there was no `"AutomaticMatching", true`
      in it. A browser on the site is sent a slightly longer list than that address shows
      by itself. That day it had one more name, `PageMetadata` (the page's title and
      description, sent with the events). The site switches that off too, with Meta's
      automatic set-up (below). The copy a browser got had no matching in it either. With
      the switch on, Meta's own
      script reads the boxes of a form (an email address, a name, a phone number) at the
      press of its button and sends them, hashed, with the pixel's events. It was on for
      the pixel the site named when the forms went live that day (`856214124247013`, from
      an older account that we no longer use, as far as Arman knows); #36 changed the
      number. Off is not enough by itself: with this pixel too, Meta's script left alone
      asked Meta about the email address (its "lookup") and sent an event of its own at
      the press of a button. So the site tells that script to leave its automatic set-up
      out, and takes the pixel out of Meta's matching and of its lookup by name
      (`startPixel()` in `build/design/site.js`). In a browser, with made-up details,
      nothing was then read from a form, with either pixel. Meta can change its script,
      so keep the switch off all the same. What was read while it was on is a question
      for the lawyer (section 15).
- [ ] The same for Google. In GA4, **Admin** → **Data collection and modification** →
      **Data collection**: leave **User-provided data collection** off. And in the web
      stream's **Google tag** settings, switch **Allow user-provided data capabilities**
      off: it is on, so the tag already picks out addresses and numbers by itself, and
      the first switch alone decides whether they are sent.
- [x] Events Manager → **Conversions API**: the pixel's settings name no second address
      for its events (the same file, on 24 Dec 2026: no `"OpenBridge", true` in it), so a
      browser sends them to Meta alone. The older pixel's did name one: a "gateway" at
      Amazon, with one at Google as its fallback. If a gateway is ever set up for this
      pixel, the notices have to name whoever runs it.
- [ ] Meta Events Manager (pixel `1786868679256524`): the site sends `BookClick`
      (custom), `Contact`, `FindLocation`, `ViewContent` and `Lead`, only after a yes to
      Advertising; build custom conversions from them. `Lead` is two things, told apart
      by `content_category`. `Newsletter` is a sign-up saved. `Job application`, with the
      role as `content_name`, is an application saved by the form, and also a click on an
      applications address: in a description, in the window's "that didn't go through…
      or email jobs@sol.pizza", or on a button that is still an email. Meta can't tell
      those apart, so one applicant can count twice, and a click with no application
      counts as one. For saved applications alone, count GA4's `application_sent`. Meta's ads can
      only optimise for a Meta event, and this is the one they have. Since the form,
      pressing Apply no longer sends a Lead by itself, so expect fewer.
- [ ] The site never named this pixel before #36. See that it gets the site's events:
      open `https://sol.pizza/jobs/` in a browser with no ad blocker and say yes to
      Advertising (if the banner doesn't come up, **Cookie settings** in the footer opens
      it), then look for a `PageView` from sol.pizza in Events Manager. Then point
      whatever in Ads Manager still leans on the older pixel (an ad set's event, an
      audience, a custom conversion) at this one.
- [ ] Don't set events up on sol.pizza with Events Manager's **Event Setup Tool**. The
      pixel is to send what the site sends, and nothing in the site stops that tool.
      (One line would stop it: `fbq('set', 'codeless', 'false', <the pixel>)` after
      `init`, in `startPixel()`. It is not in the site.)
- [ ] Both count only visitors who said yes: expect lower numbers than before the banner.

### 13. Workers Builds

- [ ] Workers → sol-pizza → **Settings** → **Builds** → **Branch control**: builds for
      non-production branches stay on for every branch (the `full/…` previews need it).

### The manual tests

- [ ] `MANUAL-TESTS.md`, on sol.pizza: a real iPhone and Android phone, the browsers
      inside Zalo, Facebook and Instagram, the keyboard, VoiceOver, the printed menu.

---

## As they arrive: the photographs and the lawyer's drafts

### 14. Photographs: the bucket and the resizing (once, before the first photo)

The site asks Cloudflare for every photo at the size each screen needs. Two things in
Cloudflare, once, in the **Polarized Jar** account (both free at this size: R2 includes
10 GB, and the account's free image transformations make 5,000 different sizes a month;
the site uses about 250):

1. **R2** → **Create bucket**: name `sol-media`, location **Asia-Pacific**. Then the
   bucket → **Settings** → **Custom Domains** → **Connect Domain**: `media.sol.pizza`
   (Cloudflare adds its DNS record). Check: a file uploaded as `test.jpg` opens at
   `https://media.sol.pizza/test.jpg`.
2. **Images** → **Transformations** → find the zone **sol.pizza** → **Enable**. Leave its
   **Sources** as they are: only the zone's own addresses, which include
   `media.sol.pizza` (don't allow "any origin": others could resize their images on your
   account). Check:
   `https://sol.pizza/cdn-cgi/image/width=480,format=auto/https://media.sol.pizza/test.jpg`
   opens a small copy. If it answers with an error about the source, add
   `media.sol.pizza` under **Sources** → **Add origin**.

   The free plan makes up to 5,000 different sizes a month. Past that, sizes already
   made keep working and new ones fail until the month turns; nothing is charged.
3. Now and then, look at the count: the **Images** section of the dashboard shows how
   many different sizes it has made this month. The site needs about 250. If it climbs
   towards 5,000, someone else is asking for odd sizes of your photos: ask a developer
   for a security rule that lets through only the site's sizes, before new photos
   stop resizing.
4. Upload the photos (README.md, "Photographs"), merge their entries, then
   `npm run check -- https://sol.pizza`: its last steps load every photo the pages use
   and weigh the home page's first one on a phone.

No Worker binding is needed: the bucket is reached over its own address.

### 15. The legal pages: the lawyer's review

Drafts waiting in the full preview, each marked "Draft": `/privacy/guests/` and
`/accessibility/`. (The booking terms on `/booking/` wait for their content first.)

- [ ] The guest privacy notice: the retention periods, the list of companies that handle
      guests' data, and the wording. Once approved, it joins `/privacy/` as a third
      notice, beside the applicants' and the cookie notice, not as a page of its own
      (CONTENT-NEEDED.md, `legal-guest-privacy`, says how). The footer keeps its one
      "Privacy & cookies" link.
- [ ] **Ask the lawyer about messages.** Since December 2026 the site asks guests to write
      to us on Zalo, WhatsApp, Messenger and Instagram as well as by email and phone. The
      draft's row "You write to us" covers what they write, but "Who handles it for us"
      names none of those companies.
- [ ] The accessibility statement: the building's facts (step-free access, the lift, the
      toilets). Once approved, delete its line in `WAITING` (`build/gen.py`) and merge: it
      goes live, and into the footer.
- [ ] When the guest notice joins `/privacy/`: link it from the newsletter sign-up.
- [ ] **Ask the lawyer about the line under the email box**, which is all a guest reads
      before signing up, until the guests' notice is public: "By signing up, you agree
      that Sol (Aurelian Company Limited) may email you this news. To stop, write to
      hello@sol.pizza." / "Khi đăng ký, bạn đồng ý để Sol (Công ty TNHH Aurelian) gửi cho
      bạn những tin này qua email. Muốn ngừng nhận tin, hãy viết cho chúng tôi qua
      hello@sol.pizza." Over it: "Events, new dishes and the next Eclipse, by email, now
      and then." The form sends no email to confirm the address, so anyone can type
      anyone's: ask whether the list's record (the address, the language, the page and
      the time) shows consent well enough.
- [ ] **The guests' notice, as changed on 23 December 2026** (still a draft): what the
      list keeps (the address, the page's language, the page, the day and time), that a
      record of signing up and leaving stays for a year, that Cloudflare stores the list,
      and that the address of the connection a sign-up came from is kept for a day.
      Cloudflare's own logs also keep each visitor's connection address for up to seven
      days, wherever the Worker runs: every page but careers, and both forms. Ask whether
      the notice should say so.
- [ ] **Ask the lawyer about Cloudflare abroad.** The email list and the applications,
      CVs included, are kept with Cloudflare, on servers that may be outside Vietnam. As
      we read the Law on Personal Data Protection (91/2025/QH15, Article 20) and Decree
      356/2025 (Article 17), data kept on a foreign provider's cloud counts as sent
      abroad, which calls for a transfer impact assessment filed within 60 days of the
      first transfer. The law's allowance for small companies (Article 38) names Articles
      21, 22 and 33(2), not Article 20. Ask whether Aurelian must file one for the two
      lists, or is exempt as a small company.
- [ ] **The applicants' notice, as changed on 23 December 2026** (`/privacy/`, both
      languages): a new first row in "What we collect" for the form on our careers pages;
      a paragraph saying Cloudflare stores what the form sends, on servers that may be
      outside Vietnam; "tell us, or tick the box in the form," for keeping details 12
      months; and the date. Send it to the lawyer as it stands. One thing it doesn't say:
      the form also keeps the address of the connection an application came from, with
      the time, for a day at the most (the limit per connection), and Cloudflare's own
      logs keep it for up to seven days. Ask whether the notice should say so.
- [ ] **Ask the lawyer about one line the notice still has**: "If you would rather not
      have your data leave Vietnam, email us directly at jobs@sol.pizza instead of using
      the form." It was written about Meta's forms. jobs@sol.pizza is a Google Workspace
      mailbox, so an email to it leaves Vietnam as well, and the site's own form is now
      kept with Cloudflare: ask what the line should say, or whether it should go.
- [ ] **Ask the lawyer about deleting.** The site deletes an application 29 days after
      **This role is filled** is pressed (the notice says within 30 days of the role
      being filled or withdrawn), and at 12 months at the latest, CV included. Two things
      to ask: Cloudflare can still restore a deleted row for up to 30 days after that (its
      database's history; the CV can't be restored), and whether that sits within the
      promise; and whether the tick box, "Keep my details for 12 months, in case another
      role opens.", not ticked at first, is consent enough to keep them that long.
- [ ] **Ask the lawyer before the first newsletter email.** What each one needs under
      Decree 91/2020 is in README.md, "The newsletter". Two things to settle: the decree
      asks for three ways to stop in every email (by email, by phone, and on a web page or
      a social network), and the site has only the first two; and a decree to replace it
      was put out as a draft in September 2026, to apply from 1 January 2027.
- [ ] **Ask the lawyer about the "Cookies" part of the applicant privacy notice.** It was
      written before the cookie banner: it says the Meta Pixel and Google Analytics "set
      cookies in your browser" on the careers pages, and that you can block them in your
      browser's settings. Below it, on the same page since December 2026, the cookie notice
      says neither loads until you say yes, which is how the site works. Neither text was
      changed. The cookie notice is as the lawyer cleared it in October 2026; nothing here
      records that they have seen the applicants' notice as it stands since 4 December
      2026 (the hotline and Zalo, and who sees an application), so send it along.
- [ ] **Ask the lawyer about what Meta's script read from the forms.** From 01:43 on
      24 Dec 2026, when the forms went live, to 13:56 the same day, when #36 did (and
      later on a page that was opened before 13:56 and left open), for anyone who had
      said yes to Advertising: at the press of a form's button, Meta's own script sent
      the name, the phone number and the email address typed there to Meta, hashed, and
      asked Meta about the email address (section 12). It did so at the press, whether or
      not the form was then saved, so the database can't show how many: for the first
      hour the forms saved nothing at all. At midday that day it held one sign-up, our
      own test, and no application. What Meta's script sent went to the pixel the site
      named then (`856214124247013`) and to the second address that pixel was set up with
      (a "gateway" at Amazon, with one at Google as its fallback). So did every other
      event of a visitor who had said yes. Arman takes that pixel for an older account of
      ours, no longer used: find out for sure whose it is, and who runs the gateway,
      before asking. Then ask whether anyone must be told.
- [ ] **Ask the lawyer about names the cookie notice doesn't list.** With a yes to
      Advertising, Meta's script keeps `lastExternalReferrerTime` beside the
      `lastExternalReferrer` the notice names, and, on a visit that came from one of our
      ads, `multiFbc` (a copy of the ad's click id, the same one as in `_fbc`) and
      sometimes `aemSource` (a mark that the ad's link carried a second id). In the
      browsers inside Facebook's and Instagram's apps it can also keep `fbcEbpOrigin`
      (the click id once more, as the app hands it over: our tests can't run inside those
      apps). And Meta's script knows a third cookie, `_fbleid` (the id of a form sent by
      someone who came from an ad), which it writes once a switch of Meta's is on; on
      24 Dec 2026 it was off for our pixel. The site removes all of these when a yes is
      taken back. The notice says it lists what the site keeps in the browser. Ask
      whether its table needs a row for each.
- [ ] **Ask the lawyer about Adobe.** The hand-written font comes from Adobe on every
      page, before any cookie choice (section 4). So Adobe is sent each visitor's
      connection address, and learns that the page is sol.pizza's. Our own headers file
      notes that Adobe's stylesheet also brings in a counter of Adobe's
      (`p.typekit.net`). Whether Adobe keeps anything in the browser our tests can't say:
      they stop Adobe's file at the door. Neither notice names Adobe, and the applicants'
      notice says "We use no other tracking". Ask whether either notice should name
      Adobe.

Already signed off by the lawyer (13 October 2026): the cookie banner and the cookie
notice (on `/privacy/` since December 2026, word for word), the line on alcohol on the
wine and bar pages, Happy hour and Wine night, and no age check. The site isn't an
e-commerce platform: booking a table needs no notification.

- [ ] **Before selling anything on the site** (gift cards bought online, Eclipse tickets
      paid on sol.pizza): the notification to the Ministry of Industry and Trade
      (online.gov.vn) first, and the lawyer's view. If guests will pay deposits inside
      ResDiary's widget, ask the lawyer whether that changes anything.

### 16. From the website review of November 2026: content and a decision

What the site still waits for after Linh's and Quoc Anh's review. Each is a row in
`CONTENT-NEEDED.md`, which says where it goes and in what form:

- [ ] The team, for "Our team" on the home page: each person's name and role, two or
      three lines on them in English and Vietnamese, and a portrait. No one is named on
      the site until this arrives.
- [x] The Zalo number, the WhatsApp number and the Facebook page's address, for Contact
      us on the Reservations page (`ZALO`, `WHATSAPP`, `FACEBOOK` in
      `build/gen.py`): in since 16 December 2026. The hotline's number is the one for both
      Zalo and WhatsApp. Try each from a phone (`MANUAL-TESTS.md`, section 1): what opens
      must be Sol.
- [ ] The address to embed Google's map of Sol, for the Visit section (`MAPS_EMBED`):
      Google Maps → Sol's listing → **Share** → **Embed a map** → the `src="…"` address.
      The map loads only when a guest presses "Show the map".
- [x] Delivery: decided in December 2026, after Linh asked "how about delivery?". We
      deliver within 3 km, ordered by phone or message, and the site says so on the
      Reservations page and under Good to know on the menus.
- [ ] What delivery still needs, before the site can say more: a fee, the hours, a minimum
      order, any delivery apps, and whether guests can order to take away (the "Takeaway
      and delivery" row).

---

## When the site is ready

If the site password is on, turn it off (`README-DEPLOY.md`, "The site password"):
`npx wrangler secret delete SITE_PASSWORD`. Until then guests can't see the menu, the
hours or the booking page, and search engines are told to leave those pages out.

- [ ] Make the merged pages' redirects permanent. In `src/_redirects`, `/visit-us`
      and the older `/visit` (to `/booking/#visit`), `/private-dining` (to
      `/booking/#groups`) and `/privacy/cookies` (to `/privacy/#cookies`) go to their new
      places with a **302**, because this structure has changed before and browsers hold on
      to a 301. Once the one Reservations page and the one privacy page have settled, change
      those rules to 301, so search engines move the old addresses' standing to the new ones.

## Opening day

1. [ ] In `build/gen.py`, set `SITE_STATE = 'open'` (and `OPENING_DATE`, if it isn't set
       already). Merge it: the home page, Reservations (its Delivery and Visit sections), the
       menus' line on delivery, the descriptions and the structured data all switch, and
       every "opening soon" line goes.
       (With an `OPENING_DATE` set, the pages already switch in the browser at the opening
       time; this makes it permanent and tells search engines.)
2. [ ] ResDiary live, and `RESDIARY_URL` set.
3. [ ] Google Business Profile: open.
4. [ ] `npm run check -- https://sol.pizza` after the deploy, and Google's own measurement:
       https://pagespeed.web.dev/ on `https://sol.pizza/`, `/menu/` and `/booking/` (Mobile).
       `/booking/` misses its budgets because of the widget (README.md, "Booking").
5. [ ] On a phone: the home page says it's open, **Book** reaches the booking form, and a
       test booking goes through (`MANUAL-TESTS.md`, section 8).
