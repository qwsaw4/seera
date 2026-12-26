/* Seera - pre-printed membership cards: generate a batch, print it on A4, bind a card to a
   member once, void or replace a lost card. Owner generates; staff may claim at registration. */
(function () {
  const E = window.SeeraEngine;
  const { esc, tr, num, dt, toast } = E;
  const SEERA = () => window.SEERA;
  const I = E.I || {};

  const STATUS_CLS = { unused: 'ok', used: 'neutral', void: 'bad', replaced: 'warn' };
  const statusLabel = (s) => tr('cd_st_' + s);

  function holder(c) {
    const m = (E.DB.members || []).find((x) => x.id === c.memberId);
    return m ? m.name : '';
  }

  function viewCards() {
    const stats = E.cardStats();
    const list = E.cards().slice().sort((a, b) => (a.serial < b.serial ? -1 : 1));
    const rows = list.slice(-300).reverse().map((c) => `<tr>
      <td class="cell-strong num">${esc(c.serial)}</td>
      <td><span class="pill ${STATUS_CLS[c.status] || 'neutral'}"><i></i>${esc(statusLabel(c.status))}</span></td>
      <td>${esc(holder(c) || '—')}</td>
      <td class="cell-muted num">${c.usedAt ? esc(dt(new Date(c.usedAt))) : '—'}</td>
      <td><div class="row-actions">
        ${c.status === 'unused' || c.status === 'used'
          ? `<button class="btn ghost sm mini" data-card-replace="${c.serial}">${esc(tr('cd_replace'))}</button>
             <button class="btn ghost sm mini" data-card-void="${c.serial}">${esc(tr('cd_void'))}</button>`
          : `<span class="cell-muted">${esc(c.note || '')}</span>`}
      </div></td></tr>`).join('');

    return `
      <div class="page-head"><div><h2 class="page-title">${esc(tr('cd_title'))}</h2>
        <div class="page-sub">${esc(tr('cd_sub'))}</div></div>
        <div class="spacer"></div>
        <button class="btn ghost" data-card-print>${I.print || ''}<span>${esc(tr('cd_print'))}</span></button></div>
      <div class="kpis">
        ${SEERA().kpi(tr('cd_k_total'), num(stats.total), null, null, 'card', tr('cd_k_total_hint'))}
        ${SEERA().kpi(tr('cd_k_unused'), num(stats.unused), null, null, 'check', tr('cd_k_unused_hint'))}
        ${SEERA().kpi(tr('cd_k_used'), num(stats.used), null, null, 'users', tr('cd_k_used_hint'))}
        ${SEERA().kpi(tr('cd_k_void'), num(stats.void), null, null, 'x', tr('cd_k_void_hint'))}
      </div>
      ${SEERA().card(tr('cd_generate'), tr('cd_generate_sub'), `
        <div class="row-actions" style="gap:8px;flex-wrap:wrap">
          <button class="btn" data-card-gen="50">${I.plus || ''}<span>50</span></button>
          <button class="btn ghost" data-card-gen="100"><span>100</span></button>
          <button class="btn ghost" data-card-gen="200"><span>200</span></button>
        </div>
        <div class="hint" style="margin-top:10px">${esc(tr('cd_generate_hint'))}</div>`)}
      ${SEERA().card(tr('cd_list'), tr('cd_list_sub'), list.length
        ? `<div class="table-wrap"><table><thead><tr><th>${esc(tr('cd_serial'))}</th><th>${esc(tr('status'))}</th><th>${esc(tr('cd_holder'))}</th><th>${esc(tr('cd_used_at'))}</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`
        : SEERA().emptyBox(tr('cd_empty'), tr('cd_empty_sub'), 'card'))}`;
  }

  /* printable A4 sheet: 3 x 4 cards per page with cut marks */
  function printSheet(serials) {
    const biz = E.DB.settings.name || '';
    const cardsHtml = serials.map((s) => {
      const png = (window.SeeraQR && window.SeeraQR.dataURL) ? window.SeeraQR.dataURL('SEERA:' + s, 5) : '';
      return `<div class="pcard"><div class="pc-top"><span class="pc-biz">${esc(biz)}</span><span class="pc-tag">${esc(tr('cd_card_tag'))}</span></div>
        <div class="pc-qr">${png ? `<img src="${png}" alt="">` : ''}</div>
        <div class="pc-serial">${esc(s)}</div></div>`;
    }).join('');
    const w = window.open('', '_blank');
    if (!w) { toast(tr('cd_popup'), true); return; }
    w.document.write('<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>' + esc(tr('cd_print')) + '</title>'
      + '<style>'
      + '@page{size:A4;margin:8mm}'
      + 'body{margin:0;font-family:Cairo,system-ui,sans-serif;background:#fff}'
      + '.sheet{display:grid;grid-template-columns:repeat(3,1fr);grid-auto-rows:62mm;gap:0}'
      + '.pcard{border:1px dashed #bbb;padding:6mm 5mm;display:flex;flex-direction:column;align-items:center;justify-content:space-between;break-inside:avoid}'
      + '.pc-top{width:100%;display:flex;justify-content:space-between;font-size:9pt;color:#333}'
      + '.pc-biz{font-weight:800}.pc-tag{color:#777}'
      + '.pc-qr img{width:34mm;height:34mm;display:block}'
      + '.pc-serial{font-family:ui-monospace,monospace;font-size:11pt;font-weight:700;letter-spacing:1px;direction:ltr}'
      + '</style></head><body><div class="sheet">' + cardsHtml + '</div>'
      + '<script>window.onload=function(){setTimeout(function(){window.print()},250)}<' + '/script></body></html>');
    w.document.close();
  }

  /* registration: scan or type a card, then open the member form with it attached */
  function claimModal(serial) {
    const c = E.cardFind(serial);
    const err = !c
      ? tr('cd_unknown')
      : c.status !== 'unused'
        ? tr('cd_taken').replace('{who}', holder(c) || '—')
        : '';
    if (err) {
      const M = window.SEERA_MODALS;
      M.openModal(`<div class="modal-head"><div><h3>${esc(tr('cd_claim_title'))}</h3><div class="card-sub">${esc(serial)}</div></div><button class="x-btn" data-close>${I.x || ''}</button></div>
        <div class="modal-body"><div class="alert bad"><b>${esc(tr('cd_refused'))}</b> ${esc(err)}</div></div>
        <div class="modal-foot"><button class="btn ghost" data-close>${esc(tr('close'))}</button></div>`);
      return false;
    }
    window.SEERA_MODALS.memberModal(null, { serial: c.serial });
    return true;
  }

  window.SEERA_VIEWS = window.SEERA_VIEWS || {};
  window.SEERA_VIEWS.cards = viewCards;
  window.SEERA_CARDS = { printSheet, claimModal, holder };
})();
