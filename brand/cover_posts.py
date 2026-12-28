# -*- coding: utf-8 -*-
"""Posts card (600): move the ground behind the phone to the walnut family ground.

Only the ground changes. The phone, its terracotta screen and the warm shadow are
untouched: the ground is replaced by a ratio composite, so every shadow value is
reproduced on the new ground instead of being clipped away.
"""
import sys
import numpy as np
from PIL import Image, ImageFilter

SRC = '/downloads/cover-600-posts-8b648b14.jpg'
GROUND = (59, 47, 36)      # same walnut as the print card
WARM = (96, 74, 52)        # same warm lift under the piece
WARM_A = 38

im = Image.open(SRC).convert('RGB')
a = np.array(im).astype(np.float64)
h, w, _ = a.shape

# the band: first row whose mean is very dark, kept byte for byte
band_y = next(y for y in range(h) if a[y].mean() < 40)
top = a[:band_y]

# ---- phone silhouette: row-fill between the dark bezel edges ----
dark = top.sum(2) < 200
mask = np.zeros(dark.shape, bool)
for y in range(dark.shape[0]):
    xs = np.where(dark[y])[0]
    if len(xs):
        mask[y, xs.min():xs.max() + 1] = True
m = Image.fromarray((mask * 255).astype(np.uint8))
m = m.filter(ImageFilter.MaxFilter(5))            # close the antialiased edge
mask = np.array(m) > 127
ys, xs = np.where(mask)
print('phone bbox x %d..%d  y %d..%d' % (xs.min(), xs.max(), ys.min(), ys.max()))

# ---- per-row background estimate from the clear margins ----
safe = np.r_[0:380, 860:w]
bg = np.array([np.median(top[y, safe], axis=0) for y in range(band_y)])

# ---- new ground with the same warm ramp ----
g = np.zeros((band_y, w, 3))
g[:] = GROUND
ramp = np.array([int(WARM_A * (1 - y / 560.0)) for y in range(band_y)])[:, None]
ga = (ramp / 255.0)[..., None]
g = g * (1 - ga) + np.array(WARM) * ga

# ---- ratio composite: orig/bg carries the shadow, ground replaces the paper ----
ratio = np.clip(top / bg[:, None, :], 0, 1.6)
recol = np.clip(g * ratio, 0, 255)

# feather the mask edge so the phone's own edge does not hard-cut
fm = np.array(Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.9)))
al = (fm / 255.0)[..., None]
out_top = recol * (1 - al) + top * al

out = np.concatenate([out_top, a[band_y:]], axis=0)
Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save(
    sys.argv[1] if len(sys.argv) > 1 else '/tmp/cover-posts-test.jpg',
    quality=94, subsampling=0, optimize=True)

# sanity: the band must be untouched, and the paper must be gone
print('band identical:', np.array_equal(out[band_y:], a[band_y:]))
print('corner now', out[5, 5].astype(int), 'was', a[5, 5].astype(int))
print('screen sample now', out[300, 660].astype(int), 'was', a[300, 660].astype(int))
