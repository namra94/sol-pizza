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
- [ ] The cookie choice and going back (the checks try this in Chromium only). In a
      private tab, so that the banner asks: open `sol.pizza/jobs/`, leave the banner
      alone, and tap **Read the role** on any card (not **Apply**: its window covers the
      banner). There, **Reject all**; then go back: the careers list comes back without
      the banner. Now **Cookie settings** in the footer, tick Advertising, **Save
      choices**, and tap **Read the role** again; there **Cookie settings**, untick
      Advertising, **Save choices**; then go back and open **Cookie settings** on the
      list: Advertising is not ticked. (The list stands where it was left: that is no
      sign either way.)
- [ ] Scroll the home page: nothing jumps as it loads; the bar at the foot stays.
- [ ] **VI** (top left): the page in Vietnamese at `sol.pizza/vi/`. In the same tab, type
      `sol.pizza` again: it opens in Vietnamese. **EN**: back to English.
- [ ] The menu button (top right): the menu opens over the page; **Menu**, **About** and
      **Reservations** each open their page; the × closes it. **Careers** is in the footer.
- [ ] Scroll the home page to its end: About Sol and the newsletter each fade in as they
      arrive, and the newsletter is the last thing before the footer.
- [ ] Reservations, under Contact us (after Delivery): each row opens its app at Sol: the
      phone number, Zalo and WhatsApp (a chat with the hotline, 0866 161 600, under Sol's
      name), Messenger ("Sol Hanoi"), the email and Instagram (@solhanoi). Nowhere else on
      the page above the footer shows the phone number or the email address, or opens a
      phone, chat or mail app.
- [ ] Reservations, at its foot, under Visit: **Open in Google Maps** and **Directions** open
      Maps. Once the map's address is in (`MAPS_EMBED`): **Show the map** puts the map in
      its box, and nothing else on the page moves.
- [ ] Old links: `sol.pizza/visit-us/` opens Reservations at Visit;
      `sol.pizza/private-dining/` opens Reservations at Groups and private dining;
      `sol.pizza/privacy/cookies/` opens the privacy page at "Cookies on sol.pizza", below
      the applicants' notice.
- [ ] Lines: look down a menu page and `/jobs/` on the phone. No two lines sit together: the
      cookie banner has one along its top and its three buttons share theirs, the bar at
      the foot has one above Book · Call · Directions, the last box of the menu ends on the
      footer's line, and the job cards share the line between them.
- [ ] **Book** in the phone bar: the booking page, and the booking form loads (a booking
      made and cancelled: section 8).
- [ ] **Directions**: Google Maps (the app, or the website) opens with the way to Sol.
      Check the pin is on the new building.
- [ ] `/booking/`, under the widget: "Contact us", in "Trouble with the booking form?" and
      in "Eight or more?", scrolls down to Contact us, its heading in full view; so does the
      one under Groups and private dining. There is no form on the page but the booking
      form, and the newsletter's in the footer.
- [ ] The footer's **News from Sol**, with an address of your own: the keyboard is the one
      for email addresses, with no capital first letter; **Sign up** says "Sending…", then
      "Thank you. You're on the list." Type `nguyễn@example.com` on another page: "That
      doesn't look like an email address", under the box, and what you typed stays. Then
      take your address off again on `sol.pizza/newsletter-list/` (README-DEPLOY.md, "What
      people send us").
- [ ] Applying, on `/vi/jobs/`: **Ứng tuyển** on an open role's card opens that role's page
      with the form over the whole screen. The phone box brings up the number pad, the
      email box the keyboard for addresses. Send it empty: each box that is needed says so
      under it, in words. Close it with ✕ and open it again: what you typed is still
      there. Safari's Back closes it too, and stays on the page (opened by the page's own
      button, as it now is: reached straight from a card or an ad, Back goes to where you
      came from). **CV**: choose a photo from the library, then a PDF from Files: each
      shows its name in the box. Send it
      with **TEST** as the name: "Cảm ơn bạn. Chúng tôi đã nhận được hồ sơ." Then look at
      it and delete it on `sol.pizza/applications/` (README-DEPLOY.md, "What people send
      us").
- [ ] Turn the phone sideways: nothing hides behind the notch.
- [ ] Larger text: in Safari, the page menu (**aA** in the address bar) → the larger **A**
      three times (to 150%): the pages still read well, nothing overlaps.

## 2. Android, Chrome

- [ ] The same as the iPhone: the banner, VI and EN, the menu, Book, Directions, Contact us
      on Reservations, the newsletter, applying (with a photo and with a PDF).
- [ ] With the application form open, the phone's back button closes the form and stays
      on the role's page; what was typed is still there when it opens again.
- [ ] In the CV box, choose a file that isn't a PDF or a photo (a Word file, from Files):
      the line under the box says what a CV needs to be, and the box is empty again. With
      the jobs box filled in, the form still goes.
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
- [ ] On `/booking/`, the links to Zalo, WhatsApp and Messenger in Contact us open those
      apps from inside each one.
- [ ] The footer's **News from Sol** inside each app: type an address of your own and
      press **Sign up**: "Thank you. You're on the list." (It used to need an email app,
      which these apps often can't open.) Take the address off again afterwards, as in
      section 1.
- [ ] Applying inside each app: open `https://sol.pizza/vi/jobs/` there, press **Ứng tuyển**
      on an open role, and send the form with **TEST** as the name, once with a few lines
      about past jobs and once with a CV. Does the box for the CV open the phone's photos
      and files in each app? If it doesn't in one of them, note which: the form still goes
      without a CV, and the line under the Apply buttons gives the address to email one
      to. Delete the tests on `sol.pizza/applications/` afterwards.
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
- [ ] The footer's **Cookie settings** opens the choices again, and the banner's **Cookie
      notice** link goes to "Cookies on sol.pizza" on the privacy page, the title clear of
      the bar at the top.
- [ ] An open role's page: Enter on **Apply** opens the form in a box over the page. Tab
      goes through its boxes and stays inside it; the page behind can't be reached. Send
      it empty with Enter: the focus lands on the first box that is needed, and each says
      what is missing. Esc closes it, the page as it was; Enter on **Apply** again: what
      was typed is still there.

## 5. VoiceOver, a spot check (iPhone)

Settings → Accessibility → VoiceOver (or ask Siri "turn on VoiceOver"). Swipe right to
move, double-tap to press.

- [ ] The home page: the logo reads "Sol, home"; the headings come in order; the cookie
      banner reads as one region with its three buttons.
- [ ] `/vi/`: VoiceOver reads in its Vietnamese voice.
- [ ] `/menu/` (once priced): each dish reads its name, then its price.
- [ ] An open role's page: double-tap **Apply**: VoiceOver reads the form's title, "Apply:"
      and the role. Each box reads its label (the role's question for the answer), and
      "When can you start?" reads its hint too. Send it empty: it reads what is missing
      for the first box. Sent: it reads the thank-you.
- [ ] Photos (once they're in): each reads its description, in the page's language.

## 6. The menu on paper

- [ ] `/menu/`, `/menu/wine/`, `/menu/bar/`: Print (or Save as PDF). The logo at the top;
      no bars, banners or buttons; sections not split across pages where it can be
      helped; the prices (once set) line up. The dishes sit closer together than on
      screen: on A4, five pages for Food, five for Wine, four for Bar.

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

## 8. The booking form, start to end (ResDiary)

**This makes a real booking, then cancels it**, so it's for a person, never for a check or
a script. Once on a phone, at `/booking/`, and once on a computer, at `/vi/booking/`.
Reaching "Contact Details" holds a real table for five minutes: go straight through.

- [ ] The form loads on both pages (in Vietnamese on `/vi/` if ResDiary has a Vietnamese
      widget, `RESDIARY_URL_VI`; until then in English on both).
- [ ] The party list stops at 7 (LAUNCH-CHECKLIST.md, section 9; on 16 December 2026 it
      still went up to 15). Pick 2, a day at least three weeks away and a time, then
      **Next**.
- [ ] Fill in your details, with a mistake in the email address: a comma for the dot
      (`name@gmail,com`). "A Valid Email is Required" shows under the box, in small red
      letters. Press **Next**: the form stays where it is, and the button turns grey as if
      it were off (it isn't). The message and **Next** are both in view, with no scrolling
      inside the form.
- [ ] Put the dot back, with a space after the address: still refused. Take the space out:
      the message goes, and **Next** moves on to "Confirm Your Details Below".
- [ ] Check the day, the time, the party and your details, accept the terms, and press the
      last button. Note the time: the booking is made.
- [ ] The confirmation email: how many minutes it took, whether it landed in spam, and that
      the name, day, time, party, address and phone number in it are right.
- [ ] Cancel the booking, from the email if it has a link for it, else in ResDiary. It's
      gone from the diary, and the email about it comes.
- [ ] No step hides a button or a message below the edge of the form, on the phone, on the
      computer and on a tablet if there's one at hand. If one does, note the step and the
      width, for the frame's height in `build/design/site.css`.
- [ ] With deposits: the booking reaches the payment step, and it works inside the page.
- [ ] Under the form: "Trouble with the booking form? Contact us.", then "Eight or more?
      Contact us.", each leading to Contact us, lower on the page.
- [ ] The phone bar, on any other page: **Call** on English pages, **Zalo** on Vietnamese
      ones, and both open the right app.
