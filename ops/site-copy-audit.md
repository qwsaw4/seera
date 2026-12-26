# سيرة — site copy audit, with the exact replacement text

Checked against the live deploy at `https://seera-deploy.vercel.app` and the repo at `07911a4`.
Two of these are bugs, not copy: a link that 404s and two pages that quote different prices for the same product. Those two go first.

---

## 0. Fix before anything else

**a) `/gym-sell/` does not exist on the new host.** `curl https://seera-deploy.vercel.app/gym-sell/` returns 404, and `portfolio/index.html:259` links "تفاصيل الخدمة" straight to `gym-sell/index.html`. Anyone who clicks the gym card on the portfolio page lands on a 404.

Replace `portfolio/index.html:259`:

```html
<div class="body"><h3>إدارة الجيم — ٢٥٠٠ ج</h3><p>أعضاء، اشتراكات، تجديدات، حضور، ومدفوعات · <b>جرّبه الآن</b> · <a href="gym/" style="color:var(--accent);font-weight:700">تفاصيل الخدمة</a></p></div>
```

Either ship `gym-sell/` on the new host, or keep the link pointing at `gym/`. Do not leave a dead link on the page we send buyers to.

**b) The shop price is wrong on the portfolio page.** `portfolio/index.html:271` says `مخزون وفواتير — ٢٠٠٠ ج`, while the sales playbook and every outreach message say **2,500 EGP** for the shop program. A buyer who reads both pages sees two prices.

```html
<div class="body"><h3>مخزون وفواتير — ٢٥٠٠ ج</h3><p>للمحلات: أصناف، مخزون، فواتير، وتنبيه قبل النفاد · <b>جرّبه الآن</b></p></div>
```

---

## 1. Home page (`index.html`)

The page already does the important things: one offer above the fold, the live demo as the primary button, a price section, one contact path. Two changes.

**a) Put the price in the hero.** Line 175 currently reads:

```html
<div class="note"><span><b>دفعة واحدة</b> من غير اشتراك شهري</span><span><b>تسليم في أيام</b> مش شهور</span><span><b>شهر دعم</b> بعد التسليم</span></div>
```

Replace with:

```html
<div class="note"><span><b>٢٥٠٠ ج.م</b> مرة واحدة، من غير اشتراك شهري</span><span><b>تسليم في أيام</b> مش شهور</span><span><b>شهر دعم</b> بعد التسليم</span></div>
```

Reason: a visitor who does not scroll never learns the price, and "غالي؟" is the first objection. The number costs nothing to show and filters the people who will never buy.

**b) The non-Egypt tier is a dollar conversion, and we decided against that.** Line 224:

```html
<div class="t"><span class="eyebrow">بره مصر</span><b>USD 149</b><span>One-time. English build, delivered in days, one month of support.</span></div>
```

Replace with:

```html
<div class="t"><span class="eyebrow">بره مصر</span><b>بعملة بلدك</b><span>One-time, priced for your market in your currency — English build, delivered in days, one month of support. Ask for the price in your country.</span></div>
```

Reason: the pricing-by-country table prices each market on what that market pays, not on a converted Egyptian number. A fixed USD 149 contradicts it in the first screen, and it is the number a Saudi or Kuwaiti buyer will anchor on.

---

## 2. The three demo builds (`gym/`, `clinic/`, `store/`)

There is already a demo strip at the top of each build (`gym/index.html:63-64`, and `assets/i18n.js:115` for the shared wording). It is honest, which is right, but it does no work: no price, no next step, no link.

Replace the strip text with a link, one per build:

**`gym/index.html:63-64`** — replace the `textContent` line with:

```js
  strip.innerHTML = 'نسخة تجريبية ببيانات وهمية — برنامج إدارة الجيم <b>٢٥٠٠ ج.م</b> مرة واحدة، باسم جيمك وعلى بياناتك. <a href="https://wa.me/201030162567?text=%D8%B9%D8%A7%D9%8A%D8%B2%20%D8%A3%D8%B4%D9%88%D9%81%20%D8%A8%D8%B1%D9%86%D8%A7%D9%85%D8%AC%20%D8%A7%D9%84%D8%AC%D9%8A%D9%85" target="_blank" rel="noopener" style="text-decoration:underline">اطلبه على الواتس</a>';
```

**Clinic** (`clinic/index.html`, same block):

```js
  strip.innerHTML = 'نسخة تجريبية ببيانات وهمية — برنامج إدارة العيادة <b>٢٥٠٠ ج.م</b> مرة واحدة، باسم عيادتك وعلى بياناتك. <a href="https://wa.me/201030162567?text=%D8%B9%D8%A7%D9%8A%D8%B2%20%D8%A3%D8%B4%D9%88%D9%81%20%D8%A8%D8%B1%D9%86%D8%A7%D9%85%D8%AC%20%D8%A7%D9%84%D8%B9%D9%8A%D8%A7%D8%AF%D8%A9" target="_blank" rel="noopener" style="text-decoration:underline">اطلبه على الواتس</a>';
```

**Store** (`store/index.html`, same block):

```js
  strip.innerHTML = 'نسخة تجريبية ببيانات وهمية — برنامج إدارة المحل <b>٢٥٠٠ ج.م</b> مرة واحدة، باسم محلك وعلى بياناتك. <a href="https://wa.me/201030162567?text=%D8%B9%D8%A7%D9%8A%D8%B2%20%D8%A3%D8%B4%D9%88%D9%81%20%D8%A8%D8%B1%D9%86%D8%A7%D9%85%D8%AC%20%D8%A7%D9%84%D9%85%D8%AD%D9%84" target="_blank" rel="noopener" style="text-decoration:underline">اطلبه على الواتس</a>';
```

**English builds** (`assets/i18n.js:115`, `demo_strip`):

```
demo_strip: 'Live demo with sample data — the full program is 2,500 EGP once, set up with your own data. <a href="https://wa.me/201030162567" target="_blank" rel="noopener">Message us on WhatsApp</a>.',
```

Reason: the strip is the one place a visitor is guaranteed to see, and right now it asks them to "اطلب نسخة" without telling them the price or where to ask. The price in the strip also answers the question the video made them ask.

If the strip must stay plain text (no HTML), then at least: `نسخة تجريبية ببيانات وهمية — برنامج إدارة الجيم ٢٥٠٠ ج.م مرة واحدة. اطلبه على الواتس 01030162567.`

---

## 3. Portfolio page (`portfolio/index.html`)

**a) Line 147 — scarcity we cannot stand behind.** The page says `● أول ٥ عملاء بسعر الإطلاق`, but 499 EGP is the standing price, not a launch discount, and we cannot show five clients who paid it.

```html
  <span class="pill">● تسليم في ٢٤ ساعة، والدفع بعد ما تشوف المعاينة</span>
```

**b) Line 274 — the delivery promise.** It says `التسليم خلال ٧٢ ساعة`. That is the promise we make in outreach for the management programs, and it is fine there because it counts from the moment we have their data. On the portfolio page it reads as "your site in 72 hours" next to a 24-hour offer, which is confusing.

```html
  <p style="color:var(--muted);font-size:14.5px;margin-top:18px">البرامج بتتسلّم في ٣ أيام عمل من استلام بياناتك: باسم نشاطك، ببياناتك، مع تدريب قصير على الاستخدام، وشهر دعم مجاني.</p>
```

**c) The three program cards have no link.** Only the gym card has one, and it 404s (item 0a). Give each card a real demo link so the page has one next step per card:

- gym card → `gym/`
- clinic card → `clinic/`
- shop card → `store/`

---

## 4. What I did not change, and why

- **The home page's single offer stays the gym.** It is the vertical we have the most material for and the one the video leads with. The clinic and store get their own pages and posts, not a second offer in the hero.
- **No testimonial, no client count, no review block** until there is a real client who agrees to be named. The differentiation table does that job honestly in the meantime.
- **No countdown, no "عرض اليوم فقط".** It is in the playbook's do-not list and it is the fastest way to look like every other seller in the market.

## 5. One decision this audit cannot make

The demo strip's WhatsApp number is `+201030162567`, the business number the outreach team is already using. If that number is not the one he wants on the public site, say which one and I will rewrite the three strips and the profile pack with it.
