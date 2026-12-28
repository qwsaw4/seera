# -*- coding: utf-8 -*-
"""Nothing we ship may depend on a font the reader does not have.

Two rules, both cheap, both about the same failure: a file that renders correctly on the machine
that made it and differently on the machine that receives it.

  1. No shipped SVG may contain a <text> element. Live text in an SVG asks the reader's browser for
     a family it may not have, and the answer is a different letterform, silently. Every lockup in
     this pack is exported through svg_build.py, which outlines the glyphs, so zero <text> is the
     normal state and any appearance of one is a regression.
  2. Every shipped PDF must either carry no font at all - the print files, which are outlined - or
     embed every font it names. A Type3 font counts as embedded: its glyphs are procedures inside
     the file, not a reference to a face.

Usage: python3 check_assets.py        exits 1 on any violation.
"""
import glob
import os
import sys

import pymupdf

PACK = "/downloads/seera-brand"


def check_svgs():
    bad = []
    files = sorted(glob.glob(os.path.join(PACK, "svg", "*.svg")))
    for f in files:
        s = open(f, encoding="utf-8", errors="replace").read()
        n = s.count("<text")
        if n:
            bad.append((os.path.basename(f), "%d <text> element(s)" % n))
    print("svg   %d files, %d with live text" % (len(files), len(bad)))
    return bad


def check_pdfs():
    bad = []
    files = sorted(glob.glob(os.path.join(PACK, "*.pdf")))
    for f in files:
        d = pymupdf.open(f)
        loose = set()
        total = 0
        for p in d:
            for x in p.get_fonts(full=True):
                total += 1
                ext, typ, base = x[1], x[2], x[3]
                if typ == "Type3":
                    continue
                if ext in ("", "n/a"):
                    loose.add(base or "(unnamed)")
        d.close()
        name = os.path.basename(f)
        if loose:
            bad.append((name, "not embedded: %s" % ", ".join(sorted(loose))))
        print("pdf   %-34s fonts %-3d %s" % (name, total, "ok" if not loose else "NOT EMBEDDED"))
    return bad


if __name__ == "__main__":
    bad = check_svgs() + check_pdfs()
    if bad:
        print("FAIL")
        for n, why in bad:
            print("  %-34s %s" % (n, why))
        sys.exit(1)
    print("all assets self-contained: no live text in any SVG, no loose font in any PDF")
