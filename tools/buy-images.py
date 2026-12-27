#!/usr/bin/env python3
"""Check the pictures on the buy pages - the ones a buyer actually sees.

Two failures this catches, both of which have already happened:
  * a picture that is not the file the page names (an orphan from an older build still returns
    200, so a byte count proves nothing about whether the page shows it);
  * a picture that is cropped or too narrow to read on a phone.

For each of buy/{clinic,gym,store}/index.html it reads the image srcs out of the HTML, opens
each file, and reports its real pixel size and how much ink sits on its left and right edge.
Then it names every file in buy/img that no page references.

  python3 tools/buy-images.py            # the repo
  python3 tools/buy-images.py --site DIR # a built folder
"""
import argparse, os, re, sys
from collections import Counter
from PIL import Image

PAGES = ['clinic', 'gym', 'store']
FLOOR_BYTES = 20000
# the app is shot at a phone width of 364 or 390 CSS px, at 2x or 4x. A picture of any other width
# was framed differently, which for a screenshot means it was cropped.
EXPECTED_WIDTHS = (728, 780, 1456, 1560)
WIDTH_TOLERANCE = 4
EDGE_INK_MAX = 0.25
EDGE_STRIP = 3

def edge_ink(im, side):
    im = im.convert('RGB')
    w, h = im.size
    x0 = 0 if side == 'left' else w - EDGE_STRIP
    sample = [im.getpixel((x, y)) for x in range(w) for y in (0, h // 2, h - 1)]
    bg = Counter(sample).most_common(1)[0][0]
    total = ink = 0
    for x in range(x0, x0 + EDGE_STRIP):
        for y in range(0, h, 4):
            total += 1
            p = im.getpixel((x, y))
            if sum(abs(p[i] - bg[i]) for i in range(3)) > 90:
                ink += 1
    return (ink / total) if total else 0.0

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--site', default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    ap.add_argument('--allow-orphans', action='store_true',
                    help='name the orphans but do not fail on them (the deploy gate uses this until the old files are cleared)')
    a = ap.parse_args()
    root = os.path.abspath(a.site)
    fails = []
    used = set()
    print('buy images - %s' % root)
    for page in PAGES:
        f = os.path.join(root, 'buy', page, 'index.html')
        if not os.path.exists(f):
            fails.append('%s: page missing' % page); continue
        html = open(f, encoding='utf-8').read()
        srcs = re.findall(r'<img[^>]+src="([^"]+)"', html)
        print('\n%s: %d image%s' % (page, len(srcs), '' if len(srcs) == 1 else 's'))
        for src in srcs:
            path = os.path.join(root, src.lstrip('/'))
            used.add(os.path.normpath(path))
            name = os.path.basename(src)
            if not os.path.exists(path):
                print('  MISSING  %s' % src); fails.append('%s: %s does not exist' % (page, name)); continue
            size = os.path.getsize(path)
            try:
                im = Image.open(path); w, h = im.size
                li, ri = edge_ink(im, 'left'), edge_ink(im, 'right')
            except Exception as e:
                print('  UNREADABLE %s (%s)' % (src, e)); fails.append('%s: %s unreadable' % (page, name)); continue
            flags = []
            if size < FLOOR_BYTES: flags.append('SMALL %dB' % size)
            if not any(abs(w - e) <= WIDTH_TOLERANCE for e in EXPECTED_WIDTHS):
                flags.append('WIDTH %dpx (expected %s)' % (w, '/'.join(str(e) for e in EXPECTED_WIDTHS)))
            if li > EDGE_INK_MAX: flags.append('CUT-LEFT %.0f%%' % (li * 100))
            if ri > EDGE_INK_MAX: flags.append('CUT-RIGHT %.0f%%' % (ri * 100))
            print('  %-6s %-34s %4dx%-5d %7dB  edge %2.0f%%/%2.0f%%%s' % (
                'ok' if not flags else 'FLAG', name, w, h, size, li * 100, ri * 100,
                '' if not flags else '  <- ' + ', '.join(flags)))
            for fl in flags:
                fails.append('%s: %s %s' % (page, name, fl))
    imgdir = os.path.join(root, 'buy', 'img')
    orphans = []
    if os.path.isdir(imgdir):
        for fn in sorted(os.listdir(imgdir)):
            p = os.path.normpath(os.path.join(imgdir, fn))
            if os.path.isfile(p) and p not in used:
                orphans.append(fn)
    if orphans:
        print('\norphans in buy/img - a 200 from one of these proves nothing:')
        for o in orphans:
            print('  %s' % o)
    print('\n%d failure(s), %d orphan(s)' % (len(fails), len(orphans)))
    for f2 in fails:
        print('  ' + f2)
    return 1 if (fails or (orphans and not a.allow_orphans)) else 0

if __name__ == '__main__':
    sys.exit(main())
