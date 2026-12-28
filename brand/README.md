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

**The gap in a horizontal is a fraction of the mark's ink, not of the type size.** The clear space
between the mark and the wordmark is `HGAPR[brand]` x the mark's drawn ink height, where
`HGAPR = HGAP / (MARKINK x MRATIO)`, measured off the standalone horizontals (the larger artefact)
and then applied to the foot strips as well. A fraction of the type size is a rule about type
pretending to be a rule about spacing: the mark box is the same size in a foot strip and in a
standalone horizontal, but the ink inside it is a different share of that box for every brand, so
one fraction of the text produced a 7px gap where the horizontals carry 27px. Two further facts
that cost an evening: a flex `gap` cannot be negative, so the lockup uses `margin-inline-start`; and
a box gap measures as roughly twice its value in ink, which is what `HPAD` corrects (11.9px of box
gap read as 10.9px of ink at ar 58).

مزاج, بياض, خيط and زيرو also ship as horizontal lockups in this pack. Where a horizontal is supplied, the
symbol keeps the same weight and the same drawing; only its position changes. The mark leads the
lockup, so in Arabic it sits at the RIGHT of the wordmark - including خيط, whose stitch was described
here as sitting to its left until 09:15 on 28 December, when all four shipped files were measured
and every one of them puts the mark on the right. That sentence was the last place in this file
still describing the old arrangement, and following it would have rebuilt the fault on the next
horizontal. The stitch keeps its dashes on the same -14 degree diagonal as the Amiri stroke.

Each horizontal ships in two forms: with the Latin subline (`01-mazag-h.svg`, `03-kheet-h.svg`,
`04-zero-h.svg`) and without it (`01-mazag-h-ar.svg`, `03-kheet-h-ar.svg`, `04-zero-h-ar.svg`).
The Arabic-only form is the one for small placements; see the sizes below.

بياض's horizontal is a gap closed rather than a variant added: the arch sits beside the wordmark at
the same MRATIO and the same MARKINK as the stacked lockup, so the identity does not change between
the two arrangements. It is the widest of the four and the first to lose the Latin subline.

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

There is a second floor, on the drawing rather than on the type. خيط's stitch is three dashes with
a 9/120 gap between them, so the gap in pixels is 0.117 x ar_size: 3.98px at a 34px lockup, 3.00px
at 26px. At 34 the dashes separate cleanly at 1:1 and it stands; below a 26px lockup the gap falls
under the 3.00px that was verified and the stitch reads as a smudge. Recorded here beside the Latin
floor so nobody ships a 34px lockup that shows a smudge, and nobody treats 26px as a size the
stitch was ever checked at.

Below 60px the Latin subline stops being a word and turns into a grey rule under the name, which
reads as a printing fault rather than as letters, so it comes out of the lockup. That is why the
horizontals ship in two forms and why the threshold is the number 60 and not "small sizes".

At 32px the symbols in this set are shapes, not detail; if a placement needs a symbol smaller
than 32px, use the icon file rather than the lockup.

## Re-exporting the vector logos

Use `python3 svg_build.py <brand>` (or list several brands). Do not run `export_svg.py` on its own: pdftocairo leaves a full-page black rectangle in the SVG and the step that strips it lives in svg_build.py. A single-file re-export through export_svg.py alone ships a black square.

## The rules this pack is built on

**No Arabic copy inside a raster unless the same string exists as text in the source tree.** Every
word a buyer reads in a PNG, WebP or JPEG here has a line of Python that produces it, and that line is
the copy of record. An image cannot be grepped, so a typo inside one is invisible to every gate in this
repo: the static gates read HTML, `check_assets.py` reads SVG text elements and PDF font tables,
`check_ratio.py` reads geometry. None of them can tell you that a word inside a picture is wrong.

The rule earns its place from a real fault. زيرو's card carried «قص · دقن · حلاقة», and at the size it
renders two readers independently read «قصص» - stories. The word was one fragment, so the eye finished
it. Because the tagline lived in `gen_common.py` as `desc=`, the fix was a source change and a
re-render, and the re-render could be matched against the card it replaced: same ink width 388px, same
left edge, 505px tall against 502. Without the source string there would have been nothing to change
except the pixels, and nothing to compare against except memory.

The rule applies to the fix as much as to the fault. When a card is re-rendered for a word, the
re-render is a new lockup, and a new lockup can differ in ways nobody asked for - the first attempt at
this one silently dropped the hairline above the tagline, which the other three cards have. Compare the
ink box and look at the card beside its siblings before it replaces anything.

**Lockup clearance.** The clearance between the mark and the wordmark is the shortest ink-to-ink
distance, not the CSS gap, and it is 5% of the lockup's own ink width at every size. **Which ink
width** is not a detail: the harness measures the span of the whole stacked lockup in one mask -
mark, wordmark, Latin subline and tagline, widest ink to widest ink - while a reader measuring the
mark plus the wordmark alone is measuring a different box. For three of the four brands the two
boxes are the same width, because the tagline never reaches past the wordmark: at ar 160, مازاج
286.0px either way, خيط 247.0 either way, زيرو 276.5 either way. For بياض the tagline is the widest
element - 282.5px against 254.8px for mark plus wordmark, a ratio of 0.902 - so بياض's 4.67% on the
narrower box is about 4.21% on the harness's, and one clearance is two percentages depending on
which box is named. The 3.45% and 3.34% measured on خيط and زيرو are on the same box the harness
uses, so they are genuinely under the five and the fault they describe is real. It is verified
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

**Mark-to-wordmark ratio: two quantities, two names.** The mark is drawn into a square box whose
side is `MRATIO[brand]` x the Arabic font size. That is the whole of MRATIO: a box, and an
instruction to the renderer. `MRATIO` is 0.46 for مزاج, 0.985 for بياض, 1.56 for خيط and 0.50 for
زيرو, and it is one ratio for every component - the stacked lockup, the horizontal lockup, the cards,
the foot strips. A component that picks its own ratio is the same fault as a component that draws
the mark on its own side. The 0.50 in `MRATIO.get(k, 0.50)` is a fallback for a brand with no entry;
it is not a target and these four never use it.

The box is not the ink. `MARKINK[brand]` is the fraction of that box's HEIGHT the drawing actually
occupies - height, not area, not width - and it is a separate constant for each mark because the
shapes are not alike: a solid cup fills 90% of its box, a thin arch 41%, three dashes 31%, a broken
ring 79%. The ink height of the mark is therefore `MARKINK x MRATIO x ar_size`.

The number a person measures off a flattened card is ink over ink, which is

    ink-to-ink = MRATIO x MARKINK / k        where k = wordmark ink height / ar_size

and k is a type metric that differs per word: «مزاج» carries 1.060, «بياض» 0.961, «خيط» 0.823,
«زيرو» 0.730. No formula should pretend otherwise. Measured on the 1200px cards, in the card's own
pixels:

| brand | ar_size | wordmark ink h | mark ink h | mark box | mark ink / box | k | ink-to-ink |
|---|---|---|---|---|---|---|---|
| مزاج | 300 | 318 | 125 | 138.0 | 0.906 | 1.060 | 0.393 |
| بياض | 285 | 274 | 114 | 280.7 | 0.406 | 0.961 | 0.416 |
| خيط | 300 | 247 | 148 | 468.0 | 0.316 | 0.823 | 0.599 |
| زيرو | 300 | 219 | 122 | 150.0 | 0.813 | 0.730 | 0.557 |

The 900px cards on the site are these at 0.75: 95/240, 86/207, 111/187, 92/165, ratios 0.396, 0.415,
0.594, 0.558. The few thousandths are anti-aliasing at the edge of the ink, not a second rule.

**The ratio is the mark's ink height over the word's ink body, detached dots excluded**, and the same
rule on both sides of any comparison. A dot sits above its letter with a gap, so counting it adds
height to the word without adding weight to it: with the dots counted, خيط's horizontal reads 0.476
against its card's 0.592 and looks a fifth light, and زيرو's reads 0.413 against 0.552; with the body
only, 0.596 against 0.590 and 0.544 against 0.542. `check_ratio.py` encodes that definition rather
than describing it - the body is the largest contiguous ink row-block in the wordmark region, a dot
is a smaller block separated from it - and exits non-zero if any brand's card and horizontal differ
by more than 0.03. The tolerance is that wide because the dot/body boundary is a threshold decision:
the same card renders 0.590 on one run and 0.610 on the next, and a check that fails on its own
anti-aliasing gets switched off within a week. A drift worth catching is 0.1 and up. It is a rule that needs the definition in code, because which letters carry a
detached dot is not something a reader should have to know.

The marks are not optically compensated one by one. They are sized to a common ABSOLUTE ink height.
`MRATIO x MARKINK` is that height in ems, and it is nearly the same for all four:

    مازاج  0.46 x 0.905 = 0.416 em      خيط   1.56 x 0.310 = 0.484 em
    بياض   0.985 x 0.405 = 0.399 em     زيرو  0.50 x 0.790 = 0.395 em

All four sit inside 1.22x of each other, between 0.40 and 0.48 em. That is the rule: a mark's ink
height is about 0.40 to 0.48 em of the Arabic size. The per-brand box ratio is the means to it, not
a rule of its own - four different MRATIO values are not four different rules, and a component that
sizes the mark by eye instead of through MRATIO is what drift looks like.

Read this way, the 53% spread in the ink-to-ink ratio is the wordmark's k and not the mark's size.
خيط's stitch is 16% taller than مازاج's cup relative to the em; its ratio reads high because «خيط»
is a short word, not because the stitch is oversized. Tolerance for a redraw by someone else: ±0.02
on MARKINK (2% of the box) and ±0.03 on the resulting ink-to-ink ratio, measured against the
absolute height above - so drift shows up per brand instead of as a suspicious spread across four.
Outside that, the mark was redrawn rather than re-scaled, and it needs looking at rather than
measuring.

زيرو reads 0.813 against a stored 0.790, 2.9% high. That is the outermost anti-aliased pixel of a
ring that curves away from its own bounding box, and it is recorded rather than tuned away.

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

**سيرة أونلاين بس، مفيش مقر، فالكارت بيحمل الرقم ومش بيحمل عنوان.** There are no premises to
print, and a made-up address is the one thing on a card a buyer can check and find false - it costs
them a trip. The number is the whole of the contact information, and it goes in one line.

**A QR code is tested by decoding it, not by generating it.** "We generated it with a library" is not
the same claim as "we read it back", and a product that charges for a tested code has to be able to
prove the code resolves before it ships.

**An Arabic envelope puts the address panel on the right.** The left-hand window is the Western
convention; on an Arabic envelope the address belongs on the right panel. Mirror the whole
envelope - symbol to the left, window and address to the right - rather than moving the address
alone: an address moved off its window leaves a window with nothing showing through it, and a
symbol left at the top right lands on the window's top border.

## Print files

`print-letterhead.pdf`, `print-envelope.pdf` and `print-certificate.pdf` are the print-ready files:
vector, DeviceCMYK only, every glyph outlined, no images, no transparency groups, TrimBox inset 3mm
and crop marks as vector lines. Each also exists under a `-cmyk` name. The two names are not an
alias and not a legacy: they are the same file, byte for byte, and they must never diverge - the
pack has been delivered from `print-*.pdf` while the good build sat under `-cmyk`, which is how a
300dpi picture of the certificate came to be the file on offer. `print_vector.py` writes both, so
regenerate with it and never by hand. The `sample-*-300.png` files are previews and are meant to
be raster.

Two traps in that pipeline, both of which produce a plausible wrong file before they produce an
error:

- The design div carries `zoom:2` for the screenshot pipeline. In paged media that doubles the
  layout box and pushes the artwork off the page, which looks like a scaled-up crop. Print the
  composition at 1:1 and let the PDF page carry the physical size.
- Ghostscript's `-dCompatibilityLevel=1.3` flattens transparency by rasterising, so using it to
  kill a live alpha turns the whole page back into an image. Use 1.4 with `-dNOTRANSPARENCY`.

**All black ink is K-only.** Chrome turns the ink `#1C1A17` into a rich black - `0.68 / 0.66 / 0.69 /
0.78`, 281% total area coverage - and it renders correctly, so nothing in the pipeline complains.
Small text set in four colours fringes on any press whose plates are not in perfect register, and a
letterhead's body text is the smallest type in the delivery. `k_only()` in `print_vector.py` rewrites
every near-neutral dark fill and stroke to `0 / 0 / 0 / 1` after Ghostscript: the test is `d >= 0.6`
and a chroma spread `<= 0.06`, which cream (`0.024 / 0.059 / 0.118 / 0`), terracotta
(`0.18 / 0.776 / 0.953 / 0.063`) and the accent (`0.208 / 0.596 / 1 / 0.063`) cannot match. The
light greys survive because their alpha is an ExtGState on the same K fill, not a second colour.
Highest TAC left in the files is 197%, the terracotta.

### The small mark at the foot

The letterhead and the envelope each carry one small copy of the symbol at the foot, about 3.5mm of
ink, on the side opposite the address block. It is the sender's mark: the smallest size at which the
identity still signs a sheet, sitting on the address block's baseline so the foot reads as one line
across the page instead of type hanging in a corner. It is not there to fill an empty foot. If that
space is ever needed for something real, remove the mark - do not shrink it or lighten it to make it
recede, which is the same mistake as recolouring it to the accent.

Every drawn element on the stationery is in the terracotta `c1`: the band, the rule, the certificate
frame, the stacked lockup, the small mark. `c1` is `0.18 / 0.78 / 0.95 / 0.06` in the print files.
The accent `c2`, `0.21 / 0.60 / 1.00 / 0.06`, appears only as the straw in the cup symbol - the one
warm note in the mark - and nowhere else. A rule or a frame in the accent reads as a second colour
decision and pulls the eye off the lockup; the certificate frame and the letterhead rule were both
built that way and both are `c1` now. Cream is `0.02 / 0.06 / 0.12 / 0.00` in all three files.

## Known defects

**The foot-strip gap clamp overrides the rule for two of four brands.** `hgap()` returns
`max(0.0, ...)`. At foot-strip proportions the computed margin for مزاج and بياض is negative
(-0.38px and -0.86px at ar 58), so the clamp turns it into zero and their clearance becomes whatever
padding the mark's box happens to carry rather than the number the rule asks for. خيط and زيرو get a
positive margin (4.00px and 4.94px) and land within 2.4 points of their rule; the two the clamp
catches are the two that sit furthest from theirs - مزاج 2.8 points above, بياض 6.3 points above at
ar 58. The comment in `hlockup()` says the boxes have to overlap to express the number, and the clamp
is the line that stops them doing it.

Not fixed, deliberately. Unclamping changes the foot strips on all four logo sheets, so it is a
re-render job rather than an edit, and it needs re-measuring at both ar 58 and ar 116 afterwards.
Until then do not read the مزاج and بياض foot-strip gaps as rule-compliant, and do not "correct" a
future sheet toward them.
