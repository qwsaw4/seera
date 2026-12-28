# -*- coding: utf-8 -*-
"""One flyer sheet flat on the dark walnut ground, shot straight on - the same treatment as the
print flatlay on the print-service card. Upper band only."""
from PIL import Image, ImageFilter
DPI = 300
def mm(v): return int(round(v / 25.4 * DPI))
b = mm(3)
GROUND = (59, 47, 36)

im = Image.open('/downloads/seera-brand/flyer-sheet-300.png').convert('RGB')
sheet = im.crop((b, b, b + mm(148), b + mm(210)))

W, H = 1200, 560
canvas = Image.new('RGBA', (W, H), GROUND + (255,))
g = Image.new('L', (1, H))
for y in range(H):
    g.putpixel((0, y), int(34 * (1 - y / H)))
g = g.resize((W, H))
warm = Image.new('RGBA', (W, H), (96, 74, 52, 0)); warm.putalpha(g)
canvas.alpha_composite(warm)

target_h = 500
w = int(round(target_h * sheet.size[0] / sheet.size[1]))
sh = sheet.resize((w, target_h), Image.LANCZOS).convert('RGBA')

pad = 60
big = Image.new('RGBA', (w + 2 * pad, target_h + 2 * pad), (0, 0, 0, 0))
big.paste(sh, (pad, pad), sh)

a = big.split()[3].point(lambda v: int(v * 80 / 255))
shadow = Image.new('RGBA', big.size, (28, 26, 23, 0)); shadow.putalpha(a)
shadow = shadow.filter(ImageFilter.GaussianBlur(18))

cx, cy = W // 2, H // 2
x, y = int(cx - big.size[0] / 2), int(cy - big.size[1] / 2)
canvas.alpha_composite(shadow, (x + 2, y + 14))
canvas.alpha_composite(big, (x, y))
canvas.convert('RGB').save('/downloads/seera-brand/flyer-flat.png')
print('flyer-flat.png', canvas.size, 'sheet', (w, target_h))
