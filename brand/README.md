# Identity pack — using these marks

Four identities: مزاج (juice bar / café), بياض (dental clinic), خيط (womenswear), زيرو (barbershop).

## The symbol and the wordmark

The symbol and the wordmark are one lockup. Do not separate them, do not re-typeset the
wordmark, do not redraw the symbol, and do not place the symbol alone in a layout that also
carries the name in type. The lockups in this pack are the arrangements that have been drawn
and measured; use them as they are.

## Horizontal arrangements

A horizontal arrangement is a second arrangement of the same lockup, not a separation of it.
The rule above does not forbid a horizontal lockup, and a horizontal lockup does not break it.

مزاج, خيط and زيرو also ship as horizontal lockups in this pack. Where a horizontal is supplied, the
symbol keeps the same weight and the same drawing; only its position changes, and for خيط the
stitch sits to the left of the wordmark with its dashes on the same -14 degree diagonal as the
Amiri stroke.

Each horizontal ships in two forms: with the Latin subline (`01-mazag-h.svg`, `03-kheet-h.svg`,
`04-zero-h.svg`) and without it (`01-mazag-h-ar.svg`, `03-kheet-h-ar.svg`, `04-zero-h-ar.svg`).
The Arabic-only form is the one for small placements; see the sizes below.

بياض ships stacked only, and that is deliberate. The arch is a 2:1 band: set beside the
wordmark it adds its full width and the lockup goes wide and top-light. Shrinking the arch to
fit a horizontal would change the symbol-to-wordmark ratio the mark was drawn and approved at,
so a horizontal is not offered for بياض. If a placement needs a wide format, set the stacked
lockup in the space; do not build a horizontal from it.

## Colour

- مزاج accent is #BE731E. It is set so the straw clears 3:1 on the cream ground (3.13:1) and
  still reads on the dark ground (3.30:1). Do not lighten it back toward a yellow gold: the
  straw is the element that carries the "to go" reading, and at 1.86:1 it disappears.
- On a dark ground the cup is drawn in cream. The terracotta cup (#C0562F) measures 3.89:1 on
  cream but 2.66:1 on the dark green, so a dark-ground layout must not carry the terracotta
  cup; switch the cup to cream as the reversed lockup does.
- Do not thin an outline to compensate for a colour change. The cup's outline is 22% of its
  width, which is what keeps it alive at 60px.

## Minimum sizes

The Latin subline is dropped below a measured floor per brand, and the Arabic keeps its size
relative to the mark: the mark-to-wordmark ratio is the identity, so a small lockup is the same
composition with one line fewer, not a rebalanced one. The floor is the ar_size at which that
brand's Latin reaches a 6px cap height, measured in a render rather than chosen:

| brand | cap at lat_size 50 | floor (ar_size) |
|---|---|---|
| mazag | 38px (0.760) | 54 |
| bayad | 35px (0.700) | 62 |
| kheet | 43px (0.860) | 46 |
| zero | 53px (1.060) | 34 |

`gen_logos.FLOOR` carries those numbers and `lockup()` drops the Latin below them. 32px for the
symbol on its own.

Below 60px the Latin subline stops being a word and turns into a grey rule under the name, which
reads as a printing fault rather than as letters, so it comes out of the lockup. That is why the
horizontals ship in two forms and why the threshold is the number 60 and not "small sizes".

At 32px the symbols in this set are shapes, not detail; if a placement needs a symbol smaller
than 32px, use the icon file rather than the lockup.

## Re-exporting the vector logos

Use `python3 svg_build.py <brand>` (or list several brands). Do not run `export_svg.py` on its own: pdftocairo leaves a full-page black rectangle in the SVG and the step that strips it lives in svg_build.py. A single-file re-export through export_svg.py alone ships a black square.

## The rules this pack is built on

**Lockup clearance.** The clearance between the mark and the wordmark is the shortest ink-to-ink
distance, not the CSS gap, and it is 5% of the lockup's own ink width at every size. It is verified
by measuring two separated colour masks in a real render (`clearance.py`, which lays the lockup out
at its real size and samples at 4x), never by reading a gap value out of the build. A gap value and
an ink distance are the same number only when the two shapes face each other squarely; in «خيط» the
ط ascender reaches up beside the dashes, so the two approach from the side and the last thing to
close is a corner. Measured: 5.32% at 34, 4.72% at 60, 5.01% at 160.

**Mark leads the lockup.** In a horizontal lockup the mark comes first in reading order, which in
Arabic means it sits at the RIGHT, with the wordmark to its left. The row is rtl so the mark is
first in visual order. The foot strips, the cards, the portfolio and the gb pages all do this; the
horizontals did not until they were rebuilt, because horiz.py forced direction:ltr and put the mark
on the left. One relationship, one arrangement.

**Mark-to-wordmark ratio.** The mark's height is `MRATIO[brand]` x the Arabic size, and that one
ratio is what every component uses - the stacked lockup, the horizontal lockup, the cards, the foot
strips. A component that picks its own ratio is the same fault as a component that draws the mark on
its own side.

**Minimum size floor.** Below a brand's floor the lockup is mark plus Arabic only, and the Arabic
keeps its size relative to the mark. Dropping the Latin shortens the lockup; it does not enlarge the
wordmark. The mark-to-wordmark ratio is the identity, so a small lockup is the same composition with
one line fewer, not a rebalanced one. (Floors are being set per brand from measured cap height; the
60px figure above is the current placeholder until they are measured.)

**Bottom of an ad card.** Design the bottom so that whatever survives at 170px wide is the thing
worth surviving. Anything below that size is full-size-only information we are choosing to include,
not something we expect to be read.

**Numerals are read from the text layer, never from the render.** Arabic-Indic ٦ and ٥ sitting
together read as a Latin 7 and a Latin 0 to anyone looking at shapes, so «٪٦٥» looks like "70%" and
«٩ أصناف» looks like "9 أصناف". Before any numeral in an Arabic document drives a change, confirm it
with `pdftotext` or the character codes - a glyph is not a character.

**A QR code is tested by decoding it, not by generating it.** "We generated it with a library" is not
the same claim as "we read it back", and a product that charges for a tested code has to be able to
prove the code resolves before it ships.

---

## Archive notes

*Added by the Seera ops side when this pack was archived into the site repository. Not
written by the designer; the sections above are theirs, unedited.*

### Where this lives, and the two paths it assumes

The generators were written on one machine and they assume two absolute paths:

    /workspace/seera-brand    the source tree (these files)
    /downloads/seera-brand    where rendered output is written

45 files carry those paths as literal strings - 38 occurrences of the first, 83 of the
second - with the declared copy at the top of `gen_common.py`. This directory sits at
`brand/` in the site repository, which is neither of them, so **no script here runs
as-is** until the two paths exist. On any machine:

    ln -s "$(cd "$(dirname "$0")" && pwd)" /workspace/seera-brand
    mkdir -p /downloads/seera-brand

Run from inside this directory, that first command points `/workspace/seera-brand` at
`brand/` and the second gives the scripts somewhere to write. Then `python3
gen_logos.py` and the rest work unchanged.

### The debt, in plain words

This is a **known unfinished job, not a design choice**. The pack runs only where those
two paths exist, 45 files hardcode them, and making it self-locating - `BASE` in
`gen_common.py` deriving from `__file__`, then the literals replaced - has not been
done. It was left alone deliberately: the repository is the archive of the source, not
the build environment, and rewriting 121 literals in code that only one person can
currently run is how you break the one machine that still works. Whoever picks this up
next should know that before they assume the paths are load-bearing by intent.

### Fonts

`fonts/` holds 87 woff2 files in 14 families, all SIL Open Font License 1.1. Three of
them declare a Reserved Font Name. See `NOTICE.md` in this directory for the families,
their copyright lines, the RFN status of each, and the two dependencies (Chrome,
network) that are not in this repository.
