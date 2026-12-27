/* Seera views part 4: billing (dues, failed payments, aging), leads pipeline, contracts with
   signature, plan change with proration, member messages. Gym-first, usable by any vertical. */
(function () {
  const E = window.SeeraEngine;
  const { $, $$, esc, money, num, dt, dtFull, iso, today, addDays, dayDiff, initials, I, toast, tr } = E;
  const db = () => E.db;
  const S = () => window.SEERA.state;
  const M = window.SEERA_MODALS;

  /* ================= BILLING ================= */
  function dueList(days) {
    const t = today();
    return db().members.filter((m) => ['active', 'expiring', 'expired'].includes(E.statusOf(m)))
      .map((m) => ({ m, left: dayDiff(t, new Date(m.end)) }))
      .filter((x) => x.left <= days)
      .sort((a, b) => a.left - b.left);
  }
  function viewBilling() {
    /* not in ALLOW.staff today, but a screen that computes revenue must never be one list edit
       away from showing it to a staff session */
    if (!E.AUTH.seesMoney()) return window.SEERA.emptyBox(tr('b_closed'), '', 'lock');
    const d = db(), st = S(), tab = st.billTab || 'due';
    const due = dueList(14);
    const overdue = d.members.map((m) => ({ m, due: E.dueOf(m.id), age: E.agingOf(m) })).filter((x) => x.due > 0)
      .sort((a, b) => (b.age && b.age !== 'current' ? 1 : 0) - (a.age && a.age !== 'current' ? 1 : 0) || b.due - a.due);
    const failed = d.payments.filter((p) => p.failed);
    const ms = E.monthStart(today()), me = E.monthEnd(today());
    const collected = E.revenueBetween(ms, me);
    const expected = due.reduce((s, x) => s + E.priceFor(x.m), 0);
    const buckets = { 'current': 0, '1-30': 0, '30-60': 0, '60+': 0 };
    overdue.forEach((x) => { buckets[x.age || 'current'] += x.due; });
    const tabs = [['due', tr('b_due')], ['overdue', tr('b_overdue')], ['failed', tr('b_failed')]];
    return `
      <div class="page-head"><div><h2 class="page-title">${esc(tr('b_title'))}</h2>
        <div class="page-sub">${due.length} ${esc(tr('b_due_sub'))} · ${money(expected)} ${esc(tr('b_expected'))}</div></div>
        <div class="spacer"></div>
        <button class="btn ghost" data-exportcsv="billing">${I.download}<span>${esc(tr('exportCsv'))}</span></button>
        <button class="btn" data-bill-run>${I.cash}<span>${esc(tr('b_generate'))}</span></button></div>
      <div class="kpis k4">
        ${window.SEERA.kpi(tr('b_due'), `<span class="num">${due.filter((x) => x.left <= 7).length}</span>`, money(expected), 'flat', 'clock')}
        ${window.SEERA.kpi(tr('b_overdue'), `<span class="num neg">${money(E.overdueTotal())}</span>`, `${E.plural('debtor', overdue.filter((x) => x.age && x.age !== 'current').length)}`, 'flat', 'alert')}
        ${window.SEERA.kpi(tr('unpaid_rest'), `<span class="num">${money(E.unpaidUpcoming())}</span>`, `${E.plural('debtor', overdue.length - overdue.filter((x) => x.age && x.age !== 'current').length)}`, 'flat', 'wallet')}
        ${window.SEERA.kpi(tr('b_failed'), `<span class="num">${failed.length}</span>`, `${money(failed.reduce((s, p) => s + p.amount, 0))}`, 'flat', 'wallet')}
        ${window.SEERA.kpi(tr('b_collected'), money(collected), tr('kpi_rev'), 'up', 'cash')}
      </div>
      <div class="card">
        <div class="toolbar"><div class="segmented">${tabs.map(([k, v]) => `<button data-billtab="${k}" class="${tab === k ? 'on' : ''}">${esc(v)}</button>`).join('')}</div>
          <div class="spacer"></div>
          <div class="aging">${['1-30', '30-60', '60+'].map((k) => `<span class="age"><i></i>${esc(k)}: <b class="num">${money(buckets[k] || 0)}</b></span>`).join('')}</div>
        </div>
        ${tab === 'due' ? (due.length ? `<div class="table-wrap"><table><thead><tr><th>${esc(tr('name'))}</th><th>${esc(tr('e_col_plan'))}</th><th>${esc(tr('b_price'))}</th><th>${esc(tr('e_col_end'))}</th><th>${esc(tr('status'))}</th><th></th></tr></thead><tbody>
          ${due.map(({ m, left }) => `<tr><td>${window.SEERA.person(m.name, m.phone, m.photo)}</td>
            <td>${esc(E.planOf(m).name)}</td><td class="num">${money(E.priceFor(m))}</td>
            <td class="num">${esc(dt(m.end))}<div class="cell-muted">${left < 0 ? `${Math.abs(left)} ${esc(tr('late_days'))}` : `${esc(E.plural('day', left))}`}</div></td>
            <td>${window.SEERA.pill(E.statusOf(m))}</td>
            <td><div class="row-actions"><button class="btn sm mini" data-renew="${m.id}">${esc(tr('e_renew'))}</button>
              <button class="btn ghost sm mini" data-msg="${m.id}">${I.bell}</button></div></td></tr>`).join('')}
          </tbody></table></div>` : window.SEERA.emptyBox(tr('all_good'), tr('b_due_sub'), 'check'))
        : tab === 'overdue' ? (overdue.length ? `<div class="table-wrap"><table><thead><tr><th>${esc(tr('name'))}</th><th>${esc(tr('phone'))}</th><th>${esc(tr('p_remaining'))}</th><th>${esc(tr('b_aging'))}</th><th></th></tr></thead><tbody>
          ${overdue.map(({ m, due: amt, age }) => `<tr><td>${window.SEERA.person(m.name, m.code, m.photo)}</td><td class="num cell-muted">${esc(m.phone)}</td>
            <td class="cell-strong num neg">${money(amt)}</td><td><span class="pill ${age === '60+' ? 'bad' : age === 'current' ? 'neutral' : 'warn'}"><i></i>${esc(age || 'current')}</span></td>
            <td><div class="row-actions"><button class="btn sm mini" data-collect="${m.id}">${esc(tr('p_collect'))}</button>
              <button class="btn ghost sm mini" data-msg="${m.id}">${I.bell}</button></div></td></tr>`).join('')}
          </tbody></table></div>` : window.SEERA.emptyBox(tr('all_good'), '', 'cash'))
        : (failed.length ? `<div class="table-wrap"><table><thead><tr><th>${esc(tr('date'))}</th><th>${esc(tr('name'))}</th><th>${esc(tr('amount'))}</th><th>${esc(tr('notes'))}</th><th></th></tr></thead><tbody>
          ${failed.map((p) => { const m = d.members.find((x) => x.id === p.memberId); return `<tr><td class="num">${esc(dtFull(p.date))}</td>
            <td>${m ? window.SEERA.person(m.name, m.code, m.photo) : '—'}</td><td class="num neg">${money(p.amount)}</td>
            <td class="cell-muted">${esc(p.failReason || '')}</td>
            <td><div class="row-actions">${m ? `<button class="btn sm mini" data-collect="${m.id}">${esc(tr('b_retry'))}</button>` : ''}</div></td></tr>`; }).join('')}
          </tbody></table></div>` : window.SEERA.emptyBox(tr('b_no_failed'), '', 'check'))}
      </div>`;
  }

  /* ================= LEADS ================= */
  const STAGES = ['new', 'contacted', 'trial', 'joined', 'lost'];
  function viewLeads() {
    const d = db();
    const leads = d.leads || [];
    const byStage = (s) => leads.filter((l) => (l.stage || 'new') === s);
    return `
      <div class="page-head"><div><h2 class="page-title">${esc(tr('l_title'))}</h2>
        <div class="page-sub">${leads.length} ${esc(tr('l_title'))} · ${byStage('trial').length} ${esc(tr('l_trial'))} · ${byStage('joined').length} ${esc(tr('l_joined'))}</div></div>
        <div class="spacer"></div><button class="btn" data-lead-add>${I.plus}<span>${esc(tr('l_add'))}</span></button></div>
      <div class="board">${STAGES.map((s) => `<div class="col">
        <div class="col-head"><span class="dot ${s}"></span>${esc(tr('l_' + s))}<b class="num">${byStage(s).length}</b></div>
        ${byStage(s).map((l) => `<div class="lead">
          <div class="lead-top"><b>${esc(l.name)}</b><span class="cell-muted num">${esc(l.phone || '')}</span></div>
          <div class="cell-muted">${esc(tr('l_source'))}: ${esc(tr('l_src_' + (l.source || 'walkin')))}</div>
          ${l.followUp ? `<div class="lead-foot"><span class="pill ${l.followUp < iso(today()) ? 'bad' : 'neutral'}"><i></i>${esc(dt(l.followUp))}</span>
            <div class="row-actions"><button class="btn ghost sm mini" data-lead-edit="${l.id}">${I.edit}</button>
            ${s === 'joined' ? '' : `<button class="btn sm mini" data-lead-join="${l.id}">${esc(tr('l_convert'))}</button>`}</div></div>` : ''}
        </div>`).join('') || `<div class="cell-muted" style="padding:8px 2px">${esc(tr('none'))}</div>`}
      </div>`).join('')}</div>`;
  }
  function leadModal(id) {
    const l = id ? (db().leads || []).find((x) => x.id === id) : null;
    M.openModal(`
      ${M.mHead(l ? tr('edit') : tr('l_add'))}
      <div class="modal-body"><form id="lform">
        <div class="grid-form">
          <div class="field"><label>${esc(tr('name'))}</label><input name="name" value="${esc(l ? l.name : '')}" /></div>
          <div class="field"><label>${esc(tr('phone'))}</label><input name="phone" value="${esc(l ? l.phone || '' : '')}" /></div>
        </div>
        <div class="grid-form">
          <div class="field"><label>${esc(tr('l_stage'))}</label><select name="stage">${STAGES.map((s) => `<option value="${s}" ${l && l.stage === s ? 'selected' : ''}>${esc(tr('l_' + s))}</option>`).join('')}</select></div>
          <div class="field"><label>${esc(tr('l_source'))}</label><select name="source">${['walkin', 'instagram', 'referral', 'call', 'other'].map((s) => `<option value="${s}" ${l && l.source === s ? 'selected' : ''}>${esc(tr('l_src_' + s))}</option>`).join('')}</select></div>
        </div>
        <div class="field"><label>${esc(tr('l_followup'))}</label>${M.dateField('followUp', l ? l.followUp || '' : iso(addDays(today(), 2)))}</div>
        <div class="field"><label>${esc(tr('notes'))}</label><input name="note" value="${esc(l ? l.note || '' : '')}" /></div>
      </form></div>
      ${M.mFoot(`data-dolead="${l ? l.id : ''}"`, tr('save'))}`);
    M.wireDateFields($('#lform'));
  }
  function doLead(id) {
    const d = db(), f = $('#lform');
    const obj = { name: f.name.value.trim() || '—', phone: f.phone.value.trim(), stage: f.stage.value, source: f.source.value, followUp: f.followUp.value, note: f.note.value.trim() };
    d.leads = d.leads || [];
    if (id) Object.assign(d.leads.find((x) => x.id === id), obj);
    else d.leads.push(Object.assign({ id: 'l' + Date.now().toString().slice(-6), created: iso(today()) }, obj));
    E.save(); M.closeModal(); toast(tr('saved')); window.SEERA.go('leads');
  }

  /* ================= CONTRACT + SIGNATURE ================= */
  function contractModal(id) {
    const d = db(), m = d.members.find((x) => x.id === id); if (!m) return;
    const signed = m.contract && m.contract.signed;
    M.openModal(`
      ${M.mHead(tr('ct_title'), tr('ct_sub'))}
      <div class="modal-body">
        <div class="contract" id="contractDoc">
          <h4>${esc(d.settings.name)}</h4>
          <div class="muted">${esc(d.settings.address || '')} · ${esc(d.settings.phone || '')}</div>
          <hr/>
          <div class="row"><span>${esc(tr('name'))}</span><b>${esc(m.name)}</b></div>
          <div class="row"><span>${esc(tr('code'))}</span><b class="num">${esc(m.code || '')}</b></div>
          <div class="row"><span>${esc(tr('e_col_plan'))}</span><b>${esc(E.planOf(m).name)} — ${money(E.priceFor(m))}</b></div>
          <div class="row"><span>${esc(tr('ct_from'))}</span><b class="num">${esc(dtFull(m.start))}</b></div>
          <div class="row"><span>${esc(tr('ct_to'))}</span><b class="num">${esc(dtFull(m.end))}</b></div>
          <hr/>
          <ol class="terms">${(tr('ct_terms') || '').split('|').map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
          <div class="sign-row">
            <div><div class="cell-muted">${esc(tr('ct_signature'))}</div>
              <canvas id="sigpad" width="420" height="120"></canvas>
              <div class="cell-muted" id="sigHint">${esc(tr('ct_sign_hint'))}</div></div>
            <div style="text-align:end"><div class="cell-muted">${esc(tr('date'))}</div><b class="num">${esc(signed ? dtFull(m.contract.at) : dtFull(today()))}</b></div>
          </div>
        </div>
      </div>
      ${M.mFoot(`data-dosign="${m.id}"`, signed ? tr('ct_resign') : tr('ct_sign'), `<button class="btn ghost" data-ctprint>${esc(tr('print'))}</button>`)}`);
    const c = $('#sigpad');
    if (!c) return;
    const ctx = c.getContext('2d');
    ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--text') || '#111';
    let drawing = false;
    const pos = (e) => { const r = c.getBoundingClientRect(); const t = e.touches ? e.touches[0] : e; return { x: (t.clientX - r.left) * (c.width / r.width), y: (t.clientY - r.top) * (c.height / r.height) }; };
    const start = (e) => { drawing = true; const p = pos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); e.preventDefault(); };
    const move = (e) => { if (!drawing) return; const p = pos(e); ctx.lineTo(p.x, p.y); ctx.stroke(); e.preventDefault(); };
    const end = () => { drawing = false; };
    c.addEventListener('mousedown', start); c.addEventListener('mousemove', move); window.addEventListener('mouseup', end);
    c.addEventListener('touchstart', start, { passive: false }); c.addEventListener('touchmove', move, { passive: false }); c.addEventListener('touchend', end);
    c._hasInk = () => { const px = ctx.getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < px.length; i += 4) if (px[i] > 0) return true; return false; };
  }
  function doSign(id) {
    const d = db(), m = d.members.find((x) => x.id === id), c = $('#sigpad');
    if (!m) return;
    const ink = c && c._hasInk && c._hasInk();
    m.contract = { signed: true, at: iso(today()), sig: ink ? c.toDataURL('image/png') : '' };
    E.log('contract', m.name); E.save(); M.closeModal(); toast(tr('ct_signed')); window.SEERA.go(window.SEERA.view);
  }

  /* ================= PLAN CHANGE ================= */
  function planChangeModal(id) {
    const d = db(), m = d.members.find((x) => x.id === id); if (!m) return;
    const cur = E.planOf(m);
    const leftDays = Math.max(0, dayDiff(today(), new Date(m.end)));
    M.openModal(`
      ${M.mHead(`${tr('pc_title')} — ${m.name}`, tr('pc_sub'))}
      <div class="modal-body"><form id="pcform">
        <div class="mini-card">${window.SEERA.person(m.name, m.phone, m.photo)}<div class="spacer"></div>
          <div style="text-align:end"><div class="cell-muted">${esc(cur.name)}</div><div class="cell-strong num">${money(E.priceFor(m))}</div>
          <div class="cell-muted">${leftDays === 0 ? esc(tr('ends_today')) : `${esc(E.plural('day', leftDays))} ${esc(tr('left_days'))}`}</div></div></div>
        <div class="grid-form">
          <div class="field"><label>${esc(tr('pc_new'))}</label><select name="planId">${d.plans.map((p) => `<option value="${p.id}" ${m.planId === p.id ? 'selected' : ''}>${esc(p.name)} — ${money(p.price)}</option>`).join('')}</select></div>
          <div class="field"><label>${esc(tr('pc_start'))}</label>${M.dateField('start', iso(today()))}</div>
        </div>
        <div class="grid-form">
          <div class="field"><label>${esc(tr('pc_discount'))}</label>
            <div class="row-wrap"><select name="dtype" style="max-width:120px"><option value="">${esc(tr('none'))}</option><option value="pct" ${m.discount && m.discount.type === 'pct' ? 'selected' : ''}>%</option><option value="amt" ${m.discount && m.discount.type === 'amt' ? 'selected' : ''}>${esc(E.CUR)}</option></select>
            <input name="dvalue" inputmode="numeric" value="${m.discount ? m.discount.value : ''}" style="max-width:110px" /></div></div>
          <div class="field"><label>${esc(tr('pc_credit'))}</label><input name="credit" inputmode="numeric" value="${Math.round(E.priceFor(m) * leftDays / (cur.days || 30))}" /><div class="hint">${esc(tr('pc_credit_hint'))}</div></div>
        </div>
        <div class="field"><label>${esc(tr('pc_family'))}</label><input name="group" value="${esc(m.group || '')}" placeholder="${esc(tr('pc_family_hint'))}" /></div>
      </form></div>
      ${M.mFoot(`data-dopc="${m.id}"`, tr('save'))}`);
    M.wireDateFields($('#pcform'));
  }
  function doPlanChange(id) {
    const d = db(), m = d.members.find((x) => x.id === id), f = $('#pcform');
    const plan = d.plans.find((p) => p.id === f.planId.value) || E.planOf(m);
    const start = f.start.value || iso(today());
    const credit = parseInt(String(f.credit.value).replace(/[^\d-]/g, ''), 10) || 0;
    m.planId = plan.id; m.start = start; m.end = iso(E.planEnd(start, plan)); m.active = true;
    m.discount = f.dtype.value && parseInt(f.dvalue.value, 10) ? { type: f.dtype.value, value: parseInt(f.dvalue.value, 10) } : null;
    m.group = f.group.value.trim() || null;
    if (credit) d.payments.push({ id: 'p' + Date.now().toString().slice(-7), memberId: m.id, amount: 0, expected: 0, credit, method: 'cash', methodKey: 'cash', date: iso(today()), kind: tr('pc_credit') });
    E.log('planchange', m.name + ' -> ' + plan.name); E.save(); M.closeModal(); toast(tr('saved')); window.SEERA.go('members');
  }

  /* ================= MESSAGES ================= */
  const TPL = ['renew', 'pay', 'welcome', 'winback', 'freeze'];
  function msgModal(id) {
    const d = db(), m = d.members.find((x) => x.id === id); if (!m) return;
    const fill = (t) => String(t || '')
      .replace(/{name}/g, m.name).replace(/{biz}/g, d.settings.name)
      .replace(/{end}/g, dtFull(m.end)).replace(/{due}/g, money(E.dueOf(m.id)))
      .replace(/{plan}/g, E.planOf(m).name).replace(/{phone}/g, d.settings.phone || '');
    M.openModal(`
      ${M.mHead(tr('msg_title'), m.name)}
      <div class="modal-body">
        <div class="field"><label>${esc(tr('msg_tpl'))}</label><select id="mtpl">${TPL.map((k) => `<option value="${k}">${esc(tr('msg_' + k))}</option>`).join('')}</select></div>
        <div class="field"><label>${esc(tr('msg_text'))}</label><textarea id="mtext" rows="5">${esc(fill(tr('msg_renew')))}</textarea></div>
        <div class="hint">${esc(tr('msg_hint'))}</div>
      </div>
      <div class="modal-foot">
        <button class="btn ghost" data-copymsg="${m.id}">${I.card}<span>${esc(tr('msg_copy'))}</span></button>
        <a class="btn" id="waLink" href="https://wa.me/${esc((m.phone || '').replace(/[^\d]/g, '').replace(/^0/, '20'))}" target="_blank" rel="noopener">${I.bell}<span>${esc(tr('msg_wa'))}</span></a>
        <button class="btn ghost" data-close>${esc(tr('close'))}</button>
      </div>`);
    const sel = $('#mtpl'), txt = $('#mtext');
    sel.onchange = () => { txt.value = fill(tr('msg_' + sel.value)); };
  }

  Object.assign(window.SEERA_VIEWS, { billing: viewBilling, leads: viewLeads });
  Object.assign(window.SEERA_MODALS, { leadModal, doLead, contractModal, doSign, planChangeModal, doPlanChange, msgModal, dueList });
})();
