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

## The proposal (28 Dec 06:38, main)

72 rows across the 12 customer-facing pages, scoped so the afternoon job is apply-and-verify
rather than write-and-apply:

| Kind | Rows | What it was doing |
|---|---|---|
| middot | 38 | joining two labels |
| stop | 24 | carrying a pause |
| colon | 6 | introducing a list |
| rewrite | 4 | none of those worked |

`ops/em-dash-fixes.csv` is the full untrimmed before and after for every row with page,
line and kind; `ops/em-dash-fixes.md` is the same table readable. Checked on arrival: 72
rows, six columns, and not one after value contains an em dash.

The four rewrites are why this was a reading job: a footer that would have taken two
middots in a row, a lede that would have taken two colons in one sentence, and a dash
separating a condition from the thing it conditioned, which needed a comma.

**How to apply it:** after the 17:30 post, from the CSV, one page at a time, re-verifying
each page straight after its own edit rather than all twelve at the end. Twelve blind
edits followed by one check is how a site ends up with a broken tag somewhere nobody
looked. Then one deploy, and one list of the pages verified.

**Out of scope, deliberately:**

- The locale files. 328 more across 14 files, 164 of them in `assets/i18n.js`; those need
  the app in front of you rather than a CSV, and they get their own pass.
- The demo, preview and sites pages, which still carry about 123 between them. They are
  outside the twelve by the owner's scoping, not because they are invisible: `/demos/` and
  `/sites/` are what a prospect is shown.
- The sent email batches. Counted, not touched.

## The plan is two batches (main, 06:39)

1. **The twelve customer-facing pages**, from `ops/em-dash-fixes.csv`. Ready now.
2. **`/demos/` and `/sites/`**, from a second CSV the content agent is producing, same shape.
   A demo page that reads machine-written undercuts the thing it is demonstrating, which is
   why these are in scope after all.

Same method for both: one page at a time, each page re-verified straight after its own
edit, then one deploy and one list. If the second batch is bigger than an afternoon, do
the twelve and stop, and say where it stands rather than rushing it.

3. **`previews/` and the last few pages** (main, 06:41): 58 across ten preview pages, plus
   `gym-sell`, the three `-en` verticals, `film` and `clients/demo-cafe`. These are the pages
   sent to a named prospect, so they matter more than either batch above - but they are the
   batch after, on a separate day or a separate quiet stretch, and they should be done
   properly rather than done third and badly.

**One rule for the second batch only:** some of those dashes sit inside sample data - a
fake appointment, a fake invoice line, a fake patient note. That text belongs to a
fictional client, not to us, and the content agent is separating it out and counting it:
of 51 rows on 7 pages, 38 are our copy on 34 lines and 13 sit inside sample data on 11
lines. Apply only the rows marked as our copy.

Two rulings already made, so nobody has to judge them again:

- The CV lines for نورهان ويوسف وعمر on the three demo pages **go in the main table**. Those
  personas are people we invented, so the copy is ours.
- The «السبت — الخميس» day range and the «3 شهور — عرض» price item **stay as they are**.

The earlier "about 123" was the total of both batches, not the demo and sites share.

## The three batches, as scoped (main, 06:45)

| Batch | File | Rows | Dashes | Pages | Notes |
|---|---|---|---|---|---|
| 1 | `ops/em-dash-fixes.csv` | 72 | 72 | 12 | 38 middots, 24 stops, 6 colons, 4 rewrites |
| 2 | `ops/em-dash-fixes-demos.csv` | 45 | 51 | 7 | 24 middots, 13 stops, 6 rows carrying two dashes, 2 sample rows left alone |
| 3 | `ops/em-dash-fixes-previews.csv` | 71 | 72 | 16 | 64 middots, 1 stop, 3 rewrites, 3 left; three rows live in a script |

188 rows across 35 pages. Take them in order, and stop after two batches unless the third
is genuinely quick.

**Batch two, 45 rows, 43 ours and 2 deliberately left:** «السبت — الخميس» and «3 شهور —
عرض». The CV lines for نورهان ويوسف وعمر are in the main table, as ruled.

**Batch three, 71 rows and 72 dashes.** The 72nd is not missing: `previews/Mu-selim/index.html`
line 92 carries two in one line - «StoryCasts — a YouTube audio streaming app — using
Next.js + Capacitor» - and it is a *leave* row, the prospect's own words, so nothing is
applied there. The four kind counts add to 71 because that row counts once.

Three things about batch three that decide whether it is done properly:

- **Three rows are in a script, not in HTML** - `clinic-en`, `gym-en`, `store-en`, line 73
  or 74, inside the template string that builds the demo strip. An HTML-only pass skips
  them silently. This is the one thing in the batch that can go wrong without anyone
  noticing.
- **The owner column decides what may be touched.** 14 rows are our copy, 10 our chrome, 44
  our template wrapped around the prospect's own information, and 3 the prospect's own
  project descriptions. Apply the first three; leave the prospect's sentences alone, because
  changing somebody else's punctuation is not ours to do.
- **The three rewrites are the same line on the three `-en` verticals:** «Live demo with
  sample data — the full program is 2,500 EGP once». A full stop leaves a lower-case «the»
  starting a sentence, so the rewrite carries the capital. This is the one place in 188 rows
  where a find and replace produces a spelling error while looking correct.
