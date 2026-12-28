# -*- coding: utf-8 -*-
"""Symbols for مازاج (café) and زيرو (barbershop). Inline SVG only, no bitmaps."""
import itertools, math
_n = itertools.count(1)

def _svg(inner, size, vb=120):
    return (f'<svg width="{size:.1f}" height="{size:.1f}" viewBox="0 0 {vb} {vb}" '
            f'fill="none" xmlns="http://www.w3.org/2000/svg" style="display:block">{inner}</svg>')

# ------------------------------------------------------------------ mazag
def mazag(fg="#1C1A17", accent=None, size=100, variant="A"):
    """Cup with a straw. Flat shapes, one weight."""
    accent = accent or fg
    p = []
    if variant == "A":      # A: outlined tumbler, stroke matched to the other marks' band weight
        w = 16.0
        p.append(f'<path d="M68 46 L82 8" stroke="{accent}" stroke-width="{w}" stroke-linecap="butt" fill="none"/>')
        p.append(f'<path d="M31 42 H89 L84 96 Q83 105 74 105 H46 Q37 105 36 96 Z" stroke="{fg}" '
                 f'stroke-width="{w}" stroke-linejoin="round" fill="none"/>')
    elif variant == "B":    # takeaway cup with lid
        p.append(f'<g transform="rotate(16 78 30)"><rect x="74.4" y="1" width="7" height="54" '
                 f'rx="3.5" fill="{accent}"/></g>')
        p.append(f'<rect x="27" y="33" width="66" height="13" rx="5" fill="{fg}"/>')
        p.append(f'<path d="M34 48 L86 48 L81.6 92 Q80.6 100 71 100 L49 100 Q39.4 100 38.4 92 Z" fill="{fg}"/>')
    else:                   # tumbler
        p.append(f'<g transform="rotate(15 74 30)"><rect x="70.6" y="2" width="6.8" height="52" '
                 f'rx="3.4" fill="{accent}"/></g>')
        p.append(f'<path d="M35 40 L85 40 L85 84 Q85 100 60 100 Q35 100 35 84 Z" fill="{fg}"/>')
    return _svg("".join(p), size)

# ------------------------------------------------------------------ zero
def _pt(r, deg):
    a = math.radians(deg - 90.0)   # 0 deg = top, clockwise
    return (60 + r*math.cos(a), 60 + r*math.sin(a))

def zero(fg="#121110", accent=None, size=100, variant="A", r_out=47, r_in=31, cut=225, width=20.0):
    """A zero cut once by a blade: one clean slice, no mask, pure path."""
    accent = accent or fg
    r_mid = (r_out + r_in) / 2.0
    d = math.degrees(math.asin(min(1.0, (width/2.0)/r_mid)))
    a1, a2 = cut + d, cut - d + 360
    p1, p2 = _pt(r_out, a1), _pt(r_out, a2)
    p3, p4 = _pt(r_in, a2), _pt(r_in, a1)
    path = (f'M{p1[0]:.2f} {p1[1]:.2f} A{r_out} {r_out} 0 1 1 {p2[0]:.2f} {p2[1]:.2f} '
            f'L{p3[0]:.2f} {p3[1]:.2f} A{r_in} {r_in} 0 1 0 {p4[0]:.2f} {p4[1]:.2f} Z')
    return _svg(f'<path d="{path}" fill="{fg}"/>', size)


# ------------------------------------------------------------------ bayad
def bayad(fg="#0F3B3F", accent=None, size=100):
    """A dental arch with teeth: one dome band, five radial separations. Evenodd, no mask."""
    accent = accent or fg
    cx, cy, ro, ri = 60.0, 90.0, 47.0, 33.0
    outer = f'M{cx-ro} {cy} A{ro} {ro} 0 0 1 {cx+ro} {cy} Z'
    inner = f'M{cx-ri} {cy} A{ri} {ri} 0 0 1 {cx+ri} {cy} Z'
    holes = []
    for a in (-48, -24, 0, 24, 48):
        holes.append(f'<rect x="{cx-2.7:.1f}" y="{cy-ro-1:.1f}" width="5.4" height="{ro-ri+2:.1f}" '
                     f'transform="rotate({a} {cx} {cy})"/>')
    path = f'<path fill-rule="evenodd" fill="{fg}" d="{outer} {inner}"/>'
    slots = f'<g fill="#000" style="mix-blend-mode:normal">' + "".join(holes) + '</g>'
    # slots as true holes: rebuild the same path with evenodd, slots appended
    d = outer + " " + inner + " " + " ".join(
        f'M{cx-2.7:.1f} {cy-ro-1:.1f} h5.4 v{ro-ri+2:.1f} h-5.4 Z' for _ in (0,)) if False else None
    # simplest reliable route: single evenodd path, slots expressed as rect subpaths
    subs = []
    import math as _m
    for a in (-48, -24, 0, 24, 48):
        th = _m.radians(a)
        # rect corners in local space then rotated about (cx,cy)
        pts = [(-1.8, -(ro+1)), (1.8, -(ro+1)), (1.8, -(ro+1)+(ro-ri+2)), (-1.8, -(ro+1)+(ro-ri+2))]
        rr = []
        for x, y in pts:
            X = x*_m.cos(th) - y*_m.sin(th) + cx
            Y = x*_m.sin(th) + y*_m.cos(th) + cy
            rr.append(f'{X:.2f} {Y:.2f}')
        subs.append('M' + ' L'.join(rr) + ' Z')
    path = f'<path fill-rule="evenodd" fill="{fg}" d="{outer} {inner} {" ".join(subs)}"/>'
    h = size * 52.0 / 120.0
    return (f'<svg width="{size:.1f}" height="{h:.1f}" viewBox="0 40 120 52" '
            f'fill="none" xmlns="http://www.w3.org/2000/svg" style="display:block">{path}</svg>')

if __name__ == "__main__":
    print(len(mazag(size=60)), len(zero(size=60)))

# ------------------------------------------------------------------ kheet
def stitch(fg="#3A2233", size=100, variant="A"):
    """Running stitch: thick dashes, one weight, butt caps, mitred joins, on a slight diagonal."""
    if variant == "A":      # three dashes at 2.15:1
        n, dl, dh, gap, ang = 3, 28.0, 13.0, 9.0, -14.0
    elif variant == "B":    # four dashes, old A
        n, dl, dh, gap, ang = 4, 20.0, 14.0, 9.0, -14.0
    else:                   # five dashes, finer
        n, dl, dh, gap, ang = 5, 16.0, 12.0, 7.0, -14.0
    total = n * dl + (n - 1) * gap
    x0 = (120.0 - total) / 2.0
    y0 = (120.0 - dh) / 2.0
    rects = "".join(
        f'<rect x="{x0 + i*(dl+gap):.2f}" y="{y0:.2f}" width="{dl:.2f}" height="{dh:.2f}"/>'
        for i in range(n))
    return _svg(
        f'<g fill="{fg}" transform="rotate({ang} 60 60)" shape-rendering="geometricPrecision">{rects}</g>',
        size)


def kheet(fg="#3A2233", accent=None, size=100):
    """Needle and thread: a fat needle on the diagonal, an open eye near its top end, one thick thread pulled through."""
    accent = accent or fg
    body = "M96 12 L104 20 L44 96 L24 104 L32 82 Z"
    eye  = "M89 29 m-7 0 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0"
    thread = "M89 29 C 86 11, 66 3, 48 11 C 36 17, 24 14, 13 5"
    return _svg(
        f'<path fill-rule="evenodd" fill="{fg}" d="{body} {eye}"/>'
        f'<path d="{thread}" stroke="{fg}" stroke-width="13" fill="none" stroke-linecap="butt"/>',
        size)
