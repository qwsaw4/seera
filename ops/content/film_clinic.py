import pathlib, shutil, time
from playwright.sync_api import sync_playwright
OUT = pathlib.Path('/workspace/seera/ops/content/film-clinic'); RAW = OUT/'raw'
OUT.mkdir(parents=True, exist_ok=True); RAW.mkdir(exist_ok=True)
BASE = 'https://qwsaw4.github.io/seera/clinic/'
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
    print('NAV:', p.evaluate("()=>[...document.querySelectorAll('a')].map(e=>(e.textContent||'').trim()).filter(Boolean).slice(0,20)"), flush=True)
    p.mouse.wheel(0,120); p.wait_for_timeout(2200); mark('A dashboard end')
    click_text(p,'المرضى'); p.wait_for_timeout(2400); mark('B patients')
    p.evaluate("""()=>{const b=[...document.querySelectorAll('button,a')].find(e=>/مريض جديد|إضافة مريض/.test(e.textContent)); b&&b.click();}""")
    p.wait_for_timeout(1200); mark('B form open')
    inp=p.locator('input:visible'); n=inp.count(); print('inputs', n, flush=True)
    try:
        a=inp.nth(n-2); b=inp.nth(n-1)
        a.click(); a.type('سلمى محمود', delay=95); p.wait_for_timeout(250)
        b.click(); b.type('01233445566', delay=70); p.wait_for_timeout(250)
        print('vals', a.input_value(), b.input_value(), flush=True)
    except Exception as e: print('type err', e, flush=True)
    p.wait_for_timeout(600); mark('B typing done')
    p.evaluate("""()=>{const b=[...document.querySelectorAll('button')].find(e=>/حفظ|إضافة/.test(e.textContent.trim())); b&&b.click();}""")
    p.wait_for_timeout(2800); mark('B saved')
    click_text(p,'المواعيد'); p.wait_for_timeout(2400); mark('C appointments')
    click_text(p,'المدفوعات'); p.wait_for_timeout(2400); mark('D payments')
    click_text(p,'التقارير'); p.wait_for_timeout(2400); p.mouse.wheel(0,150); p.wait_for_timeout(1200); mark('E reports')
    click_text(p,'لوحة التحكم'); p.wait_for_timeout(2600); mark('F dashboard end')
    p.screenshot(path=str(OUT/'last.png'))
    v=p.video.path(); ctx.close(); b.close()
    shutil.move(v, str(OUT/'film_raw.webm')); print('saved')
