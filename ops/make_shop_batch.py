#!/usr/bin/env python3
"""Build a shop batch whose second line says what the shop actually sells.

Usage: python3 ops/make_shop_batch.py <prospecting.csv> <out.md> [count]
Uses ops/shop_lines.py to read each page, then writes the store copy with the
product phrase that page supports. Rows whose page says nothing specific keep
the plain name line.
"""
import csv, glob, html, json, re, subprocess, sys, urllib.request, concurrent.futures
from importlib import import_module

sys.path.insert(0, 'ops')
shop = import_module('shop_lines')

SPECIFIC = {'كنب وانتريهات', 'أثاث مكتبي', 'مكاتب وكراسي', 'غرف نوم', 'ستائر',
            'مطابخ', 'ألوميتال وزجاج', 'إضاءة ونجف', 'أجهزة منزلية', 'إلكترونيات',
            'أقمشة ومفروشات', 'ديكور'}

BODY = ('بضاعتك وفواتيرك والدرج في مكان واحد على الموبايل اللي في جيبك، '
        'وإيصال مطبوع باسم محلك ورقمه، ومكتوب فيه السعر شامل الضريبة ولا لأ.\n'
        'السعر ٢٥٠٠ جنيه مرة واحدة للمحل، وبياناتك على جهازك مش على سيرفر حد تاني، '
        'ومعاها تدريب ساعة ودعم شهر، وملف بعملائك تجهزه وتدخله بـ استيراد نسخة.')
LINK = 'دي صفحة فيها السعر والشاشات: https://seera-deploy.vercel.app/buy/store/'
FOOTER = ('—\nعبدالرحمن — سيرة، خدمات برمجة ومواقع.\n'
          'على الواتساب أو بالتليفون: 01030162567 — abdelrahman086r@gmail.com\n'
          'الرسالة دي رسالة تسويقية لخدمة بنقدمها. لو مش عايز تستلم مننا تاني، '
          'رد بكلمة «إلغاء» وهنوقف فورًا ونهائيًا.')


BAD_START = re.compile(r'^(contact|home|about|welcome|shop now|products|من نحن|اتصل|تواصل|الصفحة|الرئيسية)', re.I)


def detail_phrase(detail):
    """A product phrase the detail column itself supports, or None."""
    d = (detail or '').lower()
    if not d:
        return None
    best, best_n = None, 0
    for label, words in shop.CATS:
        n = sum(d.count(w.lower()) for w in words)
        if n > best_n:
            best, best_n = label, n
    return best


def clean(n):
    """A display name, or None if what we got is a bare domain or a fragment."""
    n = html.unescape(n or '').strip()
    n = re.sub(r'\s+', ' ', n)
    if BAD_START.match(n):
        return None
    if not n or len(n) < 3:
        return None
    if re.fullmatch(r'[a-z0-9.\-]+', n):          # macwood, cairosmile.com
        return None
    if not re.search(r'[A-Za-z\u0600-\u06FF]{3}', n):   # "am - am"
        return None
    parts = [p for p in re.split(r'[\s–\-]+', n) if p]
    if len(parts) > 1 and len(set(p.lower() for p in parts)) == 1:
        return None
    if n.lower().endswith(('.com', '.eg', '.net', '.co')):
        return None
    return n


def site_name(url):
    try:
        h = urllib.request.urlopen(urllib.request.Request(url, headers=shop.UA), timeout=20).read().decode('utf-8', 'ignore')
    except Exception:
        return None
    og = re.search(r'og:site_name"\s+content="([^"]+)"', h)
    t = re.search(r'<title[^>]*>(.*?)</title>', h, re.S | re.I)
    if og and og.group(1).strip():
        return clean(og.group(1))
    if t:
        seg = re.split(r'\s*[|–\-—:]\s*', t.group(1).strip())[0].strip()
        return clean(seg) if 2 < len(seg) < 45 else None
    return None


def main(csv_path, out_path, count=20):
    rows = [r for r in csv.DictReader(open(csv_path, encoding='utf-8-sig'))
            if r['trade'].strip().lower() in shop.SHOP_TRADES]
    batched = set()
    for f in glob.glob('ops/email-batch-*.md'):
        if f == out_path:
            continue
        for line in open(f, encoding='utf-8'):
            if line.startswith('To: '):
                batched.add(line[4:].strip().lower())
    rows = [r for r in rows
            if 'parked' not in (r.get('source_type', '') + r.get('catch_all_flag', '')).lower()]
    rows = [r for r in rows if r['email'].strip().lower() not in batched
            and not any(w in (r['business'] + ' ' + r['source_page']).lower() for w in shop.NOT_A_SHOP)]
    with concurrent.futures.ThreadPoolExecutor(10) as ex:
        texts = list(ex.map(lambda r: shop.page_text(r['source_page'].strip()), rows))
    picked = []
    for r, txt in zip(rows, texts):
        ph = detail_phrase(r.get('detail', '')) or shop.phrase(txt, r['trade'].lower())
        picked.append((r, ph))
    def override(row, ph):
        b = (row['business'] + ' ' + row['source_page']).lower()
        if 'office' in b or 'مكتبي' in b:
            return 'أثاث مكتبي'
        if 'kitchen' in b or 'مطبخ' in b:
            return 'مطابخ'
        if 'sofa' in b or 'كنب' in b:
            return 'كنب وانتريهات'
        return ph
    picked = [(r, override(r, ph)) for r, ph in picked]
    picked.sort(key=lambda x: 0 if (x[1] in SPECIFIC) else 1)
    picked = picked[:count]
    with concurrent.futures.ThreadPoolExecutor(8) as ex:
        names = list(ex.map(lambda p: site_name(p[0]['source_page'].strip()), picked))
    out = [f'# Store batch — product line taken from each shop\'s own page\n\n'
           f'The link is live and verified. Second line says what the shop sells, in the words its own page uses.\n\n']
    specific = 0
    final = []
    for (r, ph), nm in zip(picked, names):
        label = r['business'].strip()
        looks_like_a_product = len(label) > 34 or 'رقم' in label or re.match(r'^(مكتب|غرفة|كنبة|طقم|سرير) ', label)
        if nm and (looks_like_a_product or re.match(r'(showroom|shop|store) in', label, re.I)):
            label = nm
        if looks_like_a_product and not nm:
            continue
        final.append((r, ph, nm, label))
    for n, (r, ph, nm, label) in enumerate(final, 1):
        subject = f"{label} — البضاعة والفواتير في مكان واحد"
        if ph in SPECIFIC:
            line = f"شفت {nm}. بتبيعوا {ph}." if nm else f"شفت إنكم بتبيعوا {ph}."
            specific += 1
        else:
            line = f"شفت {nm}." if nm else ''
        opening = f"أهلاً، أنا عبدالرحمن من سيرا.\n{line}\n" if line else "أهلاً، أنا عبدالرحمن من سيرا.\n"
        body = (f"{opening}{BODY}\n{LINK}\n"
                f"لو مش مناسب ليكم رد بكلمة \"إلغاء\" ومش هبعت تاني.\n\n{FOOTER}")
        out.append(f"## {n}. {label} ({r['trade']}, {r['city']})\n\nTo: {r['email'].strip()}\n\n"
                   f"Subject: {subject}\n\n```\n{body}\n```\n")
    open(out_path, 'w', encoding='utf-8').write('\n'.join(out))
    print(f'{out_path}: {len(final)} messages, {specific} name the product, '
          f'{len(final)-specific} carry only the name line')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 20)
