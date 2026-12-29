# 29 Dec morning — first lines and the proof image on the six, menu image on the menu ad

Every change below was read back from `?action=edit` after submitting. A returned submit click is not a saved change: the card ad and the posts ad each failed once and were re-applied.

| ad | id | new first line | images after |
|---|---|---|---|
| logo | 209859943 | مشروعك لسه بادئ ومحتاج لوجو يبان محترف؟ 3 مقترحات في 48 ساعة، تختار واحد وبتاخد ملفات جاهزة للطباعة. | 3/20 |
| posts | 209859993 | صفحتك فاضية أو الصور مش بتشبه شغلك؟ 10 بوستات بتصميم واحد متناسق، جاهزة للنشر على صفحتك. | 5/20 |
| card | 209860048 | بتقابل عميل ومفيش حاجة تديها له؟ كارت شخصي مطبوع باسمك ورقمك، تصميم جاهز للمطبعة. | 3/20 |
| invoice | 209860061 | بتكتب فاتورة بورقة وقلم؟ فاتورة وريسيت وقائمة أسعار بتصميم واحد، جاهزة للطباعة. | 3/20 |
| bags | 209860106 | عميلك بيمشي من عندك بحاجة في إيده؟ كيس وعلبة عليهم اسمك، تصميم جاهز للمطبعة. | 3/20 |
| signage | 209860124 | محلك مش باين من الشارع؟ لافتة واجهة بالمقاس اللي تحدده، تصميم جاهز للمطبعة. | 3/20 |
| menu | 209860040 | كافيه أو مطعم وعندك أسعار على لوحة أو صورة؟ أعملك منيو مطبوع مرتب، بنفس أصنافك وأسعارك، وملف جاهز للمطبعة. | 3/20 |

The six identity ads carry `outbox/proof-identities-1200.png` (exported as JPEG for upload). The menu ad carries `outbox/menuad-1200.png` — the live مزاچ page in a phone plus the working QR, not the identity proof.

## What the edit form actually does
- Fill the description BEFORE the image upload or AFTER it, never straddling: an upload re-renders the form and can reset a description typed just before it. The bags ad lost its description that way and had to be refilled.
- The file input is hidden; unhide it (style display block, fixed top-left), read `image collection` for its ref, then upload. It accepts png and jpeg.
- Success is the URL moving to `/payments/packages/consume/limits/<id>/success`. Staying on the edit URL means it did not save.
- Refs are per-snapshot and come back with a `ref=` prefix in greps; strip it before passing.

## Published in the same window
- New ad **209871926** — بروفايل شركة، 690، خدمات شركات / تصميم جرافيك، المنوفية ← أشمون، free, published 08:48. Images: `profile-p3-1200.jpg` (cover) and `profile-p4-1200.jpg`.

## Missed reading, 11:22
إعلاناتي returned every bucket as (0) — عرض الكل (0), النشطة (0), غير نشطة (0), تحت الإشراف (0) — twice, seven seconds apart, while the chat page and the public ad pages rendered normally. This is the same zeroed dashboard seen on 28 Dec at 01:37 after a batch of edits. No rows were written to views-log.csv for 11:22: a zeroed dashboard is not a view count. Next scheduled reading is 13:22.

## The zeroed dashboard was a wedged tab, not the account
13:22 check came back zeroed again on the same lease. Releasing that lease and acquiring a fresh one on the same config returned the real dashboard at once: 8 ads, 8 view blocks. So a zeroed إعلاناتي means the tab's own JavaScript stopped answering, not that the ads are gone. Confirmed live at 13:28: the profile ad's public page rendered its h1, and the chat page rendered normally. Rule: on a zeroed dashboard, release the lease and re-acquire before concluding anything.

## 16:33–16:39 — second pass: benefit-first titles and first lines on the seven
Approved by main after being shown the exact words. All seven were read back from `?action=edit` after submitting; none was rejected and none was truncated by the 70-character title limit.

| ad | id | new title (chars) | new first line |
|---|---|---|---|
| logo | 209859943 | لوجو يبان محترف على الكيس واللافتة \| 3 مقترحات في 48 ساعة (57) | اسمك يبان محترف على الكيس واللافتة والموبايل. 3 مقترحات توصلك في 48 ساعة، تختار واحد وتاخد الملفات جاهزة للطباعة. |
| posts | 209859993 | صفحتك تبان مليانة شغل \| 10 بوستات بتصميم واحد جاهزة للنشر (57) | صفحتك تبقى مليانة شغل منظم. 10 بوستات بتصميم واحد متناسق، جاهزة للنشر على صفحتك. |
| menu | 209860040 | منيو مرتب بأسعارك \| ملف جاهز للمطبعة، صفحة واحدة أو أكتر (56) | أسعارك تبقى واضحة ومرتبة في إيد عميلك. منيو مطبوع بنفس أصنافك وأسعارك، وملف جاهز للمطبعة. |
| card | 209860048 | كارت شخصي باسمك ورقمك \| تصميم جاهز للمطبعة في 48 ساعة (53) | عميلك يمشي وفي إيده حاجة تفضل معاه. كارت شخصي مطبوع باسمك ورقمك، تصميم جاهز للمطبعة. |
| invoice | 209860061 | فاتورة وقائمة أسعار بشكل منظم \| جاهزة للطباعة (45) | تبقى شكلك منظم مع كل عميل. فاتورة وريسيت وقائمة أسعار بتصميم واحد، جاهزة للطباعة. |
| bags | 209860106 | كيس وعلبة عليهم اسمك \| تصميم جاهز للمطبعة (41) | عميلك يمشي بكيس عليه اسمك، والناس تشوفه في الشارع. تصميم كيس وعلبة جاهز للمطبعة. |
| signage | 209860124 | لافتة تبان من آخر الشارع \| تصميم جاهز للمطبعة بالمقاس اللي تحدده (64) | محلك يبان من آخر الشارع. لافتة واجهة بالمقاس اللي تحدده، تصميم جاهز للمطبعة. |

The logic: the title now opens with what the buyer gets and keeps the search word (لوجو، بوستات، منيو، كارت، فاتورة، كيس، لافتة); the first line describes the result before the product. No new promise was added: the numbers in the lines (3 مقترحات، 48 ساعة، 10 بوستات) already existed in those ads.

## Two hours after the second pass: nothing moved
18:48, two hours after the titles and first lines changed: logo 9, signage 5, posts 4, menu 4, card 4, invoice 2, bags 2, profile ad 0. Total 30 on the seven, identical to 15:25 and to 07:21 this morning. Zero phone reveals, zero chats, inbox unchanged since 27 Dec.

That is the answer to main's question. Across 24 hours, eight live ads, two copy passes and one new ad, the shelf produced 30 views and no contact of any kind. Copy was not the binding constraint, and a third pass on the same channel would be measuring the same empty room.
