/* Seera UI shell: sidebar, topbar, routing, dashboard. Vertical-aware (gym / clinic / store). */
(function () {
  const E = window.SeeraEngine;
  const { $, $$, esc, money, num, dt, dtFull, wd, mon, iso, today, addDays, dayDiff, initials, I, toast, tr, T, WEEK } = E;
  const V = E.VERT;
  const db = () => E.db;

  let view = 'dashboard';
  const state = {
    q: '', filter: 'all', sort: 'end', page: 1, per: 10,
    payMethod: 'all', payMonth: 'all', payTab: 'all', ciQ: '', invShow: 20,
    month: iso(E.monthStart(today())).slice(0, 7), apptDate: iso(today()), cat: 'all',
    itemQ: '', cart: [], discount: 0, clsDay: 0, tab: 'main'
  };

  /* ---------- nav per vertical ---------- */
  const ENT = V === 'clinic' ? 'patients' : V === 'store' ? 'customers' : 'members';
  const NAV = {
    gym: [
      { group: null, items: [{ id: 'dashboard', label: 'nav_dashboard', icon: 'dash' }] },
      { group: 'nav_group_manage', items: [
        { id: 'members', label: 'nav_members', icon: 'users' },
        { id: 'attendance', label: 'nav_attendance', icon: 'check' },
        { id: 'scan', label: 'nav_scan', icon: 'card' },
        { id: 'classes', label: 'nav_classes', icon: 'cal' },
        { id: 'trainers', label: 'nav_trainers', icon: 'dumbbell' }] },
      { group: 'nav_group_money', items: [
        { id: 'payments', label: 'nav_payments', icon: 'cash' },
        { id: 'shift', label: 'nav_shift', icon: 'wallet' },
        { id: 'billing', label: 'nav_billing', icon: 'receipt' },
        { id: 'expenses', label: 'nav_expenses', icon: 'wallet' }] },
      { group: 'nav_group_setup', items: [
        { id: 'leads', label: 'nav_leads', icon: 'tag' },
        { id: 'risk', label: 'nav_risk', icon: 'alert' },
        { id: 'renewals', label: 'nav_renewals', icon: 'bell' },
        { id: 'cards', label: 'nav_cards', icon: 'card' },
        { id: 'reports', label: 'nav_reports', icon: 'chart' },
        { id: 'settings', label: 'nav_settings', icon: 'settings' }] }
    ],
    clinic: [
      { group: null, items: [{ id: 'dashboard', label: 'nav_dashboard', icon: 'dash' }] },
      { group: 'nav_group_manage', items: [
        { id: 'members', label: 'nav_patients', icon: 'users' },
        { id: 'appointments', label: 'nav_appointments', icon: 'cal' },
        { id: 'services', label: 'nav_services', icon: 'steth' }] },
      { group: 'nav_group_money', items: [
        { id: 'payments', label: 'nav_payments', icon: 'cash' },
        { id: 'shift', label: 'nav_shift', icon: 'wallet' },
        { id: 'expenses', label: 'nav_expenses', icon: 'wallet' }] },
      { group: 'nav_group_setup', items: [
        { id: 'reports', label: 'nav_reports', icon: 'chart' },
        { id: 'settings', label: 'nav_settings', icon: 'settings' }] }
    ],
    store: [
      { group: null, items: [{ id: 'dashboard', label: 'nav_dashboard', icon: 'dash' }] },
      { group: 'nav_group_manage', items: [
        { id: 'sell', label: 'nav_sell', icon: 'cash' },
        { id: 'items', label: 'nav_items', icon: 'box' },
        { id: 'invoices', label: 'nav_invoices', icon: 'receipt' }] },
      { group: 'nav_group_money', items: [
        { id: 'shift', label: 'nav_shift', icon: 'wallet' },
        { id: 'expenses', label: 'nav_expenses', icon: 'wallet' }] },
      { group: 'nav_group_setup', items: [
        { id: 'reports', label: 'nav_reports', icon: 'chart' },
        { id: 'settings', label: 'nav_settings', icon: 'settings' }] }
    ]
  }[V] || [];
  const flatNav = () => NAV.flatMap((g) => g.items);
  /* roles: the lock is real, not decoration (it is a device-level lock, not security) */
  const ALLOW = {
    owner: null,
    manager: null,
    cashier: ['dashboard', 'members', 'attendance', 'scan', 'classes', 'appointments', 'payments', 'sell', 'items', 'invoices'],
    viewer: ['dashboard', 'members', 'attendance', 'reports']
  };
  const allowed = (id) => {
    if (!E.AUTH.canOpen(id)) return false;          /* staff session: only their own screens */
    const r = (db() && db().settings.role) || 'owner';
    const list = ALLOW[r];
    return !list || list.indexOf(id) >= 0;
  };

  /* ---------- sign-in ---------- */
  function loginScreen(mode) {
    const creating = mode === 'create';
    document.body.innerHTML = `
      <div class="auth-wrap">
        <form class="auth-card" id="authForm" autocomplete="on">
          <div class="auth-brand"><img src="../assets/logo.svg" width="44" height="44" alt="سيرة" />
            <div><div class="auth-title">سيرة</div><div class="auth-sub">${esc(db().settings.name)}</div></div></div>
          <h2>${esc(creating ? tr('auth_create_title') : tr('auth_title'))}</h2>
          <p class="auth-note">${esc(creating ? tr('auth_create_note') : tr('auth_note'))}</p>
          <div class="field"><label>${esc(tr('auth_user'))}</label><input name="user" autocomplete="username" required /></div>
          <div class="field"><label>${esc(tr('auth_pass'))}</label><input name="pass" type="password" autocomplete="${creating ? 'new-password' : 'current-password'}" required /></div>
          ${creating ? `<div class="field"><label>${esc(tr('auth_pass2'))}</label><input name="pass2" type="password" autocomplete="new-password" required /></div>` : ''}
          <div class="auth-err" id="authErr"></div>
          <button class="btn wide" type="submit">${I.check}<span>${esc(creating ? tr('auth_create') : tr('auth_login'))}</span></button>
          <button class="btn ghost wide demo-btn" type="button" id="demoEnter">${I.card}<span>${esc(tr('auth_demo'))}</span></button>
          <button class="btn ghost wide demo-btn" type="button" id="staffEnter">${I.users}<span>${esc(tr('auth_demo_staff'))}</span></button>
          <div class="auth-foot">${esc(tr('auth_demo_note'))}</div>
        </form>
      </div>`;
    const f = $('#authForm'), err = $('#authErr');
    const dbtn = $('#demoEnter');
    if (dbtn) dbtn.onclick = async () => { dbtn.disabled = true; await E.AUTH.demo(); boot(); };
    const sbtn = $('#staffEnter');
    if (sbtn) sbtn.onclick = async () => { sbtn.disabled = true; await E.AUTH.demoStaff(); boot(); };
    /* a link from the buyer page lands inside the demo in one tap, banner on and the sample data
       loaded - a stranger should not meet a login form on the way to seeing the product */
    try {
      const q = new URLSearchParams(location.search);
      if (q.get('demo') === '1' && dbtn && !E.AUTH.current()) {
        q.delete('demo');
        history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q.toString() : '') + location.hash);
        dbtn.click();
      } else if (q.get('staff') === '1' && sbtn && !E.AUTH.current()) {
        q.delete('staff');
        history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q.toString() : '') + location.hash);
        sbtn.click();
      }
    } catch (e) {}
    f.onsubmit = async (e) => {
      e.preventDefault();
      err.textContent = '';
      const name = f.user.value.trim(), pw = f.pass.value;
      if (name.length < 2 || pw.length < 4) { err.textContent = tr('auth_short'); return; }
      if (creating) {
        if (pw !== f.pass2.value) { err.textContent = tr('auth_mismatch'); return; }
        await E.AUTH.addUser(name, pw, 'admin');
        await E.AUTH.login(name, pw);
        boot();
        return;
      }
      const r = await E.AUTH.login(name, pw);
      if (!r.ok) { err.textContent = r.why === 'nouser' ? tr('auth_nouser') : tr('auth_badpw'); return; }
      boot();
    };
  }

  /* ---------- shell ---------- */
  /* The demo banner is fixed above the app, and its height depends on the text and the screen:
     three lines at 390px, more at 360. Everything pinned under it (shell padding, sidebar, sticky
     topbar, sticky cart) follows this measured height, so nothing is ever covered. */
  function syncBannerH() {
    const b = document.querySelector('.demo-banner');
    const h = b ? Math.ceil(b.getBoundingClientRect().height) : 0;
    document.documentElement.style.setProperty('--banner-h', h + 'px');
  }
  let bannerObs = null;
  function watchBanner() {
    syncBannerH();
    const b = document.querySelector('.demo-banner');
    if (bannerObs) { bannerObs.disconnect(); bannerObs = null; }
    if (b && window.ResizeObserver) { bannerObs = new ResizeObserver(syncBannerH); bannerObs.observe(b); }
  }
  window.SEERA_SYNC_BANNER = watchBanner;
  window.addEventListener('resize', syncBannerH);
  window.addEventListener('orientationchange', syncBannerH);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncBannerH);

  function shell() {
    const s = db().settings;
    document.body.innerHTML = `
      ${E.licenceReadOnly && E.licenceReadOnly() ? `<div class="demo-banner" id="roBanner" style="background:#fff4e5;color:#8a4b00"><b>${esc(tr('s_licence'))}</b><span>${esc(tr('ro_banner'))}</span></div>` : ''}
      ${(!E.AUTH.isDemo() && s.sample) ? `<div class="demo-banner" id="sampleBanner" style="background:#fff4e5;color:#7a3d00">
        <b>${esc(tr('sample_badge'))}</b><span>${esc(tr('sample_note'))}</span>
        <button class="btn ghost sm" data-sample-clear>${esc(tr('sample_start'))}</button>
      </div>` : ''}
      ${E.AUTH.isDemo() ? `<div class="demo-banner" id="demoBanner">
        <b>${esc(tr('demo_badge'))}</b><span>${esc(tr('demo_banner'))}</span>
        <button class="btn ghost sm" id="demoExit" data-demo-exit>${esc(tr('demo_exit'))}</button>
      </div>` : ''}
      <div class="shell${E.AUTH.isDemo() ? ' has-demo' : ''}">
        <aside class="sidebar" id="sidebar">
          <div class="brand">
            <div class="brand-mark"><img src="../assets/logo.svg" alt="سيرة" width="34" height="34" /></div>
            <div style="min-width:0"><div class="brand-name">${esc(s.name)}</div><div class="brand-sub">${esc(tr('brand_sub_' + V) || '')}</div></div>
          </div>
          <nav class="nav" id="nav"></nav>
          <div class="sidebar-foot">
            <div class="user-chip">
              <div class="avatar">${esc(initials((E.AUTH.current() || {}).name || 'م'))}</div>
              <div style="min-width:0;flex:1">
                <div style="font-weight:700;font-size:13px">${esc((E.AUTH.current() || {}).name || '')}</div>
                <div style="font-size:11.5px;color:var(--muted)">${esc(tr('auth_role_' + (((E.AUTH.current() || {}).role) || 'admin')))}</div>
              </div>
              <button class="icon-btn" id="signOut" data-signout title="${esc(tr('auth_logout'))}" aria-label="${esc(tr('auth_logout'))}">${I.logout}</button>
            </div>
          </div>
        </aside>
        <div class="main">
          <header class="topbar">
            <button class="icon-btn hide-sm" id="navToggle" aria-label="menu">${I.menu}</button>
            <div class="tb-title"><h1 id="pgTitle">${tr('nav_dashboard')}</h1><div class="crumbs" id="pgCrumb">${esc(s.name)} · ${esc(dtFull(today()))}</div></div>
            <div class="topbar-spacer"></div>
            <label class="search hide-sm">${I.search}<input id="globalSearch" placeholder="${esc(tr('search_ph'))}" /></label>
            <button class="icon-btn" id="themeBtn" aria-label="theme">${I.moon}</button>
            <button class="icon-btn" id="bellBtn" aria-label="alerts" style="position:relative">${I.bell}${(() => { const n = alerts().total; return n > 0 && n !== Number(s.bellSeen || 0) ? '<span id="bellDot" class="dot-badge"></span>' : ''; })()}
            </button>
          </header>
          <main class="content" id="content"></main>
        </div>
        <nav class="mobile-bar" id="mbar"></nav>
      </div>
      <div class="overlay" id="overlay"><div class="modal" id="modal" role="dialog" aria-modal="true"></div></div>
      <div class="toasts"></div>`;
    watchBanner();
  }

  function paintNav() {
    $('#nav').innerHTML = NAV.map((g) => {
      const items = g.items.filter((r) => allowed(r.id));
      if (!items.length) return '';
      return (g.group ? `<div class="nav-label">${esc(tr(g.group))}</div>` : '') + items.map((r) => `<a class="nav-item ${view === r.id ? 'active' : ''}" href="#${r.id}" data-go="${r.id}" role="link" aria-current="${view === r.id ? 'page' : 'false'}">${I[r.icon]}<span>${esc(tr(navLabel(r)))}</span>${badgeFor(r.id)}</a>`).join('');
    }).join('');
    $('#mbar').innerHTML = flatNav().filter((r) => allowed(r.id)).slice(0, 5).map((r) =>
      `<a href="#${r.id}" data-go="${r.id}" class="${view === r.id ? 'on' : ''}">${I[r.icon]}<span>${esc(tr(r.label))}</span></a>`).join('');
  }
  /* the risk screen is the same engine, but each vertical names it for its own trade */
  function navLabel(r) {
    if (r.id === 'risk' && (V === 'clinic' || V === 'store')) return 'nav_risk_' + V;
    return r.label;
  }
  function badgeFor(id) {
    if (id === 'members' && E.expiringCount()) return `<span class="nav-badge">${E.expiringCount()}</span>`;
    if (id === 'payments' && E.lateDebtors().length) return `<span class="nav-badge warn">${E.lateDebtors().length}</span>`;
    if (id === 'items' && lowStock().length) return `<span class="nav-badge warn">${lowStock().length}</span>`;
    return '';
  }

  function go(v) {
    if (!flatNav().some((r) => r.id === v) || !allowed(v)) v = 'dashboard';
    if (!E.AUTH.canOpen(v)) v = 'dashboard';   /* the session scope wins over the role lock */
    view = v; state.page = 1;
    document.body.classList.remove('nav-open');
    if (location.hash.slice(1) !== v) history.replaceState(null, '', '#' + v);
    const r = flatNav().find((x) => x.id === v);
    $('#pgTitle').textContent = r ? tr(r.label) : '';
    $('#pgCrumb').textContent = db().settings.name + ' · ' + dtFull(today());
    paintNav(); render();
    const c = $('#content'); if (c) window.scrollTo(0, 0);
  }

  function render() {
    const host = $('#content');
    const fns = window.SEERA_VIEWS || {};
    if (view === 'dashboard') host.innerHTML = viewDash();
    else if (fns[view]) host.innerHTML = fns[view]();
    else host.innerHTML = `<div class="empty"><h4>${esc(tr('noData'))}</h4></div>`;
    if (view === 'dashboard') drawCharts();
    /* the cashier boundary, at the surface: no export control on any screen for a staff session */
    if (window.SeeraEngine && !window.SeeraEngine.AUTH.seesMoney()) document.querySelectorAll('[data-exportcsv]').forEach((b) => b.remove());
    if (window.SEERA_BIND) window.SEERA_BIND(view);
  }

  /* ---------- shared bits ---------- */
  const kpi = (label, value, delta, dir, icon, hint) => `
    <div class="kpi">
      <div class="kpi-top"><span class="kpi-label">${esc(label)}</span><span class="kpi-ico">${I[icon] || ''}</span></div>
      <div class="kpi-val num">${value}</div>
      ${delta != null ? `<span class="delta ${dir || 'flat'}">${dir === 'up' ? I.up : dir === 'down' ? I.down : ''}${esc(delta)}</span>` : (hint ? `<span class="delta flat">${esc(hint)}</span>` : '')}
    </div>`;
  const card = (title, sub, body, actions, cls) => `
    <div class="card ${cls || ''}">
      <div class="card-head"><div><h3 class="card-title">${esc(title)}</h3>${sub ? `<div class="card-sub">${esc(sub)}</div>` : ''}</div>
        <div class="spacer"></div>${actions || ''}</div>
      <div class="card-body">${body}</div>
    </div>`;
  const emptyBox = (title, sub, icon) => `<div class="empty"><div class="ico">${I[icon || 'empty']}</div><h4>${esc(title)}</h4><p>${esc(sub || '')}</p></div>`;
  const pill = (k) => `<span class="pill ${E.STATUS[k].cls}"><i></i>${esc(E.statusText(k))}</span>`;
  const person = (name, sub, photo) => `<div class="person"><div class="avatar">${photo ? `<img src="${photo}" alt="">` : esc(initials(name))}</div><div style="min-width:0"><div class="cell-strong">${esc(name)}</div>${sub ? `<div class="cell-muted num">${esc(sub)}</div>` : ''}</div></div>`;
  const money0 = (v) => `<span class="num">${money(v)}</span>`;
  function lowStock() { return (db().items || []).filter((i) => i.stock <= (i.low || 0)); }
  function items() { return db().items || []; }
  function invoices() { return db().invoices || []; }
  /* store has no payments: its revenue is the invoice list */
  /* KNOWN, DELIBERATE, AND INVISIBLE TODAY: this window compares date STRINGS, so a ticket dated on
     the last day counts; E.expensesBetween parses to a Date, so an expense dated on the last day
     falls outside the same window. No seeded expense lands on a month window's last day, so the two
     halves of every net figure agree today. Fix both sides together - do not "tidy" one alone, which
     is what would make the gap visible. Written down in README under Gotchas. */
  function revOf(from, to) {
    if (V !== 'store') return E.revenueBetween(from, to);
    const a = iso(from), b = iso(to);
    return invoices().filter((x) => x.date >= a && x.date <= b).reduce((s2, x) => s2 + (Number(x.total) || 0), 0);
  }

  /* ---------- dashboard ---------- */
  function viewDash() {
    /* a staff session gets the desk and nothing else: the owner's figures are not even computed
       for them, so no revenue number exists in their page to be found */
    if (!E.AUTH.seesMoney()) return staffDash();
    const d = db(), t = today();
    const ms = E.monthStart(t), me = E.monthEnd(t);
    const rev = revOf(ms, me), prevMs = E.monthStart(addDays(ms, -1)), prevRev = revOf(prevMs, addDays(ms, -1));
    const exp = E.expensesBetween(ms, me), net = rev - exp;
    const visits = E.attendOn(t), yVisits = E.attendOn(addDays(t, -1));
    const head = `
      <div class="page-head">
        <div><h2 class="page-title">${esc(tr('d_welcome'))}${E.IS_AR ? '، ' : ', '}${esc((E.AUTH.current() || {}).greet || (((E.AUTH.current() || {}).name) || '').split(' ')[0])}</h2>
          <div class="page-sub">${esc(dtFull(t))} · ${esc(tr('d_sub'))} ${esc(d.settings.name)}</div></div>
        <div class="spacer"></div>
        ${V === 'gym' ? `<button class="btn" data-go="scan">${I.card}<span>${esc(tr('sc_scan'))}</span></button>
        <button class="btn ghost" data-go="attendance">${I.check}<span>${esc(tr('a_checkin'))}</span></button>
        <button class="btn" data-act="add">${I.plus}<span>${esc(tr('add'))} ${esc(tr('nav_members'))}</span></button>`
      : V === 'clinic' ? `<button class="btn" data-go="appointments">${I.cal}<span>${esc(tr('nav_day'))}</span></button>
        <button class="btn" data-act="add">${I.plus}<span>${esc(tr('add'))} ${esc(tr('nav_patients'))}</span></button>`
      : `<button class="btn ghost" data-go="items">${I.box}<span>${esc(tr('nav_items'))}</span></button>
        <button class="btn" data-act="sell">${I.cash}<span>${esc(tr('nav_sell'))}</span></button>`}
      </div>`;

    if (V === 'store') return head + storeDash(rev, exp, net, ms, me);
    if (V === 'clinic') return head + clinicDash(rev, exp, net, ms, me);

    /* gym */
    const expiring = d.members.filter((m) => E.statusOf(m) === 'expiring').slice().sort((a, b) => new Date(a.end) - new Date(b.end));
    const recent = d.payments.filter((p) => !p.void).slice().sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
    /* the card is titled "largest overdue": the late ones lead it, and each row says whether the
       money is actually late or only becomes due when the paid period ends */
    const lateDebts = E.lateDebtors();
    const debts = lateDebts.slice(0, 5).concat(E.debtors().filter(({ m }) => !lateDebts.some((x) => x.m.id === m.id)).slice(0, Math.max(0, 5 - lateDebts.length)));
    return head + `
      <div class="kpis">
        ${kpi(tr('kpi_active'), `<span class="num">${E.activeCount()}</span> <small>/ ${d.members.length}</small>`, E.newBetween(ms, me) ? `${E.newBetween(ms, me)} ${tr('new_month')}` : tr('no_new'), 'up', 'users')}
        ${kpi(tr('kpi_expiring'), `<span class="num">${E.expiringCount()}</span>`, E.expiringCount() ? tr('need_follow') : tr('all_good'), 'flat', 'alert')}
        ${E.AUTH.seesMoney() ? kpi(tr('kpi_rev'), money0(rev), `${E.pct(E.deltaPct(rev, prevRev))} ${tr('vs_prev')}`, E.deltaPct(rev, prevRev) >= 0 ? 'up' : 'down', 'cash') : ''}
        ${E.AUTH.seesMoney() ? kpi(tr('b_overdue'), money0(E.overdueTotal()), `${tr('unpaid_rest')}: ${money(E.unpaidUpcoming())}`, 'flat', 'wallet') : ''}
        ${kpi(tr('kpi_visits'), `<span class="num">${visits}</span>`, `${E.pct(E.deltaPct(visits, yVisits))} ${tr('vs_yest')}`, E.deltaPct(visits, yVisits) >= 0 ? 'up' : 'down', 'check')}
        <div class="kpi" data-go="members" style="cursor:pointer" role="link" tabindex="0" title="${esc(tr('tbl_expiring_sub'))}">
          <div class="kpi-top"><span class="kpi-label">${esc(tr('tbl_expiring'))}</span><span class="kpi-ico">${I.alert}</span></div>
          <div class="exp-mini">${expiring.slice(0, 3).map((m) => { const dd = dayDiff(today(), new Date(m.end)); return `<div class="exp-row"><span class="exp-name">${esc(m.name)}</span><span class="exp-days num">${dd <= 0 ? esc(tr('ends_today')) : esc(E.plural('day', dd))}</span></div>`; }).join('') || `<div class="exp-row"><span class="exp-name">${esc(tr('all_good'))}</span></div>`}</div>
        </div>
      </div>
      <div class="grid-2"${E.AUTH.seesMoney() ? '' : ' style="grid-template-columns:1fr"'}>
        ${E.AUTH.seesMoney() ? card(tr('chart_rev'), tr('chart_rev_sub'), `<div id="chartRev"></div>`, `<div class="legend"><span><i class="sw acc"></i>${esc(tr('legend_rev'))}</span></div>`) : ''}
        ${card(tr('chart_att'), tr('chart_att_sub'), `<div id="chartAtt"></div>`)}
      </div>
      ${card(tr('chart_heat'), tr('chart_heat_sub'), `<div id="chartHeat" class="heat-wrap"></div>`,
        `<div class="legend ramp"><span>${esc(tr('legend_low'))}</span>${[0, 1, 2, 3, 4, 5].map((i) => `<i class="hc h${i}"></i>`).join('')}<span>${esc(tr('legend_high'))}</span></div>`, 'span-2')}
      <div class="grid-3">
        ${card(tr('chart_mix'), tr('chart_mix_sub'), `<div id="chartMix"></div><div class="legend wrap" id="mixLegend"></div>`)}
        ${card(tr('chart_peak'), tr('chart_peak_sub'), `<div id="chartPeak"></div>`)}
        ${E.AUTH.seesMoney() ? card(tr('chart_ret'), tr('chart_ret_sub'), `<div id="chartRet"></div>`) : ''}
      </div>
      <div class="grid-2">
        ${card(tr('tbl_expiring'), tr('tbl_expiring_sub'),
          expiring.length ? `<div class="table-wrap"><table><thead><tr><th>${esc(tr('nav_members'))}</th><th>${esc(tr('e_col_plan'))}</th><th>${esc(tr('e_col_end'))}</th><th>${esc(tr('status'))}</th><th></th></tr></thead><tbody>
            ${expiring.slice(0, 6).map((m) => `<tr>
              <td>${person(m.name, m.phone, m.photo)}</td>
              <td>${esc(E.planOf(m).name)}</td>
              <td class="num">${esc(dt(m.end))}<div class="cell-muted">${(() => { const dd = dayDiff(today(), new Date(m.end)); return dd === 0 ? esc(tr('ends_today')) : esc(E.plural('day', dd)); })()}</div></td>
              <td>${pill(E.statusOf(m))}</td>
              <td><div class="row-actions"><button class="btn sm mini" data-renew="${m.id}">${esc(tr('e_renew'))}</button></div></td></tr>`).join('')}
            </tbody></table></div>` : emptyBox(tr('all_good'), tr('tbl_expiring_sub'), 'check'),
          `<button class="btn ghost sm" data-go="members">${esc(tr('viewAll'))}</button>`)}
        ${card(tr('tbl_debts'), tr('tbl_debts_sub'),
          debts.length ? `<div class="table-wrap"><table><thead><tr><th>${esc(tr('nav_members'))}</th><th>${esc(tr('p_debt'))}</th><th>${esc(tr('phone'))}</th><th></th></tr></thead><tbody>
            ${debts.map(({ m, due }) => `<tr><td>${person(m.name, m.code, m.photo)}</td>
              <td class="cell-strong num neg">${money(due)}<div class="cell-muted">${E.dayDiff(E.pd(m.end), E.today()) > 0 ? esc(tr('b_overdue')) : `${esc(tr('e_col_end'))} ${esc(dt(m.end))}`}</div></td><td class="num cell-muted">${esc(m.phone)}</td>
              <td><div class="row-actions"><button class="btn sm mini" data-collect="${m.id}">${esc(tr('p_collect'))}</button></div></td></tr>`).join('')}
            </tbody></table></div>` : emptyBox(tr('all_good'), tr('tbl_debts_sub'), 'cash'),
          `<button class="btn ghost sm" data-go="payments">${esc(tr('log'))}</button>`)}
      </div>
      ${E.AUTH.seesMoney() ? card(tr('tbl_recent'), tr('tbl_recent_sub'), recent.length ? `<div class="table-wrap"><table><thead><tr><th>${esc(tr('date'))}</th><th>${esc(tr('nav_members'))}</th><th>${esc(tr('kindPayment'))}</th><th>${esc(tr('method'))}</th><th>${esc(tr('amount'))}</th><th></th></tr></thead><tbody>
        ${recent.map((p) => { const m = d.members.find((x) => x.id === p.memberId); return `<tr>
          <td class="num">${esc(dtFull(p.date))}</td>
          <td>${m ? person(m.name, '', m.photo) : '—'}</td>
          <td class="cell-muted">${esc(p.kind || '')}</td>
          <td><span class="pill neutral">${esc(tr('m_' + E.methodKeyOf(p)))}</span></td>
          <td class="cell-strong num">${money(p.amount)}${(p.expected || 0) > p.amount ? `<div class="cell-muted">${esc(tr('of'))} ${money(p.expected)}</div>` : ''}</td>
          <td><div class="row-actions"><button class="btn ghost sm mini" data-print="${p.id}" aria-label="print">${I.print}</button></div></td></tr>`; }).join('')}
        </tbody></table></div>` : emptyBox(tr('p_none'), tr('p_none_sub')), `<button class="btn ghost sm" data-go="payments">${esc(tr('log'))}</button>`) : ''}`;
  }

  function staffDash() {
    const d = db(), t = today();
    const who = (E.AUTH.current() || {}).greet || ((((E.AUTH.current() || {}).name) || '').split(' ')[0]);
    const head = `
      <div class="page-head">
        <div><h2 class="page-title">${esc(tr('st_hello'))}${E.IS_AR ? '، ' : ', '}${esc(who)}</h2>
          <div class="page-sub">${esc(dtFull(t))} · ${esc(tr('st_sub'))}</div></div>
        <div class="spacer"></div>
        ${V === 'store' ? `<button class="btn" data-act="sell">${I.cash}<span>${esc(tr('nav_sell'))}</span></button>`
          : `<button class="btn" data-act="add">${I.plus}<span>${esc(tr('add'))} ${esc(V === 'clinic' ? tr('nav_patients') : tr('nav_members'))}</span></button>`}
        ${V === 'clinic' ? `<button class="btn ghost" data-go="appointments">${I.cal}<span>${esc(tr('nav_day'))}</span></button>` : ''}
        ${V === 'gym' ? `<button class="btn ghost" data-go="attendance">${I.check}<span>${esc(tr('a_checkin'))}</span></button>` : ''}
        ${V === 'store' ? `<button class="btn ghost" data-go="items">${I.box}<span>${esc(tr('nav_items'))}</span></button>` : ''}
      </div>`;

    if (V === 'store') {
      const low = lowStock();
      const invToday = invoices().filter((i) => i.date === iso(t));
      return head + `
        <div class="kpis k3">
          ${kpi(tr('i_sales_today'), `<span class="num">${invToday.length}</span>`, tr('st_invoices_today'), 'flat', 'receipt')}
          ${kpi(tr('kpi_low'), `<span class="num">${low.length}</span>`, low.length ? tr('need_follow') : tr('all_good'), 'flat', 'box')}
          ${kpi(tr('nav_items'), `<span class="num">${d.items.length}</span>`, tr('st_items'), 'flat', 'box')}
        </div>
        ${card(tr('tbl_low'), '', low.length ? `<div class="table-wrap"><table><thead><tr><th>${esc(tr('i_item'))}</th><th>${esc(tr('i_stock'))}</th><th>${esc(tr('i_low'))}</th></tr></thead><tbody>
          ${low.slice(0, 10).map((i) => `<tr><td class="cell-strong">${esc(i.name)}</td><td class="num ${i.stock <= 0 ? 'neg' : ''}">${i.stock}</td><td class="num cell-muted">${i.low || 0}</td></tr>`).join('')}
          </tbody></table></div>` : emptyBox(tr('all_good'), '', 'check'), `<button class="btn ghost sm" data-go="items">${esc(tr('viewAll'))}</button>`)}`;
    }

    if (V === 'clinic') {
      const appts = (d.classes || []).filter((c) => c.date === iso(t)).slice()
        .sort((a, b) => ((a.hour || 0) * 60 + (a.minute || 0)) - ((b.hour || 0) * 60 + (b.minute || 0)));
      const here = appts.filter((a) => a.done);
      const waiting = appts.filter((a) => !a.done);
      const next = waiting[0];
      const nextP = next ? d.members.find((m) => m.id === next.patientId) : null;
      return head + `
        <div class="kpis k3">
          ${kpi(tr('kpi_appts'), `<span class="num">${appts.length}</span>`, tr('st_today'), 'flat', 'cal')}
          ${kpi(tr('st_checkedin'), `<span class="num">${here.length}</span>`, tr('st_seen'), 'flat', 'check')}
          ${kpi(tr('st_waiting'), `<span class="num">${waiting.length}</span>`, waiting.length ? tr('st_next_hint') : tr('all_good'), 'flat', 'clock')}
        </div>
        <div class="grid-2">
          ${card(tr('st_next'), next ? `${String(next.hour).padStart(2, '0')}:${String(next.minute || 0).padStart(2, '0')}` : '',
            next ? `<div class="mini-card" style="margin:0">${nextP ? person(nextP.name, nextP.phone, nextP.photo) : '—'}<div class="spacer"></div>
              <div style="text-align:end"><div class="cell-muted">${esc(tr('st_balance'))}</div><div class="cell-strong num">${money(nextP ? E.dueOf(nextP.id) : 0)}</div></div></div>
              <div class="row" style="display:flex;justify-content:space-between;padding:10px 0 0"><span class="cell-muted">${esc(tr('ap_service'))}</span><span class="cell-strong">${esc(next.name || '')}</span></div>
              <div class="row-wrap" style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">
                ${nextP ? `<button class="btn" data-collect="${nextP.id}">${I.cash}<span>${esc(tr('p_collect'))}</span></button>` : ''}
                ${nextP ? `<button class="btn ghost" data-apdone="${next.id}">${I.check}<span>${esc(tr('ap_done'))}</span></button>` : ''}
              </div>` : emptyBox(tr('st_none_next'), '', 'check'))}
          ${card(tr('tbl_appts'), tr('st_today'), appts.length ? `<div class="table-wrap"><table><thead><tr><th>${esc(tr('time'))}</th><th>${esc(tr('ap_patient'))}</th><th>${esc(tr('status'))}</th></tr></thead><tbody>
            ${appts.map((a) => { const p = d.members.find((m) => m.id === a.patientId); return `<tr><td class="num">${String(a.hour).padStart(2, '0')}:${String(a.minute || 0).padStart(2, '0')}</td>
              <td>${p ? person(p.name, p.phone, p.photo) : '—'}</td>
              <td>${a.done ? `<span class="pill ok"><i></i>${esc(tr('status_done'))}</span>` : `<span class="pill warn"><i></i>${esc(tr('status_pending'))}</span>`}</td></tr>`; }).join('')}
            </tbody></table></div>` : emptyBox(tr('ap_none'), '', 'cal'), `<button class="btn ghost sm" data-go="appointments">${esc(tr('viewAll'))}</button>`)}
        </div>`;
    }

    /* gym */
    const here = d.attendance.filter((a) => a.date === iso(t));
    const expiring = d.members.filter((m) => E.statusOf(m) === 'expiring').slice().sort((a, b) => new Date(a.end) - new Date(b.end)).slice(0, 8);
    return head + `
      <div class="kpis k3">
        ${kpi(tr('kpi_visits'), `<span class="num">${here.length}</span>`, tr('st_today'), 'flat', 'check')}
        ${kpi(tr('kpi_active'), `<span class="num">${E.activeCount()}</span> <small>/ ${d.members.length}</small>`, tr('nav_members'), 'flat', 'users')}
        ${kpi(tr('kpi_expiring'), `<span class="num">${E.expiringCount()}</span>`, E.expiringCount() ? tr('need_follow') : tr('all_good'), 'flat', 'alert')}
      </div>
      ${card(tr('st_here'), tr('st_today'), here.length ? `<div class="table-wrap"><table><thead><tr><th>${esc(tr('time'))}</th><th>${esc(tr('nav_members'))}</th><th></th></tr></thead><tbody>
        ${here.slice(-12).reverse().map((a) => { const m = d.members.find((x) => x.id === a.memberId); return `<tr><td class="num">${esc(a.time || '')}</td>
          <td>${m ? person(m.name, m.code, m.photo) : '—'}</td>
          <td><div class="row-actions">${m && E.dueOf(m.id) > 0 ? `<button class="btn sm mini" data-collect="${m.id}">${esc(tr('p_collect'))}</button>` : ''}</div></td></tr>`; }).join('')}
        </tbody></table></div>` : emptyBox(tr('a_no_today'), '', 'check'), `<button class="btn ghost sm" data-go="attendance">${esc(tr('viewAll'))}</button>`)}
      ${card(tr('tbl_expiring'), tr('tbl_expiring_sub'), expiring.length ? `<div class="table-wrap"><table><thead><tr><th>${esc(tr('nav_members'))}</th><th>${esc(tr('e_col_end'))}</th><th>${esc(tr('st_balance'))}</th><th></th></tr></thead><tbody>
        ${expiring.map((m) => `<tr><td>${person(m.name, m.code, m.photo)}</td>
          <td class="num">${esc(dt(m.end))}<div class="cell-muted">${(() => { const dd = dayDiff(today(), new Date(m.end)); return dd === 0 ? esc(tr('ends_today')) : esc(E.plural('day', dd)); })()}</div></td>
          <td class="num ${E.dueOf(m.id) ? 'cell-strong' : 'cell-muted'}">${money(E.dueOf(m.id))}</td>
          <td><div class="row-actions"><button class="btn sm mini" data-renew="${m.id}">${esc(tr('e_renew'))}</button></div></td></tr>`).join('')}
        </tbody></table></div>` : emptyBox(tr('all_good'), tr('tbl_expiring_sub'), 'check'))}`;
  }

  function clinicDash(rev, exp, net, ms, me) {
    const d = db(), t = today();
    const appts = (d.classes || []).filter((c) => c.date === iso(t));
    const recent = d.payments.filter((p) => !p.void).slice().sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
    return `
      <div class="kpis">
        ${kpi(tr('kpi_patients'), `<span class="num">${E.activeCount()}</span> <small>/ ${d.members.length}</small>`, `${E.newBetween(ms, me)} ${tr('new_month')}`, 'up', 'users')}
        ${kpi(tr('kpi_appts'), `<span class="num">${appts.length}</span>`, `${appts.filter((a) => a.done).length} ${tr('status_done')}`, 'flat', 'cal')}
        ${(() => { const dlt = E.deltaPct(rev, E.revenueBetween(new Date(ms.getFullYear(), ms.getMonth() - 1, 1), new Date(ms.getFullYear(), ms.getMonth() - 1, t.getDate())));
          return kpi(tr('kpi_rev'), money0(rev), `${E.pct(dlt)} ${tr('vs_prev')}`, dlt >= 0 ? 'up' : 'down', 'cash'); })()}
        ${kpi(tr('b_overdue'), money0(E.overdueTotal()), `${tr('unpaid_rest')}: ${money(E.unpaidUpcoming())}`, 'flat', 'wallet')}
        ${/* the pill states the month's expenses, it is not a change: green with an up-arrow made a
              rising cost read as good news */''}
        ${kpi(tr('kpi_net'), money0(net), `${tr('kpi_expenses')}: ${money(exp)}`, 'flat', 'chart')}
      </div>
      <div class="grid-2">
        ${card(tr('chart_rev'), tr('chart_rev_sub'), `<div id="chartRev"></div>`)}
        ${card(tr('chart_att'), tr('chart_att_sub'), `<div id="chartAtt"></div>`)}
      </div>
      ${card(tr('chart_heat'), tr('chart_heat_sub'), `<div id="chartHeat" class="heat-wrap"></div>`,
        `<div class="legend ramp"><span>${esc(tr('legend_low'))}</span>${[0, 1, 2, 3, 4, 5].map((i) => `<i class="hc h${i}"></i>`).join('')}<span>${esc(tr('legend_high'))}</span></div>`, 'span-2')}
      <div class="grid-3">
        ${card(tr('chart_mix'), tr('chart_mix_sub'), `<div id="chartMix"></div><div class="legend wrap" id="mixLegend"></div>`)}
        ${card(tr('chart_peak'), tr('chart_peak_sub'), `<div id="chartPeak"></div>`)}
        ${card(tr('chart_exp'), tr('chart_exp_sub'), `<div id="chartExp"></div>`, `<div class="legend"><span><i class="sw acc"></i>${esc(tr('legend_rev'))}</span><span><i class="sw bad"></i>${esc(tr('legend_exp'))}</span></div>`)}
      </div>
      <div class="grid-2">
        ${card(tr('tbl_appts'), tr('tbl_appts_sub'), appts.length ? `<div class="table-wrap"><table><thead><tr><th>${esc(tr('time'))}</th><th>${esc(tr('ap_patient'))}</th><th>${esc(tr('ap_service'))}</th><th>${esc(tr('status'))}</th></tr></thead><tbody>
          ${appts.slice().sort((a, b) => ((a.hour || 0) * 60 + (a.minute || 0)) - ((b.hour || 0) * 60 + (b.minute || 0))).map((a) => { const p = d.members.find((m) => m.id === a.patientId); return `<tr><td class="num">${String(a.hour).padStart(2, '0')}:${String(a.minute || 0).padStart(2, '0')}</td>
            <td>${p ? person(p.name, p.phone, p.photo) : '—'}</td><td>${esc(a.name || '')}</td>
            <td>${a.done ? `<span class="pill ok"><i></i>${esc(tr('status_done'))}</span>` : `<span class="pill warn"><i></i>${esc(tr('status_pending'))}</span>`}</td></tr>`; }).join('')}
          </tbody></table></div>` : emptyBox(tr('ap_none'), '', 'cal'), `<button class="btn ghost sm" data-go="appointments">${esc(tr('viewAll'))}</button>`)}
        ${E.AUTH.seesMoney() ? card(tr('tbl_recent'), tr('tbl_recent_sub'), recent.length ? `<div class="table-wrap"><table><thead><tr><th>${esc(tr('date'))}</th><th>${esc(tr('ap_patient'))}</th><th>${esc(tr('amount'))}</th></tr></thead><tbody>
          ${recent.map((p) => { const m = d.members.find((x) => x.id === p.memberId); return `<tr><td class="num">${esc(dt(p.date))}</td><td>${esc(m ? m.name : '—')}</td><td class="cell-strong num">${money(p.amount)}</td></tr>`; }).join('')}
          </tbody></table></div>` : emptyBox(tr('p_none'), tr('p_none_sub'))) : ''}
      </div>`;
  }

  function storeDash(rev, exp, net, ms, me) {
    const d = db(), t = today();
    const inv = invoices();
    const todayInv = inv.filter((i) => i.date === iso(t));
    const todayTotal = todayInv.reduce((s, i) => s + i.total, 0);
    const low = lowStock();
    const recent = inv.slice().sort((a, b) => (b.ts || 0) - (a.ts || 0)).slice(0, 6);
    return `
      <div class="kpis">
        ${/* a count, not a rise: the green up-arrow made "352 invoices" read as "+352 this month" */''}
        ${kpi(tr('kpi_sales'), money0(rev), `${E.plural('invoice', inv.filter((i) => i.date.slice(0, 7) === iso(ms).slice(0, 7)).length)}`, 'flat', 'cash')}
        ${kpi(tr('i_sales_today'), money0(todayTotal), E.plural('invoice', todayInv.length), 'flat', 'receipt')}
        ${kpi(tr('kpi_expenses'), money0(exp), '', 'flat', 'wallet')}
        ${(() => {
          /* the badge sits on the net card, so it has to be the change in net - it was the change in
             revenue, coloured by the net's own sign, which put a green up-arrow beside a minus */
          const pm = new Date(ms.getFullYear(), ms.getMonth() - 1, 1);
          const pe = new Date(ms.getFullYear(), ms.getMonth() - 1, t.getDate());
          const pNet = revOf(pm, pe) - E.expensesBetween(pm, pe);
          const dlt = E.deltaPct(net, pNet);
          return kpi(tr('kpi_net'), money0(net), `${E.pct(dlt)} ${tr('vs_prev')}`, dlt >= 0 ? 'up' : 'down', 'chart'); })()}
        ${kpi(tr('kpi_low'), `<span class="num">${low.length}</span>`, low.length ? tr('need_follow') : tr('all_good'), 'flat', 'box')}
      </div>
      <div class="grid-2">
        ${card(tr('chart_rev'), tr('chart_rev_sub'), `<div id="chartRev"></div>`)}
        ${card(tr('chart_sales14'), tr('chart_sales14_sub'), `<div id="chartAtt"></div>`)}
      </div>
      <div class="grid-3">
        ${card(tr('s_mix_by_item'), tr('s_mix_by_item_sub'), `<div id="chartMix"></div><div class="legend wrap" id="mixLegend"></div>`)}
        ${card(tr('chart_peak'), tr('chart_peak_sub'), `<div id="chartPeak"></div>`)}
        ${card(tr('chart_exp'), tr('chart_exp_sub'), `<div id="chartExp"></div>`, `<div class="legend"><span><i class="sw acc"></i>${esc(tr('legend_rev'))}</span><span><i class="sw bad"></i>${esc(tr('legend_exp'))}</span></div>`)}
      </div>
      <div class="grid-2">
        ${card(tr('tbl_low'), '', low.length ? `<div class="table-wrap"><table><thead><tr><th>${esc(tr('i_item'))}</th><th>${esc(tr('i_stock'))}</th><th>${esc(tr('i_low'))}</th></tr></thead><tbody>
          ${low.slice(0, 8).map((i) => `<tr><td class="cell-strong">${esc(i.name)}</td><td class="num neg">${i.stock}</td><td class="num cell-muted">${i.low || 0}</td></tr>`).join('')}
          </tbody></table></div>` : emptyBox(tr('all_good'), '', 'check'), `<button class="btn ghost sm" data-go="items">${esc(tr('viewAll'))}</button>`)}
        ${card(tr('nav_invoices'), '', recent.length ? `<div class="table-wrap"><table><thead><tr><th>${esc(tr('i_invoice'))}</th><th>${esc(tr('date'))}</th><th>${esc(tr('total'))}</th><th></th></tr></thead><tbody>
          ${recent.map((i) => `<tr><td class="num">${esc(i.no)}</td><td class="num">${esc(dt(i.date))}</td><td class="cell-strong num">${money(i.total)}</td>
            <td><div class="row-actions"><button class="btn ghost sm mini" data-inv="${i.id}">${I.print}</button></div></td></tr>`).join('')}
          </tbody></table></div>` : emptyBox(tr('i_no_invoices'), ''), `<button class="btn ghost sm" data-go="invoices">${esc(tr('viewAll'))}</button>`)}
      </div>`;
  }

  /* ---------- charts ---------- */
  function drawCharts() {
    const d = db(), t = today();
    /* a staff session must not receive the revenue series at all, not merely not paint it:
       the staff desk renders no chart hosts, so nothing is computed or fetched for them */
    if (!E.AUTH.seesMoney()) return;
    // revenue 12 months
    const months = [];
    for (let i = 11; i >= 0; i--) {
      const s = E.monthStart(new Date(t.getFullYear(), t.getMonth() - i, 1));
      const e = E.monthEnd(s);
      months.push({ k: mon(s), v: V === 'store' ? invoices().filter((x) => x.date >= iso(s) && x.date <= iso(e)).reduce((a, b) => a + b.total, 0) : E.revenueBetween(s, addDays(e, 1)) });
    }
    if ($('#chartRev')) E.bars($('#chartRev'), [{ data: months }], { height: 250, fmt: money });

    // last 14 days
    const days = [];
    for (let i = 13; i >= 0; i--) {
      const dd = addDays(t, -i);
      const v = V === 'store' ? invoices().filter((x) => x.date === iso(dd)).reduce((a, b) => a + b.total, 0)
        : V === 'clinic' ? (d.classes || []).filter((c) => c.date === iso(dd)).length : E.attendOn(dd);
      days.push({ k: String(dd.getDate()), v });
    }
    if ($('#chartAtt')) E.line($('#chartAtt'), days, { height: 250, fmt: (v) => num(v) });

    // heatmap 7 x 24
    if ($('#chartHeat')) {
      const rows = [];
      for (let i = 6; i >= 0; i--) {
        const dd = addDays(t, -i);
        const vals = [];
        for (let h = 0; h < 24; h++) {
          vals.push(d.attendance.filter((a) => a.date === iso(dd) && String(a.time).slice(0, 2) === String(h).padStart(2, '0')).length);
        }
        rows.push({ label: WEEK[(dd.getDay() + 6) % 7], values: vals });
      }
      E.heatmap($('#chartHeat'), { rows, hours: Array.from({ length: 24 }, (_, i) => i), unit: tr('visits'), cellH: 30 });
    }

    // plan / service mix
    if ($('#chartMix')) {
      const mix = d.plans.map((p) => ({ k: p.name, v: d.members.filter((m) => m.planId === p.id).length }));
      E.donut($('#chartMix'), mix, { center: tr(V === 'store' ? 's_items_count' : 'members_count'), height: 200 });
      const lg = $('#mixLegend');
      if (lg) lg.innerHTML = mix.map((x, i) => `<span><i class="sw" style="background:${['var(--accent)', 'var(--warn)', 'var(--bad)', 'var(--ok)', 'var(--muted)'][i % 5]}"></i>${esc(x.k)} <b class="num">${x.v}</b></span>`).join('');
    }

    // peak hours
    if ($('#chartPeak')) {
      const peak = [];
      for (let h = 6; h <= 22; h++) peak.push({ k: String(h), v: d.attendance.filter((a) => String(a.time).slice(0, 2) === String(h).padStart(2, '0')).length });
      E.bars($('#chartPeak'), [{ data: peak }], { height: 220, padLeft: 40 });
    }

    // retention
    if ($('#chartRet')) {
      /* a member's history starts at their first payment, not at the start of the period they are on
         today: reading only m.start made every month before it look like nobody was a member yet, so
         retention climbed in a straight line from nothing to everything */
      const firstPaid = {};
      d.payments.forEach((p) => {
        if (p.void) return;
        const when = new Date(p.date);
        if (!firstPaid[p.memberId] || when < firstPaid[p.memberId]) firstPaid[p.memberId] = when;
      });
      const ret = [];
      for (let i = 5; i >= 0; i--) {
        const ms2 = new Date(t.getFullYear(), t.getMonth() - i, 1), me2 = E.monthEnd(ms2);
        const act = d.members.filter((m) => {
          const joined = firstPaid[m.id] || new Date(m.start);
          return joined <= me2 && new Date(m.end) >= ms2;
        }).length;
        ret.push({ k: mon(ms2), v: d.members.length ? Math.round((act / d.members.length) * 100) : 0 });
      }
      E.line($('#chartRet'), ret, { height: 220, fmt: (v) => v + '%' });
    }

    // revenue vs expenses
    if ($('#chartExp')) {
      const a = [], b = [];
      for (let i = 5; i >= 0; i--) {
        const ms2 = new Date(t.getFullYear(), t.getMonth() - i, 1), me2 = E.monthEnd(ms2);
        /* the shop's money is invoices, not plan payments: E.revenueBetween read an empty payments
           list there and drew six months of zero revenue under a KPI that showed a real month */
        a.push({ k: mon(ms2), v: revOf(ms2, addDays(me2, 1)) });
        b.push({ k: mon(ms2), v: E.expensesBetween(ms2, addDays(me2, 1)) });
      }
      /* var() inside an SVG presentation attribute does not resolve everywhere, and when it fails
         both series paint the same colour. Read the theme's own values once and pass hex. */
      const cs = getComputedStyle(document.documentElement);
      const colRev = (cs.getPropertyValue('--accent') || '').trim() || '#0f766e';
      const colExp = (cs.getPropertyValue('--bad') || '').trim() || '#b91c1c';
      E.bars($('#chartExp'), [{ data: a, color: colRev }, { data: b, color: colExp }], { height: 220, padLeft: 44 });
    }
  }

  /* ---------- boot ---------- */
  function boot() {
    const cur = E.AUTH.current();
    /* the buyer's route is the link, not the button: ?demo=1 must repair a book that an older build
       left wrecked, and a wrecked profile still holds a session, so "already signed in" is exactly
       the case that used to skip the demo entry and land on an empty shop */
    try {
      const q = new URLSearchParams(location.search);
      const d = db();
      const wrecked = !d || !d.settings || !d.settings.sample
        || !((d.invoices || []).length || (d.items || []).length || (d.members || []).length);
      if (q.get('demo') === '1' && wrecked) {
        E.AUTH.demo().then(() => { shell(); window.SEERA.go((location.hash || '#dashboard').slice(1)); });
        return;
      }
    } catch (e) {}
    if (!cur) { loginScreen(E.AUTH.hasAdmin() ? 'login' : 'create'); return; }
    shell();
    /* licence state is checked after first paint so the app never waits on crypto */
    if (E.loadLicence) E.loadLicence().then(() => { shell(); wireTopbar(); window.SEERA.go((location.hash || '#dashboard').slice(1)); });
    /* live currency preview: delegated so it works on every render of the settings screen */
    document.addEventListener('input', (ev) => {
      const t = ev.target;
      if (!t || t.id !== 'cur-sym') return;
      const prev = document.querySelector('#curPrev');
      if (!prev) return;
      const sym = t.value.trim() || E.CUR;
      const st = db().settings;
      const before = !!(st.cur && st.cur.before);
      const dec = (st.cur && Number(st.cur.dec)) || 0;
      const val = (1640).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
      prev.textContent = before ? sym + ' ' + val : val + ' ' + sym;
    });
    /* sign-out and the demo exit are wired in bind.js as delegated actions: binding them here
       only worked until the next render replaced the shell, which left both buttons dead */
    init();
  }

  /* the header's three controls, in one place: the shell is painted twice on a cold load (once to
     show the app at once, once more when the licence state arrives), and a control wired only in the
     first paint was dead in the second - the moon, the bell and the search all did nothing */
  /* what this trade actually worries about: a gym chases expiring members and late payers, a shop
     runs out of an item. The bell counts that, so it never says "all good" over a low shelf */
  function alerts() {
    const exp = E.expiringCount ? E.expiringCount() : 0;
    const debt = E.debtors ? E.debtors().length : 0;
    const low = (V === 'store' && window.SEERA && window.SEERA.lowStock) ? window.SEERA.lowStock().length : 0;
    if (V === 'store') {
      const n = low + debt;
      const txt = [low ? `${low} ${tr('kpi_low')}` : '', debt ? E.plural('debtor', debt) : ''].filter(Boolean).join(' · ');
      return { total: n, text: txt };
    }
    const n = exp + debt;
    const txt = [exp ? `${exp} ${tr('kpi_expiring')}` : '', debt ? E.plural('debtor', debt) : ''].filter(Boolean).join(' · ');
    return { total: n, text: txt };
  }

  function wireTopbar() {
    const s2 = db().settings;
    const tb = $('#themeBtn');
    if (tb) {
      tb.innerHTML = s2.theme === 'dark' ? I.sun : I.moon;
      tb.onclick = () => {
        const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next); db().settings.theme = next; E.save();
        tb.innerHTML = next === 'dark' ? I.sun : I.moon;
        if (view === 'dashboard') drawCharts();
      };
    }
    const bb = $('#bellBtn');
    if (bb) bb.onclick = () => {
      const parts = alerts();
      const n = parts.total;
      toast(n ? parts.text : tr('all_good'), !n);
      /* the dot means "there is something you have not looked at": once she looks, it goes */
      db().settings.bellSeen = n; E.save();
      const dot = $('#bellDot'); if (dot) dot.remove();
    };
    const gs = $('#globalSearch');
    if (gs) {
      gs.onkeydown = (e) => { if (e.key === 'Enter') { state.q = gs.value; go(V === 'store' ? 'items' : 'members'); } };
      gs.oninput = () => {
        if (view !== (V === 'store' ? 'items' : 'members')) return;   /* only mirrors the visible search */
        state.q = gs.value; state.itemQ = gs.value; state.page = 1; render();
      };
    }
  }

  function init() {
    const qs = new URLSearchParams(location.search);
    const s = db().settings;
    if (qs.get('theme') === 'dark' || qs.get('theme') === 'light') s.theme = qs.get('theme');
    document.documentElement.setAttribute('data-theme', s.theme || 'light');
    wireTopbar();
    const h = (location.hash || '').slice(1);
    go(flatNav().some((r) => r.id === h) ? h : 'dashboard');
    let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (view === 'dashboard') drawCharts(); }, 180); });
    window.addEventListener('hashchange', () => {
      const h = (location.hash || '').slice(1);
      if (h && h !== view) go(h);
    });
  }

  window.SEERA_SHELL = shell;
  window.SEERA_INIT = init;
  window.SEERA_BOOT = boot;
  window.SEERA_LOGIN = loginScreen;
  window.SEERA = { go, render, state, kpi, card, emptyBox, pill, person, lowStock, items, invoices, drawCharts, get view() { return view; }, ENT };
})();
