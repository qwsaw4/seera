from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    p = b.new_page(viewport={'width':1080,'height':1080}, locale='ar-EG')
    p.goto('https://qwsaw4.github.io/seera/gym/', wait_until='load'); p.wait_for_timeout(2500)
    print(p.evaluate("()=>document.body.innerText.slice(0,700)"))
    print('--- inputs', p.evaluate("()=>[...document.querySelectorAll('input,button,a')].map(e=>({tag:e.tagName,txt:(e.textContent||'').trim().slice(0,25),ph:e.getAttribute('placeholder')||'',id:e.id||''})).slice(0,15)"))
    print('--- storage', p.evaluate("()=>JSON.stringify(Object.keys(localStorage))"))
    b.close()
