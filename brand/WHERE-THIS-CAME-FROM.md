# SEERA brand pack - source

The generators, the fonts they need, the exported vector logos and the README that carries the
rules. The rendered pack sits beside them. Nothing here is a picture of the work; every sheet,
card, horizontal, gb page, post, print sample and site image is produced from these files.

## Absolute paths

The scripts were written on one machine and assume two paths:

    /workspace/seera-brand    the source tree (the contents of this directory)
    /downloads/seera-brand    where rendered output is written

Put this directory's contents at the first path, create the second, and every script runs
unchanged. The paths are declared at the top of `gen_common.py` (`OUT`) and repeated as literal
strings in a handful of the page scripts.

## The three print deliverables

- `print-letterhead.pdf` - `print_samples.py` :: `letterhead()`
- `print-envelope.pdf` - `print_samples.py` :: `envelope()`
- `print-certificate.pdf` - `print_samples.py` :: `certificate()`

All three are exported only by `print_vector.py`, which holds no design of its own. `python3
print_vector.py` builds the HTML from those three functions, converts it to vector CMYK, outlines
every glyph, sets the TrimBox and draws the crop marks, and writes each piece under both names.

## The print chain, in order

1. `print_samples.py` lays out the pieces in design pixels at 150 dpi: letterhead 216x303 mm,
   envelope 226x116 mm, certificate 303x216 mm, each including 3 mm bleed.
2. `print_vector.py` prints that HTML with `chrome --print-to-pdf` at 1:1, places the page on an
   exact trim+bleed page as a vector form XObject, runs Ghostscript to CMYK with
   `-dNoOutputFonts -dNOTRANSPARENCY` at compatibility 1.4, calls `kfix.fix()` on the result, sets
   the TrimBox 3 mm in and draws crop marks as vector lines.
3. The container is made reproducible: metadata is pinned, the trailer `/ID` is derived from the
   document's own content stream, and the save uses `no_new_id=True`. Two consecutive exports now
   produce identical bytes - letterhead `65e095f73d14c1d98383b1d3900b4b64`, envelope
   `1645767f7a146d720f5329d4e71176f1`, certificate `b98d5d36a71881138e9e6fc045807cd7`.
4. `print-*.pdf` and `print-*-cmyk.pdf` are written by that same run and are byte-identical. They
   are two names for one file, never two files: the pack has been delivered from `print-*.pdf`
   while a better build sat under `-cmyk`, which is how a 300 dpi picture of the certificate once
   came to be the file on offer.

### The K-only rule

The rule lives in `kfix.py` and `print_vector.py` imports it; there is no second copy anywhere.
A fill or stroke moves to the K plate when `K >= 0.6` and `max(C,M,Y) - min(C,M,Y) <= 0.06`, and a
DeviceGray fill or stroke moves onto the K plate too, which is what the envelope's white window
panel needed. The tolerance sits above two measured spreads and below neither: the body ink arrives
from Ghostscript as `0.678/0.659/0.686/0.784`, spread 0.027, and the headline as
`0.722/0.675/0.671/0.882`, spread 0.051. A pairwise test at 0.02 - which is what this file used to
do - converts neither, and leaves 281% and 295% total coverage in the two smallest and the largest
pieces of type in the delivery. On this artwork the rule converts 82 operators on the letterhead,
87 on the envelope and 91 on the certificate, and the highest total area coverage left in any of
the three files is 197%, the terracotta.

**A claim in an old commit message that the code no longer supports.** Commit 2814c29 in this tree
is titled "neutral builds on K alone". The rule as it then stood - a pairwise test at 0.02 - cannot
convert this artwork's ink, which is 0.027 apart on one pair and 0.051 on the other. So either the
ink value was different when that build ran, or the claim was never true. It is recorded here
unresolved on purpose: it is worth knowing that a shipped commit says something the code does not
do, and there is no evidence either way to settle which happened.

## The fonts

`fonts.css` sits at the root of this tree and every generator loads it as `../fonts.css` from the
html directory. It carries the `@font-face` rules and points at `fonts/`. Both must travel with the
tree: without them every family falls back silently, the artwork still renders, and the only visible
symptom is a measurement that is about the machine rather than the design. `check_ratio.py` refuses
to run in that state - it renders the same word in a real family and in an impossible one and exits
2 if the two widths match.

The first version of that guard was itself wrong, and the way it was wrong is the lesson: the probe
was 230px on a 1400px board, the word ran off the left edge, both families measured the same clipped
398px, and the guard declared a machine that has the fonts to be fontless. A clipped render reads
exactly like a fallback. The note worth keeping is not "the probe is 120px now" - it is that a
measurement which can be clipped will lie to you in the direction of the bug you are hunting.

## Build inputs

Recorded because which route the ink takes depends on them:

    Google Chrome 159.0.8154.58
      --headless=new --disable-gpu --no-sandbox --no-pdf-header-footer --print-to-pdf
    Ghostscript 9.55.0
      -sDEVICE=pdfwrite -dCompatibilityLevel=1.4 -dNOTRANSPARENCY
      -sColorConversionStrategy=CMYK -dProcessColorModel=/DeviceCMYK -dNoOutputFonts
      -dAutoRotatePages=/None -dDownsampleColorImages=false
    PyMuPDF 1.28.2 on Python 3.10.12

On this machine the ink arrives from Ghostscript as `0.678/0.659/0.686/0.784` and `kfix` converts
82 operators on the letterhead, 87 on the envelope and 91 on the certificate. The delivery machine
reports the same Chrome 159.0.8154.58 and the same Ghostscript 9.55.0, and there the same ink
arrives already on `0/0/0/1` with nothing for `kfix` to convert. So the version numbers alone do not
explain the difference and it should not be assumed away; both routes end at the same 197% ceiling,
and the rule has to stay in the pipeline because one of the two machines needs it.

## What regenerates what

    gen_common.py    shared: palette, Arabic/Latin text helpers, page head, output paths
    gen_logos.py     the four logo sheets and the lockups; owns MRATIO, MARKINK, HGAPR, HPAD, hgap
    marks.py         the four symbols as inline SVG
    sq2.py           the four logo-sq cards (its __main__ also overwrites the app tiles - do not
                     run that block unless you mean it; appicons.py owns the tiles)
    sq3.py           the gb pages and their symbol tiles
    appicons.py      the three full-bleed app icons
    horiz.py         the standalone horizontal SVGs in svg/, both variants
    horizontals_sheet.py  composites horizontals.png / horizontals-ar.png from those rasters
    svg_build.py     the only correct way to re-export the vector logos
    export_svg.py    the SVG export step svg_build.py drives
    clearance.py     the measuring instrument: ink-to-ink clearance of a stacked lockup, with an
                     assertion that refuses a clipped render
    print_samples.py the three print templates (see above)
    print_vector.py  the print export (see above)
    print_flat.py    the flat lay of the three print pieces
    site_derivatives.py   web-sized derivatives of the print samples
    profile_mazag.py the profile document, 8 pages
    catalog_mazag.py the product catalog
    portfolio.py     the portfolio PDF
    menu.py          the restaurant menu and its square ad cut
    build_menu.py    the menu sheets
    cover_menu.py    the Dubizzle menu card
    cover_logo.py    the Dubizzle logo card at 900 - a live ad, rebuilds cover-logo-900-{1200,400,120}.jpg
    cover_flyer.py   the Dubizzle flyer card at 450 - a live ad, rebuilds cover-flyer-450-{1200,400,120}.jpg
    flyer_sheet.py   the A5 مازاج flyer used as the sample in that card's top half (300 dpi, 3 mm bleed)
    flyer_flat.py    the flatlay of that sheet on the dark walnut ground, straight on
    slide_logo.py    the gallery slide behind the logo card: the eight things the 900 buys
    cover_posts.py   the posts card
    cover_posts2.py  the posts card, grid variant
    cover_print.py   the Dubizzle print-service card
    post_tiles.py    the flat posts
    post_mazag_flat.py, post_bayad_story.py, post_kheet.py, post_kheet_sq.py   individual posts
    gen_apps.py      mockups: bayad door
    boards_a.py      mockups: mazag storefront
    boards_b.py      mockups: kheet boutique front
    boards_c.py      mockups: kheet shop
    boards_d.py      mockups: zero shop
    plates.py        the ten product plates
    flat_dress.py    the technical dress flat
    sira_avatar.py   the profile picture
    appkit.py        mockup scaffolding shared by the board scripts

Measuring and checking, not generating: `check_assets.py` (no live text in any SVG, no loose
font in any PDF - the two ways a file renders differently on the reader's machine),
`check_ratio.py` (the mark-to-wordmark ratio of every
card against its horizontal, exits non-zero on drift), `inkcheck.py` (inventory every ink in a print PDF),
`verify_print.py` (vector text, CMYK, text on K alone), `measure_svg.py`, `proof2.py`,
`proof_kheet.py`, `proof_stitch.py`, `test_marks.py`, `kc.py`, `pdftest.py`, `render.py`,
`get_fonts.py`, `flatten.py`, `fix_a.py`, `kfix.py`.

## One deliverable, one generator

This is the rule the pack kept breaking, three times in one day, and it is worth more than any
single fix below:

- the certificate had two generators, one gold with a circle seal and one terracotta with the
  stacked lockup, and the archive shipped the wrong one;
- the flyer card had none - it was live on Dubizzle with no source in any tree;
- the envelope had two: `print_samples.py`'s mirrored window envelope and `stationery.py`'s
  unmirrored one with no window, and the site was serving the second while the print file was the
  first.

So: one deliverable, one generator. If a second one exists it is either retired or it is the only
one, and the site takes its images from the same render the print file is built from rather than
from a parallel build that looks the same on the day it is written.

## Not installed

`stationery.py` and its outputs, retired 28 December. It drew a second letterhead and a second
envelope; `site_derivatives.py` now takes both images from `print_samples.py`'s 300 dpi renders.

`cover_menu_qr.py` and its outputs. The QR menu cover was refused; it is not part of the pack and
nothing in the pack depends on it.

## The rules

`README.md` carries them: the clearance rule and how it is measured, the minimum size floors, the
mark leading a horizontal lockup, the mark-to-wordmark ratio, the bottom-of-card rule, the print
file rules including K-only ink, and the numerals rule - read them from the text layer, never from
the render.
