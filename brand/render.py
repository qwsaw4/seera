import subprocess, sys, os, time, shutil
from PIL import Image
OUT="/downloads/seera-brand"
os.makedirs(OUT, exist_ok=True)
def shot(html, tmp, scale=2, w=1600, h=1200):
    if os.path.exists(tmp): os.remove(tmp)
    cmd=["google-chrome","--headless=new","--disable-gpu","--no-sandbox","--hide-scrollbars",
         "--disable-dev-shm-usage","--user-data-dir=/tmp/cprof%d"%os.getpid(),
         f"--force-device-scale-factor={scale}", f"--window-size={w},{h}",
         f"--screenshot={tmp}", f"file://{os.path.abspath(html)}"]
    for attempt in range(2):
        r=subprocess.run(cmd, capture_output=True, text=True)
        if os.path.exists(tmp): return True
        time.sleep(1)
    print("CHROME FAIL", html, r.stderr[-600:])
    return False
def render(html, png, scale=2, w=1600, h=1200, final=(1800,1350)):
    tmp="/tmp/_r%d.png"%os.getpid()
    if not shot(html, tmp, scale, w, h): return (png, -1)
    im=Image.open(tmp).convert("RGB")
    if im.size!=(w*scale,h*scale): print("WARN size", im.size, html)
    im=im.resize(final, Image.LANCZOS)
    im.save(png, optimize=True)
    return (png, os.path.getsize(png)//1024)
if __name__=="__main__":
    for a in sys.argv[1:]:
        name=os.path.basename(a).replace(".html","")
        print(render(a, f"{OUT}/{name}.png"))
