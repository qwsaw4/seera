/* Seera - cash shift: open with counted cash, sell during the day, close with counted cash
   and the difference. One shift per person per day; staff only ever sees their own. */
(function () {
  const E = window.SeeraEngine;
  const { esc, tr, money, num, dt, today, iso, pd } = E;
  const SEERA = () => window.SEERA;
  const I = E.I || {};

  function me() { return E.AUTH.current() || { id: '', name: '', role: 'staff' }; }

  function methodRows(t) {
    const keys = Object.keys(t.by);
    if (!keys.length) return `<div class="cell-muted">${esc(tr('sh_none_yet'))}</div>`;
    return `<div class="table-wrap"><table><tbody>${keys.map((k) => `<tr><td>${esc(E.methodName(k))}</td><td class="num cell-strong">${money(t.by[k])}</td></tr>`).join('')}</tbody></table></div>`;
  }

  function viewShift() {
    const user = me();
    const sh = E.shiftMine(user.id);
    const t = E.shiftTotals(sh);
    const history = (E.DB.shifts || []).filter((x) => x.closedAt).slice(-10).reverse();
    const isAdmin = E.AUTH.seesMoney();

    const mineToday = (E.DB.shifts || []).filter((x) => x.date === iso(today()) && x.userId === user.id);
    const closedToday = mineToday.filter((x) => x.closedAt).slice(-1)[0] || null;
    const closedNote = closedToday
      ? `<div class="alert" style="margin-bottom:12px">${esc(tr('sh_closed_today'))} ${esc(money(E.shiftTotals(closedToday).expected))}</div>`
      : '';
    const openCard = `
      <div class="card"><div class="card-head"><div><h3 class="card-title">${esc(tr('sh_open_title'))}</h3>
        <div class="card-sub">${esc(tr('sh_open_sub'))}</div></div></div>
        <div class="card-body">
          <div class="grid-form">
            <div class="field"><label>${esc(tr('sh_opening'))}</label><input id="sh-open" inputmode="numeric" placeholder="0" /></div>
            <div class="field"><label>${esc(tr('sh_who'))}</label><div class="cell-strong" style="padding:9px 0">${esc(user.name)}</div></div>
          </div>
          ${closedNote}
          <button class="btn" type="button" data-shift-open ${closedToday ? 'disabled' : ''}>${I.cash}<span>${esc(tr('sh_open_btn'))}</span></button>
        </div></div>`;

    const liveCard = sh ? `
      <div class="kpis">
        ${SEERA().kpi(tr('sh_opening'), money(t.open), null, null, 'cash', esc(user.name))}
        ${SEERA().kpi(tr('sh_cash'), money(t.cash), null, null, 'wallet', tr('sh_cash_hint'))}
        ${SEERA().kpi(tr('sh_all'), money(t.all), null, null, 'receipt', num(t.pays) + ' ' + tr('sh_ops'))}
        ${SEERA().kpi(tr('sh_expected'), money(t.expected), null, null, 'check', tr('sh_expected_hint'))}
      </div>
      <div class="hint" style="margin:8px 0 12px">${esc(tr('s_vat'))}: ${esc(E.vatLabel())}</div>
      <div class="grid-2">
        ${SEERA().card(tr('sh_by_method'), '', methodRows(t))}
        ${SEERA().card(tr('sh_close_title'), tr('sh_close_sub'), `
          <div class="grid-form">
            <div class="field"><label>${esc(tr('sh_counted'))}</label><input id="sh-counted" inputmode="numeric" placeholder="0" /></div>
            <div class="field"><label>${esc(tr('sh_note'))}</label><input id="sh-note" placeholder="${esc(tr('sh_note_ph'))}" /></div>
          </div>
          <div class="hint" id="sh-diff" style="margin:8px 0 12px">${esc(tr('sh_diff_hint'))}</div>
          <button class="btn" type="button" data-shift-close>${I.check}<span>${esc(tr('sh_close_btn'))}</span></button>`)}
      </div>` : '';

    const histTable = history.length ? `<div class="table-wrap"><table><thead><tr>
        <th>${esc(tr('date'))}</th><th>${esc(tr('sh_who'))}</th><th>${esc(tr('sh_opening'))}</th><th>${esc(tr('sh_cash'))}</th>
        <th>${esc(tr('sh_expected'))}</th><th>${esc(tr('sh_counted'))}</th><th>${esc(tr('sh_diff'))}</th><th>${esc(tr('sh_closed_by'))}</th></tr></thead><tbody>
        ${history.map((x) => {
          const tt = E.shiftTotals(x);
          const d = tt.diff;
          const cls = d === null ? 'neutral' : d === 0 ? 'ok' : d > 0 ? 'warn' : 'bad';
          return `<tr><td class="num">${esc(dt(pd(x.date)))}</td><td>${esc(x.userName || '—')}</td>
            <td class="num">${money(tt.open)}</td><td class="num">${money(tt.cash)}</td>
            <td class="num">${money(tt.expected)}</td><td class="num">${money(tt.counted === null ? 0 : tt.counted)}</td>
            <td><span class="pill ${cls}"><i></i>${d === null ? '—' : (d > 0 ? '+' : '') + money(d)}</span></td>
            <td class="cell-muted">${esc(x.closedBy || '—')}</td></tr>`;
        }).join('')}
      </tbody></table></div>` : SEERA().emptyBox(tr('sh_hist_empty'), tr('sh_hist_empty_sub'), 'cash');

    return `
      <div class="page-head"><div><h2 class="page-title">${esc(tr('sh_title'))}</h2>
        <div class="page-sub">${esc(tr('sh_sub'))}</div></div>
        <div class="spacer"></div>${sh ? `<span class="pill ok"><i></i>${esc(tr('sh_open_state'))}</span>` : `<span class="pill neutral"><i></i>${esc(tr('sh_closed_state'))}</span>`}</div>
      ${sh ? liveCard : openCard}
      ${isAdmin ? SEERA().card(tr('sh_hist'), tr('sh_hist_sub'), histTable) : ''}
      ${isAdmin ? '' : `<div class="hint" style="margin-top:12px">${esc(tr('sh_staff_note'))}</div>`}`;
  }

  /* live difference while the cashier types what they counted */
  function wireShift() {
    const c = document.querySelector('#sh-counted'), out = document.querySelector('#sh-diff');
    if (!c || !out) return;
    const user = me();
    const sh = E.shiftMine(user.id);
    const t = E.shiftTotals(sh);
    const upd = () => {
      if (c.value === '') { out.textContent = tr('sh_diff_hint'); return; }
      const d = (Number(c.value) || 0) - t.expected;
      out.innerHTML = `<b>${esc(tr('sh_diff'))}: ${esc((d > 0 ? '+' : '') + money(d))}</b> — ${esc(d === 0 ? tr('sh_even') : d > 0 ? tr('sh_over') : tr('sh_short'))}`;
    };
    c.addEventListener('input', upd);
  }

  window.SEERA_VIEWS = window.SEERA_VIEWS || {};
  window.SEERA_VIEWS.shift = function () {
    const html = viewShift();
    setTimeout(wireShift, 0);
    return html;
  };
})();
