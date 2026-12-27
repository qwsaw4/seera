(function () {
  const E = window.SeeraEngine;
  const { $, $$, esc, money, dt, dtFull, iso, today, addDays, dayDiff, initials, I, toast, planOf, statusOf, STATUS, L, APP } = E;
  const db = E.db;
  const S = () => window.SEERA.state;
  const T = () => window.SEERA.T;
  const emptyBox = (t, s) => window.SEERA.emptyBox(t, s);

  /* ---------- modal ---------- */
  function openModal(html) {
    const ov = $('#overlay'), mo = $('#modal');
    mo.innerHTML = html;
    ov.classList.add('open');
    const first = mo.querySelector('input,select,textarea');
    if (first) setTimeout(() => first.focus(), 60);
  }
  function closeModal() { $('#overlay').classList.remove('open'); }
  $('#overlay') && null;

  /* ---------- members ---------- */
  function filtered() {
    const st = S();
    let rows = db.members.slice();
    if (st.q.trim()) {
      const q = st.q.trim().toLowerCase();
      rows = rows.filter((m) => (m.name || '').toLowerCase().includes(q) || (m.phone || '').includes(q));
    }
    if (st.filter === 'active') rows = rows.filter((m) => ['active', 'expiring'].includes(statusOf(m)));
    else if (st.filter === 'expiring') rows = rows.filter((m) => statusOf(m) === 'expiring');
    else if (st.filter === 'expired') rows = rows.filter((m) => statusOf(m) === 'expired');
    if (st.sort === 'name') rows.sort((a, b) => a.name.localeCompare(b.name, 'ar'));
    else rows.sort((a, b) => {
      const sa = statusOf(a) === 'expired' ? 1 : 0, sb = statusOf(b) === 'expired' ? 1 : 0;
      if (sa !== sb) return sa - sb;
      return sa ? (new Date(b.end) - new Date(a.end)) : (new Date(a.end) - new Date(b.end));
    });
    return rows;
  }

  function viewMembers() {
    const st = S(), T2 = T();
    const rows = filtered();
    const pages = Math.max(1, Math.ceil(rows.length / st.per));
    st.page = Math.min(st.page, pages);
    const slice = rows.slice((st.page - 1) * st.per, st.page * st.per);
    return `
      <div class="page-head">
        <div><h2 class="page-title">${T2.entities}</h2><div class="page-sub">${E.plural(T2.entity, rows.length)} · ${E.plural('member', db.members.filter((m) => statusOf(m) === 'expiring').length)} ${T2.expiringWord || 'expiring'}</div></div>
        <div class="spacer"></div>
        <button class="btn" data-act="add">${I.plus}<span>Add ${T2.entity}</span></button>
      </div>
      <div class="card">
        <div class="toolbar">
          <label class="search">${I.search}<input id="mq" value="${esc(st.q)}" placeholder="Search by name or phone" /></label>
          <div class="segmented" id="mfilter">
            ${[['all', 'All'], ['active', 'Active'], ['expiring', 'Expiring'], ['expired', 'Expired']].map(([k, v]) => `<button data-filter="${k}" class="${st.filter === k ? 'on' : ''}">${v}</button>`).join('')}
          </div>
          <div class="spacer"></div>
          <button class="btn ghost sm" data-sort="${st.sort === 'end' ? 'name' : 'end'}">${I.clock}<span>Sort: ${st.sort === 'end' ? 'Expiring first' : 'Name'}</span></button>
        </div>
        ${slice.length ? `<div class="table-wrap"><table>
          <thead><tr><th>${T2.entity}</th><th>${T2.plan}</th><th>Expires</th><th>Status</th><th>Notes</th><th></th></tr></thead>
          <tbody>${slice.map((m) => {
            const s = statusOf(m), left = dayDiff(today(), new Date(m.end));
            return `<tr>
              <td><div class="person"><div class="avatar">${esc(initials(m.name))}</div>
                <div><div class="cell-strong">${esc(m.name)}</div><div class="cell-muted num">${esc(m.phone)}</div></div></div></td>
              <td><div class="cell-strong">${esc(planOf(m).name)}</div><div class="cell-muted num">${money(planOf(m).price)}</div></td>
              <td class="num">${esc(dt(m.end))}<div class="cell-muted">${left < 0 ? Math.abs(left) + ' days overdue' : left + ' days left'}</div></td>
              <td><span class="pill ${STATUS[s].cls}"><i></i>${STATUS[s].text}</span></td>
              <td class="cell-muted">${esc(m.notes || '—')}</td>
              <td><div class="row-actions">
                <button class="btn sm mini" data-renew="${m.id}">${T2.renew}</button>
                <button class="btn ghost sm mini" data-edit="${m.id}" aria-label="Edit">${I.edit}</button>
              </div></td></tr>`;
          }).join('')}</tbody></table></div>
          <div class="pager"><span>Showing ${(st.page - 1) * st.per + 1}–${Math.min(rows.length, st.page * st.per)} of ${rows.length}</span><div class="spacer"></div>
            <button class="btn ghost sm" data-page="${st.page - 1}" ${st.page === 1 ? 'disabled style="opacity:.45"' : ''}>Previous</button>
            <span>${st.page} / ${pages}</span>
            <button class="btn ghost sm" data-page="${st.page + 1}" ${st.page === pages ? 'disabled style="opacity:.45"' : ''}>Next</button>
          </div>`
        : emptyBox('No results', 'Try another search or filter, or add a new ' + T2.entity + ' new.')}
      </div>`;
  }

  /* ---------- member form ---------- */
  function memberModal(id) {
    const m = id ? db.members.find((x) => x.id === id) : null;
    const T2 = T();
    openModal(`
      <div class="modal-head"><h3>${m ? 'Edit ' + T2.entity : 'Add ' + T2.entity + ' new'}</h3><button class="x-btn" data-close>${I.x}</button></div>
      <div class="modal-body">
        <form id="mform" novalidate>
          <div class="field" id="f-name"><label>Full name</label><input name="name" value="${esc(m ? m.name : '')}" placeholder="e.g. Omar Khaled" /><div class="err">Enter a name (at least 3 letters)</div></div>
          <div class="grid-form">
            <div class="field" id="f-phone"><label>Phone number</label><input name="phone" inputmode="numeric" value="${esc(m ? m.phone : '')}" placeholder="01xxxxxxxxx" /><div class="err">Enter a valid phone number</div></div>
            <div class="field"><label>${T2.plan}</label><select name="planId">${db.plans.map((p) => `<option value="${p.id}" ${m && m.planId === p.id ? 'selected' : ''}>${esc(p.name)} — ${money(p.price)}</option>`).join('')}</select></div>
          </div>
          <div class="grid-form">
            <div class="field"><label>Start date</label><input type="date" name="start" value="${esc(m ? m.start : iso(today()))}" /></div>
            <div class="field"><label>Notes (optional)</label><input name="notes" value="${esc(m ? m.notes || '' : '')}" placeholder="Injury, goal, anything" /></div>
          </div>
        </form>
      </div>
      <div class="modal-foot"><button class="btn" data-save="${m ? m.id : ''}">${I.check}<span>${m ? 'Save changes' : 'Add'}</span></button><button class="btn ghost" data-close>Cancel</button></div>`);
  }

  function saveMember(id) {
    const f = $('#mform');
    const name = f.name.value.trim(), phone = f.phone.value.trim(), planId = f.planId.value, start = f.start.value || iso(today());
    const okName = name.length >= 3, okPhone = /^01\d{9}$/.test(phone);
    $('#f-name').classList.toggle('invalid', !okName);
    $('#f-phone').classList.toggle('invalid', !okPhone);
    if (!okName || !okPhone) { toast('Check the required fields', true); return; }
    const plan = db.plans.find((p) => p.id === planId) || db.plans[0];
    const end = iso(addDays(new Date(start), plan.days));
    if (id) {
      const m = db.members.find((x) => x.id === id);
      Object.assign(m, { name, phone, planId, start, end, notes: f.notes.value.trim() });
      toast('Changes saved');
    } else {
      const nid = 'm' + Date.now().toString().slice(-6);
      db.members.push({ id: nid, name, phone, planId, start, end, notes: f.notes.value.trim(), active: true });
      db.payments.push({ id: 'p' + Date.now().toString().slice(-6), memberId: nid, amount: plan.price, method: 'Cash', date: iso(today()), kind: 'Plan: ' + plan.name });
      toast('Added ' + name + ' and first payment recorded');
    }
    E.save(); closeModal(); window.SEERA.render(); window.SEERA.go(window.SEERA.view);
  }

  /* ---------- renew ---------- */
  function renewModal(id) {
    const m = db.members.find((x) => x.id === id); if (!m) return;
    const T2 = T();
    openModal(`
      <div class="modal-head"><h3>${T2.renew} — ${esc(m.name)}</h3><button class="x-btn" data-close>${I.x}</button></div>
      <div class="modal-body">
        <div class="card" style="box-shadow:none;margin-bottom:16px"><div class="card-body" style="display:flex;gap:14px;align-items:center">
          <div class="avatar" style="width:44px;height:44px;font-size:15px">${esc(initials(m.name))}</div>
          <div><div class="cell-strong">${esc(m.name)}</div><div class="cell-muted num">${esc(m.phone)}</div></div>
          <div class="spacer"></div>
          <div style="text-align:end"><div class="cell-muted">Current expiry</div><div class="cell-strong num">${esc(dtFull(m.end))}</div></div>
        </div></div>
        <form id="rform">
          <div class="field"><label>${T2.plan}</label><select name="planId">${db.plans.map((p) => `<option value="${p.id}" ${m.planId === p.id ? 'selected' : ''}>${esc(p.name)} — ${money(p.price)}</option>`).join('')}</select></div>
          <div class="field"><label>Amount paid</label><input name="amount" inputmode="numeric" value="${planOf(m).price}" /><div class="hint">Logged in payments for ${esc(m.name)}</div></div>
          <div class="field"><label>Payment method</label>
            <div class="radio-row">${['Cash', 'Card', 'Bank transfer'].map((x, i) => `<label><input type="radio" name="method" value="${x}" ${i === 0 ? 'checked' : ''}/> ${x}</label>`).join('')}</div>
          </div>
        </form>
      </div>
      <div class="modal-foot"><button class="btn" data-dorenew="${m.id}">${I.check}<span>Confirm ${T2.renew}</span></button><button class="btn ghost" data-close>Cancel</button></div>`);
  }

  function doRenew(id) {
    const m = db.members.find((x) => x.id === id); if (!m) return;
    const f = $('#rform');
    const plan = db.plans.find((p) => p.id === f.planId.value) || planOf(m);
    const amount = parseInt(String(f.amount.value).replace(/[^\d]/g, ''), 10) || plan.price;
    const method = (f.querySelector('input[name=method]:checked') || {}).value || 'Cash';
    const base = new Date(m.end) > today() ? new Date(m.end) : today();
    m.end = iso(addDays(base, plan.days)); m.planId = plan.id; m.active = true;
    db.payments.push({ id: 'p' + Date.now().toString().slice(-6), memberId: m.id, amount, method, date: iso(today()), kind: 'Renewal: ' + plan.name });
    E.save(); closeModal();
    toast('Renewed through ' + dtFull(m.end) + ' and recorded ' + money(amount));
    window.SEERA.go(window.SEERA.view);
  }

  /* ---------- attendance ---------- */
  function viewAttendance() {
    const T2 = T();
    const todayRows = db.attendance.filter((a) => a.date === iso(today())).sort((a, b) => (a.time < b.time ? 1 : -1));
    const q = S().ciQ.trim().toLowerCase();
    const matches = q ? db.members.filter((m) => m.name.toLowerCase().includes(q) || m.phone.includes(q)).slice(0, 5) : [];
    return `
      <div class="page-head"><div><h2 class="page-title">${T2.attendance}</h2><div class="page-sub">${todayRows.length} ${T2.entities.toLowerCase()} checked in today</div></div></div>
      <div class="grid-2" style="grid-template-columns:1fr 1fr">
        <div class="card"><div class="card-head"><div><h3 class="card-title">${T2.checkin}</h3><div class="card-sub">Type a ${T2.entity} or phone</div></div></div>
          <div class="card-body">
            <div class="checkin"><label class="search">${I.search}<input id="ciq" value="${esc(S().ciQ)}" placeholder="name ${T2.entity}..." /></label></div>
            <div style="margin-top:14px">${matches.length ? matches.map((m) => {
              const done = db.attendance.some((a) => a.memberId === m.id && a.date === iso(today()));
              return `<div class="today-row"><div class="avatar">${esc(initials(m.name))}</div>
                <div style="flex:1"><div class="cell-strong">${esc(m.name)}</div><div class="cell-muted num">${esc(m.phone)} · ${esc(planOf(m).name)}</div></div>
                ${done ? `<span class="pill ok"><i></i>Checked in today</span>` : `<button class="btn sm" data-checkin="${m.id}">${I.check}<span>Check in</span></button>`}</div>`;
            }).join('') : `<div class="cell-muted" style="padding:8px 2px">${q ? 'No matches' : 'Start typing to see names'}</div>`}</div>
          </div></div>
        <div class="card"><div class="card-head"><div><h3 class="card-title">${T2.visitToday}</h3><div class="card-sub">${esc(dtFull(today()))}</div></div><div class="spacer"></div><span class="pill ok"><i></i>${todayRows.length}</span></div>
          <div class="card-body" style="padding:6px 20px 16px;max-height:420px;overflow:auto">
            ${todayRows.length ? todayRows.map((a) => { const m = db.members.find((x) => x.id === a.memberId); return `
              <div class="today-row"><div class="avatar">${esc(initials(m ? m.name : '?'))}</div>
                <div style="flex:1"><div class="cell-strong">${esc(m ? m.name : 'Deleted')}</div><div class="cell-muted">${esc(planOf(m || {}).name || '')}</div></div>
                <div class="cell-muted num">${esc(a.time)}</div></div>`; }).join('')
            : emptyBox('No check-ins yet', 'Check someone in from the search box and they appear here.')}
          </div></div>
      </div>`;
  }

  function checkin(id) {
    if (db.attendance.some((a) => a.memberId === id && a.date === iso(today()))) { toast('Already checked in today', true); return; }
    const now = new Date();
    db.attendance.push({ id: E.uid(), memberId: id, date: iso(today()), time: String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0') });
    const m = db.members.find((x) => x.id === id);
    E.save(); toast('Checked in ' + (m ? m.name : ''));
    S().ciQ = ''; window.SEERA.go('attendance');
  }

  /* ---------- payments ---------- */
  function viewPayments() {
    const T2 = T();
    const st = S();
    let rows = db.payments.slice().sort((a, b) => new Date(b.date) - new Date(a.date));
    if (st.payMethod !== 'all') rows = rows.filter((p) => E.methodKeyOf(p) === st.payMethod);
    const total = rows.reduce((s, p) => s + p.amount, 0);
    const thisMonth = rows.filter((p) => new Date(p.date) >= E.monthStart(today())).reduce((s, p) => s + p.amount, 0);
    return `
      <div class="page-head"><div><h2 class="page-title">${T2.payments}</h2><div class="page-sub">${E.plural('payment', rows.length)} · Total ${money(total)}</div></div>
        <div class="spacer"></div><div class="segmented">${['all', 'Cash', 'Card', 'Bank transfer'].map((m) => `<button data-pay="${m}" class="${st.payMethod === m ? 'on' : ''}">${m === 'all' ? 'All' : m}</button>`).join('')}</div></div>
      <div class="kpis" style="grid-template-columns:repeat(3,1fr)">
        <div class="kpi"><div class="kpi-top"><span class="kpi-label">This month</span><span class="kpi-ico">${I.cash}</span></div><div class="kpi-val num">${money(thisMonth)}</div></div>
        <div class="kpi"><div class="kpi-top"><span class="kpi-label">Total recorded</span><span class="kpi-ico">${I.dash}</span></div><div class="kpi-val num">${money(total)}</div></div>
        <div class="kpi"><div class="kpi-top"><span class="kpi-label">Transactions</span><span class="kpi-ico">${I.clock}</span></div><div class="kpi-val num">${rows.length}</div></div>
      </div>
      <div class="card">
        ${rows.length ? `<div class="table-wrap"><table><thead><tr><th>Date</th><th>${T2.entity}</th><th>Type</th><th>Method</th><th>Amount</th><th></th></tr></thead>
        <tbody>${rows.slice(0, 40).map((p) => { const m = db.members.find((x) => x.id === p.memberId); return `<tr>
          <td class="num">${esc(dtFull(p.date))}</td>
          <td><div class="person"><div class="avatar">${esc(initials(m ? m.name : '?'))}</div><div class="cell-strong">${esc(m ? m.name : 'Deleted')}</div></div></td>
          <td class="cell-muted">${esc(p.kind || 'Payment')}</td>
          <td><span class="pill neutral">${esc(E.methodName(p.method || 'cash'))}</span></td>
          <td class="cell-strong num">${money(p.amount)}</td>
          <td><div class="row-actions"><button class="btn ghost sm mini" data-print="${p.id}" aria-label="Receipt">${I.print}</button></div></td></tr>`; }).join('')}</tbody></table></div>`
        : emptyBox('No payments', 'Every payment is logged here automatically.')}
      </div>`;
  }

  function printModal(pid) {
    const p = db.payments.find((x) => x.id === pid); if (!p) return;
    const m = db.members.find((x) => x.id === p.memberId);
    openModal(`
      <div class="modal-head"><h3>Payment receipt</h3><button class="x-btn" data-close>${I.x}</button></div>
      <div class="modal-body">
        <div class="receipt">
          <h4>${esc(db.settings.name)}</h4>
          <div class="muted">${esc(db.settings.address || '')} · ${esc(db.settings.phone || '')}</div>
          <hr/>
          <div class="row"><span>Date</span><span class="num">${esc(dtFull(p.date))}</span></div>
          <div class="row"><span>${esc(T().entity)}</span><span>${esc(m ? m.name : '—')}</span></div>
          <div class="row"><span>Description</span><span>${esc(p.kind || 'Payment')}</span></div>
          <div class="row"><span>Payment method</span><span>${esc(E.methodName(p.method || 'cash'))}</span></div>
          <hr/>
          <div class="row total"><span>Total</span><span class="num">${money(p.amount)}</span></div>
          <div class="barcode"></div>
          <div class="muted" style="margin-top:8px">Receipt no. ${esc(p.id)}</div>
        </div>
      </div>
      <div class="modal-foot"><button class="btn" onclick="window.print()">${I.print}<span>Print</span></button><button class="btn ghost" data-close>Close</button></div>`);
  }

  /* ---------- settings ---------- */
  function viewSettings() {
    const s = db.settings;
    return `
      <div class="page-head"><div><h2 class="page-title">Settings</h2><div class="page-sub">Details: ${esc(s.name)}</div></div></div>
      <div class="grid-2" style="grid-template-columns:1fr 1fr">
        <div class="card"><div class="card-head"><h3 class="card-title">Business details</h3></div><div class="card-body">
          <form id="sform">
            <div class="field"><label>Name</label><input name="name" value="${esc(s.name)}" /></div>
            <div class="grid-form">
              <div class="field"><label>Phone</label><input name="phone" value="${esc(s.phone || '')}" /></div>
              <div class="field"><label>Address</label><input name="address" value="${esc(s.address || '')}" /></div>
            </div>
            <button class="btn" type="button" data-savesettings>${I.check}<span>Save</span></button>
          </form>
        </div></div>
        <div class="card"><div class="card-head"><h3 class="card-title">${T().plans} and pricing</h3></div><div class="card-body">
          ${db.plans.map((p) => `<div class="today-row"><div style="flex:1"><div class="cell-strong">${esc(p.name)}</div><div class="cell-muted">${p.days} days</div></div><div class="cell-strong num">${money(p.price)}</div></div>`).join('')}
          <div class="cell-muted" style="margin-top:12px;font-size:12px">Prices are set in the config file when we deliver your own copy.</div>
        </div></div>
      </div>
      <div class="card" style="margin-top:16px"><div class="card-head"><h3 class="card-title">Data</h3></div><div class="card-body" style="display:flex;gap:10px;flex-wrap:wrap">
        <button class="btn ghost" data-export>${I.print}<span>Export backup</span></button>
        <button class="btn danger" data-reset>${I.alert}<span>Reset demo data</span></button>
        <div class="cell-muted" style="font-size:12px;align-self:center">Data stays on this device only, never on a server.</div>
      </div></div>`;
  }

  /* ---------- wiring ---------- */
  function bind(view) {
    document.querySelectorAll('[data-go]').forEach((el) => el.onclick = () => window.SEERA.go(el.dataset.go));
    document.querySelectorAll('[data-act="add"]').forEach((el) => el.onclick = () => memberModal(null));
    document.querySelectorAll('[data-act="goto-attendance"]').forEach((el) => el.onclick = () => window.SEERA.go('attendance'));
    document.querySelectorAll('[data-edit]').forEach((el) => el.onclick = () => memberModal(el.dataset.edit));
    document.querySelectorAll('[data-renew]').forEach((el) => el.onclick = () => renewModal(el.dataset.renew));
    document.querySelectorAll('[data-print]').forEach((el) => el.onclick = () => printModal(el.dataset.print));
    document.querySelectorAll('[data-checkin]').forEach((el) => el.onclick = () => checkin(el.dataset.checkin));
    document.querySelectorAll('[data-filter]').forEach((el) => el.onclick = () => { S().filter = el.dataset.filter; S().page = 1; window.SEERA.render(); });
    document.querySelectorAll('[data-sort]').forEach((el) => el.onclick = () => { S().sort = el.dataset.sort; window.SEERA.render(); });
    document.querySelectorAll('[data-page]').forEach((el) => el.onclick = () => { const p = +el.dataset.page; if (p > 0) { S().page = p; window.SEERA.render(); } });
    document.querySelectorAll('[data-pay]').forEach((el) => el.onclick = () => { S().payMethod = el.dataset.pay; window.SEERA.render(); });
    const mq = $('#mq');
    if (mq) mq.oninput = () => { S().q = mq.value; S().page = 1; const pos = mq.selectionStart; window.SEERA.render(); const n = $('#mq'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } };
    const ciq = $('#ciq');
    if (ciq) ciq.oninput = () => { S().ciQ = ciq.value; const pos = ciq.selectionStart; window.SEERA.render(); const n = $('#ciq'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } };
    const gs = $('#globalSearch');
    if (gs) gs.onkeydown = (e) => { if (e.key === 'Enter') { S().q = gs.value; window.SEERA.go('members'); } };
    const sv = document.querySelector('[data-save]');
    if (sv) sv.onclick = () => saveMember(sv.dataset.save || null);
    const dr = document.querySelector('[data-dorenew]');
    if (dr) dr.onclick = () => doRenew(dr.dataset.dorenew);
    const ss = document.querySelector('[data-savesettings]');
    if (ss) ss.onclick = () => {
      const f = $('#sform'); db.settings.name = f.name.value.trim() || db.settings.name;
      db.settings.phone = f.phone.value.trim(); db.settings.address = f.address.value.trim();
      E.save(); toast('Business details saved'); window.SEERA.go('settings');
      const bn = document.querySelector('.brand-name'); if (bn) bn.textContent = db.settings.name;
    };
    const ex = document.querySelector('[data-export]');
    if (ex) ex.onclick = () => {
      const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'seera-backup-' + iso(today()) + '.json'; a.click();
      toast('Backup downloaded');
    };
    const rs = document.querySelector('[data-reset]');
    if (rs) rs.onclick = () => { localStorage.removeItem('seera:' + E.KIND + ':v1'); location.reload(); };
  }

  window.SEERA_VIEWS = { members: viewMembers, attendance: viewAttendance, payments: viewPayments, settings: viewSettings };
  window.SEERA_BIND = bind;

  /* ---------- global chrome ---------- */
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) closeModal();
    if (e.target.id === 'overlay') closeModal();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

  window.SEERA_INIT = function () {
    var qs = new URLSearchParams(location.search);
    if (qs.get('theme') === 'dark' || qs.get('theme') === 'light') db.settings.theme = qs.get('theme');
    const theme = db.settings.theme || 'light';
    document.documentElement.setAttribute('data-theme', theme);
    const tb = $('#themeBtn');
    if (tb) { tb.innerHTML = theme === 'dark' ? I.sun : I.moon; tb.onclick = () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next); db.settings.theme = next; E.save();
      tb.innerHTML = next === 'dark' ? I.sun : I.moon;
    }; }
    const nt = $('#navToggle');
    if (nt) nt.onclick = () => document.body.classList.toggle('nav-open');
    const bb = $('#bellBtn');
    if (bb) bb.onclick = () => { const n = db.members.filter((m) => statusOf(m) === 'expiring').length; toast(n ? n + ' ' + T().entity + ' memberships expiring soon' : 'No new alerts', !n); };
    var h = (location.hash || '').slice(1);
    window.SEERA.go(['dashboard', 'members', 'attendance', 'payments', 'settings'].indexOf(h) >= 0 ? h : 'dashboard');
    window.addEventListener('resize', () => { if (window.SEERA.view === 'dashboard') window.SEERA.drawCharts(); });
  };
})();
