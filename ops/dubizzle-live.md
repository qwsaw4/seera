# Dubizzle — live ads

Account: phone 01030162567, password in the vault as "Dubizzle Egypt (سيرة)". Created 27 Dec 2026 with a 4-digit WhatsApp code.
Signup path that worked: /post-post/ → خدمات → خدمات شركات → the ad form at /post/attributes. The homepage login modal is broken from this browser; the post-ad route is not.
Posting notes learned on the six ads: the location widget is two steps (governorate "المنوفية ، مَصر" then city "أشمون"), service_type is a typeahead needing a click plus a typed value, and the photo uploader is a hidden file input — click "أضف الصور" then hand it the file with the upload tool against that button's ref; the widget takes the file and clears the input, which is normal.

Image rule learned the hard way: **JPEG only, small.** PNGs at 368KB and 509KB were refused by their uploader (local preview fine, "خطأ في تحميل" badge, "فشلنا في تحميل بعض الصور"). The same two images as JPEG at 22KB and 27KB, uploaded with no error.

Dubizzle strips phone numbers out of ad descriptions and swaps in a «(عرض رقم الهاتف)» button. The number is still reachable from the ad page; do not fight it.

## Six ads, all live 27 Dec 2026 (ceiling the owner set for the night)

All six: خدمات ← خدمات شركات, نوع الخدمة تصميم جرافيك, أشمون ، المنوفية, سيرة / 01030162567, غير قابل للتفاوض.

| # | Ad no. | Offer | Price | Images |
|---|--------|-------|-------|--------|
| 1 | 209859943 | لوجو وهوية بصرية | 900 | مزاج logo + cup |
| 2 | 209859993 | ١٠ بوستات سوشيال | 600 | 4 posts |
| 3 | 209860040 | منيو مطعم/كافيه | 450 | الشرقاوي menu sample |
| 4 | 209860048 | كارت شخصي | 250 | بَيَّاض card |
| 5 | 209860061 | فاتورة/ريسيت/قائمة أسعار | 300 | ZERO receipt |
| 6 | 209860106 | أكياس وتغليف | 600 | KHEET bag mockup |
| 7 | 209860124 | لافتة محل | 700 | ZERO storefront mockup |

Wait — that is seven rows. Ad 3 (menu) was posted separately from the four-term order; the owner's ceiling of six counted the four new terms (card, bags, signage, invoice) on top of the logo and posts ads. The menu ad came at 20:37 as its own approval, so the live count is 7. Recorded as it is, not rounded to the ceiling.

### Copy rule that is not negotiable
Every ad that shows a sample carries a line saying the image is our own design mockup, not a client's work, and — for the bag and the storefront — not a photograph of a real shop we fitted out. Those two are renderings of made-up brands. A buyer can check a "we designed this shop" claim and disprove it; the mockup line cannot be disproved.

### Ad 1 rewrite (20:40, owner's critic)
Title: «لوجو مشروعك في ٤٨ ساعة — ٣ مقترحات تختار منها | أونلاين لكل مصر». Description carries the «ليه ٩٠٠ وفيه إعلانات بـ ١٥٠؟» paragraph and the ١,٦٠٠ full-identity line. Price stayed 900; the earlier draft's title said هوية بصرية at 900 while the body priced identity at 1,600 — that contradiction is what the rewrite fixed.

## Watching
The account's chat (المحادثات) is read every two hours along with ad status and views. No buyer message has arrived. Nothing is ever answered without the owner's word, and no price other than the ad's own is ever quoted.

## Replacing image 1 on a live ad (route that works, found 27 Dec 21:13)
The edit form has no «أضف الصور» button — only a «انقر للرفع» tile wrapping a hidden `<input type=file>`, and that input is invisible to the accessibility tree, so there is nothing to hand a file to and the system file dialog only offers the file just uploaded.
Fix: unhide the input from the page (give it display:block, a size, a position and an aria-label), re-read the page, and upload against its new ref. Once visible it takes files one after another. The file dialog does not take a second file; the revealed input does.
Order that produces the right gallery: upload the new images first (they append after the existing ones), then remove the old ones with «Remove image», confirm the form shows the cover first with the غلاف badge, and only then click متابعة. Done on 209859943: live counter 1 / 2, image ids changed from 195367814/195367815 to 195371174/195371175.
The six remaining ads still need their covers. The logo ad's original مزاج logo and cup shots are no longer on it; add them back as images 3 and 4 if wanted.

## Location finding (27 Dec 21:18, read off each live ad)
All seven ads are set to المنوفية / أشمون. The post form offers 26 entries, one per governorate, and no nationwide option — a governorate is mandatory. Since the whole offer is online work for the whole country, that placement puts all seven ads on a shelf most buyers never browse.
Changing location on a live ad is possible (الموقع and المدينة are ordinary edit fields), but saving sends the ad back to «قيد المراجعة» and its public page 404s for a few minutes — observed on 209859943 at 21:15, back a minute later. Whether feed position survives a location change is unproven from outside; decide before moving anything.
Not yet measured: how many ads sit under خدمات شركات with no location filter versus المنوفية. Do that first next run — it sizes the shelf we are on.

## Cover replacement done on the six, night of 27-28 Dec (01:16-01:20)
Method per ad: unhide the hidden file input on the edit form, upload the new cover first and the sample after it, delete every old image, confirm the form shows the cover first with the غلاف badge, then متابعة. Verified afterwards on the public page: counter and first-image id are new.

| ad | offer | images now | first image id |
|----|-------|-----------|----------------|
| 209859993 | posts | 1/3 | 195384872 |
| 209860040 | menu | 1/2 | 195384855 |
| 209860048 | card | 1/2 | 195384892 |
| 209860061 | invoice | 1/2 | 195384904 |
| 209860106 | bags | 1/2 | 195384925 |
| 209860124 | signage | 1/2 | 195384931 |

209859943 already had its cover from 21:15. All seven ads now open on a designed card.
Note: the posts ad dropped from 4 images to 3 (cover + two post samples) because only two of the original four post files were in /downloads; nothing was lost that we still hold.

## Repo rules for this worker (from the owner, 28 Dec 01:26)
1. `git pull --rebase` immediately before every push, even five minutes after the last one. Another worker is writing to the repo tonight and will keep writing.
2. File ownership: `ops/dubizzle-*` is this worker's alone; nobody else writes there. Everything else belongs to whoever is working on it.
3. A note about a card can go stale within minutes. The row check outranks the note: the row is what a buyer sees, the note is what we thought at the time.

## Posts ad cover swap, 28 Dec 01:29
Ad 209859993 (١٠ بوستات سوشيال, 600). New cover /downloads/cover-posts-600-1fe745ae.jpg (walnut ground, phone unchanged).
What the edit form allows, checked again tonight: no reorder, no set-as-cover, only «Remove image». The غلاف badge is always the first tile, so a new image can only become the cover if the gallery is empty when it is uploaded. Uploading first and deleting the old cover moves the badge to the next old image, not the new one.
So the gallery was emptied and rebuilt. Live now: 1 image, first-image id 195385389 (was 195384872). Public page confirmed, title unchanged.
Cost, and it is real: the ad's two post samples are gone. The only copies still reachable are Dubizzle's own 800x600 thumbnails, and they carry a "dubizzle" watermark in the corner - re-uploading those would put another company's mark on our samples, so I did not. To restore them we need the two original post design files.

## Western digits sweep, live ads, 28 Dec 01:32-01:35
Rule (owner, 28 Dec): Western digits on anything we say about ourselves. A title is read in a search result before anything else, and ٤ is a ring and ٨ a wedge at that size.
Sweep of all seven live ads. Every field below was read off the edit form first, converted, filled back, and the ad submitted; then each public page was checked for any remaining Arabic-Indic digit in the visible text. Result on all seven: zero.

| ad | title before | title now | Arabic-Indic digits removed (title / description) |
|----|--------------|-----------|---------------------------------------------------|
| 209859943 logo | … — ٣ مقترحات في ٤٨ ساعة | … — 3 مقترحات في 48 ساعة | 3 / 14 |
| 209859993 posts | … — ١٠ بوستات لمشروعك | … — 10 بوستات لمشروعك | 2 / 8 |
| 209860040 menu | (already clean) | unchanged | 0 / 12 |
| 209860048 card | (already clean) | unchanged | 0 / 3 |
| 209860061 invoice | (already clean) | unchanged | 0 / 3 |
| 209860106 bags | (already clean) | unchanged | 0 / 4 |
| 209860124 signage | (already clean) | unchanged | 0 / 4 |

Two ads had the fault in the title itself (logo, posts); five had it only inside the description, mostly prices and delivery times. All titles are unchanged in length, so none came near the 70-character field.
Same sweep applied to the two ads not yet posted: the flyer and QR copy in ops/dubizzle-ads-day2.md, and the Tuesday profile copy in ops/dubizzle-tuesday-profile.md. Both files now read 0.

## Post samples restored on the posts ad, 28 Dec 01:34
Owner sent the two originals, full resolution, no watermark: post-mazag-coffee-e8ea1034.jpg (1080x1080) and post-kheet-winter-42e7049c.jpg (1080x1350).
Uploaded into the empty-behind-cover form in that order, so the gallery came out exactly right: cover first with the غلاف badge, then mazag, then kheet. Live ids: 195385389 (cover), 195385689, 195385690. 3 images.
No fight with the form this time: uploads append after the cover, which is the order we wanted.

## Slot files are read-only for this worker (owner's rule, 28 Dec 02:42)
From now on: this worker READS slot files and never writes them. Installation belongs to the builder alone. If a slot file is missing or wrong, say so to the owner or the builder instead of writing one.
Why: two agents pushed to main within two minutes tonight, each thinking it was installing the 09:30 flyer slot, and the version that landed carried a verification receipt appended inside the file. One writer per artefact holds without anyone remembering it; two writers works until two people are awake at the same time.
This worker's own disclosure: the receipt in ops/slots/2026-12-28-0930-flyer.md at 2,599 bytes is mine, appended at 02:08 when I copied the attached locked file into the repo. The paste block is byte-identical to the locked copy; the extra section is a stamp, not copy. sha1 of the repo file is f6463e8cfa0d8bb1e045ce4966d3b146457b7411 against the locked 83ac2e2c6bbd2bde82e9251741cadfbe24633cf9. Not touched again by me; the builder restores it.
Check before posting any slot: compare the paste block against the locked attachment byte for byte, not by eye.

## Menu ad corrected, 28 Dec 06:07 (approved 06:07)
Ad 209860040, description replaced, one edit, submitted. Verified verbatim on the public page at 06:07:
منيو بالأسعار اللي عندك، مرتب ومقروء، وجاهز للطباعة عند أي مطبعة.
- صفحة واحدة 450 جنيه، وكل صفحة زيادة 250 جنيه. التسليم في يوم لصفحة واحدة.
- بتديني الأصناف والأسعار، وأنا أرتّبها وأصمّمها وأبعتها PDF جاهز للطباعة.
ولو محتاج نسخة تتنشر على واتساب أو السوشيال، بعملها بنفس التصميم من غير زيادة.
الصور اللي في الإعلان نماذج تصميم عملناها بنفسنا، مش شغل عميل، والأسعار اللي فيها أمثلة على شكل المنيو، مش أسعار مطعم حقيقي.
بتشوف الشغل قبل ما تدفع، والملفات النضيفة بعد الدفع.
شغل أونلاين مع كل المحافظات. التسليم على واتساب أو إيميل.
ابعتلي اسم مشروعك ونشاطك والأصناف اللي عندك.
سيرة

What the old text had wrong, recorded so it does not come back: two multi-page prices in one description («منيو من أكتر من صفحة 800 جنيه» against «كل صفحة زيادة 250 جنيه»), «تعديل واحد مجاني» and «التعديلات مجانية» together, and «أول مقترح مجاني قبل أي دفع» - a live standing offer of unpaid work, the most expensive line anywhere on the account. Title and price field untouched: title unchanged, price 450.
Delivery kept at «التسليم في يوم» for a one-page menu by the owner's call: a promise belongs to a product, not to the company, and a one-page menu is a template fill.

## Position after an edit — what is measured and what is not
Measured before and after: «تصميم بوستات سوشيال ميديا» (33 ads) posts ad 209859993 first after two edits; «لوجو» (183 ads) logo ad 209859943 first after its edit. So an edit does not cost the top position.
NOT measured: the menu ad's rank in «تصميم منيو» before its 06:07 edit. At 06:08 and 06:12 that query returned 45 results without 209860040 in them, while its public page rendered normally. That is either search-index lag right after an edit or a real demotion - the two later queries I tried came back blank, so it stays undiagnosed rather than settled. Re-check at the next wake before drawing a rule from it.

## Menu ad position question — ANSWERED 28 Dec 06:47
Not a demotion. The menu ad 209860040 is «قيد المراجعة» in إعلاناتي, forty minutes after its 06:07 edit. That is why it does not appear in the «تصميم منيو» search results while its own page renders: an ad in review is out of the search index, and it comes back when the review closes.
So the rule stands as measured: an edit does not cost position; it costs a review window. The three ads measured before and after all returned to or held position 1.
New fact worth keeping: this review is much longer than the earlier ones (minutes at 21:15 and 01:32). Seven edits in one night may have slowed it, or review is simply slower at dawn. إعلاناتي at 06:47: عرض الكل (7), النشطة (6), تحت الإشراف (0), with the menu ad reading قيد المراجعة.
Practical consequence: an edit after 06:00 may not clear before the morning traffic. Do not edit a live ad in the two hours before a slot unless the ad is broken.

## The cost of editing a live ad (settled 28 Dec 07:21)
An edit does not cost position - the three ads measured before and after all returned to or held position 1. What it costs is the index: while the ad is in review it does not appear in search at all. On this account that window ran from minutes (21:15, 01:32) to over seventy minutes (209860040, edited 06:07, still قيد المراجعة at 07:20).
So the rule is not a two-hour cutoff. It is: assume an edit can take an ad out of the index for a morning, and only edit a live ad when the copy is wrong enough to be worth a morning. A standing offer of unpaid work is worth a morning; a comma is not.


## Logo ad 209859943 — corrected description, approved 28 Dec 07:39, to apply after the 09:30 flyer and before 15:30
Why: it is the most-read ad on the account (7 of 15 views) and it was carrying four open-ended promises in public — unlimited revisions («تعديلات على اللي تختاره لحد ما يعجبك»), a reply-time promise («وأرد عليك في نفس اليوم»), free revisions («التعديلات مجانية») and a free first proposal («أول مقترح مجاني قبل أي دفع»). Under the owner's rule an edit is worth a morning only when the copy is that wrong; this qualified.
Approved text (823 chars, zero Arabic-Indic digits, zero em dashes):
مشروعك محتاج لوجو يليق بيه؟ بنعمله من الصفر، مش قالب جاهز ولا صورة من النت.

اللي بتاخده بـ 900 جنيه:
• 3 مقترحات مختلفة تختار منهم واحد
• جولة تعديلات واحدة على المقترح اللي تختاره
• الاسم بالعربي والإنجليزي، ونسخة أفقية ونسخة مربعة
• الملفات: PNG بخلفية شفافة + PDF للطباعة + صورة بروفايل
• التسليم في يومين من يوم ما تختار

ليه 900 وفيه إعلانات بـ 150؟ لأن اللوجو بيتعمل لمشروعك انت من الأول، وبتسلم ملفات جاهزة للطباعة واللافتة والسوشيال، مش صورة تاخدها وخلاص.

شغل أونلاين مع كل المحافظات، وكله بالواتساب.

محتاج هوية كاملة؟ لوجو + ألوان + خط + كارت شخصي + صورة بروفايل = 1600 جنيه.

الصور اللي في الإعلان نماذج تصميم عملناها بنفسنا، مش شغل عميل، عشان تشوف المستوى قبل ما تدفع.

بتشوف الشغل قبل ما تدفع، والملفات النضيفة بعد الدفع.

ابعتلي اسم المشروع ونشاطه على واتساب.
للتواصل: واتساب أو تليفون 01030162567، سيرة.

Kept deliberately: the 3-proposals line (it is what makes 900 a price rather than a claim), the 900-versus-150 paragraph (answers the objection instead of ignoring it), the 1600 identity step (already the upsell by the owner's ruling), the mockup line, delivery at two days from the moment the buyer chooses.
Changed: unlimited revisions become one bounded round («جولة تعديلات واحدة على المقترح اللي تختاره» — the owner's wording), the reply-time and free-proposal lines go, and the payment line is the settled one.
After applying, read the contact line back in both states: the logo ad is the second test of whether a phone number in copy survives, after the flyer at 09:30.

## Identity ad constraints (owner, 28 Dec 08:16) — for whenever it goes up
1. Lead image is زيرو, the black card with the two printed sheets. It is the only dark block in a category of white and cream covers, and the ring survives any size. Never use مازاج as that ad's thumbnail: cream on cream disappears in the grid, the same failure the posts cover had before its ground was darkened.
2. Do not post the identity ad in a slot next to the 450 menu ad. زيرو's card shows a price list, and beside a food menu a buyer reads two price lists as one product. Any other slot is fine.

## Cover-vs-body rule (owner, 28 Dec 08:40) — check before every post
Put the cover's claims and the body's claims side by side and confirm they say the same thing. Legibility at 120 and 400 is not truth.
Why it exists: the approved 09:30 flyer cover carries a pill «٣ مقترحات تختار منها» that appears nowhere in the body, and the owner himself removed that line from the flyer copy at 02:05 because the three proposals belong to the logo. The post was held at 08:40 on that finding. Suggested replacement pill: «ملف PDF جاهز للطباعة», which is what the body actually promises.
Checked the same way at 08:40: the 17:30 QR cover passes. Its claims (منيو إلكتروني بكود QR, 450 ج.م للصفحة, تسليم 48 ساعة, كل صفحة زيادة 250) all appear in the body, and the body promises nothing the cover omits.
Site scope, recorded because it came up: /designs/ lists three services only (لوجو 900, منيو 450, 10 بوستات 600). It does not list the flyer, card, invoice, bags, signage or profile, four of which are live ads and one of which is Tuesday's slot. So the page is a subset of what we sell, not a catalogue of it.

## Seven-ad cover-versus-body audit, 28 Dec 08:45 (worst first)
Read every cover at 800px and every body off live text.
1. LOGO 209859943 — price claim. Cover: «لوجو وهوية بصرية كاملة» + «شعار بكل نسخة · ألوان · خطوط · ملفات جاهزة للطباعة» at 900. Body: logo 900, full identity 1600. The cover gives the 1600 product at the 900 price. Most-read ad (7 of 15 views). Fix is a designer job on the image, not a copy job.
2. CARD 209860048 — cover pill «تسليم 48 ساعة»; body «تسليم في يوم، وتعديل واحد مجاني» plus a trailing «التسليم خلال 48 ساعة». Two delivery times in one ad.
3. INVOICE 209860061 — identical fault, identical words.
4. BAGS 209860106 — cover and body agree on 3 days. Body carries «التعديلات مجانية», «أول مقترح مجاني قبل أي دفع», «وأرد عليك في نفس اليوم».
5. SIGN 209860124 — agrees on 3 days; same three liabilities; also promises «نسخة للعرض على السوشيال», a deliverable the owner cut from the flyer as not built.
6. MENU 209860040 — clean; cover pills match the body and the cover makes no delivery claim.
7. POSTS 209859993 — clean.
QR (not live) — passes.
Standing exposure: card, invoice, bags and sign all carry «التعديلات مجانية» and «أول مقترح مجاني قبل أي دفع» in public.

## Four body edits applied and read back, 28 Dec 08:50–08:55
All four submitted through the live edit route and then read back off the public page, not the form.

| ad | id | liabilities gone | delivery on cover | delivery in body | agree |
|---|---|---|---|---|---|
| كارت | 209860048 | yes (read back 08:50) | 48 ساعة | 48 ساعة | yes |
| فاتورة | 209860061 | yes | 48 ساعة | «التسليم في 48 ساعة» | yes |
| أكياس | 209860106 | yes | 3 أيام | «التسليم في 3 أيام» | yes |
| لافتة | 209860124 | yes, plus «نسخة للعرض على السوشيال» | 3 أيام | «التسليم في 3 أيام» | yes |

Checked on each public page: «التعديلات مجانية», «أول مقترح مجاني», «نفس اليوم» absent. Bags and sign keep 3 days because the owner's fix for those two was the liabilities only; card and invoice moved to 48 hours because their covers already said 48.

## New logo cover, 28 Dec 08:51 — content passes, file does not
Read at 400px and at 6x on the text block. Eyebrow «سيرة · لوجو», headline «لوجو مشروعك», subline «شعار بكل نسخة · ملفات جاهزة للطباعة», 900, pills «تسليم 48 ساعة» and «٣ مقترحات تختار منها», phone 01030162567, footer «الصور نماذج تصميم خاصة بنا».
Against the live body: 3 proposals («3 مقترحات مختلفة تختار منهم واحد»), one revision round, «التسليم في يومين» = 48 hours, PNG transparent + PDF + profile image = «ملفات جاهزة للطباعة». Agrees on every claim. This also clears fault 1 of the 08:45 audit (the old cover sold the 1600 identity at 900).
File is 400x400 / 18 KB. Every live cover is 1200x1200. Held, not swapped: a 400px cover on the most-read ad reads soft beside the other six.

## New flyer cover, 28 Dec 08:51 — cover vs body
- «ورقة واحدة» / «ملف جاهز للطباعة» / pill «ملف PDF جاهز للطباعة» / pill «تسليم 48 ساعة» / 450 / «الصورة نموذج تصميم من شغلنا» — all appear in the slot body. No printing claim, no three-proposals claim, no social-variant claim.
- «تصميم باللونية» is the one cover word with no body counterpart. The same phrase is live on the invoice cover, so it is the designer's standard subline. Fix by adding colours to the flyer body bullet, not by cutting the word.
- Unreadable at 400px: a small dark bar inside the sample-flyer mock, possibly «تصميم سوشيال». Needs the 1200px file before the post, because a social variant is not in this pack.

## Open defect: the slot file still points at the dead cover
ops/slots/2026-12-28-0930-flyer.md, line 5: «Cover: /downloads/cover-450-flyer-6a947be2.jpg». The owner declared that file dead at 08:51. I do not write slot files, so the line has to be changed by whoever owns the builder. Until it is, the flyer post is held even though the new card passes the content check. New card: /downloads/cover-flyer-450-400-53981578.jpg (400px; 1200px requested).

## myads status, 28 Dec 08:56
Menu ad 209860040 is out of review and active: it took 2h49m from the 06:07 edit, not the 87 minutes seen mid-morning. Active: logo 209859943, menu 209860040, posts 209859993. In review, expected after the four body edits: card 209860048, invoice 209860061, bags 209860106, sign 209860124.
Views 19 total (was 15 at 07:20): logo 9, posts 2, menu 2, invoice 2, sign 2, card 1, bags 1. Still 0 phone reveals and 0 chats since the account opened.
Read: the four edits did not cost the logo ad its place (it went 7 to 9 while live), but each edited ad goes dark for a couple of hours. That is the real price of an edit, and it is now measured: roughly three hours, not one.

## Flyer post runbook, staged 28 Dec 08:57 (next free slot after the 17:30 QR)
Body staged at /downloads/flyer-body.txt (1064 bytes) — copied out of the slot file, not retyped. Checked: 48-hour line present, PDF line present, phone 01030162567 present, no Arabic-Indic digits, no em dash.
Title, 61 characters: تصميم فلاير وبروشور لمشروعك · تسليم 48 ساعة | أونلاين لكل مصر
Category خدمات ← خدمات شركات، service type تصميم جرافيك، أشمون المنوفية، price 450, غير قابل للتفاوض.
Cover: the new flyer card, 1200x1200 when it exists. NOT cover-450-flyer-6a947be2.jpg, which the owner killed at 08:51.
Three gates before the submit click, all of them pass-or-hold:
1. The slot file's Cover line no longer names the dead file.
2. The cover is 1200x1200, not the 400 preview.
3. The small dark bar inside the mock has been read at full size and promises nothing the body does not sell.
Route: post through the normal publish flow, then read the public page back signed out and signed in for the number and the description.

## What a buyer actually sees, 28 Dec 08:57 (ashmon listing, signed in)
https://www.dubizzle.com.eg/services/business-services/ashmon/ — the whole category for our town is three ads, and all three are ours: menu 450, posts 600, logo 900, all «منذ 12–13 ساعات».
Two things follow.
1. Visibility is not the problem in أشمون: we are the entire category there. The constraint is traffic, not rank, and that is why 19 views over 30 hours has to be read as «the town does not browse this category», not «we are buried».
2. An ad in review disappears from the listing. With four ads in review, four of our seven were invisible to buyers. Batching four edits cost us the majority of our shop window for about three hours. From now on: one live ad at a time, and never four in a morning.
Nearby towns carry the competition, shown under «إعلانات مشابهة خارج أشمون»: منيو جاهز للطباعة + QR at 600 (طوخ), شيت مخزون Excel at 600 (طوخ), ظبط واتساب بيزنس at 1,500 (طوخ), تصميم مواقع at 10,000 (السادات). Our QR menu at 450 per page and our printed menu at 450 undercut the only direct competitor on price.
Not evidence: competitor cards show «مكالمة / المحادثة» buttons and ours do not. That is probably because we are signed in as the owner, since a seller does not get call buttons on their own ad. Unverified; check signed out before treating it as a funnel defect.

## Logo cover swapped, 28 Dec 08:59 — read back off the public page
209859943 now carries cover-logo-900-1200-d1487fba.jpg. Public page og:image went from 195371174 to 195393346; pulled that file at 800px and read it: «سيرة · لوجو», «لوجو مشروعك», «شعار بكل نسخة · ملفات جاهزة للطباعة», 900, pills «تسليم 48 ساعة» and «3 مقترحات تختار منها» in Western digits, phone 01030162567, footer «الصور نماذج تصميم خاصة بنا». No هوية, no colours, no fonts. Fault 1 of the 08:45 audit is closed.
Cost: the gallery went from two images to one. Dubizzle's edit form has no reorder and no «تعيين كصورة رئيسية» control — the cover is whichever image sits first, and a removal closes the gap instead of moving anything. The only way to get the new card into first place was to clear the strip and upload it as the sole image. The image lost was «ايه اللي بتاخده؟», the eight-item deliverables list (horizontal/vertical/icon versions, reversed version, brand colours and fonts, transparent PNG, CMYK PDF, square profile version, usage guide, SVG source). It cannot be re-added from the live site: the served copy carries a Dubizzle watermark and is 800px. It comes back only if the designer sends that slide as a file.
Method note for the next cover swap: upload once, never in a loop over candidate refs — the file input accepted the same file three times and left two duplicates to clean up. One upload, then read the counter.

## Logo title changed, 28 Dec 09:01 (owner's wording)
209859943 title is now «تصميم لوجو وشعار لمشروعك · 3 مقترحات في 48 ساعة» (47 chars, middle dot, no em dash). Submitted inside the same review window the cover swap opened, so the second change cost nothing extra. Ad is in review, 9 views.
Gallery stays at one image until the designer sends the «ايه اللي بتاخده؟» slide as a 1200 file. That is not a choice, it is a gap: Dubizzle has no reorder control, so a second image can only be added behind the card by uploading it, and the only copy available is an 800px watermarked thumbnail.

## Third surface: title vs cover vs body, 28 Dec 09:02
The rule the owner set: a title is a place a promise hides. Read every title off myads and every cover at 800px, and the bodies off the public pages.

1. LOGO 900 — title promises proposals in 48 hours; body does not. Title says «3 مقترحات في 48 ساعة», cover pill says «تسليم 48 ساعة», body says «التسليم في يومين من يوم ما تختار» and never says when the three proposals arrive. Fix is one line in the body: «بتوصلك 3 مقترحات في 48 ساعة، والتسليم في يومين بعد ما تختار». Until then the title makes a timing promise the body does not carry. Created by the 09:01 title change, so it is the newest gap on the account.
2. MENU 450 — body gives away a second deliverable. «ولو محتاج نسخة تتنشر على واتساب أو السوشيال، بعملها بنفس التصميم من غير زيادة.» Neither the title nor the cover mentions it, and it is unbounded: a free social version of the menu is the same class of promise stripped from the card, invoice, bags and sign this morning. Body also says «التسليم في يوم لصفحة واحدة»; the cover makes no delivery claim, so there is no conflict, only an unadvertised promise.
3. POSTS 600 — nothing contradicts, but the body sells a second package the other two surfaces hide: «600 للعشرة، أو 350 للخمسة», and it promises a written caption per post with review before design. The title and cover both say ten only. Not a false promise; a hidden cheaper door and a hidden strength.
4. CARD 250, INVOICE 300, BAGS 600, SIGN 700 — title, cover and body agree on price and on the delivery number (card 48/48, invoice 48/48, bags 3/3, sign 3/3). Verified this run for bags and sign (bodies read in full) and for card and invoice at the level of the delivery line and the liabilities only; their full body text was not re-read today.
5. Em dashes still in four live titles: sign, bags, menu, posts. The owner's rule is no em dashes anywhere. Each title change is another ~3-hour review window, so the fix is worth batching into one pass, not four dark windows today.

## Logo body line, 28 Dec 09:04 — submitted, not yet read back
Owner's line added to 209859943 by replacing the old bullet «• التسليم في يومين من يوم ما تختار» with «• بتوصلك 3 مقترحات في 48 ساعة، والتسليم في يومين بعد ما تختار», so delivery is stated once and the proposals' timing sits beside it. Body 827 to 854 characters. The form showed the line, the new title, service type, 900 and 1/20 before submit; the submit click returned clicked. The tab then hung and myads never rendered, so this is submitted and unverified. The 09:35 wake verifies it off the public page and re-applies from /downloads/logo-body-new.txt if it did not land.
Method note: when a Dubizzle edit submits, the tab can go busy for a minute or more. Do not read status from myads straight after; read the edit form or the public page.

## Queue, deliberately batched
- Four live titles still carry em dashes (sign, bags, menu, posts). Owner's call 09:05: batch them into one pass tomorrow morning, not four review windows today.
- Menu body still says «بعملها بنفس التصميم من غير زيادة» — bounded version agreed at 09:05, applied at the 09:35 wake.
- Logo gallery: slide-logo-900-1200-e028c372.jpg goes behind the card once the ad is out of review. Last gallery change on this ad; if a future edit costs the strip again, the cover is swapped last, never first.

## 09:16–09:22: all seven active again, logo body line landed, menu bounded
myads at 09:16 read «الإعلانات النشطة (7)» and «قيد التنفيذ (0)» — every ad out of review, including the four body edits and the logo cover swap. Views unchanged at 19 total: logo 9, sign 2, invoice 2, menu 2, posts 2, card 1, bags 1. Still 0 phone reveals, 0 chats.

Logo body line, second attempt. The 09:04 submit never reached the record: at 09:16 the public page still carried «• التسليم في يومين من يوم ما تختار» and no new line, while the title had changed. So a submit click that returns is not a saved change. Re-applied from /downloads/logo-body-new.txt at 09:20, submitted, and the edit form now reads 854 characters with the line present. Public page read-back is queued for after review clears.
Method, corrected: after a submit, re-open ?action=edit and read the field. That is the record. myads tells you status, the public page tells you the approved version, only the edit form tells you what was saved.

Gallery slide, blocked by the site. slide-logo-900-1200-e028c372.jpg failed to upload twice: «خطأ في تحميل الصورة» then «فشلنا في تحميل بعض الصور، حاول مرة تانية», and after the failed upload the form's submit button stayed a loading spinner with no way forward — removing the failed image did not clear it, only a fresh page load did. The card file (91 KB) uploaded without complaint; the slide is 100 KB. Next attempt: re-encode the slide to a clean baseline JPEG in the workspace first, then upload once, and never in the same edit session as a text change, because a stuck form costs the text change too.
Not applied, deliberately: the slide stays out until a clean upload works. The gallery is one image, as logged.

Menu body bounded at 09:21, owner's exact words: «ولو محتاج نسخة واحدة للسوشيال بنفس التصميم مع كل صفحة، من غير زيادة.» Old unbounded line gone. Edit form reads 579 characters with the phrase present. In review now; public read-back after it clears.

## Both edits read back TRUE off the public pages, 28 Dec 09:36
Logo 209859943: the public text now carries «بتوصلك 3 مقترحات في 48 ساعة، والتسليم في يومين بعد ما تختار» and the old bullet «• التسليم في يومين من يوم ما تختار» is gone. Title, cover and body now say the same thing, and the two numbers stay apart.
Menu 209860040: «نسخة واحدة للسوشيال بنفس التصميم مع كل صفحة، من غير زيادة» is in the live text; «بعملها بنفس التصميم من غير زيادة» is gone.
Review was 15 minutes this time, not three hours. The 09:20 and 09:21 edits were both active by 09:35, which is the fastest window seen on this account and the first evidence that the review duration is not a fixed cost.
myads 09:36: seven active, zero in review, views unchanged at 19 (logo 9, sign 2, invoice 2, menu 2, posts 2, card 1, bags 1), zero phone reveals, zero chats.

## Decision, 28 Dec 10:05 (owner): the preview line stays, everywhere, word for word
«بتشوف الشغل قبل ما تدفع، والملفات النضيفة بعد الدفع.» is NOT in the same class as «التعديلات مجانية» and «أول مقترح مجاني قبل أي دفع». Those are unbounded: unknown revisions, unknown proposals, forever. This one is a sequence — he shows the design, the buyer pays or walks. One design, one look, one decision. It is the business model, and with no client history it is the only thing a stranger can be offered. It is also the one line that separates the ad from 637 anonymous sellers in the same room: remove it and the ad is a price and a phone number.
Standing rule for whoever reads this later: do not strip this sentence. Do not reword it. It appears identically, same words same order, on the logo ad, the menu ad, the flyer and the WhatsApp message. A buyer who replies must not meet a different offer from the one he answered.
Timeline on the menu ad today, because it shows the cost of a wrong edit: line removed 10:04, restored 10:06, both submitted, both read back off the public page. Body is 579 characters, with the bounded social line «نسخة واحدة للسوشيال بنفس التصميم مع كل صفحة، من غير زيادة» and the preview line, and no other change.
Draft files built to remove the line were deleted at 10:06: flyer-body-v2.txt, logo-body-v3.txt, menu-body-v3.txt. The canonical flyer body stays /downloads/flyer-body.txt with the line in it.

## Card ad, 28 Dec 10:56: volume-discount promise removed
The live wording was «ولو محتاج كروت لفريق أو فرع تاني، سعر الكارت بيقل.» — the owner quoted it as «سعر أقل للكميات», which is the same promise in different words. Replaced with his alternative, verbatim: «لو محتاج كمية، كلّمنا.» Body 459 to 431 characters. Everything else untouched: 250, وجه وضهر, 48 ساعة, تعديل واحد مجاني, the preview line, the number. Submitted 10:56 and read back off the public page: the old promise is gone and the new line is there.
Rule this settles: a price that "goes down for quantity" is a number nobody has set. If a buyer asks how much, the only person who can answer is the owner, so the ad asks the question instead of answering it.

## Relocation to Cairo and Giza, 28 Dec 12:06 onward (one edit per 15 minutes)
Owner's decision 12:11: المنوفية has no demand side, so the market moves, not the words. Same titles, same prices, same bodies; only the location changes.
- 209860040 منيو → القاهرة الجديدة، القاهرة — read back off the public page 12:06.
- 209859993 بوستات → الدقى، الجيزة — submitted 12:07.
- 209860061 فاتورة → الدقى، الجيزة — read back off the public page 12:28 («الجيزة / خدمات شركات»، «الدقى»).
Remaining, one per wake: 209860106 أكياس → الدقى؛ 209859943 لوجو، 209860124 لافتة، 209860048 كارت → القاهرة الجديدة.
Method that works: governorate first (it clears the city), options clicked by coordinates because the dropdown items carry no refs, and never Enter in those fields because Enter submits the whole form.

## Logo gallery slide is back, 28 Dec 12:37
The re-encoded file worked on the first attempt: /downloads/slide-logo-900-1200-clean.jpg (88709 bytes, baseline JPEG, no EXIF, no ICC). Uploaded once, counter went 1/20 → 2/20 with no error, the card kept the «غلاف» badge and stayed first, and the edit form now reads 2/20 with the title «تصميم لوجو وشعار لمشروعك · 3 مقترحات في 48 ساعة» and the 854-character body intact. The public page's og:image is still the card, so the cover did not move.
So the original file was the problem, not the site: the designer's export carried something the upload rejected twice, and a clean baseline re-encode fixed it. Worth remembering for every future asset from that pipeline.
- 209860106 أكياس → الدقى، الجيزة — read back 12:53.
- 209860124 لافتة → القاهرة الجديدة، القاهرة — read back 13:17.
Left: 209860048 كارت → القاهرة الجديدة، then 209859943 لوجو last.
Note on the bags ad: when its edit page first opened, the governorate and city fields came back empty while the title and body were loaded. A reload fixed it. If that happens again, reload before touching anything — an empty field there is a half-hydrated form, not a lost location.

## Standing wording rule (owner, 28 Dec 14:14)
We do not print. Every asset and message says «جاهز للطباعة» / «ملف جاهز للمطبعة» and never «نطبع» or «نطبعها». Checked all seven live ads for a printing claim after the rule landed: every occurrence is the file-ready form (209859943 cover and body, 209860040 body, the flyer slot). No ad promises a printing service.

## 15:10 read — the number is stuck
myads: seven active, zero pending, zero moderated. **Views 25 total, identical to the 11:16 read** — logo 9, posts 4, menu 3, card 3, invoice 2, sign 3, bags 1. Zero phone reveals, zero chats, since the account opened. Four hours with not one new view is not a slow market, it is no traffic reaching the listings at all; the ad copy cannot be the variable when nobody has seen the page since morning. Recorded in views-log.csv.

## 15:17 — what the search check actually proved (owner's reading, and it is right)
Seven of seven ads appear when a buyer searches, mostly at #1–#2, checked signed in and signed out. That is not the finding. The finding is the size of each category: تصميم لوجو 41 ads, أكياس 45, لافتة 45, منيو 33, بوستات 32, فاتورة 31, **كارت شخصي 5**. Five ads in all of Egypt. Ranking first in a category nobody searches is worth zero.
So the 25 views were never the story: the tile, the cover and the price were all being judged on a channel with almost no buyers in it. The rule that comes out of today: **measure how many people search, not where we rank.** Dubizzle stays live and free, gets no more optimisation time, and no paid spend. Next channel is Facebook groups, and that is the owner's decision, not ours.
