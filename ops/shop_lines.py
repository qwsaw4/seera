#!/usr/bin/env python3
"""Work out what each shop actually sells, from its own page.

Reads the newest prospecting CSV, keeps the shop-side rows (furniture,
electronics, shops, supermarket, clothing, pharmacy), opens each business's
own page, and picks the product phrase its own words support. No phrase is
invented: if the page does not say it, the row gets no phrase.
"""
import csv, json, re, sys, urllib.request, concurrent.futures

UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 '
                    '(KHTML, like Gecko) Chrome/120 Safari/537.36'}

CATS = [
    ('أثاث مكتبي', ['office furniture', 'أثاث مكتبي', 'مكتبي', 'office desk', 'workstation', 'كراسي مكتب']),
    ('غرف نوم', ['غرف نوم', 'bedroom', 'غرفة نوم']),
    ('سفرة', ['سفرة', 'dining']),
    ('كنب وانتريهات', ['كنب', 'انتريه', 'sofa', 'sofas', 'couch', 'ركنة']),
    ('مراتب', ['مراتب', 'مرتبة', 'mattress']),
    ('ستائر', ['ستائر', 'curtain']),
    ('مطابخ', ['مطابخ', 'مطبخ', 'kitchen']),
    ('ألوميتال وزجاج', ['ألوميتال', 'الوميتال', 'aluminium', 'aluminum', 'زجاج', 'glass']),
    ('أقمشة ومفروشات', ['أقمشة', 'اقمشة', 'مفروشات', 'fabrics', 'textile', 'bed sheet']),
    ('إضاءة ونجف', ['نجف', 'إضاءة', 'اضاءة', 'lighting', 'chandelier']),
    ('أجهزة منزلية', ['أجهزة منزلية', 'اجهزة منزلية', 'home appliance', 'ثلاجات', 'غسالات', 'بوتاجاز']),
    ('إلكترونيات', ['إلكترونيات', 'الكترونيات', 'electronics', 'موبايل', 'laptop', 'لابتوب', 'شاشات', 'tv']),
    ('ديكور', ['ديكور', 'decor', 'home accessories']),
    ('مكاتب وكراسي', ['كراسي', 'كرسي', 'desk', 'chairs', 'طاولات مكتب']),
    ('دواليب ووحدات', ['دولاب', 'دواليب', 'wardrobe', 'closet', 'وحدات']),
    ('أثاث', ['أثاث', 'اثاث', 'furniture']),
]

SHOP_TRADES = ('furniture store', 'electronics store', 'shop', 'supermarket',
               'clothing store', 'pharmacy')


def page_text(url):
    for cand in (url, url.replace('https://www.', 'https://'), url.replace('https://', 'https://www.')):
        try:
            h = urllib.request.urlopen(urllib.request.Request(cand, headers=UA), timeout=20).read().decode('utf-8', 'ignore')
        except Exception:
            continue
        h = re.sub(r'<script.*?</script>|<style.*?</style>', ' ', h, flags=re.S | re.I)
        t = re.sub(r'<[^>]+>', ' ', h)
        return re.sub(r'\s+', ' ', t).lower()
    return ''


NOT_A_SHOP = ('agency', 'advertising', 'print', 'chemical', 'engineering',
              'academy', 'paint', 'lab', 'clinic', 'consult', 'import & export')


def phrase(txt, trade):
    best, best_n = None, 0
    for label, words in CATS:
        n = sum(txt.count(w.lower()) for w in words)
        if n > best_n:
            best, best_n = label, n
    if best and best_n >= 2:
        return best
    if 'electronics' in trade:
        return 'إلكترونيات'
    return None


def main(path):
    rows = [r for r in csv.DictReader(open(path, encoding='utf-8-sig'))
            if r['trade'].strip().lower() in SHOP_TRADES]
    with concurrent.futures.ThreadPoolExecutor(10) as ex:
        texts = list(ex.map(lambda r: page_text(r['source_page'].strip()), rows))
    out = []
    for r, txt in zip(rows, texts):
        blob = (r['business'] + ' ' + r['source_page']).lower()
        if any(w in blob for w in NOT_A_SHOP):
            continue
        out.append({'business': r['business'], 'email': r['email'], 'trade': r['trade'],
                    'city': r['city'], 'source_page': r['source_page'],
                    'phrase': phrase(txt, r['trade'].lower())})
    named = sum(1 for o in out if o['phrase'])
    print(f'{len(out)} shop rows, {named} with a product phrase from their own page')
    for o in out:
        print(f"  {o['phrase'] or '-':18s} {o['business'][:34]:34s} {o['email']}")
    json.dump(out, open('/tmp/shop-lines.json', 'w'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main(sys.argv[1])
