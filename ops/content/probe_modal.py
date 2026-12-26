from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    p=b.new_page(viewport={'width':1080,'height':1080},locale='ar-EG')
    p.goto('https://qwsaw4.github.io/seera/clinic/',wait_until='load'); p.wait_for_timeout(1800)
    ins=p.locator('input')
    if ins.count()>=3:
        ins.nth(0).fill('admin'); ins.nth(1).fill('seera1234'); ins.nth(2).fill('seera1234')
        p.locator('button',has_text='إنشاء الحساب').first.click(); p.wait_for_timeout(2500)
    p.evaluate("""()=>{const b=[...document.querySelectorAll('button,a')].find(e=>/المرضى/.test(e.textContent.trim())); b&&b.click();}""")
    p.wait_for_timeout(1500)
    p.evaluate("""()=>{const b=[...document.querySelectorAll('button,a')].find(e=>/إضافة المريض|مريض جديد/.test(e.textContent)); b&&b.click();}""")
    p.wait_for_timeout(1500)
    print('frames', [f.url for f in p.frames])
    print('all inputs', p.evaluate("()=>document.querySelectorAll('input').length"))
    print('dialog html', p.evaluate("()=>{const d=[...document.querySelectorAll('div')].find(e=>e.className&&String(e.className).includes('fixed')&&e.offsetWidth>400); return d? d.outerHTML.slice(0,600):'none';}"))
    b.close()
