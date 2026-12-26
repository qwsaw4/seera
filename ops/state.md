# State of play, 26 Dec 2026 ~21:00 EET

## Channels
- Cold promotional email to Egypt: STOPPED by legal instruction (Egypt PDPL requires prior consent for direct marketing). Nothing sent since 20:46. The 41 recipients already contacted stay untouched - no follow-ups.
- Facebook: STOPPED by browser policy. Do not drive facebook.com through the cloud browser; the penalty lands on his real account. The page/account step is his to do on his own phone, or Facebook is skipped.
- Marketplaces: the channel. Fiverr first, then Freelancer.com, Upwork, PeoplePerHour, Truelancer and any Arabic platform that does not depend on the banned Hsoub account. First offer: 499 EGP / 24-hour portfolio. Second: the business software.

## Fiverr state (resume here)
- Session: cloud browser lease L-b7dd3q54g2sswz3uud7pd3d6ccq5vnrq, tab 4, signed in as @abdullah_seera, on /seller_onboarding/overview.
- Profile picture: SOLVED. The file input is hidden and has no accessibility ref, so it cannot be uploaded through the upload tool. Working technique: inside the page, fetch the image from a public URL, build a File, put it in a DataTransfer, assign to input[name="profile[image]"].files, dispatch input and change events. Fiverr's CDN then serves the photo at 250x250. Avatar source: https://qwsaw4.github.io/seera/gig-img/avatar-seera.png
- Country shows United States, should be Egypt. /users/.../manage_profile and /settings/profile do not give an editable country field; the pencil on the onboarding review page is the likely route, or the account settings behind it. Not yet fixed.
- Clicking Continue on the review step does not advance the page. Almost always one required field. Next: re-read the review step, list every field with its state, fill what is missing.
- Gig copy and images are ready in business/fiverr-gig.md and gig-img/ (site.png, site-mobile.png, gym.png, gym-mobile.png, avatar-seera.png).

## Site
- Homepage now leads with the gym software, the live demo and the differentiation table; the portfolio tiers moved to /portfolio/. All CTAs point at abdelrahman086r@gmail.com. Pushed as 998f522 on main after rebasing onto the build team's rebuild.
- Outreach copy that leads with the difference (not price) is in ops/templates/ar.txt and ops/templates/en.txt, for buyer-initiated replies only.

## Records
- ops/prospects.md - pipeline, do-not-email list, MX gate rules.
- ops/orders.md - every send with message id, every bounce with its cause.
- ops/metrics.md - counts per batch. Last real counts: 49 attempts, 41 reached, 8 bounced, 0 replies, 0 intent, 0 paid orders, 0 revenue.
- ops/check-mx.py - run before any batch; PASS requires MX records.
