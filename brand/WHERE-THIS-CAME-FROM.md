# SEERA brand pack - source

This is the source half of the pack: the generators, the fonts they need, the exported
vector logos, and the README that carries the rules. It is not the rendered output - every
sheet, card, horizontal, gb page, post, print sample and site image is produced from these
files, and regenerating them takes minutes rather than hours.

## Absolute paths

The generators were written on one machine and they assume two absolute paths:

  /workspace/seera-brand   the source tree (this directory's contents)
  /downloads/seera-brand   where rendered output is written

Put the contents of this directory at the first path and create the second as an empty
directory, and every script runs unchanged. If you want them elsewhere, the paths are
declared at the top of gen_common.py (BASE) and repeated as literal strings in a handful
of the page scripts.

## What regenerates what

  gen_logos.py    the four logo sheets and the lockups; owns MGAP, MRATIO, FLOOR, HGAP
  sq2.py          the four logo-sq cards (its __main__ also overwrites the app tiles - do not
                  run that block unless you mean it; appicons.py owns the tiles)
  appicons.py     the three full-bleed app icons
  portfolio.py    the portfolio PDF (also renders, so it needs chrome)
  horiz.py        the standalone horizontal SVGs in svg/, both variants
  horizontals_sheet.py  composites horizontals.png / horizontals-ar.png from those rasters
  sq3.py          the gb pages and their symbol tiles
  gen_apps.py     mockups: bayad door
  boards_b.py     mockups: kheet bag, zero shop/receipt/phone
  post_tiles.py   the flat posts
  print_samples.py  the 300dpi print samples and their PDFs (trimbox + bleed)
  stationery.py   letterhead and envelope
  print_flat.py   the flat lay of the three print pieces
  site_derivatives.py  web-sized resizes of the print samples
  clearance.py    the measuring instrument: ink-to-ink clearance of a stacked lockup,
                  with an assertion that refuses a clipped render
  svg_build.py    the only correct way to re-export the vector logos

## The rules

README.md carries them: the clearance rule and how it is measured, the minimum size floors,
the mark leading a horizontal lockup, the mark-to-wordmark ratio, the bottom-of-card rule,
and the numerals rule (read them from the text layer, never from the render).
