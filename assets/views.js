/* Seera views: members, attendance, payments, classes, trainers, appointments, items, POS,
   invoices, expenses, reports, settings. One file, vertical-aware. */
(function () {
  const E = window.SeeraEngine;
  const { $, $$, esc, money, num, dt, dtFull, wd, wdLong, mon, iso, today, addDays, dayDiff, initials, I, toast, tr, WEEK } = E;
  const V = E.VERT;
  const db = () => E.db;
  const S = () => window.SEERA.state;
  const ENT = () => (V === 'clinic' ? tr('nav_patients') : V === 'store' ? tr('nav_customers') : tr('nav_members'));
  const ENTK = V === 'clinic' ? 'patient' : V === 'store' ? 'customer' : 'member';
  const METHODS = ['cash', 'wallet', 'instapay', 'card'];

  /* ---------- modal plumbing ---------- */
  function openModal(html, wide) {
    const ov = $('#overlay'), mo = $('#modal');
    mo.className = 'modal' + (wide ? ' wide' : '');
    mo.innerHTML = html;
    ov.classList.add('open');
    const first = mo.querySelector('input:not([type=hidden]),select,textarea');
    if (first) setTimeout(() => first.focus(), 70);
  }
  const closeModal = () => $('#overlay').classList.remove('open');
  const mHead = (title, sub) => `<div class="modal-head"><div><h3>${esc(title)}</h3>${sub ? `<div class="card-sub">${esc(sub)}</div>` : ''}</div><button class="x-btn" data-close>${I.x}</button></div>`;
  const mFoot = (primary, label, extra) => `<div class="modal-foot">${extra || ''}<button class="btn" ${primary}>${I.check}<span>${esc(label)}</span></button><button class="btn ghost" data-close>${esc(tr('cancel'))}</button></div>`;

  /* A date field that always reads dd/mm/yyyy in the Arabic build. The native
     input is still there (hidden) so the browser's own calendar does the picking,
     and it keeps the form's name so the rest of the code is unchanged. */
  const dmy = (v) => {
    const m = String(v || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? `${m[3]}/${m[2]}/${m[1]}` : '';
  };
  const toIso = (t) => {
    const m = String(t || '').trim().match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})$/);
    if (!m) return '';
    const y = m[3].length === 2 ? '20' + m[3] : m[3];
    const d = new Date(+y, +m[2] - 1, +m[1]);
    if (isNaN(d.getTime()) || +m[2] < 1 || +m[2] > 12 || +m[1] < 1 || +m[1] > 31) return '';
    return iso(d);
  };
  function dateField(name, value, attrs) {
    const v = value || iso(today());
    return `<div class="datefield" data-df="${name}">
      <input type="text" class="df-text" inputmode="numeric" placeholder="${esc(tr('date_ph'))}" value="${esc(dmy(v))}" autocomplete="off" ${attrs || ''} />
      <button type="button" class="df-btn" aria-label="${esc(tr('date'))}">${I.cal}</button>
      <input type="date" name="${name}" class="df-native" value="${esc(v)}" tabindex="-1" aria-hidden="true" />
    </div>`;
  }
  function wireDateFields(scope) {
    $$('.datefield', scope || document).forEach((box) => {
      const txt = box.querySelector('.df-text'), nat = box.querySelector('.df-native'), btn = box.querySelector('.df-btn');
      if (!txt || !nat) return;
      txt.oninput = () => { const v = toIso(txt.value); if (v) { nat.value = v; txt.classList.remove('bad'); if (nat.onchange) nat.onchange(); } else txt.classList.toggle('bad', txt.value.length >= 6); };
      txt.onblur = () => { const v = toIso(txt.value); if (v) txt.value = dmy(v); };
      if (btn) btn.onclick = () => { try { nat.showPicker ? nat.showPicker() : nat.focus(); } catch (e) { nat.focus(); } };
      nat.onchange = () => { txt.value = dmy(nat.value); };
    });
  }

  function readPhoto(file, cb) {
    const fr = new FileReader();
    fr.onload = () => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas'), s = 200 / Math.max(img.width, img.height);
        c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        cb(c.toDataURL('image/jpeg', 0.82));
      };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  }

  /* ================= MEMBERS / PATIENTS ================= */
  const pastDue = (m) => E.dueOf(m.id) > 0 && E.dayDiff(E.pd(m.end), E.today()) > 0;
  function filtered() {
    const st = S(), d = db();
    let rows = d.members.slice();
    const q = E.norm(st.q);
    if (q) rows = rows.filter((m) => E.norm(m.name).includes(q) || String(m.phone || '').includes(q) || E.norm(m.code).includes(q));
    if (st.filter === 'active') rows = rows.filter((m) => ['active', 'expiring'].includes(E.statusOf(m)));
    else if (st.filter === 'expiring') rows = rows.filter((m) => E.statusOf(m) === 'expiring');
    else if (st.filter === 'expired') rows = rows.filter((m) => E.statusOf(m) === 'expired');
    else if (st.filter === 'stopped') rows = rows.filter((m) => E.statusOf(m) === 'stopped');
    else if (st.filter === 'debt') rows = rows.filter((m) => pastDue(m));
    if (st.sort === 'name') rows.sort((a, b) => String(a.name).localeCompare(String(b.name)));
    else if (st.sort === 'balance') rows.sort((a, b) => E.dueOf(b.id) - E.dueOf(a.id));
    else rows.sort((a, b) => {
      const ea = E.statusOf(a) === 'expired' ? 1 : 0, eb = E.statusOf(b) === 'expired' ? 1 : 0;
      if (ea !== eb) return ea - eb;
      return ea ? new Date(b.end) - new Date(a.end) : new Date(a.end) - new Date(b.end);
    });
    return rows;
  }

  const lateWord = (n) => E.plural('debtor', n);
  function viewMembers() {
    const st = S(), rows = filtered();
    const pages = Math.max(1, Math.ceil(rows.length / st.per));
    st.page = Math.min(st.page, pages);
    const slice = rows.slice((st.page - 1) * st.per, st.page * st.per);
    const filters = [['all', tr('all')], ['active', tr('status_active')], ['expiring', tr('status_expiring')], ['expired', tr('status_expired')], ['stopped', tr('status_stopped')], ['debt', tr('b_overdue')]];
    return `
      <div class="page-head">
        <div><h2 class="page-title">${esc(ENT())}</h2>
          <div class="page-sub">${st.q && !rows.length
            ? esc(`${tr('e_no_results')} «${st.q}»`) + ' · ' + esc(E.plural(ENTK, db().members.length)) + ' ' + esc(tr('in_all'))
            : esc(E.plural(ENTK, rows.length)) + ' · ' + esc(tr('status_expiring')) + ': ' + esc(E.plural(ENTK, E.expiringCount())) + ' · ' + esc(lateWord(db().members.filter(pastDue).length)) + ' · ' + esc(tr('unpaid_rest')) + ': ' + esc(E.plural(ENTK, db().members.filter((m) => E.dueOf(m.id) > 0 && !pastDue(m)).length))}</div></div>
        <div class="spacer"></div>
        ${V === 'gym' ? `<button class="btn" data-go="scan">${I.card}<span>${esc(tr('sc_scan'))}</span></button>` : ''}
        <button class="btn ghost" data-exportcsv="members">${I.download}<span>${esc(tr('exportCsv'))}</span></button>
        <button class="btn" data-act="add">${I.plus}<span>${esc(tr('e_new'))} ${esc(ENT())}</span></button>
      </div>
      ${V === 'gym' ? `<div class="card" style="margin-bottom:14px"><div class="card-body" style="display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap">
        <div class="field" style="flex:1;min-width:220px;margin:0"><label>${esc(tr('cd_claim'))}</label>
          <input id="cardSerial" placeholder="${esc(tr('cd_claim_ph'))}" autocomplete="off" /></div>
        <button class="btn ghost" type="button" data-card-claim>${I.card}<span>${esc(tr('cd_claim'))}</span></button>
        <div class="hint" style="flex-basis:100%">${esc(tr('cd_claim_hint'))}</div>
      </div></div>` : ''}
      <div class="card">
        <div class="toolbar">
          <label class="search">${I.search}<input id="mq" value="${esc(st.q)}" placeholder="${esc(tr('e_search_ph'))}" /></label>
          <div class="segmented" id="mfilter">${filters.map(([k, v]) => `<button data-filter="${k}" class="${st.filter === k ? 'on' : ''}">${esc(v)}</button>`).join('')}</div>
          <div class="spacer"></div>
          <button class="btn ghost sm" data-sort="${st.sort === 'end' ? 'name' : st.sort === 'name' ? 'balance' : 'end'}">${I.filter}<span>${esc(tr('sortBy'))}: ${esc(st.sort === 'end' ? tr('e_col_end') : st.sort === 'name' ? tr('name') : tr('p_debt'))}</span></button>
        </div>
        ${slice.length ? `<div class="table-wrap memberstack"><table>
          <thead><tr><th>${esc(tr('name'))}</th><th>${esc(tr('code'))}</th><th>${esc(tr('e_col_plan'))}</th><th>${esc(tr('e_col_end'))}</th><th>${esc(tr('status'))}</th><th>${esc(tr('p_debt'))}</th><th></th></tr></thead>
          <tbody>${slice.map((m) => {
            const s = E.statusOf(m), left = dayDiff(today(), new Date(m.end)), due = E.dueOf(m.id);
            return `<tr>
              <td>${window.SEERA.person(m.name, m.phone, m.photo)}</td>
              <td class="num cell-muted">${esc(m.code || '')}</td>
              <td class="mplan"><div class="cell-strong"><span class="mlbl">${esc(tr('e_col_plan'))}</span>${esc(E.planOf(m).name)}</div><div class="cell-muted num"><span class="mlbl">${esc(tr('s_plan_price'))}</span>${money(E.planOf(m).price)}</div></td>
              <td class="num"><span class="mlbl">${esc(tr('e_col_end'))}</span>${esc(dt(m.end))}<div class="cell-muted">${left === 0 ? esc(tr('ends_today')) : `<span class="mlbl">${esc(left < 0 ? tr('late_days') : tr('d_left'))}</span>${esc(E.plural('day', Math.abs(left)))}`}</div></td>
              <td>${window.SEERA.pill(s)}</td>
              <td class="num ${due ? (pastDue(m) ? 'neg cell-strong' : 'cell-strong') : 'cell-muted'}">${due ? `<span class="mlbl">${esc(tr('p_debt'))}</span>` + money(due) + (pastDue(m) ? '' : ` <span class="cell-muted" style="font-weight:600">${esc(tr('unpaid_rest'))}</span>`) : ''}</td>
              <td><div class="row-actions">
                <button class="btn sm mini" data-renew="${m.id}">${esc(tr('e_renew'))}</button>
                <button class="btn ghost sm mini" data-card="${m.id}" title="${esc(tr('e_card'))}">${I.card}</button>
                <button class="btn ghost sm mini" data-freeze="${m.id}" title="${esc(tr('e_freeze'))}">${I.pause}</button>
                <button class="btn ghost sm mini" data-contract="${m.id}" title="${esc(tr('ct_title'))}">${I.lock}</button>
                <button class="btn ghost sm mini" data-planchange="${m.id}" title="${esc(tr('pc_title'))}">${I.up}</button>
                <button class="btn ghost sm mini" data-msg="${m.id}" title="${esc(tr('msg_title'))}">${I.bell}</button>
                <button class="btn ghost sm mini" data-edit="${m.id}" title="${esc(tr('edit'))}">${I.edit}</button>
                <button class="btn ghost sm mini danger" data-del="${m.id}" title="${esc(tr('delete'))}">${I.trash}</button>
              </div></td></tr>`;
          }).join('')}</tbody></table></div>
          <div class="pager"><span>${(st.page - 1) * st.per + 1}–${Math.min(rows.length, st.page * st.per)} ${esc(tr('of'))} ${rows.length}</span><div class="spacer"></div>
            <button class="btn ghost sm" data-page="${st.page - 1}" ${st.page === 1 ? 'disabled' : ''}>${esc(tr('prev'))}</button>
            <span class="num">${st.page} / ${pages}</span>
            <button class="btn ghost sm" data-page="${st.page + 1}" ${st.page === pages ? 'disabled' : ''}>${esc(tr('next'))}</button>
          </div>`
        : window.SEERA.emptyBox(tr('e_no_results'), tr('e_no_results_sub'), 'users')}
      </div>`;
  }

  function memberModal(id, opts) {
    const d = db(), m = id ? d.members.find((x) => x.id === id) : null;
    const preSerial = (opts && opts.serial) || '';
    openModal(`
      ${mHead(m ? `${tr('e_edit')} — ${m.name}` : `${tr('e_new')} ${ENT()}`)}
      <div class="modal-body"><form id="mform" novalidate>
        <div class="grid-form">
          <div class="field" id="f-name"><label>${esc(tr('f_name'))}</label><input name="name" value="${esc(m ? m.name : '')}" /><div class="err">${esc(tr('valid_name'))}</div></div>
          <div class="field" id="f-phone"><label>${esc(tr('f_phone'))}</label><input name="phone" inputmode="numeric" value="${esc(m ? m.phone : '')}" placeholder="01xxxxxxxxx" /><div class="err">${esc(tr('valid_phone'))}</div></div>
        </div>
        <div class="grid-form">
          <div class="field"><label>${esc(tr('f_plan'))}</label><select name="planId">${d.plans.map((p) => `<option value="${p.id}" ${m && m.planId === p.id ? 'selected' : ''}>${esc(p.name)} — ${money(p.price)}</option>`).join('')}</select></div>
          <div class="field"><label>${esc(tr('f_start'))}</label>${dateField('start', m ? m.start : iso(today()))}<div class="hint" id="startHint">${esc(dtFull(m ? m.start : today()))}</div></div>
        </div>
        ${m ? '' : `<div class="grid-form">
          <div class="field"><label>${esc(tr('pay_amount'))}</label><input name="paid" inputmode="numeric" value="0" /><div class="hint">${esc(tr('pay_first_hint'))}</div></div>
          <div class="field"><label>${esc(tr('method'))}</label><select name="method">${METHODS.map((k) => `<option value="${k}">${esc(tr('m_' + k))}</option>`).join('')}</select></div>
        </div>`}
        <div class="grid-form">
          <div class="field"><label>${esc(tr('f_code'))}</label><input name="code" value="${esc(m ? m.code || '' : preSerial)}" ${preSerial ? 'readonly' : ''} />
            ${preSerial ? `<div class="hint">${esc(tr('cd_attached'))}</div>` : ''}</div>
          <div class="field"><label>${esc(tr('f_photo'))}</label>
            <div class="photo-row"><div class="avatar lg" id="phPrev">${m && m.photo ? `<img src="${m.photo}" alt="">` : esc(initials(m ? m.name : '?'))}</div>
            <label class="file-btn">${esc(tr('upload'))}<input type="file" name="photo" accept="image/*" /></label>
            <span class="file-name" id="phName"></span><input type="hidden" name="photoData" value="${esc(m && m.photo ? m.photo : '')}" /></div>
          </div>
        </div>
        <div class="preview" id="mpreview"></div>
        <div class="field"><label>${esc(tr('f_notes'))}</label><input name="notes" value="${esc(m ? m.notes || '' : '')}" /></div>
      </form></div>
      ${mFoot(`data-save="${m ? m.id : ''}"`, m ? tr('save') : tr('add'))}`);
    const f = $('#mform');
    wireDateFields($('#mform'));
    const pv2 = $('#mpreview');
    const updPrev = () => {
      const pl = d.plans.find((x) => x.id === f.planId.value) || d.plans[0];
      const st = f.start.value || iso(today());
      if (pv2) pv2.innerHTML = `<div class="row"><span>${esc(tr('b_new_end'))}</span><b class="num">${esc(dtFull(E.planEnd(st, pl)))}</b></div>
        <div class="row"><span>${esc(tr('pay_expected'))}</span><b class="num">${money(pl.price)}</b></div>`;
    };
    if (f.planId) f.planId.onchange = updPrev;
    if (f.start) f.start.onchange = updPrev;
    updPrev();
    const sd = $('#mform input[name=start]'), sh = $('#startHint');
    if (sd && sh) sd.onchange = () => { sh.textContent = sd.value ? dtFull(sd.value) : ''; };
    const pf = $('#mform input[name=photo]');
    if (pf) pf.onchange = () => {
      const f = pf.files[0]; if (!f) return;
      const nm = $('#phName'); if (nm) nm.textContent = f.name;
      readPhoto(f, (url) => { $('#mform input[name=photoData]').value = url; $('#phPrev').innerHTML = `<img src="${url}" alt="">`; });
    };
  }

  function saveMember(id) {
    /* the sample business goes the moment a real record is created */
    if (db().settings && db().settings.sample) E.clearSample();
    const d = db(), f = $('#mform');
    const name = f.name.value.trim(), phone = f.phone.value.trim();
    const okName = name.length >= 3, okPhone = /^01\d{9}$/.test(phone) || /^\+?\d{9,15}$/.test(phone);
    $('#f-name').classList.toggle('invalid', !okName);
    $('#f-phone').classList.toggle('invalid', !okPhone);
    if (!okName || !okPhone) { toast(tr('required') + ': ' + (!okName ? tr('f_name') : tr('f_phone')), true); return; }
    const plan = d.plans.find((p) => p.id === f.planId.value) || d.plans[0];
    const start = f.start.value || iso(today());
    const end = iso(E.planEnd(start, plan));
    const code = f.code.value.trim() || ((E.APP.codePrefix || 'GM') + '-' + (1040 + d.members.length));
    const photo = f.photoData.value || '';
    if (id) {
      const m = d.members.find((x) => x.id === id);
      Object.assign(m, { name, phone, planId: plan.id, start, end, notes: f.notes.value.trim(), code, photo });
      E.log('edit', name); toast(tr('e_saved'));
    } else {
      const nid = 'm' + Date.now().toString().slice(-7);
      const paid = E.parseMoney(f.paid.value); if (isNaN(paid) || paid < 0) { toast(tr('amount_positive'), true); return; }
      d.members.push({ id: nid, name, phone, planId: plan.id, start, end, notes: f.notes.value.trim(), code, photo, active: true, frozen: [] });
      if (paid > 0) d.payments.push({ id: 'p' + Date.now().toString().slice(-7), memberId: nid, planId: plan.id, amount: Math.min(paid, E.priceFor({ planId: plan.id })), expected: E.priceFor({ planId: plan.id }), method: f.method.value, methodKey: f.method.value, date: iso(today()), kind: tr('kindSub') + ' ' + plan.name });
      else d.payments.push({ id: 'p' + Date.now().toString().slice(-7), memberId: nid, planId: plan.id, amount: 0, expected: E.priceFor({ planId: plan.id }), method: f.method.value, methodKey: f.method.value, date: iso(today()), kind: tr('kindSub') + ' ' + plan.name });
      const card = E.cardFind(code);
      if (card && card.status === 'unused') {
        const r = E.cardClaim(code, nid);
        if (r.ok) toast(tr('cd_bound') + ' ' + code);
      } else if (card && card.status !== 'unused') {
        toast(tr('cd_taken').replace('{who}', (d.members.find((x) => x.id === card.memberId) || {}).name || '—'), true);
        return;
      }
      E.log('add', name); toast(tr('e_added'));
    }
    E.save(); closeModal(); window.SEERA.go(window.SEERA.view);
  }

  function renewModal(id) {
    const d = db(), m = d.members.find((x) => x.id === id); if (!m) return;
    const plan = E.planOf(m);
    openModal(`
      ${mHead(`${tr('renew_title')} — ${m.name}`)}
      <div class="modal-body">
        <div class="mini-card">${window.SEERA.person(m.name, m.phone, m.photo)}
          <div class="spacer"></div><div style="text-align:end"><div class="cell-muted">${esc(tr('e_col_end'))}</div><div class="cell-strong num">${esc(dtFull(m.end))}</div></div></div>
        <form id="rform">
          <div class="field"><label>${esc(tr('f_plan'))}</label><select name="planId">${d.plans.map((p) => `<option value="${p.id}" ${m.planId === p.id ? 'selected' : ''}>${esc(p.name)} — ${money(p.price)}</option>`).join('')}</select></div>
          <div class="grid-form">
            <div class="field"><label>${esc(tr('pay_expected'))}</label><input name="expected" inputmode="numeric" value="${plan.price}" /></div>
            <div class="field"><label>${esc(tr('pay_amount'))}</label><input name="amount" inputmode="numeric" value="${plan.price}" /><div class="hint">${esc(tr('pay_partial_hint'))}</div></div>
          </div>
          <div class="field"><label>${esc(tr('method'))}</label><div class="radio-row">${METHODS.map((k, i) => `<label><input type="radio" name="method" value="${k}" ${i === 0 ? 'checked' : ''}/> ${esc(tr('m_' + k))}</label>`).join('')}</div></div>
          <div class="preview" id="rpreview"></div>
        </form>
      </div>
      ${mFoot(`data-dorenew="${m.id}"`, tr('e_renew'))}`);
    const f = $('#rform'), pv = $('#rpreview');
    const chosen = () => d.plans.find((p) => p.id === f.planId.value) || plan;
    /* what this member last paid for this plan: the newest payment that names it. Newer rows carry
       the plan id; older ones carry the plan's name inside their kind, which is how they were written. */
    const lastPaidFor = (plan2) => {
      const rows = d.payments.filter((p) => p.memberId === m.id && !p.void && (p.expected || 0) > 0
        && (p.planId ? p.planId === plan2.id : String(p.kind || '').indexOf(plan2.name) >= 0))
        .sort((a, b) => (String(a.date) < String(b.date) ? 1 : -1));
      return rows.length ? rows[0].expected : null;
    };
    /* the preview date is the date the save writes: same months-aware planEnd, so a
       gym plan sold in months never shows a dash while the stored end date is right */
    const upd = () => {
      const plan2 = chosen();
      const exp2 = E.parseMoney(f.expected.value) || 0;
      const amt2 = E.parseMoney(f.amount.value) || 0;
      const base2 = new Date(m.end) > today() ? new Date(m.end) : today();
      const was = lastPaidFor(plan2);
      pv.innerHTML = `<div class="row"><span>${esc(tr('b_new_end'))}</span><b class="num">${esc(dtFull(E.planEnd(base2, plan2)))}</b></div>
        <div class="row"><span>${esc(tr('p_remaining'))}</span><b class="num ${exp2 - amt2 > 0 ? 'neg' : 'pos'}">${money(Math.max(0, exp2 - amt2))}</b></div>
        ${was != null && was !== plan2.price ? `<div class="row"><span class="cell-muted">${esc(tr('renew_price_moved').replace('{was}', money(was)).replace('{now}', money(plan2.price)))}</span></div>` : ''}`;
    };
    /* money follows the plan on screen: picking another plan rewrites both fields to that
       plan's price, so a renewal can never bank the price of the plan being replaced */
    const resync = () => { const plan2 = chosen(); f.expected.value = plan2.price; f.amount.value = plan2.price; upd(); };
    if (f.planId) f.planId.addEventListener('change', resync);
    ['expected', 'amount'].forEach((k) => { if (f[k]) { f[k].addEventListener('input', upd); f[k].addEventListener('change', upd); } });
    upd();
  }

  function doRenew(id) {
    const d = db(), m = d.members.find((x) => x.id === id); if (!m) return;
    const f = $('#rform');
    const plan = d.plans.find((p) => p.id === f.planId.value) || E.planOf(m);
    const expTyped = E.parseMoney(f.expected.value);
    const expected = isNaN(expTyped) || expTyped < 0 ? plan.price : expTyped;
    const amount = E.parseMoney(f.amount.value);
    if (isNaN(amount) || amount < 0) { toast(tr('amount_positive'), true); return; }
    const method = (f.querySelector('input[name=method]:checked') || {}).value || 'cash';
    const base = new Date(m.end) > today() ? new Date(m.end) : today();
    m.end = iso(E.planEnd(base, plan)); m.planId = plan.id; m.active = true;
    d.payments.push({ id: 'p' + Date.now().toString().slice(-7), memberId: m.id, planId: plan.id, amount: isNaN(amount) ? expected : amount, expected, method, methodKey: method, date: iso(today()), kind: tr('kindRenew') + ' ' + plan.name });
    E.log('renew', m.name); E.save(); closeModal();
    toast(`${tr('renew_done')} ${dtFull(m.end)}`);
    window.SEERA.go(window.SEERA.view);
  }

  function freezeModal(id) {
    const d = db(), m = d.members.find((x) => x.id === id); if (!m) return;
    openModal(`
      ${mHead(`${tr('freeze_title')} — ${m.name}`, tr('freeze_hint'))}
      <div class="modal-body"><form id="zform">
        <div class="field"><label>${esc(tr('freeze_days'))}</label><input name="days" inputmode="numeric" value="14" /></div>
        <div class="field"><label>${esc(tr('notes'))}</label><input name="note" placeholder="${esc(tr('optional'))}" /></div>
      </form></div>
      ${mFoot(`data-dofreeze="${m.id}"`, tr('e_freeze'))}`);
  }
  function doFreeze(id) {
    const d = db(), m = d.members.find((x) => x.id === id); if (!m) return;
    const f = $('#zform'), days = Math.max(1, parseInt(f.days.value, 10) || 0);
    const base = new Date(m.end) > today() ? new Date(m.end) : today();
    m.end = iso(addDays(base, days));
    m.freeze = { from: iso(today()), until: iso(addDays(today(), days)), days };
    (m.frozen = m.frozen || []).push({ from: iso(today()), days, note: f.note.value.trim() });
    E.log('freeze', m.name + ' +' + days); E.save(); closeModal();
    toast(`${tr('freeze_done')} ${E.plural('day', days)}`); window.SEERA.go(window.SEERA.view);
  }

  function cardModal(id) {
    const d = db(), m = d.members.find((x) => x.id === id); if (!m) return;
    openModal(`
      ${mHead(tr('card_title'), tr('card_sub'))}
      <div class="modal-body">
        <div class="idcard" id="idcard">
          <div class="idc-top"><div class="idc-logo">${esc((d.settings.name || 'S').trim()[0])}</div>
            <div><div class="idc-biz">${esc(d.settings.name)}</div><div class="idc-sub">${esc(d.settings.phone || '')}</div></div></div>
          <div class="idc-mid">
            <div class="idc-photo">${m.photo ? `<img src="${m.photo}" alt="">` : esc(initials(m.name))}</div>
            <div class="idc-info"><div class="idc-name">${esc(m.name)}</div>
              <div class="idc-line">${esc(tr('code'))}: <b class="num">${esc(m.code || '')}</b></div>
              <div class="idc-line">${esc(tr('e_col_plan'))}: <b>${esc(E.planOf(m).name)}</b></div>
              <div class="idc-line">${esc(tr('e_col_end'))}: <b class="num">${esc(dtFull(m.end))}</b></div></div>
          </div>
          <div class="idc-foot"><span class="num">${esc(d.settings.address || '')}</span><span class="idc-code num">${esc(m.code || '')}</span></div>
          <div class="idc-qr"><img alt="QR" src="${window.SeeraQR ? window.SeeraQR.dataURL(window.SeeraQR.payload(m), 5) : ''}" /><div class="idc-qr-cap">${esc(tr('sc_qr_cap'))}</div></div>
        </div>
      </div>
      ${mFoot(`data-cardprint`, tr('print'))}`);
  }

  /* ================= ATTENDANCE ================= */
  function viewAttendance() {
    const d = db(), st = S();
    const rows = d.attendance.filter((a) => a.date === iso(today())).sort((a, b) => (a.time < b.time ? 1 : -1));
    const q = E.norm(st.ciQ);
    const matches = q ? d.members.filter((m) => E.norm(m.name).includes(q) || String(m.phone || '').includes(q) || E.norm(m.code).includes(q)).slice(0, 6) : [];
    const last14 = iso(addDays(today(), -14));
    const seen = new Set(d.attendance.filter((a) => a.date >= last14).map((a) => a.memberId));
    const missed = d.members.filter((m) => ['active', 'expiring'].includes(E.statusOf(m)) && !seen.has(m.id));
    return `
      <div class="page-head"><div><h2 class="page-title">${esc(tr('a_title'))}</h2>
        <div class="page-sub">${esc(E.plural('visit', rows.length))} ${esc(tr('today'))} · ${E.activeCount()} ${esc(tr('kpi_active'))}</div></div>
        <div class="spacer"></div><span class="pill ok"><i></i>${esc(tr('inside_now'))}: ${E.insideNow()}</span>
        <button class="btn ghost" data-exportcsv="attendance">${I.download}<span>${esc(tr('exportCsv'))}</span></button></div>
      <div class="grid-2">
        <div class="card"><div class="card-head"><div><h3 class="card-title">${esc(tr('a_checkin'))}</h3><div class="card-sub">${esc(tr('a_checkin_sub'))}</div></div></div>
          <div class="card-body">
            <label class="search big">${I.search}<input id="ciq" value="${esc(st.ciQ)}" placeholder="${esc(tr('e_search_ph'))}" /></label>
            <div style="margin-top:14px">${matches.length ? matches.map((m) => {
              const done = d.attendance.some((a) => a.memberId === m.id && a.date === iso(today()));
              return `<div class="today-row">${window.SEERA.person(m.name, `${m.code || ''} · ${m.phone}`, m.photo)}
                <div class="spacer"></div>${done ? `<span class="pill ok"><i></i>${esc(tr('a_registered'))}</span>` : `<button class="btn sm" data-checkin="${m.id}">${I.check}<span>${esc(tr('a_checkin'))}</span></button>`}</div>`;
            }).join('') : `<div class="cell-muted" style="padding:10px 2px">${esc(q ? tr('a_no_match') : tr('a_search_hint'))}</div>`}</div>
          </div></div>
        <div class="card"><div class="card-head"><div><h3 class="card-title">${esc(tr('a_today'))}</h3><div class="card-sub">${esc(dtFull(today()))}</div></div>
          <div class="spacer"></div><span class="pill ok"><i></i>${rows.length}</span></div>
          <div class="card-body list-scroll">${rows.length ? rows.map((a) => {
            const m = d.members.find((x) => x.id === a.memberId);
            return `<div class="today-row">${window.SEERA.person(m ? m.name : '—', m ? E.planOf(m).name : '', m && m.photo)}
              <div class="spacer"></div><div class="cell-muted num">${esc(a.time)}${a.out ? ' → ' + esc(a.out) : ''}</div>
              ${a.out ? '' : `<button class="btn ghost sm mini" data-checkout-member="${a.memberId}">${esc(tr('co_btn'))}</button>`}</div>`;
          }).join('') : window.SEERA.emptyBox(tr('a_none_today'), tr('a_none_today_sub'), 'check')}</div></div>
      </div>
      ${window.SEERA.card(tr('a_missed'), tr('a_missed_sub'), missed.length ? `<div class="table-wrap"><table><thead><tr><th>${esc(tr('name'))}</th><th>${esc(tr('phone'))}</th><th>${esc(tr('e_col_end'))}</th><th>${esc(tr('status'))}</th><th></th></tr></thead><tbody>
        ${missed.slice(0, 12).map((m) => `<tr><td>${window.SEERA.person(m.name, m.code, m.photo)}</td><td class="num cell-muted">${esc(m.phone)}</td>
          <td class="num">${esc(dt(m.end))}</td><td>${window.SEERA.pill(E.statusOf(m))}</td>
          <td><div class="row-actions"><button class="btn sm mini" data-checkin="${m.id}">${esc(tr('a_checkin'))}</button></div></td></tr>`).join('')}
        </tbody></table></div>` : window.SEERA.emptyBox(tr('all_good'), '', 'check'))}`;
  }

  function checkin(id) {
    const d = db();
    const mem = d.members.find((x) => x.id === id);
    const blocked = E.blockReason(mem);
    if (blocked) { blockedModal(mem, blocked); return; }
    if (d.attendance.some((a) => a.memberId === id && a.date === iso(today()))) { toast(tr('a_already'), true); return; }
    const now = new Date();
    d.attendance.push({ id: E.uid('a'), memberId: id, date: iso(today()), time: E.hm(now.getHours(), now.getMinutes()) });
    const m = d.members.find((x) => x.id === id);
    E.log('checkin', m ? m.name : id); E.save(); toast(tr('a_checkin_done') + (m ? ' — ' + m.name : ''));
    S().ciQ = ''; window.SEERA.go('attendance');
  }

  /* entry refused: say why in one line and offer the one-tap fix */
  function blockedModal(m, b) {
    const why = b.code === 'frozen'
      ? tr('blk_frozen').replace('{d}', dt(E.pd(b.until)))
      : b.code === 'inactive'
        ? tr('blk_inactive')
        : tr('blk_expired').replace('{d}', dt(E.pd(b.since)));
    openModal(`${mHead(tr('blk_title'), m.name)}
      <div class="modal-body">
        <div class="alert bad" style="margin-bottom:14px"><b>${esc(tr('blk_why'))}</b> ${esc(why)}</div>
        <div class="cell-muted" style="font-size:13px">${esc(tr('blk_fix_hint'))}</div>
      </div>
      <div class="modal-foot">
        <button class="btn ghost" data-close>${esc(tr('cancel'))}</button>
        ${b.fix === 'unfreeze'
          ? `<button class="btn" data-unfreeze="${m.id}">${I.check}<span>${esc(tr('blk_unfreeze'))}</span></button>`
          : `<button class="btn" data-renew="${m.id}">${I.cash}<span>${esc(tr('blk_renew'))}</span></button>`}
      </div>`);
  }
  function checkout(id) {
    if (E.checkOut(id)) { toast(tr('co_done')); window.SEERA.go('attendance'); }
    else toast(tr('co_none'), true);
  }

  /* ================= PAYMENTS ================= */
  function viewPayments() {
    const d = db(), st = S();
    /* THE CASHIER BOUNDARY, at the data: a staff session gets today's rows and nothing older.
       No month picker, no export, no arrears list - a cashier's screen is her till, not the books. */
    const staff = !E.AUTH.seesMoney();
    const tab = staff ? 'all' : (st.payTab || 'all');
    let rows = d.payments.filter((p) => !p.void).slice().sort((a, b) => new Date(b.date) - new Date(a.date));
    if (staff) rows = rows.filter((p) => String(p.date).slice(0, 10) === iso(today()));
    if (st.payMethod !== 'all') rows = rows.filter((p) => E.methodKeyOf(p) === st.payMethod);
    if (!staff && st.payMonth !== 'all') rows = rows.filter((p) => String(p.date).slice(0, 7) === st.payMonth);
    const total = rows.reduce((s, p) => s + p.amount, 0);
    const monthRev = E.revenueBetween(E.monthStart(today()), E.monthEnd(today()));
    const debtors = E.debtors();
    /* money owed is two different numbers and the owner chases only one of them: what is already
       late, and what is merely not due yet because the member is still inside a paid period */
    const lateOf = (m) => E.dayDiff(E.pd(m.end), E.today()) > 0;
    const lateDebtors = E.lateDebtors();
    const notDueDebtors = debtors.filter(({ m }) => !lateOf(m));
    const months = Array.from(new Set(d.payments.map((p) => String(p.date).slice(0, 7)))).sort().reverse();
    return `
      <div class="page-head"><div><h2 class="page-title">${esc(tr('p_title'))}</h2>
        <div class="page-sub">${esc(E.plural('payment', rows.length))}${E.AUTH.seesMoney() ? ` · ${esc(tr('total'))} ${money(total)}` : ''}</div></div>
        <div class="spacer"></div>
        ${staff ? '' : `<button class="btn ghost" data-exportcsv="payments">${I.download}<span>${esc(tr('exportCsv'))}</span></button>`}
        <button class="btn" data-pay-add>${I.plus}<span>${esc(tr('p_add'))}</span></button></div>
      ${E.AUTH.seesMoney() ? `<div class="kpis k4">
        ${window.SEERA.kpi(tr('p_this_month'), money(monthRev), null, null, 'cash')}
        ${window.SEERA.kpi(tr('b_overdue'), `<span class="num neg">${money(E.overdueTotal())}</span>`, `${E.plural('debtor', lateDebtors.length)}`, 'flat', 'alert')}
        ${window.SEERA.kpi(tr('unpaid_rest'), `<span class="num">${money(E.unpaidUpcoming())}</span>`, `${E.plural(ENTK, notDueDebtors.length)}`, 'flat', 'wallet')}
        ${window.SEERA.kpi(tr('p_paid_total'), money(d.payments.filter((p) => !p.void).reduce((s, p) => s + p.amount, 0)), `${E.plural('payment', d.payments.filter((p) => !p.void).length)}`, 'flat', 'receipt')}
      </div>` : `<div class="kpis k1">
        ${window.SEERA.kpi(tr('today'), `<span class="num">${rows.length}</span>`, E.plural('payment', rows.length), 'flat', 'receipt')}
      </div>`}
      <div class="card">
        <div class="toolbar">
          ${staff ? '' : `<div class="segmented">${[['all', tr('p_title')], ['debt', tr('p_debt')]].map(([k, v]) => `<button data-paytab="${k}" class="${tab === k ? 'on' : ''}">${esc(v)}</button>`).join('')}</div>`}
          <div class="segmented methods">${['all'].concat(METHODS).map((k) => `<button data-pay="${k}" class="${st.payMethod === k ? 'on' : ''}">${esc(k === 'all' ? tr('all') : tr('m_' + k))}</button>`).join('')}</div>
        </div>
        ${tab === 'debt' ? (lateDebtors.length ? `<div class="table-wrap debtfit"><table><thead><tr><th>${esc(tr('name'))}</th><th>${esc(tr('phone'))}</th><th>${esc(tr('p_expected'))}</th><th>${esc(tr('p_paid'))}</th><th>${esc(tr('p_remaining'))}</th><th></th></tr></thead><tbody>
          ${lateDebtors.map(({ m, due }) => {
            /* billed and paid are the open episode, not the patient's lifetime with the clinic:
               a column that adds up three years of visits reads as a number nobody recognises */
            const open = d.payments.filter((p) => p.memberId === m.id && !p.void && (p.expected || 0) > p.amount);
            const billed = open.reduce((s, p) => s + (p.expected || 0), 0) || due;
            const paidOpen = open.reduce((s, p) => s + p.amount, 0);
            return `<tr><td>${window.SEERA.person(m.name, m.code, m.photo)}</td><td class="num cell-muted">${esc(m.phone)}</td>
            <td class="num">${money(billed)}</td>
            <td class="num">${money(paidOpen)}</td><td class="cell-strong num neg">${money(due)}<div class="cell-muted">${esc(tr('late_days'))} ${esc(E.plural('day', Math.abs(E.dayDiff(E.today(), E.pd(m.end)))))}</div></td>
            <td><div class="row-actions"><button class="btn sm mini" data-collect="${m.id}">${esc(tr('p_collect'))}</button></div></td></tr>`; }).join('')}
          </tbody></table></div>` : window.SEERA.emptyBox(tr('all_good'), tr('tbl_debts_sub'), 'cash'))
        : (rows.length ? `<div class="table-wrap fit paystack"><table><thead><tr><th>${esc(tr('date'))}</th><th>${esc(tr('name'))}</th><th>${esc(tr('notes'))}</th><th>${esc(tr('method'))}</th><th>${esc(tr('p_expected'))}</th><th>${esc(tr('amount'))}</th><th></th></tr></thead><tbody>
          ${rows.slice(0, 60).map((p) => { const m = d.members.find((x) => x.id === p.memberId); const rest = Math.max(0, (p.expected || 0) - p.amount); return `<tr>
            <td class="num">${esc(dtFull(p.date))}</td>
            <td>${m ? window.SEERA.person(m.name, m.code, m.photo) : '—'}</td>
            <td class="cell-muted">${esc(p.kind || '')}</td>
            <td><span class="pill neutral">${esc(E.methodName(E.methodKeyOf(p)))}</span></td>
            <td class="num cell-muted">${rest ? esc(tr('p_expected')) + ' ' + money(p.expected) : ''}</td>
            <td class="cell-strong num">${money(p.amount)}${rest ? `<div class="cell-muted neg">${esc(tr('p_remaining'))} ${money(rest)}</div>` : ''}</td>
            <td><div class="row-actions"><button class="btn ghost sm mini" data-print="${p.id}" title="${esc(tr('print'))}">${I.print}</button>
              <button class="btn ghost sm mini quiet" data-void="${p.id}" title="${esc(tr('p_void'))}">${I.x}</button></div></td></tr>`; }).join('')}
          </tbody></table></div>` : window.SEERA.emptyBox(tr('p_none'), tr('p_none_sub'), 'cash'))}
      </div>`;
  }

  /* a refusal the person can see where they are looking: the message under the field it is about,
     the field marked, and its text selected so the retype replaces the wrong number */
  function refuse(el, errId, msg) {
    /* the message lives under the field it is about; a second copy in the corner is noise */
    if (el) {
      el.classList.add('bad');
      try { el.focus(); el.select(); } catch (e) {}
    }
    const err = $('#' + errId);
    if (err) { err.hidden = false; err.textContent = msg; }
  }

  function payModal(memberId) {
    const d = db();
    const m = memberId ? d.members.find((x) => x.id === memberId) : null;
    openModal(`
      ${mHead(m ? `${tr('p_collect')} — ${m.name}` : tr('p_add'))}
      <div class="modal-body"><form id="pform">
        ${m ? `<div class="mini-card">${window.SEERA.person(m.name, m.phone, m.photo)}<div class="spacer"></div>
          <div style="text-align:end"><div class="cell-muted">${esc(tr('p_remaining'))}</div><div class="cell-strong num neg">${money(E.dueOf(m.id))}</div></div></div>`
      : `<div class="field"><label>${esc(tr('name'))}</label><select name="memberId">${d.members.map((x) => `<option value="${x.id}">${esc(x.name)} — ${esc(x.code || '')}</option>`).join('')}</select></div>`}
        <div class="grid-form">
          <div class="field"><label>${esc(tr('pay_amount'))}</label><input name="amount" inputmode="decimal" value="${m ? E.dueOf(m.id) : ''}" /><div class="field-err" id="perr" hidden></div></div>
          <div class="field"><label>${esc(tr('method'))}</label><select name="method">${METHODS.map((k) => `<option value="${k}">${esc(tr('m_' + k))}</option>`).join('')}</select></div>
        </div>
        <div class="field"><label>${esc(tr('notes'))}</label><input name="note" placeholder="${esc(tr('optional'))}" /></div>
      </form></div>
      ${mFoot(`data-dopay="${m ? m.id : ''}"`, tr('save'))}`);
  }
  function doPay(memberId) {
    const f = $('#pform');
    const mid = memberId || f.memberId.value;
    const amount = E.parseMoney(f.amount.value);
    if (isNaN(amount) || amount <= 0) { refuse(f.amount, 'perr', tr('amount_positive')); return; }
    const method = f.method.value;
    const note = f.note.value.trim() || tr('kindPayment');
    const due = E.dueOf(mid);
    /* an advance over the balance is legitimate, but nothing that large is saved in silence */
    if (due > 0 && amount > due) {
      window.__pay = { mid, amount, method, note };
      openModal(`
        ${mHead(tr('p_add'), money(amount))}
        <div class="modal-body">
          <div class="alert bad" style="margin-bottom:12px">${esc(tr('over_ask').replace('{due}', money(due)).replace('{amount}', money(amount)))}</div>
          <div class="cell-muted" style="font-size:12.5px">${esc(tr('over_hint'))}</div>
        </div>
        <div class="modal-foot">
          <button class="btn ghost danger" data-dopay-force>${I.check}<span>${esc(tr('p_save_anyway'))}</span></button>
          <button class="btn" data-close>${esc(tr('back'))}</button>
        </div>`);
      return;
    }
    savePay({ mid, amount, method, note });
  }
  function savePay(p) {
    const d = db();
    if (!p) return;
    d.payments.push({ id: 'p' + Date.now().toString().slice(-7), memberId: p.mid, amount: p.amount, expected: p.amount, method: p.method, methodKey: p.method, date: iso(today()), kind: p.note });
    E.log('pay', p.amount + ' ' + p.method); E.save(); closeModal();
    toast(tr('saved') + ' — ' + money(p.amount)); window.SEERA.go(window.SEERA.view);
  }

  /* voiding a payment or deleting an expense changes the month's figures and the balance,
     so it asks first - with the name and the amount - and the destructive button is the quiet one */
  function voidAsk(pid) {
    const d = db(), p = d.payments.find((x) => x.id === pid); if (!p) return;
    const m = d.members.find((x) => x.id === p.memberId);
    const who = m ? m.name : '—';
    openModal(`
      ${mHead(tr('p_void'), `${who} · ${money(p.amount)}`)}
      <div class="modal-body">
        <div class="alert bad" style="margin-bottom:12px">${esc(tr('p_void_ask').replace('{name}', who).replace('{amount}', money(p.amount)))}</div>
        <div class="mini-card" style="margin:0">${m ? window.SEERA.person(m.name, m.code, m.photo) : `<div class="cell-strong">${esc(who)}</div>`}<div class="spacer"></div>
          <div style="text-align:end"><div class="cell-muted">${esc(tr('date'))}</div><div class="num">${esc(dtFull(p.date))}</div></div></div>
        <div class="row" style="display:flex;justify-content:space-between;padding:8px 0 0"><span class="cell-muted">${esc(tr('method'))}</span><span class="cell-strong">${esc(E.methodName(E.methodKeyOf(p)))}</span></div>
        <div class="row" style="display:flex;justify-content:space-between;padding:6px 0"><span class="cell-muted">${esc(tr('amount'))}</span><span class="cell-strong num">${money(p.amount)}</span></div>
      </div>
      <div class="modal-foot">
        <button class="btn ghost danger" data-void-do="${p.id}">${I.x}<span>${esc(tr('p_void'))}</span></button>
        <button class="btn" data-close>${esc(tr('back'))}</button>
      </div>`);
  }
  function doVoid(pid) {
    const p = db().payments.find((x) => x.id === pid); if (!p) return;
    p.void = true; E.log('void', p.id); E.save(); closeModal(); toast(tr('deleted')); window.SEERA.go('payments');
  }
  function xdelAsk(xid) {
    const d = db(), x = (d.expenses || []).find((e) => e.id === xid); if (!x) return;
    const label = x.note || tr('x_cat_' + x.category);
    openModal(`
      ${mHead(tr('delete'), `${label} · ${money(x.amount)}`)}
      <div class="modal-body">
        <div class="alert bad" style="margin-bottom:12px">${esc(tr('x_del_ask').replace('{name}', label).replace('{amount}', money(x.amount)))}</div>
        <div class="row" style="display:flex;justify-content:space-between;padding:6px 0"><span class="cell-muted">${esc(tr('date'))}</span><span class="num">${esc(dtFull(x.date))}</span></div>
        <div class="row" style="display:flex;justify-content:space-between;padding:6px 0"><span class="cell-muted">${esc(tr('x_category'))}</span><span>${esc(tr('x_cat_' + x.category))}</span></div>
        <div class="row" style="display:flex;justify-content:space-between;padding:6px 0"><span class="cell-muted">${esc(tr('amount'))}</span><span class="cell-strong num">${money(x.amount)}</span></div>
      </div>
      <div class="modal-foot">
        <button class="btn ghost danger" data-xdel-do="${x.id}">${I.trash}<span>${esc(tr('delete'))}</span></button>
        <button class="btn" data-close>${esc(tr('back'))}</button>
      </div>`);
  }
  function doXdel(xid) {
    const d = db(); d.expenses = (d.expenses || []).filter((x) => x.id !== xid);
    E.save(); closeModal(); toast(tr('deleted')); window.SEERA.go('expenses');
  }

  function receiptModal(pid) {
    const d = db(), p = d.payments.find((x) => x.id === pid); if (!p) return;
    const m = d.members.find((x) => x.id === p.memberId);
    openModal(`
      ${mHead(tr('p_receipt'))}
      <div class="modal-body"><div class="receipt" id="receipt">
        <div class="rc-head"><div><div class="rc-biz">${esc(d.settings.name)}</div><div class="muted">${esc(d.settings.address || '')} · ${esc(d.settings.phone || '')}</div>${d.settings.taxNo ? `<div class="muted rc-tax">${esc(tr('s_tax_no'))}: ${esc(d.settings.taxNo)}</div>` : ''}</div>
          <div class="rc-no num">${esc(tr('p_no'))} ${esc(p.id)}</div></div>
        <hr/>
        <div class="row"><span>${esc(tr('date'))}</span><span class="num">${esc(dtFull(p.date))}</span></div>
        <div class="row"><span>${esc(ENT())}</span><span>${esc(m ? m.name : '—')}</span></div>
        <div class="row"><span>${esc(tr('notes'))}</span><span>${esc(p.kind || '')}</span></div>
        <div class="row"><span>${esc(tr('method'))}</span><span>${esc(E.methodName(E.methodKeyOf(p)))}</span></div>
        <hr/>
        ${E.vatLabel() ? `<div class="row"><span>${esc(tr('s_vat'))}</span><span>${esc(E.vatLabel())}</span></div>` : ''}
        ${(() => { const v = E.vatAmount(p.amount); return v ? `<div class="row"><span>${esc(tr('vat_amount'))} ${v.rate}%</span><span class="num">${money(v.amount)}</span></div>` : ''; })()}
        <div class="row total"><span>${esc(tr('amount'))}</span><span class="num">${money(p.amount)}</span></div>
        ${(p.expected || 0) > p.amount ? `<div class="row"><span>${esc(tr('p_remaining'))}</span><span class="num">${money(p.expected - p.amount)}</span></div>` : ''}
        <div class="rc-foot muted">${esc(tr('powered'))}</div>
      </div></div>
      ${mFoot(`data-printnow`, tr('print'))}`);
  }

  /* ================= EXPENSES ================= */
  const CATS = ['rent', 'salary', 'util', 'tools', 'maint', 'marketing', 'other'];
  function viewExpenses() {
    const d = db(), st = S();
    /* this screen is the month: the header, the count card and the rows are one set of rows.
       a previous month's rent belongs to that month, not to this list. */
    const ms = E.monthStart(today()), me = E.monthEnd(today());
    let rows = (d.expenses || []).filter((x) => x.date >= iso(ms) && x.date <= iso(me)).slice().sort((a, b) => new Date(b.date) - new Date(a.date));
    if (st.cat !== 'all') rows = rows.filter((x) => x.category === st.cat);
    const monthTotal = rows.reduce((s, x) => s + x.amount, 0);
    const byCat = CATS.map((c) => ({ k: c, v: rows.filter((x) => x.category === c).reduce((s, x) => s + x.amount, 0) })).filter((x) => x.v);
    return `
      <div class="page-head"><div><h2 class="page-title">${esc(tr('x_title'))}</h2>
        <div class="page-sub">${esc(tr('x_total'))}: ${money(monthTotal)} · ${esc(E.plural('payment', rows.length))}</div></div>
        <div class="spacer"></div>
        <button class="btn ghost" data-exportcsv="expenses">${I.download}<span>${esc(tr('exportCsv'))}</span></button>
        <button class="btn" data-exp-add>${I.plus}<span>${esc(tr('x_add'))}</span></button></div>
      <div class="kpis k2">
        ${window.SEERA.kpi(tr('x_total'), money(monthTotal), tr('x_month'), 'flat', 'wallet')}
        ${window.SEERA.kpi(tr('x_count'), String(rows.length), tr('x_entries'), 'flat', 'receipt')}
      </div>
      <div class="card">
        <div class="toolbar"><div class="segmented">${['all'].concat(CATS).map((c) => `<button data-cat="${c}" class="${st.cat === c ? 'on' : ''}">${esc(c === 'all' ? tr('all') : tr('x_cat_' + c))}</button>`).join('')}</div></div>
        ${rows.length ? `<div class="table-wrap stack"><table><thead><tr><th>${esc(tr('date'))}</th><th>${esc(tr('x_category'))}</th><th>${esc(tr('notes'))}</th><th>${esc(tr('method'))}</th><th>${esc(tr('amount'))}</th><th></th></tr></thead><tbody>
          ${rows.slice(0, 80).map((x) => `<tr><td class="num" data-l="${esc(tr('date'))}">${esc(dtFull(x.date))}</td><td data-l="${esc(tr('x_category'))}"><span class="pill neutral">${esc(tr('x_cat_' + x.category))}</span></td>
            <td class="cell-muted" data-l="${esc(tr('notes'))}">${esc(x.note || '')}</td><td class="cell-muted" data-l="${esc(tr('method'))}">${esc(E.methodName(x.method || 'cash'))}</td>
            <td class="cell-strong num" data-l="${esc(tr('amount'))}">${money(x.amount)}</td>
            <td><div class="row-actions"><button class="btn ghost sm mini quiet" data-xdel="${x.id}">${I.trash}</button></div></td></tr>`).join('')}
          </tbody></table></div>` : window.SEERA.emptyBox(tr('x_none'), '', 'wallet')}
      </div>`;
  }
  function expModal() {
    openModal(`
      ${mHead(tr('x_add'))}
      <div class="modal-body"><form id="xform">
        <div class="grid-form">
          <div class="field"><label>${esc(tr('x_category'))}</label><select name="category">${CATS.map((c) => `<option value="${c}">${esc(tr('x_cat_' + c))}</option>`).join('')}</select></div>
          <div class="field"><label>${esc(tr('amount'))}</label><input name="amount" inputmode="decimal" /><div class="field-err" id="xerr" hidden></div></div>
        </div>
        <div class="grid-form">
          <div class="field"><label>${esc(tr('date'))}</label>${dateField('date', iso(today()))}</div>
          <div class="field"><label>${esc(tr('method'))}</label><select name="method">${METHODS.map((k) => `<option value="${k}">${esc(tr('m_' + k))}</option>`).join('')}</select></div>
        </div>
        <div class="field"><label>${esc(tr('notes'))}</label><input name="note" placeholder="${esc(tr('optional'))}" /></div>
      </form></div>
      ${mFoot('data-doexp', tr('save'))}`);
    wireDateFields($('#xform'));
  }
  function doExp() {
    const d = db(), f = $('#xform');
    const amount = E.parseMoney(f.amount.value);
    if (isNaN(amount) || amount <= 0) { refuse(f.amount, 'xerr', tr('amount_positive')); return; }
    d.expenses.push({ id: 'e' + Date.now().toString().slice(-7), date: f.date.value || iso(today()), category: f.category.value, amount, method: f.method.value, note: f.note.value.trim() });
    E.log('expense', amount); E.save(); closeModal(); toast(tr('saved')); window.SEERA.go('expenses');
  }

  window.SEERA_VIEWS = { members: viewMembers, attendance: viewAttendance, payments: viewPayments, expenses: viewExpenses };
  window.SEERA_MODALS = { memberModal, saveMember, renewModal, doRenew, freezeModal, doFreeze, cardModal, voidAsk, doVoid, xdelAsk, doXdel, savePay,
    payModal, doPay, receiptModal, expModal, doExp, checkin, checkout, blockedModal, closeModal, openModal, readPhoto, mHead, mFoot, dateField, wireDateFields, dmy, toIso };
})();
