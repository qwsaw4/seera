# -*- coding: utf-8 -*-
"""Flat-lay of the three print samples for the print-service card's top half."""
from PIL import Image, ImageDraw, ImageFilter
import math

DPI=300
def mm(v): return int(round(v/25.4*DPI))
b=mm(3)
GROUND=(59,47,36)   # deep warm walnut: paper has to read as paper at 120px
CREAM=GROUND

def sheet(path, wmm, hmm):
    im=Image.open(path).convert('RGB')
    return im.crop((b,b,b+mm(wmm),b+mm(hmm)))

def place(canvas, img, cx, cy, width, angle, shadow=(0,16,22,70)):
    s=width/img.size[0]
    im=img.resize((int(width),max(1,int(img.size[1]*s))),Image.LANCZOS).convert('RGBA')
    pad=int(max(im.size)*0.5)
    big=Image.new('RGBA',(im.size[0]+2*pad,im.size[1]+2*pad),(0,0,0,0))
    big.paste(im,(pad,pad),im)
    big=big.rotate(angle,resample=Image.BICUBIC,expand=False)
    # shadow from alpha
    a=big.split()[3].point(lambda v:int(v*shadow[3]/255))
    sh=Image.new('RGBA',big.size,(28,26,23,0)); sh.putalpha(a)
    sh=sh.filter(ImageFilter.GaussianBlur(shadow[2]))
    x=int(cx-big.size[0]/2); y=int(cy-big.size[1]/2)
    canvas.alpha_composite(sh,(x+shadow[0],y+shadow[1]))
    canvas.alpha_composite(big,(x,y))
    return canvas

canvas=Image.new('RGBA',(1200,560),CREAM+(255,))
# a touch of warmth under the sheets so the paper reads as paper
g=Image.new('L',(1,620))
for y in range(560): g.putpixel((0,y),int(38*(1-y/560)))
g=g.resize((1200,560))
warm=Image.new('RGBA',(1200,560),(96,74,52,0)); warm.putalpha(g)
canvas.alpha_composite(warm)

cert=sheet('/downloads/seera-brand/sample-certificate-300.png',297,210)
lh  =sheet('/downloads/seera-brand/sample-letterhead-300.png',210,297)
env =sheet('/downloads/seera-brand/sample-envelope-300.png',220,110)

place(canvas, cert, 430, 244, 384, -8, (0,12,18,55))
place(canvas, lh,   670, 258, 276,  3, (0,16,24,80))
place(canvas, env,  776, 440, 364, -11,(0,18,26,90))
import sys
canvas.convert('RGB').save(sys.argv[1] if len(sys.argv)>1 else '/downloads/seera-brand/print-flat.png')
print('print-flat.png', canvas.size)
