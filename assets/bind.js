/* Seera event binder — one delegated click handler for every data-* action, plus per-view inputs. */
(function () {
  const E = window.SeeraEngine;
  const { $, $$, esc, toast, tr, iso, today, money } = E;
  const db = () => E.db;
  const S = () => window.SEERA.state;
  const M = () => window.SEERA_MODALS;
  const ACTIONS = [
    ['data-go', (v) => window.SEERA.go(v)],
    ['data-signout', () => { E.AUTH.logout(); location.reload(); }],
    ['data-navclose', () => document.body.classList.remove('nav-open')],
    ['data-demo-exit', () => { const st = db().settings; st.demo = false; E.save(); E.AUTH.logout(); location.reload(); }],
    ['data-act', (v) => (v === 'add' ? M().memberModal(null) : v === 'sell' ? window.SEERA.go('sell') : null)],
    ['data-edit', (v) => M().memberModal(v)],
    ['data-renew', (v) => M().renewModal(v)],
    ['data-freeze', (v) => M().freezeModal(v)],
    ['data-card', (v) => M().cardModal(v)],
    ['data-del', (v) => {
      if (!E.can('delete')) return toast(tr('s_role_hint'), true);
      const m = db().members.find((x) => x.id === v); if (!m) return;
      if (!confirm(tr('confirmDelete') + ' — ' + m.name)) return;
      db().members = db().members.filter((x) => x.id !== v);
      db().payments = db().payments.filter((p) => p.memberId !== v);
      db().attendance = db().attendance.filter((a) => a.memberId !== v);
      E.log('delete', m.name); E.save(); toast(tr('deleted')); window.SEERA.go(window.SEERA.view);
    }],
    ['data-checkin', (v) => M().checkin(v)],
    ['data-card-gen', (v) => {
      const made = E.cardGenerate(Number(v) || 50);
      toast(tr('cd_generated') + ' ' + made.length); window.SEERA.go('cards');
    }],
    ['data-card-print', () => {
      const unused = E.cards().filter((c) => c.status === 'unused').map((c) => c.serial);
      const all = E.cards().map((c) => c.serial);
      window.SEERA_CARDS.printSheet(unused.length ? unused : all);
    }],
    ['data-card-void', (v) => {
      if (!confirm(tr('cd_void_confirm'))) return;
      E.cardVoid(v, tr('cd_void_note')); toast(tr('cd_voided')); window.SEERA.go('cards');
    }],
    ['data-card-replace', (v) => {
      if (!confirm(tr('cd_replace_confirm'))) return;
      const fresh = E.cardReplace(v);
      toast(fresh ? tr('cd_replaced') + ' ' + fresh.serial : tr('cd_unknown'), !fresh);
      window.SEERA.go('cards');
    }],
    ['data-card-claim', () => {
      const el = $('#cardSerial');
      const val = el ? el.value : '';
      if (!val) { toast(tr('cd_need_serial'), true); return; }
      window.SEERA_CARDS.claimModal(val);
    }],
    ['data-shift-open', () => {
      const el = $('#sh-open');
      const open = el ? Number(String(el.value).replace(/[^0-9.]/g, '')) || 0 : 0;
      const r = E.shiftCreate(open, E.AUTH.current() || {});
      if (!r.ok) { toast(r.why === 'already-open' ? tr('sh_err_open') : tr('sh_err_closed'), true); window.SEERA.go('shift'); return; }
      toast(tr('sh_opened')); window.SEERA.go('shift');
    }],
    ['data-shift-close', () => {
      const c = $('#sh-counted'), n = $('#sh-note');
      if (!c || c.value === '') { toast(tr('sh_need_count'), true); return; }
      const sh = E.shiftMine((E.AUTH.current() || {}).id);
      E.shiftClose(sh, Number(String(c.value).replace(/[^0-9.]/g, '')) || 0, n ? n.value : '', E.AUTH.current() || {});
      toast(tr('sh_closed')); window.SEERA.go('shift');
    }],
    ['data-checkout-member', (v) => {
      if (E.checkOut(v)) { toast(tr('co_done')); window.SEERA.go('attendance'); }
      else toast(tr('co_none'), true);
    }],
    ['data-collect', (v) => M().payModal(v)],
    ['data-print', (v) => M().receiptModal(v)],
    ['data-void', (v) => M().voidAsk(v)],
    ['data-pay-add', () => M().payModal(null)],
    ['data-paytab', (v) => { S().payTab = v; window.SEERA.render(); }],
    ['data-pay', (v) => { S().payMethod = v; window.SEERA.render(); }],
    ['data-filter', (v) => { S().filter = v; S().page = 1; window.SEERA.render(); }],
    ['data-sort', (v) => { S().sort = v; window.SEERA.render(); }],
    ['data-page', (v) => { const p = +v; if (p > 0) { S().page = p; window.SEERA.render(); } }],
    ['data-exportcsv', (v) => M().exportCSV(v)],
    ['data-invmore', () => { S().invShow = (S().invShow || 20) + 20; window.SEERA.render(); }],
    ['data-exp-add', () => M().expModal()],
    ['data-xdel', (v) => M().xdelAsk(v)],
    ['data-cat', (v) => { S().cat = v; window.SEERA.render(); }],
    ['data-cls-add', () => M().clsModal()],
    ['data-clsday', (v) => { S().clsDay = +v; window.SEERA.render(); }],
    ['data-book', (v) => M().bookModal(v)],
    ['data-clsdel', (v) => { db().classes = db().classes.filter((c) => c.id !== v); E.save(); toast(tr('deleted')); window.SEERA.go('classes'); }],
    ['data-tr-add', () => M().trModal(null)],
    ['data-tr-edit', (v) => M().trModal(v)],
    ['data-tr-del', (v) => { db().trainers = db().trainers.filter((t) => t.id !== v); E.save(); toast(tr('deleted')); window.SEERA.go('trainers'); }],
    ['data-ap-add', () => M().apModal()],
    ['data-apday', (v) => { S().apptDate = v; window.SEERA.render(); }],
    ['data-apdone', (v) => {
      const a = db().classes.find((x) => x.id === v); if (!a) return;
      a.done = true;
      db().payments.push({ id: 'p' + Date.now().toString().slice(-7), memberId: a.patientId, amount: a.price || 0, expected: a.price || 0, method: 'cash', methodKey: 'cash', date: iso(today()), kind: a.name || tr('kindService') });
      E.save(); toast(tr('saved')); window.SEERA.go('appointments');
    }],
    ['data-apdel', (v) => { if (!confirm(tr('confirmDelete'))) return; db().classes = db().classes.filter((c) => c.id !== v); E.save(); toast(tr('deleted')); window.SEERA.go('appointments'); }],
    ['data-item-add', () => M().itemModal(null)],
    ['data-item-edit', (v) => M().itemModal(v)],
    ['data-item-del', (v) => { db().items = db().items.filter((i) => i.id !== v); E.save(); toast(tr('deleted')); window.SEERA.go('items'); }],
    ['data-addcart', (v) => {
      const it = db().items.find((i) => i.id === v); if (!it) return;
      const cart = S().cart, line = cart.find((l) => l.id === v);
      if (line) { if (line.qty < it.stock) line.qty++; } else cart.push({ id: v, name: it.name, price: it.price, qty: 1 });
      window.SEERA.render();
    }],
    ['data-clear', () => { S().cart = []; S().discount = 0; window.SEERA.render(); }],
    ['data-checkout', () => M().checkout()],
    ['data-inv', (v) => M().invModal(v)],
    ['data-savesettings', () => {
      const f = $('#sform');
      db().settings.name = f.name.value.trim() || db().settings.name;
      db().settings.phone = f.phone.value.trim(); db().settings.address = f.address.value.trim();
      db().settings.taxNo = (f.taxNo && f.taxNo.value.trim()) || '';
      E.save(); toast(tr('s_saved'));
      const bn = document.querySelector('.brand-name'); if (bn) bn.textContent = db().settings.name;
    }],
    ['data-cur-side', (v) => { const st = db().settings; st.cur = Object.assign({}, st.cur, { before: v === 'before' }); E.save(); toast(tr('saved')); window.SEERA.go('settings'); }],
    ['data-cur-dec', (v) => { const st = db().settings; st.cur = Object.assign({}, st.cur, { dec: Number(v) || 0 }); E.save(); toast(tr('saved')); window.SEERA.go('settings'); }],
    ['data-vat-on', (v) => { const st = db().settings; st.vat = Object.assign({}, st.vat, { on: v === '1' }); E.save(); toast(tr('saved')); window.SEERA.go('settings'); }],
    ['data-savecur', () => {
      const st = db().settings, el = $('#cur-sym');
      const sym = (el && el.value.trim()) || E.CUR;
      /* the symbol belongs to the market it was typed in: change country and the new market's
         currency takes over, because a pound sign on riyal amounts is worse than a default */
      st.cur = Object.assign({}, st.cur, { symbol: sym, country: E.COUNTRY });
      E.save(); toast(tr('s_saved')); window.SEERA.go('settings');
    }],
    ['data-plan-add', () => {
      const n = $('#np-name'), pr = $('#np-price'), dy = $('#np-days');
      if (!n || !n.value.trim()) return toast(tr('required'), true);
      db().plans.push({ id: 'p' + Date.now().toString().slice(-5), name: n.value.trim(), price: E.parseMoney(pr.value) || 0, days: parseInt(dy.value, 10) || 30 });
      E.save(); toast(tr('added')); window.SEERA.go(window.SEERA.view);
    }],
    ['data-plan-del', (v) => {
      if (db().plans.length <= 1) return toast(tr('required'), true);
      const used = db().members.filter((m) => m.planId === v).length;
      if (used) return toast(tr('s_plan_used') + ' (' + used + ')', true);
      if (!confirm(tr('confirmDelete'))) return;
      db().plans = db().plans.filter((p) => p.id !== v); E.save(); toast(tr('deleted')); window.SEERA.go(window.SEERA.view);
    }],
    ['data-undo-import', () => {
      const raw = localStorage.getItem('seera:' + E.KIND + ':pre-import');
      if (!raw) return toast(tr('none'), true);
      localStorage.setItem('seera:' + E.KIND + ':v2', raw);
      location.reload();
    }],
    ['data-user-add', async () => {
      const n = $('#nu-name'), pw = $('#nu-pass');
      if (!n || !pw) return;
      if (n.value.trim().length < 2 || pw.value.length < 4) return toast(tr('auth_short'), true);
      if (E.AUTH.users().some((u) => u.name.toLowerCase() === n.value.trim().toLowerCase())) return toast(tr('auth_nouser'), true);
      await E.AUTH.addUser(n.value, pw.value, 'staff');
      E.log('user-add', n.value); E.save(); toast(tr('saved')); window.SEERA.go('settings');
    }],
    ['data-user-del', (v) => {
      const u = E.AUTH.users().find((x) => x.id === v); if (!u) return;
      if (u.role === 'admin') return toast(tr('required'), true);
      if (!confirm(tr('confirmDelete'))) return;
      E.db.users = E.AUTH.users().filter((x) => x.id !== v); E.save(); toast(tr('deleted')); window.SEERA.go('settings');
    }],
    ['data-export', () => {
      E.download('seera-backup-' + iso(today()) + '.json', JSON.stringify(db(), null, 2));
      toast(tr('s_backup') + ' ✓');
    }],
    ['data-import', () => { const f = $('#impFile'); if (f) f.click(); }],
    ['data-reset', () => M().resetAsk()],
    ['data-billtab', (v) => { S().billTab = v; window.SEERA.render(); }],
    ['data-bill-run', () => {
      const list = M().dueList(14);
      toast(tr('b_generate') + ': ' + list.length + ' ' + tr('b_due'), !list.length);
    }],
    ['data-lead-add', () => M().leadModal(null)],
    ['data-lead-edit', (v) => M().leadModal(v)],
    ['data-lead-join', (v) => { const l = db().leads.find((x) => x.id === v); if (!l) return; l.stage = 'joined'; E.save(); M().memberModal(null); toast(tr('l_convert') + ': ' + l.name); }],
    ['data-contract', (v) => M().contractModal(v)],
    ['data-planchange', (v) => M().planChangeModal(v)],
    ['data-msg', (v) => M().msgModal(v)],
    ['data-ctprint', () => window.print()],
    ['data-copymsg', (v) => {
      const t = document.getElementById('mtext');
      if (!t) return;
      navigator.clipboard ? navigator.clipboard.writeText(t.value).then(() => toast(tr('msg_copy') + ' ✓')) : (t.select(), document.execCommand('copy'), toast(tr('msg_copy') + ' ✓'));
      const m = db().members.find((x) => x.id === v);
      if (m) { db().messages = db().messages || []; db().messages.push({ ts: new Date().toISOString(), memberId: v, text: t.value }); E.save(); }
    }],
    ['data-printnow', () => window.print()],
    ['data-cardprint', () => window.print()],
    ['data-printreport', () => window.print()]
  ];

  let wired = false;
  function wireGlobal() {
    if (wired) return; wired = true;
    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-close]') || e.target.id === 'overlay') { M().closeModal(); return; }
      for (const [attr, fn] of ACTIONS) {
        const t = e.target.closest('[' + attr + ']');
        if (t && fn) { e.preventDefault(); fn(t.getAttribute(attr), t); return; }
      }
      const sub = (attr, fn) => { const t = e.target.closest('[' + attr + ']'); if (t) { e.preventDefault(); fn(t.getAttribute(attr)); return true; } return false; };
      if (sub('data-save', (v) => M().saveMember(v || null))) return;
      if (sub('data-dorenew', (v) => M().doRenew(v))) return;
      if (sub('data-dofreeze', (v) => M().doFreeze(v))) return;
      if (sub('data-dopay', (v) => M().doPay(v || null))) return;
      if (sub('data-void-do', (v) => M().doVoid(v))) return;
      if (sub('data-reset-do', () => M().doReset())) return;
      if (sub('data-dopay-force', () => M().savePay(window.__pay))) return;
      if (sub('data-xdel-do', (v) => M().doXdel(v))) return;
      if (sub('data-dotr', (v) => M().doTr(v || null))) return;
      if (sub('data-doitem', (v) => M().doItem(v || null))) return;
      if (sub('data-dobook', (v) => M().doBook(v))) return;
      if (sub('data-doexp', () => M().doExp())) return;
      if (sub('data-docls', () => M().doCls())) return;
      if (sub('data-doap', () => M().doAp())) return;
      if (sub('data-docheckout', () => M().doCheckout())) return;
      if (sub('data-dolead', (v) => M().doLead(v || null))) return;
      if (sub('data-dosign', (v) => M().doSign(v))) return;
      if (sub('data-dopc', (v) => M().doPlanChange(v))) return;
      if (sub('data-roster', (v) => M().rosterModal(v))) return;
      if (sub('data-promote', (v) => M().doPromote(v))) return;
      const q = e.target.closest('[data-qty]');
      if (q) {
        const [idx, d] = q.getAttribute('data-qty').split(':').map(Number);
        const line = S().cart[idx]; if (!line) return;
        const it = db().items.find((i) => i.id === line.id);
        line.qty += d;
        if (it && line.qty > it.stock) line.qty = it.stock;
        if (line.qty <= 0) S().cart.splice(idx, 1);
        window.SEERA.render();
      }
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') M().closeModal(); });
  }

  function bindInputs() {
    const keepFocus = (el, fn) => {
      if (!el) return;
      el.oninput = () => { const pos = el.selectionStart; fn(el.value); window.SEERA.render(); const n = $('#' + el.id); if (n) { n.focus(); n.setSelectionRange(pos, pos); } };
    };
    keepFocus($('#mq'), (v) => { S().q = v; S().page = 1; });
    keepFocus($('#ciq'), (v) => { S().ciQ = v; });
    keepFocus($('#iq'), (v) => { S().itemQ = v; });
    const pm = $('#payMonth'); if (pm) pm.onchange = () => { S().payMonth = pm.value; window.SEERA.render(); };
    const rm = $('#repMonth'); if (rm) rm.onchange = () => { S().month = rm.value; window.SEERA.render(); };
    const rml = document.querySelector('[data-repmonth]');
    if (rml && rm) rml.onclick = () => { try { rm.showPicker(); } catch (e) { rm.focus(); rm.click(); } };
    const disc = $('#disc'); if (disc) disc.oninput = () => { S().discount = parseInt(disc.value, 10) || 0; window.SEERA.render(); };
    const imp = $('#impFile'); if (imp) imp.onchange = () => { if (imp.files[0]) M().doImport(imp.files[0]); };
    const langSel = $('#langSel'); if (langSel) langSel.onchange = () => { try { localStorage.setItem('seera:lang:' + E.KIND, langSel.value); } catch (e) {} location.reload(); };
    const licBtn = $('[data-lic-activate]');
    if (licBtn) licBtn.onclick = async () => {
      const el = $('#licKey'); const key = el ? el.value.trim() : '';
      /* verify first, store only on success: a key with one wrong character used to be written over
         the good one, so a shop that mistyped a character dropped to read-only until it found the key
         and typed it perfectly. The stored key is only ever replaced by one that verifies. */
      const v = key && window.SEERA_LICENCE ? await window.SEERA_LICENCE.verify(key) : { ok: false, reason: 'format' };
      if (v.ok) { const st = db().settings; st.licence = Object.assign({}, st.licence, { key }); E.save(null, { force: true }); }
      await E.loadLicence();
      /* the read-only banner answers to the licence state, not to the last page load */
      const roNow = document.getElementById('roBanner');
      if (!E.licenceReadOnly() && roNow) roNow.remove();
      else if (E.licenceReadOnly() && !roNow) window.SEERA_SHELL && window.SEERA_SHELL();
      /* a key that arrives by email gets line-wrapped, so "format" gets its own sentence: telling a
         paying customer to check his copy is the only useful thing on his worst day */
      /* the sentence is about the key he just pasted, not about the licence that was already stored:
         a refused key used to leave the old one working and still say "activated" */
      const why = v.ok ? 'ok' : (v.reason === 'format' ? 'format' : 'sig');
      toast(why === 'ok' ? tr('s_licence_ok') : why === 'format' ? tr('s_licence_bad_format') : tr('s_licence_bad'));
      window.SEERA.go('settings');
    };
    const vatRate = $('#vat-rate'); if (vatRate) vatRate.onchange = () => { const st = db().settings; st.vat = Object.assign({}, st.vat, { rate: Number(vatRate.value) || 0, rateSet: true }); E.save(); toast(tr('saved')); window.SEERA.go('settings'); };
    const sampleBtn = $('[data-sample-clear]');
    if (sampleBtn) sampleBtn.onclick = () => { if (E.clearSample()) { toast(tr('sample_cleared')); window.SEERA.go('dashboard'); } };
    const countrySel = $('#countrySel'); if (countrySel) countrySel.onchange = () => {
      /* the market's default rate comes back with the market; a rate the owner typed stays his */
      try {
        const st = db().settings;
        if (!(st.vat && st.vat.rateSet)) {
          const m = (window.SEERA_COUNTRIES || {})[countrySel.value] || {};
          st.vat = Object.assign({}, st.vat, { rate: Number(m.vatRate) || 0 });
          E.save();
        }
        localStorage.setItem('seera:country', countrySel.value);
      } catch (e) {}
      location.reload();
    };
  }

  window.SEERA_BIND = function () { wireGlobal(); bindInputs(); };
  /* the drawer closes on a tap outside the rail, and on Escape: a phone user must never be left
     looking at a scrim with no way back */
  document.addEventListener('click', (e) => {
    if (e.target.closest && e.target.closest('#navToggle')) { document.body.classList.toggle('nav-open'); return; }
    if (!document.body.classList.contains('nav-open')) return;
    if (e.target.closest('.sidebar') || e.target.closest('#navToggle')) return;
    document.body.classList.remove('nav-open');
  }, true);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') document.body.classList.remove('nav-open'); });
})();
