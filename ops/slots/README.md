# ops/slots — one file per post slot

A slot file is what gets pasted into Dubizzle. Its shape is settled (owner, 28 Dec 02:42):

- **Labelled sections.** `Title` and `Body` are the ad. Every other labelled section is instructions for whoever posts it - what the preview is, what is not in the pack, what the product does not offer, that we sell files and do not print. Those stay in the file: they are guardrails against someone re-adding a promise.
- **No process receipts.** A verification stamp, a checksum, a timestamp or a line saying the file was checked is not part of a slot file. That belongs in the commit message, where nobody can paste it into an ad. The 09:30 flyer carried one for two hours on 28 Dec; it was removed.
- **One writer.** Slot files are installed by the product agent only. The posting agent reads them and never writes them (owner, 28 Dec 02:42). Two agents installed the same flyer within two minutes on 28 Dec because both had the token and neither knew about the other.

Naming: `YYYY-MM-DD-HHMM-<service>.md`, the slot's own date and local time.
