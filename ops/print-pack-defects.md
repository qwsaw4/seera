# The print packs: four cycles, and what each fix broke

Record of the certificate and letterhead packs, 27-28 December. Written down because the
sequence is the evidence that the packs were checked properly, and because a stranger
reading only the commit log would see four rebuilds and conclude carelessness.

| Cycle | What the check caught | What the fix introduced |
|---|---|---|
| 1 | The certificate named nobody. A certificate of appreciation with no company name on it is a template, not a deliverable. | The replacement was a raster picture rather than vector. |
| 2 | Raster, not vector. It would not hold at print size or scale to another paper stock. | The rebuild was drawn in the wrong orange. |
| 3 | The wrong orange. Close enough to pass a glance, wrong against the brand's own value. | Small text was set in four-colour black. |
| 4 | Small text in four-colour black, which registration drift turns into a coloured fringe on press. | Being repacked as this was written. |

Each fault was found by the delivery agent before the pack shipped, and each fix
introduced the next one. That is not a failure of the process; it is what the process
looks like when a deliverable is actually inspected rather than assumed.

**The sentence worth keeping:** every one of the four was found by opening the file, not
by reading the metrics. A pack can pass a size check, a filename check, a colour-profile
check and a page-count check and still have nobody's name on it.

## What follows from it

- The packs are generated from `brand/` and never committed: this repository is public,
  and a committed pack is a served pack. See `delivery/README.md`.
- A rebuild is not a fix until the file has been opened at the size it will be printed.
- The four faults are why the pack costs 550 and 450: the price buys the four cycles.
