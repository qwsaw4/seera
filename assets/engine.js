/* Seera app engine — shared by gym / clinic / store */
(function () {
  const APP = window.APP || {};
  const KIND = APP.kind || 'gym';
  const KEY = 'seera:' + KIND + ':v1';
  const L = APP.labels || {};
  const CUR = APP.currency || 'ج.م';
  const LOC = APP.locale || 'ar-EG-u-nu-latn';
  const METHODS = APP.methods || ['كاش', 'فودافون كاش', 'انستاباي'];
  const KINDPLAN = APP.kindPlan || 'اشتراك ';
  const KINDNEW = APP.kindNew || 'اشتراك ';
  const KINDRE = APP.kindRenew || 'تجديد ';

  /* ---------- utils ---------- */
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const uid = () => Math.random().toString(36).slice(2, 9);
  const today = () => new Date(new Date().toDateString());
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const dayDiff = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000);
  const iso = (d) => new Date(d).toISOString().slice(0, 10);
  const CURPRE = APP.currencyBefore === true;
  const money = (n) => { const v = new Intl.NumberFormat('en-US').format(Math.round(n || 0)); return CURPRE ? CUR + v : v + ' ' + CUR; };
  const dt = (d) => new Intl.DateTimeFormat(LOC, { day: 'numeric', month: 'short' }).format(new Date(d));
  const dtFull = (d) => new Intl.DateTimeFormat(LOC, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(d));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const initials = (name) => String(name || '?').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('');
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

  /* ---------- icons ---------- */
  const I = {
    dash: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="9" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="14" y="12" width="7" height="9" rx="2"/><rect x="3" y="16" width="7" height="5" rx="2"/></svg>',
    users: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.4"/><path d="M2.8 20c.7-3.5 3.2-5.4 6.2-5.4s5.5 1.9 6.2 5.4"/><path d="M16.5 5.2a3 3 0 0 1 0 5.6"/><path d="M18 14.6c2 .5 3.3 2.2 3.7 5.4"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="M20 6 9.5 17 4 11.5"/></svg>',
    cash: '<svg viewBox="0 0 24 24"><rect x="2.5" y="6" width="19" height="12" rx="3"/><circle cx="12" cy="12" r="2.6"/><path d="M6 10v4M18 10v4"/></svg>',
    settings: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1A1.7 1.7 0 0 0 7 19.4a1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 14.1H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.6 7a1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 9 2.6h.1A2 2 0 1 1 13 2.6V3a1.7 1.7 0 0 0 1.2 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 21 9v.1a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1.9z"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></svg>',
    plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    sun: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon: '<svg viewBox="0 0 24 24"><path d="M21 13.2A8.4 8.4 0 1 1 10.8 3a6.8 6.8 0 0 0 10.2 10.2z"/></svg>',
    bell: '<svg viewBox="0 0 24 24"><path d="M18 8.5a6 6 0 1 0-12 0c0 5-2 6.5-2 6.5h16s-2-1.5-2-6.5"/><path d="M10.3 19a2 2 0 0 0 3.4 0"/></svg>',
    menu: '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    edit: '<svg viewBox="0 0 24 24"><path d="M4 20h4l10-10-4-4L4 16z"/><path d="M14 6l4 4"/></svg>',
    print: '<svg viewBox="0 0 24 24"><path d="M7 8V4h10v4"/><rect x="4" y="8" width="16" height="8" rx="2"/><path d="M7 16h10v4H7z"/></svg>',
    up: '<svg viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
    down: '<svg viewBox="0 0 24 24"><path d="M12 5v14M6 13l6 6 6-6"/></svg>',
    clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    alert: '<svg viewBox="0 0 24 24"><path d="M12 4.5 21 20H3z"/><path d="M12 10v4M12 17h.01"/></svg>',
    empty: '<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="14" rx="3"/><path d="M8 10h8M8 14h5"/></svg>',
    logout: '<svg viewBox="0 0 24 24"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 8l-4 4 4 4M6 12h9"/></svg>'
  };

  /* ---------- store ---------- */
  let db = null;
  function seed() {
    const names = APP.seedNames || ['أحمد سيد','محمود عبد الله','كريم فتحي','مصطفى ناصر','يوسف حسن','عمر خالد','هشام رفعت','سارة أحمد','منة الله سامي','نور محمود','ريم عمرو','حسام الدين','طه إبراهيم','زياد شريف','أمير وليد','فاطمة علي','سلمى يوسف','مروان أشرف'];
    const plans = APP.plans || [{ id: 'm', name: 'شهري', days: 30, price: 400 }, { id: 'q', name: '3 شهور', days: 90, price: 1000 }, { id: 'h', name: '6 شهور', days: 180, price: 1800 }];
    const methods = METHODS;
    const members = [], payments = [], attendance = [];
    const t = today();
    names.forEach((name, i) => {
      const plan = plans[i % plans.length];
      const started = addDays(t, -((i * 7 + 12) % 190));
      const end = addDays(started, plan.days);
      members.push({
        id: 'm' + (1000 + i), name, phone: '01' + (i % 2 ? '0' : '2') + String(20000000 + i * 111111).slice(0, 8),
        planId: plan.id, start: iso(started), end: iso(end), notes: '', active: true
      });
      payments.push({ id: 'p' + (2000 + i), memberId: 'm' + (1000 + i), amount: plan.price, method: methods[i % 3], date: iso(started), kind: KINDPLAN + plan.name });
      if (i % 4 === 0) payments.push({ id: 'p' + (3000 + i), memberId: 'm' + (1000 + i), amount: plan.price, method: methods[(i + 1) % 3], date: iso(addDays(started, -plan.days)), kind: KINDRE + plan.name });

    });
    const daily = [7, 4, 9, 5, 8, 6, 3, 8, 5, 10, 4, 7, 6, 9];
    for (let d = 0; d < daily.length; d++) {
      const seen = new Set();
      for (let k = 0; k < daily[d]; k++) {
        const mi = (d * 5 + k * 7) % names.length;
        if (seen.has(mi)) continue; seen.add(mi);
        attendance.push({ id: uid(), memberId: 'm' + (1000 + mi), date: iso(addDays(t, -d)), time: String(9 + ((d + k) % 12)).padStart(2, '0') + ':' + String((k * 11) % 60).padStart(2, '0') });
      }
    }
    return { settings: { name: APP.defaultName || 'جيم النخبة', phone: '01001234567', address: 'القاهرة', theme: 'light' }, plans, members, payments, attendance };
  }
  function load() {
    try { const raw = localStorage.getItem(KEY); if (raw) return JSON.parse(raw); } catch (e) {}
    const s = seed(); save(s); return s;
  }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s || db)); } catch (e) {} }

  /* ---------- derived ---------- */
  const planOf = (m) => db.plans.find((p) => p.id === m.planId) || db.plans[0];
  const statusOf = (m) => {
    const d = dayDiff(today(), new Date(m.end));
    if (!m.active) return 'stopped';
    if (d < 0) return 'expired';
    if (d <= 7) return 'expiring';
    return 'active';
  };
  const STATUS = {
    active: { cls: 'ok', text: 'نشط' }, expiring: { cls: 'warn', text: 'قرب يخلص' },
    expired: { cls: 'bad', text: 'منتهي' }, stopped: { cls: 'neutral', text: 'موقوف' }
  };
  const revenueBetween = (from, to) => db.payments.filter((p) => new Date(p.date) >= from && new Date(p.date) <= to).reduce((s, p) => s + p.amount, 0);
  const monthStart = (d) => new Date(d.getFullYear(), d.getMonth(), 1);
  const attendToday = () => db.attendance.filter((a) => a.date === iso(today())).length;
  const expiringCount = () => db.members.filter((m) => statusOf(m) === 'expiring').length;
  const activeCount = () => db.members.filter((m) => statusOf(m) === 'active' || statusOf(m) === 'expiring').length;

  /* ---------- toast ---------- */
  function toast(msg, bad) {
    let host = $('.toasts');
    if (!host) { host = document.createElement('div'); host.className = 'toasts'; document.body.appendChild(host); }
    const el = document.createElement('div');
    el.className = 'toast' + (bad ? ' bad' : '');
    el.innerHTML = '<span class="dot"></span><span>' + esc(msg) + '</span>';
    host.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transform = 'translateY(6px)'; el.style.transition = 'all .2s'; }, 2600);
    setTimeout(() => el.remove(), 2900);
  }

  /* ---------- charts ---------- */
  function barChart(el, data, opts) {
    opts = opts || {};
    const w = el.clientWidth || 520, h = opts.height || 240;
    const pad = { t: 18, r: 10, b: 30, l: 46 };
    const max = Math.max(1, ...data.map((d) => d.v)) * 1.15;
    const iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    const bw = iw / data.length;
    let svg = '<svg class="chart" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none">';
    for (let g = 0; g <= 3; g++) {
      const y = pad.t + (ih / 3) * g;
      const val = Math.round(max - (max / 3) * g);
      svg += '<line class="grid-line" x1="' + pad.l + '" x2="' + (w - pad.r) + '" y1="' + y + '" y2="' + y + '"/>';
      svg += '<text x="' + (pad.l - 10) + '" y="' + (y + 4) + '" text-anchor="end">' + (val >= 1000 ? Math.round(val / 1000) + 'k' : val) + '</text>';
    }
    data.forEach((d, i) => {
      const bh = Math.max(3, (d.v / max) * ih);
      const x = pad.l + bw * i + bw * 0.22;
      const y = pad.t + ih - bh;
      svg += '<rect class="bar" x="' + x + '" y="' + y + '" width="' + (bw * 0.56) + '" height="' + bh + '" rx="6"><title>' + esc(d.k) + ': ' + money(d.v) + '</title></rect>';
      svg += '<text x="' + (x + bw * 0.28) + '" y="' + (h - 10) + '" text-anchor="middle">' + esc(d.k) + '</text>';
    });
    svg += '</svg>';
    el.innerHTML = svg;
  }
  function lineChart(el, data, opts) {
    opts = opts || {};
    const w = el.clientWidth || 520, h = opts.height || 240;
    const pad = { t: 18, r: 14, b: 30, l: 40 };
    const max = Math.max(1, ...data.map((d) => d.v)) * 1.2;
    const iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    const step = data.length > 1 ? iw / (data.length - 1) : iw;
    const pts = data.map((d, i) => [pad.l + step * i, pad.t + ih - (d.v / max) * ih]);
    const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    const area = line + ' L' + pts[pts.length - 1][0].toFixed(1) + ' ' + (pad.t + ih) + ' L' + pts[0][0].toFixed(1) + ' ' + (pad.t + ih) + ' Z';
    let svg = '<svg class="chart" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none">';
    for (let g = 0; g <= 3; g++) {
      const y = pad.t + (ih / 3) * g;
      svg += '<line class="grid-line" x1="' + pad.l + '" x2="' + (w - pad.r) + '" y1="' + y + '" y2="' + y + '"/>';
      svg += '<text x="' + (pad.l - 8) + '" y="' + (y + 4) + '" text-anchor="end">' + Math.round(max - (max / 3) * g) + '</text>';
    }
    svg += '<path class="area" d="' + area + '"/><path class="line" d="' + line + '"/>';
    pts.forEach((p, i) => { svg += '<circle class="dot" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="4"><title>' + esc(data[i].k) + ': ' + data[i].v + '</title></circle>'; });
    data.forEach((d, i) => { svg += '<text x="' + (pad.l + step * i) + '" y="' + (h - 10) + '" text-anchor="middle">' + esc(d.k) + '</text>'; });
    svg += '</svg>';
    el.innerHTML = svg;
  }


  function heatmap(el, opts) {
    const rows = opts.rows, cols = opts.cols, w = el.clientWidth || 900;
    const rtl = (document.documentElement.getAttribute('dir') || 'rtl') === 'rtl';
    const labelW = 62, topH = 22, gap = 4;
    const cw = Math.max(14, (w - labelW - 8) / cols.length - gap);
    const ch = 26;
    const h = topH + rows.length * (ch + gap);
    const max = Math.max(1, ...rows.flatMap((r) => r.values));
    const gridW = cols.length * (cw + gap) - gap;
    const originX = rtl ? w - labelW - gridW : labelW + 6;
    let svg = '<svg class="chart" viewBox="0 0 ' + w + ' ' + h + '" style="height:' + h + 'px">';
    cols.forEach((c, i) => {
      if (cols.length > 12 && i % 2) return;
      const cx = originX + i * (cw + gap) + cw / 2;
      svg += '<text x="' + cx.toFixed(1) + '" y="12" text-anchor="middle" style="font-size:10px">' + esc(c) + '</text>';
    });
    rows.forEach((r, ri) => {
      const y = topH + ri * (ch + gap);
      const lx = rtl ? w - 6 : 6, anch = rtl ? 'end' : 'start';
      svg += '<text x="' + lx + '" y="' + (y + ch / 2 + 4) + '" text-anchor="' + anch + '" style="font-size:11px">' + esc(r.label) + '</text>';
      r.values.forEach((v, ci) => {
        const x = originX + ci * (cw + gap);
        const t = v / max;
        const op = v === 0 ? 0.06 : 0.16 + t * 0.84;
        svg += '<rect x="' + x.toFixed(1) + '" y="' + y + '" width="' + cw.toFixed(1) + '" height="' + ch + '" rx="6" fill="var(--accent)" opacity="' + op.toFixed(2) + '"><title>' + esc(r.label) + ' ' + esc(cols[ci]) + ': ' + v + '</title></rect>';
      });
    });
    svg += '</svg>';
    el.innerHTML = svg;
  }

  function donut(el, data, opts) {
    opts = opts || {};
    const w = el.clientWidth || 300, size = Math.min(w, opts.height || 240), r = size / 2 - 12, cx = w / 2, cy = size / 2;
    const total = data.reduce((s, d) => s + d.v, 0) || 1;
    const palette = opts.colors || ['var(--accent)', 'var(--warn)', 'var(--bad)', 'var(--muted)'];
    let a0 = -Math.PI / 2, svg = '<svg class="chart" viewBox="0 0 ' + w + ' ' + size + '" style="height:' + size + 'px">';
    data.forEach((d, i) => {
      const a1 = a0 + (d.v / total) * Math.PI * 2;
      const large = a1 - a0 > Math.PI ? 1 : 0;
      const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
      const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
      svg += '<path d="M' + cx + ' ' + cy + ' L' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' A' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' Z" fill="' + palette[i % palette.length] + '" opacity=".92"><title>' + esc(d.k) + ': ' + d.v + '</title></path>';
      a0 = a1;
    });
    svg += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.62) + '" fill="var(--surface)"/>';
    svg += '<text x="' + cx + '" y="' + (cy - 2) + '" text-anchor="middle" style="font-size:20px;font-weight:800;fill:var(--text)">' + total + '</text>';
    svg += '<text x="' + cx + '" y="' + (cy + 16) + '" text-anchor="middle" style="font-size:11px">' + esc(opts.center || 'إجمالي') + '</text>';
    svg += '</svg>';
    el.innerHTML = svg;
  }

  db = load();

  window.SeeraEngine = { $, $$, uid, today, addDays, dayDiff, iso, money, dt, dtFull, esc, initials, clamp, I, toast, barChart, lineChart, heatmap, donut,
    get db() { return db; }, save: () => save(db), planOf, statusOf, STATUS, revenueBetween, monthStart, attendToday, expiringCount, activeCount, L, CUR, APP, KIND };
})();
