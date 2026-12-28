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

The recipe belongs here; the artefact does not. `delivery/_tools/patch_print.py` is that
recipe: it takes the designer's print PDF and makes the two additive edits the pack needs
(blanking the «الاسم» placeholder by painting the page's own cream over it, measured from
the file rather than assumed), then renders the patched area at 300 dpi and refuses to
write any output at all if one pixel of the placeholder survives or the edit introduces an
RGB operator, an image or an embedded font. It needs `pymupdf` and `Pillow`.

    python3 delivery/_tools/patch_print.py --in SRC.pdf --out DST.pdf --blank-name

Handover is by hand, over WhatsApp, which is what both buy pages already say. No page
links a pack, and no page should start to.

## What is in the recipe

| Path | What it is |
|---|---|
| `_tools/patch_print.py` | Blank-name patch for the certificate. Runs before the builder. |
| `certificate-pack/_template/_src/build.py` | The certificate builder. |
| `letterhead-pack/_template/_src/build.py` | The letterhead builder. |
| `_assets/logo/` | The four logo files — svg and png, normal and reversed — that the builder copies into each pack's `03-editable/logo`. No script produces them, which is why they are here rather than generated. |
| `_assets/fonts/` | Cairo and Inter as real TrueType plus their two OFL licences; the builder copies all seven files into each pack's `03-assets/fonts`. |
| `*-pack/*/04-docs/` | The handover note and checklist each product ships. |

The three documents each product ships (`README-ar.txt`, `handover-note-ar.txt`,
`CHECKLIST.txt`) are not duplicated here: their masters sit in each pack's `_src/` and the
builder copies them into `04-docs/`. The built packs, their previews and the zips are not
here either, on purpose.

The builder copies the designer's PDFs untouched, then checks page size, TrimBox, colour
operators, raster images and embedded fonts, and writes the result to
`_preview/check-report.txt`. It also fills the two asset folders it creates — four logo
files into `03-editable/logo`, seven font files into `03-assets/fonts` — and a missing
asset stops the build with the path it wanted rather than shipping an empty folder in a
paid pack. The check report carries a PASS line for each. The patch script refuses to
write output if one pixel of the placeholder survives.

The builder takes `--assets` and defaults it to three directories up from its own location,
which is `delivery/_assets` when the script sits in `_template/_src`. Copied into a pack
directory that default points elsewhere, so pass `--assets` explicitly from a rebuilt pack;
the dry run will confirm the exact form.

### Rebuild a pack

As the delivery agent wrote it, before the pack directory exists:

    cd letterhead-pack/mazag-letterhead
    python3 _src/build.py letterhead --out . \
        --src-pdf _src/src-letterhead.pdf _src/src-envelope.pdf

    cd certificate-pack/mazag-certificate
    python3 ../../_tools/patch_print.py \
        --in /path/to/print-certificate.pdf \
        --out _src/src-certificate.pdf --blank-name
    python3 _src/build.py certificate --out . --src-pdf _src/src-certificate.pdf

Zip with the folder at the top of the archive, then hash:

    zip -r -9 mazag-certificate.zip mazag-certificate
    sha256sum mazag-certificate.zip

**Dry run, 28 Dec 08:16 — what the recipe actually does.** Run on a clean tree from this repo, with a
copy of `brand/` at `/workspace/seera-brand` and `/downloads/seera-brand` as the output directory.
Four things came out of it, and three are fixes:

1. **The documented path is the wrong one.** `brand/print_samples.py` writes an image-only PDF - one
   rendered PNG per page, no CMYK operators - and `patch_print.py` refuses it, correctly, because it
   measures the page's cream from those operators. The vector path is `brand/print_vector.py`
   (HTML to Chrome print-to-pdf, Ghostscript to CMYK, trimbox and crop marks). That is the one the
   pack comes from.
2. **An empty output directory is not enough.** Both generators load the lockup from
   `/downloads/seera-brand/svg/01-mazag-h.svg`. With the directory empty the build still succeeds and
   silently produces a letterhead with no logo: 97,893 bytes instead of 127,139. Copy `brand/svg/`
   into the output directory first.
3. **It is not bit-reproducible yet, and the cause is one word.** Two consecutive runs gave different
   sha256 with a byte-identical page content stream (109,305 bytes) and pinned dates; only the second
   half of the trailer `/ID` differs. `print_vector.py` saves with `doc.save(out, garbage=4,
   deflate=True)`; adding `no_new_id=True` - the flag `patch_print.py` already carries - makes the
   container stable and the recorded hashes usable as a target.
4. **The rebuilt certificate names nobody.** The patch works exactly (60,630 patch pixels, 0 not
   cream, 0 RGB operators, 0 images, 0 fonts), so the name line is genuinely blank in CMYK - but
   there is no company name anywhere on the sheet, which is the first of the four faults
   `ops/print-pack-defects.md` records. Either a newer generator holds that fix or it was applied in
   the pack by hand. **This is the one that still needs the designer.**

The three print PDFs the recipe is supposed to reproduce, recorded from the packs a buyer
received on 28 Dec, so a rebuild can be checked rather than admired:

    letterhead-a4-print-cmyk.pdf             5f5a75e228b8fff634bb914137c57f19b24b7dba3b2f8f5d6dcde94174d227a5
    envelope-dl-print-cmyk.pdf               c0bbd0b0e207dad2ec9d80c69d0364c5f0b4976967c529c27a09d8e7eec640fb
    certificate-a4-landscape-print-cmyk.pdf  026b05920ffea70d530db3645c5664037d18a134a06c1559698bea16b2690573
