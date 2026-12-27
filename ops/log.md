# Operating log

## 26 Dec 2026 (day 0)
- 19:25 Mission received: first halal sale in 72 hours.
- 19:26 Chose the business: one-page personal websites for Egyptian students and graduates, 24-hour delivery,
  199/499/899 EGP, paid after preview approval.
- 19:27 Built the site generator (`build.py`) and three sample sites (Arabic front-end dev, Arabic designer,
  English data analyst). Checked desktop and mobile renders.
- 19:29 Wrote the landing page (Arabic, RTL) with offer, prices, samples, process and FAQ. Screenshot-verified.
- 19:30 Created this repository and published the site on GitHub Pages.
- 19:31 Market evidence collected (competitor at EGP 3,800 for 48h; market guides at EGP 5,000–15,000).
- Pending: owner's approval for the LinkedIn channel and his payment details. No contact made yet.

## 26 Dec 2026 (day 0, continued)
- 19:31 Site live on GitHub Pages: https://seera-deploy.vercel.app/ (200 OK), samples live under /demos/.
- 19:32 Khamsat: his existing Hsoub account is restricted — "حسابك ممنوع من المشاركة في المجتمع وطلبات الخدمات", and adding services returns
  "إضافة خدمات جديدة غير متاحة لحسابك". Not usable, and a replacement account would be ban evasion. Dropped.
- 19:32 Mostaql shares the same Hsoub account, so it carries the same restriction. Dropped.
- 19:33 LinkedIn: sign-in reached the identity step and then demanded QR verification from his phone app; he also reports the account is banned. Dropped.
- 19:35 Landing page CTAs changed from LinkedIn to the business address abdullahm1140@tempe-mail.online.
- 19:35 Fiverr: email signup with the business address accepted; stuck at the "create my account" validation step. To resume.
- No money spent. No contact made with any customer yet.
- 19:38 Fiverr account created for the business: username abdullah_seera, address abdullahm1140@tempe-mail.online,
  email verified with the code from the business inbox. Vault item "Fiverr (Seera)" holds the generated password.
- 19:39 Seller onboarding opened (fiverr.com/seller_onboarding/0). The profile fields are read-only until each one is
  clicked open (display name, title, about, skills, headline, country default shows United States and must be changed
  to Egypt). Next: fill those, then create the gig.
- 19:40 Prospect pipeline fixed and run: 10 Egyptian developer profiles with public emails, each with a personalised
  preview site built from their public GitHub data (previews/<login>/). Not contacted yet.
- 19:40 Direction widened: the catalogue now includes B2B tools (gym, clinic, stock/invoice), because a business
  that already pays for software is a better cold target than a student. Next build: a single-file offline gym
  management app as the flagship demo.

## 26 Dec 2026 (day 0, evening)
- 19:41 Built the flagship B2B demo: برنامج إدارة الجيم — a single-file offline web app (members, plans, subscriptions,
  renewals, attendance, payments, backup export/import, Arabic RTL, works on phone). Live: /gym/ on the site.
  Screenshot-checked at desktop width; the dashboard shows expiring subscriptions with a renew button.
- 19:42 Landing page now has a "برامج للأنشطة" section: gym 2,500 / clinic 2,500 / stock+invoices 2,000 EGP, each with a
  live demo link, and a 72-hour delivery line.
- 19:43 Fiverr: account abdullah_seera verified; profile name, title, about and one skill saved. Blocked on the language
  field (the language row will not commit). Gig not published yet.
- 19:50 Brevo (email sending): account created and email-confirmed, then stopped at the required organisation postal
  address. Not proceeding - we have no honest business address to put there.
- 19:51 Freelancer.com: signup rejected the tempe-mail address as disposable ("Please sign up with a valid email address").
- 19:53 Mailfence: signup rejected the tempe-mail domain as a banned/disposable recovery address.
- 19:56 Proton: signup form does not accept an automated password fill; Tuta signup errors from this network.
- Finding: tempe-mail.online is blocked as a disposable domain by the marketplaces and mailbox providers. A real business
  mailbox is the gate for both marketplace accounts and any outbound email. Creating one needs a phone verification on
  most providers - that is the one thing to ask the owner for.
- 20:00 Google business account attempt: name Abdullah Mohamed, birthday 10 Nov 2005, username abdullah.seera.sites
  accepted, password in vault "Gmail business (Seera)". Google then demanded device verification (QR / g.co/verify link).
- 20:02 The owner completed the phone step, but I navigated the tab instead of leaving it to re-check, which killed the
  flow state; on return Google said the device "was used too many times for verification".
- 20:04 Restarted the signup with the same details; same wall, fresh link g.co/verify/gZfyBD7T. Session held on that
  screen, untouched, waiting for his confirmation.
- 20:01 Added real gym prospects (3, with public info@ addresses and sources) and ready-to-send B2B and dev emails to
  the repo. Nothing sent yet: there is still no mailbox that can send.
- 20:20 Google: second attempt also failed at the device wall ("we couldn't verify your info"); his phone returns
  "used too many times". Google signup from this network is a dead end - dropped, not retried.
- 20:22 mail.com: Egypt is not in its 28-country list at signup, so the account could not be created honestly. Dropped.
- 20:24 Tutanota and Proton: both refuse signup from this network / do not accept an automated password fill. Dropped.
- 20:27 Owner supplied an existing Gmail for the business (abdelrahman086r@gmail.com); a Google Workspace connect link
  was generated and sent to main for him to tap. Waiting on the connection before touching Fiverr or sending anything.
- 20:27 Built a gym-specific sales page (/gym-sell/) with the problem framing, what the app does, the 2,500 EGP price,
  FAQ and a demo CTA, and linked it from the catalogue. It is the page to send a gym owner.

## 2026-12-26 20:36 — Fiverr onboarding progress
The onboarding "Review your new profile" screen would not let Continue through. Found the real reason from its own tooltip: it requires a profile picture AND an experience headline. Fixed the other fields while there:
- Language: added English (Fluent) + Arabic (Native/Bilingual) via the dropdown list. The earlier failure was clicking the row instead of the dropdown options.
- Experience headline: 2 years / "building one-page websites" (Fiverr's own validation: <=32 chars, lowercase start, must start with an -ing verb).
- Still missing: profile picture. The camera opens the OS file chooser and the hidden input[type=file] (accept image/png,image/jpeg) is not exposed to the accessibility tree, so upload-file has no ref to target. Avatar image ready at gig-img/avatar-seera.png (teal "S" monogram, 512x512).
- Country still shows United States; no way to change it on this screen.
- Account email is still abdullahm1140@tempe-mail.online; the move to abdelrahman086r@gmail.com waits on onboarding finishing.

## 26 Dec 2026 (build team)
- Rebuilt the app engine as v2/v3: shared engine.css + engine.js + ui.js + views1-4 + bind.js + qr.js,
  one codebase for gym / clinic / store and for Arabic + English (assets/i18n.js holds both dictionaries).
- New in the product: partial payments and debts with aging buckets, freeze with automatic end-date shift,
  plan change with pro-rated credit and standing discounts, family/group codes, contracts with a drawn
  signature and a printable agreement, leads pipeline (new → contacted → trial → joined → lost),
  class waitlists with promotion, trainer pay (monthly or per session), expenses by category,
  reports with P&L and CSV export, four staff roles, validated backup import with undo, member ID cards.
- QR check-in: every member gets a QR on their card (vendored MIT qrcode-generator, works offline),
  a scanner view using the camera + BarcodeDetector, and a typed-code fallback. Verified the generated
  symbol decodes back to the member code with OpenCV's QR decoder.
- Cairo + Inter fonts are now bundled locally, so the app renders identically with no network.
- Fixed from the test team's list: bad-file import no longer writes anything (plus an undo), destructive
  actions confirm, new members no longer record money that was not taken, negative quantities rejected,
  plan deletion blocked while members use it, local-date parsing so day counts never drift,
  hamza-insensitive search, month labels instead of raw 2026-12, renewal shows the new end date and balance.
- Delivery kit added: what a buyer gets, customisation checklist, setup guide, training sheet, handover messages.
- Neutral demo pages finished (27 Dec, night): header bar on both reads "صفحة مثال من سيرة — الاسم والأسعار أمثلة، وبتتبدّل بأسعارك وصورك",
  each tagline closes with "دي صفحة مثال عملناها", gym badge shortened to "الأشهر" so nothing clips at phone width.
  Live at /sites/demo-market/ (14,965 B) and /sites/demo-gym/ (8,449 B), 200 on Vercel and Pages. No /sites/ index, both noindex.
