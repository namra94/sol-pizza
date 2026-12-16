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
reaches `/vi/about/`. Left out: the kitchen (`/dough/`) and the back office
(`/backoffice/`), which have no Vietnamese address (if the rule is already in place,
add the `/backoffice` line to it), files
(addresses with a dot), and the old addresses in `src/_redirects`: those go to their new
page first, which then opens in Vietnamese. If `src/_redirects` gains an address, add it
to the list in braces: `/visit-us`, `/private-dining` and `/privacy/cookies` joined it in
December 2026, so if the rule is already in place, add those six entries to it.

### 6. Cloudflare's bot script (decide)

On sol.pizza (not on previews) Cloudflare adds a bot-detection script to the first page
of every visit. Measured on a phone (Lighthouse, 13 October): it blocks the page for
170–260 ms, against a budget of 200 ms and 0–20 ms without it, and a deprecated browser
feature in it takes Best Practices from 100 to 81 (the budget is 95). It also sets the
`cf_clearance` cookie (listed in the cookie notice). The site has one guest form, the
group enquiry on the Reservations page, and it looks after itself: the Worker checks
every field again, turns away the programs that fill in its hidden box, and takes five
enquiries an hour from one address (README.md, "Enquiries and the newsletter"); the
sign-ins limit tries themselves. To switch the script off:
**Security** → **Bots** → **JavaScript Detections** off (and **Bot Fight Mode** off, if
it's on). Keep it if you'd rather have the protection, and switch it back on if junk
enquiries ever reach the team: `npm run check -- https://sol.pizza`
then reports those two budgets as missed on every page, naming this section, while a
preview shows the same pages without it.

### 7. Previews: who can see them (optional)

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
- [ ] **Stop online bookings at nine guests.** Decided in the website review of November
      2026: a group is ten or more, and goes to the enquiry form on the same page
      (`/booking/#groups`); nine or fewer book online, and the site says so. Seen in the
      widget on 4 Nov 2026: it offered tables for up to 12. Set the largest party that can
      book online to 9 in ResDiary.
- [ ] The rest of the diary against the site. Seen in the widget on 4 Nov 2026: it offers
      tables on Mondays, when the site says closed; from tonight, with no opening date
      set; and up to 10:30pm with the table back by midnight, when the site says 11pm.
      Decide each, and set it in ResDiary (or change the site).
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

### 10. Enquiries and the newsletter

Group enquiries (the form at `/booking/#groups`) no longer arrive by email. Since the
website review of November 2026 the form sends them through the Worker to a Google
Chat space. The newsletter button still writes an email to hello@sol.pizza (`ENQUIRIES`
in `build/gen.py`), its subject always `Newsletter`.

- [ ] **Once the pull request "the group enquiry sends for real" is merged: connect the
      form.** Until this is done, the form on sol.pizza tells every guest their enquiry
      wasn't sent, and gives the hotline and the email address instead.
      1. In Google Chat, make an incoming webhook in the space where enquiries should
         land. Not Supply: guests' details don't belong there.
      2. `npx wrangler secret put ENQUIRY_WEBHOOK_URL`, and paste the webhook's address.
      3. Send one test enquiry from sol.pizza, and see it arrive.

      `README-DEPLOY.md`, "Group enquiries", has each step ("Creating the webhook", "The
      production test"). Steps 1 and 2 can be done before the merge, and then there is
      no such gap: the site as it is today ignores the secret, and the form works from
      the moment the merge is live.
- [ ] Decide who answers enquiries, and how soon. Nobody has set a reply time, so the
      page promises only "We'll be in touch soon" once an enquiry is sent. With a time
      decided, that line can say it (CONTENT-NEEDED.md, "A reply time for enquiries").
- [ ] Tell whoever answers: an email address arrives in Chat with a space after its dot
      (`lan@example. com`), so that nothing a guest types can be a link. Take the space
      out to write back.
- [ ] In Gmail, a filter for the newsletter, so nothing waits: **Subject** `Newsletter`
      (label "Newsletter"). The filter this list used to ask for, **Subject**
      `"Private dining —"`, no longer applies: delete it if it was made. An email with
      that subject can still come, from a guest whose enquiry didn't send and who used
      the email link the form gives them; it lands in the inbox like any other.
- [ ] Newsletter: keep the addresses in one place (a Google Contacts label, or a sheet),
      with the date each asked. When you choose a newsletter tool, import them, and
      honour every "please take me off".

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
      `zalo_click`, `directions_click`, `enquiry_submit` and `newsletter_signup` as key
      events (they appear after the first visitor who says yes).
- [ ] GA4: **Admin** → **Data retention**: 14 months, unless the lawyer says shorter.
- [ ] Meta Events Manager (pixel `856214124247013`): the site sends `BookClick`
      (custom), `Contact`, `FindLocation`, `ViewContent` and `Lead`, only after a yes to
      Advertising; build custom conversions from them.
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
- [ ] **Send the lawyer the lines of the guest privacy notice that changed on 9 December
      2026**, when the enquiry form began to send through Cloudflare to Google Chat
      (the draft now says "Last updated 9 December 2026"; the full preview has it in
      both languages, `/privacy/guests/` and `/vi/privacy/guests/`):
      - "What we keep, and why", the row **You write to us**. It said: "What you write,
        and your contact details (the private dining and opening-week forms write an
        email from your own app)". It says: "What you write, and your contact details.
        The enquiry forms on this website pass them to our team's chat (Google Chat).
        The website keeps no copy of an enquiry. It notes the internet address each one
        came from, only to limit how many can be sent, and removes addresses more than a
        day old each time a new enquiry arrives".
      - "Who handles it for us": "Google Workspace: our email" is now "Google Workspace:
        our email, and Google Chat, where the enquiries sent from this website arrive",
        and "Cloudflare: serves this website" is now "Cloudflare: serves this website,
        and passes on the enquiries sent from it".

      Two things for the lawyer to weigh: the internet address kept for the limit (a
      day, then deleted when the next enquiry comes in), and how long enquiries stay in
      Google Chat, which the notice's retention periods should cover.
- [ ] The accessibility statement: the building's facts (step-free access, the lift, the
      toilets). Once approved, delete its line in `WAITING` (`build/gen.py`) and merge: it
      goes live, and into the footer.
- [ ] When the guest notice joins `/privacy/`: the line under each enquiry form ("We use
      these details only to answer your enquiry") gains its link, "see our privacy
      notice". Link it from the newsletter sign-up too.
- [ ] **Ask the lawyer about the "Cookies" part of the applicant privacy notice.** It was
      written before the cookie banner: it says the Meta Pixel and Google Analytics "set
      cookies in your browser" on the careers pages, and that you can block them in your
      browser's settings. Below it, on the same page since December 2026, the cookie notice
      says neither loads until you say yes, which is how the site works. Neither text was
      changed. The cookie notice is as the lawyer cleared it in October 2026; nothing here
      records that they have seen the applicants' notice as it stands since 4 December
      2026 (the hotline and Zalo, and who sees an application), so send it along.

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
- [x] The Zalo number, the WhatsApp number and the Facebook page's address, for the ways
      to reach us on the Reservations page and in the home page's Visit section (`ZALO`,
      `WHATSAPP`, `FACEBOOK` in `build/gen.py`): in since 16 December 2026. The hotline's
      number is the one for both Zalo and WhatsApp. Try each from a phone
      (`MANUAL-TESTS.md`, section 1): what opens must be Sol.
- [ ] The address to embed Google's map of Sol, for the Visit section (`MAPS_EMBED`):
      Google Maps → Sol's listing → **Share** → **Embed a map** → the `src="…"` address.
      The map loads only when a guest presses "Show the map".
- [ ] Delivery: decide. Linh asked "how about delivery?"; nothing is built until there's
      an answer (the "Takeaway and delivery" row).

---

## When the site is ready

If the site password is on, turn it off (`README-DEPLOY.md`, "The site password"):
`npx wrangler secret delete SITE_PASSWORD`. Until then guests can't see the menu, the
hours or the booking page, and search engines are told to leave those pages out.

- [ ] Make the merged pages' redirects permanent. In `src/_redirects`, `/visit-us`
      (to `/#visit`), `/private-dining` (to `/booking/#groups`), `/privacy/cookies` (to
      `/privacy/#cookies`) and the older `/visit` go to their new places with a **302**,
      because this structure has changed before and browsers hold on to a 301. Once the
      three tabs, the long home page and the one privacy page have settled, change those
      rules to 301, so search engines move the old addresses' standing to the new ones.

## Opening day

1. [ ] In `build/gen.py`, set `SITE_STATE = 'open'` (and `OPENING_DATE`, if it isn't set
       already). Merge it: the home page (its Visit section too), Reservations, the
       descriptions and the structured data all switch, and every "opening soon" line goes. (With an
       `OPENING_DATE` set, the pages already switch in the browser at the opening time;
       this makes it permanent and tells search engines.)
2. [ ] ResDiary live, and `RESDIARY_URL` set.
3. [ ] Google Business Profile: open.
4. [ ] `npm run check -- https://sol.pizza` after the deploy, and Google's own measurement:
       https://pagespeed.web.dev/ on `https://sol.pizza/`, `/menu/` and `/booking/` (Mobile).
       `/booking/` misses its budgets because of the widget (README.md, "Booking").
5. [ ] On a phone: the home page says it's open, **Book** reaches the booking form, and a
       test booking goes through (`MANUAL-TESTS.md`, "Once ResDiary is live").
