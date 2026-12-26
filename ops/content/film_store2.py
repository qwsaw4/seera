import pathlib, shutil, time
from playwright.sync_api import sync_playwright
OUT=pathlib.Path('/workspace/seera/ops/content/film-store'); RAW=OUT/'raw'
OUT.mkdir(parents=True,exist_ok=True); RAW.mkdir(exist_ok=True)
BASE='https://qwsaw4.github.io/seera/store/'
def click_text(p,txt):
    return p.evaluate("""(t)=>{const els=[...document.querySelectorAll('a,button,div,span')].filter(e=>e.textContent.trim()===t); if(!els.length) return false; els[0].click(); return true;}""",txt)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-dev-shm-usage'])
    ctx=b.new_context(viewport={'width':1080,'height':1080},record_video_dir=str(RAW),record_video_size={'width':1080,'height':1080},locale='ar-EG')
    p=ctx.new_page(); t0=time.time()
    def mark(s): print("%6.2f  %s"%(time.time()-t0,s),flush=True)
    p.goto(BASE,wait_until='load'); p.wait_for_timeout(1500)
    ins=p.locator('input')
    if ins.count()>=3:
        ins.nth(0).fill('admin'); ins.nth(1).fill('seera1234'); ins.nth(2).fill('seera1234')
        p.locator('button',has_text='إنشاء الحساب').first.click(); p.wait_for_timeout(2800)
    mark('A dashboard start')
    print('NAV', p.evaluate("()=>[...document.querySelectorAll('a')].map(e=>(e.textContent||'').trim()).filter(Boolean).slice(0,14)"), flush=True)
    p.mouse.wheel(0,120); p.wait_for_timeout(2200); mark('A dashboard end')
    click_text(p,'بيع سريع'); p.wait_for_timeout(2200); mark('B sale screen')
    p.evaluate("""()=>{const c=[...document.querySelectorAll('button,div')].filter(e=>e.offsetHeight>40&&e.offsetHeight<200&&/ج\u0645/.test(e.textContent)&&e.textContent.length<40); if(c.length) c[0].click();}""")
    p.wait_for_timeout(1500); mark('B item picked')
    p.evaluate("""()=>{const b=[...document.querySelectorAll('button')].find(e=>/الدفع|إتمام|تحصيل/.test(e.textContent)); b&&b.click();}""")
    p.wait_for_timeout(2500); mark('B paid')
    click_text(p,'الأصناف'); p.wait_for_timeout(2200); mark('C items')
    click_text(p,'الفواتير'); p.wait_for_timeout(2200); mark('D invoices')
    click_text(p,'المصاريف'); p.wait_for_timeout(2000); mark('E expenses')
    click_text(p,'التقارير'); p.wait_for_timeout(2400); p.mouse.wheel(0,150); p.wait_for_timeout(1200); mark('F reports')
    click_text(p,'لوحة التحكم'); p.wait_for_timeout(2400); mark('G dashboard end')
    p.screenshot(path=str(OUT/'last.png'))
    v=p.video.path(); ctx.close(); b.close(); shutil.move(v,str(OUT/'film_raw.webm')); print('saved')
