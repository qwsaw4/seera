/* Offline licence: a signed string, verified in the page with an embedded public key.
   Nothing calls a server. A key carries the business name and the issue date. */
(function (root) {
  const TRIAL_DAYS = 14;

  const b64 = {
    enc: (bytes) => btoa(String.fromCharCode.apply(null, bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''),
    dec: (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)),
  };

  /* A base64url string is canonical when re-encoding its own decoded bytes gives back exactly the
     string it came from. The last character of a signature carries padding bits, so several different
     tails decode to the same bytes and a plain signature check accepts all of them. This makes the
     tamper check mean what it says: one key, one spelling. */
  function canonical(s) {
    try { return b64.enc(b64.dec(s)) === s; } catch (e) { return false; }
  }
  function parse(key) {
    if (!key || typeof key !== 'string') return null;
    const parts = key.trim().split('.');
    if (parts.length !== 2) return null;
    if (!canonical(parts[0]) || !canonical(parts[1])) return null;
    try {
      const payload = JSON.parse(new TextDecoder().decode(b64.dec(parts[0])));
      return { payload, sig: parts[1], body: parts[0] };
    } catch (e) { return null; }
  }

  async function verify(key, pubB64) {
    const p = parse(key);
    if (!p) return { ok: false, reason: 'format' };
    const pub = pubB64 || (root.SEERA_LICENCE_PUB || '');
    if (!pub || !root.crypto || !root.crypto.subtle) return { ok: false, reason: 'unsupported' };
    try {
      const k = await root.crypto.subtle.importKey('spki', b64.dec(pub), { name: 'Ed25519' }, false, ['verify']);
      const good = await root.crypto.subtle.verify('Ed25519', k, b64.dec(p.sig), new TextEncoder().encode(p.body));
      if (!good) return { ok: false, reason: 'signature' };
      return { ok: true, payload: p.payload };
    } catch (e) {
      return { ok: false, reason: 'unsupported' };
    }
  }

  function trialState(firstRun, now) {
    const start = Number(firstRun) || 0;
    if (!start) return { days: TRIAL_DAYS, left: TRIAL_DAYS, expired: false };
    const left = Math.ceil((start + TRIAL_DAYS * 86400000 - (now || Date.now())) / 86400000);
    return { days: TRIAL_DAYS, left: Math.max(0, left), expired: left <= 0 };
  }

  root.SEERA_LICENCE = { TRIAL_DAYS, parse, verify, trialState, b64, canonical };
})(typeof window !== 'undefined' ? window : this);
