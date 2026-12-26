from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    p = b.new_page(viewport={'width':1080,'height':1080}, locale='ar-EG')
    p.goto('https://qwsaw4.github.io/seera/gym/', wait_until='load'); p.wait_for_timeout(2000)
    ins = p.locator('input')
    ins.nth(0).fill('admin'); ins.nth(1).fill('seera1234'); ins.nth(2).fill('seera1234')
    p.locator('button', has_text='إنشاء الحساب').first.click(); p.wait_for_timeout(2500)
    print('AFTER:', p.evaluate("()=>document.body.innerText.slice(0,400)"))
    print('--- nav', p.evaluate("()=>[...document.querySelectorAll('a')].map(e=>[(e.textContent||'').trim().slice(0,20), e.getAttribute('href')]).slice(0,20)"))
    print('--- buttons', p.evaluate("()=>[...document.querySelectorAll('button')].map(e=>(e.textContent||'').trim().slice(0,25)).slice(0,40)"))
    b.close()
