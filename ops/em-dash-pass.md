# The em dash pass — recorded, not started

**Rule (owner, 28 Dec 06:15):** an em dash never appears in anything written in his voice.
Ad copy, page copy, page titles, the strings a buyer reads in a browser tab or a search
result.

**Where it stands:** the four slot files are clean. The site and the app are not.

165 files in this repository carry U+2014. The number is not the point; this is:

> Of the 165, the ones that matter are the ones a customer reads — the menu page's own
> browser title, the letterhead price line, the home page hero.

Named, so nobody has to go looking:

| Where | What a buyer sees |
|---|---|
| `menu/mazaj/index.html` | `<title>مزاج — القائمة المختارة</title>` — the tab and the search result |
| `buy/letterhead/index.html` | «550 جنيه — ملفات بس — إنا مش بنطبع» |
| `index.html` | the hero pill «برنامج إدارة جيم — نسخة تجريبية شغالة النهاردة», plus the `<title>` and the `og:` tags |
| `designs/index.html` | `<title>نماذج تصميم — سيرة</title>`, the `og:` tags, and one line of body copy |
| `buy/{clinic,gym,store,certificate}/` | 4 to 6 each, in price lines and titles |
| `portfolio/`, `previews/*`, `sites/*` | 5 to 15 each |
| `locales/ar-eg.json` and the other Arabic locales | 33 each |
| `assets/i18n.js` | 164 |

**Why it is not a find and replace.** A dot is not always right where a dash is doing
work. «سيرة — برنامج إدارة الجيم» becomes «سيرة · برنامج إدارة الجيم» and reads fine;
«550 جنيه — ملفات بس — إنا مش بنطبع» needs a different mark for the second dash or a
comma. Each one is a reading decision, and 165 of them done mechanically would put dots
where the copy wanted a pause.

**When:** a quiet afternoon, not a deploy morning (owner, 28 Dec 06:16). It is a pass over
35 pages and the locale files, then a re-verify of every page touched and one deploy.

**Not to be touched:** the sent email batches. They carry 80 to 104 each and they are
already out; an em dash in a delivered message is not worth an edit cycle.
