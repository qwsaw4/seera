# سيرة (Seera) — personal portfolio websites, delivered in 24 hours

A real, operating micro-business: one clear service, one price list, one delivery pipeline.
Built and run in 72 hours as a first-sale exercise. Every number in this repo is real; nothing here is simulated.

- **Live site:** https://seera-deploy.vercel.app/
- **Sample work:** https://seera-deploy.vercel.app/demos/demo-dev/ · [/demo-designer/](https://seera-deploy.vercel.app/demos/demo-designer/) · [/demo-grad/](https://seera-deploy.vercel.app/demos/demo-grad/)

## What it sells

A one-page personal website for a student, fresh graduate or freelancer in Egypt: about, selected work,
skills, experience and contact, in Arabic or English, mobile-first, delivered with a live link and the source files.

| Plan | What | Price | Turnaround |
|---|---|---|---|
| السريعة | CV (AR or EN, PDF) + LinkedIn headline/about polish | 199 EGP | 12 h |
| الموقع الشخصي | One-page personal site, live link, source files, 2 free edits | 499 EGP | 24 h |
| باقة التقديم | Site + CV (AR+EN) + full LinkedIn polish + cover-letter template | 899 EGP | 48 h |

Payment: InstaPay or Vodafone Cash, **after** the buyer approves the preview. No deposit, no subscription, no interest.

## Why this business

- The audience is reachable without paid ads: the owner's own network (LinkedIn, DEPI cohort, university) is the first channel.
- The product is deliverable by one person plus this generator, so the 24-hour promise is real, not marketing.
- The market already pays for this: a direct competitor sells the same thing in 48 hours for EGP 3,800, and Egyptian
  market guides put a portfolio site at EGP 5,000–15,000. See [business/market.md](business/market.md).
- Zero capital: static sites, free hosting, no inventory, no supplier, no debt.

## Repo layout

```
index.html          landing page (hand-authored, Arabic, RTL)
img/                demo previews used on the landing page
demos/<slug>/       generated sample sites, served live
clients/<slug>.json one JSON file per site (the whole "design" is data)
build.py            static site generator: JSON -> self-contained index.html
business/           offer, market evidence, outreach copy, delivery runbook
ops/                dated log, orders, revenue, metrics
```

## Build and deploy

```bash
python3 build.py clients/demo-dev.json demos/demo-dev     # build one site
for f in clients/*.json; do python3 build.py "$f" "demos/$(basename "$f" .json)"; done
```

Hosting is GitHub Pages from the `main` branch root of this repo. To publish: commit, push, and the site is live
within a minute. No build step runs on the server — generated HTML is committed.

## How a sale happens

1. Message arrives on LinkedIn (or WhatsApp once approved) → logged in `ops/orders.md`.
2. Five intake questions → `clients/<slug>.json`.
3. Build → screenshot desktop + mobile → preview sent to the buyer.
4. Buyer approves → payment to the owner's InstaPay/wallet → verified before anything is called a sale.
5. Site published under `demos/<slug>/`, source files sent, 2 free edits within 7 days.

Full detail: [business/runbook.md](business/runbook.md).

## Status — 26 Dec 2026, 19:30 EET

| Metric | Count |
|---|---|
| Sites built (samples) | 3 |
| People contacted | 0 |
| Replies | 0 |
| Buying-intent conversations | 0 |
| Paid orders | 0 |
| Revenue collected | 0 EGP |

Updated in [ops/metrics.md](ops/metrics.md). A sale is recorded only after the money is confirmed received.

## Catalogue (26 Dec)

| Offer | Price | Turnaround | Demo |
|---|---|---|---|
| Personal site (one page) | 499 EGP | 24 h | /demos/demo-dev/ |
| Application pack (site + CV + LinkedIn) | 899 EGP | 48 h | /demos/ |
| CV + LinkedIn polish | 199 EGP | 12 h | — |
| Gym management app | 2,500 EGP | 72 h | /gym/ |
| Clinic management app | 2,500 EGP | 72 h | in build |
| Stock & invoices app | 2,000 EGP | 72 h | in build |
| Business website | 1,500 EGP | 48 h | /demos/ |

## Channels tried (26 Dec)

| Channel | State | What it needs |
|---|---|---|
| Own landing page (GitHub Pages) | **live** | nothing |
| Khamsat | blocked | his Hsoub account is restricted from selling |
| Mostaql | blocked | same Hsoub account |
| LinkedIn | blocked | account banned; sign-in needs phone QR |
| Fiverr | in progress | email signup started, account creation not finished |
| Freelancer.com | blocked | rejects the disposable business domain |
| Mailfence / Proton / Tuta | blocked | need a real mailbox; signup refuses the disposable domain or the automated fill |
| Brevo (sending API) | blocked | requires a postal business address |
| Cold email | blocked | no mailbox that can send from a real domain |

## Rules this business runs on

- No fabricated customers, reviews, numbers or results. Samples are labelled as samples on the page itself.
- Nothing haram: no interest, no gambling, no prohibited goods, no deception, no stolen content.
- A buyer's site is never published publicly before they have paid for it; previews go as images.
- No spending and no use of the owner's accounts without his explicit approval.

## Gotchas in the app code

- Month windows compare dates two ways: revenue filters by date string (a ticket on the window's last day counts) and expenses parse to a `Date` (an expense on that same day falls outside). Invisible today because no seeded expense lands on a boundary; fix both sides in one change, never one alone. Noted in `assets/ui.js` above `revOf`.
- A chart colour set from code has to arrive as an inline style, not an SVG `fill` attribute: `engine.css` sets `.chart .bar{fill:var(--accent)}`, and a stylesheet rule beats a presentation attribute, so every two-series chart silently paints one colour until the colour moves into `style="fill:…"`.

## Known limits

- No custom domain yet (free hosting only).
- One page per site; no CMS, no blog, no booking systems.
- Contact is LinkedIn DM; a WhatsApp link goes on the page once the owner approves publishing his number.
