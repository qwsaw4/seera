# -*- coding: utf-8 -*-
"""Technical flat: sleeveless A-line dress, front and back elevation. One line weight, no fill, no shading."""
import os, sys
sys.path.insert(0,'/workspace/seera-brand')

INK = "#3A2233"

def _view(dx, back=False):
    """One elevation. dx shifts the view inside the 760-unit viewBox."""
    o = dx
    def X(v): return v + o
    # --- outline: neck point, shoulder point, armscye, side seam, waist, hem
    if back:
        neck = f'M{X(168)} 96 Q{X(200)} 122 {X(232)} 96'
    else:
        neck = f'M{X(168)} 96 L{X(200)} 152 L{X(232)} 96'
    outline = (
        f'M{X(168)} 96 L{X(148)} 98.4 Q{X(144)} 99 {X(145)} 103.4 '   # shoulder seam 7 deg, rounded point
        f'C{X(150)} 126 {X(154)} 168 {X(158)} 198 '   # armscye, scooped
        f'L{X(166)} 306 L{X(157)} 540 Q{X(157)} 547 {X(164)} 547 '  # side seam + hem
        f'L{X(236)} 547 Q{X(243)} 547 {X(243)} 540 L{X(234)} 306 '
        f'L{X(242)} 198 C{X(246)} 168 {X(250)} 126 {X(255)} 101 '
        f'Q{X(256)} 99 {X(252)} 98.4 L{X(232)} 96 ' + (f'Q{X(200)} 166 {X(168)} 96 Z' if back else f'L{X(200)} 152 Z'))
    waist = f'M{X(166)} 306 Q{X(200)} 316 {X(234)} 306'
    if back:
        centre = f'M{X(200)} 132 L{X(200)} 547'
        # back darts sit further from centre back than the front ones, so they clear the placket
        darts = (f'M{X(168)} 314 L{X(174)} 224 L{X(180)} 314 '
                 f'M{X(220)} 314 L{X(226)} 224 L{X(232)} 314')
        # back placket: 16 units wide = 3.5 cm at this drawing's scale (451 units = 95 cm),
        # buttoned at X(208). Both edges and the top edge are drawn.
        placket = (f'M{X(200)} 142 L{X(200)} 316 '
                   f'M{X(216)} 142 L{X(216)} 316 '
                   f'M{X(200)} 142 L{X(216)} 142')
        buttons = "".join(f'<circle cx="{X(208)}" cy="{y}" r="4.4"/>' for y in (160, 194, 228, 262))
    else:
        centre = f'M{X(200)} 152 L{X(200)} 547'
        darts = (f'M{X(170)} 314 L{X(182)} 226 L{X(194)} 314 '
                 f'M{X(206)} 314 L{X(218)} 226 L{X(230)} 314')
        placket = ""
        buttons = ""
    grain = (f'M{X(172)} 424 L{X(172)} 452'
             f'M{X(169)} 429 L{X(172)} 423 L{X(175)} 429'
             f'M{X(169)} 447 L{X(172)} 453 L{X(175)} 447')
    return (f'<g fill="none" stroke="{INK}" stroke-linejoin="miter" stroke-linecap="butt">'
            f'<path d="{outline}"/><path d="{waist}"/><path d="{centre}"/>'
            f'<path d="{darts}"/>' + (f'<path d="{placket}"/>' if placket else '') +
            f'<path d="{grain}"/></g>'
            f'<g fill="{INK}" stroke="none">{buttons}</g>')

def flat(w=760, h=600, stroke=4.2):
    """Front and back elevation side by side in a 760x600 viewBox."""
    return (f'<svg width="{w}" height="{h}" viewBox="0 0 760 600" xmlns="http://www.w3.org/2000/svg" '
            f'stroke-width="{stroke}">'
            + _view(-20, back=False) + _view(380, back=True) + '</svg>')

if __name__ == "__main__":
    from render import render
    from gen_common import write
    html = ('<body style="margin:0;background:#F1EAE1">'
            '<div style="padding:40px">' + flat(1200, 948) + '</div></body>')
    p = write("proof-flat", html)
    print(render(p, "/downloads/seera-brand/flat-proof.png", w=1280, h=1028, final=(1280, 1028)))
