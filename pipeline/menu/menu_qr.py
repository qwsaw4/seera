#!/usr/bin/env python3
"""The QR and the card, from the same seera.menu/1 brief the print sheet and the page read.

  python3 menu_qr.py brief.json --out <dir>

Writes <dir>/qr.png, qr.jpg, qr.svg, card.svg and card.png, then decodes the PNG back and refuses
to finish if it does not return qr.url. The card's Arabic lives as text in card.svg, which is the
source in the tree; the PNG is a render of it.
"""
import json, os, subprocess, sys
import qrcode
from qrcode.constants import ERROR_CORRECT_M
from PIL import Image, ImageFilter

LOOKS = {'a': {'paper': '#f5ecde', 'ink': '#1c1a17', 'accent': '#be552e', 'card': '#faf3e6'},
         'b': {'paper': '#111417', 'ink': '#f4f1ea', 'accent': '#d8a24a', 'card': '#1a1e23'}}

def load(path):
    b = json.load(open(path, encoding='utf-8'))
    if b.get('schema') != 'seera.menu/1':
        raise SystemExit('schema is %r, this build reads seera.menu/1' % b.get('schema'))
    url = ((b.get('qr') or {}).get('url') or '').strip()
    if not url.startswith('http'):
        raise SystemExit('qr.url is missing or not a URL: %r' % url)
    if not (b['brand'].get('slug') or '').strip():
        raise SystemExit('brand.slug is empty')
    return b

def matrix(url):
    q = qrcode.QRCode(version=None, error_correction=ERROR_CORRECT_M, box_size=10, border=4)
    q.add_data(url); q.make(fit=True)
    return q.get_matrix(), q.version

def svg_from(m, px):
    n = len(m); unit = px / n
    out = ['<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="0 0 %d %d" shape-rendering="crispEdges">' % (px, px, px, px),
           '<rect width="%d" height="%d" fill="#fff"/>' % (px, px)]
    for y, row in enumerate(m):
        x = 0
        while x < n:
            if row[x]:
                x0 = x
                while x < n and row[x]: x += 1
                out.append('<rect x="%.3f" y="%.3f" width="%.3f" height="%.3f" fill="#000"/>'
                           % (x0 * unit, y * unit, (x - x0) * unit, unit))
            else:
                x += 1
    out.append('</svg>')
    return '\n'.join(out)

def decode_back(png, url):
    import cv2
    det = cv2.QRCodeDetector()
    img = cv2.imread(png)
    got, _, _ = det.detectAndDecode(img)
    return got.strip()


def url_line(url, px, palette):
    """A client never holds our host. A github.io path on a table card reads as a student project,
    so the card prints the address only when the address is the shop's own."""
    host = url.split('//')[-1].split('/')[0].lower()
    if host.endswith('github.io') or host.endswith('vercel.app'):
        return ''
    shown = url.replace('https://', '').replace('http://', '').rstrip('/')
    return ('<text x="%d" y="1082" text-anchor="middle" font-family="Segoe UI, Tahoma, sans-serif" '
            'font-size="26" fill="%s" opacity="0.7">%s</text>\n' % (px // 2, palette['ink'], shown))

def card_svg(b, palette, qr_png_rel, px=1200):
    br = b['brand']
    name = br['name_ar'].replace('\u2014', '\u00b7')
    lat = (br.get('name_lat') or '').replace('\u2014', '\u00b7')
    cap = ((b.get('qr') or {}).get('caption') or 'امسح وشوف المنيو').replace('\u2014', '\u00b7')
    qs = int(px * 0.52); qx = (px - qs) // 2
    return '''<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
 width="{px}" height="{px}" viewBox="0 0 {px} {px}">
<rect width="{px}" height="{px}" fill="{card}"/>
<rect x="26" y="26" width="{iw}" height="{iw}" fill="none" stroke="{accent}" stroke-width="3"/>
<text x="{cx}" y="200" text-anchor="middle" font-family="Noto Naskh Arabic, Geeza Pro, Segoe UI, Tahoma, sans-serif"
 font-size="92" font-weight="700" fill="{ink}">{name}</text>
<text x="{cx}" y="258" text-anchor="middle" font-family="Segoe UI, Tahoma, sans-serif" font-size="30"
 letter-spacing="4" fill="{accent}">{lat}</text>
<image x="{qx}" y="330" width="{qs}" height="{qs}" xlink:href="{qr}"/>
<text x="{cx}" y="1014" text-anchor="middle" font-family="Noto Naskh Arabic, Geeza Pro, Segoe UI, Tahoma, sans-serif"
 font-size="58" font-weight="700" fill="{ink}">{cap}</text>
{urlline}</svg>
'''.format(px=px, card=palette['card'], accent=palette['accent'], ink=palette['ink'],
           iw=px - 52, cx=px // 2, name=name, lat=lat, qx=qx, qs=qs, qr=qr_png_rel, cap=cap,
           urlline=url_line(b['qr']['url'], px, palette))

def main(brief_path, out):
    b = load(brief_path)
    os.makedirs(out, exist_ok=True)
    url = b['qr']['url'].strip()
    m, ver = matrix(url)
    px = 740
    svg = svg_from(m, px)
    open(os.path.join(out, 'qr.svg'), 'w', encoding='utf-8').write(svg)
    # rasterise the same matrix, module for module
    from PIL import ImageDraw
    n = len(m); scale = px // n; qrpx = n * scale
    im = Image.new('RGB', (qrpx, qrpx), 'white'); d = ImageDraw.Draw(im)
    for y, row in enumerate(m):
        for x, on in enumerate(row):
            if on: d.rectangle([x * scale, y * scale, (x + 1) * scale - 1, (y + 1) * scale - 1], fill='black')
    im.save(os.path.join(out, 'qr.png'), optimize=True)
    im.save(os.path.join(out, 'qr.jpg'), quality=92, optimize=True, progressive=True)
    got = decode_back(os.path.join(out, 'qr.png'), url)
    if got != url:
        raise SystemExit('QR does not decode back to its own URL:\n  want %s\n  got  %r' % (url, got))
    pal = LOOKS[b.get('look', 'a')]
    cs = card_svg(b, pal, 'qr.png')
    open(os.path.join(out, 'card.svg'), 'w', encoding='utf-8').write(cs)
    tmp = os.path.join(out, 'card.html')
    open(tmp, 'w', encoding='utf-8').write('<!doctype html><meta charset="utf-8">'
        '<style>html,body{margin:0;padding:0}svg{display:block}</style>' + cs)
    png = os.path.join(out, 'card.png')
    def shot(w):
        subprocess.run(['google-chrome', '--headless=new', '--disable-gpu', '--no-sandbox',
                        '--hide-scrollbars', '--force-device-scale-factor=1',
                        '--window-size=%d,%d' % (w, w),
                        '--user-data-dir=/tmp/card%d' % os.getpid(), '--screenshot=' + png,
                        'file://' + os.path.abspath(tmp)], capture_output=True, text=True)
        if not os.path.exists(png):
            raise SystemExit('card render failed: no file written')
        return Image.open(png).size
    # the headless window is not the SVG's size, so fit the window until the file is exactly px
    cp = 1200
    w = cp
    size = (0, 0)
    for _ in range(3):
        size = shot(w)
        if size == (cp, cp): break
        w = max(200, int(round(w * cp / size[0])))
    if size != (cp, cp):
        raise SystemExit('card came out %s, wanted %s' % (size, (cp, cp)))
    os.remove(tmp)
    Image.open(png).convert('RGB').save(os.path.join(out, 'card.jpg'), quality=90, optimize=True, progressive=True)
    # the card has to survive being scanned as a card, not just as a code
    card = Image.open(png).convert('RGB')
    small = card.resize((300, 300), Image.LANCZOS)
    sp = os.path.join(out, '_card300.png'); small.save(sp)
    got2 = decode_back(sp, url); os.remove(sp)
    print('qr version %d, %d modules, %dpx' % (ver, n, qrpx))
    print('qr.png decodes to   %s' % got)
    print('card at 300px wide  %s' % (got2 if got2 == url else 'FAILED TO DECODE'))
    print('card.png %d x %d, %d bytes; card.jpg %d bytes'
          % (size[0], size[1], os.path.getsize(png), os.path.getsize(os.path.join(out, 'card.jpg'))))
    if got2 != url:
        raise SystemExit('the card does not decode at 300px')

if __name__ == '__main__':
    a = sys.argv[1:]
    if not a: sys.exit(__doc__)
    main(a[0], a[a.index('--out') + 1] if '--out' in a else '.')
