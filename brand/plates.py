# -*- coding: utf-8 -*-
"""Ten product plates, one hand. Light from the top-left, one shadow, one baseline."""
INK = "#1C1A17"
W = 400
BASE = 332.0

def shadow(rx=86, cx=200):
    return f'<ellipse cx="{cx+7}" cy="{BASE+2}" rx="{rx}" ry="9" fill="rgba(28,26,23,.11)"/>'

def _glass(x0, x1, ytop, ybot, taper, drink, fill_y, straw=None, garnish=None):
    s = [shadow((x1 - x0) * 0.52)]
    body = f'M{x0} {ytop} L{x1} {ytop} L{x1-taper} {ybot} L{x0+taper} {ybot} Z'
    s.append(f'<path d="{body}" fill="#FFFFFF" opacity=".62" stroke="rgba(28,26,23,.12)" stroke-width="1.4"/>')
    ly = fill_y
    liq = f'M{x0} {ly} L{x1} {ly} L{x1-taper} {ybot} L{x0+taper} {ybot} Z'
    s.append(f'<path d="{liq}" fill="{drink}"/>')
    s.append(f'<path d="M{x1-16} {ly} L{x1} {ly} L{x1-taper} {ybot} L{x1-taper-14} {ybot} Z" fill="rgba(0,0,0,.10)"/>')
    s.append(f'<path d="M{x0+10} {ytop+16} L{x0+20} {ytop+16} L{x0+taper+18} {ybot-10} L{x0+taper+8} {ybot-10} Z" fill="#FFFFFF" opacity=".55"/>')
    s.append(f'<ellipse cx="{(x0+x1)/2}" cy="{ytop}" rx="{(x1-x0)/2}" ry="6" fill="#FFFFFF" opacity=".85"/>')
    s.append(f'<ellipse cx="{(x0+x1)/2}" cy="{ytop}" rx="{(x1-x0)/2-5}" ry="4" fill="{drink}" opacity=".55"/>')
    if straw: s.append(straw)
    if garnish: s.append(garnish)
    return "".join(s)

def juice(kind):
    if kind == "orange":
        return _glass(150, 250, 128, BASE, 10, "#E07A2E", 176,
                      straw='<path d="M236 150 L258 96 L266 99 L244 154 Z" fill="#C0562F"/>',
                      garnish='<circle cx="205" cy="150" r="13" fill="#E89A3C"/><path d="M193 150 A12 12 0 0 1 217 150" fill="none" stroke="#C0562F" stroke-width="2"/>')
    if kind == "mango":
        return _glass(152, 248, 132, BASE, 9, "#E9A93B", 182,
                      straw='<path d="M164 152 L142 100 L150 96 L172 148 Z" fill="#BE731E"/>')
    if kind == "lemon":
        return _glass(154, 246, 136, BASE, 9, "#B9C46A", 186,
                      garnish='<circle cx="212" cy="150" r="11" fill="#D8E08A"/><circle cx="212" cy="150" r="11" fill="none" stroke="#8C9A3E" stroke-width="1.6"/><path d="M180 148 q10 -14 22 -6" stroke="#5E6B45" stroke-width="3" fill="none"/>')
    if kind == "season":
        return _glass(150, 250, 130, BASE, 10, "#C0463A", 180,
                      straw='<path d="M240 152 L262 100 L270 103 L248 156 Z" fill="#8E2F27"/>',
                      garnish='<circle cx="196" cy="152" r="10" fill="#E07A2E"/><circle cx="216" cy="146" r="8" fill="#B9C46A"/>')
    raise KeyError(kind)

def cup(kind):
    if kind == "espresso":
        w0, w1, top, bot = 148, 252, 206, 306
        s = [shadow(64)]
        s.append(f'<path d="M{w0} {top} L{w1} {top} L{w1-12} {bot} L{w0+12} {bot} Z" fill="#FBF7F1" stroke="rgba(28,26,23,.14)" stroke-width="1.6"/>')
        s.append(f'<path d="M{w1-28} {top+8} L{w1} {top+8} L{w1-12} {bot-6} L{w1-26} {bot-6} Z" fill="rgba(28,26,23,.09)"/>')
        s.append(f'<path d="M{w1-6} {top+26} q34 8 30 38 q-3 28 -34 30" fill="none" stroke="#FBF7F1" stroke-width="13"/>')
        s.append(f'<ellipse cx="{(w0+w1)/2}" cy="{top}" rx="{(w1-w0)/2}" ry="9" fill="#FFFFFF"/>')
        s.append(f'<ellipse cx="{(w0+w1)/2}" cy="{top+1}" rx="{(w1-w0)/2-8}" ry="6" fill="#5A3A2A"/>')
        s.append(f'<ellipse cx="{(w0+w1)/2}" cy="{bot+8}" rx="74" ry="12" fill="#F2E7D8"/>')
        return "".join(s)
    if kind == "flatwhite":
        w0, w1, top, bot = 136, 264, 190, 302
        s = [shadow(74)]
        s.append(f'<path d="M{w0} {top} L{w1} {top} L{w1-14} {bot} L{w0+14} {bot} Z" fill="#FBF7F1" stroke="rgba(28,26,23,.14)" stroke-width="1.6"/>')
        s.append(f'<path d="M{w1-34} {top+8} L{w1} {top+8} L{w1-14} {bot-6} L{w1-30} {bot-6} Z" fill="rgba(28,26,23,.09)"/>')
        s.append(f'<path d="M{w1-4} {top+30} q36 10 30 40 q-5 26 -36 26" fill="none" stroke="#FBF7F1" stroke-width="14"/>')
        s.append(f'<ellipse cx="200" cy="{top}" rx="{(w1-w0)/2}" ry="10" fill="#FFFFFF"/>')
        s.append(f'<ellipse cx="200" cy="{top+1}" rx="{(w1-w0)/2-7}" ry="7" fill="#EFE3D2"/>')
        s.append('<path d="M200 204 q-11 18 0 34 q11 -16 0 -34" fill="#C9A98A"/>')
        s.append('<path d="M186 214 q14 7 28 0" stroke="#C9A98A" stroke-width="3.4" fill="none"/>')
        s.append('<path d="M184 228 q16 7 32 0" stroke="#C9A98A" stroke-width="3.4" fill="none"/>')
        s.append(f'<ellipse cx="200" cy="{bot+8}" rx="84" ry="13" fill="#F2E7D8"/>')
        return "".join(s)
    if kind == "v60":
        s = [shadow(66)]
        s.append('<path d="M164 252 L236 252 L228 332 L172 332 Z" fill="#FFFFFF" opacity=".8" stroke="rgba(28,26,23,.14)" stroke-width="1.6"/>')
        s.append('<path d="M166 282 L234 282 L228 332 L172 332 Z" fill="#5A3A2A" opacity=".92"/>')
        s.append('<ellipse cx="200" cy="252" rx="36" ry="7" fill="#FFFFFF" opacity=".8"/>')
        s.append('<path d="M136 150 L264 150 L216 248 L184 248 Z" fill="#FBF7F1" stroke="rgba(28,26,23,.14)" stroke-width="1.6"/>')
        s.append('<path d="M216 150 L264 150 L216 248 Z" fill="rgba(28,26,23,.09)"/>')
        s.append('<path d="M136 150 L264 150" stroke="#E6D8C6" stroke-width="7"/>')
        s.append('<path d="M150 160 L206 244" stroke="#C9A98A" stroke-width="2.4" opacity=".7"/>')
        s.append('<ellipse cx="200" cy="150" rx="64" ry="10" fill="#FFFFFF"/>')
        s.append('<ellipse cx="200" cy="151" rx="54" ry="8" fill="#C9A98A"/>')
        return "".join(s)
    raise KeyError(kind)

def sandwich(kind):
    s = [shadow(96)]
    s.append('<rect x="76" y="300" width="248" height="28" rx="9" fill="#E7D9C6"/>')
    s.append('<rect x="76" y="300" width="248" height="9" rx="4" fill="#F2E7D8"/>')
    if kind == "haloumi":
        # open-face baladi flatbread: grilled haloumi slabs and avocado, read flat not as a wedge
        s.append('<ellipse cx="200" cy="268" rx="118" ry="52" fill="#DFC7A2"/>')
        s.append('<ellipse cx="200" cy="258" rx="114" ry="48" fill="#EFDCBB"/>')
        s.append('<ellipse cx="200" cy="254" rx="98" ry="37" fill="#F7EBD3"/>')
        for cx, cy, rot in [(146,262,-16),(200,270,-2),(250,258,14)]:
            s.append(f'<g transform="rotate({rot} {cx} {cy})">'
                     f'<path d="M{cx-34} {cy} q34 -30 68 0 q-34 22 -68 0 Z" fill="#7E9B55"/>'
                     f'<path d="M{cx-26} {cy-1} q26 -21 52 0 q-26 15 -52 0 Z" fill="#9CB86F" opacity=".85"/></g>')
        for cx, cy, rot in [(166,226,-9),(232,214,8)]:
            s.append(f'<g transform="rotate({rot} {cx} {cy})">'
                     f'<rect x="{cx-42}" y="{cy-17}" width="84" height="34" rx="6" fill="#F5E3BE" stroke="#C79A55" stroke-width="2.4"/>'
                     + "".join(f'<rect x="{cx-34+i*19}" y="{cy-12}" width="5.5" height="24" rx="2.5" fill="#B57C3A" opacity=".6"/>' for i in range(4))
                     + '</g>')
        s.append('<path d="M112 246 a104 40 0 0 1 44 -28" stroke="#FFF6E2" stroke-width="6" fill="none" opacity=".85"/>')
    else:
        # chicken: a wrapped half sandwich, a different silhouette from the haloumi wedge
        s.append('<path d="M130 302 L270 302 L250 190 L150 190 Z" fill="#F7F0E4" stroke="rgba(28,26,23,.12)" stroke-width="1.6"/>')
        s.append('<path d="M250 190 L270 302 L242 302 L230 190 Z" fill="rgba(28,26,23,.07)"/>')
        s.append('<rect x="152" y="166" width="96" height="26" rx="5" fill="#E8C98F"/>')
        s.append('<path d="M154 168 q12 -12 24 0 q12 -12 24 0 q12 -12 24 0 q12 -12 24 0" stroke="#6E8B4A" stroke-width="6" fill="none"/>')
        s.append('<rect x="156" y="186" width="88" height="13" rx="4" fill="#8E4A2A"/>')
        s.append('<path d="M152 214 L258 262" stroke="rgba(28,26,23,.09)" stroke-width="4"/>')
    return "".join(s)

def cookie():
    s = [shadow(62)]
    s.append('<ellipse cx="200" cy="272" rx="88" ry="72" fill="#C08A3E"/>')
    s.append('<ellipse cx="200" cy="264" rx="88" ry="72" fill="#D8A457"/>')
    for cx, cy, r in [(172,246,9),(218,236,8),(238,272,7),(190,288,8),(158,272,6),(210,258,6),(196,214,6)]:
        s.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#4A2A1C"/>')
    s.append('<path d="M124 252 a86 68 0 0 1 50 -46" stroke="#EBC98C" stroke-width="5" fill="none" opacity=".8"/>')
    return "".join(s)

def svg(kind, size=300, bg=None):
    fn = {"orange": lambda: juice("orange"), "mango": lambda: juice("mango"),
          "lemon": lambda: juice("lemon"), "season": lambda: juice("season"),
          "espresso": lambda: cup("espresso"), "flatwhite": lambda: cup("flatwhite"),
          "v60": lambda: cup("v60"), "haloumi": lambda: sandwich("haloumi"),
          "chicken": lambda: sandwich("chicken"), "cookie": cookie}
    inner = fn[kind]()
    b = f'<rect width="{W}" height="{W}" fill="{bg}"/>' if bg else ""
    return (f'<svg width="{size}" height="{size}" viewBox="0 0 400 400" '
            f'xmlns="http://www.w3.org/2000/svg" style="display:block">{b}{inner}</svg>')
