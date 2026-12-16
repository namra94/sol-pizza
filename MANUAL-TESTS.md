# Manual tests

What the automatic checks (`npm run check`) can't do: real phones, the browsers inside
Zalo, Facebook and Instagram, a screen reader, paper. Do these on sol.pizza after a big
change, and before opening. Each takes a few minutes. Tick what works; for anything that
doesn't, note the phone, the app and the page.

Start each with a **fresh visit**: a private tab, or clear the site's data (iPhone:
Settings → Apps → Safari (before iOS 18: Settings → Safari) → Advanced → Website Data →
sol.pizza → Delete).

## 1. iPhone, Safari

- [ ] `sol.pizza`: the cookie banner sits at the foot. **Reject all**: it goes, and the
      phone bar appears (Book · Call · Directions). Reload: no banner.
- [ ] Scroll the home page: nothing jumps as it loads; the bar at the foot stays.
- [ ] **VI** (top left): the page in Vietnamese at `sol.pizza/vi/`. In the same tab, type
      `sol.pizza` again: it opens in Vietnamese. **EN**: back to English.
- [ ] The menu button (top right): the menu opens over the page; **Menu**, **About** and
      **Reservations** each open their page; the × closes it. **Careers** is in the footer.
- [ ] Scroll the home page to its end: About Sol, the newsletter and Visit each fade in
      as they arrive, and Visit is the last thing before the footer. There, **Open in
      Google Maps** and **Directions** open Maps, and each way to reach us opens its app at
      Sol: the phone number, Zalo and WhatsApp (a chat with the hotline, 0866 161 600, under
      Sol's name), Messenger ("Sol Hanoi"), the email and Instagram (@solhanoi). Once the map's address is in (`MAPS_EMBED`): **Show
      the map** puts the map in its box, and nothing else on the page moves.
- [ ] Old links: `sol.pizza/visit-us/` opens the home page at Visit;
      `sol.pizza/private-dining/` opens Reservations at Groups and private dining;
      `sol.pizza/privacy/cookies/` opens the privacy page at "Cookies on sol.pizza", below
      the applicants' notice.
- [ ] Lines: look down a menu page and `/jobs/` on the phone. No two lines sit together: the
      cookie banner has one along its top and its three buttons share theirs, the bar at
      the foot has one above Book · Call · Directions, the last box of the menu ends on the
      footer's line, and the job cards share the line between them.
- [ ] **Book** in the phone bar: the booking page: the booking form loads, and a test
      booking goes through (cancel it after).
- [ ] **Directions**: Google Maps (the app, or the website) opens with the way to Sol.
      Check the pin is on the new building.
- [ ] `/booking/`, under Groups and private dining: the number of guests starts at 10 and
      won't take 9; the email address is needed. **What this form sends is real**: it
      lands in the team's Google Chat space, so put **TEST** as the name and **TEST —
      ignore** under Anything else. Fill the form, **Send enquiry**: the button says
      "Sending…", then the form gives way to "Thank you. Your enquiry has been sent.",
      on screen without scrolling. The message is in the space, once.
- [ ] Reload, turn on airplane mode, fill the form and **Send enquiry**: "Sorry, your
      enquiry wasn't sent", everything typed is still there, the phone number and
      hello@sol.pizza are links (and Zalo, once `ZALO` is set), and the message is in a
      box to copy. Airplane mode off, **Send enquiry** again: it goes. (One connection
      can send five in an hour: the sixth gets "Several have come from this connection",
      and that isn't a fault.)
- [ ] The footer's **Sign up by email**: Mail opens with "Please add this email address…".
- [ ] Turn the phone sideways: nothing hides behind the notch.
- [ ] Larger text: in Safari, the page menu (**aA** in the address bar) → the larger **A**
      three times (to 150%): the pages still read well, nothing overlaps.

## 2. Android, Chrome

- [ ] The same as the iPhone: the banner, VI and EN, the menu, Book, Directions, a form,
      the newsletter.
- [ ] The phone's back button after opening the menu: you go back a page (that's
      expected); the menu isn't stuck open when you return.
- [ ] Once open: the home page says "Open today, 5pm–11pm" (or "Closed today" on a
      Monday).

## 3. Inside Zalo, Facebook and Instagram

Send yourself a link to `https://sol.pizza/menu/` and to `https://sol.pizza/vi/` in each
app (a Zalo chat, a Facebook message, an Instagram message), and open it there.

- [ ] The preview in the chat shows the share card (the right language for `/vi/`).
- [ ] The page opens inside the app; the cookie banner works; **Book** and **Directions**
      work.
- [ ] The group enquiry (`/booking/`, a test as in section 1) sends from inside each
      app: **Send enquiry** ends on "Thank you. Your enquiry has been sent." It no
      longer needs an email app. (The footer's **Sign up by email** still does, and
      these apps often can't open Mail: a known gap, README.md, "Enquiries and the
      newsletter".)
- [ ] Instagram: the link in the profile's bio opens the right page.

## 4. Keyboard only (a laptop)

Put the mouse away; Tab moves forward, Shift+Tab back, Enter or Space presses.

- [ ] On a fresh visit, the first Tab shows **Skip to content**; the next ones reach the
      cookie banner's links and buttons, then the header. **Reject all** with Enter.
- [ ] Every link and button shows a clear outline when it has the focus, and nothing
      with the focus hides behind the cookie banner or the bar at the top.
- [ ] At the top of a page (1,024 px or wider), the bar has the tabs and EN · VI and no
      **Book** button, and Tab goes from the last tab straight to EN. Scroll down: the
      small logo and **Book** fade in, nothing else in the bar moves, and Tab now stops
      on **Book** before EN.
- [ ] Narrow the window below 1,024 px: the menu button opens the menu with Enter, and
      Esc closes it, the focus back on the button.
- [ ] `/booking/#groups`: fill the form and send it with the keyboard alone (a test, as
      in section 1). Tab goes from the number of guests through the optional boxes to
      **Send enquiry**; Enter sends, and the focus lands on the confirmation.
- [ ] The footer's **Cookie settings** opens the choices again, and the banner's **Cookie
      notice** link goes to "Cookies on sol.pizza" on the privacy page, the title clear of
      the bar at the top.

## 5. VoiceOver, a spot check (iPhone)

Settings → Accessibility → VoiceOver (or ask Siri "turn on VoiceOver"). Swipe right to
move, double-tap to press.

- [ ] The home page: the logo reads "Sol, home"; the headings come in order; the cookie
      banner reads as one region with its three buttons.
- [ ] `/vi/`: VoiceOver reads in its Vietnamese voice.
- [ ] `/menu/` (once priced): each dish reads its name, then its price.
- [ ] The group enquiry (a test, as in section 1): each field reads its label (and
      "optional" where it is); after **Send enquiry**, VoiceOver says "Sending…", then
      reads "Thank you. Your enquiry has been sent. We'll be in touch soon." without
      being asked. In airplane mode it reads "Sorry, your enquiry wasn't sent…" instead.
- [ ] Photos (once they're in): each reads its description, in the page's language.

## 6. The menu on paper

- [ ] `/menu/`, `/menu/wine/`, `/menu/bar/`: Print (or Save as PDF). The logo at the top;
      no bars, banners or buttons; sections not split across pages where it can be
      helped; the prices (once set) line up. The dishes sit closer together than on
      screen: on A4, four pages for Food, five for Wine, three for Bar.

## 7. The back office, on a phone (iPhone and Android)

`sol.pizza/backoffice/`, with the staff password. What goes to Google Chat is real: make
the note **TEST — ignore**, and react ❌ to it in Supply afterwards.

- [ ] Signed out, `sol.pizza/backoffice/purchase/` opens the sign-in page. A wrong
      password: "That isn't the password". The staff password: straight on to the form.
- [ ] The form asks for items only: no supplier, brand, price or estimate anywhere.
- [ ] **Requested by**: type your name. Reload the page: it's still there. Once some
      requests have been sent, typing a few letters suggests the names in them.
- [ ] **Station**: pick one. **Items**: type part of an item asked for before at that
      station, in Vietnamese without the accents ("bo"): the list finds it, and bơ and
      bò show as two items. Pick one: its usual unit fills in. Pick another station: the
      list suggests that station's items.
- [ ] **Unit** starts on "Choose…": leave it and preview, and the unit is marked.
      **Other…** opens a box to type the unit in. The item's **Note** says "Size,
      ripeness, what it's for" until something is typed.
- [ ] **Add an item** adds a row, **Remove** takes one away.
- [ ] **VI** (top left): every label in Vietnamese, the units too (cái, gói, thùng…),
      and "Chọn…" in the unit list.
- [ ] **Preview the message**: the 📝 block, with "@Kitchen approver" (or "@Bar & FOH
      approver") where Google Chat will show the approver's name, and no 🛒. Change a
      quantity: the preview goes away. Preview again, then **Send to Supply**: "Sent to
      Supply" and a ref, REQ-…. In Supply: the message, mentioning the station's
      approver by name. React ❌.
- [ ] Turn on airplane mode and send another, its note
      `TEST — ignore <users/all> https://example.com`: "Couldn't send it", and everything
      typed is still there. Airplane mode off, send again: it arrives once. In Supply its
      note reads `TEST — ignore ‹users/all› https: //example. com`: nobody but the
      approver is mentioned, and nothing in the note is a link. React ❌ to it too.
- [ ] **Recent requests**: both, with their items, "Sent to Google Chat".
- [ ] **Sign out**: the sign-in page. `sol.pizza/dough/` still asks for the kitchen password.

## Once ResDiary is live

- [ ] `/booking/` and `/vi/booking/`: the widget loads in both (in Vietnamese on `/vi/` if
      ResDiary has a Vietnamese widget, `RESDIARY_URL_VI`).
- [ ] A test booking through to its confirmation (cancel it after), on a phone and on a
      tablet: no scrollbar inside the frame at any step. Step 3 hasn't been measured, nor
      step 2 on a tablet: if a scrollbar shows, note the step and the width, for the
      frame's height in `build/design/site.css`.
- [ ] With deposits: a test booking reaches the payment step, and it works inside the
      page.
- [ ] The widget offers no party larger than nine: ten or more use the form further down
      the page ("Ten or more?", under the widget, leads there).
- [ ] Under the widget, "Trouble with the booking form?" with the phone, Zalo and email.
- [ ] The phone bar: **Call** on English pages, **Zalo** on Vietnamese ones, and both open
      the right app.
