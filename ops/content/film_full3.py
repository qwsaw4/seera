import pathlib, shutil, time
from playwright.sync_api import sync_playwright
OUT=pathlib.Path('/workspace/seera/ops/content/film-full'); RAW=OUT/'raw'
OUT.mkdir(parents=True,exist_ok=True); RAW.mkdir(exist_ok=True)
BASE='https://qwsaw4.github.io/seera/gym/'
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
    mark('S1 dashboard'); p.mouse.wheel(0,100); p.wait_for_timeout(7200)
    click_text(p,'الأعضاء'); p.wait_for_timeout(2000); mark('S2 members')
    p.evaluate("""()=>{const b=[...document.querySelectorAll('button,a')].find(e=>e.textContent.includes('إضافة الأعضاء')); b&&b.click();}""")
    p.wait_for_timeout(1200); mark('S2b form')
    inp=p.locator('input:visible'); idx={}
    for i in range(inp.count()):
        ph=inp.nth(i).get_attribute('placeholder') or ''; v=inp.nth(i).input_value()
        if ph=='' and 'name' not in idx: idx['name']=i
        elif '01' in ph: idx['phone']=i
        elif v=='0': idx['amt']=i
    if 'name' in idx:
        inp.nth(idx['name']).click(); inp.nth(idx['name']).type('هشام فتحي', delay=85)
    if 'phone' in idx:
        inp.nth(idx['phone']).click(); inp.nth(idx['phone']).type('01277889900', delay=60)
    if 'amt' in idx:
        inp.nth(idx['amt']).click(); inp.nth(idx['amt']).fill('400')
    p.wait_for_timeout(500); mark('S2c typed')
    p.evaluate("""()=>{const b=[...document.querySelectorAll('button')].find(e=>e.textContent.trim()==='إضافة'); b&&b.click();}""")
    p.wait_for_timeout(3000); mark('S2d saved')
    p.evaluate("""()=>{const rows=[...document.querySelectorAll('tr,div')].filter(e=>/GM-1/.test(e.textContent||'')); if(rows.length) rows[0].click();}""")
    p.wait_for_timeout(2600); mark('S3 card')
    click_text(p,'مسح الكود'); p.wait_for_timeout(2800); mark('S3b scan')
    click_text(p,'المدفوعات'); p.wait_for_timeout(4000); mark('S4 payments')
    click_text(p,'الفوترة والتحصيل'); p.wait_for_timeout(4100); mark('S4b arrears')
    p.evaluate("""()=>{const b=[...document.querySelectorAll('button')].find(e=>e.textContent.trim()==='تجديد'); b&&b.click();}""")
    p.wait_for_timeout(2900); mark('S5 renew')
    p.evaluate("""()=>{const b=[...document.querySelectorAll('button')].find(e=>/^إلغاء$/.test(e.textContent.trim())); b&&b.click();}""")
    p.wait_for_timeout(700)
    p.evaluate("""()=>{const b=[...document.querySelectorAll('button')].find(e=>/تجميد/.test(e.textContent)); b&&b.click();}""")
    p.wait_for_timeout(3000); mark('S5b freeze')
    p.evaluate("""()=>{const b=[...document.querySelectorAll('button')].find(e=>/^إلغاء$/.test(e.textContent.trim())); b&&b.click();}""")
    p.wait_for_timeout(700)
    click_text(p,'الحصص'); p.wait_for_timeout(2200); mark('S6 classes')
    click_text(p,'المدربين'); p.wait_for_timeout(2300); mark('S6b trainers')
    click_text(p,'العملاء المحتملون'); p.wait_for_timeout(2800); mark('S7 leads')
    click_text(p,'متوقع يسيبوا الجيم'); p.wait_for_timeout(5300); mark('S8 churn')
    click_text(p,'المدفوعات'); p.wait_for_timeout(1500)
    p.evaluate("""()=>{const b=[...document.querySelectorAll('button,a')].find(e=>/وردية/.test(e.textContent)); b&&b.click();}""")
    p.wait_for_timeout(5900); mark('S9 cash')
    click_text(p,'التقارير'); p.wait_for_timeout(2500); p.mouse.wheel(0,120); p.wait_for_timeout(3800); mark('S10 reports')
    click_text(p,'الإعدادات'); p.wait_for_timeout(6400); mark('S11 settings')
    click_text(p,'لوحة التحكم'); p.wait_for_timeout(11200); mark('S12 dashboard end')
    p.screenshot(path=str(OUT/'last.png'))
    v=p.video.path(); ctx.close(); b.close(); shutil.move(v,str(OUT/'film_raw.webm')); print('saved')
