/* Seera - renewal follow-up queue: three buckets, one action per row.
   Owner only: the role gate refuses the route for staff and the nav never shows it. */
(function () {
  const E = window.SeeraEngine;
  const { esc, tr, money, num, dt, today, pd, dayDiff, statusOf, dueOf } = E;
  const SEERA = () => window.SEERA;
  const I = E.I || {};

  function bucketOf(m) {
    const left = dayDiff(today(), pd(m.end));
    if (left < 0) return 'expired';
    if (left <= 7) return 'soon';
    return 'paid';
  }

  function row(r) {
    const m = r.m, due = r.due, left = r.left;
    const endTxt = dt(pd(m.end)) + (left < 0
      ? ' · ' + tr('rq_ago') + ' ' + num(Math.abs(left)) + ' ' + tr('risk_day')
      : ' · ' + tr('rq_in') + ' ' + num(left) + ' ' + tr('risk_day'));
    return `<tr>
      <td>${SEERA().person(m.name, m.phone, m.photo)}</td>
      <td class="num">${esc(endTxt)}</td>
      <td class="num">${due > 0 ? `<span class="pill bad"><i></i>${esc(money(due))}</span>` : `<span class="cell-muted">${esc(tr('rq_none'))}</span>`}</td>
      <td>${window.SEERA.pill(statusOf(m))}</td>
      <td><div class="row-actions">
        <button class="btn ghost sm mini" data-msg="${m.id}" title="${esc(tr('rq_msg'))}">${I.msg || ''}<span>${esc(tr('rq_msg'))}</span></button>
        <button class="btn ghost sm mini" data-renew="${m.id}" title="${esc(tr('rq_renew'))}">${I.cash || ''}<span>${esc(tr('rq_renew'))}</span></button>
        <a class="btn ghost sm mini" href="tel:${esc(m.phone || '')}" title="${esc(tr('rq_call'))}">${I.phone || ''}<span>${esc(tr('rq_call'))}</span></a>
      </div></td></tr>`;
  }

  function block(title, sub, rows, emptySub) {
    const sorted = rows.slice().sort((a, b) => a.left - b.left);
    return SEERA().card(title + ' · ' + num(sorted.length), sub, sorted.length
      ? `<div class="table-wrap"><table><thead><tr><th>${esc(tr('nav_members'))}</th><th>${esc(tr('rq_end'))}</th><th>${esc(tr('rq_due'))}</th><th>${esc(tr('status'))}</th><th></th></tr></thead><tbody>${sorted.map(row).join('')}</tbody></table></div>`
      : SEERA().emptyBox(tr('rq_empty'), emptySub || '', 'check'));
  }

  function viewRenewals() {
    const all = (E.DB.members || []).map((m) => {
      const left = dayDiff(today(), pd(m.end));
      return { m, left, due: dueOf(m.id), bucket: bucketOf(m) };
    }).filter((r) => r.m.active !== false);
    const expired = all.filter((r) => r.bucket === 'expired');
    const soon = all.filter((r) => r.bucket === 'soon');
    const paid = all.filter((r) => r.bucket === 'paid');
    const dueSum = expired.concat(soon).reduce((a, r) => a + r.due, 0);

    return `
      <div class="page-head"><div><h2 class="page-title">${esc(tr('rq_title'))}</h2>
        <div class="page-sub">${esc(tr('rq_sub'))}</div></div>
        <div class="spacer"></div><button class="btn ghost" data-exportcsv="renewals">${I.download}<span>${esc(tr('exportCsv'))}</span></button></div>
      <div class="kpis">
        ${SEERA().kpi(tr('rq_b_expired'), num(expired.length), null, null, 'alert', tr('rq_b_expired_hint'))}
        ${SEERA().kpi(tr('rq_b_soon'), num(soon.length), null, null, 'clock', tr('rq_b_soon_hint'))}
        ${SEERA().kpi(tr('rq_b_paid'), num(paid.length), null, null, 'check', tr('rq_b_paid_hint'))}
        ${SEERA().kpi(tr('rq_due_total'), money(dueSum), null, null, 'wallet', tr('rq_due_total_hint'))}
      </div>
      ${block(tr('rq_b_expired'), tr('rq_b_expired_sub'), expired, tr('rq_empty_expired'))}
      ${block(tr('rq_b_soon'), tr('rq_b_soon_sub'), soon, tr('rq_empty_soon'))}
      ${block(tr('rq_b_paid'), tr('rq_b_paid_sub'), paid, tr('rq_empty_paid'))}`;
  }

  window.SEERA_VIEWS = window.SEERA_VIEWS || {};
  window.SEERA_VIEWS.renewals = viewRenewals;
})();
