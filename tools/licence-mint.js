/* Mint an offline licence key. Run by us only - this file is not shipped to the site.
   Usage: LICENCE_KEY_PATH=/path/to/private.pem node tools/licence-mint.js "Business name" [YYYY-MM-DD] */
const fs = require('fs');
const crypto = require('crypto');

const keyPath = process.env.LICENCE_KEY_PATH;
if (!keyPath) { console.error('set LICENCE_KEY_PATH to the signing key file (vault entry: Seera licence signing key)'); process.exit(1); }
const name = process.argv[2];
if (!name) { console.error('usage: node tools/licence-mint.js "Business name" [issue-date]'); process.exit(1); }
const issued = process.argv[3] || new Date().toISOString().slice(0, 10);

const priv = crypto.createPrivateKey({ key: Buffer.from(fs.readFileSync(keyPath, 'utf8').trim(), 'base64'), format: 'der', type: 'pkcs8' });
const body = Buffer.from(JSON.stringify({ biz: name, issued })).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const sig = crypto.sign(null, Buffer.from(body), priv).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
console.log(body + '.' + sig);
