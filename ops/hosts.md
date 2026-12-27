# Two hosts, one site

- **github.io** (`https://qwsaw4.github.io/seera/`) - the public site. Built by `tools/pages-build.js` from the PARTS list, published by the Pages workflow on every push to main.
- **Vercel** (`https://seera-deploy.vercel.app`) - the app host and the same site tree. Built by `tools/deploy.sh` from SITE_PARTS.

**Rule (owner, 28 Dec 01:32): both hosts serve the same tree.** Anything that exists on one exists on the other, and a link never crosses hosts. The only differences are host config: `vercel.json` on one side, `.nojekyll` on the other.

**The one named exception - the QR menu.** `/menu/mazaj/` is canonical on github.io only; `vercel.json` 301s Vercel's copy to it (commit 7cb2d18). This is not a break in the rule, it is the rule applied properly: one copy, one canonical host, a 301 rather than two versions that can drift. Do not add `menu` to SITE_PARTS, and do not delete the `vercel.json` redirect.

`buy/` was added to the Pages PARTS on 28 Dec (commit 3665085) because `/designs/` lived only on Pages and `/buy/*` only on Vercel, so a link from one to the other dead-ended depending on which host the visitor was on. Both pages of the print pair are now served on both hosts.
