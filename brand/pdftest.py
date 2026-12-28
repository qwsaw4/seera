import subprocess, os, statistics
from PIL import Image, ImageChops
import menu as M
HERE=os.path.dirname(os.path.abspath(__file__))
OUT="/downloads/seera-brand"
def build(disp, out):
    fonts=M.FONTS.replace("font-display: swap","font-display: %s"%disp)
    h=f"""<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<style>{fonts}</style><style>{M.CSS}</style></head><body>{M.page()}</body></html>"""
    p=os.path.join(HERE,"html","menu-%s.html"%disp)
    open(p,"w",encoding="utf-8").write(h)
    if os.path.exists(out): os.remove(out)
    subprocess.run(["google-chrome","--headless=new","--disable-gpu","--no-sandbox","--disable-dev-shm-usage",
        "--user-data-dir=/tmp/cpp%d"%os.getpid(),"--no-pdf-header-footer",
        "--virtual-time-budget=10000","--run-all-compositor-stages-before-draw",
        "--print-to-pdf=%s"%out,"file://"+p], capture_output=True, text=True)
    subprocess.run(["pdftoppm","-r","96","-png","-f","1","-l","1",out,"/tmp/pp"],capture_output=True)
    im=Image.open("/tmp/pp-1.png").convert("RGB")
    ref=Image.open(OUT+"/05-menu-sharkawy.png").convert("RGB").resize(im.size, Image.LANCZOS)
    px=list(ImageChops.difference(im,ref).convert("L").getdata())
    print(disp, im.size, "mean diff %.2f"%statistics.mean(px), "max", max(px))
build("block","/tmp/menu-block.pdf")
build("swap","/tmp/menu-swap.pdf")
