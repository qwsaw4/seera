# Live ad URLs — the id is the record, the slug is decoration

Checked in the browser at 01:38-01:39 on 28 Dec, each URL loaded and its h1 read back. All seven render.

- 209859943 — https://www.dubizzle.com.eg/ad/%D8%AA%D8%B5%D9%85%D9%8A%D9%85-%D9%84%D9%88%D8%AC%D9%88-%D9%88%D8%B4%D8%B9%D8%A7%D8%B1-%D9%88%D9%87%D9%88%D9%8A%D8%A9-%D8%A8%D8%B5%D8%B1%D9%8A%D8%A9-%D9%84%D9%85%D8%B4%D8%B1%D9%88%D8%B9%D9%83-3-%D9%85%D9%82%D8%AA%D8%B1%D8%AD%D8%A7%D8%AA-%D9%81%D9%8A-48-%D8%B3%D8%A7%D8%B9%D8%A9-ID209859943.html
- 209859993 — https://www.dubizzle.com.eg/ad/%D8%AA%D8%B5%D9%85%D9%8A%D9%85-%D8%A8%D9%88%D8%B3%D8%AA%D8%A7%D8%AA-%D8%B3%D9%88%D8%B4%D9%8A%D8%A7%D9%84-%D9%85%D9%8A%D8%AF%D9%8A%D8%A7-10-%D8%A8%D9%88%D8%B3%D8%AA%D8%A7%D8%AA-%D9%84%D9%85%D8%B4%D8%B1%D9%88%D8%B9%D9%83-ID209859993.html
- 209860040 — https://www.dubizzle.com.eg/ad/%D8%AA%D8%B5%D9%85%D9%8A%D9%85-%D9%85%D9%86%D9%8A%D9%88-%D9%84%D9%85%D8%B7%D8%B9%D9%85-%D8%A3%D9%88-%D9%83%D8%A7%D9%81%D9%8A%D9%87-%D8%AC%D8%A7%D9%87%D8%B2-%D9%84%D9%84%D8%B7%D8%A8%D8%A7%D8%B9%D8%A9-%D8%A8%D8%B5%D9%81%D8%AD%D8%A9-%D9%88%D8%A7%D8%AD%D8%AF%D8%A9-%D8%A3%D9%88-%D8%A3%D9%83%D8%AA%D8%B1-ID209860040.html
- 209860048 — https://www.dubizzle.com.eg/ad/%D8%AA%D8%B5%D9%85%D9%8A%D9%85-%D9%83%D8%A7%D8%B1%D8%AA-%D8%B4%D8%AE%D8%B5%D9%8A-%D9%88%D8%A8%D8%B7%D8%A7%D9%82%D8%A9-%D8%B9%D9%85%D9%84-%D9%84%D9%85%D8%B4%D8%B1%D9%88%D8%B9%D9%83-ID209860048.html
- 209860061 — https://www.dubizzle.com.eg/ad/%D8%AA%D8%B5%D9%85%D9%8A%D9%85-%D9%81%D8%A7%D8%AA%D9%88%D8%B1%D8%A9-%D9%88%D8%B1%D9%8A%D8%B3%D9%8A%D8%AA-%D9%88%D9%82%D8%A7%D8%A6%D9%85%D8%A9-%D8%A3%D8%B3%D8%B9%D8%A7%D8%B1-ID209860061.html
- 209860106 — https://www.dubizzle.com.eg/ad/%D8%AA%D8%B5%D9%85%D9%8A%D9%85-%D8%A3%D9%83%D9%8A%D8%A7%D8%B3-%D9%88%D8%AA%D8%BA%D9%84%D9%8A%D9%81-%D9%84%D9%85%D8%B4%D8%B1%D9%88%D8%B9%D9%83-%D8%B4%D9%86%D8%B7-%D9%88%D8%B9%D9%84%D8%A8-%D9%84%D9%84%D8%B7%D8%A8%D8%A7%D8%B9%D8%A9-ID209860106.html
- 209860124 — https://www.dubizzle.com.eg/ad/%D8%AA%D8%B5%D9%85%D9%8A%D9%85-%D9%84%D8%A7%D9%81%D8%AA%D8%A9-%D9%85%D8%AD%D9%84-%D9%88%D8%A7%D8%AC%D9%87%D8%A9-%D8%AC%D8%A7%D9%87%D8%B2%D8%A9-%D9%84%D9%84%D8%B7%D8%A8%D8%A7%D8%B9%D8%A9-%D8%A8%D8%A7%D9%84%D9%85%D9%82%D8%A7%D8%B3-%D8%A7%D9%84%D9%84%D9%8A-%D8%AA%D8%AD%D8%AF%D8%AF%D9%87-ID209860124.html

## What the slug does
Changing a title rewrites the slug. The address a buyer has from yesterday keeps working anyway: at 01:39 the logo ad's OLD slug (with «٣ مقترحات في ٤٨ ساعة» encoded in it) loaded and returned the ad with its NEW title. Dubizzle resolves the page from the ID at the end, so the words in the URL are decoration.
What the critic saw at 01:35 was not a dead slug. Every edit sends the ad back through review, and for a few minutes its public page answers with Dubizzle's 404 page - the same thing seen on 209859943 at 21:15 when its location changed, and back a minute later. All seven were edited between 01:32 and 01:34, so a fresh fetch at 01:35 could land in that window.
Consequence to remember: an edit costs a review window, not a URL. Keep edits off a live ad unless the gain is worth a few minutes of 404.

## One thing not explained yet
At 01:37 and 01:38 the إعلاناتي page returned zero in every bucket - عرض الكل (0), النشطة (0), تحت الإشراف (0) - while all seven public pages rendered normally. Either the list request was throttled after roughly fifteen page loads in ten minutes, or the list is briefly rebuilt after edits. Not diagnosed. The public pages are the proof of life; check إعلاناتي again later rather than reloading it repeatedly.
