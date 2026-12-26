import pathlib, shutil, time
from playwright.sync_api import sync_playwright
OUT = pathlib.Path('/workspace/seera/ops/content/film'); RAW = OUT/'raw'
OUT.mkdir(parents=True, exist_ok=True); RAW.mkdir(exist_ok=True)
BASE = 'https://qwsaw4.github.io/seera/gym/'
def click_text(p, txt):
    return p.evaluate("""(t)=>{const els=[...document.querySelectorAll('a,button,div,span')].filter(e=>e.textContent.trim()===t); if(!els.length) return false; els[0].click(); return true;}""", txt)
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--disable-dev-shm-usage'])
    ctx = b.new_context(viewport={'width':1080,'height':1080}, record_video_dir=str(RAW), record_video_size={'width':1080,'height':1080}, locale='ar-EG')
    p = ctx.new_page(); t0=time.time()
    def mark(s): print("%6.2f  %s" % (time.time()-t0, s), flush=True)
    p.goto(BASE, wait_until='load'); p.wait_for_timeout(1500)
    ins = p.locator('input'); ins.nth(0).fill('admin'); ins.nth(1).fill('seera1234'); ins.nth(2).fill('seera1234')
    p.locator('button', has_text='إنشاء الحساب').first.click(); p.wait_for_timeout(3000)
    mark('A dashboard start')
    p.mouse.wheel(0,120); p.wait_for_timeout(2500); mark('A dashboard end')
    click_text(p,'الأعضاء'); p.wait_for_timeout(2500); mark('B members')
    p.evaluate("""()=>{const b=[...document.querySelectorAll('button,a')].find(e=>e.textContent.includes('إضافة الأعضاء')); b&&b.click();}""")
    p.wait_for_timeout(1200); mark('B form open')
    inp=p.locator('input:visible'); idx={}
    for i in range(inp.count()):
        ph=inp.nth(i).get_attribute('placeholder') or ''; v=inp.nth(i).input_value()
        if ph=='' and 'name' not in idx: idx['name']=i
        elif '01' in ph: idx['phone']=i
        elif v=='0': idx['amt']=i
    print(idx, flush=True)
    if 'name' in idx:
        inp.nth(idx['name']).click(); inp.nth(idx['name']).type('محمود عبد العال', delay=95)
    p.wait_for_timeout(300)
    if 'phone' in idx:
        inp.nth(idx['phone']).click(); inp.nth(idx['phone']).type('01122334455', delay=70)
    p.wait_for_timeout(300)
    if 'amt' in idx:
        inp.nth(idx['amt']).click(); inp.nth(idx['amt']).fill('400')
    p.wait_for_timeout(600); mark('B typing done')
    p.evaluate("""()=>{const b=[...document.querySelectorAll('button')].find(e=>e.textContent.trim()==='إضافة'); b&&b.click();}""")
    p.wait_for_timeout(3000); mark('B saved')
    click_text(p,'المدفوعات'); p.wait_for_timeout(2600); mark('C payments')
    click_text(p,'الفوترة والتحصيل'); p.wait_for_timeout(2200); p.mouse.wheel(0,180); p.wait_for_timeout(1800); mark('D billing')
    click_text(p,'مسح الكود'); p.wait_for_timeout(2800); mark('E scan')
    click_text(p,'الحضور'); p.wait_for_timeout(2200); mark('F attendance')
    click_text(p,'التقارير'); p.wait_for_timeout(2600); p.mouse.wheel(0,150); p.wait_for_timeout(1200); mark('G reports')
    click_text(p,'لوحة التحكم'); p.wait_for_timeout(3000); mark('H dashboard end')
    p.screenshot(path=str(OUT/'last.png'))
    v=p.video.path(); ctx.close(); b.close()
    shutil.move(v, str(OUT/'film_raw.webm')); print('saved')
