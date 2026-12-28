# Five from the tester, queued (28 Dec 08:29)

Behind the print re-run, in this order. Nothing here starts until the certificate check is reported:
the print work has a deadline and this does not.

**1. The clock rewind - the only one that is a defect rather than a fix.** Set the trial start five
days into the future and the app sits in trial with no banner, because nothing records a last-seen
date. Winding the clock back buys an unlimited trial. Fix: store a high-water mark, the latest date
the app has ever seen, written on every launch and never decreased, and run the trial clock off the
later of that and the trial start. The system clock alone must never be what grants entitlement.
**The write happens on every app load, not only where the trial is evaluated** (tester, 08:30): a
mark written only after a licence check lets a rewind that happens before the first check buy days.

**2. The key tail.** Changing the last character of a base64url signature is accepted, because the
final character carries padding bits and decodes to the same bytes. Not a forgery, but a tamper check
that accepts a tampered string is not a tamper check. The app also stores a non-canonical key string.
Fix: reject any key whose stored string is not byte-identical to its own canonical re-encoding. One
line, and the check then means what it says. **The comparison is the stored string against a
re-encoding of the decoded payload and signature** (tester, 08:30), not a re-verification of the
signature: re-verifying leaves the tail edit valid, because the tail edit decodes to the same bytes.

**3. The banner lies.** It reads «أول ما تبدأ تسجّل بياناتك الحقيقية، البرنامج يمسحها», but adding a real
item does not wipe the sample - only the first real sale does. Do not change the behaviour: wiping a
shop's demo because it added one product would be worse. Change the sentence to say what happens, the
sample goes on the first real sale. A promise the code does not keep is the same fault as a price row
for a product we do not sell.

**4. The store demo has an empty till.** Month 83,989 over 351 invoices, and today is 0 with a shift
open on 500. A shop that has traded for a year does not open the day the buyer looks. Seed today: a
handful of invoices and a couple of drawer operations, consistent with the month total.

**5. صنف جديد reported itself obscured by `div.field` once and would not reproduce.** Do not chase it.
Look only if already in that file, and note it if found.

---

**Where the till work starts** (09:04, next run): `assets/engine.js` `demoFloat()` at line ~988 opens
the demo's drawer with 500 and back-dates `openedAt` to 08:00, and its own comment says "the demo's
own sales are seeded from 09:00". Today's invoices are seeded somewhere else - find that before
touching anything, because the day total and the month total must stay consistent: the tester saw
83,989 over 351 with today at 0, and a 09:24 read of the same page showed 84,019 over 352 with one
30 EGP ticket. The difference is exactly one ticket, so the seed is clock-dependent and the fix has to
hold at both times.

Report the month total and the day total before and after, rather than moving a KPI quietly.

---

**Done, 28 Dec 09:11** - all five, plus the four /designs/ strings, deployed once at stamp `cabcec4a11`.

1. clock rewind, `34ca3d9` - high-water mark written on every app load and the start clamped to first sight
2. key tail, `cedfbe3` - canonical re-encoding check
3. banner sentence, `724c513` + `921171e` - the first version named «عضو» and the clinic gate rejected it
4. till, `9b4e9aa` - the shop opens at 07:30 and today follows a fixed morning
5. صنف جديد - noted, not chased

**The till finding was true for three hours of the morning and false for the rest of the day**, because
the seed counted up from nine. A demo defect that only exists before nine is the kind that never
reproduces for whoever looks at it in the afternoon.

Still open from the re-walk: the sample badge's rendered sentence. It was verified as served text, not
as a screen, because the note renders through `ui.js` on a view this run never reached.
