# QR menu — the sample the ad promises

Ad copy that goes up 28 Dec 14:00: «كود QR حقيقي بيشتغل، وبنجرّبه بنفسنا قبل ما نسلمه».
This is the thing behind that sentence.

- Page: `menu/mazaj/index.html` → https://qwsaw4.github.io/seera/menu/mazaj/
  The profile's own selected menu (page 4 of `06-mazag-profile-sample`): ten items in four
  sections (عصير، قهوة، ساندويتش، حلويات), same items and same prices, item for item, plus the
  profile's two notes (الإضافات 5 ج.م للواحدة، واللبن النباتي بلا فرق سعر).
  Prices in **Western digits** by the owner's decision (27 Dec): ٥ reads as ٠ at phone size and
  the page is read at arm's length in a shop. The printed profile keeps Arabic-Indic.
  Palette taken from the profile PDF artwork: accent #be552e, paper #f5ecde, ink #1c1a17,
  chip #e5dece, rule #ded6c9, muted #67635c. Single file, no external requests (~7 KB).
  Honest footer: مزاج is a made-up company and the menu is a sample, not a real sale.
- QR: `menu/mazaj/qr.png` (740x740, EC M, version 3). Encodes exactly
  https://qwsaw4.github.io/seera/menu/mazaj/
  Verified by decoding the image back (OpenCV QRCodeDetector): the PNG, a JPEG q55, a 200px
  downscale, a blurred 7°-rotated copy, and the code as it sits inside the card all return the
  same string, and that string curled 200. `qr.jpg` is the same code as JPEG for Dubizzle,
  which refuses PNG uploads.
- Card: `menu/mazaj/card.png` / `card.jpg` (1200x1200), `card.pdf` (100x100mm, vector) and
  `card.svg` (vector source), all «امسح وشوف المنيو». The code's ink measures 42.25mm on the
  100mm card (the floor is 42mm), and the shipped card still decodes when the whole card is
  shrunk to 300px wide, so there is margin under the floor, not on it.
  Camera simulation, both cards through the same harness (1080x1920 frame, perspective tilt,
  defocus, dim light, sensor noise, JPEG recompression):
    normal conditions, card at 30-55% of frame - 3.00cm code 37/40 (92%), 42.25mm code 40/40 (100%)
    dim table, card at 22-38% of frame      - 3.00cm code  4/40 (10%), 42.25mm code 26/40 (65%)
  The second row is why the code grew: the small code was not less forgiving, it was absent in
  conditions a customer produces. Hand this table to delivery for the handover note - a client who
  knows the card has to fill about a third of the phone's frame gets a scan; one who does not
  blames the card.
- Print file: `menu/mazaj/card-cmyk.pdf`, 100x100mm, one page, all colour as DeviceCMYK with no
  RGB operator left in the content stream (checked: 50 operators converted, 0 remaining). Blacks
  are K-only so nothing fringes on a small press: the code is K100, the ink type K90, the body
  K76, the muted grey K60. The warm colours are builds measured through FOGRA39L rather than a
  straight conversion: terracotta #BE552E = C4.7 M74.1 Y90.6 K23.5, cream #f5ecde = C5.9 M7.1
  Y15.3 K0, rule #ded2bd = C16.5 M16.9 Y28.6 K0. A straight conversion turns the ink into
  C71 M70 Y58 K98 - rich black on all four plates, which is exactly what smears a QR edge.
  The code still decodes from a 200dpi raster of the CMYK file. The RGB `card.pdf` and the
  `card.svg` stay in the pack alongside it; the CMYK file is the one that goes to a printer.
  Method note: two artefacts tested through one harness with a stated difference is what a
  measurement looks like. Testing only the new thing and calling the number good proves nothing. Drawn in the identity palette settled on
  27 Dec 21:47: ink #1C1A17 type, cream #f5ecde ground, terracotta #BE552E for every layout
  accent (headline, step numerals, rules). Gold #E9A13B belongs to the cup mark only and never
  appears in layout. The QR is `qr.svg`, a vector
  path, so the code stays crisp at sticker size. Verified by decoding the QR back out of the
  1200 PNG, the 1200 JPEG, a 300dpi raster of the PDF and a render of the SVG - all four return
  the live menu URL.
  Palette note: sampling all eight pages of `06-mazag-profile-sample` finds terracotta #be552e
  (32,817 px) and cream #f5ecde, and 21 px of gold across the whole document - which is why gold
  stays inside the mark. Page and card now share the profile's paper #f5ecde.
- Header at narrow widths: below 382px the Latin subline drops and the pill stays one line;
  measured clearance to the edge is 16px at 320, 360 and 390, and document scrollWidth equals the
  viewport at all three (it was 370 into 320 before). The tab strip fades its end edge so the
  fourth tab is visibly not the last thing on the line.
- Hosts: `menu` added to `tools/pages-build.js` PARTS (GitHub Pages) and to `tools/deploy.sh`
  SITE_PARTS (Vercel, rides the next deploy). The QR encodes the github.io URL because that host
  publishes on push and is not subject to the Vercel daily deploy cap; a QR must never point at
  a page that 404s.
