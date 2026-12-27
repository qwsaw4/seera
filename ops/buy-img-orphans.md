# The images nobody shows (analysis, 27 Dec 2026)

Every file in `buy/img/` that no page on the site references, checked three ways before any
deletion is proposed:

1. repo-wide - every `.html`, `.css`, `.md` and `.json` in the tree, `src`, `href` and `url()`,
   resolved both relative to the page and to the site root. None of the 41 appears anywhere.
2. email - both connected Gmail accounts searched for `seera-deploy.vercel.app`: 0 messages, so
   no mail we ever sent carried one of these URLs.
3. messages - the observation record searched for `buy/img/`: 0 rows (WhatsApp, iMessage, app chat).

The trap these set: each returns 200 with a real byte count, so a check that trusts the name it
remembers reports them as good - which is what happened this morning with the six clinic images.
`tools/buy-images.py` now reads the names off the page instead of from memory.

## Clinic page (16)
- `clinic-appointments-v2.png`
- `clinic-appointments.png`
- `clinic-balance-v2.png`
- `clinic-balance-v4.png`
- `clinic-balance-v5.png`
- `clinic-balance-v6.png`
- `clinic-balance-v7.png`
- `clinic-balance.png`
- `clinic-dashboard.png`
- `clinic-payments.png`
- `clinic-phone-v2.png`
- `clinic-receipt-v3.png`
- `clinic-receipt.png`
- `clinic-shift-v2.png`
- `clinic-shift.png`
- `clinic-staff.png`

## Gym page (9)
- `gym-attendance.png`
- `gym-balance.png`
- `gym-dashboard.png`
- `gym-expiring-v2.png`
- `gym-expiring.png`
- `gym-payments.png`
- `gym-phone-v2.png`
- `gym-receipt.png`
- `gym-staff.png`

## Store page (8)
- `store-dashboard.png`
- `store-invoices.png`
- `store-items.png`
- `store-phone-v2.png`
- `store-receipt.png`
- `store-sell.png`
- `store-shift.png`
- `store-staff.png`

## Cross-trade and one-off (8)
- `cashier-payments.png`
- `cashier-payments2.png`
- `drawer-360.png`
- `drawer-clinic.png`
- `drawer-gym.png`
- `drawer-store.png`
- `staff-payments-live.png`
- `vat-360-live.png`

Verdict: nothing references these, inside the repo or out, so they can be deleted in one commit
when the deploy window opens - and `--allow-orphans` dropped from the gate afterwards, so from then
on an orphan fails the build. Not done today: the window is shut, and a deletion is the one change
that cannot be checked by looking at the site until it is live again.
