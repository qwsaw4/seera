/* Seera views part 3: items + POS + invoices (store), reports, settings, and the event binder. */
(function () {
  const E = window.SeeraEngine;
  const { $, $$, esc, money, num, dt, dtFull, wd, mon, iso, today, addDays, dayDiff, initials, I, toast, tr, WEEK } = E;
  const V = E.VERT;
  const db = () => E.db;
  const S = () => window.SEERA.state;
  const M = window.SEERA_MODALS;
  const METHODS = ['cash', 'wallet', 'instapay', 'card'];
  const revOf = (a, b) => (V === 'store'
    ? (db().invoices || []).filter((i) => i.date >= iso(a) && i.date <= iso(b)).reduce((s, i) => s + i.total, 0)
    : E.revenueBetween(a, b));

  /* ================= ITEMS ================= */
  function viewItems() {
    const d = db(), st = S();
    const q = (st.itemQ || '').toLowerCase();
    let list = (d.items || []).slice();
    if (q) list = list.filter((i) => (i.name || '').toLowerCase().includes(q) || (i.code || '').toLowerCase().includes(q));
    return `
      <div class="page-head"><div><h2 class="page-title">${esc(tr('i_title'))}</h2>
        <div class="page-sub">${list.length} ${esc(tr('i_title'))} · ${window.SEERA.lowStock().length} ${esc(tr('kpi_low'))}</div></div>
        <div class="spacer"></div><button class="btn ghost" data-exportcsv="items">${I.download}<span>${esc(tr('exportCsv'))}</span></button>
        <button class="btn" data-item-add>${I.plus}<span>${esc(tr('i_add'))}</span></button></div>
      <div class="card">
        <div class="toolbar"><label class="search">${I.search}<input id="iq" value="${esc(st.itemQ)}" placeholder="${esc(tr('i_scan_hint'))}" /></label></div>
        ${list.length ? `<div class="table-wrap itemstack"><table><thead><tr><th>${esc(tr('i_item'))}</th><th>${esc(tr('code'))}</th>${E.AUTH.seesMoney() ? `<th>${esc(tr('i_cost'))}</th>` : ''}<th>${esc(tr('i_price'))}</th><th>${esc(tr('i_stock'))}</th>${E.AUTH.seesMoney() ? `<th>${esc(tr('i_profit'))}</th>` : ''}<th></th></tr></thead><tbody>
          ${list.map((i) => `<tr><td class="cell-strong i-name">${esc(i.name)}</td><td class="num cell-muted i-code">${esc(i.code || '')}</td>
            ${E.AUTH.seesMoney() ? `<td class="num i-cost"><span class="mlbl">${esc(tr('i_cost'))}</span> ${money(i.cost || 0)}</td>` : ''}<td class="num i-price"><span class="mlbl">${esc(tr('i_price'))}</span> ${money(i.price)}</td>
            <td class="num i-stock ${i.stock <= (i.low || 0) ? 'neg cell-strong' : ''}"><span class="mlbl">${esc(tr('i_stock'))}</span> ${i.stock} ${esc(tr('i_units'))}</td>
            ${E.AUTH.seesMoney() ? `<td class="num cell-muted i-profit"><span class="mlbl">${esc(tr('i_profit'))}</span> ${money(i.price - (i.cost || 0))}</td>` : ''}
            <td class="i-act"><div class="row-actions"><button class="btn ghost sm mini" data-item-edit="${i.id}">${I.edit}</button>
              <button class="btn ghost sm mini danger" data-item-del="${i.id}">${I.trash}</button></div></td></tr>`).join('')}
          </tbody></table></div>` : window.SEERA.emptyBox(tr('noData'), tr('add_first'), 'box')}
      </div>`;
  }
  function itemModal(id) {
    const i = id ? (db().items || []).find((x) => x.id === id) : null;
    M.openModal(`
      ${M.mHead(i ? tr('edit') : tr('i_add'))}
      <div class="modal-body"><form id="iform">
        <div class="field"><label>${esc(tr('i_item'))}</label><input name="name" value="${esc(i ? i.name : '')}" /></div>
        <div class="grid-form">
          <div class="field"><label>${esc(tr('i_cost'))}</label><input name="cost" inputmode="numeric" value="${i ? i.cost || 0 : 0}" /></div>
          <div class="field"><label>${esc(tr('i_price'))}</label><input name="price" inputmode="numeric" value="${i ? i.price : 0}" /></div>
        </div>
        <div class="grid-form">
          <div class="field"><label>${esc(tr('i_stock'))}</label><input name="stock" inputmode="numeric" value="${i ? i.stock : 0}" /></div>
          <div class="field"><label>${esc(tr('i_low'))}</label><input name="low" inputmode="numeric" value="${i ? i.low || 0 : 3}" /></div>
        </div>
        <div class="field"><label>${esc(tr('code'))}</label><input name="code" value="${esc(i ? i.code || '' : '')}" /></div>
      </form></div>
      ${M.mFoot(`data-doitem="${i ? i.id : ''}"`, tr('save'))}`);
  }
  function doItem(id) {
    const d = db(), f = $('#iform');
    const nn = (v) => Math.max(0, parseInt(v, 10) || 0);
    const obj = { name: f.name.value.trim() || '—', cost: E.parseMoney(f.cost.value) || 0, price: E.parseMoney(f.price.value) || 0, stock: nn(f.stock.value), low: nn(f.low.value), code: f.code.value.trim() };
    let undo = null;
    if (id) {
      const it = d.items.find((x) => x.id === id);
      undo = it ? Object.assign({}, it) : null;
      Object.assign(it, obj);
    } else {
      const added = Object.assign({ id: 'i' + Date.now().toString().slice(-6) }, obj);
      d.items.push(added);
      undo = { remove: added.id };
    }
    /* read-only after the trial: the row must not stay on the screen pretending it was saved */
    if (!E.save()) {
      if (undo && undo.remove) d.items = d.items.filter((x) => x.id !== undo.remove);
      else if (undo) Object.assign(d.items.find((x) => x.id === id), undo);
      return;
    }
    M.closeModal(); toast(tr('saved')); window.SEERA.go('items');
  }

  /* ================= POS ================= */
  function viewSell() {
    const d = db(), st = S();
    const cart = st.cart || [];
    const sub = cart.reduce((s, l) => s + l.price * l.qty, 0);
    const disc = +st.discount || 0;
    const total = Math.max(0, sub - disc);
    const q = (st.itemQ || '').toLowerCase();
    const list = (d.items || []).filter((i) => !q || (i.name || '').toLowerCase().includes(q) || (i.code || '').toLowerCase().includes(q));
    return `
      <div class="page-head"><div><h2 class="page-title">${esc(tr('nav_sell'))}</h2>
        <div class="page-sub">${esc(dtFull(today()))}${E.AUTH.seesMoney() ? ` · ${esc(tr('i_sales_today'))}: ${money((d.invoices || []).filter((i) => i.date === iso(today())).reduce((s, i) => s + i.total, 0))}` : ''}</div></div></div>
      <div class="pos">
        <div class="card pos-items">
          <div class="toolbar"><label class="search big">${I.search}<input id="iq" value="${esc(st.itemQ)}" placeholder="${esc(tr('i_scan_hint'))}" /></label></div>
          <div class="pos-grid">${list.length ? list.map((i) => `<button class="pos-tile ${i.stock <= 0 ? 'out' : ''}" data-addcart="${i.id}" ${i.stock <= 0 ? 'disabled' : ''}>
            <span class="pos-name">${esc(i.name)}</span><span class="pos-price num">${money(i.price)}</span>
            <span class="pos-stock num">${i.stock} ${esc(tr('i_units'))}</span></button>`).join('') : window.SEERA.emptyBox(tr('noData'), '', 'box')}</div>
        </div>
        <div class="card pos-cart">
          <div class="card-head"><div><h3 class="card-title">${esc(tr('i_cart'))}</h3><div class="card-sub">${esc(E.plural('item', cart.length))}</div></div>
            <div class="spacer"></div>${cart.length ? `<button class="btn ghost sm" data-clear>${I.x}<span>${esc(tr('reset'))}</span></button>` : ''}</div>
          <div class="card-body">
            ${cart.length ? `<div class="cart-list">${cart.map((l, idx) => `<div class="cart-row">
              <div style="flex:1;min-width:0"><div class="cell-strong">${esc(l.name)}</div><div class="cell-muted num">${money(l.price)} × ${l.qty}</div></div>
              <div class="qty"><button data-qty="${idx}:-1">−</button><b class="num">${l.qty}</b><button data-qty="${idx}:1">+</button></div>
              <div class="cell-strong num">${money(l.price * l.qty)}</div></div>`).join('')}</div>`
        : window.SEERA.emptyBox(tr('i_empty_cart'), '', 'cash')}
          </div>
          <div class="cart-foot">
            <div class="row"><span>${esc(tr('total'))}</span><b class="num">${money(sub)}</b></div>
            <div class="row"><span>${esc(tr('i_discount'))}</span><input id="disc" inputmode="numeric" value="${disc}" /></div>
            <div class="row total"><span>${esc(tr('i_total'))}</span><b class="num">${money(total)}</b></div>
            <button class="btn wide" data-checkout ${cart.length ? '' : 'disabled'}>${I.check}<span>${esc(tr('i_checkout'))}</span></button>
          </div>
        </div>
      </div>`;
  }
  function checkout() {
    const d = db(), st = S();
    const cart = st.cart || [];
    if (!cart.length) return;
    const sub = cart.reduce((s, l) => s + l.price * l.qty, 0);
    const disc = +st.discount || 0;
    const total = Math.max(0, sub - disc);
    M.openModal(`
      ${M.mHead(tr('i_checkout'), `${E.plural('item', cart.length)} — ${money(total)}`)}
      <div class="modal-body"><form id="coform">
        <div class="field"><label>${esc(tr('method'))}</label><select name="method">${METHODS.map((k) => `<option value="${k}">${esc(tr('m_' + k))}</option>`).join('')}</select></div>
        <div class="field"><label>${esc(tr('i_customer'))} (${esc(tr('optional'))})</label><input name="customer" /></div>
        <div class="field"><label>${esc(tr('amount'))}</label><input name="paid" inputmode="numeric" value="${total}" /><div class="hint">${esc(tr('i_change'))}: <span id="chg">0</span></div></div>
      </form></div>
      ${M.mFoot('data-docheckout', tr('confirm'))}`);
    const paid = $('#coform input[name=paid]');
    const chg = $('#chg');
    const upd = () => { chg.textContent = money(Math.max(0, (E.parseMoney(paid.value) || 0) - total)); };
    paid.oninput = upd; upd();
  }
  function doCheckout() {
    /* the first real sale wipes the sample book; the catalogue and the cart survive, so the sale
       the owner is in the middle of still goes through, into his own numbers */
    if (db().settings && db().settings.sample) E.clearSample();
    const d = db(), st = S(), f = $('#coform');
    const cart = st.cart || [];
    const sub = cart.reduce((s, l) => s + l.price * l.qty, 0);
    const disc = +st.discount || 0;
    const total = Math.max(0, sub - disc);
    const paid = E.parseMoney(f.paid.value); if (isNaN(paid) || paid <= 0) { toast(tr('amount_positive'), true); return; }
    const paidAmt = paid || total;
    const no = 'INV-' + String(1000 + (d.invoices || []).length + 1);
    const inv = { id: 'v' + Date.now().toString().slice(-7), no, date: iso(today()), ts: Date.now(), items: cart.map((l) => ({ id: l.id, name: l.name, qty: l.qty, price: l.price })), sub, discount: disc, total, method: f.method.value, customer: f.customer.value.trim(), paid: paidAmt, change: Math.max(0, paidAmt - total) };
    d.invoices = d.invoices || []; d.invoices.push(inv);
    const wasStock = cart.map((l) => { const it = d.items.find((x) => x.id === l.id); return [l.id, it ? it.stock : null]; });
    cart.forEach((l) => { const it = d.items.find((x) => x.id === l.id); if (it) it.stock = Math.max(0, it.stock - l.qty); });
    st.cart = []; st.discount = 0;
    if (!E.save()) {
      /* no phantom invoice: take the row back, put the stock back, and keep the cart */
      d.invoices.pop();
      wasStock.forEach(([iid, q]) => { const it = d.items.find((x) => x.id === iid); if (it && q != null) it.stock = q; });
      st.cart = cart; return;
    }
    E.log('sale', no + ' ' + total); M.closeModal();
    toast(`${tr('saved')} — ${no} · ${money(total)}`);
    window.SEERA.go('sell');
    setTimeout(() => invModal(inv.id), 150);
  }
  /* the ledger's real count and total sit in the header; the list under it is one page of 20,
     labelled with what it is, and a more control adds the next 20 */
  function viewInvoices() {
    const d = db(), st = S();
    /* cashier boundary: a staff session reads today's invoices, not the shop's history */
    const staffInv = !E.AUTH.seesMoney();
    const list = (d.invoices || []).filter((i) => !staffInv || String(i.date).slice(0, 10) === iso(today())).slice().sort((a, b) => (b.ts || 0) - (a.ts || 0));
    const total = list.reduce((s, i) => s + i.total, 0);
    const shown = Math.min(st.invShow || 20, list.length);
    const page = list.slice(0, shown);
    const rest = list.length - shown;
    return `
      <div class="page-head"><div><h2 class="page-title">${esc(tr('i_invoices'))}</h2>
        <div class="page-sub">${E.plural('invoice', list.length)}${E.AUTH.seesMoney() ? ` · ${esc(tr('total'))} ${money(total)}` : ''}</div></div>
        <div class="spacer"></div>${staffInv ? '' : `<button class="btn ghost" data-exportcsv="invoices">${I.download}<span>${esc(tr('exportCsv'))}</span></button>`}</div>
      <div class="card">${list.length ? `<div class="list-label">${esc(tr('inv_latest').replace('{n}', String(shown)))}</div>
        <div class="table-wrap"><table><thead><tr><th>${esc(tr('i_invoice'))}</th><th>${esc(tr('date'))}</th><th>${esc(tr('i_customer'))}</th><th>${esc(tr('method'))}</th><th>${esc(tr('total'))}</th><th></th></tr></thead><tbody>
        ${page.map((i) => `<tr><td class="num cell-strong">${esc(i.no)}</td><td class="num">${esc(dtFull(i.date))}</td>
          <td>${esc(i.customer || '—')}</td><td><span class="pill neutral">${esc(E.methodName(i.method || 'cash'))}</span></td>
          <td class="cell-strong num">${money(i.total)}</td>
          <td><div class="row-actions"><button class="btn ghost sm mini" data-inv="${i.id}">${I.print}</button></div></td></tr>`).join('')}
        </tbody></table></div>
        ${rest ? `<div class="more-row"><button class="btn ghost" data-invmore="1">${I.plus}<span>${esc(tr('inv_more'))}</span></button>
          <span class="cell-muted">${esc(E.plural('invoice', rest))}</span></div>` : ''}`
        : window.SEERA.emptyBox(tr('i_no_invoices'), '', 'receipt')}</div>`;
  }
  function invModal(id) {
    const d = db(), i = (d.invoices || []).find((x) => x.id === id); if (!i) return;
    M.openModal(`
      ${M.mHead(tr('i_invoice'))}
      <div class="modal-body"><div class="receipt" id="receipt">
        <div class="rc-head"><div><div class="rc-biz">${esc(d.settings.name)}</div><div class="muted">${esc(d.settings.address || '')} · ${esc(d.settings.phone || '')}</div>${d.settings.taxNo ? `<div class="muted rc-tax">${esc(tr('s_tax_no'))}: ${esc(d.settings.taxNo)}</div>` : ''}</div>
          <div class="rc-no num">${esc(i.no)}</div></div>
        <hr/><div class="row"><span>${esc(tr('date'))}</span><span class="num">${esc(dtFull(i.date))}</span></div>
        ${i.customer ? `<div class="row"><span>${esc(tr('i_customer'))}</span><span>${esc(i.customer)}</span></div>` : ''}
        <hr/>
        <table class="rc-table"><thead><tr><th>${esc(tr('i_item'))}</th><th>${esc(tr('qty'))}</th><th>${esc(tr('amount'))}</th></tr></thead><tbody>
          ${i.items.map((l) => `<tr><td>${esc(l.name)}</td><td class="num">${l.qty}</td><td class="num">${money(l.price * l.qty)}</td></tr>`).join('')}
        </tbody></table>
        <hr/>
        <div class="row"><span>${esc(tr('i_subtotal'))}</span><span class="num">${money(i.sub)}</span></div>
        ${i.discount ? `<div class="row"><span>${esc(tr('i_discount'))}</span><span class="num">−${money(i.discount)}</span></div>` : ''}
        <div class="row total"><span>${esc(tr('i_total'))}</span><span class="num">${money(i.total)}</span></div>
        <div class="row"><span>${esc(tr('method'))}</span><span>${esc(E.methodName(i.method || 'cash'))}</span></div>
        ${E.vatLabel() ? `<div class="row"><span>${esc(tr('s_vat'))}</span><span>${esc(E.vatLabel())}</span></div>` : ''}
        ${(() => { const v = E.vatAmount(i.total); return v ? `<div class="row"><span>${esc(tr('vat_amount'))} ${v.rate}%</span><span class="num">${money(v.amount)}</span></div>` : ''; })()}
        <div class="rc-foot muted">${esc(tr('powered'))}</div>
      </div></div>
      ${M.mFoot('data-printnow', tr('print'))}`);
  }

  /* ================= REPORTS ================= */
  function viewReports() {
    const d = db(), month = S().month || iso(today()).slice(0, 7);
    const ms = new Date(month + '-01T00:00:00'), me = E.monthEnd(ms);
    const rev = revOf(ms, me), exp = E.expensesBetween(ms, me), net = rev - exp;
    const newM = d.members.filter((m) => String(m.start).slice(0, 7) === month).length;
    const expired = d.members.filter((m) => String(m.end).slice(0, 7) === month && E.statusOf(m) === 'expired').length;
    const visits = d.attendance.filter((a) => a.date >= iso(ms) && a.date <= iso(me)).length;
    /* a payment or a sale can carry the method as a key (cash) or as the shop's own words (كاش);
       one resolver for both, so a month's rows and its by-method table are the same set */
    const keyOfInv = (i) => E.methodKeyOf(i);
    const methods = METHODS.map((k) => ({ k, v: V === 'store' ? (d.invoices || []).filter((i) => i.date >= iso(ms) && i.date <= iso(me) && keyOfInv(i) === k).reduce((s, i) => s + i.total, 0) : d.payments.filter((p) => !p.void && p.date >= iso(ms) && p.date <= iso(me) && E.methodKeyOf(p) === k).reduce((s, p) => s + p.amount, 0) })).filter((x) => x.v);
    const cats = ['rent', 'salary', 'util', 'tools', 'maint', 'marketing', 'other'].map((c) => ({ k: c, v: d.expenses.filter((x) => x.date >= iso(ms) && x.date <= iso(me) && x.category === c).reduce((s, x) => s + x.amount, 0) })).filter((x) => x.v);
    return `
      <div class="page-head"><div><h2 class="page-title">${esc(tr('r_title'))}</h2><div class="page-sub">${esc(tr('r_summary'))} — ${esc(mon(ms))} ${ms.getFullYear()}</div></div>
        <div class="spacer"></div><div class="datefield"><div class="df-text" data-repmonth style="cursor:pointer">${esc(mon(ms))} ${ms.getFullYear()}</div><input class="df-native" type="month" id="repMonth" value="${esc(month)}" /></div>
        <button class="btn ghost" data-exportcsv="report">${I.download}<span>${esc(tr('exportCsv'))}</span></button>
        <button class="btn" data-printreport>${I.print}<span>${esc(tr('r_print'))}</span></button></div>
      <div class="kpis k4">
        ${window.SEERA.kpi(tr('r_revenue'), money(rev), null, null, 'cash')}
        ${window.SEERA.kpi(tr('r_expenses'), money(exp), null, null, 'wallet')}
        ${window.SEERA.kpi(tr('r_net'), `<span class="num ${net < 0 ? 'neg' : ''}">${money(net)}</span>`, null, null, 'chart')}
        ${window.SEERA.kpi(tr(V === 'store' ? 's_new_customers' : 'r_new'), String(newM), V === 'store' ? null : `${E.plural('ended', expired)}`, 'flat', 'users')}
      </div>
      <div class="grid-2">
        ${window.SEERA.card(tr('r_by_method'), `${esc(mon(ms))} ${ms.getFullYear()}`, `<div class="table-wrap"><table><thead><tr><th>${esc(tr('method'))}</th><th>${esc(tr('amount'))}</th><th>${esc(tr('count'))}</th></tr></thead><tbody>
          ${methods.map((x) => `<tr><td>${esc(tr('m_' + x.k))}</td><td class="cell-strong num">${money(x.v)}</td><td class="num cell-muted">${Math.round((x.v / (rev || 1)) * 100)}%</td></tr>`).join('') || `<tr><td colspan="3" class="cell-muted">${esc(tr('noData'))}</td></tr>`}
          <tr class="sum"><td>${esc(tr('total'))}</td><td class="cell-strong num">${money(rev)}</td><td></td></tr></tbody></table></div>`)}
        ${window.SEERA.card(tr('r_by_category'), `${esc(mon(ms))} ${ms.getFullYear()}`, `<div class="table-wrap"><table><thead><tr><th>${esc(tr('x_category'))}</th><th>${esc(tr('amount'))}</th><th>${esc(tr('count'))}</th></tr></thead><tbody>
          ${cats.map((x) => `<tr><td>${esc(tr('x_cat_' + x.k))}</td><td class="cell-strong num">${money(x.v)}</td><td class="num cell-muted">${Math.round((x.v / (exp || 1)) * 100)}%</td></tr>`).join('') || `<tr><td colspan="3" class="cell-muted">${esc(tr('noData'))}</td></tr>`}
          <tr class="sum"><td>${esc(tr('total'))}</td><td class="cell-strong num">${money(exp)}</td><td></td></tr></tbody></table></div>`)}
      </div>
      ${window.SEERA.card(tr('r_pnl'), `${esc(mon(ms))} ${ms.getFullYear()}`, `<div class="pnl">
        <div class="row"><span>${esc(tr('r_revenue'))}</span><b class="num">${money(rev)}</b></div>
        <div class="row"><span>${esc(tr('r_expenses'))}</span><b class="num neg">−${money(exp)}</b></div>
        <div class="row total"><span>${esc(tr('r_net'))}</span><b class="num ${net < 0 ? 'neg' : 'pos'}">${money(net)}</b></div>
        <div class="row"><span>${esc(tr(V === 'store' ? 's_sales_moves' : 'r_attendance'))}</span><b class="num">${visits}</b></div>
        <div class="row"><span>${esc(tr(V === 'store' ? 's_new_customers' : 'r_new'))}</span><b class="num">${newM}</b></div>
        <div class="pnl-note">${esc(tr('s_vat'))}: ${esc(E.vatLabel())}</div>
      </div>`)}`;
  }

  /* A price that cannot change is a price that gets worked around: the owner adds a second plan
     with the new price, and every member on the old one is stranded there. Editing in place keeps
     the plan's id, so the members stay on it and only what happens next moves. */
  function planEditModal(pid) {
    const d = db(), p = (d.plans || []).find((x) => x.id === pid);
    if (!p) return;
    const on = d.members.filter((m) => m.planId === p.id).length;
    const ENTK = V === 'clinic' ? 'patient' : V === 'store' ? 'customer' : 'member';
    const months = !!p.months;
    M.openModal(`
      ${M.mHead(`${tr('s_plan_edit')} — ${p.name}`, E.plural(ENTK, on))}
      <div class="modal-body"><form id="pform" novalidate>
        <div class="field"><label>${esc(tr('name'))}</label><input name="name" value="${esc(p.name)}" /></div>
        <div class="grid-form">
          <div class="field"><label>${esc(tr('s_plan_days'))}</label>
            <div class="row-wrap"><input name="period" inputmode="numeric" class="num" value="${months ? p.months : (p.days || 30)}" style="max-width:110px" />
              <select name="unit" style="max-width:140px">
                <option value="months" ${months ? 'selected' : ''}>${esc(tr('s_plan_unit_months'))}</option>
                <option value="days" ${months ? '' : 'selected'}>${esc(tr('s_plan_unit_days'))}</option>
              </select></div></div>
          <div class="field"><label>${esc(tr('s_plan_price'))}</label><input name="price" inputmode="numeric" class="num" value="${p.price}" /></div>
        </div>
        ${V === 'store' ? '' : `<div class="hint">${esc(tr('s_plan_edit_hint'))}</div>`}
      </form></div>
      ${M.mFoot(`data-doplan-save="${p.id}"`, tr('save'))}`);
  }

  function doPlanSave(pid) {
    const d = db(), p = (d.plans || []).find((x) => x.id === pid), f = $('#pform');
    if (!p || !f) return;
    const name = f.name.value.trim();
    const period = parseInt(String(f.period.value).replace(/[^\d]/g, ''), 10);
    const price = E.parseMoney(f.price.value);
    if (name.length < 2) { toast(tr('required') + ': ' + tr('name'), true); return; }
    if (!(period >= 1) || period > 1200) { toast(tr('required') + ': ' + tr('s_plan_days'), true); return; }
    if (isNaN(price) || price < 0) { toast(tr('amount_positive'), true); return; }
    const was = p.price;
    p.name = name; p.price = price;
    if (f.unit.value === 'months') { p.months = period; delete p.days; } else { p.days = period; delete p.months; }
    E.log('plan', name + ' ' + was + ' -> ' + price);
    E.save(); M.closeModal(); toast(tr('saved')); window.SEERA.go(window.SEERA.view);
  }

  /* ================= SETTINGS ================= */
  function viewSettings() {
    const d = db(), s = d.settings;
    return `
      <div class="page-head"><div><h2 class="page-title">${esc(tr('s_title'))}</h2><div class="page-sub">${esc(s.name)}</div></div></div>
      <div class="grid-2">
        <div class="card"><div class="card-head"><h3 class="card-title">${esc(tr('s_business'))}</h3></div><div class="card-body">
          <form id="sform">
            <div class="field"><label>${esc(tr('name'))}</label><input name="name" value="${esc(s.name)}" /></div>
            <div class="grid-form">
              <div class="field"><label>${esc(tr('phone'))}</label><input name="phone" value="${esc(s.phone || '')}" /></div>
              <div class="field"><label>${esc(tr('address'))}</label><input name="address" value="${esc(s.address || '')}" /></div>
            </div>
            <div class="field"><label>${esc(tr('s_tax_no'))}</label><input name="taxNo" inputmode="numeric" placeholder="${esc(tr('s_tax_no_ph'))}" value="${esc(s.taxNo || '')}" />
              <div class="hint">${esc(tr('s_tax_no_hint'))}</div></div>
            <button class="btn" type="button" data-savesettings>${I.check}<span>${esc(tr('save'))}</span></button>
          </form>
        </div></div>
        <div class="card"><div class="card-head"><h3 class="card-title">${esc(tr('s_role'))}</h3></div><div class="card-body">
          <div class="cell-muted" style="font-size:13px">${esc((E.AUTH.current() || {}).name || '')} · <b>${esc(tr('auth_role_' + (((E.AUTH.current() || {}).role) || 'admin')))}</b></div>
          <div class="hint" style="margin-top:10px">${esc(tr('s_role_hint'))}</div>
          <div class="hr"></div>
          <div class="field" style="max-width:260px;margin-top:12px"><label>${esc(tr('s_lang'))}</label>
            <select id="langSel">${Object.keys(window.SEERA_I18N || {}).map((c) => `<option value="${esc(c)}" ${c === E.LANG ? 'selected' : ''}>${esc((window.SEERA_LOCALE_NAMES || {})[c] || c)}</option>`).join('')}</select>
          </div>
          <div class="field" style="max-width:260px;margin-top:10px"><label>${esc(tr('s_country'))}</label>
            <select id="countrySel">${Object.keys(window.SEERA_COUNTRIES || {}).filter((c) => c !== '_note').map((c) => { const m = window.SEERA_COUNTRIES[c]; const nm = E.IS_AR ? m.name_ar : (E.LANG === 'fr' ? m.name_fr : m.name_en); return `<option value="${esc(c)}" ${c === E.COUNTRY ? 'selected' : ''}>${esc(nm || c)} (${esc(m.currency)})</option>`; }).join('')}</select>
            <div class="hint">${esc(tr('s_country_hint'))}</div>
          </div>
        </div></div>
      </div>
      ${window.SEERA.card(tr('s_licence'), '', `
        <div class="cell-muted" style="font-size:13px;line-height:1.7">${esc(E.LIC.state === 'licensed' ? tr('s_licence_active').replace('{biz}', E.LIC.biz || '') : (E.LIC.left > 0 ? tr('s_licence_trial').replace('{n}', String(E.LIC.left)) : tr('s_licence_expired')))}</div>
        <div class="hint" style="margin-top:4px">${esc(tr('s_licence_hint'))}</div>
        <div class="grid-form" style="grid-template-columns:minmax(0,420px) auto;margin-top:12px;align-items:end;gap:10px">
          <div class="field" style="margin:0"><label>${esc(tr('s_licence_key'))}</label><input id="licKey" autocomplete="off" placeholder="${esc(tr('s_licence_key_ph'))}" value="${esc((s.licence && s.licence.key) || '')}" /></div>
          <button class="btn" type="button" data-lic-activate>${esc(tr('s_licence_enter'))}</button>
        </div>
      `)}
      ${window.SEERA.card(tr('s_currency'), tr('s_currency_hint'), `
        <div class="grid-form" style="grid-template-columns:repeat(3,minmax(0,1fr))">
          <div class="field"><label>${esc(tr('s_cur_symbol'))}</label><input id="cur-sym" value="${esc(E.curCfg().symbol)}" style="max-width:160px" /></div>
          <div class="field"><label>${esc(tr('s_cur_side'))}</label><div class="segmented" id="cur-side">
            <button type="button" data-cur-side="after" class="${((s.cur && s.cur.before) ? false : true) ? 'on' : ''}">${esc(tr('s_cur_after'))}</button>
            <button type="button" data-cur-side="before" class="${(s.cur && s.cur.before) ? 'on' : ''}">${esc(tr('s_cur_before'))}</button>
          </div></div>
          <div class="field"><label>${esc(tr('s_cur_dec'))}</label><div class="segmented" id="cur-dec">
            <button type="button" data-cur-dec="0" class="${((s.cur && Number(s.cur.dec)) ? false : true) ? 'on' : ''}">0</button>
            <button type="button" data-cur-dec="2" class="${(s.cur && Number(s.cur.dec)) ? 'on' : ''}">2</button>
          </div></div>
        </div>
        <div class="hint" style="margin:6px 0 12px">${esc(tr('s_cur_preview'))}: <b class="num" id="curPrev">${esc(money(1640))}</b></div>
        <div class="hr"></div>
        <div class="grid-form" style="grid-template-columns:repeat(3,minmax(0,1fr))">
          <div class="field vat-field"><label>${esc(tr('s_vat'))}</label><div class="segmented vat" id="vat-on">
            <button type="button" data-vat-on="1" class="${E.vatCfg().on ? 'on' : ''}">${esc(tr('s_vat_on'))}</button>
            <button type="button" data-vat-on="0" class="${E.vatCfg().on ? '' : 'on'}">${esc(tr('vat_excl'))}</button>
          </div></div>
          <div class="field"><label>${esc(tr('s_vat_rate'))}</label><input id="vat-rate" class="num" value="${esc(String(E.vatCfg().rate || 0))}" style="max-width:110px" /></div>
        </div>
        <div class="hint">${esc(tr('s_vat_hint'))}</div>
        <button class="btn" type="button" data-savecur>${I.check}<span>${esc(tr('save'))}</span></button>`)}
      ${window.SEERA.card(tr('s_plans'), '', `<div class="table-wrap"><table><thead><tr><th>${esc(tr('name'))}</th><th>${esc(tr('s_plan_days'))}</th><th>${esc(tr('s_plan_price'))}</th><th>${esc(tr('count'))}</th><th></th></tr></thead><tbody>
        ${d.plans.map((p) => `<tr><td class="cell-strong">${esc(p.name)}</td><td class="num">${esc(E.planLabel(p))}</td><td class="num">${money(p.price)}</td>
          <td class="num cell-muted">${d.members.filter((m) => m.planId === p.id).length}</td>
          <td><div class="row-actions"><button class="btn ghost sm mini" data-plan-edit="${p.id}" title="${esc(tr('s_plan_edit'))}">${I.edit}</button><button class="btn ghost sm mini" data-plan-del="${p.id}">${I.trash}</button></div></td></tr>`).join('')}
        </tbody></table></div>
        <div class="plan-add"><input id="np-name" placeholder="${esc(tr('name'))}" /><input id="np-days" inputmode="numeric" placeholder="${esc(tr('s_plan_days'))} (${esc(tr((d.plans || []).some((x) => x.months) ? 's_plan_unit_months' : 's_plan_unit_days'))})" style="max-width:120px" />
          <input id="np-price" inputmode="numeric" placeholder="${esc(tr('s_plan_price'))}" style="max-width:120px" />
          <button class="btn sm" data-plan-add>${I.plus}<span>${esc(tr('s_add_plan'))}</span></button></div>`)}
      ${window.SEERA.card(tr('s_users'), tr('s_users_hint'), `<div class="table-wrap"><table><thead><tr><th>${esc(tr('name'))}</th><th>${esc(tr('role'))}</th><th>${esc(tr('date'))}</th><th></th></tr></thead><tbody>
        ${(d.users || []).map((u) => `<tr><td class="cell-strong">${esc(u.name)}</td>
          <td><span class="pill ${u.role === 'admin' ? 'ok' : 'neutral'}"><i></i>${esc(tr('auth_role_' + u.role))}</span></td>
          <td class="num cell-muted">${esc(u.created || '')}</td>
          <td><div class="row-actions">${u.id === (E.AUTH.current() || {}).id ? '' : `<button class="btn ghost sm mini danger" data-user-del="${u.id}">${I.trash}</button>`}</div></td></tr>`).join('')}
        </tbody></table></div>
        <div class="plan-add"><input id="nu-name" placeholder="${esc(tr('auth_user'))}" /><input id="nu-pass" type="password" placeholder="${esc(tr('auth_pass'))}" />
          <button class="btn sm" data-user-add>${I.plus}<span>${esc(tr('s_add_user'))}</span></button></div>`)}
      ${window.SEERA.card(tr('s_data'), tr('s_backup_hint'), `<div class="row-wrap">
        <button class="btn ghost" data-export>${I.download}<span>${esc(tr('s_backup'))}</span></button>
        <button class="btn ghost" data-import>${I.upload}<span>${esc(tr('s_restore'))}</span></button>
        <button class="btn ghost" data-undo-import>${I.clock}<span>${esc(tr('s_undo'))}</span></button>
        <input type="file" id="impFile" accept="application/json" hidden />
        <span class="cell-muted" style="font-size:12.5px">${esc(tr('s_restore_hint'))}</span>
      </div>`)}
      <div class="card danger-zone"><div class="card-head"><div><h3 class="card-title">${esc(tr('s_danger'))}</h3><div class="card-sub">${esc(tr('s_danger_hint'))}</div></div>
        <div class="spacer"></div><button class="btn danger" data-reset>${I.alert}<span>${esc(tr('s_reset'))}</span></button></div></div>`;
  }

  /* ================= EXPORT / IMPORT ================= */
  /* wiping the demo data is the last thing an owner can do and there is no undo: it asks in the
     app's own dialog, says what goes, and the way out is رجوع */
  function resetAsk() {
    M.openModal(`
      ${M.mHead(tr('s_reset'), tr('s_danger'))}
      <div class="modal-body">
        <div class="alert bad" style="margin-bottom:12px">${esc(tr('s_danger_hint'))}</div>
        <div class="cell-muted" style="font-size:12.5px">${esc(tr('s_reset_ask'))}</div>
      </div>
      <div class="modal-foot">
        <button class="btn ghost danger" data-reset-do>${I.alert}<span>${esc(tr('s_reset'))}</span></button>
        <button class="btn" data-close>${esc(tr('back'))}</button>
      </div>`);
  }
  function doReset() {
    localStorage.removeItem('seera:' + E.KIND + ':v2');
    localStorage.removeItem('seera:' + E.KIND + ':pre-import');
    location.reload();
  }

  function exportCSV(kind) {
    /* the export is the books: a staff session has no export at all, whatever asks for it */
    if (!E.AUTH.seesMoney()) { toast(tr('b_closed'), true); return; }
    const d = db();
    let rows = [];
    if (kind === 'members') {
      rows = [[tr('name'), tr('phone'), tr('code'), tr('e_col_plan'), tr('e_col_end'), tr('status'), tr('p_debt')]]
        .concat(window.SEERA_VIEWS.members && [] || []);
      rows = [[tr('name'), tr('phone'), tr('code'), tr('e_col_plan'), tr('e_col_end'), tr('status'), tr('p_debt')]];
      (function () {
        const list = window.SEERA.state;
        d.members.forEach((m) => rows.push([m.name, m.phone, m.code || '', E.planOf(m).name, m.end, E.statusText(E.statusOf(m)), E.dueOf(m.id)]));
      })();
    } else if (kind === 'renewals') {
      rows = [[tr('name'), tr('phone'), tr('e_col_end'), tr('rq_bucket'), tr('p_debt'), tr('status')]];
      d.members.forEach((m) => {
        if (m.active === false) return;
        const left = E.dayDiff(E.today(), E.pd(m.end));
        const b = left < 0 ? tr('rq_b_expired') : left <= 7 ? tr('rq_b_soon') : tr('rq_b_paid');
        rows.push([m.name, m.phone, m.end, b, E.dueOf(m.id), E.statusText(E.statusOf(m))]);
      });
    } else if (kind === 'payments') {
      rows = [[tr('date'), tr('name'), tr('notes'), tr('method'), tr('p_expected'), tr('amount')]];
      d.payments.filter((p) => !p.void).forEach((p) => { const m = d.members.find((x) => x.id === p.memberId); rows.push([p.date, m ? m.name : '', p.kind || '', tr('m_' + E.methodKeyOf(p)), p.expected || p.amount, p.amount]); });
    } else if (kind === 'expenses') {
      rows = [[tr('date'), tr('x_category'), tr('notes'), tr('amount')]];
      (d.expenses || []).forEach((x) => rows.push([x.date, tr('x_cat_' + x.category), x.note || '', x.amount]));
    } else if (kind === 'items') {
      rows = [[tr('i_item'), tr('code'), tr('i_cost'), tr('i_price'), tr('i_stock')]];
      (d.items || []).forEach((i) => rows.push([i.name, i.code || '', i.cost || 0, i.price, i.stock]));
    } else if (kind === 'invoices') {
      rows = [[tr('i_invoice'), tr('date'), tr('i_customer'), tr('method'), tr('total')]];
      (d.invoices || []).forEach((i) => rows.push([i.no, i.date, i.customer || '', E.methodName(i.method || 'cash'), i.total]));
    } else if (kind === 'attendance') {
      rows = [[tr('date'), tr('time'), tr('name'), tr('phone')]];
      d.attendance.slice().sort((a, b) => (a.date < b.date ? 1 : -1)).forEach((a) => { const m = d.members.find((x) => x.id === a.memberId); rows.push([a.date, a.time, m ? m.name : '', m ? m.phone : '']); });
    } else if (kind === 'report') {
      const month = window.SEERA.state.month || iso(today()).slice(0, 7);
      const ms = new Date(month + '-01T00:00:00'), me = E.monthEnd(ms);
      rows = [[tr('r_title'), month], [tr('r_revenue'), revOf(ms, me)], [tr('r_expenses'), E.expensesBetween(ms, me)], [tr('r_net'), revOf(ms, me) - E.expensesBetween(ms, me)], [tr('r_new'), d.members.filter((m) => String(m.start).slice(0, 7) === month).length]];
    }
    E.download(`seera-${kind}-${iso(today())}.csv`, E.csv(rows), 'text/csv;charset=utf-8');
    toast(tr('exportCsv') + ' ✓');
  }
  function doImport(file) {
    const fr = new FileReader();
    fr.onload = () => {
      let obj = null;
      try { obj = JSON.parse(fr.result); } catch (e) { obj = null; }
      const okShape = obj && typeof obj === 'object' && Array.isArray(obj.members) && Array.isArray(obj.payments) && obj.settings && typeof obj.settings === 'object';
      if (!okShape) { toast(tr('s_badfile'), true); return; }   /* nothing is written on a bad file */
      /* A backup is stamped with the app it came from; refuse a cross-app restore. */
      const fromKind = obj.meta && obj.meta.kind;
      if (fromKind && fromKind !== E.KIND) { toast(tr('s_wrongapp') + ': ' + fromKind + ' -> ' + E.KIND, true); return; }
      if (!confirm(tr('s_restore_confirm'))) return;
      /* keep the current data so a bad import can be undone */
      try { localStorage.setItem('seera:' + E.KIND + ':pre-import', JSON.stringify(E.db)); } catch (e) {}
      const next = Object.assign(E.seed(), obj);
      next.meta = { version: 2, kind: E.KIND, createdAt: (obj.meta && obj.meta.createdAt) || iso(today()), imported: new Date().toISOString() };
      E.db = next; E.save(next);
      toast(tr('s_imported'));
      setTimeout(() => location.reload(), 700);
    };
    fr.readAsText(file);
  }

  Object.assign(window.SEERA_VIEWS, { items: viewItems, sell: viewSell, invoices: viewInvoices, reports: viewReports, settings: viewSettings });
  Object.assign(window.SEERA_MODALS, { itemModal, doItem, checkout, doCheckout, invModal, exportCSV, doImport, resetAsk, doReset, planEditModal, doPlanSave });
})();
