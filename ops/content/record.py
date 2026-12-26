import pathlib, shutil
from playwright.sync_api import sync_playwright

OUT = pathlib.Path('/workspace/seera/ops/content/video2'); RAW = OUT/'raw'
BASE = 'https://qwsaw4.github.io/seera/gym/'

def launch(pw, w=1080, h=1080):
    b = pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--disable-dev-shm-usage'])
    ctx = b.new_context(viewport={'width':w,'height':h}, record_video_dir=str(RAW),
                        record_video_size={'width':w,'height':h}, locale='ar-EG')
    p = ctx.new_page()
    return b, ctx, p

def save(b, ctx, p, name, shot=None):
    if shot:
        p.screenshot(path=str(OUT/f'{name}-end.png'))
    v = p.video.path(); ctx.close(); b.close()
    shutil.move(v, str(OUT/f'{name}.webm')); print('saved', name)

def v1(p):
    p.goto(BASE+'#members', wait_until='load'); p.wait_for_timeout(2500)
    p.evaluate("""()=>{const b=[...document.querySelectorAll('button,a')].find(e=>e.textContent.includes('إضافة الأعضاء')); b&&b.click();}""")
    p.wait_for_timeout(1000)
    inp = p.locator('input:visible'); n = inp.count()
    idx = {}
    for i in range(n):
        ph = inp.nth(i).get_attribute('placeholder') or ''
        val = inp.nth(i).input_value()
        if ph == '' and 'name' not in idx: idx['name'] = i
        elif '01' in ph: idx['phone'] = i
        elif val == '0': idx['amt'] = i
    print(idx)
    inp.nth(idx['name']).click(); p.wait_for_timeout(300); inp.nth(idx['name']).type('محمد سيد', delay=110); p.wait_for_timeout(400)
    inp.nth(idx['phone']).click(); p.wait_for_timeout(250); inp.nth(idx['phone']).type('01098765432', delay=80); p.wait_for_timeout(400)
    if 'amt' in idx:
        inp.nth(idx['amt']).click(); p.wait_for_timeout(250); inp.nth(idx['amt']).fill('400'); p.wait_for_timeout(500)
    p.wait_for_timeout(700)
    p.evaluate("""()=>{const b=[...document.querySelectorAll('button')].find(e=>e.textContent.trim()==='إضافة'); b&&b.click();}""")
    p.wait_for_timeout(2600)

def v2(p):
    p.goto(BASE+'#billing', wait_until='load'); p.wait_for_timeout(2500)
    p.mouse.wheel(0, 150); p.wait_for_timeout(800)
    ok = p.evaluate("""()=>{const b=[...document.querySelectorAll('button,a')].find(e=>e.textContent.trim()==='تجديد'); if(!b) return false; b.click(); return true;}""")
    print('renew', ok)
    p.wait_for_timeout(2600)

def v3(p):
    p.goto(BASE+'#dashboard', wait_until='load'); p.wait_for_timeout(2500)
    p.mouse.wheel(0, 200); p.wait_for_timeout(1200)
    try:
        bx = p.locator('svg rect').nth(3).bounding_box()
        if bx: p.mouse.move(bx['x']+bx['width']/2, bx['y']+bx['height']/2); p.wait_for_timeout(1600)
    except Exception as e: print('hover', e)
    p.wait_for_timeout(1500)

with sync_playwright() as pw:
    import sys
    which = sys.argv[1] if len(sys.argv)>1 else 'all'
    jobs = [('01-add-member', v1), ('02-renewals', v2), ('03-report', v3)]
    for name, fn in [j for j in jobs if which=='all' or j[0]==which]:
        b, ctx, p = launch(pw)
        try: fn(p)
        except Exception as e: print('ERR', name, e)
        save(b, ctx, p, name, shot=True)
