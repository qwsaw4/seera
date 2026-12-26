# Seera next build round: seven competitor gaps

**Buyer-request ranking: not established.** In the 26 Dec records checked, the [email metrics](https://github.com/qwsaw4/seera) report 0 replies and 0 intent; the outreach log records a wrong/shared-number exchange, not a feature request. I found **0 attributable buyer requests** for the features below in those records. This does not measure how often buyers ask in the market. All seven tie on observed demand. The order below is a **provisional build priority**, based on whether the gap blocks a real workflow and whether an existing Seera demo can use it.

| Priority | Gap to test or close | Verified competitor example | Buyer asks in records checked |
|---:|---|---|---:|
| 1 | **Gym: renewal reminder queue** with opt-in status, editable wording and explicit approval before opening WhatsApp; leave automatic sending for later. | [GymEG](https://gymeg.com/en/faq) | 0 |
| 2 | **Dental: staff-scoped appointment queue** with doctor/room, check-in and clearing the slot, beyond a plain appointment record; defer charting or real patient data until protection is verified. | [Dentolize Calendar](https://docs.dentolize.com/en/reception/calendar) | 0 |
| 3 | **Restaurant/café: persistent open ticket linked to kitchen and payment status**, so reception can reopen unpaid orders and kitchen doesn't miss paid orders. | [Foodics](https://help.foodics.com/hc/en-us/categories/115000359192-Cashier-Application), [SofraPOS](https://www.sofrapos.com/features) | 0 |
| 4 | **Pharmacy: lot-level expiry and stock control** that selects earliest eligible lots and blocks expired/quarantined items; launch blocker if offering pharmacy stock. | [dawaTech](https://dawatech.com/en/erp) | 0 |
| 5 | **Workshop: versioned estimate approval and extras** so only approved scope can feed job billing. | [Radef](https://radef.app/) | 0 |
| 6 | **Salon: stylist-specific availability and collision-proof booking** with durations, blocks and walk-ins. | [Fresha](https://www.fresha.com/help-center/knowledge-base/calendar/101221-create-appointments-1) | 0 |
| 7 | **Education centre: group-scoped check-in linked to monthly/per-session balances**, without duplicate attendance or exposing dues at the classroom door. | [Centomi](https://centomi.app/) | 0 |

**Decision:** Build the first gap only after checking it is not already shipped in the current branch, and use the next qualified demos to ask what replaces their existing work or blocks a sale. Log the buyer's requested feature verbatim, vertical, date, and deal-breaker vs nice-to-have. Count one per distinct verified business and report `requesting businesses / qualified businesses interviewed`, not email volume or competitor prevalence. If a new vertical gets a ready buyer, move its launch blocker up rather than spreading the build across seven apps.
