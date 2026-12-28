# -*- coding: utf-8 -*-
from gen_common import P, head, write
from gen_logos import mark, CREAM

def tpl(s, **kw):
    for k,v in kw.items():
        s = s.replace("{{"+k+"}}", str(v))
    return s

def ar(k, txt, size, color, weight=None, extra=""):
    d=P[k]
    w = weight or d["arw"]
    return (f'<div style="font-family:\'{d["arfont"]}\';font-weight:{w};font-size:{size}px;color:{color};'
            f'line-height:1.3;{extra}">{txt}</div>')

def lat(k, txt, size, color, ls=0.3, weight=None, extra=""):
    d=P[k]
    w = weight or d["latw"]
    return (f'<div dir="ltr" style="font-family:\'{d["latfont"]}\';font-weight:{w};font-size:{size}px;'
            f'letter-spacing:{ls*size:.1f}px;color:{color};margin-right:-{ls*size:.1f}px;line-height:1;{extra}">{txt}</div>')

def statusbar(tcolor):
    bars="".join(f'<i style="display:block;width:4px;height:{5+i*3}px;background:{tcolor};border-radius:1px"></i>' for i in range(4))
    return (f'<div style="height:46px;display:flex;justify-content:space-between;align-items:flex-end;padding:0 30px 6px;direction:ltr">'
            f'<div style="font-family:Inter;font-weight:600;font-size:16px;color:{tcolor}">9:41</div>'
            f'<div style="display:flex;gap:7px;align-items:flex-end">'
            f'<div style="display:flex;gap:2.5px;align-items:flex-end">{bars}</div>'
            f'<div style="width:21px;height:10px;border:1.5px solid {tcolor};border-radius:3px;opacity:.85"></div></div></div>')

def notch():
    return ('<div style="position:absolute;left:50%;top:14px;transform:translateX(-50%);width:112px;height:26px;'
            'background:#000;border-radius:14px;z-index:9"></div>')

def phone(inner, screen_bg, w=400, h=830, bezel="#15120F", rot=0):
    return (f'<div style="position:relative;width:{w}px;height:{h}px;border-radius:58px;background:{bezel};padding:11px;'
            f'box-shadow:0 50px 100px rgba(0,0,0,.34),0 10px 26px rgba(0,0,0,.22),inset 0 0 0 2px rgba(255,255,255,.12);'
            f'transform:rotate({rot}deg)">'
            f'<div style="position:relative;width:100%;height:100%;border-radius:47px;overflow:hidden;background:{screen_bg}">'
            f'{inner}</div></div>')
