/* Seera - records import: bring the list a business already keeps (Excel, exported as CSV) into the
   program. Preview first, match the columns, then land the rows in one write. Rows that cannot be
   read are listed with their reason and skipped; a confirmed import either lands whole or not at all. */
(function () {
  const E = window.SeeraEngine;
  const { esc, tr, toast, iso, today } = E;
  const S = () => window.SEERA;
  const T = (k, d) => tr(k, d);
  const KIND = () => (window.SEERA_KIND || document.documentElement.dataset.kind || 'gym');

  /* ---------- csv ---------- */
  function parseCSV(text) {
    const s = String(text || '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
    const rows = []; let row = []; let cell = ''; let q = false;
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (q) {
        if (c === '"') { if (s[i + 1] === '"') { cell += '"'; i++; } else q = false; }
        else cell += c;
      } else if (c === '"') q = true;
      else if (c === ',' || c === ';' || c === '\t') { row.push(cell); cell = ''; }
      else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
      else cell += c;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    return rows.filter((r) => r.some((x) => String(x).trim() !== ''));
  }

  /* ---------- what each trade wants ---------- */
  function fieldsFor(kind) {
    if (kind === 'store') return [
      { k: 'name', label: T('imp_f_name', 'الصنف'), re: /اسم|صنف|name|item/i, need: true },
      { k: 'code', label: T('imp_f_code', 'الكود'), re: /كود|باركود|code|sku/i },
      { k: 'cost', label: T('imp_f_cost', 'سعر الشراء'), re: /شراء|تكلفة|cost|buy/i },
      { k: 'price', label: T('imp_f_price', 'سعر البيع'), re: /بيع|سعر|price|sell/i, need: true },
      { k: 'stock', label: T('imp_f_stock', 'الكمية'), re: /كمية|رصيد|stock|qty|quantity/i },
      { k: 'low', label: T('imp_f_low', 'حد التنبيه'), re: /حد|تنبيه|low|min/i }
    ];
    const who = kind === 'clinic' ? T('imp_f_patient', 'المريض') : T('imp_f_member', 'العضو');
    return [
      { k: 'name', label: who, re: /اسم|عضو|مريض|name/i, need: true },
      { k: 'phone', label: T('imp_f_phone', 'التليفون'), re: /تليفون|هاتف|موبايل|phone|mobile/i },
      { k: 'plan', label: T('imp_f_plan', 'الاشتراك'), re: /اشتراك|خطة|باقة|plan/i },
      { k: 'start', label: T('imp_f_start', 'البداية'), re: /بداية|تاريخ|start|date/i },
      { k: 'paid', label: T('imp_f_paid', 'المدفوع'), re: /مدفوع|دفع|paid/i },
      { k: 'code', label: T('imp_f_code2', 'الكارت'), re: /كارت|كود|code|card/i }
    ];
  }

  const dateOf = (v) => {
    const s = String(v || '').trim();
    if (!s) return iso(today());
    let m = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
    if (m) return m[1] + '-' + String(m[2]).padStart(2, '0') + '-' + String(m[3]).padStart(2, '0');
    m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/);
    if (m) return m[3] + '-' + String(m[2]).padStart(2, '0') + '-' + String(m[1]).padStart(2, '0');
    return null;
  };

  /* ---------- state ---------- */
  let parsed = null, mapping = null, kindNow = null;

  function openImport() {
    const kind = KIND();
    kindNow = kind;
    const fields = fieldsFor(kind);
    mapping = {};
    parsed = null;
    const M = window.SEERA_MODALS;
    M.openModal(`
      ${M.mHead(T('imp_title', 'استيراد من ملف'))}
      <div class="modal-body">
        <div class="hint" style="margin-bottom:10px">${esc(T('imp_help', 'اختار ملف CSV (من إكسل: Save as CSV). هنعرض أول صفوف قبل أي حاجة تتحفظ.'))}</div>
        <div class="field"><input type="file" id="impFile" accept=".csv,.txt,text/csv" /></div>
        <div id="impPreview"></div>
      </div>
      ${M.mFoot('data-import-confirm', T('imp_confirm', 'استورد'))}`);
    const f = document.querySelector('#impFile');
    if (f) f.onchange = () => {
      const file = f.files && f.files[0];
      if (!file) return;
      const rd = new FileReader();
      rd.onload = () => { parsed = parseCSV(rd.result); mapping = guessMapping(parsed[0] || [], fields); renderPreview(fields); };
      rd.readAsText(file, 'utf-8');
    };
  }

  function guessMapping(header, fields) {
    const m = {};
    fields.forEach((fd) => {
      const i = header.findIndex((h) => fd.re.test(String(h || '')));
      if (i >= 0) m[fd.k] = i;
    });
    return m;
  }

  function rowsToObjects(fields) {
    if (!parsed || parsed.length < 2) return { good: [], bad: [{ line: 0, why: T('imp_empty', 'الملف فاضي أو فيه سطر العناوين بس') }] };
    const head = parsed[0];
    const good = [], bad = [];
    parsed.slice(1).forEach((r, idx) => {
      const line = idx + 2;
      const o = {};
      fields.forEach((fd) => {
        const i = mapping[fd.k];
        o[fd.k] = i == null ? '' : String(r[i] == null ? '' : r[i]).trim();
      });
      if (!o.name) { bad.push({ line, why: T('imp_no_name', 'من غير اسم') }); return; }
      if (fd_needs_price(fields) && !(E.parseMoney(o.price) > 0)) { bad.push({ line, why: T('imp_no_price', 'من غير سعر') }); return; }
      if (fields.some((f2) => f2.k === 'start')) {
        const d = dateOf(o.start);
        if (!d) { bad.push({ line, why: T('imp_bad_date', 'التاريخ مش مفهوم') }); return; }
        o.start = d;
      }
      ['cost', 'price', 'stock', 'low', 'paid'].forEach((k) => { if (o[k] !== undefined && o[k] !== '') o[k] = E.parseMoney(o[k]); });
      if (o.phone) o.phone = String(o.phone).replace(/[^\d+ ]/g, '').trim();
      good.push(o);
    });
    return { good, bad };
  }
  const fd_needs_price = (fields) => fields.some((f) => f.k === 'price');

  function renderPreview(fields) {
    const host = document.querySelector('#impPreview');
    if (!host) return;
    if (!parsed || !parsed.length) { host.innerHTML = `<div class="hint">${esc(T('imp_empty', 'الملف فاضي'))}</div>`; return; }
    const head = parsed[0];
    const cols = head.map((h, i) => `<th>${esc(String(h || '—'))}</th>`).join('');
    const sample = parsed.slice(1, 6).map((r) => `<tr>${head.map((_, i) => `<td>${esc(String(r[i] == null ? '' : r[i]))}</td>`).join('')}</tr>`).join('');
    const mapRows = fields.map((fd) => `<div class="field"><label>${esc(fd.label)}${fd.need ? ' *' : ''}</label>
      <select data-map="${fd.k}"><option value="">${esc(T('imp_skip', 'مش موجود'))}</option>
      ${head.map((h, i) => `<option value="${i}" ${mapping[fd.k] === i ? 'selected' : ''}>${esc(String(h || i + 1))}</option>`).join('')}</select></div>`).join('');
    const res = rowsToObjects(fields);
    host.innerHTML = `
      <div class="hint" style="margin:12px 0 6px">${esc(T('imp_map', 'طابق الأعمدة'))}</div>
      <div class="grid-form">${mapRows}</div>
      <div class="hint" style="margin:12px 0 6px">${esc(T('imp_preview', 'أول صفوف'))}</div>
      <div class="table-wrap"><table><thead><tr>${cols}</tr></thead><tbody>${sample}</tbody></table></div>
      <div class="hint" style="margin-top:10px">${esc(String(res.good.length))} ${esc(T('imp_ready', 'صف جاهز'))} · ${esc(String(res.bad.length))} ${esc(T('imp_skipped', 'صف هيتخطى'))}</div>
      ${res.bad.length ? `<ul class="hint">${res.bad.slice(0, 8).map((b) => `<li>${esc(T('imp_line', 'سطر'))} ${b.line}: ${esc(b.why)}</li>`).join('')}</ul>` : ''}`;
    host.querySelectorAll('[data-map]').forEach((sel) => {
      sel.onchange = () => { mapping[sel.getAttribute('data-map')] = sel.value === '' ? null : Number(sel.value); renderPreview(fields); };
    });
  }

  function confirmImport() {
    const fields = fieldsFor(kindNow || KIND());
    const res = rowsToObjects(fields);
    if (!res.good.length) { toast(T('imp_none', 'مفيش صفوف تتحفظ'), true); return; }
    const db = E.db;
    const plan = (db.plans && db.plans[0]) || { id: 'x', name: '—', price: 0 };
    let landed = 0;
    if (kindNow === 'store') {
      const before = db.items.slice();
      res.good.forEach((o, i) => {
        db.items.push({ id: 'i' + Date.now().toString().slice(-6) + i, name: o.name, code: o.code || '', cost: Number(o.cost) || 0, price: Number(o.price) || 0, stock: Number(o.stock) || 0, low: Number(o.low) || 3 });
        landed++;
      });
      if (!E.save()) { db.items = before; toast(T('imp_refused', 'التجربة خلصت — الاستيراد محتاج ترخيص'), true); return; }
    } else {
      const beforeM = db.members.slice(), beforeP = db.payments.slice();
      res.good.forEach((o, i) => {
        const planHit = (db.plans || []).find((p) => String(p.name).trim() === String(o.plan || '').trim()) || plan;
        const id = 'm' + Date.now().toString().slice(-6) + i;
        db.members.push({ id, name: o.name, phone: o.phone || '', planId: planHit.id, start: o.start || iso(today()), end: E.planEnd(o.start || iso(today()), planHit), active: true, frozen: [], notes: '', code: o.code || '', photo: '', discount: null, group: null, contract: { signed: false, at: '', sig: '' }, joinedFrom: 'import' });
        if (Number(o.paid) > 0) db.payments.push({ id: 'p' + Date.now().toString().slice(-6) + i, memberId: id, amount: Number(o.paid), expected: planHit.price || Number(o.paid), method: 'cash', methodKey: 'cash', date: iso(today()), kind: tr('kindSub') + ' ' + planHit.name });
        landed++;
      });
      if (!E.save()) { db.members = beforeM; db.payments = beforeP; toast(T('imp_refused', 'التجربة خلصت — الاستيراد محتاج ترخيص'), true); return; }
    }
    window.SEERA_MODALS.closeModal();
    toast(`${T('imp_done', 'تم استيراد')} ${landed} ${T('imp_rows', 'صف')}`);
    S().go(kindNow === 'store' ? 'items' : 'members');
  }

  window.SEERA_IMPORT = { open: openImport, confirm: confirmImport, parseCSV };
})();
