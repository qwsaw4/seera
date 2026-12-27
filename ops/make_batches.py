#!/usr/bin/env python3
"""Build outreach batches from the master prospect file.

Every address is checked first: role inbox on a business domain, not already
emailed, not marked do-not-contact, and its domain must have live mail records.
Each row is mapped to one of the three buyer pages by trade; trades with no page
are held out. The first line of the email names the business, but only when the
name can be read off the business's own site; otherwise the line is dropped.

Usage: python3 ops/make_batches.py
Writes ops/email-batch-<trade>-<n>.md and ops/email-batch-hold.md.
"""
import csv, glob, json, re, urllib.request, concurrent.futures, sys

MASTER = 'ops/prospects-email-master.csv'
UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 '
                    '(KHTML, like Gecko) Chrome/120 Safari/537.36'}
ROLE = {'info', 'hello', 'contact', 'admin', 'secretary', 'reception', 'office',
        'clinic', 'sales', 'hi', 'mail', 'support', 'contactus', 'customercare',
        'customer.service', 'reservation', 'reservations', 'bookings', 'appointments'}

TRADE_WORDS = [
    ('clinic', ['عياد', 'clinic', 'dental', 'أسنان', 'اسنان', 'مستشفى', 'hospital',
                'radiology', 'lab', 'ent clinic', 'fertility', 'dermatolog',
                'orthodontic', 'medical', 'physio']),
    ('gym', ['جيم', 'gym', 'fitness', 'club', 'سبا', 'spa', 'yoga', 'pilates']),
    ('store', ['محل', 'store', 'shop', 'market', 'supermarket', 'pharmacy', 'صيدل',
               'optical', 'jewel', 'ذهب', 'retail', 'supply', 'boutique', 'furniture']),
]

BODY = {
    'clinic': (
        'مواعيدك وفلوس مرضاك والإيصالات في مكان واحد على الموبايل اللي في جيبك، '
        'وإيصال مطبوع باسم عيادتك ورقمه، ومكتوب فيه السعر شامل الضريبة ولا لأ.\n'
        'السعر ٢٥٠٠ جنيه مرة واحدة للعيادة، وبيانات مرضاك على جهازك مش على سيرفر حد تاني، '
        'ومعاها تدريب ساعة ودعم شهر، وملف بمرضاك تجهزه وتدخله بـ استيراد نسخة.',
        ['مواعيدك وفلوس مرضاك في مكان واحد', 'العيادة على الموبايل، وإيصال مطبوع',
         '٢٥٠٠ جنيه مرة واحدة، وإيصال باسم عيادتك']),
    'gym': (
        'اشتراكات أعضائك وفلوسهم والإيصالات في مكان واحد على الموبايل اللي في جيبك، '
        'وإيصال مطبوع باسم جيمك ورقمه، ومكتوب فيه السعر شامل الضريبة ولا لأ.\n'
        'السعر ٢٥٠٠ جنيه مرة واحدة للجيم، وبيانات أعضائك على جهازك مش على سيرفر حد تاني، '
        'ومعاها تدريب ساعة ودعم شهر، وملف بأعضائك تجهزه وتدخله بـ استيراد نسخة.',
        ['اشتراكات أعضائك وفلوسهم في مكان واحد', 'الجيم على الموبايل، وإيصال مطبوع',
         '٢٥٠٠ جنيه مرة واحدة، وإيصال باسم جيمك']),
    'store': (
        'بضاعتك وفواتيرك والدرج في مكان واحد على الموبايل اللي في جيبك، '
        'وإيصال مطبوع باسم محلك ورقمه، ومكتوب فيه السعر شامل الضريبة ولا لأ.\n'
        'السعر ٢٥٠٠ جنيه مرة واحدة للمحل، وبياناتك على جهازك مش على سيرفر حد تاني، '
        'ومعاها تدريب ساعة ودعم شهر، وملف بعملائك تجهزه وتدخله بـ استيراد نسخة.',
        ['البضاعة والفواتير في مكان واحد', 'المحل على الموبايل، وإيصال مطبوع',
         '٢٥٠٠ جنيه مرة واحدة، وإيصال باسم محلك']),
}
LINK = 'دي صفحة فيها السعر والشاشات: [رابط الصفحة]'
FOOTER = ('—\nعبدالرحمن — سيرة، خدمات برمجة ومواقع.\n'
          'على الواتساب أو بالتليفون: 01030162567 — abdelrahman086r@gmail.com\n'
          'الرسالة دي رسالة تسويقية لخدمة بنقدمها. لو مش عايز تستلم مننا تاني، '
          'رد بكلمة «إلغاء» وهنوقف فورًا ونهائيًا.')


def classify(row):
    t = (row['trade'] + ' ' + row['trade_category']).lower()
    for trade, words in TRADE_WORDS:
        if any(w in t for w in words):
            return trade
    return None


def mx_ok(addr):
    d = addr.split('@')[1]
    try:
        r = json.load(urllib.request.urlopen(
            f'https://dns.google/resolve?name={d}&type=MX', timeout=15))
        ans = [a['data'] for a in (r.get('Answer') or [])]
        return bool(r.get('Status') == 0 and [a for a in ans if a.split()[-1].rstrip('.') != ''])
    except Exception:
        return False


def site_name(row):
    """The business's name as its own site writes it, or None."""
    url = (row['source_page'] or '').strip()
    if not url:
        return None
    try:
        h = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=20).read().decode('utf-8', 'ignore')
    except Exception:
        return None
    txt = re.sub(r'<[^>]+>', ' ', h)
    txt = re.sub(r'\s+', ' ', txt).lower()
    og = re.search(r'og:site_name"\s+content="([^"]+)"', h)
    title = re.search(r'<title[^>]*>(.*?)</title>', h, re.S | re.I)
    master = row['business'].strip()
    toks = [w for w in re.split(r'[\s\-–&|,()]+', master.lower()) if len(w) > 3]
    on_site = any(w in txt for w in toks) if toks else False
    if og and og.group(1).strip():
        return og.group(1).strip()
    if title and on_site:
        seg = re.split(r'\s*[|–\-—:]\s*', title.group(1).strip())[0].strip()
        return seg or None
    if on_site:
        return master
    return None


GENERIC = re.compile(r'^(showroom|clinic|shop|store|gym|restaurant|cafe|salon|center|centre) (in|at|near)\b', re.I)


def block(n, row, trade, name):
    body, subjects = BODY[trade]
    label = row['business'].strip()
    if name and (GENERIC.match(label) or len(label) > 42):
        label = name
    subject = f"{label} — {subjects[(n - 1) % len(subjects)]}"
    first = f"شفت {name}.\n" if name else ''
    return (f"## {n}. {row['business'].strip()} ({row['trade']}, {row['town'].strip() or 'Egypt'})\n\n"
            f"To: {row['email'].strip()}\n\nSubject: {subject}\n\n```\n"
            f"أهلاً، أنا عبدالرحمن من سيرا.\n{first}{body}\n{LINK}\n"
            f"لو مش مناسب ليكم رد بكلمة \"إلغاء\" ومش هبعت تاني.\n\n{FOOTER}\n```\n")


def main():
    rows = list(csv.DictReader(open(MASTER, encoding='utf-8-sig')))
    sent = set()
    try:
        sent = {l.strip().lower() for l in open('/tmp/sent-to.txt') if l.strip()}
    except FileNotFoundError:
        pass
    batched = set()
    for f in glob.glob('ops/email-batch-*.md'):
        for line in open(f, encoding='utf-8'):
            if line.startswith('To: '):
                batched.add(line[4:].strip().lower())
    cand, held = [], []
    for r in rows:
        e = r['email'].strip()
        if (r['already_emailed'] or '').lower() in ('yes', 'true', '1'):
            continue
        if (r['do_not_contact'] or '').lower() in ('yes', 'true', '1'):
            continue
        if e.lower() in sent or re.search(r'@(gmail|hotmail|yahoo|outlook|icloud)\.', e.lower()):
            continue
        if e.lower() in batched:
            continue
        if e.split('@')[0].lower() not in ROLE:
            continue
        trade = classify(r)
        if not trade:
            held.append(r)
            continue
        cand.append((trade, r))
    with concurrent.futures.ThreadPoolExecutor(12) as ex:
        ok = dict(zip([r['email'] for _, r in cand],
                      ex.map(lambda t: mx_ok(t[1]['email'].strip()), cand)))
    cand = [(t, r) for t, r in cand if ok.get(r['email'])]
    print(f'live candidates: {len(cand)}  held (no page for the trade): {len(held)}')
    for trade in ('clinic', 'gym', 'store'):
        print(' ', trade, sum(1 for t, _ in cand if t == trade))
    with concurrent.futures.ThreadPoolExecutor(8) as ex:
        names = dict(zip([r['email'] for _, r in cand],
                         ex.map(lambda t: site_name(t[1]), cand)))
    for f in glob.glob('ops/email-batch-*.md'):
        if re.search(r'email-batch-(clinic|gym|store)-\d+\.md$', f):
            continue
        print('leaving', f)
    out = {}
    for trade in ('clinic', 'gym', 'store'):
        group = [(r, names.get(r['email'])) for t, r in cand if t == trade]
        existing = [int(m.group(1)) for f in glob.glob(f'ops/email-batch-{trade}-*.md')
                    for m in [re.search(rf'email-batch-{trade}-(\d+)\.md$', f)] if m]
        first = (max(existing) + 1) if existing else 1
        for i in range(0, len(group), 20):
            part = group[i:i + 20]
            path = f'ops/email-batch-{trade}-{first + i // 20}.md'
            head = (f'# {trade} batch — copy from the buyer page /buy/{trade}/\n\n'
                    f'The link is a placeholder on purpose: no message goes out until the page is '
                    f'live with the corrected sentence and I have clicked it.\n\n')
            body = ''.join(block(n, r, trade, nm) for n, (r, nm) in enumerate(part, 1))
            open(path, 'w', encoding='utf-8').write(head + body)
            out[path] = (len(part), sum(1 for _, nm in part if nm))
    for p, (n, named) in sorted(out.items()):
        print(f'{p}: {n} messages, {named} with the business named in the first line')
    if held:
        with open('ops/email-batch-hold.md', 'w', encoding='utf-8') as fh:
            fh.write('# Held: trades with no buyer page\n\nNo copy is written for these. '
                     'A restaurant, a shipping company or a print shop has no page to land on, '
                     'so they wait until one exists.\n\n')
            for r in held:
                fh.write(f"- {r['business'].strip()} ({r['trade']}) — {r['email'].strip()}\n")
        print('held rows written to ops/email-batch-hold.md:', len(held))


if __name__ == '__main__':
    main()
