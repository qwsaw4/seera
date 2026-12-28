# What is live

One line per deploy. The reviewer takes the hash from here, not from a URL they remember: twice
today a screenshot of an older build was read as the current page.

The fingerprint is the **md5 of the served HTML**, because that is the number a reviewer can compute
from the URL in one command and compare with this file. A sha256 of the same bytes is fine for me and
useless to anyone who cannot see my terminal.

    curl -s https://seera-deploy.vercel.app/menu/roomart/ | md5sum

| when | commit | page | md5 | bytes |
|---|---|---|---|---|
| 28 Dec 16:01 | 60ebefc | /menu/roomart/ | 6063161c | 20620 |
| 28 Dec 16:01 | 60ebefc | /menu/beit-ward/ | 50c2df72 | 30552 |
| 28 Dec 16:01 | 60ebefc | /menu/dancing-goat/ | 46be8a64 | 25647 |
| 28 Dec 16:01 | 60ebefc | /menu/mazaj/ | 81bc4427 | 10618 |
| 28 Dec 16:01 | 60ebefc | /buy/menu/ | 13b4aee8 | 10626 |

Also live and unchanged: /buy/bags/ and /buy/signage/ answer 301 to /designs/.
| 28 Dec 16:25 | deef2d7 | /menu/rubys/ | 8d568729 | 29135 |
| 28 Dec 16:27 | e8a7eb8 | /menu/rubys/ | c0af0a1c | 29135 |
| 28 Dec 16:39 | 1736e6c | / (root) | ab5fa984 | 14915 |
| 28 Dec 16:39 | 1736e6c | /menu/roomart/ (recheck, untouched) | 6063161c | 20620 |
| 28 Dec 16:51 | 1d1b86e | / (root) | 935efe33 | 14953 |
| 28 Dec 16:58 | 1d2920e | / (root) | 61eb53c4 | 15579 |
| 28 Dec 17:53 | 01c080d | /menu/ta2to2a/ | c877d603 | 26562 |
| 28 Dec 19:50 | a074fd4 | /menu/roomart/ (logo crop, tail 42px, tel link) | bf704299 | 20804 |
| 28 Dec 19:54 | 37eb9a4 | /menu/dancing-goat/ (tail 42px, tel link) | a6ab0805 | 25800 |
| 28 Dec 19:56 | dcf7fab | /menu/beit-ward/ (tail 42px) | ecb7738b | 30603 |
| 28 Dec 20:56 | b2514fa | roomart ad09fdc, beit-ward 17763b9, dancing-goat c95efe1 (index tail from the last section, scroll-margin 14px) | all links land 13.5-14.5px at 390x844 | 3 pages |
| 28 Dec 21:01 | (this) | index tail back to a fixed 42px on roomart bb67764, beit-ward 73375d7, dancing-goat 2bedb4d; scroll-margin stays 14px | links that can reach land 13.5-14.4; Mojito 66.4, Exter 397.1 accepted | 3 pages |
| 28 Dec 22:31 | (this) | ta2to2a 2646ea0a: logo 96px (native 200 file), index rows uniform 31px, prices red 19/800 tabular, tel red underline bold 13.5px | 13 sections / 131 rows, header+index 42.5% at 400x800 (was 57.8%), 37.8% at 1440 | noindex, unlinked |
| 28 Dec 22:35 | (this) | volos a55efc54: new page, 22 sections / 271 items from the page's own schema.org Menu, logo cropped to its wordmark at 96px, green+gold from the logo | 46.4% header+index at 400x800, 41.2% at 1440 | noindex, unlinked |
| 28 Dec 22:37 | (this) | enab-beirut 980bcaa7: new page, 12 sections / 182 of 183 items (مشاوي عنب المشكلة dropped, price printed 1.695 reads two ways), green #435B56 from the logo, logo margin cropped to the plaque | 36.3% header+index at 400x800, 32.3% at 1440 | noindex, unlinked |
| 28 Dec 22:43 | (this) | index numbers: every menu index now prints «من» + the cheapest real price in that section instead of the item count (6 pages: beit-ward 7366ad11, roomart 29e00554, dancing-goat 4053e99a, ta2to2a 3b1fadaf, volos d3ee0c69, enab-beirut 8b30466b) | 0 mismatches on all 6 against the printed rows; rows uniform 31px at 400 and 1440 | rubys not regenerated: no brief |
| 28 Dec 22:47 | (this) | prices: a thousands separator is no longer read as a decimal (1.000 was printing as 1 on volos; now 1000), unreadable prices print حسب الطلب instead of a guess; briefs carry the source's own price string; rubys index rewritten from its own rows (no brief) | 0 items under 20 in a section above 100 except volos tea 15 (source 15); served md5s roomart 29e00554 beit-ward 7366ad11 dancing-goat 4053e99a rubys 1b623e5b ta2to2a 3b1fadaf volos c6a40a7b enab 16d78f8a | 7 pages |
00:16 saqia logo recrop 1608,1162 205x135 -> 110x72; md5 6b181969
00:21 saqia: smoothie 2 blocks + divider; logo recrop; md5 0e2624a3e1e17d056120816775ad17f0; rubys md5 49ccd60cd9d28f9d90ae6c683b9012b8
00:29 saqia fix: زبادي separate section after القهوة (100/105), سموزي plate spelling, divider removed; 19 sections 126 items md5 647136db
