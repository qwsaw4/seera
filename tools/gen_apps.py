import json
#!/usr/bin/env python3
"""Generate the six demo app pages (ar/en x gym/clinic/store) from one template.

Every page loads the same engine; only window.APP changes: language, currency,
plans, seed data. Run from the repo root:  python3 tools/gen_apps.py
"""
import pathlib, subprocess

HEAD = """<!doctype html>
<html lang="__LANG__" dir="__DIR__">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<title>__TITLE__</title>
<meta name="description" content="__DESC__" />
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="manifest" href="./manifest.webmanifest" />
<meta name="theme-color" content="#0f766e" />
<meta name="apple-mobile-web-app-capable" content="yes" />
<link rel="apple-touch-icon" href="../assets/logo-256.png" />
<link rel="stylesheet" href="../assets/engine.css?v=__VER__" />
<style>
  __FONTCSS__
  .demo-strip{background:var(--accent-soft);color:var(--accent);font-size:12.5px;font-weight:700;padding:9px 16px;text-align:center;border-bottom:1px solid color-mix(in srgb,var(--accent) 20%,transparent)}
  .boot{min-height:100vh;display:grid;place-items:center;padding:40px}
  .boot-card{width:min(560px,100%);background:var(--surface);border:1px solid var(--border);border-radius:20px;padding:24px;box-shadow:var(--sh-2)}
  .boot-row{display:flex;gap:12px;align-items:center;margin-bottom:16px}
</style>
</head>
<body>
<div id="app">
  <div class="boot"><div class="boot-card">
    <div class="boot-row"><div class="sk" style="width:46px;height:46px;border-radius:14px"></div>
      <div style="flex:1"><div class="sk" style="width:45%;margin-bottom:8px"></div><div class="sk" style="width:30%;height:10px"></div></div></div>
    <div class="sk" style="width:100%;height:14px;margin-bottom:10px"></div>
    <div class="sk" style="width:82%;height:14px;margin-bottom:10px"></div>
    <div class="sk" style="width:60%;height:14px"></div>
  </div></div>
</div>
<script src="../assets/i18n.js?v=__VER__"></script>
<script>
/* ---- app config (the only per-vertical difference) ---- */
window.__errs = [];
window.addEventListener('error', function (e) { window.__errs.push((e.message || '') + ' @ ' + (e.filename || '').split('/').pop() + ':' + (e.lineno || '')); document.title = 'JSERR ' + window.__errs.join(' | '); });
(function () {
  const now = new Date();
  const iso = (x) => new Date(x.getTime() - x.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const d = (n) => { const x = new Date(now); x.setDate(x.getDate() + n); return iso(x); };
  window.APP = { __CONFIG__ };
})();
</script>
<script src="../assets/money.js?v=__VER__"></script>
<script src="../assets/licence.pub.js?v=__VER__"></script>
<script src="../assets/licence.js?v=__VER__"></script>
<script src="../assets/engine.js?v=__VER__"></script>
<script>
  if ('serviceWorker' in navigator) { window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {}); }); }
</script>
<script src="../assets/ui.js?v=__VER__"></script>
<script src="../assets/views.js?v=__VER__"></script>
<script src="../assets/views2.js?v=__VER__"></script>
<script src="../assets/views3.js?v=__VER__"></script>
<script src="../assets/views4.js?v=__VER__"></script>
<script src="../assets/views5.js?v=__VER__"></script>
<script src="../assets/views6.js?v=__VER__"></script>
<script src="../assets/views7.js?v=__VER__"></script>
<script src="../assets/views8.js?v=__VER__"></script>
<script src="../assets/bind.js?v=__VER__"></script>
<script src="../assets/vendor/qrcode.min.js?v=__VER__"></script>
<script src="../assets/vendor/jsQR.js?v=__VER__"></script>
<script src="../assets/qr.js?v=__VER__"></script>
<script>
(function () {
  window.SEERA_BOOT();
  const strip = document.createElement('div');
  strip.className = 'demo-strip';
  strip.innerHTML = __STRIP__;
  const sh = document.querySelector('.shell');
  if (sh) sh.prepend(strip);
  if (location.search.indexOf('debug=1') >= 0) {
    setTimeout(function () {
      const pre = document.createElement('pre');
      pre.id = '__err';
      pre.style.cssText = 'position:fixed;bottom:0;left:0;right:0;background:#111;color:#f66;font-size:12px;padding:8px;z-index:9999;white-space:pre-wrap';
      pre.textContent = 'ERRORS: ' + JSON.stringify(window.__errs);
      document.body.appendChild(pre);
    }, 500);
  }
})();
</script>
</body>
</html>
"""

AR_NAMES = ['أحمد سيد','محمود عبد الله','كريم فتحي','مصطفى ناصر','يوسف حسن','عمر خالد','هشام رفعت','سارة أحمد','منة الله سامي','نور محمود','ريم عمرو','حسام الدين','طه إبراهيم','زياد شريف','أمير وليد','فاطمة علي','سلمى يوسف','مروان أشرف']
EN_NAMES = ['Ahmed Sayed','Mahmoud Abdullah','Karim Fathy','Mostafa Nasser','Youssef Hassan','Omar Khaled','Hesham Refaat','Sara Ahmed','Mennah Samy','Nour Mahmoud','Reem Amr','Hossam Eldin','Taha Ibrahim','Ziad Sherif','Amir Walid','Fatma Ali','Salma Youssef','Marwan Ashraf']
# a neighbourhood gym has more than a handful of members: build a long, duplicate-free roster
# from first and family names so the demo shows a gym that looks like a gym
_AR_FIRST = ['أحمد','محمود','كريم','مصطفى','يوسف','عمر','هشام','حسام','طه','زياد','أمير','مروان','إسلام','سامح','أيمن','رامي','طارق','خالد','محمد','علي','سيد','إبراهيم','فتحي','ناصر','شريف','وليد','عبد الله','رفعت','سليم','فؤاد','صابر','منير','جمال','ماهر','حمدي','عزت','بدر','أنس','عماد','شادي']
_AR_LAST = ['سيد','عبد الله','فتحي','ناصر','حسن','خالد','رفعت','أحمد','سامي','محمود','عمرو','الدين','إبراهيم','شريف','وليد','علي','يوسف','أشرف','سليم','فؤاد','كمال','جمال','ماهر','صابر','عادل','لطفي','حمدي','منير','فتحي','عزت']
AR_GYM_NAMES = []
for _f in _AR_FIRST:
    for _l in _AR_LAST:
        _n = _f + ' ' + _l
        if _n not in AR_GYM_NAMES: AR_GYM_NAMES.append(_n)
AR_GYM_NAMES = AR_GYM_NAMES[:96]
_EN_FIRST = ['Ahmed','Mahmoud','Karim','Mostafa','Youssef','Omar','Hesham','Hossam','Taha','Ziad','Amir','Marwan','Islam','Sameh','Ayman','Ramy','Tarek','Khaled','Mohamed','Ali','Sayed','Ibrahim','Fathy','Nasser','Sherif','Walid','Abdullah','Refaat','Selim','Fouad']
_EN_LAST = ['Sayed','Abdullah','Fathy','Nasser','Hassan','Khaled','Refaat','Ahmed','Samy','Mahmoud','Amr','Eldin','Ibrahim','Sherif','Walid','Ali','Youssef','Ashraf','Selim','Fouad']
EN_GYM_NAMES = []
for _f in _EN_FIRST:
    for _l in _EN_LAST:
        _n = _f + ' ' + _l
        if _n not in EN_GYM_NAMES: EN_GYM_NAMES.append(_n)
EN_GYM_NAMES = EN_GYM_NAMES[:96]

AR_PATIENTS = ['مريم عبد الرحمن','خالد سليم','هدى فؤاد','إسلام رشاد','نهى كمال','سامح جمال','دعاء ماهر','أيمن صابر','شيماء عادل','عمرو لطفي','بسمة حمدي','طارق منير','ياسمين فتحي','رامي عزت']
EN_PATIENTS = ['Mariam Abdelrahman','Khaled Selim','Hoda Fouad','Islam Rashad','Noha Kamal','Sameh Gamal','Duaa Maher','Ayman Saber','Shaimaa Adel','Amr Lotfy','Basmah Hamdy','Tarek Mounir','Yasmin Fathy','Ramy Ezzat']

GYM_PLANS_AR = "[{id:'m',name:'شهر واحد',months:1,price:400},{id:'q',name:'3 شهور',months:3,price:1000},{id:'h',name:'6 شهور',months:6,price:1800}]"
GYM_PLANS_EN = "[{id:'m',name:'Monthly',months:1,price:35},{id:'q',name:'3 months',months:3,price:90},{id:'h',name:'6 months',months:6,price:165}]"
CLINIC_PLANS_AR = "[{id:'c',name:'كشف',days:20,price:250},{id:'f',name:'متابعة',days:15,price:150},{id:'p',name:'جلسة علاج طبيعي',days:45,price:300}]"
CLINIC_PLANS_EN = "[{id:'c',name:'Consultation',days:20,price:30},{id:'f',name:'Follow-up',days:15,price:18},{id:'p',name:'Physio session',days:45,price:35}]"

AR_TRAINERS = "[{name:'كابتن محمود',phone:'01001112223',specialty:'كمال أجسام',rate:6000,type:'monthly'},{name:'كابتن رامي',phone:'01112223334',specialty:'كروس فيت',rate:80,type:'session'},{name:'كابتن هبة',phone:'01223334445',specialty:'زومبا',rate:70,type:'session'}]"
EN_TRAINERS = "[{name:'Coach Mahmoud',phone:'01001112223',specialty:'Strength',rate:400,type:'monthly'},{name:'Coach Rami',phone:'01112223334',specialty:'CrossFit',rate:25,type:'session'},{name:'Coach Heba',phone:'01223334445',specialty:'Zumba',rate:22,type:'session'}]"

GYM_CLASSES = ("[{name:'كروس فيت',day:0,hour:18,minute:0,duration:60,trainerId:'t10',capacity:14},"
 "{name:'زومبا',day:1,hour:19,minute:30,duration:45,trainerId:'t12',capacity:18},"
 "{name:'حديد',day:2,hour:17,minute:0,duration:60,trainerId:'t10',capacity:12},"
 "{name:'كارديو',day:3,hour:8,minute:0,duration:45,trainerId:'t11',capacity:16},"
 "{name:'كروس فيت',day:4,hour:18,minute:0,duration:60,trainerId:'t11',capacity:14},"
 "{name:'زومبا',day:5,hour:11,minute:0,duration:45,trainerId:'t12',capacity:18},"
 "{name:'حديد',day:6,hour:10,minute:0,duration:60,trainerId:'t10',capacity:12}]")
GYM_CLASSES_EN = ("[{name:'CrossFit',day:0,hour:18,minute:0,duration:60,trainerId:'t10',capacity:14},"
 "{name:'Zumba',day:1,hour:19,minute:30,duration:45,trainerId:'t12',capacity:18},"
 "{name:'Strength',day:2,hour:17,minute:0,duration:60,trainerId:'t10',capacity:12},"
 "{name:'Cardio',day:3,hour:8,minute:0,duration:45,trainerId:'t11',capacity:16},"
 "{name:'CrossFit',day:4,hour:18,minute:0,duration:60,trainerId:'t11',capacity:14},"
 "{name:'Zumba',day:5,hour:11,minute:0,duration:45,trainerId:'t12',capacity:18},"
 "{name:'Strength',day:6,hour:10,minute:0,duration:60,trainerId:'t10',capacity:12}]")

def clinic_appts(ar):
    names = ['كشف', 'متابعة', 'جلسة علاج طبيعي'] if ar else ['Consultation', 'Follow-up', 'Physio session']
    prices = [250, 150, 300] if ar else [30, 18, 35]
    rows = []
    plan = [(0, 10, 0), (0, 11, 30), (0, 13, 0), (1, 9, 30), (1, 12, 0), (2, 10, 30), (2, 16, 0), (3, 11, 0)]
    for i, (day, hour, minute) in enumerate(plan):
        k = i % 3
        rows.append("{patientId:'m%d',name:'%s',price:%d,date:d(%d),hour:%d,minute:%d,duration:%d,done:%s}" % (
            1000 + i, names[k], prices[k], day, hour, minute, [20, 15, 45][k], 'true' if day == 0 and i < 2 else 'false'))
    return '[' + ','.join(rows) + ']'

AR_EXP = "[{daysAgo:4,category:'rent',amount:6000,note:'إيجار الشهر'},{daysAgo:3,category:'salary',amount:9500,note:'مرتبات الفريق'},{daysAgo:6,category:'util',amount:1350,note:'كهربا ومياه'},{daysAgo:9,category:'tools',amount:780,note:'أدوات ومستلزمات'},{daysAgo:12,category:'marketing',amount:600,note:'إعلان ممول'},{daysAgo:33,category:'rent',amount:6000,note:'إيجار الشهر اللي فات'},{daysAgo:35,category:'salary',amount:9500,note:'مرتبات'},{daysAgo:65,category:'rent',amount:6000,note:'إيجار الشهر'},{daysAgo:66,category:'salary',amount:9500,note:'مرتبات الفريق'},{daysAgo:70,category:'util',amount:1290,note:'كهربا ومياه'},{daysAgo:95,category:'rent',amount:6000,note:'إيجار الشهر'},{daysAgo:96,category:'salary',amount:9200,note:'مرتبات الفريق'},{daysAgo:100,category:'util',amount:1180,note:'كهربا ومياه'},{daysAgo:125,category:'rent',amount:6000,note:'إيجار الشهر'},{daysAgo:126,category:'salary',amount:9000,note:'مرتبات الفريق'},{daysAgo:130,category:'util',amount:1420,note:'كهربا ومياه'},{daysAgo:155,category:'rent',amount:6000,note:'إيجار الشهر'},{daysAgo:156,category:'salary',amount:8800,note:'مرتبات الفريق'},{daysAgo:160,category:'util',amount:1250,note:'كهربا ومياه'},]"
EN_EXP = "[{daysAgo:4,category:'rent',amount:900,note:'Rent'},{daysAgo:3,category:'salary',amount:1400,note:'Team salaries'},{daysAgo:6,category:'util',amount:180,note:'Utilities'},{daysAgo:9,category:'tools',amount:120,note:'Supplies'},{daysAgo:12,category:'marketing',amount:90,note:'Paid ads'},{daysAgo:33,category:'rent',amount:900,note:'Rent'},{daysAgo:35,category:'salary',amount:1400,note:'Salaries'},{daysAgo:65,category:'rent',amount:900,note:'Rent'},{daysAgo:66,category:'salary',amount:1400,note:'Team salaries'},{daysAgo:70,category:'util',amount:170,note:'Utilities'},{daysAgo:95,category:'rent',amount:900,note:'Rent'},{daysAgo:96,category:'salary',amount:1350,note:'Team salaries'},{daysAgo:100,category:'util',amount:160,note:'Utilities'},{daysAgo:125,category:'rent',amount:900,note:'Rent'},{daysAgo:126,category:'salary',amount:1300,note:'Team salaries'},{daysAgo:130,category:'util',amount:190,note:'Utilities'},{daysAgo:155,category:'rent',amount:900,note:'Rent'},{daysAgo:156,category:'salary',amount:1250,note:'Team salaries'},{daysAgo:160,category:'util',amount:175,note:'Utilities'},]"

AR_ITEMS = ("[{name:'أرز مصري 1 كجم',cost:22,price:30,stock:48,low:10,code:'A-101'},{name:'زيت عافية 1 لتر',cost:78,price:95,stock:26,low:8,code:'A-102'},"
 "{name:'سكر 1 كجم',cost:28,price:36,stock:60,low:12,code:'A-103'},{name:'شاي العروسة 250 جم',cost:38,price:50,stock:34,low:10,code:'A-104'},"
 "{name:'لبن جهينة 1 لتر',cost:32,price:40,stock:18,low:12,code:'A-105'},{name:'مكرونة 400 جم',cost:11,price:16,stock:80,low:20,code:'A-106'},"
 "{name:'صلصة 320 جم',cost:14,price:20,stock:40,low:12,code:'A-107'},{name:'تونة 140 جم',cost:24,price:32,stock:22,low:10,code:'A-108'},"
 "{name:'مياه 1.5 لتر',cost:4,price:7,stock:120,low:30,code:'A-109'},{name:'بيض طبق 30',cost:135,price:160,stock:9,low:6,code:'A-110'},"
 "{name:'جبنة رومي 250 جم',cost:70,price:90,stock:14,low:6,code:'A-111'},{name:'نسكافيه 100 جم',cost:95,price:120,stock:5,low:6,code:'A-112'}]")
EN_ITEMS = ("[{name:'Rice 1kg',cost:2.2,price:3.5,stock:48,low:10,code:'A-101'},{name:'Olive oil 1L',cost:9.5,price:13,stock:26,low:8,code:'A-102'},"
 "{name:'Sugar 1kg',cost:1.6,price:2.4,stock:60,low:12,code:'A-103'},{name:'Tea 250g',cost:3.8,price:5.5,stock:34,low:10,code:'A-104'},"
 "{name:'Milk 1L',cost:1.9,price:2.8,stock:18,low:12,code:'A-105'},{name:'Pasta 400g',cost:0.9,price:1.6,stock:80,low:20,code:'A-106'},"
 "{name:'Tomato paste',cost:1.1,price:1.9,stock:40,low:12,code:'A-107'},{name:'Tuna 140g',cost:1.8,price:2.9,stock:22,low:10,code:'A-108'},"
 "{name:'Water 1.5L',cost:0.3,price:0.7,stock:120,low:30,code:'A-109'},{name:'Eggs (30)',cost:5.5,price:7.5,stock:9,low:6,code:'A-110'},"
 "{name:'Cheese 250g',cost:4.2,price:6,stock:14,low:6,code:'A-111'},{name:'Instant coffee 100g',cost:6.5,price:9,stock:5,low:6,code:'A-112'}]")

CFG = {
 'gym': dict(title='إدارة الجيم — سيرة', desc='برنامج إدارة جيم: أعضاء، اشتراكات، حضور، مدفوعات، حصص، مدربين، مصاريف وتقارير — نسخة تجريبية من سيرة.',
   strip="'نسخة تجريبية ببيانات وهمية — برنامج إدارة الجيم <b>2500 ج.م</b> مرة واحدة، باسم جيمك وعلى بياناتك. <a href=\"https://wa.me/201030162567?text=%D8%B9%D8%A7%D9%8A%D8%B2%20%D8%A3%D8%B4%D9%88%D9%81%20%D8%A8%D8%B1%D9%86%D8%A7%D9%85%D8%AC%20%D8%A7%D9%84%D8%AC%D9%8A%D9%85\" target=\"_blank\" rel=\"noopener\" style=\"text-decoration:underline\">اطلبه على الواتس</a>'",
   body="""kind:'gym', lang:'ar-eg', codePrefix:'GM', user:'أحمد المصري', defaultName:'جيم النخبة',
    phone:'01001234567', address:'6 شارع التحرير، المنوفية', currency:'ج.م', currencyBefore:false,
    plans: %s,
    seed: { planWeights: [41, 22, 33], names: %s, methods: ['كاش','فودافون كاش','انستاباي'], trainers: %s, classes: %s, expenses: %s,
      notes: ['إصابة قديمة في الركبة','هدف: نزول وزن','مبتدئ — برنامج تأهيل',''] }""" % (GYM_PLANS_AR, AR_GYM_NAMES, AR_TRAINERS, GYM_CLASSES, AR_EXP)),
 'gym-en': dict(title='Gym Manager — Seera', desc='Gym management software: members, plans, attendance, payments, classes, trainers, expenses and reports. Live demo by Seera.',
   strip="'Live demo with sample data — the full program is <b>2,500 EGP</b> once, set up with your own data. <a href=\"https://wa.me/201030162567\" target=\"_blank\" rel=\"noopener\" style=\"text-decoration:underline\">Message us on WhatsApp</a>'",
   body="""kind:'gym-en', lang:'en', locale:'en-US', currency:'EGP', currencyBefore:true, codePrefix:'GM',
    user:'Omar Khaled', defaultName:'Elite Fitness Club', phone:'+20 100 123 4567', address:'12 Tahrir St, Menoufia',
    plans: %s,
    seed: { planWeights: [41, 22, 33], names: %s, methods: ['Cash','Card','InstaPay'], trainers: %s, classes: %s, expenses: %s,
      notes: ['Old knee injury','Goal: lose weight','Beginner - rehab plan',''] }""" % (GYM_PLANS_EN, EN_GYM_NAMES, EN_TRAINERS, GYM_CLASSES_EN, EN_EXP)),
 'clinic': dict(title='إدارة العيادة — سيرة', desc='برنامج إدارة عيادة: مرضى، مواعيد، خدمات، مدفوعات، مصاريف وتقارير — نسخة تجريبية من سيرة.',
   strip="'نسخة تجريبية ببيانات وهمية — برنامج إدارة العيادة <b>2500 ج.م</b> مرة واحدة، باسم عيادتك وعلى بياناتك. <a href=\"https://wa.me/201030162567?text=%D8%B9%D8%A7%D9%8A%D8%B2%20%D8%A3%D8%B4%D9%88%D9%81%20%D8%A8%D8%B1%D9%86%D8%A7%D9%85%D8%AC%20%D8%A7%D9%84%D8%B9%D9%8A%D8%A7%D8%AF%D8%A9\" target=\"_blank\" rel=\"noopener\" style=\"text-decoration:underline\">اطلبه على الواتس</a>'",
   body="""kind:'clinic', lang:'ar-eg', codePrefix:'PT', user:'د. هالة منصور', defaultName:'عيادة د. هالة منصور',
    phone:'01009876543', address:'3 شارع الجيش، شبين الكوم', currency:'ج.م', currencyBefore:false,
    plans: %s,
    seed: { names: %s, methods: ['كاش','فودافون كاش','انستاباي'], classes: %s, expenses: %s,
      notes: ['حساسية من البنسلين','متابعة ضغط',''] }""" % (CLINIC_PLANS_AR, AR_PATIENTS, clinic_appts(True), AR_EXP)),
 'clinic-en': dict(title='Clinic Manager — Seera', desc='Clinic management software: patients, appointments, services, payments, expenses and reports. Live demo by Seera.',
   strip="'Live demo with sample data — the full program is <b>2,500 EGP</b> once, set up with your own data. <a href=\"https://wa.me/201030162567\" target=\"_blank\" rel=\"noopener\" style=\"text-decoration:underline\">Message us on WhatsApp</a>'",
   body="""kind:'clinic-en', lang:'en', locale:'en-US', currency:'EGP', currencyBefore:true, codePrefix:'PT',
    user:'Dr. Hala Mansour', defaultName:'Mansour Clinic', phone:'+20 100 987 6543', address:'3 El Geish St, Shebin',
    plans: %s,
    seed: { names: %s, methods: ['Cash','Card','InstaPay'], classes: %s, expenses: %s,
      notes: ['Penicillin allergy','Blood pressure follow-up',''] }""" % (CLINIC_PLANS_EN, EN_PATIENTS, clinic_appts(False), EN_EXP)),
 'store': dict(title='إدارة المحل — سيرة', desc='برنامج إدارة محل: أصناف، مخزون، بيع سريع، فواتير، مصاريف وتقارير — نسخة تجريبية من سيرة.',
   strip="'نسخة تجريبية ببيانات وهمية — برنامج إدارة المحل <b>2500 ج.م</b> مرة واحدة، باسم محلك وعلى بياناتك. <a href=\"https://wa.me/201030162567?text=%D8%B9%D8%A7%D9%8A%D8%B2%20%D8%A3%D8%B4%D9%88%D9%81%20%D8%A8%D8%B1%D9%86%D8%A7%D9%85%D8%AC%20%D8%A7%D9%84%D9%85%D8%AD%D9%84\" target=\"_blank\" rel=\"noopener\" style=\"text-decoration:underline\">اطلبه على الواتس</a>'",
   body="""kind:'store', lang:'ar-eg', codePrefix:'SKU', user:'الحاج سيد', defaultName:'سوبر ماركت النور',
    phone:'01005556667', address:'12 شارع الجمهورية، أشمون', currency:'ج.م', currencyBefore:false,
    plans: [{id:'x',name:'بيع',days:30,price:0}],
    seed: { names: %s, methods: ['كاش','فودافون كاش','انستاباي'], items: %s, expenses: %s }""" % (AR_NAMES, AR_ITEMS, AR_EXP)),
 'store-en': dict(title='Shop Manager — Seera', desc='Shop management software: items, stock, point of sale, invoices, expenses and reports. Live demo by Seera.',
   strip="'Live demo with sample data — the full program is <b>2,500 EGP</b> once, set up with your own data. <a href=\"https://wa.me/201030162567\" target=\"_blank\" rel=\"noopener\" style=\"text-decoration:underline\">Message us on WhatsApp</a>'",
   body="""kind:'store-en', lang:'en', locale:'en-US', currency:'EGP', currencyBefore:true, codePrefix:'SKU',
    user:'Sam Reed', defaultName:'Corner Market', phone:'+1 415 555 0134', address:'88 Market St',
    plans: [{id:'x',name:'Sale',days:30,price:0}],
    seed: { names: %s, methods: ['Cash','Card','InstaPay'], items: %s, expenses: %s }""" % (EN_NAMES, EN_ITEMS, EN_EXP)),
}

def _build_stamp():
    """A stamp that names the build without drifting on rebase: the content hash of the
    shared assets, so the same code always carries the same ?v= and any change moves it."""
    import hashlib
    root = pathlib.Path(__file__).resolve().parent.parent / 'assets'
    h = hashlib.sha1()
    for f in sorted(root.rglob('*')):
        if f.is_file() and f.suffix in ('.js', '.css'):
            h.update(f.name.encode('utf-8'))
            h.update(f.read_bytes())
    return h.hexdigest()[:10]


VER = _build_stamp()


def main():
    root = pathlib.Path(__file__).resolve().parent.parent
    for kind, c in CFG.items():
        en = kind.endswith('-en')
        html = (HEAD.replace('__LANG__', 'en' if en else 'ar')
                    .replace('__DIR__', 'ltr' if en else 'rtl')
                    .replace('__TITLE__', c['title'])
                    .replace('__DESC__', c['desc'])
                    .replace('__FONTCSS__', "body{font-family:'Inter','Segoe UI',system-ui,sans-serif;letter-spacing:-.01em}" if en else '')
                    .replace('__CONFIG__', c['body'])
                    .replace('__VER__', VER)
                    .replace('__STRIP__', c['strip']))
        out = root / kind / 'index.html'
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(html, encoding='utf-8')
        print('wrote', out.relative_to(root))
        name = c['title'].split(' — ')[0]
        man = {
            'name': c['title'], 'short_name': name[:12],
            'start_url': './', 'scope': './', 'display': 'standalone',
            'background_color': '#ffffff', 'theme_color': '#0f766e',
            'dir': 'ltr' if en else 'rtl', 'lang': 'en' if en else 'ar-EG',
            'icons': [
                {'src': '../assets/logo-256.png', 'sizes': '256x256', 'type': 'image/png', 'purpose': 'any'},
                {'src': '../assets/logo.svg', 'sizes': 'any', 'type': 'image/svg+xml'},
            ],
        }
        (root / kind / 'manifest.webmanifest').write_text(json.dumps(man, ensure_ascii=False, indent=1), encoding='utf-8')
        assets = ['index.html', 'manifest.webmanifest',
                  '../assets/engine.js', '../assets/engine.css', '../assets/money.js', '../assets/ui.js',
                  '../assets/views.js', '../assets/views2.js', '../assets/views3.js', '../assets/views4.js',
                  '../assets/views5.js', '../assets/views6.js', '../assets/views7.js', '../assets/views8.js',
                  '../assets/bind.js', '../assets/i18n.js', '../assets/qr.js', '../assets/licence.js',
                  '../assets/licence.pub.js', '../assets/logo.svg', '../assets/logo-256.png']
        sw = ("/* Seera service worker - the shell opens with no signal. Data already lives on the device. */\n"
              "const CACHE = 'seera-%s-%s';\n"
              "const PRECACHE = %s;\n"
              "self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE).catch(() => {}))); });\n"
              "self.addEventListener('activate', (e) => { e.waitUntil(self.clients.claim()); });\n"
              "self.addEventListener('fetch', (e) => {\n"
              "  const req = e.request;\n"
              "  if (req.method !== 'GET') return;\n"
              "  const url = new URL(req.url);\n"
              "  if (url.origin !== location.origin) return;\n"
              "  e.respondWith((async () => {\n"
              "    const cache = await caches.open(CACHE);\n"
              "    const hit = await cache.match(req, { ignoreSearch: true });\n"
              "    if (hit) { fetch(req).then((r) => { if (r && r.ok) cache.put(req, r.clone()); }).catch(() => {}); return hit; }\n"
              "    try { const res = await fetch(req); if (res && res.ok) cache.put(req, res.clone()); return res; }\n"
              "    catch (err) { if (req.mode === 'navigate') { const s = await cache.match('index.html', { ignoreSearch: true }); if (s) return s; } throw err; }\n"
              "  })());\n"
              "});\n") % (kind, VER, json.dumps(assets))
        (root / kind / 'sw.js').write_text(sw, encoding='utf-8')
        print('wrote', (root / kind / 'sw.js').relative_to(root))

if __name__ == '__main__':
    main()
