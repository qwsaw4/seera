# Delivering a business app (72-hour promise)

The three demos are one pattern: a single self-contained `index.html`, no server, no build step, data in the
browser's local storage, JSON backup in and out, Arabic RTL, mobile-first. A client delivery is a copy of the
closest demo with their labels, their prices, their seed data removed and their logo/name in the header.

## Steps for a real order

1. **Collect** (one message, five answers): business name, phone, the services/plans with prices, the staff who will
   use it, and the device they will run it on (Android tablet, Windows laptop, or phone).
2. **Copy** the closest app: `cp -r gym clinicX` (or clinic, or store).
3. **Rebrand**: title, header brand, the demo banner removed, `KEY` changed to a client-specific key so two clients on
   the same device never share data, clinic/plan names and prices in `seed()`, and the seed replaced with their real
   starting data (or an empty start, their choice).
4. **Check** on the device they named: open it at phone width and at tablet width, add one member/patient/item, take
   one payment, export a backup, re-import it. Screenshot each of those four steps.
5. **Deploy**: copy the folder into the site repo under `clients/<slug>/` and push; the live link is
   `https://seera-deploy.vercel.app/clients/<slug>/`. For offline use, also send the single HTML file so they can save it
   on the device and open it without internet.
6. **Train**: a 10-minute call or voice note walking through the four actions they will do daily, plus where the
   backup button is. Tell them plainly: data lives on that device, so back up weekly and keep the file in Drive.
7. **Support**: one month of free fixes and small changes. After that, changes are quoted per request.

## Limits to state honestly, before they pay

- The data lives in that browser on that device. Clearing browser data deletes it. The backup file is the safety net.
- No multi-device sync, no online payments, no automatic SMS to members.
- It is one device at a time unless we host a shared version, which is a different (larger) build.
- The price covers setup and the listed screens, not new features invented later.

## Price list

| App | Price | Delivery | Includes |
|---|---|---|---|
| Gym | 2,500 EGP | 72 h | members, plans, subscriptions, renewals, attendance, payments, revenue, backup |
| Clinic | 2,500 EGP | 72 h | patients, appointments, visit notes, fees and payments, revenue, backup |
| Store | 2,000 EGP | 72 h | items, stock, low-stock alerts, invoices, monthly sales, backup |

Optional add-ons, quoted separately: extra device, logo design, Arabic/English switch, printing receipts.
