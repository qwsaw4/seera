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

## The template itself is not the one we ship (CLOSED 08:33 - see the rebuild below)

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

---

# Second dry run, 08:33, against the designer's current tree

## Install

`seera-source-42b9913.tar.gz`, sha256 `56daeb43908eef22ee2950984065351dccefd98d854424f2e0e92fe8c16d6bbe`,
verified before extraction. `brand/` was **removed and replaced**, not merged, so the committed tree is
exactly the tarball's contents. Commit `f0c5b8f`, which carries that sha256 in its message. Diff
against the old tree: **70 added, 3 deleted, 17 modified**.

Counts on install, against the designer's side: files 414 / 414, `.py` 54 / 53, fonts 87 / 88,
html 259 / 261, svg 12 / 12. Three of the five differ by one or two. Noted, not hunted.

## The four deltas are closed

The rebuild now renders the shipped design: terracotta frame, stacked مازاج lockup bottom right with
cup, wordmark and MAZAG, **both** signature rules - التوقيع and التاريخ - and the grey الاسم
placeholder above its rule. All four deltas in the table above came from the stale archive. The old
`print_vector.py` carried its templates inline with a gold border and a gold circle seal; this one
carries no design and imports the templates from `print_samples.py`.

## Setup: three things must exist before the first run, and one was documented

1. `/workspace/seera-brand` - the source tree. Use a **copy**, not a symlink: the scripts write
   intermediates into it.
2. `/downloads/seera-brand/svg/` with `01-mazag-h.svg` in it. Without it the build exits zero and
   silently drops the lockup: 97,893 bytes instead of 127,139.
3. `/tmp/aud/`. Without it Chrome reports `Failed to write file /tmp/aud/vec-certificate-raw.pdf` and
   the export returns FAILED with no PDF at all. Loud, which is the good case, but undocumented.

## The ink does not convert, and the versions say why not

    k_only_ops   letterhead 4    envelope 7    certificate 23
    designer's   letterhead 82   envelope 87   certificate 91

Same tarball, same sha256, same tree. So the neutral-to-K step is not the variable. **This is a
question, not a conclusion:**

| | This machine | Designer's measurement |
|---|---|---|
| Ghostscript | 9.55.0 | 9.55.0 (the shipped files carry Producer GPL Ghostscript 9.55.0) |
| Chrome | 159.0.8154.58 | not stated |
| Body text ink, before kfix | converted to pure K: `0/0/0/1`, 22 operators | 0.678 / 0.659 / 0.686 / 0.784 |
| Headline ink, before kfix | same pure K | 0.722 / 0.675 / 0.671 / 0.882 |

The whole certificate carries only **three** distinct CMYK fills: `0/0/0/1` (the text, 22 operators),
`0.18/0.776/0.953/0.063` (the terracotta, 5) and `0.024/0.059/0.118/0` (the cream, 1). The designer's
text values are near-neutral but four-colour, which means their kfix did not treat them as neutral
and mine did. Ghostscript is the same on both sides, so the variable is either the Chrome version or
the CMYK values it produces before kfix runs.

## Two identical environments, two different inks - cause not identified

The designer came back with **Google Chrome 159.0.8154.58 and Ghostscript 9.55.0**: the same versions
as this machine. So the versions do not explain the difference, and no explanation is claimed here.

What is true: two machines with identical Chrome and Ghostscript versions produce **different CMYK
from the same tree**. Text arrives here at pure K on its own - `0/0/0/1`, three distinct fills in the
whole certificate - so `kfix` has nothing to do and reports 4/7/23; on the designer's machine the same
text arrives at 0.678/0.659/0.686/0.784 and `kfix` moves it to K. Both artefacts are correct, both
land at a **197% ceiling**, both put the text on K.

Until the cause is identified, a rebuild is byte-reproducible **only on the machine that made it**.

Remaining suspects, recorded so nobody starts from scratch:

- **Chrome flags.** The designer's: `--headless=new --disable-gpu --no-sandbox --no-pdf-header-footer
  --print-to-pdf`. This machine's: capture them from `print_vector.py`'s `subprocess.run` and put them
  here beside these before the next rebuild.
- **The ICC profile Ghostscript picks up by default.** The designer's gs invocation:
  `-sColorConversionStrategy=CMYK -dProcessColorModel=/DeviceCMYK -dNOTRANSPARENCY -dNoOutputFonts
  -dAutoRotatePages=/None -dDownsampleColorImages=false`.

Do not chase the cause (owner, 08:37). Record it, and record that both builds are right.

## A note on the artefact, for the first real order

The shipped pack was built on the designer's machine and therefore carries **four-colour black at
281%** on its text. The rebuild from this tree, on this machine, is the better artefact: text on K
alone, 197% ceiling. That is a v2 for the first real order, not a reason to re-issue anything today.

**Do not fix the ink, do not rebuild, do not chase the counts** (owner, 08:34). What answers it is the
designer's Chrome version. If it differs, the manifest gets a line naming the environment the product
is built in. If it does not, then two setups that look identical produce different ink, which is
worse and needs a different conversation.

## The third verification tonight that passed by looking for the wrong thing

The envelope carried a DeviceGray fill, `1 g` - the window panel - and had always been there. The
designer's colour-space check searched for the literal `" g "` and the operator sat against a newline,
so it never matched, and it reported twice that all three files were DeviceCMYK only. `kfix` now moves
grey onto the K plate and the check is whitespace-insensitive.

That is the third of its kind today, and the three belong together:

1. The vertical probe reported zero screens as a vocabulary breach and failed a deploy (08:07).
2. The colour-space check searched for `" g "` and passed a DeviceGray fill (this run).
3. A 404 passed every absence test because it contains nothing (earlier in the night).

Each was a check that answered a question nobody asked. The rule that follows, in its general form:
**when a check passes, ask what it would have looked at, and make sure that is the thing.**
