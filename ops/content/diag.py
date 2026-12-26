from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    p = b.new_context(viewport={'width':1080,'height':1080}, locale='ar-EG').new_page()
    p.goto('https://qwsaw4.github.io/seera/gym/', wait_until='load'); p.wait_for_timeout(2500)
    txt = p.evaluate("()=>document.body.innerText")
    print('---TEXT---'); print(txt[:600].replace('\n',' | '))
    print('---CANDIDATES---')
    cands = p.evaluate("""()=>[...document.querySelectorAll('button,a,div,span,li')].map(e=>e.textContent.trim()).filter(t=>t && t.length<25 && /فاتور|تحصيل|مدفوع|تجديد/.test(t))""")
    print(cands[:20])
    print('---HREF---', p.evaluate("()=>[...document.querySelectorAll('a')].map(a=>a.getAttribute('href')).slice(0,15)"))
    b.close()
