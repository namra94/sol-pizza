# build/ — how the site is generated

`python3 build/gen.py` (or `npm run build`) writes the public site into `dist/`:
every page not taken down in `HIDDEN`, which is empty, and Events only while an
Eclipse edition is coming up.
`python3 build/gen.py --full` (or `npm run build:full`) writes every page, and every
section still waiting for content, with `noindex`; see "Build modes" below. Either way:

1. **Fonts.** Copies the Philosopher and EB Garamond woff2 files
   (Latin, Latin Extended, Vietnamese) out of `node_modules/@fontsource` into
   `build/fonts/` and writes `build/fonts.css`. Both are generated and
   git-ignored; run `npm ci` first on a fresh machine.
2. **Share cards and BN Arora.** Unpacks the PNGs and the BN Arora font in
   `assets.b64.json` if they're missing, writes each share card's page into
   `og/html/` (for `npm run og`), and stops if a card's words have changed since its
   PNG was rendered, or the PNG isn't the one packed after (`og/cards.json`; "Share
   cards" below).
3. **Pages.** Home (About Sol, the next event, "Want to work with us?" while a role is
   open, the newsletter's form, and the team once we have it), About, the three menu
   pages (from `menu-data.json`), Events and each Eclipse edition (from `events-data.json`),
   Reservations (`/booking/`: the booking box, groups and private dining, delivery, Contact
   us, Visit),
   Press, Gift cards, Jobs and the opening-team role pages (from `jobs-data.json` and
   `jobs/*.md`), the filled role pages (re-wrapped from `src/`), Privacy (the applicant
   privacy notice, re-wrapped from `src/`, then the cookie notice, at `#cookies`), the
   guest privacy notice and the accessibility
   statement, 404, and in the full build the components page (`/styleguide/`). Pages
   in `WAITING` (gift cards, an edition without its details, the legal drafts) are
   built in both modes but written only in the full build. Photographs come from
   `media.json` (checked: alt text in both languages, a credit, a known slot), each a
   `<picture>` of Cloudflare-resized sizes; the full build puts a placeholder where one
   is missing. Each guest page is assembled with every line in both languages and
   written twice: English at `/…`, Vietnamese at `/vi/…` (`write_pages()`,
   `localise()`). The kitchen's pages (`/dough/`, `/dough/log/`, `/dough/login/`:
   behind the kitchen password, which `worker/index.js` checks; `noindex`) are written
   once each, bilingual, in their own frozen shell (`kitchen_page()`), and so are the
   back office's (`/backoffice/` and the three under it, behind the staff password;
   `office_page()`), the email list's (`/newsletter-list/` and its sign-in page, behind a
   password of its own; `build_news_list()`) and the applications' (`/applications/` and
   its sign-in page, behind another; `build_applications()`). The newsletter's form
   (`newsletter()`) is in every guest page's footer, and in the page on the home page;
   an open role's page has the application form in a window (`apply_dialog()`, while
   `APPLY_FORM` is on, with its CV box while `CV_UPLOAD` is). Each form has every line it
   can say in both languages, in the page: `design/site.js` and `design/apply.js` show
   the one that applies.
   A guest page carries, inline, only the suns it draws from `assets/suns-sprite.svg`
   (`sun_sprite()`): the eight together are 16 KB, about half a page's HTML once
   compressed, while most pages draw a few and the role pages, where the ads lead, none.
   The staff pages keep all eight, as their frozen shell has them.
   The public build builds any page that isn't public (in `HIDDEN`, or Events with no
   edition coming up) but doesn't write it, so a mistake in one still stops every
   build, pull request previews included.
4. **Support files.** `sitemap.xml` (every public page in both languages, each listing
   both and English as the default, including the four open role pages), `robots.txt`, and
   `dist/_redirects`: `src/_redirects` as it is, or, in a public build while a section
   isn't public (`HIDDEN` lists it, or it is Events and no edition is coming up), that
   file rewritten for it (below).
5. **Optimise.** Minifies the CSS (csso) and JS (terser), gives everything in
   `dist/assets/` a content-hashed name, inlines the free fonts' `@font-face`
   rules into each page, quantises the share cards if Pillow is installed, and
   writes `dist/_headers` (caching, security headers, and early hints for the fonts
   above the fold: English pages' and, for `/vi/`, Vietnamese pages').
6. **Language check** (both builds). Every guest page is in `dist/` in both
   languages, each with the right `<html lang>`, a self-canonical and reciprocal
   `hreflang`, nothing of the other language left in it, and links that stay in its
   language (EN · VI and other links with an `hreflang` go where they say); nothing is
   written under `/vi/dough`, `/vi/backoffice`, `/vi/newsletter-list` or `/vi/applications`;
   and every section
   `gate()` keeps back is listed in `CONTENT-NEEDED.md`.
7. **Link check** (public build). Every `href`, `src`, canonical and alternate
   link, `og:url`, `og:image`, JSON-LD address, CSS `url()`, sitemap and
   `robots.txt` address, font preload and redirect destination must be a file in
   `dist/`, a redirect or an address the Worker answers (`WORKER_PATHS`: everything
   under `/api/`), and none may lead to a page that isn't
   public (nor may such a page be in `dist/`). A link or a redirect to a part of a page
   (`/booking/#visit`, `/privacy/#cookies`) must find a part with that id on
   it, and no link may go to an old address, one that only redirects: it gives the new
   one. If one fails, the build stops and lists it.

The checks on the data run in both modes: the wine counts (`PROSE_WINE_COUNTS`),
the job descriptions against `jobs-data.json` (pay, openings, dates, subject lines), the
announcements' dates (`announcements.json`), and the settings (`SITE_STATE`,
`OPENING_DATE`).

`npm run check` (in `check/`, its own package) runs both builds, then the back office's
message for Google Chat as the Worker writes and posts it (`backoffice.js`, which needs
no browser), then the forms that save what people send, as the Worker takes them, against
a real SQLite database (`forms.js`, no browser either: what is refused, that a sign-up or
an application sent twice is kept once, the CV's size and kind, the closing time, that no
password opens another section, the nightly deletion, that nothing typed reaches a log or
Google Chat, and that `wrangler.jsonc` binds what the forms need), then what a browser
can check: the behaviour (languages, cookie banner, header, phone bar, each role closing at
its own time, analytics events, the Reservations page, the newsletter's form, the window
for applying, Eclipse's dates,
the keyboard, structured
data, and that no two lines sit together on any public page: `behaviour.js`), events (the
public site built twice more, in a copy, with a test edition coming up and then over:
`events.js`), accessibility
with axe on every page in both languages (`axe.js`), and screenshots at five widths in
both languages (`screens.js`, of the URL when there is one); given a URL, also Lighthouse
against the budgets
(`lighthouse.js`: Home, Menu and Booking, the median of three first visits each) and
every photo online (`media.js`).

## Build modes

Nothing is taken down by hand: `HIDDEN`, near the top of `gen.py`, is empty, and
the public build starts "Build mode: PUBLIC: taken down by hand: nothing". To take
a page down, add its section's key (`menu`, `about`, `booking`, `events`, as in
`SECTIONS`); the Public column says what changes then. Events takes itself down the
same way while `events-data.json` has no edition coming up, as now, and the build's
second line says so ("Events: no Eclipse edition is coming up…"); add an edition and
the next build brings it back. Every build prints its mode on its first line.

| | Public (the default) | Full |
| --- | --- | --- |
| Run by | `npm run build`, `npm run deploy` (`--public`), Workers Builds on `main` and on every other branch (pull request previews) | `npm run build:full` (`--full`), Workers Builds on the `full-site` branch and on the `full/…` branches (`WORKERS_CI_BRANCH`), each pull request's full preview |
| Pages | Every page that is public: not in `HIDDEN` (now empty), not Events while no edition is coming up (as now), and not in `WAITING` (gift cards, the legal drafts, an Eclipse edition without its details), in both languages. A page that isn't public isn't written, and neither are the share cards and illustrations only it uses | Every page, in both languages, and the components page |
| Sections waiting for content (`gate()`) | Left out | Shown, with a yellow "Content needed" label and the key in `CONTENT-NEEDED.md` |
| Header | Menu · About · Reservations: a tab goes while its page is taken down, and Menu's Food / Wine / Bar tabs with it | The three, whatever `HIDDEN` says |
| Footer "More" | Menu, About, Reservations, Events (each while it's public: now not Events), Careers, Press, Privacy & cookies (and gift cards and the accessibility statement once they're public) | All of them, whatever `HIDDEN` and the events' dates say, with gift cards and the accessibility statement (the guest privacy notice's draft is linked from nowhere: open `/privacy/guests/` itself) |
| Home buttons | The first two of Book a table, See the menu, See open roles and @solhanoi on Instagram whose page is public (red, then outline): now Book a table and See the menu | Book a table, See the menu |
| 404 buttons | The first two of Menu, Reservations, Home and See open roles whose page is public: now Menu and Reservations. Under them, the other places: Home, About, Events (while public), Visit (`/booking/#visit`), Careers | Menu, Reservations |
| Home JSON-LD | `hasMenu` and `acceptsReservations` only while Menu and Booking are public (now both) | Both |
| Sitemap | Only public pages, in both languages: now `/`, About, the three menu pages, Reservations (`/booking/`), Press, `/jobs/` and the four open role pages (and Events with its editions while one is coming up) | Every page it has, whatever `HIDDEN` and the events' dates say |
| `_redirects` | While a section isn't public, its pages (with and without the slash, and anything under them, English and `/vi/`) and every old address in `src/_redirects` that leads to one go to the home page in the same language with a **302** (browsers cache a 301, and these pages come back), and the rest of `src/_redirects` stays as it is. Now that is Events: `/events/` goes to `/` | `src/_redirects` as it is |
| Search | Indexable | `noindex`: `X-Robots-Tag: noindex` in `_headers`, `Disallow: /` in `robots.txt` |
| Link check | Yes | No |

`--public` builds the public site even on the `full-site` and `full/…` branches; `npm
run deploy` uses it, so a full build can't be deployed by accident. With `HIDDEN` empty
and an edition coming up, the public build is every page, the same as the full build
without `noindex`, the components page and the sections waiting for content; now, with
no edition, it is that without Events.

## The design files

`design/tokens.css` and `design/printed-menu.css` are the Printed menu design
as delivered, with one change so a bilingual label keeps its look: three
descendant-span selectors skip `[data-l]` (the language spans) and
`.filled li span + span` is now a child selector. The website feedback of
24 Sep 2026 changed them too: EB Garamond for body text, BN Arora and Plunct
switched on, the design-system tokens (`--surface-raised`, `--ink-on-brand`,
`--ink-on-sun`, `--focus`) and a 2px focus ring with a 2px offset, and the
footer column headings in EB Garamond SemiBold (600, the one extra weight in
`FONT_PLAN`; `<strong>` text uses it too). The feedback of 6 Oct 2026 took the
rules off the home facts row. The website review of November 2026 changed three
things in `printed-menu.css`: the sun ornaments turn, each by the angle `gen.py`
gives it (`turn_suns()`: fixed when the site is built, so a page looks the same on
every load; a sun used as a list's bullet stays upright); the menus have more air
on screen (paper keeps the old rhythm: `site.css`, print), phones more again in December
2026, where the space between two dishes was barely twice the space inside one; and the
offer box has one rule above and one below, without the second line inside each. The header
comment in each file lists what changed. Don't restyle them otherwise;
put anything the design doesn't cover in `design/site.css`.

**One line at a time.** Arman wants no double lines anywhere on the site (December 2026).
Where two would meet with nothing but paper between them, one goes: a box that ends a
page has no lower rule of its own, because the footer's closes it (`--foot` in
`tokens.css` is the space it takes up; on paper, where a sheet can end between the two,
the box keeps its line and the footer gives its up); Happy hour and the box under it share
a line; a current tab is marked on the line under the tabs, not above it; the phone bar has
its one rule, and no outlines on Call and Directions right beneath it; and boxes that stand
together share the lines between them, like the cells of a table: the role cards, the
cookie banner's buttons, and the team's and Eclipse's cards once those are in. A link in a
sentence keeps its underline, and a form's fields their boxes. `check/behaviour.js`
("Single lines") measures the lines on every public page, the upright ones too, on a phone
and a laptop, and fails on a pair; it can measure borders only, so draw a line as a border.
The same follow-up took out rules no page used: the header comments in `printed-menu.css`
and `site.css` list them.

`design/site.js` is the guest pages' script: the delivered header script (menu tabs,
nav sheet), grown into the bar that stays at the top (and shows its small logo and
Book button once the page has scrolled), EN · VI, the cookie banner and
the analytics it allows, the events, the announcements, and the newsletter's form, which
it posts to the Worker (`/api/newsletter`). A form's lines are never in the script: they
are in the page, in the page's language, hidden until one applies.

`design/apply.js` is the application form's, loaded only on an open role's page. It
opens the window (the Back button closes one the page's own button opened, as it would a
page), says under each box what is missing, sends the form to the Worker (`/api/apply`)
and then the CV by itself, and says plainly what happened. The window's id is `apply-window`, not `apply`:
a browser moves the focus to the part an address names once the page has loaded, and
`/jobs/<slug>/#apply` is the address that opens it.

`design/backoffice.css`, `design/purchase.js` and `design/purchase-list.js` are the back
office's, on top of the kitchen's shell; `design/newsletter-list.js` and
`design/applications-list.js` are the pages for what people send us (the email list, the
applications), in the same shell. Each staff script is public (`/assets/` is), so none
holds a name, an address or a secret: what a page shows comes from the Worker once
someone has signed in, and goes on the page as text.

`design/kitchen/` is the kitchen pages' own shell, frozen as every page had it on
12 Oct 2026: `kitchen.css` is tokens.css, printed-menu.css and site.css of that day,
one after the other; `kitchen.js` is printed-menu.js of that day (the in-page EN / VI
switch). Guest pages never load them, and the kitchen never loads the guest files, so
a change on one side can't reach the other.

## Brand fonts

- **BN Arora** (English headings) is licensed for web use (confirmed 24 Sep
  2026). The file travels in `assets.b64.json` as `build/brand/BNArora-Regular.woff2`
  (unpacked at build time, git-ignored) and is served at
  `/assets/fonts/bn-arora-400-normal.woff2`, with its `@font-face` inlined into
  every page (`font-display: swap`, weight 400 only). Headings set
  `font-synthesis: none`, so the browser never fakes a bold or an italic. To
  replace the file, put the new one at `build/brand/BNArora-Regular.woff2` and
  run `npm run pack-assets`; on other machines delete `build/brand/` before the
  next build (an unpacked file is never overwritten). `/assets/` is cached for a
  year and this filename has no content hash, so a changed font also needs a new
  name: change `BN_ARORA_URL` in `gen.py` (e.g. `bn-arora-400-normal-v2.woff2`). It has no Vietnamese letters: Vietnamese pages set
  headings in Philosopher, and a Vietnamese name inside an English heading is
  marked `<span lang="vi">` so it gets Philosopher too (see `site.css`).
- **Plunct** (the one hand-written phrase per section, `.hand`, English only)
  comes from the Adobe Fonts kit, loaded without blocking the first paint.
  Vietnamese pages keep EB Garamond italic.
- Preloaded: on English pages BN Arora and EB Garamond (Latin); on Vietnamese pages
  Philosopher and EB Garamond, Latin and Vietnamese (in each page's head, and as early
  hints in `_headers`).

## Share cards

A share card for each page in each language: `og-<name>.png` (English) and
`og-<name>-vi.png` (Vietnamese), 1200 × 630, in the site's own fonts (BN Arora for
English titles, Philosopher for Vietnamese, EB Garamond for the rest). The words are
`OG_CARDS` in `gen.py`; the layout is `og/card.html`. No counts and no "opening soon":
they'd go stale on a card nobody re-renders.

To change one: edit `OG_CARDS` (or the template), then from the repo's root

```
npm run build          # writes each card's page into build/og/html/ (and stops: the card is out of date)
npm run og             # renders build/og/png/, notes what each was rendered from in og/cards.json
npm run pack-assets    # reduces the PNGs to 96 colours (Pillow), packs them into assets.b64.json,
                       # and notes each one's hash in og/cards.json
npm run build          # passes again
```

and commit `build/assets.b64.json` and `build/og/cards.json`. To retire a card (as
private dining's was in December 2026, when its page joined `/booking/`): take it out of
`OG_CARDS`, delete its two PNGs from `build/og/png/` and its two entries from
`og/cards.json`, and run `npm run pack-assets`: the pack loses just those two. Only the
cards in `OG_CARDS` are copied into `dist/`, so a retired card's PNG left in another
checkout's `build/og/png/` (git-ignored) does no harm. `npm run og` needs the
check package (`npm --prefix check ci`); it answers the cards' font requests
(`localhost:8897`) from `build/` itself, so no server runs. The build stops while any card
was rendered from words that have since changed, or was rendered but not packed (the PNG
it unpacks isn't the one `og/cards.json` names), so a stale card can't reach sol.pizza.
