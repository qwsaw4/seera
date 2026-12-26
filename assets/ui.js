(function () {
  const E = window.SeeraEngine;
  const { $, $$, esc, money, dt, dtFull, iso, today, addDays, dayDiff, initials, I, toast, planOf, statusOf, STATUS, L, APP } = E;
  const db = E.db;
  const T = {
    entity: L.entity || 'عضو', entities: L.entities || 'الأعضاء',
    plan: L.plan || 'الاشتراك', plans: L.plans || 'الاشتراكات',
    renew: L.renew || 'تجديد', attendance: L.attendance || 'الحضور',
    payments: L.payments || 'المدفوعات', checkin: L.checkin || 'تسجيل حضور',
    visitToday: L.visitToday || 'حضور اليوم', memberSince: L.memberSince || 'مشترك من'
  };
  let view = 'dashboard';
  const state = { q: '', filter: 'all', sort: 'end', page: 1, per: 8, payMethod: 'all', ciQ: '' };

  /* ---------- shell ---------- */
  function shell() {
    document.body.innerHTML = `
      <div class="shell">
        <aside class="sidebar">
          <div class="brand">
            <div class="brand-mark">${esc((APP.mark || APP.defaultName || 'س').trim()[0])}</div>
            <div><div class="brand-name">${esc(db.settings.name)}</div><div class="brand-sub">${esc(APP.tagline || 'لوحة الإدارة')}</div></div>
          </div>
          <nav class="nav" id="nav"></nav>
          <div class="sidebar-foot">
            <div class="user-chip">
              <div class="avatar">${esc(initials(APP.user || 'مدير النظام'))}</div>
              <div style="min-width:0">
                <div style="font-weight:700;font-size:13px">${esc(APP.user || 'مدير النظام')}</div>
                <div style="font-size:11.5px;color:var(--muted)">${esc(APP.role || 'مسؤول')}</div>
              </div>
            </div>
          </div>
        </aside>
        <div class="main">
          <header class="topbar">
            <button class="icon-btn hide-sm" id="navToggle" aria-label="القائمة">${I.menu}</button>
            <div><h1 id="pgTitle">لوحة التحكم</h1><div class="crumbs" id="pgCrumb">${esc(db.settings.name)}</div></div>
            <div class="topbar-spacer"></div>
            <label class="search">${I.search}<input id="globalSearch" placeholder="ابحث بالاسم أو التليفون" /></label>
            <button class="icon-btn" id="themeBtn" aria-label="الوضع الليلي">${I.moon}</button>
            <button class="icon-btn" id="bellBtn" aria-label="تنبيهات" style="position:relative">${I.bell}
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
    { id: 'dashboard', label: 'لوحة التحكم', icon: 'dash' },
    { id: 'members', label: T.entities, icon: 'users' },
    { id: 'attendance', label: T.attendance, icon: 'check' },
    { id: 'payments', label: T.payments, icon: 'cash' },
    { id: 'settings', label: 'الإعدادات', icon: 'settings' }
  ];

  function paintNav() {
    $('#nav').innerHTML = '<div class="nav-label">الإدارة</div>' + ROUTES.map((r) =>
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
        <div><h2 class="page-title">أهلاً، ${esc((APP.user || 'مدير النظام').split(' ')[0])}</h2>
        <div class="page-sub">${esc(dtFull(t))} · ملخص سريع للي بيحصل في ${esc(db.settings.name)}</div></div>
        <div class="spacer"></div>
        <button class="btn ghost" data-act="goto-attendance">${I.check}<span>${T.checkin}</span></button>
        <button class="btn" data-act="add">${I.plus}<span>إضافة ${T.entity}</span></button>
      </div>
      <div class="kpis">
        ${kpi(T.entities + ' النشطين', `<span class="num">${E.activeCount()}</span> <small>/ ${db.members.length}</small>`, newThisMonth ? newThisMonth + ' جديد الشهر ده' : 'مفيش جدد الشهر ده', newThisMonth ? 'up' : 'flat', 'users')}
        ${kpi('قرب ينتهي (٧ أيام)', `<span class="num">${expiring.length}</span>`, expiring.length ? 'محتاج متابعة' : 'كله تمام', 'flat', 'alert')}
        ${kpi('إيراد الشهر', `<span class="num">${money(revMonth)}</span>`, (revDelta >= 0 ? '+' : '') + revDelta + '% عن الشهر اللي فات', revDelta >= 0 ? 'up' : 'down', 'cash')}
        ${kpi(T.visitToday, `<span class="num">${att}</span>`, (attDelta >= 0 ? '+' : '') + attDelta + '% عن أمس', attDelta >= 0 ? 'up' : 'down', 'check')}
      </div>
      <div class="grid-2">
        <div class="card">
          <div class="card-head"><div><h3 class="card-title">الإيراد آخر ٦ شهور</h3><div class="card-sub">إجمالي المدفوعات المسجلة</div></div><div class="spacer"></div>
            <div class="legend"><span><i style="background:var(--accent)"></i>إيراد</span></div></div>
          <div class="card-body"><div id="chartRev"></div></div>
        </div>
        <div class="card">
          <div class="card-head"><div><h3 class="card-title">${T.attendance} آخر ٧ أيام</h3><div class="card-sub">عدد ${T.visitToday} المسجل</div></div></div>
          <div class="card-body"><div id="chartAtt"></div></div>
        </div>
      </div>
      <div class="card" style="margin-bottom:20px">
        <div class="card-head"><div><h3 class="card-title">خريطة الحضور — الأيام والساعات</h3><div class="card-sub">كل ما اللون يغمق، الوقت ده كان أكثر ازدحاماً</div></div>
          <div class="spacer"></div>
          <div class="legend"><span>أقل</span><i style="width:16px;height:10px;border-radius:3px;background:var(--accent);opacity:.16"></i><i style="width:16px;height:10px;border-radius:3px;background:var(--accent);opacity:.45"></i><i style="width:16px;height:10px;border-radius:3px;background:var(--accent);opacity:.75"></i><i style="width:16px;height:10px;border-radius:3px;background:var(--accent);opacity:1"></i><span>أكثر</span></div>
        </div>
        <div class="card-body"><div id="chartHeat"></div></div>
      </div>
      <div class="grid-3">
        <div class="card"><div class="card-head"><div><h3 class="card-title">توزيع ${T.plans}</h3><div class="card-sub">${db.members.length} ${T.entity} على الباقات</div></div></div>
          <div class="card-body"><div id="chartMix"></div><div class="legend" id="mixLegend" style="justify-content:center;margin-top:4px"></div></div></div>
        <div class="card"><div class="card-head"><div><h3 class="card-title">أوقات الذروة</h3><div class="card-sub">عدد تسجيلات الحضور بالساعة</div></div></div>
          <div class="card-body"><div id="chartPeak"></div></div></div>
        <div class="card"><div class="card-head"><div><h3 class="card-title">نسبة الاستمرار</h3><div class="card-sub">% ${T.entities} النشطين كل شهر</div></div></div>
          <div class="card-body"><div id="chartRet"></div></div></div>
      </div>
      <div class="grid-2">
        <div class="card">
          <div class="card-head"><div><h3 class="card-title">${T.plans} اللي قربت تخلص</h3><div class="card-sub">راجع معاهم قبل الانتهاء</div></div>
            <div class="spacer"></div><button class="btn ghost sm" data-go="members">عرض الكل</button></div>
          ${expSoon.length ? `<div class="table-wrap"><table><thead><tr><th>${T.entity}</th><th>${T.plan}</th><th>ينتهي</th><th>الحالة</th><th></th></tr></thead><tbody>
            ${expSoon.map((m) => `<tr>
              <td><div class="person"><div class="avatar">${esc(initials(m.name))}</div><div><div class="cell-strong">${esc(m.name)}</div><div class="cell-muted num">${esc(m.phone)}</div></div></div></td>
              <td>${esc(planOf(m).name)}</td>
              <td class="num">${esc(dt(m.end))}<div class="cell-muted">${dayDiff(today(), new Date(m.end))} يوم</div></td>
              <td><span class="pill ${STATUS[statusOf(m)].cls}"><i></i>${STATUS[statusOf(m)].text}</span></td>
              <td><div class="row-actions"><button class="btn sm mini" data-renew="${m.id}">${T.renew}</button></div></td>
            </tr>`).join('')}</tbody></table></div>`
        : emptyBox('مفيش اشتراكات قربت تخلص', 'كل الاشتراكات سارية لأكثر من أسبوع.')}
        </div>
        <div class="card">
          <div class="card-head"><div><h3 class="card-title">آخر المدفوعات</h3><div class="card-sub">أحدث ٥ عمليات</div></div>
            <div class="spacer"></div><button class="btn ghost sm" data-go="payments">السجل</button></div>
          <div class="card-body" style="padding:6px 20px 14px">
            ${recent.map((p) => { const m = db.members.find((x) => x.id === p.memberId); return `
              <div class="today-row">
                <div class="avatar">${esc(initials(m ? m.name : '؟'))}</div>
                <div style="flex:1;min-width:0"><div class="cell-strong">${esc(m ? m.name : 'محذوف')}</div><div class="cell-muted">${esc(p.kind || 'دفعة')} · ${esc(p.method)}</div></div>
                <div style="text-align:end"><div class="cell-strong num">${money(p.amount)}</div><div class="cell-muted num">${esc(dt(p.date))}</div></div>
              </div>`; }).join('') || emptyBox('مفيش مدفوعات لسه', 'أول دفعة هتظهر هنا.')}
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
      months.push({ k: new Intl.DateTimeFormat('ar-EG-u-nu-latn', { month: 'short' }).format(s), v: E.revenueBetween(s, addDays(e, 1)) });
    }
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = addDays(t, -i);
      days.push({ k: new Intl.DateTimeFormat('ar-EG-u-nu-latn', { weekday: 'short' }).format(d), v: db.attendance.filter((a) => a.date === iso(d)).length });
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
      rowsH.push({ label: new Intl.DateTimeFormat('ar-EG-u-nu-latn', { weekday: 'short' }).format(d), values: vals });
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
      ret.push({ k: new Intl.DateTimeFormat('ar-EG-u-nu-latn', { month: 'short' }).format(ms), v: db.members.length ? Math.round((act / db.members.length) * 100) : 0 });
    }
    const cret = $('#chartRet'); if (cret) E.lineChart(cret, ret, { height: 230 });
  }

  function emptyBox(title, sub) {
    return `<div class="empty"><div class="ico">${I.empty}</div><h4>${esc(title)}</h4><p>${esc(sub)}</p></div>`;
  }
  window.SEERA_SHELL = shell;
  window.SEERA = { go, render, state, T, emptyBox, drawCharts, viewDash, get view() { return view; } };
})();
