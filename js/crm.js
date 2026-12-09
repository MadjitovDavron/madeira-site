// CRM: mijozlar bo'limi (xodimlar paneli). Har bir mijoz telefon raqami bo'yicha bitta karta:
// saytdagi murojaatlar, buyurtmalar, izohlar, qo'ng'iroqlar, holat (voronka), menejer va keyingi qadam.
// Ma'lumot serverda (/api/admin/clients, /api/admin/client/<telefon>). Har kuni 09:00 da bugungi vazifalar Telegram guruhiga boradi.
(function () {
  const STAT = [['yangi', 'Yangi'], ['aloqa', "Bog'lanildi"], ['zamer', 'Zamer'], ['taklif', 'Narx berildi'], ['buyurtma', 'Buyurtma'], ['rad', 'Rad etdi']];
  const SNAME = Object.fromEntries(STAT);
  const KIND = { note: ['📝', 'Izoh'], call: ['📞', "Qo'ng'iroq"], zamer: ['📐', 'Zamer'], meet: ['🤝', 'Uchrashuv'], status: ['🔄', "O'zgarish"] };
  const SOURCES = ['Telefon', "Do'kon", 'Instagram', 'Telegram', 'Tavsiya', 'Boshqa'];
  let X = null, data = null, view = localStorage.getItem('madeira.crmView') || 'board', fSt = '', fMgr = '', fTask = false, q = '', cur = null;
  const $ = s => document.querySelector(s);

  const dayEnd = () => { const d = new Date(); d.setHours(23, 59, 59, 999); return d; };
  const taskState = c => !c.nextAt || c.status === 'rad' ? '' : (new Date(c.nextAt) < new Date() ? 'over' : new Date(c.nextAt) <= dayEnd() ? 'today' : 'later');
  const fdt = iso => { const d = new Date(iso), t = new Date(); const same = d.toDateString() === t.toDateString(); const tm = d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    const y = new Date(t); y.setDate(t.getDate() + 1); return same ? 'bugun ' + tm : d.toDateString() === y.toDateString() ? 'ertaga ' + tm : d.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' }) + ' ' + tm; };
  const ago = iso => { const m = (Date.now() - new Date(iso)) / 6e4; return m < 60 ? Math.max(1, Math.round(m)) + ' daq oldin' : m < 1440 ? Math.round(m / 60) + ' soat oldin' : m < 43200 ? Math.round(m / 1440) + ' kun oldin' : new Date(iso).toLocaleDateString('ru-RU'); };
  // +998901234567 → +998 90 123 45 67
  const ph = p => { const d = String(p || '').replace(/\D/g, ''); return d.length === 12 && d.startsWith('998') ? '+998 ' + d.slice(3, 5) + ' ' + d.slice(5, 8) + ' ' + d.slice(8, 10) + ' ' + d.slice(10) : (p || ''); };
  const ini = n => String(n || '?').split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
  const localDT = iso => { const d = iso ? new Date(iso) : new Date(); const p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };

  function init(ctx) { X = ctx; }
  async function load() {
    const el = $('#crm'); if (!el) return;
    if (!X.S.remote) { el.innerHTML = '<p class="small">CRM server bilan ishlaydi.</p>'; return; }
    if (!data) el.innerHTML = '<p class="small">Yuklanmoqda…</p>';
    try { data = await X.S.api('admin/clients'); render(); badge(); } catch (e) { X.fail(e); }
  }
  function badge() {
    if (!data) return;
    const n = data.clients.filter(c => ['over', 'today'].includes(taskState(c))).length + data.clients.filter(c => c.status === 'yangi').length;
    const b = $('#crmN'); if (b) b.textContent = n ? `(${n})` : '';
  }
  function filtered() {
    const s = q.toLowerCase(), digits = q.replace(/\D/g, '');
    return data.clients.filter(c => (!fSt || c.status === fSt) && (!fMgr || (fMgr === '-' ? !c.manager : c.manager === fMgr)) && (!fTask || ['over', 'today'].includes(taskState(c))) &&
      (!s || (c.name || '').toLowerCase().includes(s) || (digits.length >= 3 && c.phone.replace(/\D/g, '').includes(digits)) || (c.lastModel || '').toLowerCase().includes(s)));
  }

  function render() {
    const el = $('#crm'), all = data.clients, list = filtered(), money = X.can().money;
    const cnt = k => all.filter(c => c.status === k).length, tasks = all.filter(c => ['over', 'today'].includes(taskState(c))), over = tasks.filter(c => taskState(c) === 'over').length;
    const mgrs = [...new Set([...(data.managers || []), ...all.map(c => c.manager).filter(Boolean)])];
    let h = `<div class="crm-head"><div><h2>Mijozlar</h2><p class="small">${all.length} ta mijoz · murojaatlar, buyurtmalar va izohlar bir joyda</p></div>
      <div class="crm-acts"><div class="seg2" role="group" aria-label="Ko'rinish"><button type="button" data-view="board" class="${view === 'board' ? 'on' : ''}">▥ Voronka</button><button type="button" data-view="list" class="${view === 'list' ? 'on' : ''}">☰ Ro'yxat</button></div>
      <button class="btn btn-gold" type="button" id="crmNew">+ Yangi mijoz</button></div></div>`;
    h += `<div class="crm-stats">${STAT.map(([k, n]) => `<button type="button" class="cst st-${k}${fSt === k ? ' on' : ''}" data-st="${k}"><b>${cnt(k)}</b><span>${n}</span></button>`).join('')}
      <button type="button" class="cst task${fTask ? ' on' : ''}${over ? ' over' : ''}" data-task="1"><b>${tasks.length}</b><span>Bugungi vazifa${over ? ` · ${over} kechikkan` : ''}</span></button></div>`;
    h += `<div class="crm-tools"><input type="search" id="crmQ" placeholder="Ism, telefon yoki model…" value="${X.esc(q)}">
      <select id="crmMgr"><option value="">Barcha menejerlar</option><option value="${X.esc(data.me)}"${fMgr === data.me ? ' selected' : ''}>Mening mijozlarim</option>${mgrs.filter(m => m !== data.me).map(m => `<option${fMgr === m ? ' selected' : ''}>${X.esc(m)}</option>`).join('')}<option value="-"${fMgr === '-' ? ' selected' : ''}>Biriktirilmagan</option></select>
      ${fSt || fMgr || fTask || q ? `<button type="button" class="btn btn-line sm" id="crmClear">Filtrni tozalash</button><span class="small">${list.length} ta topildi</span>` : ''}</div>`;
    if (view === 'board') {
      const cols = fSt ? STAT.filter(([k]) => k === fSt) : STAT;
      h += `<div class="kanban">${cols.map(([k, n]) => { const cs = list.filter(c => c.status === k); return `<div class="kcol st-${k}" data-drop="${k}"><div class="kcol-h"><span>${n}</span><b>${cs.length}</b></div>
        <div class="kcol-b">${cs.slice(0, 80).map(c => kcard(c, money)).join('') || '<p class="kempty">Bo\'sh</p>'}${cs.length > 80 ? `<p class="kempty">Yana ${cs.length - 80} ta — qidiruvdan foydalaning</p>` : ''}</div></div>`; }).join('')}</div>`;
    } else {
      h += `<table class="tbl crm-tbl"><thead><tr><th>Mijoz</th><th>Holat</th><th>Keyingi qadam</th><th>Menejer</th><th>Buyurtmalar</th><th>Oxirgi faollik</th></tr></thead><tbody>` +
        (list.map(c => `<tr data-cl="${c.phone9}"><td><div class="cl-n"><span class="av">${X.esc(ini(c.name))}</span><div><b>${X.esc(c.name || 'Ismsiz')}</b><br><span class="small">${X.esc(ph(c.phone))}</span></div></div></td>
          <td><span class="spl st-${c.status}">${SNAME[c.status]}</span></td><td>${task(c)}</td><td>${X.esc(c.manager || '—')}</td>
          <td>${c.orders ? `${c.orders} ta${money ? ` · ${X.S.fmt(c.sumUsd)} $${c.debt > 0.5 ? ` <span class="debt">(${X.S.fmt(c.debt)} qarz)</span>` : ''}` : ''}` : (c.leads ? `${c.leads} murojaat` : '—')}</td><td class="small">${ago(c.lastAt)}</td></tr>`).join('') ||
          `<tr><td colspan="6">${all.length ? 'Shu shartlar bo\'yicha mijoz topilmadi.' : 'Mijoz yo\'q. Saytdagi murojaatlar va buyurtmalar bu yerga avtomatik tushadi.'}</td></tr>`) + '</tbody></table>';
    }
    el.innerHTML = h;
  }
  function task(c) { const s = taskState(c); return s ? `<span class="tsk ${s}" title="${X.esc(c.nextNote || '')}">⏰ ${fdt(c.nextAt)}${c.nextNote ? ' · ' + X.esc(c.nextNote) : ''}</span>` : '<span class="small">—</span>'; }
  function kcard(c, money) {
    return `<div class="kcard" draggable="true" data-cl="${c.phone9}"><div class="kc-top"><b>${X.esc(c.name || 'Ismsiz')}</b>${c.manager ? `<span class="av sm" title="${X.esc(c.manager)}">${X.esc(ini(c.manager))}</span>` : ''}</div>
      <div class="small">${X.esc(ph(c.phone))}${c.lastModel ? ' · №' + X.esc(c.lastModel) : ''}</div>
      ${c.nextAt && c.status !== 'rad' ? `<div>${task(c)}</div>` : ''}
      <div class="kc-foot">${c.orders ? `<span>🧾 ${c.orders}${money && c.debt > 0.5 ? ` · <span class="debt">${X.S.fmt(c.debt)} $ qarz</span>` : ''}</span>` : c.leads ? `<span>🌐 ${c.leads} murojaat</span>` : `<span>${X.esc(c.source || '')}</span>`}<span>${ago(c.lastAt)}</span></div></div>`;
  }

  // ---- mijoz kartasi ----
  async function openClient(p9) {
    const dlg = $('#crmDlg'); cur = p9;
    $('#crmBody').innerHTML = '<p class="small" style="padding:24px">Yuklanmoqda…</p>'; if (!dlg.open) dlg.showModal();
    try { const r = await X.S.api('admin/client/' + p9); if (cur === p9) drawClient(r); } catch (e) { dlg.close(); X.fail(e); }
  }
  function drawClient(r) {
    const c = r.client, money = X.can().money, mgrs = [...new Set([...(data && data.managers || []), c.manager].filter(Boolean))];
    const tl = [
      ...(c.notes || []).map(n => ({ at: n.at, k: n.kind, by: n.by, t: n.text })),
      ...r.leads.map(l => ({ at: l.created, k: 'lead', t: l.model ? `Saytdan murojaat: №${l.model} narxini so'radi` : "Saytdan murojaat: qayta qo'ng'iroq so'radi" })),
      ...r.orders.map(o => ({ at: o.created, k: 'order', no: o.no, t: `Buyurtma ${o.no}: №${o.items[0].model}, ${o.items[0].qty} ta${money && o.priceUsd != null ? ', ' + X.S.fmt(o.priceUsd) + ' $' : ''}` }))
    ].sort((a, b) => (a.at < b.at ? 1 : -1));
    const ic = k => k === 'lead' ? '🌐' : k === 'order' ? '🧾' : (KIND[k] || KIND.note)[0];
    const sum = r.orders.reduce((s, o) => s + (+o.priceUsd || 0), 0), paid = r.orders.reduce((s, o) => s + (+o.paid || 0), 0);
    $('#crmBody').innerHTML = `<div class="cd-head"><span class="av lg">${X.esc(ini(c.name))}</span><div class="cd-id"><input id="cdName" value="${X.esc(c.name || '')}" placeholder="Ism" maxlength="80">
        <div class="cd-ph"><a href="tel:${X.esc(ph(c.phone))}" class="btn btn-gold sm">📞 ${X.esc(ph(c.phone))}</a><span class="small">${c.source ? 'Manba: ' + X.esc(c.source) : ''}${c.created ? ' · ' + new Date(c.created).toLocaleDateString('ru-RU') + ' dan beri' : ''}</span></div></div>
        <button class="md-x" type="button" id="cdX" aria-label="Yopish">×</button></div>
      <div class="cd-grid"><div class="cd-main">
        <div class="cd-stat">${STAT.map(([k, n]) => `<button type="button" class="spl st-${k}${c.status === k ? ' on' : ''}" data-set="${k}">${n}</button>`).join('')}</div>
        <div class="cd-box"><h4>⏰ Keyingi qadam</h4><div class="cd-next"><input type="datetime-local" id="cdAt" value="${c.nextAt ? localDT(c.nextAt) : ''}"><input id="cdNote" placeholder="Nima qilish kerak? Masalan: zamerga borish" value="${X.esc(c.nextNote || '')}" maxlength="200"></div>
          <div class="cd-quick"><button type="button" class="chip" data-in="2">2 soatdan keyin</button><button type="button" class="chip" data-in="tom">Ertaga 10:00</button><button type="button" class="chip" data-in="3d">3 kundan keyin</button><button type="button" class="chip" data-in="0">✓ Bajarildi</button><button type="button" class="btn btn-gold sm" id="cdSaveNext">Saqlash</button></div></div>
        <div class="cd-box"><h4>Izoh qo'shish</h4><div class="cd-kinds">${['call', 'note', 'zamer', 'meet'].map((k, i) => `<label><input type="radio" name="cdKind" value="${k}"${i ? '' : ' checked'}> ${KIND[k][0]} ${KIND[k][1]}</label>`).join('')}</div>
          <textarea id="cdText" rows="2" maxlength="1000" placeholder="Masalan: qo'ng'iroq qilindi, ertaga zamerga kelishildi"></textarea><button type="button" class="btn btn-gold sm" id="cdAdd">Qo'shish</button></div>
        <h4 class="cd-tlh">Tarix</h4><ul class="tl">${tl.map(x => `<li class="k-${x.k}"${x.no ? ` data-no="${X.esc(x.no)}"` : ''}><span class="tl-i">${ic(x.k)}</span><div><p>${X.esc(x.t)}</p><span class="small">${new Date(x.at).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}${x.by ? ' · ' + X.esc(x.by) : ''}</span></div></li>`).join('') || '<li class="small">Hali yozuv yo\'q.</li>'}</ul>
      </div><aside class="cd-side">
        <label>Menejer<select id="cdMgr"><option value="">Biriktirilmagan</option>${mgrs.map(m => `<option${m === c.manager ? ' selected' : ''}>${X.esc(m)}</option>`).join('')}</select></label>
        <label>Manzil<input id="cdAddr" value="${X.esc(c.address || '')}" maxlength="160" placeholder="Shahar, ko'cha, uy"></label>
        <button type="button" class="btn btn-line sm" id="cdSaveInfo">Ism, menejer va manzilni saqlash</button>
        <h4>Buyurtmalar</h4>${r.orders.length ? `<ul class="cd-ord">${r.orders.map(o => `<li data-no="${X.esc(o.no)}"><b>${X.esc(o.no)}</b><span class="small">№${X.esc(o.items[0].model)} · ${o.items[0].qty} ta · ${X.esc(X.C.stages[o.stage] || '')}</span>${money && o.priceUsd != null ? `<span class="small">${X.S.fmt(o.paid || 0)} / ${X.S.fmt(o.priceUsd)} $</span>` : ''}</li>`).join('')}</ul>
          ${money ? `<p class="small">Jami: <b>${X.S.fmt(sum)} $</b> · to'langan ${X.S.fmt(paid)} $${sum - paid > 0.5 ? ` · <span class="debt">qarz ${X.S.fmt(sum - paid)} $</span>` : ''}</p>` : ''}` : '<p class="small">Hali buyurtma yo\'q.</p>'}
        ${money ? '<button type="button" class="btn btn-gold sm" id="cdOrder">+ Buyurtma ochish</button>' : ''}
      </aside></div>`;
  }
  async function save(patch, msg) {
    try { const j = await X.S.api('admin/client/' + cur, { method: 'PUT', body: patch }); await Promise.all([openClient(cur), load()]); return j; } catch (e) { X.fail(e); }
  }

  // ---- yangi mijoz ----
  function openNewClient() {
    const f = $('#crmNewForm'); f.reset();
    f.manager.innerHTML = `<option value="">Biriktirilmagan</option>` + [...new Set([data.me, ...(data.managers || [])])].map(m => `<option${m === data.me ? ' selected' : ''}>${X.esc(m)}</option>`).join('');
    f.source.innerHTML = SOURCES.map(s => `<option>${s}</option>`).join('');
    $('#crmNewDlg').showModal(); f.name.focus();
  }

  // ---- hodisalar ----
  document.addEventListener('click', async e => {
    if (!$('#crm') || !X) return;
    const t = e.target;
    if (t.closest('#crm')) {
      const st = t.closest('[data-st]'), vw = t.closest('[data-view]'), cl = t.closest('[data-cl]');
      if (st) { fSt = fSt === st.dataset.st ? '' : st.dataset.st; render(); return; }
      if (t.closest('[data-task]')) { fTask = !fTask; render(); return; }
      if (vw) { view = vw.dataset.view; localStorage.setItem('madeira.crmView', view); render(); return; }
      if (t.id === 'crmClear') { fSt = ''; fMgr = ''; fTask = false; q = ''; render(); return; }
      if (t.id === 'crmNew') { openNewClient(); return; }
      if (cl) { openClient(cl.dataset.cl); return; }
    }
    if (t.closest('#crmDlg')) {
      if (t.id === 'cdX') { $('#crmDlg').close(); return; }
      const set = t.closest('[data-set]'); if (set) { save({ status: set.dataset.set }); return; }
      const qi = t.closest('[data-in]');
      if (qi) {
        const v = qi.dataset.in, d = new Date();
        if (v === '0') { save({ nextAt: null, nextNote: '', note: $('#cdNote').value ? { kind: 'note', text: '✓ Bajarildi: ' + $('#cdNote').value } : undefined }); return; }
        if (v === '2') d.setHours(d.getHours() + 2); if (v === 'tom') { d.setDate(d.getDate() + 1); d.setHours(10, 0, 0, 0); } if (v === '3d') { d.setDate(d.getDate() + 3); d.setHours(10, 0, 0, 0); }
        $('#cdAt').value = localDT(d.toISOString()); $('#cdNote').focus(); return;
      }
      if (t.id === 'cdSaveNext') { const v = $('#cdAt').value; save({ nextAt: v ? new Date(v).toISOString() : null, nextNote: $('#cdNote').value }); return; }
      if (t.id === 'cdAdd') { const text = $('#cdText').value.trim(); if (!text) { $('#cdText').focus(); return; } save({ note: { kind: (document.querySelector('[name=cdKind]:checked') || {}).value || 'note', text } }); return; }
      if (t.id === 'cdSaveInfo') { save({ name: $('#cdName').value, manager: $('#cdMgr').value, address: $('#cdAddr').value }); return; }
      if (t.id === 'cdOrder') { $('#crmDlg').close(); X.openNew({ name: $('#cdName').value, phone: '+998' + cur, created: new Date().toISOString() }); return; }
      const ord = t.closest('[data-no]'); if (ord) { e.stopPropagation(); $('#crmDlg').close(); X.openOrder(ord.dataset.no); return; }
    }
  }, true);
  document.addEventListener('input', e => {
    if (e.target.id === 'crmQ') { q = e.target.value; const pos = e.target.selectionStart; render(); const i = $('#crmQ'); i.focus(); i.setSelectionRange(pos, pos); }
  });
  document.addEventListener('change', e => { if (e.target.id === 'crmMgr') { fMgr = e.target.value; render(); } });
  // voronkada sudrab o'tkazish
  let drag = null;
  document.addEventListener('dragstart', e => { const k = e.target.closest && e.target.closest('.kcard'); if (k) { drag = k.dataset.cl; e.dataTransfer.effectAllowed = 'move'; k.classList.add('dragging'); } });
  document.addEventListener('dragend', e => { document.querySelectorAll('.kcard.dragging,.kcol.over').forEach(x => x.classList.remove('dragging', 'over')); });
  document.addEventListener('dragover', e => { const c = drag && e.target.closest && e.target.closest('[data-drop]'); if (c) { e.preventDefault(); document.querySelectorAll('.kcol.over').forEach(x => x !== c && x.classList.remove('over')); c.classList.add('over'); } });
  document.addEventListener('drop', async e => {
    const c = drag && e.target.closest && e.target.closest('[data-drop]'); if (!c) return; e.preventDefault();
    const p9 = drag, st = c.dataset.drop; drag = null;
    const cl = data.clients.find(x => x.phone9 === p9); if (!cl || cl.status === st) return;
    cl.status = st; render();   // darhol ko'rsatamiz, keyin serverdan yangilaymiz
    try { await X.S.api('admin/client/' + p9, { method: 'PUT', body: { status: st } }); } catch (er) { X.fail(er); }
    load();
  });
  document.addEventListener('submit', async e => {
    if (e.target.id !== 'crmNewForm') return; e.preventDefault();
    const f = e.target, b = { name: f.name.value, phone: f.phone.value, source: f.source.value, manager: f.manager.value, note: f.note.value };
    if (b.phone.replace(/\D/g, '').length < 9) { alert("Telefon raqamini to'liq yozing."); return; }
    try { const j = await X.S.api('admin/client', { method: 'POST', body: b }); $('#crmNewDlg').close(); await load(); openClient(j.client.phone9); }
    catch (er) { if (er.status === 409) { $('#crmNewDlg').close(); openClient(b.phone.replace(/\D/g, '').slice(-9)); } else X.fail(er); }
  });

  window.MadeiraCRM = { init, load, openClient, refresh: () => data && load() };
})();
