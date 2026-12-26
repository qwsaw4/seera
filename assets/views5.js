/* Seera — on-device churn prediction screen (gym and clinic).
   Everything here is computed from the shop's own records. No network, no key, no cost. */
(function () {
  const E = window.SeeraEngine;
  const { esc, tr, money, num, dt, dtFull, today, iso, pd, dayDiff, statusOf, planOf } = E;
  const SEERA = () => window.SEERA;
  const I = E.I || window.I || {};

  const REASON = {
    visit: () => tr('risk_r_visit'),
    trend: () => tr('risk_r_trend'),
    end: () => tr('risk_r_end'),
    pay: () => tr('risk_r_pay'),
    plan: () => tr('risk_r_plan')
  };

  function reasonLine(r) {
    const s = r.signals, bits = [];
    r.top.forEach((k) => {
      if (k === 'visit') bits.push(tr('risk_r_visit') + ' ' + num(s.daysIdle) + ' ' + tr('risk_day'));
      else if (k === 'trend') bits.push(tr('risk_r_trend').replace('{a}', num(s.prev28)).replace('{b}', num(s.in28)));
      else if (k === 'end') bits.push(s.endIn <= 0 ? tr('risk_r_ended') + ' ' + num(Math.abs(s.endIn)) + ' ' + tr('risk_day') : tr('risk_r_end') + ' ' + num(s.endIn) + ' ' + tr('risk_day'));
      else if (k === 'pay') bits.push(tr('risk_r_pay') + ' ' + money(s.due));
      else if (k === 'plan') bits.push(tr('risk_r_plan') + ' ' + num(s.freezes));
    });
    return bits.length ? bits.join(' · ') : tr('risk_r_none');
  }

  function actionFor(r) {
    if (r.factors.end >= 0.5) return 'renew';
    if (r.factors.pay > 0) return 'pay';
    return 'msg';
  }

  function band(score) {
    if (score >= 60) return { cls: 'bad', label: tr('risk_band_high') };
    if (score >= 45) return { cls: 'warn', label: tr('risk_band_mid') };
    return { cls: 'ok', label: tr('risk_band_low') };
  }

  function viewRisk() {
    E.learnChurn();
    const list = E.riskList();
    const model = E.riskModel();
    const shown = list.slice(0, 60);
    const high = list.filter((r) => r.score >= 60).length;
    const thin = list.length === 0;
    const risky = shown.filter((r) => r.score >= 45);
    const avgIdle = risky.length ? Math.round(risky.reduce((a, r) => a + r.signals.daysIdle, 0) / risky.length) : 0;
    const learned = model.lapses || 0;

    const isClinic = (window.APP || {}).kind && String(window.APP.kind).indexOf('clinic') === 0;
    const T = (k) => tr((isClinic ? k + '_clinic' : k));
    const banner = learned < 5
      ? `<div class="card" style="border-color:var(--warn,#e0b252);margin-bottom:14px"><div class="card-body" style="display:flex;gap:12px;align-items:flex-start">
           <b style="color:var(--warn,#b8860b)">${esc(tr('risk_thin_title'))}</b>
           <div class="cell-muted" style="font-size:13px">${esc(tr('risk_thin_body')).replace('{n}', num(learned))}</div>
         </div></div>`
      : '';

    const rows = shown.map((r) => {
      const b = band(r.score);
      const act = actionFor(r);
      return `<tr>
        <td>${SEERA().person(r.m.name, r.m.phone, r.m.photo)}</td>
        <td class="num"><b>${num(r.score)}</b></td>
        <td><span class="pill ${b.cls}"><i></i>${esc(b.label)}</span></td>
        <td class="cell-muted">${esc(reasonLine(r))}</td>
        <td class="cell-muted num">${esc(dt(pd(r.m.end)))}</td>
        <td><div class="row-actions">
          <button class="btn ghost sm mini" data-msg="${r.m.id}" title="${esc(tr('risk_act_msg'))}">${(I.msg || '')}<span>${esc(tr('risk_act_msg'))}</span></button>
          <button class="btn ghost sm mini" data-renew="${r.m.id}" title="${esc(tr('risk_act_renew'))}">${(I.check || '')}<span>${esc(tr('risk_act_renew'))}</span></button>
          <a class="btn ghost sm mini" href="tel:${esc(r.m.phone || '')}" title="${esc(tr('risk_act_call'))}">${(I.phone || '')}<span>${esc(tr('risk_act_call'))}</span></a>
        </div></td>
      </tr>`;
    }).join('');

    const weightRows = E.RISK_FACTOR_KEYS.map((k) => `<tr><td>${esc(tr('risk_f_' + k))}</td><td class="num">${Math.round(model.w[k] * 100)}%</td></tr>`).join('');

    return `
      <div class="page-head"><div><h2 class="page-title">${esc(T('risk_title'))}</h2>
        <div class="page-sub">${esc(T('risk_sub'))}</div></div></div>
      ${banner}
      <div class="kpis">
        ${SEERA().kpi(tr('risk_kpi_high'), num(high), null, null, 'warn', tr('risk_kpi_high_hint'))}
        ${SEERA().kpi(tr('risk_kpi_idle'), num(avgIdle) + ' ' + tr('risk_day'), null, null, 'clock', tr('risk_kpi_idle_hint'))}
        ${SEERA().kpi(tr('risk_kpi_learned'), num(learned), null, null, 'chart', tr('risk_kpi_learned_hint'))}
      </div>
      ${SEERA().card(T('risk_table'), T('risk_table_sub'), shown.length
        ? `<div class="table-wrap"><table><thead><tr>
             <th>${esc(tr('nav_members'))}</th><th>${esc(tr('risk_col_score'))}</th><th>${esc(tr('risk_col_band'))}</th>
             <th>${esc(tr('risk_col_why'))}</th><th>${esc(tr('risk_col_end'))}</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`
        : SEERA().emptyBox(tr('risk_empty'), tr('risk_empty_sub'), 'check'))}
      <div class="grid-2">
        ${SEERA().card(tr('risk_how'), tr('risk_how_sub'), `<div class="table-wrap"><table><tbody>${weightRows}</tbody></table></div>
          <div class="hint" style="margin-top:10px">${esc(tr('risk_how_note'))}</div>`)}
        ${SEERA().card(tr('risk_learn'), tr('risk_learn_sub'), `<div class="cell-muted" style="font-size:13px;line-height:1.9">
          ${esc(tr('risk_learn_body')).replace('{n}', num(learned))}</div>`)}
      </div>`;
  }

  window.SEERA_VIEWS = window.SEERA_VIEWS || {};
  window.SEERA_VIEWS.risk = viewRisk;
})();
