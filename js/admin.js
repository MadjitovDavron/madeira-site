(function () {
  const C = window.MADEIRA_CONFIG, S = window.MadeiraStore, D = window.MadeiraDoor;
  const $ = s => document.querySelector(s), esc = S.esc;
  const img = code => `assets/doors/${encodeURIComponent(code)}.jpg`;
  const LATE_DAYS = 21;   // shu kundan ko'p ketgan va hali tayyor bo'lmagan buyurtma qizil bo'ladi

  // tablar
  function tab(name) {
    document.querySelectorAll('[data-pane]').forEach(p => p.hidden = p.dataset.pane !== name);
    document.querySelectorAll('.tab').forEach(t => t.classList.toggle('on', t.dataset.tab === name));
    if (name === 'settings') renderPrices();
    if (name === 'staff') loadStaff();
    if (name === 'dash') loadDash();
    $('#kpis').hidden = name === 'dash';
  }
  document.querySelectorAll('.tab').forEach(t => t.addEventListener('click', e => { e.preventDefault(); tab(t.dataset.tab); }));

  const days = o => (Date.now() - new Date(o.created)) / 864e5;
  const isLate = o => o.stage < 6 && days(o) > LATE_DAYS;
  const sumUsd = o => o.priceUsd || 0;
  // huquqlar (serverdan whoami bilan keladi; server ham o'zi tekshiradi)
  let CAN = { leads: true, money: true, delete: true, settings: true };

  function render() {
    const list = S.orders();
    const active = list.filter(o => o.stage < 8);
    const debtUsd = list.reduce((s, o) => s + Math.max(0, sumUsd(o) - (o.paid || 0)), 0);
    $('#kpis').innerHTML = [
      [list.length, 'jami buyurtma'],
      [active.filter(o => o.stage >= 1 && o.stage <= 5).length, 'sexda ishlanmoqda'],
      [list.filter(isLate).length, `kechikmoqda (${LATE_DAYS} kundan ko'p)`],
      CAN.money ? [S.fmt(debtUsd) + ' $', 'mijozlar qoldiq qarzi'] : [active.filter(o => o.stage === 6).length, 'tayyor, omborda']
    ].map(([a, b]) => `<div class="kpi"><b>${a}</b><span>${b}</span></div>`).join('');

    $('#board').innerHTML = C.stages.map((st, i) => {
      const os = list.filter(o => o.stage === i);
      return `<div class="lane"><h4>${esc(st)} <span>${os.length}</span></h4>${os.map(card).join('')}</div>`;
    }).join('');

    const q = ($('#q').value || '').toLowerCase();
    const rows = list.filter(o => !q || (o.no + ' ' + o.customer.name + ' ' + o.customer.phone).toLowerCase().indexOf(q) >= 0);
    $('#tbl').innerHTML = `<thead><tr><th>Raqam</th><th>Sana</th><th>Mijoz</th><th>Model</th><th>Soni</th><th>Bosqich</th>${CAN.money ? "<th>Summa, $</th><th>To'langan, $</th>" : ''}</tr></thead><tbody>` +
      rows.map(o => { const it = o.items[0]; return `<tr data-no="${esc(o.no)}"><td>${esc(o.no)}</td><td>${new Date(o.created).toLocaleDateString('ru-RU')}</td><td>${esc(o.customer.name)}${o.customer.phone ? `<br><span class="small">${esc(o.customer.phone)}</span>` : ''}</td><td>${esc(it.model)}</td><td>${it.qty}</td><td>${esc(C.stages[o.stage])}</td>${CAN.money ? `<td>${o.priceUsd == null ? '—' : S.fmt(o.priceUsd)}</td><td>${S.fmt(o.paid || 0)}</td>` : ''}</tr>`; }).join('') +
      (rows.length ? '' : `<tr><td colspan="8">Buyurtma yo'q. Saytdagi konfigurator orqali birinchi buyurtmani bering.</td></tr>`) + '</tbody>';
  }
  function renderLeads() {
    const ls = S.leads();
    $('#leadsN').textContent = ls.filter(l => !l.done).length ? `(${ls.filter(l => !l.done).length})` : '';
    $('#leadsTbl').innerHTML = `<thead><tr><th>Sana</th><th>Mijoz</th><th>Telefon</th><th>Model</th><th>Bog'lanildi</th></tr></thead><tbody>` +
      ls.map(l => `<tr class="${l.done ? 'done' : ''}"><td>${new Date(l.created).toLocaleString('ru-RU')}</td><td>${esc(l.name || '—')}</td>
        <td><a href="tel:${esc(l.phone)}">${esc(l.phone)}</a></td><td>${esc(l.model || "qayta qo'ng'iroq")}</td>
        <td><input type="checkbox" data-lead="${esc(l.id)}" ${l.done ? 'checked' : ''}></td></tr>`).join('') +
      (ls.length ? '' : `<tr><td colspan="5">Murojaat yo'q.</td></tr>`) + '</tbody>';
  }
  $('#leadsTbl').addEventListener('change', e => {
    const id = e.target.dataset.lead; if (!id) return;
    const done = e.target.checked;
    if (S.remote) { S.api('admin/lead/' + encodeURIComponent(id), { method: 'PUT', body: { done } }).then(refresh).catch(fail); return; }
    const ls = S.leads(); ls.find(l => l.id === id).done = done; S.saveLeads(ls); renderLeads();
  });

  function card(o) {
    const it = o.items[0];
    return `<div class="ocard${isLate(o) ? ' late' : ''}" data-no="${esc(o.no)}"><img src="${img(it.model)}" alt="">
      <div><b>${esc(o.no)}</b><br>${esc(o.customer.name)}<br>${esc(it.model)} · ${it.w}×${it.h} · ${it.qty} dona<br>${Math.floor(days(o))} kun</div></div>`;
  }
  document.addEventListener('click', e => { const el = e.target.closest('[data-no]'); if (el && !e.target.closest('dialog')) open(el.dataset.no); });
  $('#q').addEventListener('input', render);

  function open(no) {
    const o = S.orders().find(x => x.no === no); if (!o) return;
    const it = o.items[0];
    const r = D.calc(it, S.prices());
    $('#ordBody').innerHTML = `<h3>${esc(o.no)} — ${esc(o.customer.name)}</h3>
      ${o.customer.phone ? `<p class="small">${esc(o.customer.phone)} · ${esc(o.customer.address || 'manzil yo\'q')}</p>` : ''}${o.note ? `<p class="small">${esc(o.note)}</p>` : ''}
      <p><b>${esc(C.collections[it.col].name)} ${esc(it.model)}</b>, ${it.qty} dona · proyom ${it.w}×${it.h}, devor ${it.wall} · polotno ${r.leafW}×${r.leafH} mm</p>
      <div class="stage-line">${C.stages.map((s, i) => `<button data-st="${i}" class="${i < o.stage ? 'done' : ''}${i === o.stage ? ' cur' : ''}">${i + 1}. ${esc(s)}</button>`).join('')}</div>
      <ul class="hist">${o.history.map(h => `<li>${new Date(h.at).toLocaleString('ru-RU')} — ${esc(C.stages[h.stage])}${h.by ? ' · ' + esc(h.by) : ''}</li>`).join('')}</ul>
      ${CAN.money ? `<p class="small">Summa: ${o.priceUsd == null ? '—' : S.fmt(o.priceUsd) + ' $'}</p><label>To'langan (avans), $ <input type="number" id="paid" value="${o.paid || 0}" min="0" step="1"></label>` : ''}
      ${D.svg(it, r)}
      <div class="dlg-btns">${CAN.delete ? '<button class="btn btn-line" id="delBtn">O\'chirish</button>' : ''}<button class="btn btn-line" id="labelBtn">QR yorliq (${it.qty} dona)</button><button class="btn btn-gold" id="closeBtn">Yopish</button></div>`;
    $('#labelBtn').addEventListener('click', () => printLabels(o));
    $('#ordBody').querySelectorAll('[data-st]').forEach(b => b.addEventListener('click', () => {
      const list = S.orders(), x = list.find(y => y.no === no), st = +b.dataset.st;
      if (x.stage !== st && S.remote) { mutate(no, { stage: st }); return; }
      if (x.stage !== st) { x.stage = st; x.history.push({ stage: st, at: new Date().toISOString() }); S.saveOrders(list); render(); open(no); }
    }));
    if ($('#paid')) $('#paid').addEventListener('change', e => { if (S.remote) { mutate(no, { paid: Math.max(0, +e.target.value || 0) }); return; } const list = S.orders(); list.find(y => y.no === no).paid = Math.max(0, +e.target.value || 0); S.saveOrders(list); render(); });
    if ($('#delBtn')) $('#delBtn').addEventListener('click', () => { if (confirm(o.no + ' buyurtmasini o\'chirasizmi?')) { if (S.remote) { mutate(no, { delete: true }, true); return; } S.saveOrders(S.orders().filter(y => y.no !== no)); $('#ordDlg').close(); render(); } });
    $('#closeBtn').addEventListener('click', () => $('#ordDlg').close());
    if (!$('#ordDlg').open) $('#ordDlg').showModal();
  }

  // QR yorliqlar: har bir eshikka bittadan. QR buyurtmani ERP'da ochadi (admin.html#raqam).
  function qrSvg(text) {
    const q = window.qrcode(0, 'M'); q.addData(text); q.make();
    return q.createSvgTag({ cellSize: 3, margin: 0, scalable: true });
  }
  function printLabels(o) {
    const it = o.items[0], c = it.calc || D.calc(it, S.prices());
    const base = location.href.split('#')[0];
    const color = (C.colors.find(x => x.id === it.color) || {}).name || it.color || '—';
    const rows = [
      ['Model', `${C.collections[it.col].name} ${it.model}${it.glass ? ', oynali (ДО)' : ' (ДГ)'}`],
      ['Qoplama / rang', `${C.finishes[it.finish] || '—'} · ${color}`],
      ['Polotno', `${c.leafW} × ${c.leafH} mm${+it.leaves === 2 ? ' ×2' : ''}`],
      ['Korobka', `${c.frameW} × ${c.frameH} mm`],
      ['Nalichnik', +it.nal ? `${it.nalType || ''} · ${it.nal} tomon` : 'yo\'q'],
      ['Dobor', c.dobor > 0 && it.dobor ? `${c.dobor} mm` : 'yo\'q'],
      ['Ochilishi', `${it.swing === 'ichkari' ? 'ichkariga' : 'tashqariga'}, naves ${it.hingeSide === 'chap' ? 'chapda' : "o'ngda"}`],
      ['Furnitura', [it.lock, it.hinge].filter(x => typeof x === 'string' && x).join(' · ') || '—']
    ];
    let html = '';
    for (let i = 1; i <= it.qty; i++) {
      html += `<div class="label">
        <div class="lb-head"><b>MADEIRA</b><span>${esc(o.no)} · ${i}/${it.qty}</span></div>
        <div class="lb-body"><table>${rows.map(([a, b]) => `<tr><td>${a}</td><td>${esc(b)}</td></tr>`).join('')}</table>
          <div class="lb-qr">${qrSvg(base + '#' + o.no)}<small>${esc(o.no)}</small></div></div>
        <div class="lb-foot">${esc(o.customer.name)} · ${new Date(o.created).toLocaleDateString('ru-RU')}</div></div>`;
    }
    $('#labels').innerHTML = html;
    document.body.classList.add('print-labels');
    window.print();
    document.body.classList.remove('print-labels');
  }

  // QR skanerlanganda: admin.html#M-...-001 → buyurtma ochiladi
  function openFromHash() {
    const no = decodeURIComponent(location.hash.slice(1));
    if (no && S.orders().some(x => x.no === no)) open(no);
    else if (no && /^M-\d{6}-\d{3}/.test(no)) alert(no + ' buyurtmasi topilmadi.');
  }
  window.addEventListener('hashchange', openFromHash);

  // narxlar
  function renderPrices() {
    const p = S.prices(), F = C.finishes, $f = n => n == null ? '—' : S.fmt(n, 2);
    let h = `<table class="tbl ptbl"><thead><tr><th>Kolleksiya</th><th>Qoplama</th><th>ДГ, $/kv.m</th><th>ДО, $/kv.m</th><th>ДГ, so'm</th></tr></thead><tbody>`;
    ['E', 'P', 'S', 'H'].forEach(k => {
      const t = (p.door || {})[k];
      if (!t) { h += `<tr><td>${esc(C.collections[k].name)}</td><td colspan="4">praysda yo'q</td></tr>`; return; }
      Object.keys(t).forEach(f => h += `<tr><td>${esc(C.collections[k].name)}</td><td>${esc(F[f] || f)}</td><td>${$f(t[f][0])}</td><td>${$f(t[f][1])}</td><td>${S.fmt(t[f][0] * p.rate)}</td></tr>`);
    });
    h += '</tbody></table>';
    const kv = (title, obj, unit) => `<h4>${title}</h4><table class="tbl ptbl">${Object.keys(obj || {}).map(k => `<tr><td>${esc(k)}</td><td>${S.fmt(obj[k], unit === '$' ? 2 : 0)} ${unit}</td></tr>`).join('')}</table>`;
    h += kv('Nalichnik, $/p.m', p.nalichnik, '$') + kv('Qulflar', p.locks, "so'm") + kv('Naveslar', p.hinges, "so'm") +
      kv("O'rnatish (tabaqa soni)", p.install, "so'm") +
      kv('Boshqa', { 'Prays kursi': p.rate, 'Oyna, $/kv.m': p.glassM2, 'Obshivka, $/kv.m': p.obshivkaM2, "Obshivka yong'oq, $/kv.m": p.obshivkaOrexM2, "Dobor o'rnatish, so'm": p.installDobor, "Shpingalet, so'm": p.shpingalet }, '');
    $('#pgrid').innerHTML = h;
  }

  // ---- dashboard (faqat rahbariyat va moliya: administrator, direktor, finansist, buxgalter) ----
  function loadDash() {
    S.api('admin/dashboard').then(d => window.MadeiraDash.render($('#dash'), d, C)).catch(fail);
  }

  // ---- zaxira nusxa (administrator, direktor) ----
  $('#backupBtn').addEventListener('click', async () => {
    const b = $('#backupBtn'); b.disabled = true; b.textContent = 'Tayyorlanmoqda…';
    try { await window.MadeiraBackup.download(S, C); b.textContent = '✓ Yuklandi'; }
    catch (e) { if (e.status) fail(e); else alert("Zaxira nusxani yaratib bo'lmadi: " + e.message); b.textContent = '⬇ Yuklab olish'; }
    setTimeout(() => { b.disabled = false; b.textContent = '⬇ Yuklab olish'; }, 4000);
  });

  // ---- xodimlar ro'yxati (faqat administrator) ----
  function loadStaff() {
    S.api('admin/staff').then(list => {
      $('#staffTbl').innerHTML = '<thead><tr><th>Ism</th><th>Telefon</th><th>Lavozim</th><th></th></tr></thead><tbody>' +
        list.map(x => `<tr><td>${esc(x.name)}</td><td>${esc(x.phone)}</td><td>${esc(x.roleName)}</td><td><button class="btn btn-line" data-del="${esc(x.phone)}" type="button">O'chirish</button></td></tr>`).join('') +
        (list.length ? '' : "<tr><td colspan=\"4\">Hali xodim qo'shilmagan.</td></tr>") + '</tbody>';
    }).catch(fail);
  }
  $('#staffForm').addEventListener('submit', e => {
    e.preventDefault(); const f = e.target;
    S.api('admin/staff', { method: 'POST', body: { name: f.name.value, phone: f.phone.value, role: f.role.value } })
      .then(() => { f.reset(); loadStaff(); }).catch(err => alert(err.message));
  });
  $('#staffTbl').addEventListener('click', e => {
    const p = e.target.dataset && e.target.dataset.del; if (!p) return;
    if (confirm(p + " xodimini ro'yxatdan o'chirasizmi? U panelga kira olmay qoladi."))
      S.api('admin/staff/' + encodeURIComponent(p), { method: 'DELETE' }).then(loadStaff).catch(fail);
  });

  // ---- server bilan ishlash ----
  function fail(e) {
    if (e.status === 401) { S.clearAdmin(); showLogin('Sessiya tugagan. Qaytadan kiring.'); }
    else if (e.status === 403) alert(e.message);
    else alert("Server bilan aloqa yo'q: " + e.message);
  }
  function refresh() { return S.syncAdmin(CAN.leads).then(() => { render(); renderLeads(); }).catch(fail); }
  function mutate(no, patch, close) {
    S.api('admin/order/' + encodeURIComponent(no), { method: 'PUT', body: patch })
      .then(() => S.syncAdmin(CAN.leads)).then(() => { render(); renderLeads(); if (close) $('#ordDlg').close(); else open(no); }).catch(fail);
  }
  function showLogin(msg) {
    $('#app').hidden = true; $('#staffNav').hidden = true; $('#loginBox').hidden = false;
    $('#loginState').textContent = msg || '';
  }
  async function enter() {
    try {
      const me = await S.api('admin/whoami');
      CAN = me.can;
      $('#who').textContent = me.name + ' · ' + me.roleName;
      document.querySelectorAll('[data-need]').forEach(t => t.hidden = !CAN[t.dataset.need]);
      $('#backupBox').hidden = !CAN.backup;
      $('#loginBox').hidden = true; $('#app').hidden = false; $('#staffNav').hidden = false;
      tab(CAN.dashboard ? 'dash' : 'board'); render(); renderLeads();
      await refresh(); openFromHash();
    } catch (e) { if (e.status === 401) { S.clearAdmin(); showLogin(); } else showLogin("Server bilan aloqa yo'q: " + e.message); }
  }

  // Telegram orqali kirish (mijoz kabineti bilan bir xil usul, lekin raqam xodimlar ro'yxatida bo'lishi shart)
  let poll = null;
  $('#tgLogin').addEventListener('click', async () => {
    const w = window.open('', '_blank');
    try {
      const j = await S.api('login/start', { method: 'POST', body: { kind: 'staff' } });
      if (w) w.location = j.url; else location.href = j.url;
      $('#loginState').textContent = 'Telegram\'da "📱 Raqamni yuborish" tugmasini bosing. Kutilmoqda… (bir daqiqagacha vaqt olishi mumkin)';
      clearInterval(poll);
      const until = Date.now() + 14 * 60e3;
      poll = setInterval(async () => {
        if (Date.now() > until) { clearInterval(poll); $('#loginState').textContent = "Vaqt tugadi. Qaytadan urinib ko'ring."; return; }
        try {
          const c = await S.api('login/check?nonce=' + encodeURIComponent(j.nonce));
          if (c.token) { clearInterval(poll); S.clearAdmin(); S.setStaffToken(c.token); enter(); }
        } catch (e) {
          if (e.status === 403) { clearInterval(poll); $('#loginState').textContent = e.message + '. Administratorga murojaat qiling.'; }
          else if (e.status === 410) { clearInterval(poll); $('#loginState').textContent = 'Havola eskirdi. Qaytadan bosing.'; }
        }
      }, 2500);
    } catch (e) { if (w) w.close(); $('#loginState').textContent = 'Xatolik: ' + e.message; }
  });
  $('#loginForm').addEventListener('submit', e => {
    e.preventDefault(); S.clearAdmin(); S.setAdminKey(e.target.key.value); e.target.reset(); enter();
  });
  $('#logoutBtn').addEventListener('click', e => {
    e.preventDefault();
    S.api('admin/logout', { method: 'POST' }).catch(() => { }).then(() => { S.clearAdmin(); S.saveOrders([]); S.saveLeads([]); showLogin('Chiqdingiz.'); });
  });
  $('#setupBtn').addEventListener('click', () => S.api('admin/setup', { method: 'POST' }).then(j => {
    $('#botMsg').textContent = !j.ok ? "Telegram'ga ulanib bo'lmadi (bot tokenini tekshiring)."
      : `Bot @${j.bot} tayyor${j.chat ? ' (guruh allaqachon ulangan)' : ''}. Guruhni ulash yoki almashtirish uchun guruhda shuni yozing (1 soat amal qiladi):  /ulash ${j.code}`;
  }).catch(fail));
  $('#testBtn').addEventListener('click', () => S.api('admin/test', { method: 'POST' }).then(j => {
    $('#botMsg').textContent = j.chat ? 'Sinov xabari yuborildi — guruhni tekshiring.' : 'Guruh hali ulanmagan: guruhda /ulash deb yozing.';
  }).catch(fail));
  setInterval(() => { if (!$('#app').hidden && !document.querySelector('dialog[open]')) refresh(); }, 60000);

  if (!S.remote) {
    $('#note').textContent = 'Sinov rejimi: server ulanmagan, buyurtmalar faqat shu brauzerda saqlanadi.';
    $('#loginBox').hidden = true; $('#app').hidden = false; $('#staffNav').hidden = false;
    tab('board'); render(); renderLeads(); openFromHash();
  } else {
    $('#note').innerHTML = 'Buyurtmalar serverda saqlanadi va Telegram guruhiga yuboriladi. <button class="btn btn-line" id="syncBtn" type="button">Yangilash</button>';
    $('#syncBtn').addEventListener('click', refresh);
    if (S.hasAdminKey()) enter(); else showLogin();
  }
})();
