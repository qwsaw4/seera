#!/usr/bin/env python3
"""One brief in, the delivered set out.

  python3 pipeline/menu/deliver.py brief.json --out deliveries/<slug>

Writes the page, the QR, the card, a copy of the brief, a DELIVERY.md the operator can send with
the files, and a manifest with the sha256 of every file so the client can check what arrived.
It calls the same builders the sample does - nothing is assembled by hand.
"""
import hashlib, json, os, shutil, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
PY = sys.executable

DELIVERY = """# {name} · المنيو

ده الملف اللي بيتبعت للعميل مع الملفات. مكتوب بلغة الشغل، مش بلغة الكتالوج.

## اللي في الفولدر

| الملف | إيه ده |
| --- | --- |
| `index.html` | صفحة المنيو اللي بتتفتح على الموبايل |
| `qr.png` / `qr.jpg` / `qr.svg` | كود QR بيوصّل للصفحة، متختبر بفك الكود ومقارنة الرابط |
| `card.png` / `card.jpg` / `card.svg` | كارت الترابيزة اللي الكود مرسوم عليه |
| `brief.json` | بيانات الشغل زي ما اتقريت من العميل: الأقسام والأصناف والأسعار |
| `manifest.sha256` | بصمة كل ملف، عشان العميل يتأكد إن اللي وصله هو اللي اتبعت |

## اللي **مش** في السعر

الطباعة والورق، واستضافة الصفحة على دومين، وتصوير الأكل. السعر للتصميم والملفات.

## ملاحظة تتقال للعميل قبل ما يطبع

الكارت محتاج إنه ياخد حوالي تلت الكادر في صورة الموبايل عشان يمسح من أول مرة. الكارت اللي
الكود فيه صغير بيبقى مش أصعب في المسح، بيبقى مش موجود في الإضاءة اللي في محل حقيقي.
"""

def sha(p):
    h = hashlib.sha256()
    with open(p, 'rb') as f:
        for chunk in iter(lambda: f.read(65536), b''):
            h.update(chunk)
    return h.hexdigest()

def run(args):
    r = subprocess.run([PY] + args, capture_output=True, text=True)
    if r.returncode != 0:
        raise SystemExit('failed: %s\n%s\n%s' % (' '.join(args), r.stdout, r.stderr))
    return r.stdout.strip()

def main(brief, out):
    b = json.load(open(brief, encoding='utf-8'))
    slug = b['brand']['slug']
    os.makedirs(out, exist_ok=True)
    print(run([os.path.join(HERE, 'menu_page.py'), brief, '--out', out]))
    print(run([os.path.join(HERE, 'menu_qr.py'), brief, '--out', out]))
    shutil.copy(brief, os.path.join(out, 'brief.json'))
    open(os.path.join(out, 'DELIVERY.md'), 'w', encoding='utf-8').write(
        DELIVERY.format(name=b['brand']['name_ar']))
    files = sorted(f for f in os.listdir(out) if os.path.isfile(os.path.join(out, f)) and f != 'manifest.sha256')
    with open(os.path.join(out, 'manifest.sha256'), 'w', encoding='utf-8') as m:
        for f in files:
            m.write('%s  %s\n' % (sha(os.path.join(out, f)), f))
    print('delivered %s: %d files' % (out, len(files)))
    for f in files:
        print('  %-16s %7d bytes' % (f, os.path.getsize(os.path.join(out, f))))

if __name__ == '__main__':
    a = sys.argv[1:]
    if not a: sys.exit(__doc__)
    main(a[0], a[a.index('--out') + 1] if '--out' in a else '.')
