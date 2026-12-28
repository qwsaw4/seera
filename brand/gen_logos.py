# -*- coding: utf-8 -*-
from gen_common import P, head, write
import marks

PULL = {"mazag":0.0,"bayad":-0.03,"kheet":-0.06,"zero":-0.01}
MRATIO = {"mazag":0.46,"bayad":0.985,"kheet":1.56,"zero":0.50}
# Horizontal lockup gap: the clear space between the mark and the wordmark, as a fraction of
# the Arabic size. One number per brand, in one place, consumed by both horizontal lockups -
# hlockup() for the foot strips and horiz.py for the standalone SVGs. It used to be gap:20px in
# hlockup() and a separate HGAP dict in horiz.py: two numbers with the same name, neither
# scaling with the lockup. Measured off the standalone horizontals, the larger artefact, and
# applied to both.
MARKINK = {"mazag":0.905,"bayad":0.405,"kheet":0.310,"zero":0.790}

# Horizontal lockup gap, as a fraction of the MARK'S DRAWN INK HEIGHT - not of the type size.
# A fraction of the type size is a rule about type pretending to be a rule about spacing: the
# mark box is the same size in a foot strip and in a standalone horizontal, but the ink inside
# it is a different share of that box for every brand (mazag's cup fills 90% of its box, kheet's
# dashes fill 31%), so one fraction of the text produced a 7px gap where the horizontals carry
# 27px. Measured off the standalone horizontals - the larger, reviewed artefact - and then
# applied to the foot strips as well. HGAPR = HGAP / (MARKINK x MRATIO).
HGAPR = {"mazag":0.288,"bayad":0.301,"kheet":0.420,"zero":0.370}

# The gap is set between two boxes, but the rule is about ink: the mark's ink sits inside a
# wider box and the wordmark's block carries a side bearing, so a box gap of X measures as
# roughly 2X of clear space. HPAD is that difference per unit of mark size, measured from the
# renders and stable across sizes (mazag 0.205 at ar58 and 0.205 at ar116; kheet 0.093, 0.092).
HPAD = {"mazag":0.275,"bayad":0.137,"kheet":0.086,"zero":0.122}

def hgap(k, mark_size):
    """The box gap a horizontal lockup needs so the INK gap is HGAPR x the mark's ink height."""
    return max(0.0, (HGAPR[k] * MARKINK[k] - HPAD[k]) * mark_size)
# One gap rule for all four lockups: the visible gap between the mark's drawn
# bottom and the wordmark is 0.10 x ar_size. Each value below compensates for the
# empty space inside that mark's own SVG box, measured from the drawn ink, so the
# rule holds whatever shape the box is (bayad's is 120x52, kheet's dashes sit in
# a square box with 34% of it empty underneath). Derived, not tuned.
GAPRULE = 0.10
MGAP = {"mazag":-0.0697,"bayad":-0.0062,"kheet":-0.3748,"zero":-0.1483}
CREAM = {"mazag":"#F5ECDE","bayad":"#F6F2EA","kheet":"#F1EAE1","zero":"#EFEBE3"}

# Minimum size for the Latin subline, as a lockup ar_size, measured rather than chosen:
# the cap height of each brand's Latin was measured in a render, and the floor is the
# ar_size at which a 6px cap is reached - below that the word stops being a word and
# turns into a dotted rule. Below the floor the lockup is mark plus Arabic only, and the
# Arabic keeps its size relative to the mark: the mark-to-wordmark ratio is the identity,
# so a small lockup is the same composition with one line fewer, not a rebalanced one.
#   cap at lat_size 50:  mazag 38px (0.760)  bayad 35px (0.700)  kheet 43px (0.860)  zero 53px (1.060)
#   lat_size giving a 6px cap:  7.9  8.6  7.0  5.7
#   ar_size at that lat_size:  53.8 61.1 45.5 34.0
FLOOR = {"mazag":54,"bayad":62,"kheet":46,"zero":34}

def mark(k, fg, size=100):
    """Pure mark drawn in colour fg, sized to about `size` px."""
    if k == "mazag":
        return marks.mazag(fg=fg, accent=P[k]["c2"], size=size)
    if k == "kheet":
        return marks.stitch(fg=fg, size=size)
    if k == "bayad":
        return marks.bayad(fg=fg, size=size)
    if k == "zero":
        return marks.zero(fg=fg, accent=P[k]["c1"], size=size)
    return ""

def lat_style(k, size, color):
    d=P[k]
    if k=="kheet":
        return (f'font-family:{d["latfont"]!r};font-weight:600;font-size:{size*1.15:.0f}px;'
                f'letter-spacing:{0.34*size:.1f}px;color:{color};direction:ltr;'
                f'margin-right:-{0.34*size:.1f}px;line-height:1')
    if k=="zero":
        return (f'font-family:{d["latfont"]!r};font-weight:400;font-size:{size*1.45:.0f}px;'
                f'letter-spacing:{0.26*size:.1f}px;color:{color};direction:ltr;'
                f'margin-right:-{0.26*size:.1f}px;line-height:1')
    return (f'font-family:{d["latfont"]!r};font-weight:{d["latw"]};font-size:{size}px;'
            f'letter-spacing:{0.36*size:.1f}px;color:{color};direction:ltr;'
            f'margin-right:-{0.36*size:.1f}px;line-height:1')

def lockup(k, color, latin_color, desc_color, ar_size=300, lat_size=44, desc_size=34, show_desc=True, with_mark=True, mark_dx=0.0, rule=False):
    d=P[k]
    rl = (f'<div style="width:{lat_size*2.8:.0f}px;height:1px;background:{desc_color};opacity:.20;'
          f'margin:0 auto {lat_size*0.8:.0f}px"></div>') if rule else ""
    desc = (f'<div style="height:{lat_size*0.85:.0f}px"></div>' + rl +
            f'<div style="font-family:\'{d["arfont"]}\';font-weight:400;font-size:{desc_size}px;'
            f'color:{desc_color};line-height:1.2">{d["desc"]}</div>') if show_desc else ""
    mk = (f'<div style="display:flex;align-items:flex-end;justify-content:center;'
          f'margin-bottom:{ar_size*MGAP.get(k,0.07):.2f}px;margin-left:{mark_dx:.1f}px">{mark(k,color,ar_size*MRATIO.get(k,0.50))}</div>') if with_mark else ""
    return (f'<div style="display:flex;flex-direction:column;align-items:center;text-align:center">'
            + mk +
            f'<div style="font-family:\'{d["arfont"]}\';font-weight:{d["arw"]};font-size:{ar_size}px;'
            f'line-height:1;color:{color};margin-top:{PULL[k]*ar_size:.0f}px">{d["ar"]}</div>'
            + (f'<div style="height:{ar_size*0.30:.0f}px"></div>'
               f'<div style="{lat_style(k,lat_size,latin_color)}">{d["latin"]}</div>'
               if ar_size >= FLOOR[k] else '')
            + desc + '</div>')

def hlockup(k, color, latin_color, ar_size=58, lat_size=13, mark_size=58):
    d=P[k]
    gap = hgap(k, mark_size)
    # The gap is a margin, not a flex gap: a flex gap cannot be negative, and at foot-strip
    # proportions the mark's box padding alone is larger than the clearance the rule asks for
    # (11.9px of padding against a 10.9px target at ar 58), so the boxes have to overlap to
    # express the number. The stacked lockup has done exactly that with MGAP all along.
    return (f'<div style="display:flex;direction:rtl;align-items:center">'
            f'<div style="display:flex;align-items:center;justify-content:center;height:{mark_size}px">{mark(k,color,mark_size)}</div>'
            f'<div style="display:flex;flex-direction:column;align-items:flex-start;margin-inline-start:{gap:.2f}px">'
            f'<div style="font-family:\'{d["arfont"]}\';font-weight:{d["arw"]};font-size:{ar_size}px;'
            f'line-height:1.05;color:{color}">{d["ar"]}</div>'
            f'<div style="height:7px"></div>'
            f'<div style="{lat_style(k,lat_size,latin_color)}">{d["latin"]}</div></div></div>')

def tiles(k):
    d=P[k]; ink=d["ink"]; c1=d["c1"]; cream=CREAM[k]; bg=d["bg"] if k!="zero" else "#EFEBE3"
    def disc(bgcol, fgcol, sz=124):
        return (f'<div style="width:{sz}px;height:{sz}px;border-radius:{sz*0.22:.0f}px;background:{bgcol};display:flex;'
                f'align-items:center;justify-content:center">{mark(k,fgcol,sz*0.62)}</div>')
    if k=="kheet":
        t1=(f'<div style="width:124px;height:124px;border-radius:27px;border:1.5px solid {ink};display:flex;'
            f'align-items:center;justify-content:center">{mark(k,ink,96)}</div>')
        t2=disc(ink, cream)
    elif k=="mazag":
        t1=disc(c1, cream); t2=disc(ink, cream)
    elif k=="bayad":
        t1=disc(c1, cream); t2=disc(ink, cream)
    else:
        t1=disc(c1, cream); t2=disc(ink, cream)
    return t1,t2

def logo_sheet(k):
    d=P[k]
    ink, bg = d["ink"], d["bg"]
    bg_use = "#EFEBE3" if k=="zero" else bg
    cream = CREAM[k]
    css = """
    .lb{position:absolute;top:64px;right:84px;font-family:Inter;font-size:19px;letter-spacing:.24em;
        color:%(ink)s;opacity:.45;text-transform:uppercase;direction:rtl}
    .lb span{font-family:'%(arf)s';letter-spacing:0;font-size:24px;font-weight:%(arw)s;opacity:.9}
    .stage{position:absolute;left:0;right:0;top:0;height:970px;display:flex;align-items:center;justify-content:center}
    .foot{position:absolute;left:0;right:0;bottom:0;height:230px;display:flex;align-items:stretch;
          border-top:1px solid rgba(0,0,0,.12)}
    .cell{flex:1;display:flex;align-items:center;justify-content:center}
    .cell+.cell{border-right:1px solid rgba(0,0,0,.12)}
    """ % {"ink":ink, "arf":d["arfont"], "arw":d["arw"]}
    t1,t2 = tiles(k)
    ar = {"mazag":300,"bayad":285,"kheet":300,"zero":300}[k]
    lat = {"mazag":44,"bayad":40,"kheet":46,"zero":50}[k]
    html = head(css) + f"""
<div class="board" style="background:{bg_use}">
  <div class="lb"><span>{d['ar']}</span> &nbsp;·&nbsp; {d['trade']} &nbsp;·&nbsp; {d['num']}</div>
  <div class="stage">{lockup(k, ink, ink, ink, ar_size=ar, lat_size=lat, desc_size=32, with_mark=True)}</div>
  <div class="foot">
    <div class="cell">{hlockup(k, ink, ink)}</div>
    <div class="cell"><div style="background:{ink};padding:24px 36px;border-radius:12px">{hlockup(k, bg_use, bg_use)}</div></div>
    <div class="cell">{t2}</div>
    <div class="cell">{t1}</div>
  </div>
  <div class="grain"></div><div class="vig"></div>
</div></body></html>"""
    return write(f"{d['num']}-{k}-logo", html)

if __name__ == "__main__":
    for k in ["mazag","bayad","kheet","zero"]:
        print(logo_sheet(k))
