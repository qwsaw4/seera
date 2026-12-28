import subprocess, os, time
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__))
OUT="/downloads/seera-brand"; os.makedirs(OUT, exist_ok=True)
def shot(html, tmp, scale, w, h, pdf=None):
    if os.path.exists(tmp): os.remove(tmp)
    cmd=["google-chrome","--headless=new","--disable-gpu","--no-sandbox","--hide-scrollbars",
         "--disable-dev-shm-usage","--user-data-dir=/tmp/cp%d"%os.getpid(),
         "--force-device-scale-factor=%s"%scale, "--window-size=%d,%d"%(w,h),
         "--screenshot=%s"%tmp, "file://"+os.path.abspath(html)]
    r=subprocess.run(cmd, capture_output=True, text=True)
    print("shot", os.path.basename(html), os.path.exists(tmp), r.stderr[-300:] if not os.path.exists(tmp) else "")
def pdf(html, out):
    if os.path.exists(out): os.remove(out)
    cmd=["google-chrome","--headless=new","--disable-gpu","--no-sandbox","--disable-dev-shm-usage",
         "--user-data-dir=/tmp/cp%dp"%os.getpid(), "--no-pdf-header-footer",
         "--virtual-time-budget=10000", "--run-all-compositor-stages-before-draw",
         "--print-to-pdf=%s"%out, "file://"+os.path.abspath(html)]
    r=subprocess.run(cmd, capture_output=True, text=True)
    print("pdf", os.path.exists(out), os.path.getsize(out)//1024 if os.path.exists(out) else r.stderr[-400:])
def png(src, out, final):
    im=Image.open(src).convert("RGB")
    print("raw", im.size)
    if im.size!=final: im=im.resize(final, Image.LANCZOS)
    im.save(out, optimize=True)
    print("png", os.path.basename(out), im.size, os.path.getsize(out)//1024, "KB")

m=os.path.join(HERE,"html","menu.html"); a=os.path.join(HERE,"html","menu-ad.html")
shot(m, "/tmp/menu.png", 3, 794, 1123)
png("/tmp/menu.png", OUT+"/05-menu-sharkawy.png", (2382,3369))
pdf(m, OUT+"/05-menu-sharkawy.pdf")
shot(a, "/tmp/ad.png", 2, 1200, 1200)
im=Image.open("/tmp/ad.png").convert("RGB").resize((1200,1200), Image.LANCZOS)
for q in (90,86,82,78):
    p=OUT+"/05-menu-ad-sq.jpg"
    im.save(p, quality=q, optimize=True, progressive=True)
    print("jpg q%d"%q, os.path.getsize(p)//1024, "KB")
    if os.path.getsize(p) < 190000: break
