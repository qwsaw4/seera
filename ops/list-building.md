# List building — rules from 27 Dec

Main's instruction, after the first 46 sends bounced six times (13%):

- Prefer an address with a named human in it — an owner, a manager, a first name — over `info@` and `contact@`. A named address bounces less and reads as a person.
- At this stage both of those matter more than volume.

What the six bounces actually were, so the next list is built against the real failure modes:

| address | code | what it means |
| --- | --- | --- |
| hello@aljawharadental.com | 550 5.1.1 user doesn't exist | the published address is dead |
| info@onedayclinic.net | 554 5.7.1 relay access denied | their server refuses outside mail |
| info@ignitegypt.com | 550 user does not exist | dead address |
| info@dressup-eg.com | 554 5.7.1 relay access denied | same server pattern |
| info@ghataty.com | 550 5.4.1 access denied (outlook.com, eurprd04) | Microsoft tenant |
| contact@alfouadpharmacies.com | 550 5.4.1 access denied (outlook.com, eurprd03) | Microsoft tenant, different tenant |

Two Outlook tenants refusing the same way is the one that is not obviously list quality. Rule from main: if a third Outlook-hosted address bounces with 550 5.4.1 from a third tenant, the channel stops and the answer is fewer, warmer, human touches — not more volume.

Practical checks before a batch goes out:
1. MX exists (ops/check_mx.py).
2. Note whether the MX is `*.mail.protection.outlook.com`; those get held while the question above is open.
3. Master says not do_not_contact and not already emailed.
4. Nothing in `in:sent` for that address already.
5. Prefer a named mailbox if the business publishes one anywhere.
