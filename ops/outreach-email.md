# Email outreach log

Channel: the business inbox abdelrahman086r@gmail.com (gmail account gmailacct-01MASSV7TS3ED8S02ZM17MXJ1B). Never the personal address, never Agent Mail.
Rules in force: only addresses the business publishes on its own site; one short message per business, five lines, written for them; a stop line in every message, honoured permanently; fifteen a day at most, spaced, weekdays, Cairo morning; no attachments, no images, no tracking, no bought lists. If Gmail shows any warning about sending limits, stop and report.

## Sent

| # | Business | Address | Source page | Subject | Date | Result | Replied | Interested | Meeting |
|---|---|---|---|---|---|---|---|---|---|
| 1 | B3yond (Ghala and Maabela, Oman) | info@b3yond.om | https://b3yond.om/contact | A gym system for both B3yond branches, running on your own machine | 26 Dec 2026, 22:09 EET | sent, message id 1a2b3f87de6634bf | no | no | no |

## Ready to send next (addresses read from the businesses' own contact pages)

| Business | Address | Source page | Market |
|---|---|---|---|
| Rizeup Gym | info@rizeupgym.com | https://rizeupgym.com/contact | Jordan |
| Athlefit | info@athlefit.com | https://athlefit.com/contact | Kuwait |

## Notes

- B3yond's message carried no demo link on purpose: the live demos now open on an admin sign-in wall until the trial button lands, and a cold message should not send anyone into that.
- The stop line used, verbatim: If this is not for you, reply "stop" and I will never write again.


## Funnel (real counts only)

| Stage | Count | Where it comes from |
|---|---|---|
| Emails sent | 1 | row 1 above |
| Delivered | 0 confirmed | Gmail gives no delivery receipt; a bounce would be logged here |
| Replied | 0 | inbox check |
| Interested | 0 | a reply that asks a question or wants to see the demo |
| Meeting | 0 | a time agreed |

No estimates. A number appears here only when there is a message or a reply behind it.

## The second conversation (only after they have seen the page)

The first message sells one thing: a one-page site at 499 EGP delivered in 24 hours, or a QR menu at 450 EGP for the first page and 250 for each extra page delivered in 48 hours - either way seen working on their own phone before they pay. The 2,500 program is never in the same message.

When the page is delivered and they like it, the line is: "دي صفحتك على النت، ونفس الناس دي تقدر تحط النظام كله على جهازك." Then the close is a call, not a date and not a visit: "تحب نكلمك نص ساعة نظبطها؟" The setup is arranged with a real person afterwards.

## What goes in a reply, once someone answers

The hosted film link for their trade, then one line with the local price:

- Gym: https://seera-deploy.vercel.app/film/gym.mp4 (verified 200 video/mp4 at 23:51) - 2,500 EGP in Egypt, SAR 3,900 in Saudi, AED 5,500 in the UAE, and so on per ops/pricing-by-country.md
- Clinic: https://seera-deploy.vercel.app/film/clinic.mp4 - 2,500 EGP
- Cafe, bakery or shop: https://seera-deploy.vercel.app/film/store.mp4 - 450 EGP for the menu's first page (250 for each extra page), 900 for the inventory work

Never attach the file. The link is the whole point of hosting it.

## If a business asks why its name is on a page it never asked for

The samples are real Delta businesses, built from what they already publish, with a line at the top saying it is a demo made by us and not their official site. If the owner writes in asking about it, the answer is the truth, in one message, no arguing:

"الصفحة دي عيّنة عملتها سيرة توضيح شكل صفحة محلك، ومكتوب فوقها إنها نموذج مش موقعك الرسمي. فيها حاجات منشورة عندكم أصلًا بس. لو مش عايزها أنزّلها فورًا ومش هبعت تاني."

Then take it down the same day and log it. No defence of the practice, no second message.

## Sample links by trade (verified 200 at build time, 27 Dec 01:16)

| Trade | Link |
|---|---|
| Shops, retail, furniture, pharmacies, supermarkets, companies | https://seera-deploy.vercel.app/sites/elmahalawy/ |
| Gyms, clubs, fitness | https://seera-deploy.vercel.app/sites/gabal-gym/ |
| Clinics, dental, labs, hospitals | https://seera-deploy.vercel.app/portfolio/ |
| Restaurants and cafes | none yet - the offer and the ask carry the message |

## List hygiene (27 Dec, 04:20)

`ops/check_mx.py` checks every `To:` in a batch file against its domain's mail records. Run it before a batch is approved: `python3 ops/check_mx.py ops/email-batch-*.md`. A domain with no MX, a null MX (`0 .`) or NXDOMAIN cannot receive mail, so the address is dropped, not guessed around.

- Clinic batch: 6 of 20 were dead (dentalcareegypt.com, changemeclinic.net, dentika.com, confidentsmiledc.com, mousadental.com, bassemelfah.com). Replaced with six live clinics.
- eg-1..6: 16 of 134 dead (souqtanta, 7daygym, eltarshouby-eg, hamzapharmacyeg, one.pharmacy, aswaqelsantawy, hypermakka, setelkol, elobourhospital, mukhaeg, fdentalcenter, dariaeg, bioegyptgroup, tgpprint, zamzam.eg, grandforcefit). Not yet replaced: those files still sell the 500 EGP one-page site, which is not what the buyer pages sell.
- Master file ceiling: 236 rows = 134 already in batches, 68 role inboxes untouched (53 of them deliverable), 14 consumer domains (rule: never), 13 named people (rule: never), 7 already emailed.

## Batches after the 27 Dec rewrite (04:20)

One product, one price, three pages. Every batch is built by `ops/make_batches.py`, which drops anything already emailed, any consumer address, any named person, any address whose domain has no working mail service, and any trade with no buyer page to land on.

- clinic: 20 + 20 + 15 = 55 (batch 1 is the hand-checked one)
- gym: 13 (short of twenty: the file has no more gyms with live mailboxes)
- store: 20 + 20 + 9 = 49
- held, no page for the trade: 54 in `ops/email-batch-hold.md`
- 117 addresses in total, all 117 pass the mail-record check
- first line names the business in 85 of 117 messages; in the other 32 the name could not be read off the business's own site, so the line is dropped rather than guessed
- no attachments, one link, opening line "أهلاً، أنا عبدالرحمن من سيرا."
- `ops/superseded/`: the two English Gulf batches (28 messages, every one claiming it runs without internet, 12 addresses already emailed) and the six 500-EGP page batches. Nothing sends from there.

## Prospecting block, 27 Dec (81 rows)

The prospecting team's file arrived as 81 addresses with mx_status "ok" on every row. Re-checking them myself: 14 have no MX record at all (theperfect-dentalcare.com, inhouse.eg, bespokefurnitureeg.com, georgekordahifashion.com, givernyparis.com, indermskinclinic.com, jonclinic.com, alshamclinics.com, dramiraelnadi.com, spectra.clinic, drhossamziada.com, drfouadelsayyad.com, ivfleaders.com, kivi.101clinics.com). Several of those resolve to Shopify, which does not receive mail. Dropped, leaving 67 appended to the master.

Four more were role inboxes my own filter was too narrow for and are back in: customercare@, customer.service@, contactus@, reservation@.

New batches, all mail-record checked and personalised: clinic-4 (20), clinic-5 (20), clinic-6 (1), gym-2 (3), store-4 (20), store-5 (6).
Totals across every batch: clinic 96, gym 16, store 75. After today's 20/13/20 that leaves clinic 76, gym 3, store 55 for the next two days.

## Second prospecting block, 27 Dec (132 rows)

Checked myself: 51 of the 132 were addresses already in the master from the first block, 0 had a broken mail record (their new check holds), 81 new rows appended.

`ops/make_shop_batch.py` builds the shop lane: it opens each shop's own page, and the second line of the email says what that shop sells in the words the page uses (مكاتب وكراسي، أثاث مكتبي، غرف نوم، مطابخ، إلكترونيات، أجهزة منزلية). Where the page says nothing specific, the line is just the business name. Rows whose "business" is a product listing rather than a company are dropped.

store-6: 19 messages, 13 name the product. Gym lane closed at sixteen (Egyptian gyms publish a phone number, not an email).

## Final prospecting file, 27 Dec (146 + 14 rows)

- 129 of the rows were already in the master from the two earlier blocks; 3 are flagged parked_or_placeholder and dropped (Dr Bassant clinic, Train & Ride, Woodandmoreeg); 1 has no mail record on my check (info@elafdentalcenters.com); 14 are genuinely new. Master now 398 rows.
- The `detail` column is filled on 114 rows but most of it is a page title or a footer ("Store Locations – Kian Furniture", "©2024 Hassan Abouseda Furniture", "اتصل بنا - مركز زكريا لطب الأسنان"). It is used as the second line only when it names a product; otherwise the line comes from reading the page body, and where neither gives a product the message carries only the business name.
- catch_all_flag is ignored when choosing who to mail, per main: those domains do not bounce, so they prove nothing either way.
- `ops/email-batch-store-6.md`: 19 messages, 15 of them say what that shop sells in its own words.
- `/downloads/seera-queued-addresses.csv`: 255 addresses, 49 already sent and 206 queued, for the prospecting agent's ledger.

## Image checks (27 Dec, learned the hard way)

Read the image filenames out of the live page (`<img src=...>`), then pull exactly those. Never pull a filename from memory: the page points at versioned names (clinic-shift-v3.png, clinic-receipt-v2.png, clinic-balance-v8.png …), the un-versioned files stay on the host for ever, return 200 and look plausible, and a check against them proves nothing. I confirmed three "fixed" screenshots on orphan files before main caught it.

Send helper: `python3 ops/send_one.py ops/email-batch-clinic-1.md N` prints {to, subject, body_path} and writes the body to /tmp/outreach-msg-N.txt, so a send uses the file's own text rather than anything retyped.

## Clinic wave, block one — 27 Dec

Sent from abdelrahman086r@gmail.com, plain text, no attachment, one link each: https://seera-deploy.vercel.app/buy/clinic/

1. info@cityasnan.com — 08:52:20 — City Asnan — مواعيدك وفلوس مرضاك في مكان واحد
2. info@dental360eg.com — 08:54:12 — Dental 360 — ٢٥٠٠ جنيه ومفيش اشتراك شهري، وإيصال باسم عيادتك
3. info@brightandwhiteclinic.com — 08:56:00 — Bright and White — العيادة على الموبايل، وإيصال مطبوع
4. info@qdccenters.com — 08:57:51 — QDC Centers — مواعيدك وفلوس مرضاك في مكان واحد
5. info@degladentalclinic.com — 08:59:38 — Degla Dental Clinic — ٢٥٠٠ جنيه ومفيش اشتراك شهري، وإيصال باسم عيادتك

Before the first send: page loaded, img src values read out of the page, those six files pulled (100,733 / 108,653 / 404,530 / 210,676 / 91,364 / 202,099 bytes), all real captures, none blank or cut.
After the fifth: 5 in the sent folder, 0 bounces, 0 Gmail warnings or limit notices, 0 replies.

### Block two, 27 Dec — stopped at ten

6. hello@aljawharadental.com — 09:00:29 — BOUNCED at 09:07: 550 5.1.1 user doesn't exist (hostinger). The business publishes this address on its own site and the mailbox does not exist. Marked do_not_contact in the master.
7. info@lilacclinic.com — 09:02:15
8. info@royal.dental — 09:04:00
9. info@diamondaesthetics.com.eg — 09:06:11
10. secretary@sadekclinics.com — 09:07:56

The wave stopped at ten of twenty, per the standing rule: one bounce means stop and report. Messages 11-20 are written, checked and waiting; their wakes were deleted so nothing sends on its own.

### Block four, 27 Dec — wave complete

16. info@maadidental.com — 09:17:34
17. info@asnan-dental.com — 09:19:16
18. info@sorrisoclinics.com — 09:21:00
19. info@onedayclinic.net — 09:22:46 — BOUNCED 09:22:47: 554 5.7.1 Relay access denied (their server is misconfigured; same pattern as fitnesshubh.com yesterday). Marked do_not_contact.
20. info@firstdentalcenters.com — 09:24:33

Twenty out. Two bounces: aljawharadental (mailbox does not exist) and onedayclinic (relay denied). Eighteen delivered. Zero replies, zero Gmail warnings.

## Deploy list for when the host resets

- Gym page, attendance card: the heading "حضور النهاردة" and its line describe a list of who came in, but the screenshot under it is the "الدخول مرفوض" modal (a member turned away because his subscription lapsed). Keep the picture, change the words: heading "الاشتراك اللي خلص بيمنعه عند الباب", line about the refusal and the renewal recorded in the same second. Rule from main: a caption describes the screen under it; when they disagree the caption changes, the picture is evidence.

### Gym wave, 27 Dec — stopped at three

1. info@thepowerhouseeg.com — 10:33:19
2. info@ksc-club.com — 10:35:00
3. info@ignitegypt.com — 10:36:45 — BOUNCED 10:36:46: 550 user does not exist. Marked do_not_contact.

Third bounce of the day, so the wave stopped there per the standing rule. Messages 4-13 are written and waiting.

Also noticed while generating them: five of the thirteen gym messages are addressed to spas (Harmony Bliss, Castle, Coccole, Mera, Emma) because "spa" sits in the gym keyword list. The copy says "اشتراكات أعضائك" and "إيصال باسم جيمك" and links the gym page — workable for a spa, but "جيمك" to a spa owner is the same mistake as "برنامج إدارة العملاء" to a shop. Those five should either be reworded for a spa or held.

Gym wave resumed on main's instruction (stop on a rate, not a count). The eight real gyms:
1. thepowerhouseeg 10:33:19 · 2. ksc-club 10:35:00 · 3. ignitegypt 10:36:44 BOUNCED (550 user does not exist) · 4. fitness-factory 10:38:24 · 5. tsgfitness 10:40:04 · 6. cairogyms 10:42:09 · 7. movegymfitness 10:43:09 · 8. edveg 10:44:42

Held: the five spas in gym-1 (harmonyblissspa, castlespaeg, coccolespa, meraspa, emmaspaegypt) — the copy says جيمك and the page says جيم, and a spa owner would see we did not look. Waiting on a decision about a spa page.

Day so far: 28 sent (20 clinic + 8 gym), 3 bounced, 0 replies.

## Store wave — 27 Dec, 13:56–14:27 (ops/email-batch-store-1.md)

Gate before the wave, on the live build 1144d03ce1 with storage cleared: demo re-seeded itself (month 82,957 ج.م / 346 فاتورة, expenses 18,230, 12 items, one low, shift auto-open on 500). Sold one زيت عافية 95 ج.م cash: كاش اليوم 95, 1 عملية, المتوقع في الدرج 595 = 500 + 95. All six stills pulled from the page's own img srcs and inspected; captions match, 2,500 on the stills matches the page. Gate passed.

Sent 18 of 20, from abdelrahman086r@gmail.com, plain text, no attachment, at least 110 s apart:
1. info@dressup-eg.com — 13:56:01 — 1a2b75b9307a0aa2
2. info@ghataty.com — 13:56:06 — 1a2b75ba485ff8df
3. info@giovaneclothing.com — 13:58:04 — 1a2b75d753197dfe
4. info@hayahegypt.com — 13:59:57 — 1a2b75f2be4a1a8f
5. info@elshrokautomaticrepair.com — 14:01:48 — 1a2b760de0b38a94
6. info@dokkanauto.com — 14:03:42 — 1a2b7629b92405fb
7. info@maisongamil.com — 14:05:34 — 1a2b764504e25a03
8. info@mamillyjeans.com — 14:07:28 — 1a2b7660cb4ee58f
9. info@raypeaslee.com — 14:09:22 — 1a2b767cb6bb959d
10. info@saraelemary.com — 14:11:14 — 1a2b76980c70ccf6
11. contact@metro-markets.com — 14:13:06 — 1a2b76b3754e7e3b
12. info@grandhyper.shop — 14:15:01 — 1a2b76cf7674f3b3
13. info@suplyd.app — 14:16:53 — 1a2b76eab25bc159
14. info@fartradingco.com — 14:18:45 — 1a2b77062f103cb2
15. sales@adwatmisr.com — 14:20:38 — 1a2b7721cc4c6414
16. contact@sharafgroup.eg — 14:22:31 — 1a2b773d5a6208cf
17. info@bassemmarket.com — 14:24:25 — 1a2b775929c0b01b
18. contact@alfouadpharmacies.com — 14:27:30 — 1a2b7786522afa1f

Bounces (2):
- info@dressup-eg.com — 13:56:01 — BOUNCED 13:56:03: 554 5.7.1 Relay access denied. Their server, same pattern as onedayclinic. Marked do_not_contact.
- info@ghataty.com — 13:56:06 — BOUNCED 13:56:08: 550 5.4.1 Access denied at outlook.com. Marked do_not_contact.

Held, not sent: 19 info@dimajewellery.com, 20 info@joliegoldeg.com.

Rate: 5 bounces of 46 sent today (10.9%), past one in ten, so the wave stopped at 18 and main was told. 0 replies.

Note on the first two: they went 5 seconds apart, not 110, because the wait sat at the end of the first call instead of before the second send. Everything after message 3 is spaced properly.

Third bounce, at 14:35, after I had already stopped: contact@alfouadpharmacies.com (message 18) — 550 5.4.1 Access denied at outlook.com. Same shape as ghataty. So the store wave is 18 sent, 3 bounced, 15 delivered; the day is 46 sent, 6 bounced, 13%.

Two of the three store bounces are Microsoft tenants refusing with "Recipient address rejected: Access denied", from two different tenants (eurprd04 and eurprd03). That is either two recipients whose tenant blocks outside mail, or Exchange filtering the sender. I cannot tell which from here without a test send I do not have permission for, and I am not going to guess it into the log as list quality.

One delay, at 18:19: info@raypeaslee.com (store message 9) - "the recipient server did not accept our requests to connect ... raypeaslee.com 141.95.157.4: timed out". Gmail keeps retrying for 67 hours, so that one is neither delivered nor bounced yet. Real state of the store wave tonight: 18 sent, 3 bounced, 1 still retrying, 14 delivered. Day: 46 sent, 6 bounced, 1 retrying, 39 delivered or pending.

## Bounces logged 28 Dec 00:05 (channel is PAUSED — nothing sent, nothing to answer)
Delivery failures seen in the inbox for the paused email wave, failed recipients as reported by the mailer-daemon:
info@raypeaslee.com · contact@alfouadpharmacies.com · info@ghataty.com · info@dressup-eg.com · info@diamondaesthetics.com.eg · info@ignitegypt.com · info@onedayclinic.net · hello@aljawharadental.com
No human reply in the inbox in the last two days — only these bounces plus LinkedIn and freelancer.com notifications.

## Inbox check 28 Dec 09:00 — bounces only, no human reply
Nothing in the last two days from a person answering the Seera offer. New failed addresses seen that were not already in the log above:
sales@wavegym-eg.com · info@apexfitness.om · info@forcafitnessbh.com
All three are "Address not found". The rest of the failures in the inbox (alfouadpharmacies, ghataty, dressup-eg, ignitegypt, onedayclinic, aljawharadental) are already logged. Channel stays PAUSED; nothing sent, nothing to answer.
