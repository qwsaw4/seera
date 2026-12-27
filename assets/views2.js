/* Seera views part 2: classes (gym), trainers (gym), appointments (clinic), services (clinic). */
(function () {
  const E = window.SeeraEngine;
  const { $, $$, esc, money, num, dt, dtFull, wd, wdLong, iso, today, addDays, dayDiff, initials, I, toast, tr, WEEK } = E;
  const V = E.VERT;
  const db = () => E.db;
  const S = () => window.SEERA.state;
  const M = window.SEERA_MODALS;
  const ENT = () => (V === 'clinic' ? tr('nav_patients') : tr('nav_members'));

  /* ================= CLASSES (gym) ================= */
  function viewClasses() {
    const d = db(), day = S().clsDay || 0;
    const list = (d.classes || []).filter((c) => (c.day || 0) === day).sort((a, b) => (a.hour || 0) - (b.hour || 0) || (a.minute || 0) - (b.minute || 0));
    const totalBooked = (d.classes || []).reduce((s, c) => s + (c.booked || []).length, 0);
    return `
      <div class="page-head"><div><h2 class="page-title">${esc(tr('c_title'))}</h2>
        <div class="page-sub">${(d.classes || []).length} ${esc(tr('nav_classes'))} · ${totalBooked} ${esc(tr('c_booked'))}</div></div>
        <div class="spacer"></div><button class="btn" data-cls-add>${I.plus}<span>${esc(tr('c_add'))}</span></button></div>
      <div class="card">
        <div class="toolbar"><div class="segmented">${WEEK.map((w, i) => `<button data-clsday="${i}" class="${day === i ? 'on' : ''}">${esc(w)}</button>`).join('')}</div></div>
        ${list.length ? `<div class="cls-grid">${list.map((c) => {
          const trainer = (d.trainers || []).find((t) => t.id === c.trainerId);
          const booked = (c.booked || []).length, cap = c.capacity || 12;
          const pctFull = Math.min(100, Math.round((booked / cap) * 100));
          const wait = (c.waitlist || []).length;
          return `<div class="cls-card">
            <div class="cls-time num">${String(c.hour).padStart(2, '0')}:${String(c.minute || 0).padStart(2, '0')}<span>${c.duration || 60}${tr('min')}</span></div>
            <div class="cls-main"><div class="cell-strong">${esc(c.name)}</div>
              <div class="cell-muted">${esc(trainer ? trainer.name : '—')} · ${booked}/${cap}${wait ? ` · ${E.plural('member', wait)}` : ''}</div>
              <div class="bar-mini"><i style="width:${pctFull}%"></i></div></div>
            <div class="row-actions">
              <button class="btn sm mini" data-book="${c.id}">${esc(booked >= cap ? tr('c_waitlist') : tr('c_book'))}</button>
              <button class="btn ghost sm mini" data-roster="${c.id}">${I.users}</button>
              <button class="btn ghost sm mini danger" data-clsdel="${c.id}">${I.trash}</button></div>
          </div>`;
        }).join('')}</div>` : window.SEERA.emptyBox(tr('c_none'), '', 'cal')}
      </div>`;
  }
  function clsModal() {
    const d = db();
    M.openModal(`
      ${M.mHead(tr('c_add'))}
      <div class="modal-body"><form id="cform">
        <div class="field"><label>${esc(tr('name'))}</label><input name="name" placeholder="كروس فيت" /></div>
        <div class="grid-form">
          <div class="field"><label>${esc(tr('c_day'))}</label><select name="day">${WEEK.map((w, i) => `<option value="${i}" ${i === (S().clsDay || 0) ? 'selected' : ''}>${esc(w)}</option>`).join('')}</select></div>
          <div class="field"><label>${esc(tr('c_hour'))}</label><input type="time" name="time" value="18:00" /></div>
        </div>
        <div class="grid-form">
          <div class="field"><label>${esc(tr('c_trainer'))}</label><select name="trainerId"><option value="">—</option>${(d.trainers || []).map((t) => `<option value="${t.id}">${esc(t.name)}</option>`).join('')}</select></div>
          <div class="field"><label>${esc(tr('c_capacity'))}</label><input name="capacity" inputmode="numeric" value="12" /></div>
        </div>
        <div class="field"><label>${esc(tr('c_duration'))}</label><input name="duration" inputmode="numeric" value="60" /></div>
      </form></div>
      ${M.mFoot('data-docls', tr('save'))}`);
  }
  function doCls() {
    const d = db(), f = $('#cform');
    const t = (f.time.value || '18:00').split(':');
    d.classes.push({ id: 'c' + Date.now().toString().slice(-7), name: f.name.value.trim() || tr('nav_classes'), day: +f.day.value, hour: +t[0], minute: +t[1], duration: +f.duration.value || 60, trainerId: f.trainerId.value, capacity: +f.capacity.value || 12, booked: [] });
    E.save(); M.closeModal(); toast(tr('added')); window.SEERA.go('classes');
  }
  function bookModal(cid) {
    const d = db(), c = d.classes.find((x) => x.id === cid); if (!c) return;
    M.openModal(`
      ${M.mHead(`${tr('c_book')} — ${c.name}`)}
      <div class="modal-body"><form id="bform">
        <div class="field"><label>${esc(tr('name'))}</label><select name="memberId">${d.members.map((m) => `<option value="${m.id}">${esc(m.name)} — ${esc(m.code || '')}</option>`).join('')}</select></div>
        <div class="cell-muted">${(c.booked || []).length}/${c.capacity || 12}</div>
      </form></div>
      ${M.mFoot(`data-dobook="${cid}"`, tr('c_book'))}`);
  }
  function doBook(cid) {
    const d = db(), c = d.classes.find((x) => x.id === cid), f = $('#bform');
    const mid = f.memberId.value;
    c.booked = c.booked || []; c.waitlist = c.waitlist || [];
    const cap = c.capacity || 12;
    if (c.booked.includes(mid) || c.waitlist.includes(mid)) { toast(tr('saved'), true); M.closeModal(); return; }
    if (c.booked.length < cap) { c.booked.push(mid); toast(tr('c_booked') + ' ✓'); }
    else { c.waitlist.push(mid); toast(tr('c_waitlist') + ' #' + c.waitlist.length); }
    E.save(); M.closeModal(); window.SEERA.go('classes');
  }
  function rosterModal(cid) {
    const d = db(), c = d.classes.find((x) => x.id === cid); if (!c) return;
    const row = (mid, wait, idx) => {
      const m = d.members.find((x) => x.id === mid);
      return `<div class="today-row">${window.SEERA.person(m ? m.name : '—', m ? m.code || '' : '', m && m.photo)}
        <div class="spacer"></div>${wait ? `<span class="pill warn"><i></i>#${idx + 1}</span>` : `<span class="pill ok"><i></i>${esc(tr('c_booked'))}</span>`}
        ${wait ? `<button class="btn sm mini" data-promote="${c.id}:${mid}">${esc(tr('c_promote'))}</button>` : ''}
      </div>`;
    };
    M.openModal(`
      ${M.mHead(`${c.name} — ${WEEK[c.day] || ''} ${String(c.hour).padStart(2, '0')}:${String(c.minute || 0).padStart(2, '0')}`, `${(c.booked || []).length}/${c.capacity || 12} · ${E.plural('member', (c.waitlist || []).length)}`)}
      <div class="modal-body">
        <h4 class="mini-h">${esc(tr('c_booked'))}</h4>
        ${(c.booked || []).map((mid, i) => row(mid, false, i)).join('') || `<div class="cell-muted">${esc(tr('none'))}</div>`}
        <h4 class="mini-h" style="margin-top:16px">${esc(tr('c_waitlist'))}</h4>
        ${(c.waitlist || []).map((mid, i) => row(mid, true, i)).join('') || `<div class="cell-muted">${esc(tr('none'))}</div>`}
      </div>
      ${M.mFoot('data-closebtn', tr('close'))}`);
  }
  function doPromote(arg) {
    const d = db(), [cid, mid] = String(arg).split(':');
    const c = d.classes.find((x) => x.id === cid); if (!c) return;
    c.waitlist = (c.waitlist || []).filter((x) => x !== mid);
    if ((c.booked || []).length < (c.capacity || 12)) { c.booked = c.booked || []; c.booked.push(mid); toast(tr('saved')); }
    E.save(); M.closeModal(); window.SEERA.go('classes');
  }

  /* ================= TRAINERS ================= */
  function viewTrainers() {
    const d = db();
    const list = (d.trainers || []);
    const sessions = (t) => (d.classes || []).filter((c) => c.trainerId === t.id).length;
    const payable = (t) => (t.type === 'session' ? sessions(t) * (t.rate || 0) : (t.rate || 0));
    const total = list.reduce((s, t) => s + payable(t), 0);
    return `
      <div class="page-head"><div><h2 class="page-title">${esc(tr('t_title'))}</h2>
        <div class="page-sub">${list.length} ${esc(tr('t_title'))} · ${esc(tr('t_payout'))} ${money(total)}</div></div>
        <div class="spacer"></div><button class="btn" data-tr-add>${I.plus}<span>${esc(tr('t_add'))}</span></button></div>
      <div class="card">${list.length ? `<div class="table-wrap"><table><thead><tr><th>${esc(tr('name'))}</th><th>${esc(tr('t_specialty'))}</th><th>${esc(tr('t_type'))}</th><th>${esc(tr('t_rate'))}</th><th>${esc(tr('t_sessions'))}</th><th>${esc(tr('t_payout'))}</th><th></th></tr></thead><tbody>
        ${list.map((t) => `<tr><td>${window.SEERA.person(t.name, t.phone, t.photo)}</td><td class="cell-muted">${esc(t.specialty || '')}</td>
          <td><span class="pill neutral">${esc(tr(t.type === 'session' ? 't_session' : 't_monthly'))}</span></td>
          <td class="num">${money(t.rate)}</td><td class="num">${sessions(t)}</td>
          <td class="cell-strong num">${money(payable(t))}</td>
          <td><div class="row-actions"><button class="btn ghost sm mini" data-tr-edit="${t.id}">${I.edit}</button>
            <button class="btn ghost sm mini danger" data-tr-del="${t.id}">${I.trash}</button></div></td></tr>`).join('')}
        </tbody></table></div>` : window.SEERA.emptyBox(tr('noData'), tr('add_first'), 'dumbbell')}</div>`;
  }
  function trModal(id) {
    const t = id ? (db().trainers || []).find((x) => x.id === id) : null;
    M.openModal(`
      ${M.mHead(t ? tr('edit') : tr('t_add'))}
      <div class="modal-body"><form id="tform">
        <div class="grid-form">
          <div class="field"><label>${esc(tr('name'))}</label><input name="name" value="${esc(t ? t.name : '')}" /></div>
          <div class="field"><label>${esc(tr('phone'))}</label><input name="phone" value="${esc(t ? t.phone || '' : '')}" /></div>
        </div>
        <div class="grid-form">
          <div class="field"><label>${esc(tr('t_specialty'))}</label><input name="specialty" value="${esc(t ? t.specialty || '' : '')}" /></div>
          <div class="field"><label>${esc(tr('t_rate'))}</label><input name="rate" inputmode="numeric" value="${t ? t.rate : 0}" /></div>
        </div>
        <div class="field"><label>${esc(tr('t_type'))}</label><div class="radio-row">
          <label><input type="radio" name="type" value="monthly" ${!t || t.type !== 'session' ? 'checked' : ''}/> ${esc(tr('t_monthly'))}</label>
          <label><input type="radio" name="type" value="session" ${t && t.type === 'session' ? 'checked' : ''}/> ${esc(tr('t_session'))}</label></div></div>
      </form></div>
      ${M.mFoot(`data-dotr="${t ? t.id : ''}"`, tr('save'))}`);
  }
  function doTr(id) {
    const d = db(), f = $('#tform');
    const obj = { name: f.name.value.trim() || '—', phone: f.phone.value.trim(), specialty: f.specialty.value.trim(), rate: parseInt(f.rate.value, 10) || 0, type: (f.querySelector('input[name=type]:checked') || {}).value || 'monthly' };
    if (id) Object.assign(d.trainers.find((x) => x.id === id), obj);
    else d.trainers.push(Object.assign({ id: 't' + Date.now().toString().slice(-6), active: true }, obj));
    E.save(); M.closeModal(); toast(tr('saved')); window.SEERA.go('trainers');
  }

  /* ================= APPOINTMENTS (clinic) ================= */
  function viewAppointments() {
    const d = db(), date = S().apptDate || iso(today());
    const list = (d.classes || []).filter((c) => c.date === date).sort((a, b) => (a.hour || 0) - (b.hour || 0) || (a.minute || 0) - (b.minute || 0));
    const days = [];
    for (let i = -1; i < 13; i++) days.push(addDays(today(), i));
    return `
      <div class="page-head"><div><h2 class="page-title">${esc(tr('ap_title'))}</h2>
        <div class="page-sub">${esc(dtFull(date))} · ${list.length} ${esc(tr('ap_title'))}</div></div>
        <div class="spacer"></div><button class="btn" data-ap-add>${I.plus}<span>${esc(tr('ap_book'))}</span></button></div>
      <div class="card">
        <div class="daystrip">${days.map((x) => `<button data-apday="${iso(x)}" class="${iso(x) === date ? 'on' : ''}">
          <span>${esc(wd(x))}</span><b class="num">${x.getDate()}</b></button>`).join('')}</div>
        ${list.length ? `<div class="table-wrap apstack"><table><thead><tr><th>${esc(tr('time'))}</th><th>${esc(tr('ap_patient'))}</th><th>${esc(tr('ap_service'))}</th><th>${esc(tr('status'))}</th><th></th></tr></thead><tbody>
          ${list.map((a) => { const p = d.members.find((m) => m.id === a.patientId); return `<tr>
            <td class="num cell-strong">${String(a.hour).padStart(2, '0')}:${String(a.minute || 0).padStart(2, '0')}</td>
            <td>${p ? window.SEERA.person(p.name, p.phone, p.photo) : '—'}</td>
            <td>${esc(a.name || '')}<div class="cell-muted num">${money(a.price || 0)}</div></td>
            <td>${a.done ? `<span class="pill ok"><i></i>${esc(tr('status_done'))}</span>` : `<span class="pill warn"><i></i>${esc(tr('status_pending'))}</span>`}</td>
            <td><div class="row-actions">${a.done ? '' : `<button class="btn sm mini" data-apdone="${a.id}">${esc(tr('ap_done'))}</button>`}
              <button class="btn ghost sm mini danger" data-apdel="${a.id}">${I.trash}</button></div></td></tr>`; }).join('')}
          </tbody></table></div>` : window.SEERA.emptyBox(tr('ap_none'), '', 'cal')}
      </div>`;
  }
  function apModal() {
    const d = db();
    M.openModal(`
      ${M.mHead(tr('ap_book'))}
      <div class="modal-body"><form id="aform">
        <div class="field"><label>${esc(tr('ap_patient'))}</label><select name="patientId">${d.members.map((m) => `<option value="${m.id}">${esc(m.name)} — ${esc(m.code || '')}</option>`).join('')}</select></div>
        <div class="field"><label>${esc(tr('ap_service'))}</label><select name="serviceId">${d.plans.map((p) => `<option value="${p.id}">${esc(p.name)} — ${money(p.price)}</option>`).join('')}</select></div>
        <div class="grid-form">
          <div class="field"><label>${esc(tr('date'))}</label>${M.dateField('date', S().apptDate || iso(today()))}</div>
          <div class="field"><label>${esc(tr('time'))}</label><input type="time" name="time" value="10:00" /></div>
        </div>
        <div class="field"><label>${esc(tr('ap_duration'))}</label><input name="duration" inputmode="numeric" value="20" /></div>
      </form></div>
      ${M.mFoot('data-doap', tr('save'))}`);
    M.wireDateFields($('#aform'));
  }
  function doAp() {
    const d = db(), f = $('#aform');
    const t = (f.time.value || '10:00').split(':');
    const svc = d.plans.find((p) => p.id === f.serviceId.value) || d.plans[0];
    const clash = (d.classes || []).some((c) => c.patientId === f.patientId.value && c.date === f.date.value && +c.hour === +t[0] && +(c.minute || 0) === +t[1]);
    if (clash) { toast(tr('ap_clash'), true); return; }
    d.classes.push({ id: 'a' + Date.now().toString().slice(-7), patientId: f.patientId.value, name: svc.name, price: svc.price, date: f.date.value, hour: +t[0], minute: +t[1], duration: +f.duration.value || 20, done: false });
    E.save(); M.closeModal(); S().apptDate = f.date.value; toast(tr('saved')); window.SEERA.go('appointments');
  }

  /* ================= SERVICES (clinic = plans) ================= */
  function viewServices() {
    const d = db();
    return `
      <div class="page-head"><div><h2 class="page-title">${esc(tr('nav_services'))}</h2>
        <div class="page-sub">${d.plans.length} ${esc(tr('nav_services'))}</div></div></div>
      <div class="card">
        <div class="table-wrap"><table><thead><tr><th>${esc(tr('name'))}</th><th>${esc(tr('s_plan_price'))}</th><th>${esc(tr('ap_duration'))}</th><th>${esc(tr('count'))}</th><th></th></tr></thead><tbody>
        ${d.plans.map((p) => `<tr><td class="cell-strong">${esc(p.name)}</td><td class="num">${money(p.price)}</td>
          <td class="num cell-muted">${esc(E.planLabel(p))}</td>
          <td class="num">${(d.classes || []).filter((c) => c.name === p.name).length}</td>
          <td><div class="row-actions"><button class="btn ghost sm mini" data-plan-del="${p.id}">${I.trash}</button></div></td></tr>`).join('')}
        </tbody></table></div>
        <div class="plan-add"><input id="np-name" placeholder="${esc(tr('name'))}" /><input id="np-price" inputmode="numeric" placeholder="${esc(tr('s_plan_price'))}" style="max-width:120px" />
          <input id="np-days" inputmode="numeric" placeholder="${esc(tr('ap_duration'))}" style="max-width:110px" />
          <button class="btn sm" data-plan-add>${I.plus}<span>${esc(tr('add'))}</span></button></div>
      </div>`;
  }

  Object.assign(window.SEERA_VIEWS, { classes: viewClasses, trainers: viewTrainers, appointments: viewAppointments, services: viewServices });
  Object.assign(window.SEERA_MODALS, { clsModal, doCls, bookModal, doBook, rosterModal, doPromote, trModal, doTr, apModal, doAp });
})();
