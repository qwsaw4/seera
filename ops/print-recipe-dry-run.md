# The print recipe: what a dry run found (28 Dec, 08:16)

Run from a clean tree of this repository, with a copy of `brand/` at `/workspace/seera-brand` (a copy,
not a symlink, because `print_vector.py` writes intermediate HTML into that path and a symlink would
have put generated files into the repo) and `/downloads/seera-brand` as the output directory.

## What was run, in order

    python3 brand/print_samples.py                      # three raster PDFs, no error
    python3 delivery/_tools/patch_print.py --in print-certificate.pdf --blank-name
                                                        # refused: could not identify the page cream
    python3 brand/print_vector.py certificate           # a vector CMYK PDF
    python3 delivery/_tools/patch_print.py --in print-certificate-cmyk.pdf --blank-name
                                                        # clean: 60,630 patch pixels, 0 not cream,
                                                        # 0 RGB operators, 0 images, 0 fonts

## The three things that are wrong with the recipe as archived

**1. The documented path cannot be patched.** `print_samples.py` writes an image-only PDF: one
rendered PNG per page, no CMYK operators. `patch_print.py` measures the page's cream from those
operators, finds none, and refuses to write - correct behaviour, and it means the sequence in
`delivery/README.md` cannot produce a patchable certificate. The vector path is `print_vector.py`:
HTML to Chrome print-to-pdf, Ghostscript to CMYK, trimbox and crop marks.

**2. An empty output directory silently drops the lockup.** Both generators load the lockup from
`/downloads/seera-brand/svg/01-mazag-h.svg`. With the directory empty the build still exits zero and
produces a letterhead with no logo on it: **97,893 bytes instead of 127,139**. Copy `brand/svg/`
into the output directory before anything runs. A build that drops an asset and still succeeds is
worse than one that fails.

**3. It is not bit-reproducible.** Two consecutive runs of the same command gave different sha256
with a **byte-identical page content stream** (109,305 bytes both times) and dates already pinned to
2022-01-01. Only the second half of the trailer `/ID` moves:
`[<2A97EBCE...><BB899F02...>]` against `[<2A97EBCE...><28F25413...>]`. `print_vector.py` saves with
`doc.save(out, garbage=4, deflate=True)`; `no_new_id=True` - the flag `patch_print.py` already
carries - would stabilise the container.

**Do not apply that flag yet** (owner, 28 Dec 08:19): if the generator is not the one that ships, it
is work on a file that may be replaced today.

## The template itself is not the one we ship

The rebuild is geometrically right - 303 x 216 mm media with a 297 x 210 mm trim, crop marks, CMYK -
but it is a different design. Measured by the owner at 08:19 by rendering the shipped certificate
from the zip and sampling pixels beside the rebuild at the same size:

| | Shipped | Rebuilt from `brand/` |
|---|---|---|
| Border and mark colour | rgb(194,71,38), burnt orange | rgb(199,160,113), gold - no orange anywhere |
| Bottom right | مازاج lockup: cup, wordmark, MAZAG | a gold circle seal with the cup in it |
| Signature rules | two: التوقيع and التاريخ | one |
| Name line | grey الاسم placeholder above the rule | bare, the patch has blanked it |

So `brand/` does not hold an older copy of one element; it holds a different template. Which one is
current is the designer's to say, and the same answer decides the company name.

## What is proven and what is not

Proven: the recipe runs end to end from this repository, the patch script works on the vector path,
and the print geometry - media size, trimbox, crop marks, CMYK, no RGB operators, no embedded fonts
or images - is correct.

Not proven: that a rebuild reproduces the pack. It does not, and the reasons are the four deltas
above rather than anything in the build chain.
