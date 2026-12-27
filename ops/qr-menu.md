# QR menu — the sample the ad promises

Ad copy that goes up 28 Dec 14:00: «كود QR حقيقي بيشتغل، وبنجرّبه بنفسنا قبل ما نسلمه».
This is the thing behind that sentence.

- Page: `menu/mazaj/index.html` → https://qwsaw4.github.io/seera/menu/mazaj/
  One column, RTL, no external requests (no fonts, no images, ~8 KB), three sections
  (ساندويتشات، قهوة، عصائر), 21 items, sticky section tabs, 56px rows.
  Honest footer: مزاج is a made-up brand and the prices are a sample, not a real sale.
- QR: `menu/mazaj/qr.png` (740x740, error correction M, version 3).
  Encodes exactly: https://qwsaw4.github.io/seera/menu/mazaj/
  Verified by decoding the image back (OpenCV QRCodeDetector) — PNG, JPEG q55,
  200px downscale, and a blurred 7°-rotated version all return the same string.
  `menu/mazaj/qr.jpg` is the same code as JPEG for Dubizzle, which refuses PNG uploads.
- Hosts: added `menu` to `tools/pages-build.js` PARTS (GitHub Pages) and to
  `tools/deploy.sh` SITE_PARTS (Vercel, rides the next deploy).
  The QR encodes the github.io URL because that host publishes on push and is not
  subject to the Vercel daily deploy cap; a QR must never point at a page that 404s.
