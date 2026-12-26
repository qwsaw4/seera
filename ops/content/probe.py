from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    p = b.new_page(viewport={'width':1080,'height':1080}, locale='ar-EG')
    p.goto('https://qwsaw4.github.io/seera/gym/', wait_until='load'); p.wait_for_timeout(2500)
    nav = p.evaluate("""()=>[...document.querySelectorAll('a,button')].map(e=>({t:(e.textContent||'').trim().slice(0,30), h:e.getAttribute('href')||''})).filter(x=>x.t||x.h)""")
    for n in nav[:40]: print(n)
    print('--- headings')
    print(p.evaluate("()=>[...document.querySelectorAll('h1,h2,h3')].map(e=>e.textContent.trim()).slice(0,20)"))
    b.close()
