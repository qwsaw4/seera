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
