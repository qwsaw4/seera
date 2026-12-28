# -*- coding: utf-8 -*-
"""Web-sized derivatives of the print samples, so the site never shows an older render.

The site pages are the client looking at their own stationery: if they carry a different
gap from the print files the client is shown two versions of their own logo. These are pure
resizes of the print samples at the widths the site uses, so they cannot drift.

    python3 site_derivatives.py      (after print_samples.py)
"""
import sys
sys.path.insert(0, '/workspace/seera-brand')
from PIL import Image

SQ = "/downloads/seera-brand"
# Both stationery images come from print_samples.py's 300 dpi renders, not from stationery.py.
# stationery.py drew a second letterhead and a second envelope - the envelope with the mark at the
# top right and no window - and the site was serving those while the print files carried the
# mirrored envelope. One deliverable, one generator: stationery.py is retired and the site takes
# the same render the print file is built from.
JOBS = [
    ("sample-letterhead-300.png", "site-letterhead.png", 1200),
    ("sample-envelope-300.png", "site-envelope.png", 1200),
    ("sample-certificate-300.png", "site-certificate.png", 1200),
    ("print-flat.png", "site-print-flat.png", 1200),
]

if __name__ == "__main__":
    for src, dst, w in JOBS:
        im = Image.open("%s/%s" % (SQ, src)).convert("RGB")
        h = round(im.height * w / im.width)
        im.resize((w, h), Image.LANCZOS).save("%s/%s" % (SQ, dst), optimize=True)
        print(dst, w, "x", h)
