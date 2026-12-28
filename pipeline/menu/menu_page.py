#!/usr/bin/env python3
"""The web page, the QR and the card, from one seera.menu/1 brief.

The print sheet is the designer's (menu_build.py). This reads the same JSON and
never re-defines a price, a size label or a section order: it prints what the brief says.

  python3 menu_page.py brief.json --out <dir>       write <dir>/index.html
  python3 menu_page.py brief.json --check <page>    compare against an existing page
"""
import html, json, os, re, sys, unicodedata

TMPL = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'look-a.html.tmpl')
# THE GREY RULE for every menu page. Two greys, each with one job, and no third:
#   #757575 (4.61:1)  small secondary text: a dish description, an index count
#   #595959 (7.00:1)  the currency label, which is bold and alone on its line
# A third grey (#8a8378, 3.75:1) lived in this file for months after the lines it styled were gone.
# A dead token is not harmless: it gets picked up months later on another page and nobody knows why.
SECONDARY = '#757575'

LOOKS = {'a': {'theme': '#f5ecde'}, 'b': {'theme': '#111417'}, 'ra': {'theme': '#ffffff'}}
# A client page wears the client's colours. The default look is ours, and a gift that arrives in
# Seera's terracotta reads as "they want to redesign us" before a word is read.
LOOK_CSS = {
 'ra': ("\n:root{--accent:#034EA2;--paper:#ffffff;--card:#eeeeee;--ink:#111111;--muted:#757575;"
        "--chip:#eeeeee;--rule:#e0e0e0}\n"
        ".top{border-bottom:2px solid #000}\n"
        ".mark{display:none}\n"
        ".wm{display:flex;flex-direction:column;gap:2px}\n"
        # their logo is a raster of black on white: give it white behind it, never a tinted bar
        ".lg{display:block;width:132px;height:auto;background:#fff;flex:none}\n"
        ".wm b{font-size:22px;font-weight:800;letter-spacing:.42em;line-height:1}\n"
        ".wm i{font-style:normal;font-size:10.5px;font-weight:700;letter-spacing:.34em;color:#034EA2}\n"
        # the address is long and the bar is short: let it wrap instead of running off the edge
        ".hd p{white-space:normal;font-size:9.5px;line-height:1.35;letter-spacing:.02em}\n"
        ".hd{margin-inline-start:auto;text-align:end}\n"
        # amber on white is 2.09:1, and a section heading is the navigation itself: the words go
        # dark, the amber stays as the rule under them, which is where their identity puts it
        "h2 span{background:transparent;color:#111111;padding:0;font-weight:800;font-size:19px;letter-spacing:.04em}\n"
        "h2:after{background:var(--rulec,#E6A83D);height:2px;opacity:1}\n"
        # a menu is rules on paper, not cards: 83 items in 83 boxes reads as a settings screen
        ".list{background:transparent;border:0;border-radius:0}\n"
        ".blk{height:0;border-top:1px solid var(--rule);margin:11px 15px}\n"
        ".row{padding:13px 2px;border-bottom:1px solid #e8e8e8;min-height:0}\n"
        ".row:last-child{border-bottom:0}\n"
        # eleven tabs: wrap them, because the coffee sections must be visible without a swipe
        # wrapped tabs are the whole menu at a glance, but four sticky rows would eat half the
        # screen while reading: they scroll away with the page instead
        ".tabs{flex-wrap:wrap;overflow:visible;position:static;gap:6px;padding:10px 12px}\n"
        ".tabs a{padding:8px 11px;font-size:13.5px;min-height:36px}\n"
        # the index: two columns, a rule under each line, the item count on the right
        ".curline{font-size:12px;font-weight:700;color:#595959;padding:8px 14px 2px;background:#fff}\n"
        ".idx{display:grid;grid-template-columns:1fr 1fr;gap:0 20px;padding:6px 14px 4px;"
        "border-bottom:1px solid #000;background:#fff}\n"
        ".idx a{display:flex;align-items:baseline;justify-content:space-between;gap:10px;padding:9px 0;"
        "border-bottom:1px solid #ececec;color:#111111;text-decoration:none;font-weight:700;font-size:14px}\n"
        ".idx a i{font-style:normal;font-weight:600;font-size:12px;color:var(--muted)}\n"
        # the index now carries the cheapest price in each section, not a count: with "من 140" in the
        # row, 14px wrapped two of eleven lines on a 400px screen and left the column ragged
        ".idx{gap:0 6px;padding:4px 6px 3px}\n"
        ".idx a{font-size:11px;padding:4px 0;min-height:31px;gap:4px}\n"
        ".idx a i{font-size:9px}\n"
        "@media (max-width:380px){.idx a{font-size:11px}.idx a span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}}\n"

        ".tabs.scrolls{-webkit-mask-image:none;mask-image:none}\n"

        # the price is the second thing read, not the first: smaller and lighter than the name
        ".row .p{font-size:17.5px;font-weight:600;letter-spacing:.2px}\n"
        ".row .n{font-size:17px}\n"

        ".tabs a.on{background:#272727}\n"
        # a printed menu's header does not follow you down the page, and a 124px sticky bar is 15%
        # of a phone screen that never moves. Their own site scrolls its header away too.
        ".top{position:static}\n"
        # a tapped index link lands 14px under the top edge: 12px put three of the eleven links at
        # 11.5px once the subpixel position rounded down, and the owner asked for 12-20 on every line
        "section{scroll-margin-top:14px}\n"
        "footer{border-top:2px solid #000}\n"
        "@media (min-width:760px){html{background:#ececec}"
        "body{max-width:430px;margin:26px auto;border:1px solid #dcdcdc;border-radius:20px;overflow:hidden;"
        "box-shadow:0 12px 34px rgba(0,0,0,.10)}}")
}

DROP_DASH = str.maketrans({'\u2014': '\u00b7', '\u2013': '-'})   # em dash never reaches a page
TIER_CSS = ("\n.tierh{display:flex;justify-content:flex-end;gap:14px;font-size:11px;color:var(--muted);"
            "font-weight:700;margin:-3px 0 6px}\n"
            ".tierh span{min-width:38px;text-align:center}\n"
            ".sample{background:var(--ink);color:var(--paper);font-size:11.5px;font-weight:700;"
            "text-align:center;padding:7px 12px;line-height:1.5}\n"
            ".cur{font-style:normal;font-size:11.5px;color:var(--muted);font-weight:700;letter-spacing:0}\n"
            ".row .d{display:block;font-size:11.5px;color:var(--muted);line-height:1.35}\n"
            ".row.tier{gap:10px}\n")

class BriefError(Exception): pass

def clean(s):
    return str(s).translate(DROP_DASH).strip()

def num(v):
    """Read a price the way a photographed board writes one. None means unreadable.

    A price with a fraction is kept as it was written (79.99), never rounded: rounding someone's
    price is the quietest way to be wrong. More than two decimals is still refused as unreadable."""
    if isinstance(v, bool) or v is None: return None
    if isinstance(v, int): return v
    if isinstance(v, float): return int(v) if v == int(v) else (round(v, 2) if round(v, 2) == v else None)
    s = str(v).strip()
    if not s: return None
    s = ''.join(chr(ord(c) - 0x0660 + 48) if '\u0660' <= c <= '\u0669' else
                chr(ord(c) - 0x06f0 + 48) if '\u06f0' <= c <= '\u06f9' else c for c in s)
    m = re.search(r'\d+(?:[.,]\d+)*', s)
    if not m: return None
    tok = m.group(0)
    parts = re.split(r'[.,]', tok)
    if len(parts) == 1:
        x = float(parts[0])
    else:
        # a separator with exactly three digits behind it is a thousands mark: 1.000 is a thousand
        # pounds, and reading it as one put a one-pound dish on a live menu. One or two digits is a
        # fraction, so 79.99 stays 79.99 - rounding a price is the quietest way to be wrong.
        if len(parts[-1]) == 3 and all(len(d) == 3 for d in parts[1:]):
            x = float(''.join(parts))
        elif len(parts[-1]) in (1, 2) and all(len(d) == 3 for d in parts[1:-1]):
            x = float(''.join(parts[:-1]) + '.' + parts[-1])
        else:
            return None          # not readable with confidence: the caller prints حسب الطلب
    return int(x) if x == int(x) else (round(x, 2) if round(x, 2) == x else None)

def load(path):
    b = json.load(open(path, encoding='utf-8'))
    if b.get('schema') != 'seera.menu/1':
        raise BriefError('schema is %r, this build reads seera.menu/1' % b.get('schema'))
    brand = b.get('brand') or {}
    for f in ('name_ar', 'tag_ar'):
        if not (brand.get(f) or '').strip():
            raise BriefError('brand.%s is empty: a menu without a name is not a menu' % f)
    if not b.get('sections'):
        raise BriefError('sections is empty')
    if not (brand.get('slug') or '').strip():
        raise BriefError('brand.slug is empty: the page, the QR URL and the card are named from it')
    if b.get('look', 'a') not in LOOKS:
        raise BriefError('look %r is not one of %s' % (b.get('look'), '/'.join(LOOKS)))
    return b

def normalise(b):
    """Same refusals as the print side: nothing is invented, every drop is named."""
    notes, secs = [], []
    for sec in b['sections']:
        ar = (sec.get('ar') or '').strip()
        if not ar:
            notes.append('section with no heading dropped'); continue
        rows, seen, prices = [], set(), []
        for it in sec.get('items') or []:
            if it.get('divider'):
                if rows and rows[-1].get('divider'):
                    continue
                rows.append({'divider': True}); continue
            n = (it.get('n') or '').strip()
            if not n:
                notes.append('%s: item with no name dropped' % ar); continue
            pt = (it.get('pt') or '').strip()
            raw = it.get('p')
            plist = [num(x) for x in raw] if isinstance(raw, list) else None
            p = None if plist is not None else num(raw)
            if plist is not None and any(x is None for x in plist):
                notes.append('%s: %s has a price list with a gap, dropped' % (ar, n)); continue
            if plist is None and p is None and not pt:
                rawv = it.get('p')
                if rawv is not None and str(rawv).strip() != '':
                    notes.append('%s: %s price %r is not readable, printed as حسب الطلب' % (ar, n, rawv))
                    rows.append({'n': clean(n), 'd': clean(it.get('d') or ''), 'p': None,
                                 'plist': None, 'pt': 'حسب الطلب'})
                    prices.append('حسب الطلب'); continue
                notes.append('%s: %s has no readable price, dropped' % (ar, n)); continue
            key = (n, tuple(plist) if plist is not None else p)
            if key in seen:
                notes.append('%s: %s repeated with the same price, second one dropped' % (ar, n)); continue
            seen.add(key)
            if pt:
                if plist is not None or p is not None: pass
                rows.append({'n': clean(n), 'd': clean(it.get('d') or ''), 'p': None, 'plist': None, 'pt': clean(pt)})
                prices.append(pt); continue
            rows.append({'n': clean(n), 'd': clean(it.get('d') or ''), 'p': p, 'plist': plist, 'pt': None})
            prices.append(plist if plist is not None else p)
        if not any(not r.get('divider') for r in rows):
            notes.append('%s: every item dropped, section dropped' % ar); continue
        lists = [x for x in prices if isinstance(x, list)]
        tiered, tiers = False, None
        if lists and len(lists) == len(prices) and len({len(x) for x in lists}) == 1:
            tiered = True
            tiers = [clean(t) for t in (sec.get('tiers') or [])]
            if len(tiers) != len(lists[0]):
                if sec.get('tiers'):
                    notes.append('%s: %d tier labels for %d prices, guessed labels used'
                                 % (ar, len(tiers), len(lists[0])))
                else:
                    notes.append('%s: %d unlabelled sizes, صغير / وسط / كبير used' % (ar, len(lists[0])))
                tiers = ['صغير', 'وسط', 'كبير', 'كبير جدا', 'جدا'][:len(lists[0])]
        elif lists:
            notes.append('%s: size lists of different lengths, printed inline' % ar)
        secs.append({'ar': clean(ar), 'en': clean(sec.get('en') or ''), 'rows': rows,
                     'tiered': tiered, 'tiers': tiers})
    if not secs:
        raise BriefError('every section dropped; nothing to print')
    return secs, notes

def from_price(s, pre='\u0645\u0646'):
    """What the index prints beside a section name: the cheapest real price in that section.

    It used to print the item count. Under a line that says the prices are in pounds, '15' reads
    as fifteen pounds, and the cheapest dish in that section was 85 - a wrong number on the face of
    a page a customer is paying for. A count is not a price and never belonged there.
    An item whose price is text rather than a number cannot be compared with the others, so it is
    left out of the minimum; a section with no numeric price at all carries no number, just its name.
    """
    vals = []
    for r in s['rows']:
        if r.get('divider'):
            continue
        if r['plist'] is not None:
            vals.extend(x for x in r['plist'] if x is not None)
        elif r['p'] is not None:
            vals.append(r['p'])
        elif r['pt']:
            # a size range is printed as one line, '90 - 110'. The cheapest of it is the number it
            # starts with, read off the page rather than inferred; text with no number at all
            # ('حسب الطلب') cannot be compared and is left out.
            m = re.match(r'\s*(\d+(?:\.\d+)?)', r['pt'])
            if m:
                vals.append(float(m.group(1)))
    if not vals:
        return ''
    return '<i>%s %s</i>' % (pre, esc(money(min(vals))))


def money(p):
    """A price is printed as it was written: 79.99 stays 79.99. Rounding a price to 79 is the
    quietest way to lie to a shop owner, and the print side never did it."""
    if isinstance(p, str): return p
    f = float(p)
    return str(int(f)) if f == int(f) else ('%.2f' % f).rstrip('0').rstrip('.')

def esc(s):
    return (s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;'))

def render(b, secs):
    br, foot, qr = b['brand'], b.get('footer') or {}, b.get('qr') or {}
    cur = clean(b.get('currency') or 'جنيه')
    name, tag = clean(br['name_ar']), clean(br['tag_ar'])
    latin = ' · '.join([x for x in (clean(br.get('name_lat') or ''), clean(br.get('est') or '')) if x])
    hours = clean(foot.get('hours') or '')
    mark = name[:1]
    o = []
    sample = (b.get('sample') or {}).get('line')
    if sample:
        o.append('<div class="sample">%s</div>\n' % esc(clean(sample)))
    # a client's own logo beats any mark we can make for them: ours would be a copy, and a copy is
    # the one thing a shop owner recognises instantly as not his
    logo = (br.get('logo') or '').strip()
    wm = '' if logo else (br.get('wordmark') or '').strip()
    if logo:
        lw = int(br.get('logo_w') or 132)
        lh = int(br.get('logo_h') or round(lw * 456 / 600))
        lead = ('<img class="lg" src="%s" alt="%s" width="%d" height="%d" style="width:%dpx;height:auto">'
                % (esc(logo), esc(name), lw, lh, lw))
    elif wm:
        lead = '<span class="wm"><b>%s</b><i>%s</i></span>' % (esc(clean(wm)), esc(clean(br.get('wordmark_sub') or '')))
    else:
        lead = '<span class="mark">%s</span>' % esc(mark)
    # a wordmark already says the name: printing it twice in the same bar reads as a mistake
    h1 = '' if (wm or logo) else '<h1>%s</h1>\n    ' % esc(name)
    o.append('<header class="top">\n  %s\n  <div class="hd">\n    %s<p>%s</p>\n  </div>\n  %s\n</header>\n' %
             (lead, h1, esc(tag if (wm or logo) else latin),
              '<span class="open">%s</span>' % esc(hours) if hours else ''))
    cnote = clean(str(b.get('currency_note') or ''))
    if cnote: o.append('<p class="curline">%s</p>\n' % esc(cnote))
    lbl = 'Menu sections' if (b.get('dir') or '').strip() == 'ltr' else 'أقسام القائمة'
    pre = 'from' if (b.get('dir') or '').strip() == 'ltr' else 'من'
    if b.get('tabs') is False:
        # a sticky bar of eleven tabs on a phone is a third of the screen doing nothing while you
        # read, and it hides the coffee. An index at the top is what a printed menu does instead:
        # it shows the whole shape of the menu once, then scrolls away.
        o.append('<nav class="idx" aria-label="%s">\n' % lbl)
        for i, s in enumerate(secs):
            o.append('  <a href="#s%d"><span>%s</span>%s</a>\n' % (i + 1, esc(s['ar']), from_price(s, pre)))
    else:
        o.append('<nav class="tabs" aria-label="%s">\n' % lbl)
        for i, s in enumerate(secs):
            o.append('  <a href="#s%d">%s</a>\n' % (i + 1, esc(s['ar'])))
    o.append('</nav>\n\n<main>\n')
    if not (wm or logo): o.append('  <p class="intro">%s</p>\n' % esc(tag))
    for i, s in enumerate(secs):
        cur_html = '' if b.get('currency_note') else '<em class="cur">%s</em>' % esc(cur)
        o.append('\n  <section id="s%d">\n    <h2><span>%s</span>%s</h2>\n'
                 % (i + 1, esc(s['ar']), cur_html))
        if s['tiered']:
            o.append('    <div class="tierh">%s</div>\n' %
                     ''.join('<span>%s</span>' % esc(t) for t in s['tiers']))
        o.append('    <div class="list">\n')
        for r in s['rows']:
            if r.get('divider'):
                o.append('      <div class="blk" role="separator"></div>\n'); continue
            dd = r['d'] or ''
            if dd.rstrip().endswith(('...', '\u2026')):
                dd = ''      # a description the source cut is a stub, not a description
            d = '<span class="d">%s</span>' % esc(dd) if dd else ''
            if s['tiered']:
                o.append('      <div class="row tier"><span class="n">%s%s</span></div>\n' % (esc(r['n']), d))
            elif r.get('pt'):
                o.append('      <div class="row"><span class="n">%s%s</span><span class="p">%s</span></div>\n'
                         % (esc(r['n']), d, esc(r['pt'])))
            elif r['plist'] is not None:
                o.append('      <div class="row"><span class="n">%s%s</span><span class="p">%s</span></div>\n'
                         % (esc(r['n']), d, ' / '.join(money(x) for x in r['plist'])))
            else:
                o.append('      <div class="row"><span class="n">%s%s</span><span class="p">%s</span></div>\n'
                         % (esc(r['n']), d, money(r['p'])))
        while o and o[-1].lstrip().startswith('<div class="blk"'):
            o.pop()
        o.append('    </div>\n  </section>\n')
    addr = clean(foot.get('address') or '')
    addr2 = clean(foot.get('address2') or '')
    phone = clean(foot.get('phone') or '')
    line2 = ' · '.join([x for x in (addr, addr2, hours) if x])
    if phone:
        digits = re.sub(r'[^0-9+]', '', phone)
        # an Egyptian number written the way the shop writes it still has to dial from anywhere
        if digits.startswith('0'): digits = '+20' + digits[1:]
        # a phone number in a footer is the one thing a reader taps from a phone: it has to look
        # like a link. color:inherit and no underline made it look like the address line above it.
        line2 += ('<br><a class="tel" href="tel:%s" style="color:var(--accent);text-decoration:underline;'
                  'text-underline-offset:3px;font-weight:700;display:inline-block;padding:4px 2px">%s</a>'
                  % (digits, esc(phone)))
    fine = clean(foot.get('fine') or '')
    notes = [clean(x) for x in (b.get('notes') or []) if str(x).strip()]
    if notes:
        o.append('\n  <div class="notes">\n')
        for nline in notes:
            o.append('    <p class="note">%s</p>\n' % esc(nline))
        o.append('  </div>\n')
    credit = clean(str(b.get('credit') or ''))
    head_line = esc(name) if (foot.get('tag') is False) else '%s · %s' % (esc(name), esc(tag))
    o.append('\n  <footer>\n    <b>%s</b><br>\n    %s\n    %s\n    %s\n  </footer>\n</main>\n' %
             (head_line, line2 if phone else esc(line2),
              '<span class="seera">%s</span>' % esc(fine) if fine else '',
              '<span class="seera">%s</span>' % esc(credit) if credit else ''))
    return ''.join(o)

def build(brief_path, out_dir):
    b = load(brief_path)
    secs, notes = normalise(b)
    tmpl = open(TMPL, encoding='utf-8').read().replace('</style>', TIER_CSS + '</style>', 1)
    name, tag = clean(b['brand']['name_ar']), clean(b['brand']['tag_ar'])
    lang = clean(str(b.get('lang') or 'ar')).strip() or 'ar'
    direction = clean(str(b.get('dir') or ('ltr' if lang.lower().startswith('en') else 'rtl'))).strip()
    if direction not in ('ltr', 'rtl'): raise BriefError('dir is %r, not ltr or rtl' % direction)
    latin_first = direction == 'ltr'
    title = ('%s · Menu' if latin_first else '%s · القائمة') % name
    desc = '%s: %s' % (name, (', ' if latin_first else '، ').join(s['ar'] for s in secs))
    if latin_first:
        tmpl = (tmpl.replace('"SF Arabic","Geeza Pro","Segoe UI",system-ui,-apple-system,"Noto Naskh Arabic",Tahoma,sans-serif',
                             '"Segoe UI",system-ui,-apple-system,"SF Arabic","Geeza Pro","Noto Naskh Arabic",Tahoma,sans-serif')
                    .replace('linear-gradient(to left,#000', 'linear-gradient(to right,#000'))
    tmpl = tmpl.replace('{{LANG}}', esc(lang)).replace('{{DIR}}', direction)
    robots = '<meta name="robots" content="noindex">' if b.get('noindex') else ''
    look = (b.get('look') or 'a').strip()
    if look in LOOK_CSS: tmpl = tmpl.replace('</style>', LOOK_CSS[look] + '</style>', 1)
    # a page that needs a nudge the shared look cannot give carries it in its own brief: one
    # shop's logo size or index density is not a reason to move four accepted pages
    own_css = str(b.get('css') or '').strip()
    if own_css: tmpl = tmpl.replace('</style>', own_css + '</style>', 1)
    # a client page wears the client's colour: the accent is the brief's, never borrowed from the
    # last client whose page used the same look
    accent = (b['brand'].get('accent') or '').strip()
    if accent:
        if not re.match(r'^#[0-9a-fA-F]{6}$', accent): raise BriefError('brand.accent is not a hex colour: %r' % accent)
        rulec = (b['brand'].get('rule') or '').strip()
        if rulec and not re.match(r'^#[0-9a-fA-F]{6}$', rulec): raise BriefError('brand.rule is not a hex colour: %r' % rulec)
        tmpl = tmpl.replace('</style>', ':root{--accent:%s%s}</style>'
                            % (accent, ';--rulec:' + rulec if rulec else ''), 1)
    html = (tmpl.replace('{{TITLE}}', esc(title)).replace('{{DESC}}', esc(desc)).replace('{{ROBOTS}}', robots)
                .replace('{{THEME}}', LOOKS.get(look, LOOKS['a'])['theme'])
                .replace('{{BODY}}', render(b, secs)))
    assert '{{' not in html, 'unrendered token'
    assert '\u2014' not in html, 'em dash in generated page'
    os.makedirs(out_dir, exist_ok=True)
    p = os.path.join(out_dir, 'index.html')
    open(p, 'w', encoding='utf-8').write(html)
    return p, secs, notes

def read_page(path):
    """Sections, items and prices as a page actually prints them."""
    s = open(path, encoding='utf-8').read()
    out = []
    for body in re.findall(r'<section id="[^"]*">(.*?)</section>', s, re.S):
        head = re.search(r'<h2><span>(.*?)</span>', body, re.S)
        # the description sits inside the name's span: strip it first, or every described item
        # reads as name-plus-description and the check reports a difference that is not there
        body = re.sub(r'<span class="d">.*?</span>', '', body, flags=re.S)
        items = re.findall(r'<span class="n">(.*?)(?:</span>)', body, re.S)
        items = [html.unescape(re.sub(r'<[^>]+>', ' ', x)).strip() for x in items]
        prices = [re.sub(r'<small>.*?</small>', '', x, flags=re.S).strip()
                  for x in re.findall(r'<span class="p">(.*?)</span>', body, re.S)]
        out.append({'ar': head.group(1).strip() if head else '', 'items': items, 'prices': prices})
    return out

def check(brief_path, page_path):
    b = load(brief_path)
    secs, notes = normalise(b)
    want = [{'ar': s['ar'],
             'items': [r['n'] for r in s['rows'] if not r.get('divider')],
             'prices': ([] if s['tiered'] else
                        [r['pt'] if r.get('pt') else
                         (' / '.join(money(x) for x in r['plist']) if r['plist'] is not None else money(r['p']))
                         for r in s['rows'] if not r.get('divider')])} for s in secs]
    got = read_page(page_path)
    ok = True
    if len(want) != len(got):
        print('FAIL sections: brief %d, page %d' % (len(want), len(got))); ok = False
    for w, g in zip(want, got):
        if w['ar'] != g['ar']:
            print('FAIL heading: %r vs %r' % (w['ar'], g['ar'])); ok = False
        if w['items'] != g['items']:
            print('FAIL items in %s:\n  brief %s\n  page  %s' % (w['ar'], w['items'], g['items'])); ok = False
        if w['prices'] and w['prices'] != g['prices']:
            print('FAIL prices in %s:\n  brief %s\n  page  %s' % (w['ar'], w['prices'], g['prices'])); ok = False
    n_items = sum(sum(1 for r in s['rows'] if not r.get('divider')) for s in secs)
    n_items = n_items if secs else 0
    print('%s: %d sections, %d items, %d priced rows' %
          ('PASS' if ok else 'FAIL', len(want), n_items, sum(len(s['prices']) for s in want)))
    for n in notes: print('note: %s' % n)
    return 0 if ok else 1

if __name__ == '__main__':
    a = sys.argv[1:]
    if not a: sys.exit(__doc__)
    if '--check' in a:
        sys.exit(check(a[0], a[a.index('--check') + 1]))
    out = a[a.index('--out') + 1] if '--out' in a else '.'
    p, secs, notes = build(a[0], out)
    print('wrote %s  %d sections  %d items  %d bytes' %
          (p, len(secs), sum(sum(1 for r in s['rows'] if not r.get('divider')) for s in secs),
           os.path.getsize(p)))
    for n in notes: print('note: %s' % n)
