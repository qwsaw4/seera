/* Seera app engine v2 — shared by gym / clinic / store, Arabic + English.
   Data model v2 adds: partial payments and debts, freezes, trainers, classes,
   expenses, staff roles, member codes, audit trail, CSV export, backup restore. */
(function () {
  const APP = window.APP || {};
  const KIND = APP.kind || 'gym';
  const VERT = KIND.replace(/-en$/, '');
  /* language: an explicit choice wins, then the build, then the device country, then the default */
  /* the choice is per app: picking Arabic in the gym must not turn the English build Arabic */
  const STORED_LANG = (() => { try { return localStorage.getItem('seera:lang:' + KIND) || null; } catch (e) { return null; } })();
  const DEVICE_LANG = (() => {
    const n = String((navigator.language || '') + ' ' + ((navigator.languages || []).join(' '))).toLowerCase();
    if (/(^|[^a-z])ar-iq/.test(n)) return 'ar-iq';
    if (/(^|[^a-z])ar-eg/.test(n)) return 'ar-eg';
    if (/(^|[^a-z])ar([^a-z]|$)/.test(n)) return 'ar';
    if (/(^|[^a-z])fr([^a-z]|$)/.test(n)) return 'fr';
    return null;
  })();
  /* the build carries its market's Arabic: the gym/clinic/store demos are Egyptian (ar-eg), so an
     owner whose phone is set to English does not get the newsreader Arabic by accident */
  const BUILD_LANG = APP.lang || (/-en$/.test(KIND) ? 'en' : '');
  const LANG_RAW = STORED_LANG || BUILD_LANG || DEVICE_LANG || 'ar';
  const I18N = window.SEERA_I18N || {};
  const META = window.SEERA_I18N_META || { default: 'ar-eg', fallbacks: {} };
  /* a code with no catalogue falls back to the default locale, never to another language */
  const LANG = I18N[LANG_RAW] ? LANG_RAW : (LANG_RAW === 'en' ? 'en' : META.default);
  /* direction follows the language, not the build */
  try {
    document.documentElement.lang = LANG;
    document.documentElement.dir = /^ar/.test(LANG) ? 'rtl' : 'ltr';
  } catch (e) {}
  /* the vertical is on the root element so the skin can differ per trade without touching the logic */
  try { document.documentElement.dataset.kind = VERT; } catch (e) {}
  const KEY = 'seera:' + KIND + ':v2';
  const OLDKEY = 'seera:' + KIND + ':v1';
  const T = [LANG].concat((META.fallbacks && META.fallbacks[LANG]) || []).reverse()
    .reduce((acc, c) => Object.assign(acc, I18N[c] || {}), {});
  /* per-vertical vocabulary: the clinic's own words replace any shared key the gym also uses */
  try {
    const V = (window.SEERA_VERTICAL || {})[VERT] || {};
    const OV = V.overrides || V;
    const chain = [LANG].concat((META.fallbacks && META.fallbacks[LANG]) || []).reverse();
    for (const c of chain) Object.assign(T, OV[c] || {});
  } catch (e) {}
  /* the market decides how money looks; a saved setting in the app still overrides it */
  const COUNTRIES = window.SEERA_COUNTRIES || {};
  const DEVICE_COUNTRY = (() => {
    const m = String(navigator.language || '').toUpperCase().split('-')[1];
    return m && COUNTRIES[m] ? m : 'EG';
  })();
  /* the build's own market comes before the network country: a clinic in Shebin El Kom is Egypt
     even when the browser exits somewhere else; a country the user picked still wins over both */
  const COUNTRY = (() => { try { return localStorage.getItem('seera:country') || APP.country || DEVICE_COUNTRY; } catch (e) { return APP.country || DEVICE_COUNTRY; } })();
  const MARKET = COUNTRIES[COUNTRY] || COUNTRIES.EG || {};
  /* the market wins over the build default; a symbol the user typed in settings still wins over both */
  const CUR = (/^ar/.test(LANG) ? MARKET.symbol_ar : (MARKET.symbol_fr || MARKET.currency)) || APP.currency || 'EGP';
  /* dates and month names follow the language: Arabic keeps Western digits, French and English use dd/mm */
  const LOC = APP.locale || (/^ar/.test(LANG) ? 'ar-EG-u-nu-latn' : LANG === 'fr' ? 'fr-FR' : 'en-GB');
  const CURPRE = APP.currencyBefore === true;
  const tr = (k, d) => (T[k] != null ? T[k] : (d != null ? d : k));

  /* the browser tab follows the language too */
  try { const tt = T['app_title_' + VERT]; if (tt) document.title = tt; } catch (e) {}

  /* ---- plurals: one helper, the five Arabic forms, used for every count ---- */
  const IS_AR = /^ar/.test(LANG);
  const PL = Object.assign({},
    (window.SEERA_PLURALS || {})[LANG] || (window.SEERA_PLURALS || {}).en || {},
    (((window.SEERA_VERTICAL || {})[VERT] || {}).plurals || {})[LANG] || {});
  const NUM = (n) => new Intl.NumberFormat(LOC, { useGrouping: false }).format(n);
  function plural(kind, n) {
    const v = Number(n) || 0;
    const forms = PL[kind];
    if (!forms) return NUM(v) + ' ' + kind;
    let form;
    if (v === 0) form = forms.zero;
    else if (v === 1) form = forms.one;
    else if (IS_AR && v === 2) form = forms.two;   /* the dual form exists in Arabic only */
    else if (IS_AR) {
      const r = v % 100;
      form = (r >= 3 && r <= 10) ? forms.few : forms.many;
    } else form = forms.few;
    /* a count of exactly two used to print "2 undefined" in every non-Arabic locale: the form
       for it does not exist there, so fall back to a form the language does have */
    if (form == null) form = forms.few != null ? forms.few : (forms.many != null ? forms.many : forms.one != null ? forms.one : forms.zero != null ? forms.zero : '');
    if (v === 0 || v === 1 || (v === 2 && IS_AR)) return form;
    return NUM(v) + ' ' + form;
  }

  /* ---------- utils ---------- */
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const uid = (p) => (p || 'x') + Math.random().toString(36).slice(2, 8);
  const today = () => new Date(new Date().toDateString());
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  /* calendar months, clamping the day to the target month (31 Jan + 1 month = 28/29 Feb) */
  const addMonths = (d, n) => {
    const x = new Date(d); const day = x.getDate();
    x.setDate(1); x.setMonth(x.getMonth() + n);
    const last = new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate();
    x.setDate(Math.min(day, last));
    return x;
  };
  /* a plan is either month-based (calendar) or day-based */
  const planEnd = (start, plan) => (plan && plan.months ? addMonths(new Date(start), plan.months) : addDays(new Date(start), (plan && plan.days) || 30));
  const planDays = (plan) => (plan && plan.months ? plan.months * 30 : (plan && plan.days) || 30);
  /* what a plan's length actually is, in the operator's words */
  const planLabel = (plan) => {
    if (!plan) return '—';
    if (plan.months) return plan.months + ' ' + (LANG === 'en' ? (plan.months === 1 ? 'month' : 'months') : (plan.months === 1 ? 'شهر' : plan.months === 2 ? 'شهرين' : plan.months <= 10 ? 'شهور' : 'شهر'));
    return (plan.days || 30) + ' ' + (LANG === 'en' ? 'days' : 'يوم');
  };
  const dayDiff = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000);
  const iso = (d) => {
    const x = new Date(d);
    if (isNaN(x.getTime())) return '';   /* never throw on a bad date: an empty value beats a dead app */
    return new Date(x.getTime() - x.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  };
  /* parse 'YYYY-MM-DD' as a LOCAL date so day counts never drift by a timezone */
  const pd = (v) => { if (v instanceof Date) return new Date(v.getFullYear(), v.getMonth(), v.getDate());
    const m = String(v || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(v); };
  /* Arabic-aware search normalisation: hamza forms, taa marbuta, alef maqsura, diacritics */
  const norm = (v) => String(v == null ? '' : v).toLowerCase()
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
    .replace(/\u0649/g, '\u064A').replace(/\u0629/g, '\u0647')
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/\s+/g, ' ').trim();
  const monthStart = (d) => new Date(d.getFullYear(), d.getMonth(), 1);
  const monthEnd = (d) => new Date(d.getFullYear(), d.getMonth() + 1, 0);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const initials = (name) => String(name || '?').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('');
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const nf = new Intl.NumberFormat('en-US');
  const num = (n) => nf.format(Math.round(n || 0));
  /* currency is a shop setting, not a constant: symbol, side and decimals all come from settings.cur */
  function curCfg() {
    let c = {};
    try { c = ((typeof db !== 'undefined' && db && db.settings) || {}).cur || {}; } catch (e) { c = {}; }
    /* the country decides the currency; a saved symbol only relabels the same currency */
    const sameMarket = !c.country || c.country === COUNTRY;
    const sym = sameMarket && c.symbol ? c.symbol : (/^ar/.test(LANG) ? (MARKET.symbol_ar || 'ج.م') : (MARKET.symbol_fr || MARKET.currency || 'EGP'));
    return {
      symbol: sym,
      before: (c.before != null) ? c.before === true : (MARKET.side === 'before'),
      dec: (MARKET.decimals != null) ? Number(MARKET.decimals) : ((c.dec != null) ? Number(c.dec) : 0)
    };
  }
  /* every amount is printed through the shop's own currency settings, not the market's defaults:
     the symbol the owner typed, the side he chose and the decimals he set are what the receipt shows */
  const money = (n) => {
    if (!window.SEERA_MONEY) return String(Number(n || 0));
    const cfg = curCfg();
    const mk = Object.assign({}, MARKET, { symbol_ar: cfg.symbol, symbol_fr: cfg.symbol, currency: cfg.symbol, side: cfg.before ? 'before' : 'after' });
    return window.SEERA_MONEY.fmt(n, mk, LANG);
  };
  /* ---- licence: 14 days full, then read-only; backup, restore and export stay free in every state ---- */
  const LIC = { state: 'unknown', left: 0, biz: '', reason: '' };
  /* db is the data object, not a function: calling it threw, the catch swallowed it, and the licence
     key was never read - so no key ever activated anything. */
  const licenceCfg = () => { try { return (db.settings || {}).licence || {}; } catch (e) { return {}; } };
  function firstRun() {
    let t = null;
    try { t = localStorage.getItem('seera:firstrun:' + KIND); } catch (e) {}
    if (!t) { t = String(Date.now()); try { localStorage.setItem('seera:firstrun:' + KIND, t); } catch (e) {} }
    return Number(t);
  }
  /* The latest moment this app has ever seen. Written on every load, never decreased: the system clock
     alone must never grant entitlement, and without this a rewind buys back trial days. */
  function highWater() {
    const k = 'seera:hwm:' + KIND;
    const now = Date.now();
    let h = 0;
    try { h = Number(localStorage.getItem(k)) || 0; } catch (e) {}
    if (now > h) { h = now; try { localStorage.setItem(k, String(now)); } catch (e) {} }
    return h || now;
  }
  /* runs at script load, so the mark is written on every app load and not only where the trial is read */
  const HWM_AT_LOAD = highWater();
  /* only a trial we have actually evaluated can lock writes: before that the app must behave normally */
  const licenceReadOnly = () => LIC.state !== 'unknown' && LIC.state !== 'licensed' && LIC.left <= 0;
  async function loadLicence() {
    const key = licenceCfg().key;
    /* the trial start is clamped to the first moment this app was ever seen, so a start dated in the
       future cannot buy days either, and the clock is the later of now and the high-water mark */
    const start = Math.min(firstRun(), HWM_AT_LOAD);
    const t = window.SEERA_LICENCE ? window.SEERA_LICENCE.trialState(start, Math.max(highWater(), Date.now())) : { left: 0 };
    if (!key) { LIC.state = 'trial'; LIC.left = t.left; LIC.biz = ''; LIC.reason = ''; return LIC; }
    const r = window.SEERA_LICENCE ? await window.SEERA_LICENCE.verify(key) : { ok: false, reason: 'unsupported' };
    if (r.ok) { LIC.state = 'licensed'; LIC.left = 0; LIC.biz = (r.payload && r.payload.biz) || ''; LIC.reason = ''; }
    else { LIC.state = 'invalid'; LIC.left = t.left; LIC.biz = ''; LIC.reason = r.reason || 'signature'; }
    return LIC;
  }

  /* VAT is a statement about the owner's own registration, not a tax engine: it labels the receipt */
  const vatCfg = () => {
    let v = {};
    try { v = ((typeof db !== 'undefined' && db && db.settings) || {}).vat || {}; } catch (e) { v = {}; }
    const defRate = Number(MARKET.vatRate || 0);
    return { on: v.on != null ? v.on === true : MARKET.vatInclusive === true, rate: v.rate != null ? Number(v.rate) : defRate };
  };
  /* a method saved as its own name (كاش, فودافون كاش) is shown as typed; a method saved as a key is translated */
  /* a payment or a sale may carry the method as a key (cash) or as the words the shop uses (كاش);
     one resolver, so a report, a filter chip and a receipt can never disagree about the bucket */
  const METHOD_KEYS = ['cash', 'wallet', 'instapay', 'card'];
  const methodKeyOf = (o) => {
    const src = typeof o === 'string' ? { method: o } : (o || {});
    /* the words the shop prints win when they name a method: older rows carry a methodKey that was
       filled in with a default, and trusting it first collapsed every sale into one bucket */
    for (const c of [src.method, src.methodKey]) {
      if (!c) continue;
      if (METHOD_KEYS.indexOf(c) >= 0) return c;
      const hit = METHOD_KEYS.find((k) => tr('m_' + k) === c);
      if (hit) return hit;
    }
    return 'cash';
  };
  /* one parser for every money field in all three trades. The old code stripped everything that
     was not a digit, so 12.75 became 1275 - a hundredfold error, silently. Money is read against
     the market's decimals and never multiplied to look like an integer. */
  const moneyDecimals = () => { const d = MARKET && (MARKET.decimals != null ? MARKET.decimals : MARKET.dec); return d == null ? 2 : Math.max(0, Math.min(3, Number(d) || 0)); };
  const parseMoney = (raw) => {
    let s = String(raw == null ? '' : raw).trim();
    s = s.replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
         .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06F0));
    if (!s) return NaN;
    const neg = /^[-\u2212]/.test(s);
    s = s.replace(/[^\d.,]/g, '');
    if (!s) return NaN;
    const dec = moneyDecimals();
    /* the last separator is a decimal mark unless it is plainly a thousands group; the number is
       then rounded to the currency's own decimals, never reinterpreted by dropping the mark */
    let cleaned;
    const lc = s.lastIndexOf(','), ld = s.lastIndexOf('.');
    const sep = Math.max(lc, ld);
    if (sep < 0) cleaned = s;
    else {
      const frac = s.slice(sep + 1).replace(/[.,]/g, '');
      const thousands = s[sep] === ',' && ld < 0 && frac.length === 3 && s.length - sep > 4;
      cleaned = thousands ? s.replace(/[.,]/g, '') : s.slice(0, sep).replace(/[.,]/g, '') + '.' + frac;
    }
    let v = Number(cleaned);
    if (!isFinite(v)) return NaN;
    if (neg) v = -v;
    const f = Math.pow(10, dec);
    return Math.round(v * f) / f;
  };
  const methodName = (v) => {
    const k = 'm_' + String(v || '');
    const t = tr(k);
    return t === k ? String(v || '') : t;
  };
  /* the tax inside the price, on its own line: an accountant reads the amount, not only the sentence.
     prices are marked tax-inclusive in this market, so the tax portion is the price less the net. */
  const vatAmount = (total) => {
    const v = vatCfg();
    const rate = Number(v.rate) || 0;
    const t = Number(total) || 0;
    if (!v.on || !rate || !t) return null;
    const round2 = (n) => Math.round(n * 100) / 100;
    return { rate, amount: round2(t * rate / (100 + rate)), net: round2(t - t * rate / (100 + rate)) };
  };
  const vatLabel = () => {
    const v = vatCfg();
    /* no rate, no tax line: "شامل ضريبة 0%" is a sentence that tells a customer nothing */
    if (!v.on) return tr('vat_excl');
    if (!Number(v.rate)) return '';
    return tr('vat_incl', '').replace('{rate}', String(v.rate));
  };
  const pct = (n) => (n > 0 ? '+' : '') + Math.round(n) + '%';
  const fmtSafe = (d, opts) => {
    const x = new Date(d);
    if (isNaN(x.getTime())) return '—';
    return new Intl.DateTimeFormat(LOC, opts).format(x);
  };
  const dt = (d) => fmtSafe(d, { day: 'numeric', month: 'short' });
  /* Saudi reads both calendars: the Hijri date follows the Gregorian one there */
  const hijri = (d) => {
    const x = new Date(d);
    if (isNaN(x.getTime())) return '';
    try {
      return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }).format(x);
    } catch (e) { return ''; }
  };
  const dtFull = (d) => {
    const g = fmtSafe(d, { day: 'numeric', month: 'long', year: 'numeric' });
    const h = MARKET.hijri ? hijri(d) : '';
    return h ? g + ' · ' + h : g;
  };
  const wd = (d) => fmtSafe(d, { weekday: 'short' });
  const wdLong = (d) => fmtSafe(d, { weekday: 'long' });
  const mon = (d) => fmtSafe(d, { month: 'short' });
  const hm = (h, m) => String(h).padStart(2, '0') + ':' + String(m || 0).padStart(2, '0');
  const WEEK = (() => {
    const base = [];
    for (let i = 0; i < 7; i++) base.push(wd(new Date(2024, 0, 7 + i)));   /* 2024-01-07 is a Sunday */
    const start = Number(MARKET.weekStart != null ? MARKET.weekStart : 6);
    return base.slice(start).concat(base.slice(0, start));
  })();

  /* ---------- icons ---------- */
  const sv = (d) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';
  const I = {
    dash: sv('<rect x="3" y="3" width="7" height="9" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="14" y="12" width="7" height="9" rx="2"/><rect x="3" y="16" width="7" height="5" rx="2"/>'),
    users: sv('<circle cx="9" cy="8" r="3.4"/><path d="M2.8 20c.7-3.5 3.2-5.4 6.2-5.4s5.5 1.9 6.2 5.4"/><path d="M16.5 5.2a3 3 0 0 1 0 5.6"/><path d="M18 14.6c2 .5 3.3 2.2 3.7 5.4"/>'),
    check: sv('<path d="M20 6 9.5 17 4 11.5"/>'),
    cash: sv('<rect x="2.5" y="6" width="19" height="12" rx="3"/><circle cx="12" cy="12" r="2.6"/><path d="M6 10v4M18 10v4"/>'),
    settings: sv('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1A1.7 1.7 0 0 0 7 19.4a1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 14.1H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.6 7a1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 9 2.6h.1A2 2 0 1 1 13 2.6V3a1.7 1.7 0 0 0 1.2 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 21 9v.1a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1.9z"/>'),
    search: sv('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>'),
    msg: sv('<path d="M21 11.5a8 8 0 0 1-8 8H8.5L4 23v-4.6A8 8 0 0 1 5 3.6 8 8 0 0 1 13 3.5a8 8 0 0 1 8 8z"/>'),
    phone: sv('<path d="M6.6 3.2h3l1.5 3.9-2 1.4a12.2 12.2 0 0 0 5.4 5.4l1.4-2 3.9 1.5v3A2.4 2.4 0 0 1 17.4 19C10.4 18.5 5.5 13.6 5 6.6a2.4 2.4 0 0 1 1.6-3.4z"/>'),
    logout: sv('<path d="M15 12H4"/><path d="m8 8-4 4 4 4"/><path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/>'),
    plus: sv('<path d="M12 5v14M5 12h14"/>'),
    sun: sv('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
    moon: sv('<path d="M21 13.2A8.4 8.4 0 1 1 10.8 3a6.8 6.8 0 0 0 10.2 10.2z"/>'),
    bell: sv('<path d="M18 8.5a6 6 0 1 0-12 0c0 5-2 6.5-2 6.5h16s-2-1.5-2-6.5"/><path d="M10.3 19a2 2 0 0 0 3.4 0"/>'),
    menu: sv('<path d="M4 7h16M4 12h16M4 17h16"/>'),
    x: sv('<path d="M6 6l12 12M18 6 6 18"/>'),
    edit: sv('<path d="M4 20h4l10-10-4-4L4 16z"/><path d="M14 6l4 4"/>'),
    print: sv('<path d="M7 8V4h10v4"/><rect x="4" y="8" width="16" height="8" rx="2"/><path d="M7 16h10v4H7z"/>'),
    up: sv('<path d="M12 19V5M6 11l6-6 6 6"/>'),
    down: sv('<path d="M12 5v14M6 13l6 6 6-6"/>'),
    clock: sv('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
    alert: sv('<path d="M12 4.5 21 20H3z"/><path d="M12 10v4M12 17h.01"/>'),
    empty: sv('<rect x="3.5" y="5" width="17" height="14" rx="3"/><path d="M8 10h8M8 14h5"/>'),
    pause: sv('<circle cx="12" cy="12" r="8.5"/><path d="M10 9v6M14 9v6"/>'),
    cal: sv('<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/>'),
    dumbbell: sv('<path d="M6.5 8v8M3.5 10v4M17.5 8v8M20.5 10v4M6.5 12h11"/>'),
    receipt: sv('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>'),
    chart: sv('<path d="M4 20V4"/><path d="M4 20h16"/><rect x="7" y="12" width="3" height="5"/><rect x="12" y="8" width="3" height="9"/><rect x="17" y="5" width="3" height="12"/>'),
    box: sv('<path d="M3.5 8 12 4l8.5 4v8L12 20l-8.5-4z"/><path d="M3.5 8 12 12l8.5-4M12 12v8"/>'),
    card: sv('<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M2.5 10h19"/><path d="M6 15h4"/>'),
    download: sv('<path d="M12 4v10M8 11l4 4 4-4"/><path d="M5 19h14"/>'),
    upload: sv('<path d="M12 20V10M8 13l4-4 4 4"/><path d="M5 5h14"/>'),
    lock: sv('<rect x="4.5" y="10" width="15" height="10" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>'),
    trash: sv('<path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13"/>'),
    filter: sv('<path d="M4 6h16M7 12h10M10 18h4"/>'),
    tag: sv('<path d="M20 12.5 12.5 20 4 11.5V4h7.5z"/><circle cx="8.5" cy="8.5" r="1.2"/>'),
    wallet: sv('<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18"/><circle cx="17" cy="14.5" r="1.4"/>'),
    steth: sv('<path d="M6 3v6a4 4 0 0 0 8 0V3"/><path d="M10 13v3a4 4 0 0 0 8 0v-2"/><circle cx="18" cy="11" r="2"/>')
  };

  /* ---------- seed ---------- */
  /* Bump this whenever the seeded data changes. A demo that keeps the book it seeded on the day it
     was first opened shows last week's numbers to today's buyer: the donut read 32/32/32 for exactly
     that reason after the plan mix was changed to 41/22/33. Real data is never touched - only a book
     whose settings.sample is true reseeds. */
  const SEED_REV = 4;
  function seed() {
    const S = APP.seed || {};
    const now = new Date();
    const t = today();
    const plans = (APP.plans || []).map((p) => Object.assign({}, p));
    /* a real book is never split evenly across plans, and an exactly even donut reads as filler.
       The seed gives a weight per plan; the counts still add up to the member list. */
    let planMix = null;
    if (Array.isArray(S.planWeights) && S.planWeights.length === plans.length && (S.names || []).length) {
      const tot = S.planWeights.reduce((a, b) => a + b, 0) || 1;
      planMix = [];
      let acc = 0;
      for (let k = 0; k < S.planWeights.length; k++) {
        acc += S.planWeights[k];
        const upto = Math.round((acc / tot) * S.names.length);
        while (planMix.length < upto) planMix.push(k);
      }
    }
    const members = [], payments = [], attendance = [], expenses = [], classes = [], trainers = [], leads = [], messages = [];
    const names = S.names || [];
    names.forEach((name, i) => {
      const plan = plans[planMix && planMix[i] != null ? planMix[i] : (i % plans.length)] || { id: 'x', name: '—', days: 30, price: 0 };
      const started = addDays(t, -((i * 7 + 6) % 120));
      const end = planEnd(started, plan);
      const id = 'm' + (1000 + i);
      /* a part-payer pays a different share each time: when every debtor owed exactly 40% of the
         plan, the arrears card read as five copies of one number */
      const PART = [0.55, 0.7, 0.35, 0.8, 0.45];
      const paidFull = i % 5 !== 0;
      const partShare = PART[Math.floor(i / 5) % PART.length];
      members.push({
        /* masked, like the screenshots: a repeated-zero number says nobody typed it, a masked
           one says a real patient whose number is protected */
        id, name, phone: '0100 ••• ' + String(4000 + (i * 137) % 5000),
        planId: plan.id, start: iso(started), end: iso(end), active: i % 11 !== 3, frozen: [],
        notes: S.notes && S.notes[i] ? S.notes[i] : '', code: (APP.codePrefix || 'GM') + '-' + (1040 + i), photo: '',
        discount: i % 7 === 0 ? { type: 'pct', value: 10 } : null,
        group: i % 9 === 0 ? 'g' + (1 + (i % 2)) : null,
        contract: i % 3 === 0 ? { signed: true, at: iso(started), sig: '' } : { signed: false, at: '', sig: '' },
        joinedFrom: i % 5 === 0 ? 'lead' : ''
      });
      payments.push({
        id: 'p' + (2000 + i), memberId: id, amount: paidFull ? plan.price : Math.round(plan.price * partShare),
        expected: plan.price, method: S.methods[i % 3], date: iso(started), kind: tr('kindSub') + ' ' + plan.name
      });
      if (i % 4 === 0) payments.push({
        id: 'p' + (3000 + i), memberId: id, amount: plan.price, expected: plan.price,
        method: S.methods[(i + 1) % 3], date: iso(addDays(started, -planDays(plan))), kind: tr('kindRenew') + ' ' + plan.name
      });
    });
    /* gym: money comes in every day, so the till is never empty on the day someone opens the
       demo. Three members who still owed the rest of their plan settled it today - which is
       what a cashier's screen should show: her day, not a blank page */
    if (VERT === 'gym' && members.length) {
      let settled = 0;
      members.forEach((m, i) => {
        if (i % 7 !== 1 || settled >= 3) return;
        const plan = plans.find((p) => p.id === m.planId) || plans[0] || { price: 0, name: '—' };
        if (!plan.price) return;
        /* full renewals at the plan's own price. A remainder payment of 160 booked against a 400
           plan read on screen as "one month for 160" - a price the gym does not charge - and left
           the member owing 240 right after she had settled. */
        payments.push({
          id: 'p' + (4100 + i), memberId: m.id, amount: plan.price, expected: plan.price,
          method: S.methods[(settled + 1) % 3], date: iso(t), kind: tr('kindRenew') + ' ' + plan.name
        });
        settled++;
      });
    }

    /* ---- clinic: the visit is the unit of work, so the seed is a real day-by-day clinic,
       with a weekday rhythm, a doctor's normal load and the money taken per visit ---- */
    if (VERT === 'clinic' && members.length) {
      const hoursClinic = [9, 10, 10, 11, 11, 12, 13, 14, 16, 16, 17, 17, 18, 18, 19];
      for (let d = 299; d >= 0; d--) {
        const date = addDays(t, -d);
        const dow = date.getDay();
        /* Egypt: Friday is the light day, Thursday and Saturday are the busy ones.
           The clinic is busier now than a year ago, so the year chart shows a practice that grew. */
        const growth = 0.55 + 0.45 * (1 - d / 300);
        const base = dow === 5 ? 3 : (dow === 4 || dow === 6) ? 9 : 7;
        const load = Math.max(2, Math.round(base * growth));
        for (let k = 0; k < load; k++) {
          const mi = (d * 3 + k * 5) % members.length;
          const m = members[mi];
          const plan = plans[(d + k) % plans.length] || plans[0];
          const hour = hoursClinic[(d * 2 + k * 3) % hoursClinic.length];
          const minute = (k % 2) * 30;
          /* the desk has already taken money today, whatever hour the demo is opened: a cashier's
             screen with no rows reads as a broken product, not a quiet morning */
          const past = d > 0 || hour < now.getHours() || (d === 0 && k < 2);
          /* every visit is settled at the desk in the demo: the only money still owed is the
             part-paid plan, so متأخرات and متبقٍ داخل المدة are two slices of the same total */
          const paid = true;
          classes.push({ id: 'c' + (900 + classes.length), patientId: m.id, name: plan.name, price: plan.price,
            date: iso(date), hour, minute, duration: plan.days ? 20 : 20, done: past });
          attendance.push({ id: uid('a'), memberId: m.id, date: iso(date), time: hm(hour, minute) });
          if (past && paid) {
            payments.push({ id: 'p' + (6000 + payments.length), memberId: m.id, amount: plan.price, expected: plan.price,
              method: S.methods[(d + k) % 3], date: iso(date), kind: plan.name });
          }
        }
      }
    }
    /* three debtors, three scales: a treatment plan in the thousands, one in the low thousands,
       one in the hundreds - a real ledger is spread like this, and three five-figure totals that
       differ by a few hundred read as generated data, not as a clinic */
    if (VERT === 'clinic' && members.length) {
      const episodes = [[25000, 120, 'تقويم أسنان'], [3400, 340, 'علاج جذور'], [1300, 1150, 'تركيبات']];
      episodes.forEach(([total, rest, kind], n) => {
        const m = members[(n * 7 + 3) % members.length];
        payments.filter((p) => p.memberId === m.id).forEach((p) => { p.expected = p.amount; });
        payments.push({ id: 'pdx' + n, memberId: m.id, amount: total - rest, expected: total,
          method: S.methods[n % 3], date: iso(addDays(t, -(5 + n * 6))), kind });
      });
    }
    /* ---- gym: the till over the last four months. A neighbourhood gym renews a few members a day
       and sells a new subscription most days, so the current month reads like a business that
       works - and every row is a real payment the reports, the shift and the debts count ---- */
    if (VERT === 'gym' && members.length) {
      const methods = S.methods || ['cash'];
      const mix = [0, 0, 0, 1, 0, 0, 2];   /* mostly monthly, some quarterly, the odd six-month */
      /* a year behind the four busy months, thinner but present, so the twelve-month chart has twelve
         months - the same shape the shop's year has */
      for (let d = 365; d >= 0; d--) {
        const date = addDays(t, -d);
        const load = d > 120 ? (date.getDay() === 5 ? 0 : 1) : (date.getDay() === 5 ? 1 : 2);   /* Friday is the light day */
        for (let k = 0; k < load; k++) {
          const m = members[(d * 5 + k * 11) % members.length];
          const plan = plans[mix[(d + k) % mix.length]] || plans[0];
          payments.push({ id: 'p' + (7000 + payments.length), memberId: m.id, amount: plan.price, expected: plan.price,
            method: methods[(d + k) % methods.length], date: iso(date), kind: tr('kindRenew') + ' ' + plan.name });
        }
      }
    }
    // attendance: realistic hours, busier 17-21
    const hoursPool = [7, 8, 9, 10, 11, 16, 17, 17, 18, 18, 19, 19, 20, 21];
    for (let d = 0; d < (VERT === 'clinic' ? 0 : 60); d++) {
      const date = addDays(t, -d);
      const dow = date.getDay();
      const base = dow === 5 ? 6 : dow === 6 ? 9 : 13;
      for (let k = 0; k < base; k++) {
        const mi = (d * 7 + k * 5) % Math.max(1, members.length);
        /* a few members go quiet in the last few weeks, so the risk screen has something real to show */
        const drifting = mi % 5 === 2 && mi !== 3;
        if (drifting && d < 24) continue;
        const h = hoursPool[(d + k) % hoursPool.length];
        attendance.push({ id: uid('a'), memberId: 'm' + (1000 + mi), date: iso(date), time: hm(h, (k * 13) % 60) });
      }
    }
    (S.expenses || []).forEach((e, i) => expenses.push({ id: 'e' + (100 + i), date: iso(addDays(t, -e.daysAgo)), category: e.category, amount: e.amount, note: e.note || '', method: S.methods[0] }));
    (S.trainers || []).forEach((x, i) => trainers.push(Object.assign({ id: 't' + (10 + i), active: true }, x)));
    (S.classes || []).forEach((c, i) => classes.push(Object.assign({ id: 'c' + (20 + i), booked: [], waitlist: [] }, c)));
    // store: seed invoices across the last 60 days from the item list
    const items = (S.items || []).map((x, i) => Object.assign({ id: 'i' + (500 + i) }, x));
    const invoices = [];
    if (items.length) {
      /* a shop that has been open since morning: 10-18 tickets a day, spread over the hours,
         and today only up to the hour it is now, so the day reads like a working day */
      /* a shop that has traded all year, not one that opened in September: dense for the last two
         months, thinner but present behind them, so the twelve-month chart has twelve months */
      for (let d2 = 365; d2 >= 0; d2--) {
        const date = addDays(t, -d2);
        const n = d2 > 60 ? 3 + ((d2 * 3) % 4) : 10 + ((d2 * 3) % 9);
        for (let k = 0; k < n; k++) {
          const lines = [];
          const count = 1 + ((d2 + k) % 3);
          for (let j = 0; j < count; j++) {
            const it = items[(d2 * 5 + k * 3 + j) % items.length];
            const qty = 1 + ((d2 + j) % 3);
            const ex = lines.find((l) => l.id === it.id);
            if (ex) ex.qty += qty; else lines.push({ id: it.id, name: it.name, qty, price: it.price });
          }
          const sub = lines.reduce((a, l) => a + l.price * l.qty, 0);
          const hour = d2 === 0 ? 9 + (k % 10) : 9 + (k % 12);
          /* Today is a morning that has already happened. The shop opens at 07:30 and the first
             tickets are rung up before most buyers look: a shop that has traded for a year does not
             open the day somebody visits the demo, and an empty till under a year of history reads
             as a broken program rather than a quiet morning. Only tickets whose time has passed are
             seeded, so nothing is ever stamped in the future and the drawer never holds money the
             owner has not taken. */
          const TODAY_MIN = [465, 485, 502, 527, 545, 573, 602, 641, 675, 725];
          let ts = date.getTime() + hour * 3600000 + (k * 7 % 60) * 60000;
          if (d2 === 0) {
            const m = TODAY_MIN[k % TODAY_MIN.length];
            if (m > now.getHours() * 60 + now.getMinutes()) continue;
            ts = new Date(date.getFullYear(), date.getMonth(), date.getDate(), Math.floor(m / 60), m % 60, 0, 0).getTime();
          }
          invoices.push({ id: 'v' + (9000 + invoices.length), no: 'INV-' + (1000 + invoices.length), date: iso(date), ts: ts, items: lines, sub, discount: 0, total: sub, method: S.methods[(d2 + k) % 3] || 'cash', methodKey: (S.methodKeys && S.methodKeys[(d2 + k) % 3]) || undefined, customer: '', paid: sub, change: 0 });
        }
      }
    }
    (S.leads || []).forEach((l, i) => leads.push(Object.assign({
      id: 'l' + (70 + i), stage: 'new', source: 'walk-in', note: '', followUp: iso(addDays(t, 1 + (i % 5))), created: iso(addDays(t, -(i * 2 + 1)))
    }, l)));
    return {
      meta: { version: 2, seedRev: SEED_REV, kind: KIND, createdAt: iso(t) },
      settings: { name: APP.defaultName || 'Seera', phone: APP.phone || '', address: APP.address || '', theme: 'light', role: 'owner', accent: APP.accent || '', sample: true },
      plans, members, payments, attendance, expenses, trainers, classes,
      staff: APP.staff || [{ id: 's1', name: APP.user || '', role: 'owner', phone: '' }],
      users: [],
      items,
      invoices,
      leads,
      messages,
      audit: []
    };
  }

  function migrate(old) {
    // v1 -> v2: keep members/payments/attendance, add the new collections
    const base = seed();
    const out = Object.assign({}, base, {
      members: (old.members || []).map((m, i) => Object.assign({ code: (APP.codePrefix || 'GM') + '-' + (1040 + i), frozen: [], photo: '', active: true }, m)),
      payments: (old.payments || []).map((p) => Object.assign({ expected: p.amount }, p)),
      attendance: old.attendance || [], plans: old.plans || base.plans,
      settings: Object.assign(base.settings, old.settings || {})
    });
    return out;
  }

  let db = null;
  function emptyDb() {
    return { meta: { version: 2, seedRev: SEED_REV, kind: KIND, createdAt: iso(new Date()) },
      settings: { name: APP.defaultName || 'Seera', phone: '', address: '', theme: 'light', role: 'owner', accent: '' },
      plans: (APP.plans || [{ id: 'm', name: 'شهر واحد', months: 1, price: 0 }]).map((x) => Object.assign({}, x)),
      members: [], payments: [], attendance: [], expenses: [], trainers: [], classes: [],
      staff: [{ id: 's1', name: APP.user || '', role: 'owner', phone: '' }], users: [], items: [], invoices: [], leads: [], messages: [], audit: [] };
  }
  function safeSeed() {
    try { return seed(); }
    catch (e) { console.warn('seed failed, starting empty', e); return emptyDb(); }
  }
  /* the sample business is a picture, not a record: the first real thing an owner does wipes it, and
     the settings he typed (name, phone, tax, currency, licence) survive the wipe */
  function clearSample() {
    if (!db || !db.settings || !db.settings.sample) return false;
    /* the demo is a picture a buyer walks, not an install: a sale in it must not empty it. A real
       install still wipes the sample on the first real record - that part does not change. */
    if (db.settings.demo) return false;
    const keep = db.settings;
    const fresh = emptyDb();
    fresh.settings = Object.assign({}, fresh.settings, {
      name: keep.name, phone: keep.phone || '', address: keep.address || '', theme: keep.theme || 'light',
      accent: keep.accent || '', vat: keep.vat, cur: keep.cur, licence: keep.licence, bellSeen: keep.bellSeen,
      sample: false
    });
    fresh.items = (db.items || []).map((x) => Object.assign({}, x, { stock: x.stock }));
    fresh.users = (db.users || []).slice();
    db = fresh;
    save();
    /* the banner goes with the sample: leaving it on screen after the first real sale would tell the
       owner he is still looking at someone else's numbers */
    try { const b = document.getElementById('sampleBanner'); if (b) b.remove(); } catch (e) {}
    log('sample-cleared', 'started with real data');
    return true;
  }

  function load() {
    try { const raw = localStorage.getItem(KEY); if (raw) return JSON.parse(raw); } catch (e) {}
    try {
      const old = localStorage.getItem(OLDKEY);
      if (old) { const m = migrate(JSON.parse(old)); save(m); return m; }
    } catch (e) {}
    const s = safeSeed(); save(s); return s;
  }
  let refusedShown = 0;
  function save(s, opts) {
    /* read-only after the trial: nothing new can be written, but the owner can always keep their data.
       A refused write must never look like a saved one - it says so, once per attempt, and returns false
       so the caller can keep the form open instead of closing it on a lie. */
    if (!(opts && opts.force) && licenceReadOnly()) {
      const now = Date.now();
      if (now - refusedShown > 1200) {
        refusedShown = now;
        window.__refusedAt = now;
        try { toast(tr('ro_refused'), true); } catch (e) {}
      }
      return false;
    }
    const target = s || db;
    if (target) { target.meta = target.meta || {}; target.meta.version = 2; target.meta.kind = KIND; }
    try { localStorage.setItem(KEY, JSON.stringify(target)); } catch (e) { console.warn('save failed', e); }
    return true;
  }

  /* ---------- audit ---------- */
  function log(action, detail) {
    db.audit.unshift({ ts: new Date().toISOString(), who: db.settings.role || 'owner', action, detail: detail || '' });
    if (db.audit.length > 400) db.audit.length = 400;
  }

  /* ---------- roles ---------- */
  const ROLE = { owner: ['all'], manager: ['view', 'sell', 'edit', 'export'], cashier: ['view', 'sell', 'checkin'], viewer: ['view'] };
  const can = (a) => {
    const r = (db && db.settings.role) || 'owner';
    if (r === 'owner') return true;
    if (a === 'settings' || a === 'delete' || a === 'role') return false;
    if (a === 'expenses') return r === 'manager';
    if (a === 'reports') return r === 'manager' || r === 'owner';
    return true;
  };

  /* ---------- derived ---------- */
  const planOf = (m) => db.plans.find((p) => p.id === (m && m.planId)) || db.plans[0] || { name: '—', days: 30, price: 0 };
  const statusOf = (m) => {
    if (m.active === false) return 'stopped';
    if (m.freeze && m.freeze.until && dayDiff(today(), pd(m.freeze.until)) >= 0) return 'stopped';
    const d = dayDiff(today(), pd(m.end));
    if (d < 0) return 'expired';
    if (d <= 7) return 'expiring';
    return 'active';
  };
  const STATUS = { active: { cls: 'ok' }, expiring: { cls: 'warn' }, expired: { cls: 'bad' }, stopped: { cls: 'neutral' } };
  const statusText = (k) => tr('status_' + k, k);
  const paidOf = (mid) => db.payments.filter((p) => p.memberId === mid && !p.void).reduce((s, p) => s + p.amount, 0);
  const dueOf = (mid) => db.payments.filter((p) => p.memberId === mid && !p.void).reduce((s, p) => s + Math.max(0, (p.expected || 0) - p.amount), 0);
  const debtors = () => db.members.map((m) => ({ m, due: dueOf(m.id) })).filter((x) => x.due > 0).sort((a, b) => b.due - a.due);
  const debtTotal = () => db.payments.filter((p) => !p.void).reduce((s, p) => s + Math.max(0, (p.expected || 0) - p.amount), 0);
  /* split money owed into past-due (the membership already ended) and still-inside-the-period */
  const overdueTotal = () => db.members.reduce((sum, m) => {
    const due = dueOf(m.id);
    return sum + (due > 0 && dayDiff(pd(m.end), today()) > 0 ? due : 0);
  }, 0);
  const unpaidUpcoming = () => Math.max(0, debtTotal() - overdueTotal());
  /* the members the owner should actually chase: the paid period is over and money is still owed */
  const lateDebtors = () => debtors().filter(({ m }) => dayDiff(pd(m.end), today()) > 0);
  const sumIn = (arr, from, to) => arr.filter((x) => { const d = pd(x.date); return d >= from && d <= to; }).reduce((s, x) => s + (x.amount || 0), 0);
  const revenueBetween = (from, to) => sumIn(db.payments.filter((p) => !p.void), from, to);
  const expensesBetween = (from, to) => sumIn(db.expenses || [], from, to);
  const attendOn = (d) => db.attendance.filter((a) => a.date === iso(d)).length;
  const priceFor = (m) => {
    const base = planOf(m).price || 0;
    const d = m && m.discount;
    if (!d || !d.value) return base;
    return Math.max(0, d.type === 'pct' ? Math.round(base * (1 - d.value / 100)) : base - d.value);
  };
  const agingOf = (m) => {
    const due = dueOf(m.id);
    if (!due) return null;
    const overdue = dayDiff(new Date(m.end), today());
    return overdue > 60 ? '60+' : overdue > 30 ? '30-60' : overdue > 0 ? '1-30' : 'current';
  };
  const atRisk = () => db.members.filter((m) => {
    const last = db.attendance.filter((a) => a.memberId === m.id).sort((a, b) => (a.date < b.date ? 1 : -1))[0];
    const idle = last ? dayDiff(pd(last.date), today()) : 999;
    return ['active', 'expiring'].includes(statusOf(m)) && idle >= 14;
  });
  const activeCount = () => db.members.filter((m) => ['active', 'expiring'].includes(statusOf(m))).length;
  const expiringCount = () => db.members.filter((m) => statusOf(m) === 'expiring').length;
  const newBetween = (from, to) => db.members.filter((m) => { const d = pd(m.start); return d >= from && d <= to; }).length;
  const deltaPct = (now, prev) => (prev ? Math.round(((now - prev) / prev) * 100) : (now ? 100 : 0));

  /* ---------- pre-printed membership cards ----------
     Serials are created before any member exists, stored as unused, and bound to a
     member exactly once. A used serial can never be claimed again. */
  const CARD_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  function cardSerial() {
    let out = '';
    for (let i = 0; i < 6; i++) out += CARD_ALPHABET[Math.floor(Math.random() * CARD_ALPHABET.length)];
    return (APP.codePrefix || 'SR') + '-' + out;
  }
  function cards() { db.cards = db.cards || []; return db.cards; }
  function cardFind(serial) {
    const key = String(serial || '').trim().toUpperCase();
    return cards().find((c) => String(c.serial || '').toUpperCase() === key) || null;
  }
  function cardGenerate(n) {
    const count = Math.max(1, Math.min(500, Number(n) || 50));
    const made = [];
    for (let i = 0; i < count; i++) {
      let serial = cardSerial(), guard = 0;
      while (cardFind(serial) && guard++ < 20) serial = cardSerial();
      const c = { serial, status: 'unused', memberId: '', issuedAt: new Date().toISOString(), usedAt: '', note: '' };
      cards().push(c); made.push(c);
    }
    log('cards-generate', String(count)); save();
    return made;
  }
  function cardClaim(serial, memberId) {
    const c = cardFind(serial);
    if (!c) return { ok: false, why: 'unknown' };
    if (c.status !== 'unused') return { ok: false, why: c.status, card: c, holder: db.members.find((m) => m.id === c.memberId) || null };
    const m = db.members.find((x) => x.id === memberId);
    if (!m) return { ok: false, why: 'nomember' };
    c.status = 'used'; c.memberId = memberId; c.usedAt = new Date().toISOString();
    m.code = c.serial;
    log('card-claim', c.serial + ' -> ' + m.name); save();
    return { ok: true, card: c };
  }
  function cardVoid(serial, why) {
    const c = cardFind(serial);
    if (!c) return null;
    c.status = 'void'; c.note = why || '';
    log('card-void', c.serial); save();
    return c;
  }
  function cardReplace(serial) {
    const c = cardFind(serial);
    if (!c) return null;
    const fresh = cardGenerate(1)[0];
    fresh.status = c.status === 'used' ? 'used' : 'unused';
    fresh.memberId = c.memberId; fresh.usedAt = c.usedAt;
    const m = db.members.find((x) => x.id === c.memberId);
    if (m) m.code = fresh.serial;
    c.status = 'replaced'; c.note = '→ ' + fresh.serial;
    log('card-replace', c.serial + ' → ' + fresh.serial); save();
    return fresh;
  }
  function cardStats() {
    const list = cards();
    return {
      total: list.length,
      unused: list.filter((c) => c.status === 'unused').length,
      used: list.filter((c) => c.status === 'used').length,
      void: list.filter((c) => c.status === 'void' || c.status === 'replaced').length
    };
  }

  /* ---------- entry control, inside-now, cash shift ---------- */
  function blockReason(m) {
    if (!m) return null;
    const t = today(), d0 = iso(t);
    const fr = (m.frozen || []).find((f) => f && f.from && f.to && d0 >= f.from && d0 <= f.to);
    if (fr) return { code: 'frozen', fix: 'unfreeze', until: fr.to };
    if (m.active === false) return { code: 'inactive', fix: 'renew' };
    if (m.end && pd(m.end) < t) return { code: 'expired', fix: 'renew', since: m.end };
    return null;
  }
  function insideNow() {
    const d0 = iso(today());
    return db.attendance.filter((a) => a.date === d0 && !a.out).length;
  }
  function todayRow(memberId) {
    const d0 = iso(today());
    const rows = db.attendance.filter((a) => a.memberId === memberId && String(a.date) === d0);
    return rows.length ? rows[rows.length - 1] : null;
  }
  function checkOut(memberId) {
    const row = todayRow(memberId);
    if (!row) return false;
    const n = new Date();
    row.out = String(n.getHours()).padStart(2, '0') + ':' + String(n.getMinutes()).padStart(2, '0');
    log('checkout', memberId); save();
    return true;
  }
  /* ---------- cash shift: one per person per day ---------- */
  function shiftMine(userId) {
    const d0 = iso(today());
    return (db.shifts || []).find((x) => x.date === d0 && x.userId === userId && !x.closedAt) || null;
  }
  function shiftCreate(open, user) {
    const d0 = iso(today());
    db.shifts = db.shifts || [];
    const mine = db.shifts.filter((x) => x.date === d0 && x.userId === (user && user.id));
    const openOne = mine.find((x) => !x.closedAt);
    if (openOne) return { ok: false, why: 'already-open', shift: openOne };
    /* a closed shift no longer blocks a new one: a period starts when it starts */

    const sh = { id: uid('s'), date: d0, userId: (user && user.id) || '', userName: (user && user.name) || '',
      open: Number(open) || 0, paidIn: 0, paidOut: 0, counted: null, note: '',
      openedAt: new Date().toISOString(), closedAt: '', closedBy: '' };
    db.shifts.push(sh);
    log('shift-open', sh.userName + ' ' + sh.open); save();
    return { ok: true, shift: sh };
  }
  function shiftTotals(sh) {
    if (!sh) return { by: {}, cash: 0, all: 0, open: 0, paidIn: 0, paidOut: 0, expected: 0, counted: null, diff: null };
    if (sh.closedAt && sh.snap) {
      const q = sh.snap;
      return { by: q.by || {}, cash: q.cash || 0, all: q.all || 0, open: q.open || 0, paidIn: q.paidIn || 0,
        paidOut: q.paidOut || 0, expected: q.expected || 0, counted: q.counted === null ? null : q.counted,
        diff: q.diff === null || q.diff === undefined ? null : q.diff, pays: q.pays || 0, closed: true };
    }
    /* a shift is a period: what counts is the money taken from the moment it was opened,
       across every till in the app - payments for a clinic or a gym, invoices for a shop */
    const openedTs = sh.openedAt ? Date.parse(sh.openedAt) : null;
    const stamp = (row) => (row.ts ? Number(row.ts) : Date.parse(String(row.date) + 'T12:00:00'));
    const afterOpen = (row) => {
      if (row.date !== sh.date) return false;
      if (openedTs && !isNaN(openedTs)) return stamp(row) >= openedTs;
      return true;
    };
    const pays = db.payments.filter((p) => !p.void && afterOpen(p) && (p.by ? p.by === sh.userId : true))
      .concat((db.invoices || []).filter((i) => afterOpen(i)).map((i) => ({ amount: i.total, method: i.method, methodKey: i.method })));
    /* one bucket per method, whatever the row stored: a sale saved with the key "cash" and a seeded
       row saved as "كاش" are the same money. Bucketing by the raw text put them in two rows, and the
       cash line took the first match - which in the gym was فودافون كاش. The till was wrong. */
    const by = {};
    pays.forEach((p) => { const k = methodKeyOf(p); by[k] = (by[k] || 0) + (Number(p.amount) || 0); });
    const cash = by.cash || 0;
    const all = pays.reduce((a, p) => a + (Number(p.amount) || 0), 0);
    const open = Number(sh.open) || 0, paidIn = Number(sh.paidIn) || 0, paidOut = Number(sh.paidOut) || 0;
    const expected = open + cash + paidIn - paidOut;
    const counted = (sh.counted === null || sh.counted === undefined || sh.counted === '') ? null : Number(sh.counted);
    return { by, cash, all, open, paidIn, paidOut, expected, counted, diff: counted === null ? null : counted - expected, pays: pays.length };
  }
  function shiftClose(sh, counted, note, user) {
    if (!sh || sh.closedAt) return null;
    const t = shiftTotals(sh);
    sh.counted = Number(counted) || 0;
    sh.note = String(note || '');
    sh.closedAt = new Date().toISOString();
    sh.closedBy = (user && user.name) || '';
    sh.snap = { by: Object.assign({}, t.by), cash: t.cash, all: t.all, open: t.open, paidIn: t.paidIn,
      paidOut: t.paidOut, expected: t.expected, counted: sh.counted, diff: sh.counted - t.expected, pays: t.pays };
    log('shift-close', sh.userName + ' counted ' + sh.counted); save();
    return sh;
  }
  function shiftToday() {
    const d0 = iso(today());
    const sh = (db.shifts || []).find((x) => x.date === d0);
    const cash = db.payments.filter((p) => p.date === d0 && !p.void && methodKeyOf(p) === 'cash').reduce((a, p) => a + (Number(p.amount) || 0), 0);
    const all = db.payments.filter((p) => p.date === d0 && !p.void).reduce((a, p) => a + (Number(p.amount) || 0), 0);
    const open = sh ? Number(sh.open) || 0 : 0;
    return { date: d0, shift: sh || null, open, cash, all, expected: open + cash };
  }
  function shiftSave(patch) {
    const d0 = iso(today());
    db.shifts = db.shifts || [];
    let sh = db.shifts.find((x) => x.date === d0);
    if (!sh) { sh = { id: uid('s'), date: d0, open: 0, counted: null, closedAt: '' }; db.shifts.push(sh); }
    Object.assign(sh, patch || {});
    save();
    return sh;
  }

  /* ---------- on-device churn model ----------
     A small weighted score over data the shop already has. No network, no keys.
     Weights start from a hand-set prior and move slowly toward what the shop's own
     lapsed members actually looked like, so the model is explainable at every step. */
  const RISK_PRIOR = { visit: 0.32, trend: 0.22, end: 0.18, pay: 0.16, plan: 0.12 };
  const RISK_FACTOR_KEYS = ['visit', 'trend', 'end', 'pay', 'plan'];
  function riskModel() {
    const c = (db.settings && db.settings.churn) || {};
    const w = Object.assign({}, RISK_PRIOR, c.w || {});
    const sum = RISK_FACTOR_KEYS.reduce((a, k) => a + (Number(w[k]) || 0), 0) || 1;
    RISK_FACTOR_KEYS.forEach((k) => { w[k] = (Number(w[k]) || 0) / sum; });
    return { w, samples: c.samples || 0, lapses: c.lapses || 0, lastRun: c.lastRun || '' };
  }
  function memberSignals(m, t) {
    const att = db.attendance.filter((a) => a.memberId === m.id);
    const last = att.slice().sort((a, b) => (a.date < b.date ? 1 : -1))[0];
    const daysIdle = last ? dayDiff(pd(last.date), t) : dayDiff(pd(m.start), t);
    const in28 = att.filter((a) => dayDiff(pd(a.date), t) <= 28).length;
    const prev28 = att.filter((a) => { const k = dayDiff(pd(a.date), t); return k > 28 && k <= 56; }).length;
    const endIn = dayDiff(t, pd(m.end));                 /* negative once the plan has ended */
    const due = dueOf(m.id);
    const freezes = (m.frozen || []).length + (m.planChanges || []).length;
    return { att: att.length, last, daysIdle, in28, prev28, endIn, due, freezes };
  }
  function riskOf(m, t) {
    const s = memberSignals(m, t || today());
    const thin = s.att < 3 && dayDiff(pd(m.start), t || today()) < 21;
    const f = {
      visit: clamp(s.daysIdle / 30, 0, 1),
      trend: s.prev28 >= 2 ? clamp((s.prev28 - s.in28) / Math.max(s.prev28, 3), 0, 1) : (s.in28 === 0 && s.att >= 2 ? 0.6 : 0),
      end: s.endIn <= 0 ? 1 : s.endIn <= 7 ? 0.8 : s.endIn <= 14 ? 0.5 : s.endIn <= 30 ? 0.25 : 0.05,
      pay: s.due > 0 ? clamp(0.5 + s.due / Math.max(1, priceFor(m)), 0, 1) : 0,
      plan: s.freezes > 0 ? clamp(0.35 + 0.25 * s.freezes, 0, 1) : 0
    };
    const { w } = riskModel();
    const score = Math.round(100 * RISK_FACTOR_KEYS.reduce((a, k) => a + w[k] * f[k], 0));
    const ranked = RISK_FACTOR_KEYS.map((k) => ({ k, v: w[k] * f[k] })).sort((a, b) => b.v - a.v);
    return { score: thin ? null : score, thin, factors: f, signals: s, top: ranked.filter((r) => r.v > 0).slice(0, 2).map((r) => r.k), weights: w };
  }
  function riskList() {
    const t = today();
    return db.members.map((m) => Object.assign({ m }, riskOf(m, t)))
      .filter((r) => !r.thin && ['active', 'expiring'].includes(statusOf(r.m)))
      .sort((a, b) => b.score - a.score);
  }
  /* Learning step: a member whose plan ended more than 30 days ago and who has not
     been seen for 30 days is a recorded lapse. Nudge the weights toward the signals
     that were high for those members. Runs at most once a day, bounded to +-0.05. */
  function learnChurn() {
    const t = today();
    const st = db.settings = db.settings || {};
    const c = st.churn = Object.assign({ w: {}, samples: 0, lapses: 0, lastRun: '' }, st.churn || {});
    if (c.lastRun === iso(t)) return c;
    const lapsed = [];
    db.members.forEach((m) => {
      const s = memberSignals(m, t);
      const endedLongAgo = s.endIn <= -30;
      if (!endedLongAgo) return;
      const quiet = s.daysIdle >= 30;
      if (!quiet) return;
      const f = {
        visit: clamp(s.daysIdle / 30, 0, 1),
        trend: s.prev28 >= 2 ? clamp((s.prev28 - s.in28) / Math.max(s.prev28, 3), 0, 1) : 0,
        end: 1,
        pay: s.due > 0 ? 1 : 0,
        plan: s.freezes > 0 ? 1 : 0
      };
      lapsed.push(f);
    });
    if (lapsed.length) {
      const w = Object.assign({}, RISK_PRIOR, c.w || {});
      RISK_FACTOR_KEYS.forEach((k) => {
        const mean = lapsed.reduce((a, f) => a + f[k], 0) / lapsed.length;
        w[k] = clamp(w[k] + (mean - 0.5) * 0.02, 0.05, 0.5);
      });
      const sum = RISK_FACTOR_KEYS.reduce((a, k) => a + w[k], 0);
      RISK_FACTOR_KEYS.forEach((k) => { w[k] = Math.round((w[k] / sum) * 1000) / 1000; });
      c.w = w; c.lapses = lapsed.length; c.samples = (c.samples || 0) + lapsed.length;
    }
    c.lastRun = iso(t);
    save();
    return c;
  }
  function riskCount(min) {
    const lim = min == null ? 60 : min;
    return riskList().filter((r) => r.score >= lim).length;
  }

  /* ---------- download / files ---------- */
  function download(name, text, mime) {
    const blob = new Blob([text], { type: mime || 'application/json;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  function csv(rows) {
    return '\ufeff' + rows.map((r) => r.map((c) => { const s = String(c == null ? '' : c); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(',')).join('\r\n');
  }

  /* ---------- accounts, sessions, roles ----------
     The app is local-first, so this is a real sign-in and a real role scope inside the app,
     not server-side security: whoever owns the machine and the browser profile owns the data.
     Passwords are stored as PBKDF2-SHA256 hashes with a per-user salt, never in clear. */
  /* one session per trade: a buyer who opens two demos in the same tab must not be logged out of
     the first one by the second, and sessionStorage is shared by every page on the origin */
  const SESSION_KEY = 'seera:session:' + KIND;
  /* a buyer's first move in the demo is a sale, and a sale with no shift beside it lands in a drawer
     he cannot see. The demo arrives with the drawer already open and a float in it. */
  /* a profile emptied before this build existed carries the wreckage forever, because the seed only
     runs when nothing is stored. Entering the demo puts the sample business back, so nobody - buyer,
     us, or a colleague who walked the demo on the same machine - lands on an empty shop. */
  function demoReseed() {
    try {
      const d = db;
      const has = d && ((d.members || []).length || (d.items || []).length || (d.invoices || []).length);
      if (d && d.settings && d.settings.sample && has) return false;
      const fresh = safeSeed();
      fresh.settings = Object.assign({}, fresh.settings, {
        name: (d && d.settings && d.settings.name) || fresh.settings.name,
        theme: (d && d.settings && d.settings.theme) || fresh.settings.theme,
        cur: (d && d.settings && d.settings.cur) || fresh.settings.cur
      });
      fresh.users = (d && d.users) || fresh.users;
      db = fresh;
      db.settings.demo = true;
      save();
      return true;
    } catch (e) { return false; }
  }

  function demoFloat(u) {
    try {
      if (!db.settings || !db.settings.demo) return;
      const day = iso(new Date());
      const open = (db.shifts || []).find((x) => x.date === day && !x.closedAt);
      if (open) return;
      const r = shiftCreate(500, u || { id: 'demo', name: 'demo' });
      /* the demo's own sales start at 07:45. The drawer opens at 07:30 so every one of them sits
         inside the shift, and the dashboard and the shift agree about the buyer's own day. */
      try {
        const sh = (r && r.shift) || (db.shifts || []).filter((x) => x.date === day).slice(-1)[0];
        if (sh && !sh.closedAt) { const t0 = new Date(); t0.setHours(7, 30, 0, 0); sh.openedAt = t0.toISOString(); sh.ts = t0.getTime(); save(); }
      } catch (e) {}
    } catch (e) {}
  }

  const AUTH = {
    users: () => (db && db.users) || [],
    hasAdmin: () => AUTH.users().some((u) => u.role === 'admin'),
    session: () => { try { return JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null'); } catch (e) { return null; } },
    current: () => {
      const s = AUTH.session();
      if (!s) return null;
      const u = AUTH.users().find((x) => x.id === s.id);
      return u ? { id: u.id, name: u.name, role: u.role, greet: u.greet || '' } : null;
    },
    async digest(pw, salt) {
      const enc = new TextEncoder();
      const data = enc.encode(salt + '|' + pw);
      if (window.crypto && crypto.subtle && crypto.subtle.digest) {
        const buf = await crypto.subtle.digest('SHA-256', data);
        return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
      }
      /* last resort so the app never breaks where WebCrypto is missing */
      let h = 5381; for (let i = 0; i < data.length; i++) h = ((h << 5) + h + data[i]) | 0;
      return 'w' + (h >>> 0).toString(16);
    },
    async addUser(name, pw, role, greet) {
      const salt = Math.random().toString(36).slice(2, 12);
      const hash = await AUTH.digest(pw, salt);
      const u = { id: 'u' + Date.now().toString(36), name: String(name || '').trim(), role: role === 'admin' ? 'admin' : 'staff', greet: String(greet || '').trim(), salt, hash, created: iso(today()) };
      db.users = AUTH.users(); db.users.push(u); save();
      return u;
    },
    async login(name, pw) {
      const u = AUTH.users().find((x) => x.name.toLowerCase() === String(name || '').trim().toLowerCase());
      if (!u) return { ok: false, why: 'nouser' };
      const hash = await AUTH.digest(pw, u.salt);
      if (hash !== u.hash) return { ok: false, why: 'badpw' };
      sessionStorage.setItem(SESSION_KEY, JSON.stringify({ id: u.id, at: Date.now() }));
      if (db.settings && db.settings.demo) { db.settings.demo = false; save(); }
      return { ok: true, user: { id: u.id, name: u.name, role: u.role } };
    },
    /* one-click demo session: a throwaway admin that sees the sample data, never the owner's */
    async demo() {
      /* the demo session's name is read in the greeting and on the avatar: in an English build an
         Arabic word there is the first thing a stranger sees, so it is a name in his own language */
      const NAME = IS_AR
        ? (VERT === 'clinic' ? 'د. هالة منصور' : VERT === 'store' ? 'أحمد صابر' : 'أحمد المصري')
        : (VERT === 'clinic' ? 'Sara' : VERT === 'store' ? 'Ahmed' : 'Karim');
      /* what the greeting says: a title plus a first name, never a placeholder word. The account
         keeps its full name for the staff list, so the two do not have to be the same string. */
      const GREET = IS_AR
        ? (VERT === 'clinic' ? 'د. هالة' : VERT === 'store' ? 'أحمد' : 'كابتن')
        : NAME.split(' ')[0];
      let u = AUTH.users().find((x) => x.name === NAME);
      if (!u) u = await AUTH.addUser(NAME, 'demo-' + Math.random().toString(36).slice(2, 12), 'admin', GREET);
      else if (u.greet !== GREET) { u.greet = GREET; save(); }
      sessionStorage.setItem(SESSION_KEY, JSON.stringify({ id: u.id, at: Date.now() }));
      db.settings.demo = true; save();
      demoReseed();
      demoFloat(u);
      return u;
    },
    /* the other half of the demo: the cashier's own session. Same lock, real staff role, so what
       the buyer sees on that screen is the product and not a picture of it */
    async demoStaff() {
      const NAME = IS_AR
        ? (VERT === 'clinic' ? 'كاشير الاستقبال' : VERT === 'store' ? 'كاشير المحل' : 'كاشير الجيم')
        : (VERT === 'clinic' ? 'Nour' : VERT === 'store' ? 'Mona' : 'Hassan');
      let u = AUTH.users().find((x) => x.name === NAME);
      if (!u) u = await AUTH.addUser(NAME, 'demo-' + Math.random().toString(36).slice(2, 12), 'staff');
      sessionStorage.setItem(SESSION_KEY, JSON.stringify({ id: u.id, at: Date.now() }));
      db.settings.demo = true; save();
      demoReseed();
      demoFloat(u);
      return u;
    },
    isDemo() { try { return !!(db.settings && db.settings.demo); } catch (e) { return false; } },
    logout() { sessionStorage.removeItem(SESSION_KEY); },
    /* what a session is allowed to open at all */
    ALLOW: {
      admin: null,
      staff: ['dashboard', 'members', 'attendance', 'scan', 'classes', 'payments', 'shift', 'sell', 'items', 'invoices', 'appointments']
    },
    canOpen(route) {
      const c = AUTH.current();
      const list = AUTH.ALLOW[(c && c.role) || 'admin'];
      return !list || list.indexOf(route) >= 0;
    },
    /* THE MONEY LINE, for every screen in all three trades:
       a staff session sees the money it needs to do the job in front of it - what this person owes,
       what this payment was and how much it was, the price of the thing she is selling, and her own
       till when she closes the shift.
       a staff session never sees the business's performance - monthly revenue, net, expenses, total
       debts, any chart, any comparison to last month, any total of what the business earned.
       In code: gate the totals, the charts and the series, not the rows. */
    seesMoney() { const c = AUTH.current(); return !c || c.role === 'admin'; }
  };

  /* ---------- toast ---------- */
  function toast(msg, bad) {
    /* a refusal has just been shown: a "saved" toast in the same breath would contradict it */
    if (!bad && Date.now() - (window.__refusedAt || 0) < 600) return;
    let host = $('.toasts');
    if (!host) { host = document.createElement('div'); host.className = 'toasts'; document.body.appendChild(host); }
    const el = document.createElement('div');
    el.className = 'toast' + (bad ? ' bad' : '');
    el.innerHTML = '<span class="dot"></span><span>' + esc(msg) + '</span>';
    host.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transform = 'translateY(6px)'; el.style.transition = 'all .2s'; }, 2600);
    setTimeout(() => el.remove(), 2900);
  }

  /* ---------- chart helpers ---------- */
  const RTL = () => (document.documentElement.getAttribute('dir') || 'rtl') === 'rtl';
  function niceMax(v) {
    if (v <= 5) return 5;
    const p = Math.pow(10, Math.floor(Math.log10(v)));
    const n = v / p;
    const step = n <= 1.2 ? 1.2 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
    return Math.ceil(step * p);
  }
  const shortNum = (v) => (Math.abs(v) >= 1000 ? (Math.round(v / 100) / 10) + 'k' : Math.round(v));

  /* bars: grouped or single, with y axis + unit labels + hover titles */
  function bars(el, series, opts) {
    opts = opts || {};
    if (!el) return;
    const W = Math.max(320, el.clientWidth || 640), H = opts.height || 260;
    /* a two-series chart carries one label above each group, so the plot needs headroom at the top
       or the tallest month's label floats up into the axis area */
    const pad = { t: series.length > 1 ? 32 : 22, r: 14, b: 34, l: opts.padLeft || 58 };
    const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
    const groups = series[0].data.length;
    const max = niceMax(Math.max(1, ...series.map((s) => Math.max(...s.data.map((d) => d.v)))));
    const gw = iw / groups;
    const bw = Math.max(4, (gw * 0.62) / series.length);
    const fmt = opts.fmt || ((v) => num(v));
    let svg = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" width="100%" height="100%" preserveAspectRatio="none" role="img">';
    for (let g = 0; g <= 4; g++) {
      const y = pad.t + (ih / 4) * g, val = max - (max / 4) * g;
      svg += '<line class="grid" x1="' + pad.l + '" x2="' + (W - pad.r) + '" y1="' + y + '" y2="' + y + '"/>';
      svg += '<text class="ax" x="' + (pad.l - 10) + '" y="' + (y + 4) + '" text-anchor="end">' + shortNum(val) + '</text>';
    }
    series.forEach((s, si) => {
      s.data.forEach((d, i) => {
        const bh = Math.max(d.v > 0 ? 3 : 0, (d.v / max) * ih);
        const x = pad.l + gw * i + gw * 0.19 + si * bw;
        const y = pad.t + ih - bh;
        /* the sheet sets .chart .bar{fill:var(--accent)}, and a stylesheet rule beats a
           presentation attribute - so a series colour has to arrive as an inline style or every
           two-series chart paints one colour */
        const col = s.color || '';
        svg += '<rect class="bar" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="4" fill="' + (col || 'var(--accent)') + '"' + (col ? ' style="fill:' + col + '"' : '') + '><title>' + esc(d.k + ' — ' + fmt(d.v)) + '</title></rect>';
        /* one label per group when there are two series: a label centred on each bar is wider than
           the bar itself, so «15.5k» ended up half-buried in the neighbouring bar. The group's label
           goes above whichever bar is taller, which is the one a reader is looking at. */
        if (series.length === 1 && groups <= 8) svg += '<text class="ax val" x="' + (x + bw / 2).toFixed(1) + '" y="' + (y - 6).toFixed(1) + '" text-anchor="middle">' + shortNum(d.v) + '</text>';
      });
    });
    if (series.length > 1 && groups <= 8) {
      series[0].data.forEach((d, i) => {
        const vals = series.map((s2) => (s2.data[i] ? s2.data[i].v : 0));
        const top = Math.min(...vals.map((v) => pad.t + ih - Math.max(v > 0 ? 3 : 0, (v / max) * ih)));
        const cx = pad.l + gw * i + gw / 2;
        svg += '<text class="ax val" x="' + cx.toFixed(1) + '" y="' + (top - 6).toFixed(1) + '" text-anchor="middle">' + shortNum(Math.max(...vals)) + '</text>';
      });
    }
    series[0].data.forEach((d, i) => {
      const cx = pad.l + gw * i + gw / 2;
      /* on a phone the month names are wider than their slot, so show only as many as fit */
      /* 5.2px a character is what an 11px Arabic month name actually measures; the old 6.4 + 8
         dropped every other label on a phone, so six months showed three names */
      const maxLen = Math.max(...series[0].data.map((x) => String(x.k).length));
      const every = Math.max(1, Math.ceil((maxLen * 5.2) / gw));
      if (i % every) return;
      svg += '<text class="ax' + (opts.boldX ? ' strong' : '') + '" x="' + cx.toFixed(1) + '" y="' + (H - 12) + '" text-anchor="middle">' + esc(d.k) + '</text>';
    });
    svg += '</svg>';
    el.innerHTML = svg;
  }

  function line(el, data, opts) {
    opts = opts || {};
    if (!el) return;
    const W = Math.max(320, el.clientWidth || 640), H = opts.height || 260;
    const pad = { t: 22, r: 14, b: 34, l: 52 };
    const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
    const max = niceMax(Math.max(1, ...data.map((d) => d.v)));
    const step = data.length > 1 ? iw / (data.length - 1) : iw;
    const pts = data.map((d, i) => [pad.l + step * i, pad.t + ih - (d.v / max) * ih]);
    const path = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    let svg = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" width="100%" height="100%" preserveAspectRatio="none" role="img">';
    for (let g = 0; g <= 4; g++) {
      const y = pad.t + (ih / 4) * g, val = max - (max / 4) * g;
      svg += '<line class="grid" x1="' + pad.l + '" x2="' + (W - pad.r) + '" y1="' + y + '" y2="' + y + '"/>';
      svg += '<text class="ax" x="' + (pad.l - 10) + '" y="' + (y + 4) + '" text-anchor="end">' + shortNum(val) + '</text>';
    }
    svg += '<path class="area" d="' + path + ' L' + pts[pts.length - 1][0].toFixed(1) + ' ' + (pad.t + ih) + ' L' + pts[0][0].toFixed(1) + ' ' + (pad.t + ih) + ' Z"/>';
    svg += '<path class="line" d="' + path + '"/>';
    pts.forEach((p, i) => {
      svg += '<circle class="dot" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3.6"><title>' + esc(data[i].k + ' — ' + (opts.fmt ? opts.fmt(data[i].v) : data[i].v)) + '</title></circle>';
    });
    const maxLen2 = Math.max(...data.map((x) => String(x.k).length));
    const every2 = Math.max(1, Math.ceil((maxLen2 * 6.4 + 8) / step));
    data.forEach((d, i) => {
      if (i % every2) return;
      svg += '<text class="ax" x="' + (pad.l + step * i).toFixed(1) + '" y="' + (H - 12) + '" text-anchor="middle">' + esc(d.k) + '</text>';
    });
    svg += '</svg>';
    el.innerHTML = svg;
  }

  /* heatmap: days x hours, 6-step ramp, axis labels, hover tooltip */
  function heatmap(el, opts) {
    if (!el) return;
    const rows = opts.rows || [], hours = opts.hours || Array.from({ length: 24 }, (_, i) => i);
    const unit = opts.unit || '';
    const rtl = RTL();
    const labelW = 74, topH = 26, gap = 3, cellH = opts.cellH || 30;
    const W = Math.max(560, el.clientWidth || 900);
    const cw = Math.max(8, (W - labelW - 12 - gap * (hours.length - 1)) / hours.length);
    const H = topH + rows.length * (cellH + gap);
    const all = rows.flatMap((r) => r.values);
    const nonZero = all.filter((v) => v > 0).sort((a, b) => a - b);
    const q = (p) => nonZero.length ? nonZero[Math.min(nonZero.length - 1, Math.floor(p * nonZero.length))] : 1;
    const cuts = [q(0.2), q(0.4), q(0.6), q(0.8), q(0.95)];
    const stepOf = (v) => (v <= 0 ? 0 : v <= cuts[0] ? 1 : v <= cuts[1] ? 2 : v <= cuts[2] ? 3 : v <= cuts[3] ? 4 : 5);
    const gridW = hours.length * cw + (hours.length - 1) * gap;
    const xOf = (i) => (rtl ? W - labelW - gap - (i + 1) * cw - i * gap : labelW + i * (cw + gap));
    let svg = '<svg class="chart heat" viewBox="0 0 ' + W + ' ' + H + '" style="height:' + H + 'px" role="img">';
    hours.forEach((h, i) => {
      if (h % 3 !== 0 && h !== hours[hours.length - 1]) return;
      const x = xOf(i) + cw / 2;
      svg += '<text class="ax" x="' + x.toFixed(1) + '" y="14" text-anchor="middle">' + String(h).padStart(2, '0') + ':00</text>';
    });
    rows.forEach((r, ri) => {
      const y = topH + ri * (cellH + gap);
      const lx = rtl ? W - 8 : 8;
      /* RTL text starts on the right: anchor "start" keeps the whole label inside the box */
      svg += '<text class="ax strong" x="' + lx + '" y="' + (y + cellH / 2 + 4) + '" text-anchor="' + (rtl ? 'start' : 'end') + '">' + esc(r.label) + '</text>';
      r.values.forEach((v, ci) => {
        const x = xOf(ci);
        svg += '<rect class="hc h' + stepOf(v) + '" x="' + x.toFixed(1) + '" y="' + y + '" width="' + cw.toFixed(1) + '" height="' + cellH + '" rx="4" data-t="' + esc(r.label + ' · ' + String(hours[ci]).padStart(2, '0') + ':00 — ' + v + ' ' + unit) + '"/>';
      });
    });
    svg += '</svg><div class="hx-tip" hidden></div>';
    el.innerHTML = svg;
    const tip = el.querySelector('.hx-tip');
    el.querySelectorAll('rect.hc').forEach((r) => {
      r.addEventListener('mouseenter', () => { tip.textContent = r.dataset.t; tip.hidden = false; });
      r.addEventListener('mousemove', (e) => {
        const b = el.getBoundingClientRect();
        tip.style.insetInlineStart = 'auto'; tip.style.left = (e.clientX - b.left + 12) + 'px';
        tip.style.top = (e.clientY - b.top - 34) + 'px';
      });
      r.addEventListener('mouseleave', () => { tip.hidden = true; });
    });
  }

  function donut(el, data, opts) {
    opts = opts || {};
    if (!el) return;
    const W = Math.max(180, el.clientWidth || 260), size = Math.min(W, opts.height || 220), r = size / 2 - 10, cx = W / 2, cy = size / 2;
    const total = data.reduce((s, d) => s + d.v, 0) || 1;
    const pal = ['var(--accent)', 'var(--warn)', 'var(--bad)', 'var(--ok)', 'var(--muted)'];
    let a0 = -Math.PI / 2, svg = '<svg class="chart" viewBox="0 0 ' + W + ' ' + size + '" style="height:' + size + 'px" role="img">';
    data.forEach((d, i) => {
      if (!d.v) { return; }
      const a1 = a0 + (d.v / total) * Math.PI * 2;
      const large = a1 - a0 > Math.PI ? 1 : 0;
      const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0), x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
      svg += '<path d="M' + cx + ' ' + cy + ' L' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' A' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' Z" fill="' + (opts.colors || pal)[i % 5] + '" opacity=".92"><title>' + esc(d.k + ' — ' + d.v) + '</title></path>';
      a0 = a1;
    });
    svg += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.63) + '" fill="var(--surface)"/>';
    svg += '<text x="' + cx + '" y="' + (cy + 2) + '" text-anchor="middle" class="dnum">' + num(total) + '</text>';
    svg += '<text x="' + cx + '" y="' + (cy + 20) + '" text-anchor="middle" class="ax">' + esc(opts.center || '') + '</text>';
    svg += '</svg>';
    el.innerHTML = svg;
  }

  db = load();
  /* a sample book seeded by an older build reseeds; a real one never does */
  if (db && db.settings && db.settings.sample && (!db.meta || db.meta.seedRev !== SEED_REV)) {
    try { db = seed(); save(); } catch (e) { console.warn('reseed failed', e); }
  }

  window.SeeraEngine = {
    emptyDb, safeSeed,
    $, $$, uid, today, addDays, addMonths, planEnd, planDays, planLabel, dayDiff, iso, monthStart, monthEnd, num, money, pct, dt, dtFull, wd, wdLong, mon, hm, WEEK,
    esc, initials, clamp, I, toast, tr, plural, IS_AR, T, LANG, VERT, pd, norm,
    bars, line, heatmap, donut, download, csv, niceMax,
    get db() { return db; }, set db(v) { db = v; }, save: (s, opts) => save(s, opts), seed, migrate, log, can, ROLE,
    planOf, statusOf, STATUS, statusText, paidOf, dueOf, debtors, debtTotal, overdueTotal, unpaidUpcoming, lateDebtors, priceFor, agingOf, atRisk,
    riskOf, riskList, riskCount, riskModel, learnChurn, RISK_FACTOR_KEYS,
    blockReason, insideNow, todayRow, checkOut, shiftToday, shiftSave, shiftMine, shiftCreate, shiftTotals, shiftClose,
    cards, cardFind, cardGenerate, cardClaim, cardVoid, cardReplace, cardStats,
    get DB() { return db; },
    revenueBetween, expensesBetween, attendOn, activeCount, expiringCount, newBetween, deltaPct,
    CUR, COUNTRY, MARKET, APP, KIND, AUTH, curCfg, hijri, vatCfg, vatLabel, vatAmount, methodName, methodKeyOf, METHOD_KEYS, parseMoney, moneyDecimals, LIC, licenceReadOnly, loadLicence, firstRun, clearSample
  };
})();
