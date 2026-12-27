(function () {
  const E = window.SeeraEngine;
  const { $, $$, esc, money, dt, dtFull, iso, today, addDays, dayDiff, initials, I, toast, planOf, statusOf, STATUS, L, APP } = E;
  const db = E.db;
  const T = {
    entity: L.entity || 'member', entities: L.entities || 'Members',
    plan: L.plan || 'Plan', plans: L.plans || 'Plans',
    renew: L.renew || 'Renew', attendance: L.attendance || 'Attendance',
    payments: L.payments || 'Payments', checkin: L.checkin || 'Check-in',
    visitToday: L.visitToday || 'Check-ins today', memberSince: L.memberSince || 'Member since'
  };
  let view = 'dashboard';
  const state = { q: '', filter: 'all', sort: 'end', page: 1, per: 8, payMethod: 'all', ciQ: '' };

  /* ---------- shell ---------- */
  function shell() {
    document.body.innerHTML = `
      <div class="shell">
        <aside class="sidebar">
          <div class="brand">
            <div class="brand-mark">${esc((APP.mark || APP.defaultName || 'S').trim()[0])}</div>
            <div><div class="brand-name">${esc(db.settings.name)}</div><div class="brand-sub">${esc(APP.tagline || 'Admin panel')}</div></div>
          </div>
          <nav class="nav" id="nav"></nav>
          <div class="sidebar-foot">
            <div class="user-chip">
              <div class="avatar">${esc(initials(APP.user || 'Admin'))}</div>
              <div style="min-width:0">
                <div style="font-weight:700;font-size:13px">${esc(APP.user || 'Admin')}</div>
                <div style="font-size:11.5px;color:var(--muted)">${esc(APP.role || 'Owner')}</div>
              </div>
            </div>
          </div>
        </aside>
        <div class="main">
          <header class="topbar">
            <button class="icon-btn hide-sm" id="navToggle" aria-label="Menu">${I.menu}</button>
            <div><h1 id="pgTitle">Dashboard</h1><div class="crumbs" id="pgCrumb">${esc(db.settings.name)}</div></div>
            <div class="topbar-spacer"></div>
            <label class="search">${I.search}<input id="globalSearch" placeholder="Search by name or phone" /></label>
            <button class="icon-btn" id="themeBtn" aria-label="Dark mode">${I.moon}</button>
            <button class="icon-btn" id="bellBtn" aria-label="Alerts" style="position:relative">${I.bell}
              <span id="bellDot" style="position:absolute;inset-inline-end:8px;top:8px;width:7px;height:7px;border-radius:99px;background:var(--bad)"></span>
            </button>
          </header>
          <main class="content" id="content"></main>
        </div>
        <nav class="mobile-bar" id="mbar"></nav>
      </div>
      <div class="overlay" id="overlay"><div class="modal" id="modal"></div></div>
      <div class="toasts"></div>`;
  }

  const ROUTES = [
    { id: 'dashboard', label: 'Dashboard', icon: 'dash' },
    { id: 'members', label: T.entities, icon: 'users' },
    { id: 'attendance', label: T.attendance, icon: 'check' },
    { id: 'payments', label: T.payments, icon: 'cash' },
    { id: 'settings', label: 'Settings', icon: 'settings' }
  ];

  function paintNav() {
    $('#nav').innerHTML = '<div class="nav-label">Manage</div>' + ROUTES.map((r) =>
      `<div class="nav-item ${view === r.id ? 'active' : ''}" data-go="${r.id}">${I[r.icon]}<span>${r.label}</span>${r.id === 'members' && E.expiringCount() ? `<span class="nav-badge">${E.expiringCount()}</span>` : ''}</div>`).join('');
    $('#mbar').innerHTML = ROUTES.map((r) =>
      `<button data-go="${r.id}" class="${view === r.id ? 'on' : ''}">${I[r.icon]}<span>${r.label}</span></button>`).join('');
  }

  function go(v) {
    view = v; state.page = 1; document.body.classList.remove('nav-open');
    if (location.hash.slice(1) !== v) history.replaceState(null, '', '#' + v);
    const r = ROUTES.find((x) => x.id === v);
    $('#pgTitle').textContent = r ? r.label : '';
    $('#pgCrumb').textContent = db.settings.name + ' · ' + dtFull(today());
    paintNav();
    render();
  }

  function render() {
    const host = $('#content');
    if (view === 'dashboard') host.innerHTML = viewDash();
    else host.innerHTML = (window.SEERA_VIEWS && window.SEERA_VIEWS[view]) ? window.SEERA_VIEWS[view]() : '';
    if (view === 'dashboard') drawCharts();
    if (window.SEERA_BIND) window.SEERA_BIND(view);
  }

  /* ---------- dashboard ---------- */
  function kpi(label, value, delta, dir, icon) {
    const cls = dir === 'up' ? 'up' : dir === 'down' ? 'down' : 'flat';
    const arrow = dir === 'up' ? I.up : dir === 'down' ? I.down : '';
    return `<div class="kpi">
      <div class="kpi-top"><span class="kpi-label">${label}</span><span class="kpi-ico">${I[icon]}</span></div>
      <div class="kpi-val num">${value}</div>
      <span class="delta ${cls}">${arrow}${delta}</span>
    </div>`;
  }

  function viewDash() {
    const t = today();
    const ms = E.monthStart(t);
    const revMonth = E.revenueBetween(ms, addDays(t, 1));
    const prevMs = E.monthStart(addDays(ms, -1));
    const revPrev = E.revenueBetween(prevMs, addDays(ms, -1));
    const revDelta = revPrev ? Math.round(((revMonth - revPrev) / revPrev) * 100) : 100;
    const att = E.attendToday();
    const attY = db.attendance.filter((a) => a.date === iso(addDays(t, -1))).length;
    const attDelta = attY ? Math.round(((att - attY) / attY) * 100) : (att ? 100 : 0);
    const expiring = db.members.filter((m) => statusOf(m) === 'expiring');
    const newThisMonth = db.members.filter((m) => new Date(m.start) >= ms).length;
    const expSoon = expiring.slice().sort((a, b) => new Date(a.end) - new Date(b.end)).slice(0, 5);
    const recent = db.payments.slice().sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
    return `
      <div class="page-head">
        <div><h2 class="page-title">Hi, ${esc((APP.user || 'Admin').split(' ')[0])}</h2>
        <div class="page-sub">${esc(dtFull(t))} · A quick look at what is happening at ${esc(db.settings.name)}</div></div>
        <div class="spacer"></div>
        <button class="btn ghost" data-act="goto-attendance">${I.check}<span>${T.checkin}</span></button>
        <button class="btn" data-act="add">${I.plus}<span>Add ${T.entity}</span></button>
      </div>
      <div class="kpis">
        ${kpi('Active ' + T.entities.toLowerCase(), `<span class="num">${E.activeCount()}</span> <small>/ ${db.members.length}</small>`, newThisMonth ? newThisMonth + ' new this month' : 'No new members this month', newThisMonth ? 'up' : 'flat', 'users')}
        ${kpi('Expiring (7 days)', `<span class="num">${expiring.length}</span>`, expiring.length ? 'Needs follow-up' : 'All good', 'flat', 'alert')}
        ${kpi('Revenue this month', `<span class="num">${money(revMonth)}</span>`, (revDelta >= 0 ? '+' : '') + revDelta + '% vs last month', revDelta >= 0 ? 'up' : 'down', 'cash')}
        ${kpi(T.visitToday, `<span class="num">${att}</span>`, (attDelta >= 0 ? '+' : '') + attDelta + '% vs yesterday', attDelta >= 0 ? 'up' : 'down', 'check')}
      </div>
      <div class="grid-2">
        <div class="card">
          <div class="card-head"><div><h3 class="card-title">Revenue, last 6 months</h3><div class="card-sub">Total recorded payments</div></div><div class="spacer"></div>
            <div class="legend"><span><i style="background:var(--accent)"></i>Revenue</span></div></div>
          <div class="card-body"><div id="chartRev"></div></div>
        </div>
        <div class="card">
          <div class="card-head"><div><h3 class="card-title">${T.attendance} last 7 days</h3><div class="card-sub">Number of ${T.visitToday} recorded</div></div></div>
          <div class="card-body"><div id="chartAtt"></div></div>
        </div>
      </div>
      <div class="card" style="margin-bottom:20px">
        <div class="card-head"><div><h3 class="card-title">Attendance heatmap — days and hours</h3><div class="card-sub">Darker means the floor was busier at that hour</div></div>
          <div class="spacer"></div>
          <div class="legend"><span>Quieter</span><i style="width:16px;height:10px;border-radius:3px;background:var(--accent);opacity:.16"></i><i style="width:16px;height:10px;border-radius:3px;background:var(--accent);opacity:.45"></i><i style="width:16px;height:10px;border-radius:3px;background:var(--accent);opacity:.75"></i><i style="width:16px;height:10px;border-radius:3px;background:var(--accent);opacity:1"></i><span>Busier</span></div>
        </div>
        <div class="card-body"><div id="chartHeat"></div></div>
      </div>
      <div class="grid-3">
        <div class="card"><div class="card-head"><div><h3 class="card-title">Plan mix</h3><div class="card-sub">${db.members.length} ${T.entities.toLowerCase()} across plans</div></div></div>
          <div class="card-body"><div id="chartMix"></div><div class="legend" id="mixLegend" style="justify-content:center;margin-top:4px"></div></div></div>
        <div class="card"><div class="card-head"><div><h3 class="card-title">Peak hours</h3><div class="card-sub">Check-ins per hour</div></div></div>
          <div class="card-body"><div id="chartPeak"></div></div></div>
        <div class="card"><div class="card-head"><div><h3 class="card-title">Retention</h3><div class="card-sub">Share of active members still active each month</div></div></div>
          <div class="card-body"><div id="chartRet"></div></div></div>
      </div>
      <div class="grid-2">
        <div class="card">
          <div class="card-head"><div><h3 class="card-title">${T.plans} expiring soon</h3><div class="card-sub">Follow up before it ends</div></div>
            <div class="spacer"></div><button class="btn ghost sm" data-go="members">View all</button></div>
          ${expSoon.length ? `<div class="table-wrap"><table><thead><tr><th>${T.entity}</th><th>${T.plan}</th><th>Expires</th><th>Status</th><th></th></tr></thead><tbody>
            ${expSoon.map((m) => `<tr>
              <td><div class="person"><div class="avatar">${esc(initials(m.name))}</div><div><div class="cell-strong">${esc(m.name)}</div><div class="cell-muted num">${esc(m.phone)}</div></div></div></td>
              <td>${esc(planOf(m).name)}</td>
              <td class="num">${esc(dt(m.end))}<div class="cell-muted">${dayDiff(today(), new Date(m.end))} days</div></td>
              <td><span class="pill ${STATUS[statusOf(m)].cls}"><i></i>${STATUS[statusOf(m)].text}</span></td>
              <td><div class="row-actions"><button class="btn sm mini" data-renew="${m.id}">${T.renew}</button></div></td>
            </tr>`).join('')}</tbody></table></div>`
        : emptyBox('No memberships expiring soon', 'Every membership runs for more than a week.')}
        </div>
        <div class="card">
          <div class="card-head"><div><h3 class="card-title">Recent payments</h3><div class="card-sub">Latest 5 transactions</div></div>
            <div class="spacer"></div><button class="btn ghost sm" data-go="payments">Log</button></div>
          <div class="card-body" style="padding:6px 20px 14px">
            ${recent.map((p) => { const m = db.members.find((x) => x.id === p.memberId); return `
              <div class="today-row">
                <div class="avatar">${esc(initials(m ? m.name : '?'))}</div>
                <div style="flex:1;min-width:0"><div class="cell-strong">${esc(m ? m.name : 'Deleted')}</div><div class="cell-muted">${esc(p.kind || 'Payment')} · ${esc(E.methodName(p.method || 'cash'))}</div></div>
                <div style="text-align:end"><div class="cell-strong num">${money(p.amount)}</div><div class="cell-muted num">${esc(dt(p.date))}</div></div>
              </div>`; }).join('') || emptyBox('No payments yet', 'The first payment will show here.')}
          </div>
        </div>
      </div>`;
  }

  function drawCharts() {
    const t = today();
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const s = E.monthStart(new Date(t.getFullYear(), t.getMonth() - i, 1));
      const e = new Date(s.getFullYear(), s.getMonth() + 1, 0);
      months.push({ k: new Intl.DateTimeFormat('en-US', { month: 'short' }).format(s), v: E.revenueBetween(s, addDays(e, 1)) });
    }
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = addDays(t, -i);
      days.push({ k: new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(d), v: db.attendance.filter((a) => a.date === iso(d)).length });
    }
    const cr = $('#chartRev'), ca = $('#chartAtt');
    if (cr) E.barChart(cr, months);
    if (ca) E.lineChart(ca, days);

    // heatmap: last 7 days x hours 8..22
    const hours = []; for (let hh = 8; hh <= 22; hh++) hours.push(String(hh));
    const rowsH = [];
    for (let i = 6; i >= 0; i--) {
      const d = addDays(t, -i);
      const vals = hours.map((hh) => db.attendance.filter((a) => a.date === iso(d) && String(a.time).slice(0, 2) === hh).length);
      rowsH.push({ label: new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(d), values: vals });
    }
    const ch = $('#chartHeat'); if (ch) E.heatmap(ch, { rows: rowsH, cols: hours });

    // plan mix
    const mix = db.plans.map((p) => ({ k: p.name, v: db.members.filter((m) => m.planId === p.id).length }));
    const cm = $('#chartMix');
    if (cm) {
      E.donut(cm, mix, { center: T.entity });
      const lg = $('#mixLegend');
      if (lg) { const pal = ['var(--accent)', 'var(--warn)', 'var(--bad)', 'var(--muted)'];
        lg.innerHTML = mix.map((d, i) => '<span><i style="background:' + pal[i % pal.length] + '"></i>' + esc(d.k) + ' (' + d.v + ')</span>').join(''); }
    }

    // peak hours
    const peak = hours.map((hh) => ({ k: hh, v: db.attendance.filter((a) => String(a.time).slice(0, 2) === hh).length }));
    const cp = $('#chartPeak'); if (cp) E.barChart(cp, peak, { height: 230 });

    // retention: share of members active each month
    const ret = [];
    for (let i = 5; i >= 0; i--) {
      const ms = new Date(t.getFullYear(), t.getMonth() - i, 1);
      const me = new Date(ms.getFullYear(), ms.getMonth() + 1, 0);
      const act = db.members.filter((m) => new Date(m.start) <= me && new Date(m.end) >= ms).length;
      ret.push({ k: new Intl.DateTimeFormat('en-US', { month: 'short' }).format(ms), v: db.members.length ? Math.round((act / db.members.length) * 100) : 0 });
    }
    const cret = $('#chartRet'); if (cret) E.lineChart(cret, ret, { height: 230 });
  }

  function emptyBox(title, sub) {
    return `<div class="empty"><div class="ico">${I.empty}</div><h4>${esc(title)}</h4><p>${esc(sub)}</p></div>`;
  }
  window.SEERA_SHELL = shell;
  window.SEERA = { go, render, state, T, emptyBox, drawCharts, viewDash, get view() { return view; } };
})();
