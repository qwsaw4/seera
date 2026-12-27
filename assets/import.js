/* Seera - import a list the business already keeps, from an Excel file (.xlsx) or a CSV, in the
   browser, on the buyer's own machine. Nothing is uploaded and nothing leaves the page.
   The promise this keeps is narrow on purpose: names and phone numbers in, patients out.
   Everything else is counted and skipped, and the counts stay on the screen afterwards. */
(function () {
  const E = window.SeeraEngine;
  const { esc, toast } = E;
  const T = (ar, en) => (E.IS_AR ? ar : en);

  /* ---------------- text helpers ---------------- */
  const digits = (v) => String(v == null ? '' : v).replace(/[^\d]/g, '');
  /* one canonical phone for comparing, so 0100 123 4567, +20 100 123 4567 and 1001234567 are the
     same person. The number is stored as the buyer typed it; only the comparison is normalised. */
  function phoneKey(raw) {
    let d = digits(raw);
    if (!d) return '';
    if (d.indexOf('0020') === 0) d = d.slice(4);
    if (d.indexOf('20') === 0 && d.length >= 11) d = d.slice(2);
    if (d.length === 9) d = '0' + d;
    return d;
  }
  const phoneOk = (raw) => { const d = phoneKey(raw); return d.length >= 9 && d.length <= 13; };
  const clean = (v) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim();

  /* ---------------- csv ---------------- */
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
    return rows;
  }

  /* ---------------- xlsx: a zip, read here, no library ----------------
     An .xlsx is a zip of XML. Two things matter: an entry may be deflated or stored, and the text of
     a cell lives either in sharedStrings.xml or inline in the sheet. Both are handled, and a file
     that cannot be read is a sentence, never a stack trace and never a half import. */
  async function unzip(buf) {
    const u8 = new Uint8Array(buf);
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    /* end of central directory: scan back for its signature */
    let eocd = -1;
    for (let i = u8.length - 22; i >= 0 && i >= u8.length - 66000; i--) {
      if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error('not a zip');
    const count = dv.getUint16(eocd + 10, true);
    let off = dv.getUint32(eocd + 16, true);
    const files = {};
    for (let n = 0; n < count; n++) {
      if (dv.getUint32(off, true) !== 0x02014b50) break;
      const method = dv.getUint16(off + 10, true);
      const csize = dv.getUint32(off + 20, true);
      const usize = dv.getUint32(off + 24, true);
      const nameLen = dv.getUint16(off + 28, true);
      const extraLen = dv.getUint16(off + 30, true);
      const cmtLen = dv.getUint16(off + 32, true);
      const lho = dv.getUint32(off + 42, true);
      const name = new TextDecoder('utf-8').decode(u8.subarray(off + 46, off + 46 + nameLen));
      files[name] = { method, csize, usize, lho };
      off += 46 + nameLen + extraLen + cmtLen;
    }
    const read = async (name) => {
      const f = files[name];
      if (!f) return null;
      const lnameLen = dv.getUint16(f.lho + 26, true);
      const lextraLen = dv.getUint16(f.lho + 28, true);
      const start = f.lho + 30 + lnameLen + lextraLen;
      const raw = u8.subarray(start, start + (f.csize || f.usize));
      if (f.method === 0) return new TextDecoder('utf-8').decode(raw);
      if (f.method === 8) {
        if (typeof DecompressionStream !== 'function') throw new Error('no inflate');
        const ds = new DecompressionStream('deflate-raw');
        const stream = new Blob([raw]).stream().pipeThrough(ds);
        const out = await new Response(stream).arrayBuffer();
        return new TextDecoder('utf-8').decode(new Uint8Array(out));
      }
      throw new Error('unsupported compression ' + f.method);
    };
    return { names: Object.keys(files), read };
  }

  const xmlText = (s) => String(s || '').replace(/<[^>]+>/g, (m) => (/^<\/(t|si)>/.test(m) ? '' : ''));
  const decodeEnt = (s) => String(s || '')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'").replace(/&#(\d+);/g, (m, d) => String.fromCharCode(+d))
    .replace(/&amp;/g, '&');

  /* one cell's text, whether it points at the shared table or carries it inline */
  function cellText(attrs, inner, shared) {
    const t = (attrs.match(/\bt="([^"]+)"/) || [])[1] || '';
    if (t === 'inlineStr') {
      const m = inner.match(/<is>([\s\S]*?)<\/is>/);
      const parts = m ? (m[1].match(/<t[^>]*>([\s\S]*?)<\/t>/g) || []) : [];
      return decodeEnt(parts.map(xmlText).join(''));
    }
    const v = (inner.match(/<v>([\s\S]*?)<\/v>/) || [])[1];
    if (v == null) {
      const parts = (inner.match(/<t[^>]*>([\s\S]*?)<\/t>/g) || []);
      return decodeEnt(parts.map(xmlText).join(''));
    }
    if (t === 's') return decodeEnt(shared[Number(v)] || '');
    return decodeEnt(v);
  }
  const colIndex = (ref) => {
    const letters = String(ref || '').replace(/[^A-Z]/gi, '').toUpperCase();
    let n = 0;
    for (let i = 0; i < letters.length; i++) n = n * 26 + (letters.charCodeAt(i) - 64);
    return n - 1;
  };

  function sheetRows(xml, shared) {
    const rows = [];
    const rowMatches = String(xml || '').match(/<row[\s\S]*?<\/row>/g) || [];
    for (const r of rowMatches) {
      const cells = [];
      const cellMatches = r.match(/<c\b[^>]*\/>|<c\b[^>]*>[\s\S]*?<\/c>/g) || [];
      for (const c of cellMatches) {
        const open = (c.match(/^<c\b[^>]*>/) || [''])[0] || c;
        const ref = (open.match(/\br="([A-Z]+\d+)"/i) || [])[1];
        const idx = ref ? colIndex(ref) : cells.length;
        cells[idx] = cellText(open, c, shared);
      }
      rows.push(cells.map((x) => (x == null ? '' : x)));
    }
    return rows;
  }

  async function readXlsx(buf) {
    const zip = await unzip(buf);
    const sharedXml = await zip.read('xl/sharedStrings.xml');
    const shared = [];
    if (sharedXml) {
      const items = sharedXml.match(/<si>[\s\S]*?<\/si>/g) || [];
      for (const si of items) {
        const parts = si.match(/<t[^>]*>([\s\S]*?)<\/t>/g) || [];
        shared.push(decodeEnt(parts.map(xmlText).join('')));
      }
    }
    /* the first worksheet, in workbook order; a file whose sheet parts are split is walked in turn
       until one of them actually holds rows */
    const order = [];
    const wb = await zip.read('xl/workbook.xml');
    if (wb) {
      const ids = (wb.match(/<sheet\b[^>]*>/g) || []).map((s) => (s.match(/\br:id="([^"]+)"/) || [])[1]).filter(Boolean);
      const relsXml = await zip.read('xl/_rels/workbook.xml.rels');
      const rels = {};
      if (relsXml) {
        (relsXml.match(/<Relationship\b[^>]*>/g) || []).forEach((r) => {
          const id = (r.match(/\bId="([^"]+)"/) || [])[1];
          const target = (r.match(/\bTarget="([^"]+)"/) || [])[1];
          if (id && target) rels[id] = target.replace(/^\/?xl\//, '').replace(/^\//, '');
        });
      }
      ids.forEach((id) => { if (rels[id]) order.push('xl/' + rels[id]); });
    }
    zip.names.filter((n) => /^xl\/worksheets\/sheet\d+\.xml$/.test(n)).sort().forEach((n) => { if (order.indexOf(n) < 0) order.push(n); });
    for (const name of order) {
      const xml = await zip.read(name);
      if (!xml) continue;
      const rows = sheetRows(xml, shared);
      if (rows.some((r) => r.some((c) => String(c).trim() !== ''))) return rows;
    }
    return [];
  }

  async function readFile(file) {
    const name = String(file.name || '').toLowerCase();
    if (/\.xls$/.test(name)) throw new Error(T('ملف إكسل قديم (.xls). افتحه في إكسل واعمله Save As .xlsx أو CSV.', 'An old .xls file. Open it in Excel and save it as .xlsx or CSV.'));
    if (/\.xlsx$/.test(name)) return readXlsx(await file.arrayBuffer());
    if (/\.csv$|\.txt$/.test(name) || file.type.indexOf('text') === 0) return parseCSV(await file.text());
    throw new Error(T('الملف ده مش إكسل ولا CSV.', 'That is not an Excel or CSV file.'));
  }

  /* ---------------- which columns are what ---------------- */
  const NAME_RE = /اسم|الاسم|مريض|المريض|عميل|عضو|name|patient|client|member/i;
  const PHONE_RE = /تليفون|هاتف|موبايل|جوال|رقم|phone|mobile|tel|cell|whats/i;

  function guessHeader(rows) {
    /* the header is rarely row one: a title, a date or an empty line comes first. Take the first row
       within the first ten that looks like words rather than data, and that names a phone or a name */
    for (let i = 0; i < Math.min(rows.length, 10); i++) {
      const cells = (rows[i] || []).map(clean);
      const hits = cells.filter((c) => NAME_RE.test(c) || PHONE_RE.test(c)).length;
      if (hits >= 1) return i;
    }
    return 0;
  }
  function guessCols(header) {
    const out = { name: -1, phone: -1 };
    header.forEach((c, i) => {
      const v = clean(c);
      if (out.name < 0 && NAME_RE.test(v)) out.name = i;
      if (out.phone < 0 && PHONE_RE.test(v)) out.phone = i;
    });
    return out;
  }

  /* ---------------- the screen ---------------- */
  let state = { rows: [], headerRow: 0, cols: { name: -1, phone: -1 }, file: '' };

  function open() {
    state = { rows: [], headerRow: 0, cols: { name: -1, phone: -1 }, file: '' };
    const M = window.SEERA_MODALS;
    M.openModal(`
      ${M.mHead(T('استيراد من ملف', 'Import from a file'))}
      <div class="modal-body">
        <div class="hint" style="margin-bottom:10px">${esc(T(
          'اختار ملف إكسل (.xlsx) أو CSV من جهازك. الملف بيتقرا هنا على جهازك — مش بيطلع على أي سيرفر. هنعرض لك اللي هنستورده قبل ما يتسجل أي حاجة.',
          'Pick an Excel (.xlsx) or CSV file from your machine. It is read here, on your device - nothing is uploaded. You see what will be imported before anything is written.'))}</div>
        <div class="field"><input type="file" id="impFile" accept=".xlsx,.csv,.txt,text/csv" /></div>
        <div id="impBody"></div>
      </div>
      ${M.mFoot('data-import-confirm', T('استورد', 'Import'))}`);
    const f = document.querySelector('#impFile');
    if (f) f.onchange = () => load(f.files && f.files[0]);
    render();
  }

  function render() {
    const body = document.querySelector('#impBody');
    const btn = document.querySelector('[data-import-confirm]');
    if (!body) return;
    if (!state.rows.length) { body.innerHTML = ''; if (btn) btn.disabled = true; return; }
    const header = state.rows[state.headerRow] || [];
    const { name, phone } = state.cols;
    const dataRows = state.rows.slice(state.headerRow + 1);
    const plan = analyse(dataRows, name, phone);
    const opts = (sel) => header.map((c, i) => `<option value="${i}" ${i === sel ? 'selected' : ''}>${esc(clean(c) || ('#' + (i + 1)))}</option>`).join('');
    const sample = dataRows.slice(0, 4).map((r) => `<tr><td>${esc(clean(r[name]))}</td><td class="num">${esc(clean(r[phone]))}</td></tr>`).join('');
    body.innerHTML = `
      <div class="grid-form" style="margin-top:10px">
        <div class="field"><label>${esc(T('عمود الاسم', 'Name column'))}</label>
          <select id="impName"><option value="-1">${esc(T('— اختار —', '— pick —'))}</option>${opts(name)}</select></div>
        <div class="field"><label>${esc(T('عمود التليفون', 'Phone column'))}</label>
          <select id="impPhone"><option value="-1">${esc(T('— مفيش —', '— none —'))}</option>${opts(phone)}</select></div>
      </div>
      <div class="alert ${phone < 0 || name < 0 ? 'bad' : ''}" style="margin:10px 0">${esc(
        phone < 0 || name < 0
          ? T('لازم تحدد عمود الاسم وعمود التليفون قبل الاستيراد. مفيش حاجة هتتسجل غير لما الاتنين يتحددوا.',
              'Pick both a name column and a phone column first. Nothing is written until both are chosen.')
          : T(`قرأت ${plan.rows} صف. هضيف ${plan.add}، ${plan.dupe} موجودين بالفعل بالتليفون، ${plan.bad} بدون اسم أو رقم صالح — هيتخطوا.`,
              `Read ${plan.rows} rows. Will add ${plan.add}, ${plan.dupe} already there by phone, ${plan.bad} with no name or no usable number - skipped.`))}</div>
      <div class="table-wrap"><table><thead><tr><th>${esc(T('الاسم', 'Name'))}</th><th>${esc(T('التليفون', 'Phone'))}</th></tr></thead><tbody>${sample}</tbody></table></div>
      <div class="hint" style="margin-top:8px">${esc(T('أول 4 صفوف بس للعرض. الاستيراد بيمشي على كل الصفوف.', 'First 4 rows shown. The import takes every row.'))}</div>`;
    const sn = document.querySelector('#impName'), sp = document.querySelector('#impPhone');
    if (sn) sn.onchange = () => { state.cols.name = Number(sn.value); render(); };
    if (sp) sp.onchange = () => { state.cols.phone = Number(sp.value); render(); };
    if (btn) btn.disabled = !(name >= 0 && phone >= 0 && plan.add > 0);
  }

  function analyse(dataRows, name, phone) {
    const seen = {};
    (E.db.members || []).forEach((m) => { const k = phoneKey(m.phone); if (k) seen[k] = true; });
    let add = 0, dupe = 0, bad = 0;
    dataRows.forEach((r) => {
      const nm = clean(r[name]);
      const ph = clean(r[phone]);
      if (!nm || nm.length < 2 || !phoneOk(ph)) { bad++; return; }
      const k = phoneKey(ph);
      if (seen[k]) { dupe++; return; }
      seen[k] = true;
      add++;
    });
    return { rows: dataRows.length, add, dupe, bad };
  }

  async function load(file) {
    const body = document.querySelector('#impBody');
    if (!file) return;
    if (body) body.innerHTML = `<div class="hint">${esc(T('بقرا الملف…', 'Reading the file…'))}</div>`;
    try {
      const rows = await readFile(file);
      const clean_rows = rows.filter((r) => r.some((c) => String(c).trim() !== ''));
      if (!clean_rows.length) throw new Error(T('الملف فاضي — مفيش صفوف فيه.', 'The file is empty - no rows in it.'));
      state.rows = clean_rows;
      state.headerRow = guessHeader(clean_rows);
      state.cols = guessCols(clean_rows[state.headerRow] || []);
      state.file = file.name;
      render();
    } catch (err) {
      if (body) body.innerHTML = `<div class="alert bad" style="margin-top:10px">${esc(T('مقدرتش أقرا الملف ده: ', 'Could not read that file: '))}${esc(err && err.message ? err.message : '')}</div>`;
      const btn = document.querySelector('[data-import-confirm]'); if (btn) btn.disabled = true;
    }
  }

  function confirm() {
    const { name, phone } = state.cols;
    if (name < 0 || phone < 0) return;
    const dataRows = state.rows.slice(state.headerRow + 1);
    const seen = {};
    (E.db.members || []).forEach((m) => { const k = phoneKey(m.phone); if (k) seen[k] = true; });
    const added = [];
    let dupe = 0, bad = 0;
    dataRows.forEach((r) => {
      const nm = clean(r[name]);
      const ph = clean(r[phone]);
      if (!nm || nm.length < 2 || !phoneOk(ph)) { bad++; return; }
      const k = phoneKey(ph);
      if (seen[k]) { dupe++; return; }
      seen[k] = true;
      added.push({ name: nm, phone: ph });
    });
    if (!added.length) { toast(T('مفيش حاجة جديدة تتضاف', 'Nothing new to add'), true); return; }
    if (E.db.settings && E.db.settings.sample) E.clearSample();
    const d = E.db;
    const plan = (d.plans || [])[0] || { id: 'x', name: '—', days: 30, price: 0 };
    added.forEach((x, i) => {
      d.members.push({
        id: 'm' + String(Date.now()).slice(-7) + i, name: x.name, phone: x.phone, planId: plan.id,
        start: E.iso(E.today()), end: E.iso(E.planEnd(E.today(), plan)), notes: '', code: '', photo: '', active: true, frozen: []
      });
    });
    E.log('import', added.length + ' added, ' + dupe + ' existing, ' + bad + ' skipped');
    E.save();
    /* the counts stay on the screen: a man who imported 300 needs to read what happened, not watch a
       toast disappear */
    const M = window.SEERA_MODALS;
    M.openModal(`
      ${M.mHead(T('تم الاستيراد', 'Import finished'))}
      <div class="modal-body">
        <div class="alert" style="margin-bottom:10px">${esc(T(
          `اللي أضفته: ${added.length} · اللي كان موجود: ${dupe} · اللي اتخطى: ${bad}`,
          `Added: ${added.length} · Already there: ${dupe} · Skipped: ${bad}`))}</div>
        <div class="hint">${esc(T('اللي اتخطى: صف بدون اسم أو بدون رقم تليفون صالح، أو رقم موجود بالفعل. مفيش حاجة اتكتبت فوق حد.',
          'Skipped rows had no name, no usable phone number, or a number already in the list. Nothing was overwritten.'))}</div>
      </div>
      ${M.mFoot('data-close', T('تمام', 'Done'))}`);
    window.SEERA.go('members');
  }

  window.SEERA_IMPORT = { open, confirm, parseCSV, phoneKey };
})();
