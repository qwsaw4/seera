/* Seera QR helpers + camera check-in scanner.
   QR generation uses the vendored qrcode-generator (MIT) so it works offline.
   The scanner uses the browser BarcodeDetector API where available (Chrome/Edge)
   and always keeps a typed-code fallback, because camera access needs permission
   and is not available on every machine. */
(function () {
  const E = window.SeeraEngine;
  const { $, esc, dt, dtFull, iso, today, initials, I, toast, tr } = E;
  const db = () => E.db;

  const QR = {
    payload(m) { return 'SEERA:' + (m.code || m.id); },
    dataURL(text, cell) {
      try {
        const q = window.qrcode(0, 'M');
        q.addData(String(text));
        q.make();
        const n = q.getModuleCount();
        const cs = cell || 4, m = 2, size = (n + m * 2) * cs;
        const c = document.createElement('canvas');
        c.width = c.height = size;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, size, size);
        ctx.fillStyle = '#000';
        for (let r = 0; r < n; r++) for (let col = 0; col < n; col++) {
          if (q.isDark(r, col)) ctx.fillRect((col + m) * cs, (r + m) * cs, cs, cs);
        }
        return c.toDataURL('image/png');
      } catch (e) { return ''; }
    }
  };
  window.SeeraQR = QR;

  /* ---------- scanner view ---------- */
  let stream = null, loop = null;
  function stopCam() {
    if (loop) { cancelAnimationFrame(loop); loop = null; }
    if (stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; }
  }
  function viewScan() {
    const d = db();
    const rows = d.attendance.filter((a) => a.date === iso(today())).sort((a, b) => (a.time < b.time ? 1 : -1));
    return `
      <div class="page-head"><div><h2 class="page-title">${esc(tr('sc_title'))}</h2>
        <div class="page-sub">${esc(tr('sc_sub'))}</div></div>
        <div class="spacer"></div><span class="pill ok"><i></i>${esc(E.plural('visit', rows.length))}</span></div>
      <div class="grid-2">
        <div class="card"><div class="card-head"><div><h3 class="card-title">${esc(tr('sc_cam'))}</h3><div class="card-sub">${esc(tr('sc_cam_sub'))}</div></div></div>
          <div class="card-body">
            <div class="scan-box"><video id="scanVideo" playsinline muted></video>
              <div class="scan-frame"></div><div class="scan-idle" id="scanIdle">${esc(tr('sc_idle'))}</div></div>
            <div class="row-wrap" style="margin-top:12px">
              <button class="btn" id="camStart">${I.check}<span>${esc(tr('sc_start'))}</span></button>
              <button class="btn ghost" id="camStop">${I.x}<span>${esc(tr('sc_stop'))}</span></button>
              <button class="btn ghost" id="camTest">${I.alert}<span>${esc(tr('sc_selftest'))}</span></button>
            </div>
            <div class="cam-status" id="camStatus">${esc(tr('sc_status_idle'))}</div>
            <div class="hr"></div>
            <div class="field"><label>${esc(tr('sc_manual'))}</label>
              <div class="row-wrap"><input id="scanCode" placeholder="GM-1042" style="max-width:220px" />
              <button class="btn ghost" id="scanGo">${I.search}<span>${esc(tr('sc_find'))}</span></button></div>
              <div class="hint">${esc(tr('sc_manual_hint'))}</div>
              <div class="hint" style="font-weight:700">${esc(tr('sc_always'))}</div></div>
          </div></div>
        <div class="card"><div class="card-head"><div><h3 class="card-title">${esc(tr('a_today'))}</h3><div class="card-sub">${esc(dtFull(today()))}</div></div></div>
          <div class="card-body list-scroll">${rows.length ? rows.map((a) => {
            const m = d.members.find((x) => x.id === a.memberId);
            return `<div class="today-row">${window.SEERA.person(m ? m.name : '—', m ? (m.code || '') : '', m && m.photo)}
              <div class="spacer"></div><div class="cell-muted num">${esc(a.time)}</div></div>`;
          }).join('') : window.SEERA.emptyBox(tr('a_none_today'), tr('a_none_today_sub'), 'check')}</div></div>
      </div>`;
  }

  function checkinByCode(raw) {
    const code = String(raw || '').replace(/^SEERA:/i, '').trim();
    if (!code) return;
    const m = db().members.find((x) => E.norm(x.code) === E.norm(code));
    if (!m) { toast(tr('sc_notfound') + ': ' + code, true); return; }
    const blocked = E.blockReason(m);
    if (blocked) { window.SEERA_MODALS.blockedModal(m, blocked); return; }
    if (db().attendance.some((a) => a.memberId === m.id && a.date === iso(today()))) { toast(tr('a_already') + ' — ' + m.name, true); return; }
    const now = new Date();
    db().attendance.push({ id: E.uid('a'), memberId: m.id, date: iso(today()), time: E.hm(now.getHours(), now.getMinutes()), via: 'qr' });
    E.log('checkin-qr', m.name); E.save();
    toast(tr('a_checkin_done') + ' — ' + m.name);
    window.SEERA.go('scan');
  }

  function bindScan() {
    const v = $('#scanVideo');
    if (!v) return;
    const start = $('#camStart'), stop = $('#camStop'), go = $('#scanGo'), inp = $('#scanCode');
    if (stop) stop.onclick = () => { stopCam(); const idle = $('#scanIdle'); if (idle) idle.hidden = false; };
    if (go) go.onclick = () => checkinByCode(inp ? inp.value : '');
    if (inp) inp.onkeydown = (e) => { if (e.key === 'Enter') checkinByCode(inp.value); };
    const status = $('#camStatus');
    const say = (msg, ok) => { if (status) { status.textContent = msg; status.className = 'cam-status ' + (ok ? 'ok' : 'bad'); } };
    const test = $('#camTest');
    if (test) test.onclick = async () => {
      say(tr('sc_testing'), true);
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { say(tr('sc_nocam'), false); return; }
      try {
        const s2 = await navigator.mediaDevices.getUserMedia({ video: true });
        v.srcObject = s2; stream = s2; await v.play().catch(() => {});
        setTimeout(() => {
          const ok = v.videoWidth > 0;
          say(ok ? tr('sc_cam_ok') : tr('sc_nocam'), ok);
          if (idle) idle.hidden = ok;
          if (!ok) { stopCam(); }
        }, 1500);
      } catch (e) { say(tr('sc_nocam'), false); }
    };
    if (!start) return;
    start.onclick = async () => {
      const idle = $('#scanIdle');
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { toast(tr('sc_nocam'), true); return; }
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      } catch (e) { toast(tr('sc_nocam'), true); return; }
      v.srcObject = stream; v.play();
      if (idle) idle.hidden = true;
      const hasNative = ('BarcodeDetector' in window);
      const det = hasNative ? new window.BarcodeDetector({ formats: ['qr_code'] }) : null;
      if (!det && !window.jsQR) { toast(tr('sc_nodetector'), true); return; }
      const cv = document.createElement('canvas');
      const cx = cv.getContext('2d', { willReadFrequently: true });
      let last = 0;
      const tick = async () => {
        if (!stream) return;
        let code = null;
        try {
          if (det) {
            const codes = await det.detect(v);
            if (codes && codes.length) code = codes[0].rawValue;
          } else if (window.jsQR && v.videoWidth) {
            const now = Date.now();
            if (now - last > 120) {                 /* ~8 decodes a second is plenty and keeps the CPU cool */
              last = now;
              cv.width = v.videoWidth; cv.height = v.videoHeight;
              cx.drawImage(v, 0, 0, cv.width, cv.height);
              const img = cx.getImageData(0, 0, cv.width, cv.height);
              const res = window.jsQR(img.data, img.width, img.height);
              if (res && res.data) code = res.data;
            }
          }
        } catch (e) {}
        if (code) { checkinByCode(code); return; }
        loop = requestAnimationFrame(tick);
      };
      tick();
    };
  }

  window.SEERA_VIEWS = window.SEERA_VIEWS || {};
  window.SEERA_VIEWS.scan = viewScan;
  const oldBind = window.SEERA_BIND;
  window.SEERA_BIND = function (view) { if (oldBind) oldBind(view); if (view === 'scan') bindScan(); else stopCam(); };
})();
