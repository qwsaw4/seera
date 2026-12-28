# -*- coding: utf-8 -*-
"""Ink-to-ink clearance of a stacked lockup: the mark against the topmost ink of the wordmark.

Measures the thing the critic measured, not the CSS gap: the shortest distance in pixels
between the mark's drawn ink and the wordmark's drawn ink, in a real render at real size.

The mark is rendered in pure red and the wordmark in pure black on the brand's cream, then
every pixel is assigned to whichever of the three colours it is nearest, which puts the
boundary at 50% coverage and keeps anti-aliased fringe out of both masks.
"""
import sys
sys.path.insert(0, '/workspace/seera-brand')
import numpy as np
from PIL import Image
from gen_common import P, head, write
import gen_logos
from gen_logos import lockup, CREAM
from render import render

RED = np.array([255, 0, 0])
BLK = np.array([0, 0, 0])

def shot(k, S, margin=None, tag="", zoom=4):
    """Render the lockup at ar_size S and return (lockup ink width, clearance px, mark bottom, word top)."""
    if margin is not None:
        gen_logos.MGAP[k] = margin
    real = gen_logos.mark
    gen_logos.mark = lambda kk, fg, size=100: real(kk, "#FF0000", size)
    try:
        d = P[k]
        css = "html,body{margin:0;background:%s}" % CREAM[k]
        html = write("clr-%s-%d%s" % (k, S, tag), head(css) +
                     '<div style="position:absolute;inset:0;background:%s;display:flex;'
                     'align-items:center;justify-content:center">'
                     '<div style="transform:scale(%s);transform-origin:center">%s</div></div></body></html>'
                     % (CREAM[k], zoom, lockup(k, "#000000", "#000000", "#000000", ar_size=S,
                                               lat_size=max(6, S * 0.15), desc_size=max(5, S * 0.11))))
    finally:
        gen_logos.mark = real
    png = "/tmp/aud/clr-%s-%d%s.png" % (k, S, tag)
    render(html, png, w=1200, h=1200, final=(1200, 1200))
    a = np.array(Image.open(png).convert("RGB")).astype(int)
    bg = np.array([int(CREAM[k].lstrip("#")[i:i + 2], 16) for i in (0, 2, 4)])
    dr = np.abs(a - RED).sum(2)
    db = np.abs(a - BLK).sum(2)
    dg = np.abs(a - bg).sum(2)
    mark_m = (dr < dg) & (dr < db)
    word_m = (db < dg) & (db < dr)
    ys_r, xs_r = np.where(mark_m)
    ys_w, xs_w = np.where(word_m)
    if not len(ys_r) or not len(ys_w):
        return None
    W = max(xs_r.max(), xs_w.max()) - min(xs_r.min(), xs_w.min()) + 1
    top = ys_w.min()
    # the wordmark's tall letters: its topmost band, where an ascender lives
    band = ys_w < top + max(3, int(0.35 * (ys_w.max() - top)))
    wp = np.stack([ys_w[band], xs_w[band]], 1).astype(float)
    near = np.abs(ys_r - top) < 2.5 * S
    mp = np.stack([ys_r[near], xs_r[near]], 1).astype(float)
    if not len(mp):
        return None
    best = 1e9
    for i in range(0, len(wp), 400):
        chunk = wp[i:i + 400]
        d2 = ((chunk[:, None, :] - mp[None, :, :]) ** 2).sum(2).min()
        best = min(best, d2)
    return W / float(zoom), float(np.sqrt(best)) / zoom, int(ys_r.max()), int(top)

def report(k, sizes=(34, 60, 160), margin=None, tag=""):
    """Measure a set of sizes and fail loudly on an impossible result.

    A clipped render measures a truncated width, which shows up as a width that shrinks as
    the size grows. That has produced two wrong verdicts already, so it is an assertion in
    the harness rather than something the reader has to notice.
    """
    out = []
    for S in sizes:
        r = shot(k, S, margin=margin, tag=tag)
        if r is None:
            print("%-6s %3d  nothing rendered" % (k, S)); continue
        W, c, mb, wt = r
        out.append((S, W, c))
        print("%-6s %3d  lockup W=%3d  clearance %.2f px = %.2f%% of W  (mark bottom y=%d, word top y=%d)"
              % (k, S, W, c, 100.0 * c / W, mb, wt))
    for prev, cur in zip(out, out[1:]):
        if cur[1] < prev[1]:
            raise AssertionError(
                "impossible measurement: lockup width fell from %dpx at %d to %dpx at %d - "
                "the render is clipped by the board, lower the zoom or enlarge the board"
                % (prev[1], prev[0], cur[1], cur[0]))
    return out

if __name__ == "__main__":
    for k in (sys.argv[1:] or ["kheet"]):
        report(k)

def fit(k, S, f=0.05, iters=4, tag="fit", zoom=4):
    """Solve the mark's margin at this size so the ink clearance is f x lockup width.

    The lockup width does not depend on the vertical margin, so one correction per pass
    converges; the loop is here because the margin is rounded to whole pixels and the
    small sizes can land a pixel off.
    """
    m = gen_logos.MGAP.get(k, 0.07) * S
    best = None
    for i in range(iters):
        r = shot(k, S, margin=m / float(S), tag="%s%d" % (tag, i), zoom=zoom)
        if r is None:
            return None
        W, C, mb, wt = r
        best = (S, W, C, m)
        err = f * W - C
        if abs(err) < 0.6:
            break
        m += err
    W, C = best[1], best[2]
    r = shot(k, S, margin=best[3] / float(S), tag="%sfinal" % tag, zoom=zoom)
    W, C = r[0], r[1]
    return dict(S=S, W=W, C=C, margin=best[3], ratio=100.0 * C / W, mgap=best[3] / float(S))
