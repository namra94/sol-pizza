# Content needed

Everything the site is waiting for, what it's for and who has it. Nothing here is made
up in the meantime: a section that needs one of these is built, but kept off sol.pizza
until it arrives (`gate()` in `build/gen.py`). The full previews show it with a yellow
**Content needed** label and its key:

- **full-site**: https://full-site-sol-pizza.polarized-jar.workers.dev (what's on `main`)
- **a pull request**: `https://full-claude-<branch>-sol-pizza.polarized-jar.workers.dev`
  (the branch `claude/<branch>`, copied to `full/claude/<branch>`)

When something arrives, send it over (or put it where the table says), and the section
goes live with the next build. Every key in `backticks` below is a gated section: the
build stops if `gen.py` gates a section that isn't listed here.

Last updated 23 December 2026: the newsletter's rows, now that it is a form, and the
applications' row. Ticked off on
16 December, and live since: the Zalo number and the WhatsApp number (the hotline is on
both) and the Facebook page, in `ZALO`, `WHATSAPP` and `FACEBOOK` near the top of
`build/gen.py`.

## Needed soon: before opening

| What | Where it goes | Format | Who has it |
| --- | --- | --- | --- |
| The opening date | `OPENING_DATE` near the top of `build/gen.py`: the home page (the hero), Reservations (Delivery and Visit), the menus (their line on delivery), the descriptions and the opening hours in the structured data. From the opening time that day, the pages switch to "open" by themselves | `YYYY-MM-DD` | Arman |
| Last orders | `HOURS['last_orders']` in `build/gen.py`: the footer and the Reservations page's Visit section | `HH:MM` | The kitchen |
| A Vietnamese ResDiary widget | `RESDIARY_URL_VI` in `build/gen.py`, if ResDiary can give one. The widget itself is in: `RESDIARY_URL` since 4 November 2026, one widget, in English, on `/booking/` and `/vi/booking/` | The Vietnamese widget's address, without `?includeJquery=false` (README.md, "Booking") | Host and Supervisor |
| Deposits in the widget | Whether `/booking/` must allow payments in the widget's frame (`Permissions-Policy`) | Yes or no, and which payment screen it shows | Supervisor (ResDiary) |
| Booking terms | The booking policy on `/booking/`: cancellations, deposits, how long a table is held, booking online (seven at most: eight or more contact us) | A few lines, English and Vietnamese | Supervisor |
| Google Maps embed address | `MAPS_EMBED` in `build/gen.py`: the map in the Reservations page's Visit section, which loads when a guest presses "Show the map" (nothing comes from Google before that). Blank in the November 2026 review: no map until it arrives | Google Maps → Sol's listing → Share → Embed a map: the `src="…"` address in the code it shows (`https://www.google.com/maps/embed?pb=…`) | Arman |
| Inbox for the newsletter | `ENQUIRIES` in `build/gen.py`: where the newsletter's form tells a guest to write (to stop the emails, or when it didn't save), and where a guest books an Eclipse edition that has no booking address of its own. The sign-ups themselves are saved by the form since December 2026, to the email list (README.md, "The newsletter") | An address (hello@sol.pizza unless you say otherwise) | Arman |
| The newsletter itself | Nothing on the site: the form only collects addresses. What sends the emails, who writes them and how often aren't decided, and each email has rules to keep (README.md, "The newsletter"; LAUNCH-CHECKLIST.md, sections 10 and 15) | The tool, a name, and the lawyer's answer | Arman, Linh, the lawyer |
| Who reads the applications | Nothing on the site: the form on each open role's page saves them, and `sol.pizza/applications/` shows them behind its own password (README.md, "Jobs"). Who holds that password, which Chat space hears of a new one, and who presses "This role is filled" aren't decided (LAUNCH-CHECKLIST.md, section 10) | Names, and a Chat space | Arman |
| The map pin | `GEO` in `build/gen.py`: the structured data (and the Directions button follows the Google listing). The Google listing "Sol Hanoi" carries Sol Pizza's reviews: say whether its pin is on the new building | Latitude and longitude, or the Google Maps link to the right place | Arman |
| Holiday and Tết hours | `build/announcements.json`: the bar at the top of every page, leading to the Reservations page's Visit section | Dates, and a line in English and Vietnamese | Arman, Supervisor |

## The menu

| What | Where it goes | Format | Who has it |
| --- | --- | --- | --- |
| Prices | `build/menu-data.json`: a price for each dish and drink, glass and bottle for each wine. The "A first draft" notes come off when every item has one | Whole numbers in đồng (185000) | Kitchen, bar |
| More dietary marks | `build/menu-data.json`: today Veg and Spicy; add others (vegan, gluten-free…) only once the kitchen confirms each dish | The mark, its meaning in both languages, and the dishes | Kitchen |
| The new wine list | `build/menu-data.json` (the build checks the counts in the copy) | Name, grape, producer, region, vintage, glass or bottle | Arman |

## The pages

| What | Where it goes | Format | Who has it |
| --- | --- | --- | --- |
| Private dining | Groups and private dining on the Reservations page (`/booking/#groups`): the spaces on each floor and how many each seats, set menus, minimum spend | Figures, a line on each space, English and Vietnamese | Arman |
| Large groups | The Reservations page: Visit (Good to know) and Groups and private dining: how many seats in all, the largest table | Figures | Supervisor |
| The team | The home page, "Our team": who is on the team today. No one is named on the site until this arrives | Each person's name and role, two or three lines on them in English and Vietnamese, and a portrait (an sRGB JPEG, as under Photography) | Arman |
| The dough | `/about/`, "The dough": the flours, how long it ferments, how it's baked | A few lines, English and Vietnamese | The kitchen |
| Sol Pizza to Sol | `/about/`: one line on what closing Sol Pizza meant to you and the team | A line or two | Arman |
| The terrace | `/about/` says "a terrace for when the weather behaves": is there one? | Yes or no | Arman |
| Getting here | Good to know, in the Reservations page's Visit section: motorbike and car parking, where Grab drops off, the lift and step-free access, dress code, corkage, payment methods, dogs, smoking | A line each, English and Vietnamese | Supervisor |
| Press and review quotes | The home page | The quote, who said it, where and when, and their OK to use it | Arman |
| Press contact | `PRESS_CONTACT` in `build/gen.py`: `/press/`, which is live with the facts and the logo, and says hello@sol.pizza until then | Name and email | Arman |
| Gift cards | `/gift-cards/`, built and waiting: values, how long a card lasts; how to buy is "at the restaurant, or by email" (online sales would need the Ministry of Industry and Trade notification first) | Values in đồng, how long a card lasts | Arman |
| Takeaway and delivery | Decided in December 2026: we deliver within 3 km of the restaurant, ordered by phone or message. It is on the Reservations page (`/booking/#delivery`) and in a line under Good to know on each menu page (`rules` in `build/menu-data.json`). Not decided, so not on the site: a delivery fee, its hours, a minimum order, delivery apps (the Host job description mentions ordering platforms), and orders to take away | Each as it's decided: the figure or the hours, app names and links, in English and Vietnamese | Arman |
| Social links | `SOCIAL` in `build/gen.py`: the footer and the structured data (Instagram and Facebook are there) | TikTok, Zalo OA… addresses | Arman |
| Tax code | `TAX_CODE` in `build/gen.py`: the footer, beside Công ty TNHH Aurelian; and `REGISTERED_ADDRESS` if the company's registered address isn't the restaurant's | Mã số thuế; the registered address | The accountant |
| The public name | The structured data and Google: "Sol" with "Sol Hanoi" as its other name, until you decide | Sol or Sol Hanoi | Arman |

## Photography

| What | Where it goes | Format | Who has it |
| --- | --- | --- | --- |
| Photographs: the room on each floor, the bar, the oven, the food, the team, the building from the lane | Cloudflare R2 (the `sol-media` bucket, `media.sol.pizza`) and `build/media.json`: the home page (the first picture, About Sol), About, Menu, Reservations (Groups and private dining, Visit), Events, Press (README.md, "Photographs", says how) | sRGB JPEG, long edge 3,000–4,000 px, with a credit; alt text in English and Vietnamese for each; which photos the press may use | The photographer |
| A video for the home page (optional) | The home page's first screen, muted, with a still for phones | MP4, about 2 MB at most, and a poster frame | The photographer |

## Search

| What | Where it goes | Format | Who has it |
| --- | --- | --- | --- |
| Search Console verification | Only if not verified by DNS: `GOOGLE_VERIFICATION` in `build/gen.py`, a tag in the home page's head | The code Google gives (the `content="…"` value) | Arman |
| Payment methods | `PAYMENT_ACCEPTED` in `build/gen.py`: the "Paying" answer in the Reservations page's Visit section, and the structured data | Cash, cards (which), transfer, e-wallets: a line in English and Vietnamese | Supervisor |

## Legal

Cleared by the lawyer on 13 October 2026: the cookie banner and its notice, no age check
for the drinks pages, and the site is not an e-commerce platform (no Ministry of Industry
and Trade notification for online booking). The drinks offers stay as they are.

Since December 2026 the cookie notice is on `/privacy/`, at `#cookies`, under the applicant
privacy notice, word for word as the lawyer cleared it. The guest privacy notice joins the
two there once it is approved: it doesn't become a page of its own (`legal-guest-privacy`,
below).

| What | Where it goes | Format | Who has it |
| --- | --- | --- | --- |
| The guest privacy notice's facts | `/privacy/guests/` while it's a draft (a part of `/privacy/` once approved): how long booking details, emails and messages are kept, and who processes them (ResDiary, Google Workspace, Cloudflare, Adobe Fonts; Google Analytics and Meta with a yes to cookies). Guests can message us on Zalo, WhatsApp and Messenger since December 2026, which the draft doesn't name (LAUNCH-CHECKLIST.md, section 15). The email list's part is in since 23 December 2026: what it keeps, a year's record of signing up and leaving, Cloudflare, and a connection's address for a day | Retention periods; any processor missing from the list | Arman, the lawyer |
| Allergies (health data) | `/privacy/guests/` says the team asks a guest's consent before recording an allergy or dietary need: is that how it will work, and is that consent enough under Law 91/2025? | Yes or what to change | Arman, the lawyer |

## Gated sections

Each key below is a section the public build leaves out until its content arrives.

| Key | What it waits for |
| --- | --- |
| `booking-terms` | `/booking/`, "Before you book": cancellations, deposits, how long a table is held, booking online, seven at most (Booking terms, above) |
| `private-dining-spaces` | `/booking/#groups`, "The spaces": each floor and the whole restaurant, and how many each seats (Private dining, above) |
| `private-dining-menus` | `/booking/#groups`, "Set menus": menus for groups and their prices |
| `private-dining-minimum` | `/booking/#groups`, "Minimum spend" for a private space |
| `visit-last-orders` | The Reservations page's Visit section (`/booking/#visit`), under the hours: last orders (Last orders, above) |
| `visit-map` | `/booking/#visit`: the map, which loads when a guest presses "Show the map" (Google Maps embed address, above) |
| `visit-capacity` | `/booking/#visit`, Good to know, "Big groups": how many seats in all, the largest table (Large groups, above) |
| `visit-getting-here` | `/booking/#visit`, "Getting here and parking": motorbike and car parking, where Grab drops off (Getting here, above) |
| `visit-access` | `/booking/#visit`, "Step-free access and the lift": the lift, steps, the toilets (Getting here, above) |
| `visit-payment` | `/booking/#visit`, "Paying": cash, which cards, transfer, e-wallets (`PAYMENT_ACCEPTED`; Payment methods, above) |
| `visit-corkage` | `/booking/#visit`, "Bringing your own wine": whether guests can, and the corkage fee (Getting here, above) |
| `visit-dress` | `/booking/#visit`, "What to wear": whether there's a dress code (Getting here, above) |
| `visit-dogs` | `/booking/#visit`, "Dogs": whether dogs are welcome, inside or out (Getting here, above) |
| `visit-smoking` | `/booking/#visit`, "Smoking": whether there's anywhere to smoke (Getting here, above) |
| `about-closing` | `/about/`, Sol Pizza: a line or two on what closing it meant to you and the team (Sol Pizza to Sol, above) |
| `about-dough` | `/about/`, "The dough": its flours, how long it ferments, how it's baked, in the kitchen's words |
| `home-team` | The home page, "Our team": each person's name, role and portrait, and two or three lines on them (The team, above) |
| `company-tax-code` | The footer's last line: the tax code (`TAX_CODE` in `build/gen.py`; Tax code, above) |
| `press-contact` | `/press/`, "Who to ask": a name and an email (`PRESS_CONTACT`; Press contact, above). Until then it says hello@sol.pizza |
| `photography` | Every photograph: the home page (the first picture, About Sol), About (the room, the oven), the menus, Reservations (Groups and private dining, the building in Visit), each Eclipse edition, and the ones the press may use on `/press/`. Each placeholder on the full preview gives its slot, what to shoot and its shapes; `python3 build/media_tool.py slots` lists them (Photography, above) |
| `home-press` | The home page: press or review quotes (Press and review quotes, above) |
| `event-<slug>` | The whole page of each Eclipse edition, `/events/<slug>/`: a line or two on what it is. It goes live by itself once `summary_en` and `summary_vi` are in `build/events-data.json`; a new edition needs nothing here |
| `gift-cards` | The whole page `/gift-cards/`: the values, how long a card lasts, how to buy one (Gift cards, above). To publish it, delete its line in `WAITING` in `build/gen.py` |
| `legal-guest-privacy` | The guest privacy notice, a page of its own, `/privacy/guests/`, only while it's a draft: the lawyer's approval, and the retention periods (Legal, above). Once approved it joins `/privacy/` as a third notice, at `#guests`: its sections move into `build_privacy()` as the cookie notice's did (`cookie_notice()`), and `/privacy/guests/`, its draft page and its line in `WAITING` go. The build stops, and says this, if that line is deleted on its own |
| `legal-accessibility` | The whole page `/accessibility/`, the accessibility statement: the lawyer's approval, and the building's access facts (Getting here, above). Then delete its line in `WAITING` |
