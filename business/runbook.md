# Delivery runbook

## 1. Intake
- Log the contact in `ops/orders.md` (date, channel, handle, stage).
- Send the five intake questions from `business/outreach.md`.

## 2. Build
```bash
cp clients/_template.json clients/<slug>.json   # fill name, role, projects, skills, contact
python3 build.py clients/<slug>.json demos/<slug>
google-chrome --headless=new --window-size=1280,2200 --screenshot=/tmp/<slug>.png "file://$PWD/demos/<slug>/index.html"
google-chrome --headless=new --window-size=390,1500  --screenshot=/tmp/<slug>-m.png "file://$PWD/demos/<slug>/index.html"
```
Check both screenshots before sending anything: Arabic line breaks, project cards, the contact block, and the mobile hero.

## 3. Preview (before payment)
- Send the two screenshots in the DM, plus a short note on what was built and what can change.
- Do **not** publish the buyer's site publicly and do not send source files yet.

## 4. Payment
- Buyer agrees → give the owner's InstaPay handle / wallet number (obtained from the owner once, stored in the vault).
- A sale is recorded only when the transfer is confirmed (screenshot or notification). Until then: "بانتظار الدفع".

## 5. Publish and hand over
```bash
git add demos/<slug> clients/<slug>.json && git commit -m "client: <slug>" && git push
```
- Send the live URL (`https://seera-deploy.vercel.app/demos/<slug>/`) and a zip of `demos/<slug>/`.
- Log the payment and the delivery date in `ops/orders.md`; update `ops/metrics.md`.

## 6. Aftercare
- Two free edits within 7 days; anything more is quoted.
- Ask (once) for a short public review, and only publish it if they actually wrote it.

## Quality bar
- No lorem ipsum, no placeholder links, no fake project names in a real client's site.
- Every link on the page works; the page loads in under a second on a phone.
- Arabic text is checked by eye at 390 px width, not just at desktop size.
