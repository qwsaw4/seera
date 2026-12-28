# Seera delivery kit — عدة التسليم

Everything needed to take a paid order from "money received" to "the shop is using it", in three days,
without improvising. Arabic first (the buyer is an Egyptian small business), English mirror in `en/`.

| File | What it is | Who reads it |
|---|---|---|
| `01-what-you-get.md` | The offer in the buyer's words: what lands in his hands | Buyer |
| `02-customisation-checklist.md` | The exact information we must collect before building his copy | Us, sent to the buyer as questions |
| `03-setup-guide.md` | Getting it running on his computer, phone, and a backup routine | Buyer |
| `04-training-sheet.md` | One page: the five daily actions and the weekly backup | Buyer + staff |
| `05-handover-messages.md` | The three messages we send: intake, preview, delivery | Us |
| `../tools/bundle.py` | Turns a demo into one self-contained file for delivery | Us |

Delivery promise: **72 hours from confirmed payment**, and the clock only starts once the checklist answers are in.

## The print packs are built, never committed

The letterhead and certificate packs a buyer pays 550 and 450 for are generated from
`brand/` in this repository — the generators, the fonts and the vector logos all live
there — and they are **not** stored in it. Neither is any other paid artefact.

Two reasons, and both are the same reason seen from different sides:

- **This repository is public.** Not publishing a file from `tools/deploy.sh` or
  `tools/pages-build.js` is not the same as not serving it: GitHub serves everything that
  is committed, at a URL anyone can find, and the profile's website field points at this
  repository's Pages site. A zip in `delivery/packs/` would be downloadable by anyone who
  looks, on the same site that promises «الملفات النضيفة بعد الدفع».
- **The packs are reproducible.** Once `brand/` is here, the pack is a build, not an
  archive. A pack that only exists in one agent's workspace dies with that workspace; a
  pack that is generated from `brand/` survives as long as the repository does.

The recipe belongs here; the artefact does not. The patch script that turns the generated
sheets into the delivered pack is `delivery/_tools/patch_print.py` — it lives with the
delivery agent today and is not in this repository yet. When it lands, it lands there and
nothing else changes.

Handover is by hand, over WhatsApp, which is what both buy pages already say. No page
links a pack, and no page should start to.
