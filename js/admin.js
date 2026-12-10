(function () {
  const C = window.MADEIRA_CONFIG, S = window.MadeiraStore, D = window.MadeiraDoor;
  const $ = s => document.querySelector(s), esc = S.esc;
  // admin.madeira.uz da eshik rasmlari asosiy saytdan olinadi (nusxalanmaydi)
  const IMG_BASE = location.hostname.indexOf('admin.') === 0 ? (C.siteUrl || 'https://madeira.uz') + '/' : '';
  const img = code => `${IMG_BASE}assets/doors-cut/${encodeURIComponent(code)}.webp?v=7`;
  const LATE_DAYS = 21;   // shu kundan ko'p ketgan va hali tayyor bo'lmagan buyurtma qizil bo'ladi

  // tablar
  function tab(name) {
    document.querySelectorAll('[data-pane]').forEach(p => p.hidden = p.dataset.pane !== name);
    document.querySelectorAll('.tab').forEach(t => t.classList.toggle('on', t.dataset.tab === name));
    if (name === 'settings') renderPrices();
    if (name === 'staff') loadStaff();
    if (name === 'dash') loadDash();
    if (name === 'crm' && window.MadeiraCRM) window.MadeiraCRM.load();
    $('#kpis').hidden = name === 'dash' || name === 'crm';
  }
  document.querySelectorAll('.tab').forEach(t => t.addEventListener('click', e => { e.preventDefault(); tab(t.dataset.tab); }));

  const days = o => (Date.now() - new Date(o.created)) / 864e5;
  const isLate = o => o.stage < 6 && days(o) > LATE_DAYS;
  const sumUsd = o => o.priceUsd || 0;
  // 1000 so'mdan kam qoldiq (so'mda to'langanda yaxlitlash farqi) qarz hisoblanmaydi
  const debtOf = o => { const d = sumUsd(o) - (o.paid || 0); return d * (o.rate || S.prices().rate || 13000) < 1000 ? 0 : d; };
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

    const q = ($('#q').value || '').trim().toLowerCase(), fst = $('#fStage').value, onlyDebt = CAN.money && $('#fDebt').checked;
    const rows = list.filter(o => (!q || [o.no, o.customer.name, o.customer.phone, o.items[0].model].join(' ').toLowerCase().indexOf(q) >= 0) &&
      (!fst || (fst === 'active' ? o.stage < 8 : fst === 'late' ? isLate(o) : o.stage === +fst)) &&
      (!onlyDebt || debtOf(o) > 0.005));
    const cols = CAN.money ? 9 : 6, filtered = q || fst || onlyDebt;
    $('#listN').textContent = filtered ? `${rows.length} ta topildi${CAN.money ? ' · qoldiq ' + S.fmt(rows.reduce((s, o) => s + debtOf(o), 0)) + ' $' : ''}` : '';
    $('#tbl').innerHTML = `<thead><tr><th>Raqam</th><th>Sana</th><th>Mijoz</th><th>Model</th><th>Soni</th><th>Bosqich</th>${CAN.money ? "<th>Summa, $</th><th>To'langan, $</th><th>Qoldiq, $</th>" : ''}</tr></thead><tbody>` +
      rows.map(o => { const it = o.items[0]; return `<tr data-no="${esc(o.no)}" class="${isLate(o) ? 'late' : ''}"><td>${esc(o.no)}</td><td>${new Date(o.created).toLocaleDateString('ru-RU')}</td><td>${esc(o.customer.name)}${o.customer.phone ? `<br><span class="small">${esc(o.customer.phone)}</span>` : ''}</td><td>${esc(it.model)}</td><td>${it.qty}</td><td>${esc(C.stages[o.stage])}</td>${CAN.money ? `<td>${o.priceUsd == null ? '—' : S.fmt(o.priceUsd)}</td><td>${S.fmt(o.paid || 0)}</td><td class="${debtOf(o) > 0.005 ? 'debt' : ''}">${o.priceUsd == null ? '—' : S.fmt(debtOf(o))}</td>` : ''}</tr>`; }).join('') +
      (rows.length ? '' : `<tr><td colspan="${cols}">${filtered ? "Shu shartlar bo'yicha buyurtma topilmadi." : "Buyurtma yo'q. Saytdagi konfigurator yoki \"+ Yangi buyurtma\" tugmasi orqali qo'shing."}</td></tr>`) + '</tbody>';
  }
  $('#fStage').insertAdjacentHTML('beforeend', C.stages.map((s, i) => `<option value="${i}">${i + 1}. ${esc(s)}</option>`).join(''));
  $('#fStage').addEventListener('change', render);
  $('#fDebt').addEventListener('change', render);
  function renderLeads() {
    const ls = S.leads();
    $('#leadsN').textContent = ls.filter(l => !l.done).length ? `(${ls.filter(l => !l.done).length})` : '';
    $('#leadsTbl').innerHTML = `<thead><tr><th>Sana</th><th>Mijoz</th><th>Telefon</th><th>Model</th><th>Bog'lanildi</th><th>Buyurtma</th></tr></thead><tbody>` +
      ls.map(l => `<tr class="${l.done ? 'done' : ''}"><td>${new Date(l.created).toLocaleString('ru-RU')}</td><td>${esc(l.name || '—')}</td>
        <td><a href="tel:${esc(l.phone)}">${esc(l.phone)}</a></td><td>${esc(l.model || "qayta qo'ng'iroq")}</td>
        <td><input type="checkbox" data-lead="${esc(l.id)}" ${l.done ? 'checked' : ''}></td>
        <td>${l.orderNo ? `<a href="#" class="lnk" data-no="${esc(l.orderNo)}">${esc(l.orderNo)}</a>` : CAN.money ? `<button class="btn btn-line sm" type="button" data-mk="${esc(l.id)}">+ Buyurtma</button>` : ''}</td></tr>`).join('') +
      (ls.length ? '' : `<tr><td colspan="6">Murojaat yo'q.</td></tr>`) + '</tbody>';
  }
  $('#leadsTbl').addEventListener('click', e => {
    const b = e.target.closest('[data-mk]'); if (!b) return;
    const l = S.leads().find(x => x.id === b.dataset.mk); if (l) openNew(l);
  });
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
  document.addEventListener('click', e => { const el = e.target.closest('[data-no]'); if (el && !e.target.closest('dialog')) { e.preventDefault(); open(el.dataset.no); } });
  $('#q').addEventListener('input', render);

  function moneyBlock(o) {
    const rate = o.rate || S.prices().rate, pays = o.payments || [], edits = o.edits || [];
    const som = v => rate && v != null ? ` <span class="small">(${S.fmt(Math.round(v * rate / 1000) * 1000)} so'm)</span>` : '';
    return `<div class="money">
      <div class="money-row"><div><span>Summa</span><b>${o.priceUsd == null ? '—' : S.fmt(o.priceUsd, 2) + ' $'}</b>${som(o.priceUsd)}</div>
        <div><span>To'langan</span><b>${S.fmt(o.paid || 0, 2)} $</b></div>
        ${o.priceUsd != null && (o.paid || 0) - o.priceUsd > 0.005 ? `<div><span>Ortiqcha to'lov</span><b class="debt">${S.fmt((o.paid || 0) - o.priceUsd, 2)} $</b></div>` : `<div><span>Qoldiq</span><b class="${debtOf(o) > 0.005 ? 'debt' : 'ok'}">${o.priceUsd == null ? '—' : S.fmt(debtOf(o), 2) + ' $'}</b>${o.priceUsd == null ? '' : som(debtOf(o))}</div>`}</div>
      ${pays.length ? `<ul class="hist">${pays.map(p => `<li>${new Date(p.at).toLocaleString('ru-RU')} — <b>${p.amount > 0 ? '+' : ''}${S.fmt(p.amount, 2)} $</b>${p.som ? ' (' + S.fmt(p.som) + " so'm)" : ''}${p.by ? ' · ' + esc(p.by) : ''}</li>`).join('')}</ul>` : "<p class=\"small\">To'lov hali kiritilmagan.</p>"}
      <div class="pay-add"><input type="number" id="payAmt" step="any" placeholder="To'lov summasi"><select id="payCur"><option value="usd">$</option><option value="som">so'm</option></select><button class="btn btn-gold" id="payBtn" type="button">To'lov qo'shish</button><span class="small" id="payConv"></span></div>
      <p class="small">Xato kiritilgan to'lovni tuzatish uchun manfiy summa yozing (masalan, -50).</p>
      <details class="edit-box"><summary>✏️ Mijoz, summa va izohni tahrirlash</summary>
        <form id="editForm" class="grid2">
          <label>Ism <input name="name" value="${esc(o.customer.name)}" required maxlength="80"></label>
          <label>Telefon <input name="phone" value="${esc(o.customer.phone || '')}" required inputmode="tel"></label>
          <label>Manzil <input name="address" value="${esc(o.customer.address || '')}" maxlength="160"></label>
          <label>Summa, $ <input name="priceUsd" type="number" min="0" step="0.01" value="${o.priceUsd == null ? '' : o.priceUsd}"></label>
          <label class="span2">Izoh (sex ustasi ham ko'radi: telefon va summalarni yozmang) <textarea name="note" rows="2" maxlength="400">${esc(o.note || '')}</textarea></label>
          <div class="span2"><button class="btn btn-gold">Saqlash</button></div>
        </form>
        ${edits.length ? `<ul class="hist">${edits.map(x => `<li>${new Date(x.at).toLocaleString('ru-RU')} — ${esc(x.what)} o'zgartirildi · ${esc(x.by)}</li>`).join('')}</ul>` : ''}
      </details>
    </div>`;
  }

  // ---- yangi buyurtma (telefon orqali, do'konga kelgan mijoz yoki murojaatdan) ----
  const NF = $('#newForm'), MODELS = (window.MADEIRA_MODELS || []).map(([code, col]) => ({ code, col }));
  let newLead = null, priceTouched = false;
  (function initNew() {
    const PR = S.prices(), opt = (obj, none) => (none ? `<option value="">${none}</option>` : '') + Object.keys(obj || {}).map(k => `<option value="${esc(k)}">${esc(k)}</option>`).join('');
    NF.col.innerHTML = ['E', 'P', 'S', 'H'].filter(k => C.collections[k]).map(k => `<option value="${k}">${esc(C.collections[k].name)}</option>`).join('');
    NF.color.innerHTML = C.colors.map(c => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('');
    NF.nalType.innerHTML = opt(PR.nalichnik); NF.lock.innerHTML = opt(PR.locks, 'Kerak emas'); NF.hinge.innerHTML = opt(PR.hinges, 'Kerak emas');
    if (PR.nalichnik && PR.nalichnik['T-8 × 120'] !== undefined) NF.nalType.value = 'T-8 × 120';
  })();
  function fillNewCol() {
    const PR = S.prices(), t = (PR.door || {})[NF.col.value], keep = NF.finish.value, keys = t ? Object.keys(t) : Object.keys(C.finishes);
    NF.finish.innerHTML = keys.map(k => `<option value="${esc(k)}">${esc(C.finishes[k] || k)}</option>`).join('');
    NF.finish.value = keys.includes(keep) ? keep : (keys.includes('shpon') ? 'shpon' : keys[0]);
    // model faqat ro'yxatdan tanlanadi (kod qo'lda yozilmaydi)
    const keepM = NF.model.value, G = window.MADEIRA_GLASS;
    const list = MODELS.filter(m => m.col === NF.col.value);
    NF.model.innerHTML = list.map(m => `<option value="${esc(m.code)}">${esc(m.code)}${G && G.has(m.code) ? ' · oynali' : ''}</option>`).join('');
    if (list.some(m => m.code === keepM)) NF.model.value = keepM;
  }
  function newParams() {
    const f = NF;
    return { col: f.col.value, model: f.model.value.trim().toUpperCase(), color: f.color.value, glass: f.glass.checked, w: +f.w.value, h: +f.h.value, wall: +f.wall.value,
      leaves: +f.leaves.value, hingeSide: f.hingeSide.value, swing: f.swing.value, qty: Math.max(1, +f.qty.value || 1), finish: f.finish.value,
      nal: +f.nal.value, nalType: f.nalType.value, dobor: f.dobor.checked, lock: f.lock.value, hinge: f.hinge.value, install: f.install.checked };
  }
  let lastNewModel = null;
  function calcNew() {
    const code = NF.model.value.trim().toUpperCase();
    if (code !== lastNewModel) {
      const prev = lastNewModel, dbl = c => !!(window.MADEIRA_DOUBLE && MADEIRA_DOUBLE.has(c));   // js/catalog-leaves.js
      lastNewModel = code; if (window.MADEIRA_GLASS && MODELS.some(x => x.code === code)) NF.glass.checked = MADEIRA_GLASS.has(code);
      if (dbl(code)) { NF.leaves.value = '2'; if (+NF.w.value < C.rules.minW2) NF.w.value = 1400; }
      else if (prev && dbl(prev)) { NF.leaves.value = '1'; if (+NF.w.value > C.rules.maxW) NF.w.value = 900; }
    }
    const p = newParams(), r = D.calc(p, S.prices());
    $('#newCalc').innerHTML = `Polotno ${r.leafW}×${r.leafH} mm · korobka ${r.frameW}×${r.frameH} mm · prays bo'yicha: <b>${r.priceUsd == null ? "narx yo'q" : S.fmt(r.priceUsd, 2) + ' $'}</b>` +
      (r.warn.length ? '<br>⚠ ' + r.warn.map(esc).join('<br>⚠ ') : '') + (r.missing.length && r.priceUsd != null ? '<br>Hisobga kirmadi: ' + r.missing.map(esc).join(', ') : '');
    if (!priceTouched) NF.priceUsd.value = r.priceUsd == null ? '' : Math.round(r.priceUsd * 100) / 100;
    return { p, r };
  }
  NF.addEventListener('input', e => { if (e.target.name === 'priceUsd') priceTouched = true; else if (e.target.name !== 'paid' && e.target.name !== 'note') calcNew(); });
  NF.col.addEventListener('change', () => { fillNewCol(); const m = MODELS.find(x => x.col === NF.col.value); NF.model.value = m ? m.code : ''; calcNew(); });
  function openNew(lead) {
    NF.reset(); priceTouched = false; newLead = lead || null;
    if (lead) {
      NF.name.value = lead.name || ''; NF.phone.value = lead.phone || '';
      const m = lead.model && MODELS.find(x => x.code === String(lead.model).toUpperCase());
      if (m) NF.col.value = m.col;
    }
    NF.finish.innerHTML = '';   // yangi oynada qoplama yana standart (shpon) dan boshlanadi
    fillNewCol();
    const lm = lead && lead.model && MODELS.find(x => x.code === String(lead.model).toUpperCase() && x.col === NF.col.value);
    NF.model.value = lm ? lm.code : (MODELS.find(x => x.col === NF.col.value) || {}).code || '';
    $('#newFrom').textContent = lead ? `Murojaatdan: ${lead.name || ''} ${lead.phone} (${new Date(lead.created).toLocaleDateString('ru-RU')}). Saqlangach murojaat "bog'lanildi" deb belgilanadi.` + (lead.model && !lm ? ` Murojaatdagi model "${lead.model}" katalogda topilmadi — ro'yxatdan tanlang.` : '') : '';
    calcNew(); $('#newDlg').showModal(); NF.name.focus();
  }
  $('#newOrdBtn').addEventListener('click', () => openNew(null));
  $('#newCancel').addEventListener('click', () => $('#newDlg').close());
  NF.addEventListener('submit', e => {
    e.preventDefault();
    const { p, r } = calcNew();
    if (NF.phone.value.replace(/\D/g, '').length < 9) { alert("Telefon raqamini to'liq yozing (kamida 9 raqam)."); NF.phone.focus(); return; }
    const price = NF.priceUsd.value === '' ? null : Math.max(0, +NF.priceUsd.value), paid = Math.max(0, +NF.paid.value || 0);
    const body = {
      customer: { name: NF.name.value.trim(), phone: NF.phone.value.trim(), address: NF.address.value.trim() }, note: NF.note.value.trim(),
      items: [{ ...p, calc: { leafW: r.leafW, leafH: r.leafH, frameW: r.frameW, frameH: r.frameH, nalW: r.nalW, nalH: r.nalH, dobor: r.dobor, area: r.area } }],
      priceUsd: price, rate: r.rate || S.prices().rate, paid, leadId: newLead ? newLead.id : undefined
    };
    const btn = $('#newSave'); btn.disabled = true;
    const done = no => { btn.disabled = false; $('#newDlg').close(); if (window.MadeiraCRM) window.MadeiraCRM.refresh(); tab('list'); open(no); };
    if (S.remote) {
      S.api('admin/order', { method: 'POST', body }).then(j => S.syncAdmin(CAN.leads).then(() => { render(); renderLeads(); done(j.order.no); }))
        .catch(err => { btn.disabled = false; if (err.status === 401 || err.status === 403) fail(err); else alert('Saqlanmadi: ' + err.message); });
      return;
    }
    const o = S.addOrder({ customer: body.customer, note: body.note, items: body.items, priceUsd: price, rate: body.rate, source: 'ERP' });
    const list = S.orders(), x = list.find(y => y.no === o.no);
    if (paid) { x.paid = paid; x.payments = [{ at: x.created, amount: paid, by: 'shu brauzer' }]; S.saveOrders(list); }
    if (newLead) { const ls = S.leads(), l = ls.find(y => y.id === newLead.id); if (l) { l.done = true; l.orderNo = o.no; S.saveLeads(ls); } }
    render(); renderLeads(); done(o.no);
  });

  function open(no) {
    const o = S.orders().find(x => x.no === no); if (!o) return;
    const it = o.items[0];
    const r = D.calc(it, S.prices());
    $('#ordBody').innerHTML = `<h3>${esc(o.no)} — ${esc(o.customer.name)}</h3>
      ${o.customer.phone ? `<p class="small">${esc(o.customer.phone)} · ${esc(o.customer.address || 'manzil yo\'q')}</p>` : ''}${o.note ? `<p class="small">${esc(o.note)}</p>` : ''}
      <p><b>${esc(C.collections[it.col].name)} ${esc(it.model)}</b>, ${it.qty} dona · proyom ${it.w}×${it.h}, devor ${it.wall} · polotno ${r.leafW}×${r.leafH} mm</p>
      <div class="stage-line">${C.stages.map((s, i) => `<button data-st="${i}" class="${i < o.stage ? 'done' : ''}${i === o.stage ? ' cur' : ''}">${i + 1}. ${esc(s)}</button>`).join('')}</div>
      <ul class="hist">${o.history.map(h => `<li>${new Date(h.at).toLocaleString('ru-RU')} — ${esc(C.stages[h.stage])}${h.by ? ' · ' + esc(h.by) : ''}</li>`).join('')}</ul>
      ${CAN.money ? moneyBlock(o) : ''}
      ${D.svg(it, r)}
      <div class="dlg-btns">${CAN.delete ? '<button class="btn btn-line" id="delBtn">O\'chirish</button>' : ''}<button class="btn btn-line" id="labelBtn">QR yorliq (${it.qty} dona)</button><button class="btn btn-gold" id="closeBtn">Yopish</button></div>`;
    $('#labelBtn').addEventListener('click', () => printLabels(o));
    $('#ordBody').querySelectorAll('[data-st]').forEach(b => b.addEventListener('click', () => {
      const list = S.orders(), x = list.find(y => y.no === no), st = +b.dataset.st;
      if (x.stage === st) return;
      if (st < x.stage && !confirm(`Bosqichni orqaga — "${C.stages[st]}" ga qaytarasizmi?${S.remote ? ' Mijozga ham xabar boradi.' : ''}`)) return;
      if (S.remote) { mutate(no, { stage: st }); return; }
      if (x.stage !== st) { x.stage = st; x.history.push({ stage: st, at: new Date().toISOString() }); S.saveOrders(list); render(); open(no); }
    }));
    if ($('#payBtn')) {
      const rate = o.rate || S.prices().rate || 13000;
      const showConv = () => { const a = +$('#payAmt').value || 0, som = $('#payCur').value === 'som'; $('#payConv').textContent = a ? (som ? '≈ ' + S.fmt(a / rate, 2) + ' $' : '≈ ' + S.fmt(a * rate) + " so'm") + ` (kurs ${S.fmt(rate)})` : ''; };
      $('#payAmt').addEventListener('input', showConv); $('#payCur').addEventListener('change', showConv);
      $('#payBtn').addEventListener('click', () => {
        const raw = +$('#payAmt').value, som = $('#payCur').value === 'som';
        if (!raw) { $('#payAmt').focus(); return; }
        const usd = Math.round((som ? raw / rate : raw) * 100) / 100;
        if ((o.paid || 0) + usd < 0) { alert("To'langan summa manfiy bo'lib qoladi."); return; }
        if (!confirm(`${usd < 0 ? 'Tuzatish (qaytarish)' : "To'lov"}: ${S.fmt(usd, 2)} $${som ? ' (' + S.fmt(raw) + " so'm)" : ''} — ${o.no}. Tasdiqlaysizmi?`)) return;
        if (S.remote) { mutate(no, som ? { addPaid: usd, som: raw } : { addPaid: usd }); return; }
        const list = S.orders(), x = list.find(y => y.no === no);
        x.payments = x.payments || []; x.payments.push({ at: new Date().toISOString(), amount: usd, by: 'shu brauzer' });
        x.paid = Math.round(((x.paid || 0) + usd) * 100) / 100; S.saveOrders(list); render(); open(no);
      });
      $('#editForm').addEventListener('submit', e => {
        e.preventDefault(); const f = e.target;
        const edit = { name: f.name.value.trim(), phone: f.phone.value.trim(), address: f.address.value.trim(), note: f.note.value.trim(), priceUsd: f.priceUsd.value === '' ? null : +f.priceUsd.value };
        if (S.remote) { mutate(no, { edit }); return; }
        const list = S.orders(), x = list.find(y => y.no === no);
        Object.assign(x.customer, { name: edit.name, phone: edit.phone, address: edit.address }); x.note = edit.note; x.priceUsd = edit.priceUsd;
        S.saveOrders(list); render(); open(no);
      });
    }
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

  // ---- narxlar: administrator shu yerda qo'lda o'zgartiradi, "Saqlash" bilan serverga yoziladi va sayt darhol yangi praysni oladi ----
  let PE = null;   // tahrirlanayotgan nusxa
  const num = v => { const t = String(v == null ? '' : v).replace(/\s/g, '').replace(',', '.'); return t === '' ? null : (isFinite(+t) && +t >= 0 ? +t : NaN); };
  const inp = (path, v) => `<input class="pin" data-p="${esc(path)}" value="${v == null ? '' : v}" inputmode="decimal" placeholder="—">`;
  const unsaved = () => { $('#pMsg').textContent = "O'zgarishlar saqlanmagan"; $('#pMsg').className = 'small warn'; };
  function renderPrices() {
    if (!PE) PE = S.prices();
    const p = PE, F = C.finishes, info = S.pricesInfo();
    let h = `<div class="pinfo">${info && info.updated ? `Joriy prays: <b>${new Date(info.updated).toLocaleString('ru-RU')}</b> da ${esc(info.by || '')} o'zgartirgan.` : "Hozir asl prays (\"Прайс\" varag'i) ishlayapti."} Bo'sh katak — "praysda yo'q", saytda "menejer hisoblaydi" deb chiqadi.</div>`;
    h += `<h4>Eshik, $ / kv.m</h4><table class="tbl ptbl"><thead><tr><th>Kolleksiya</th><th>Qoplama</th><th>ДГ (oynasiz)</th><th>ДО (oynali)</th><th>ДГ, so'm / kv.m</th><th></th></tr></thead><tbody>`;
    ['E', 'P', 'S', 'H'].forEach(k => {
      const t = (p.door || {})[k], name = esc(C.collections[k].name);
      const free = Object.keys(F).filter(f => !(t && f in t));
      const add = free.length ? `<select class="padd" data-col="${k}"><option value="">+ qoplama qo'shish</option>${free.map(f => `<option value="${f}">${esc(F[f])}</option>`).join('')}</select>` : '';
      if (!t || !Object.keys(t).length) { h += `<tr><td>${name}</td><td colspan="4" class="small">praysda yo'q</td><td>${add}</td></tr>`; return; }
      Object.keys(t).forEach((f, i) => h += `<tr><td>${i ? '' : name}</td><td>${esc(F[f] || f)}</td><td>${inp(`door.${k}.${f}.0`, t[f][0])}</td><td>${inp(`door.${k}.${f}.1`, t[f][1])}</td><td class="psom" data-som="door.${k}.${f}.0">${t[f][0] == null ? '—' : S.fmt(t[f][0] * p.rate)}</td><td><button class="pdel" type="button" data-del="door.${k}.${f}" title="O'chirish">×</button></td></tr>`);
      if (add) h += `<tr><td></td><td colspan="5">${add}</td></tr>`;
    });
    h += '</tbody></table>';
    const kv = (title, key, unit, fixed) => `<div><h4>${title}</h4><table class="tbl ptbl pkv"><tbody>${Object.keys(p[key] || {}).map(n => `<tr><td>${fixed ? esc(n) : `<input class="pname" data-k="${key}" data-old="${esc(n)}" value="${esc(n)}">`}</td><td>${inp(`${key}.${n}`, p[key][n])} <span class="small">${unit}</span></td><td>${fixed ? '' : `<button class="pdel" type="button" data-del="${esc(key + '.' + n)}" title="O'chirish">×</button>`}</td></tr>`).join('')}
      ${fixed ? '' : `<tr><td colspan="3"><button class="btn btn-line sm" type="button" data-new="${key}">+ qo'shish</button></td></tr>`}</tbody></table></div>`;
    const one = [['rate', "Prays kursi, so'm / $"], ['glassM2', 'Oyna, $ / kv.m'], ['obshivkaM2', 'Obshivka (dobor), $ / kv.m'], ['obshivkaOrexM2', "Obshivka yong'oq, $ / kv.m"],
      ['installDobor', "Dobor o'rnatish, so'm / eshik"], ['shpingalet', "Shpingalet, so'm"], ['hingesPerLeaf', 'Naves, dona / tabaqa'], ['nonStandardPct', "Nostandart o'lcham ustamasi, %"]];
    h += `<h4>Asosiy</h4><table class="tbl ptbl pkv"><tbody>${one.map(([k, n]) => `<tr><td>${n}</td><td>${inp(k, p[k])}</td></tr>`).join('')}</tbody></table>`;
    h += `<div class="pcols">${kv('Nalichnik, $ / pogon metr', 'nalichnik', '$')}${kv("Nalichnik yong'oq, $ / p.m", 'nalichnikOrex', '$')}${kv('Qulflar', 'locks', "so'm")}${kv('Naveslar', 'hinges', "so'm")}${kv("O'rnatish (tabaqa soni bo'yicha)", 'install', "so'm", true)}</div>`;
    h += `<div class="pbar"><button class="btn btn-gold" id="pSave" type="button">Saqlash</button><button class="btn btn-line" id="pUndo" type="button">Bekor qilish</button><button class="btn btn-line" id="pReset" type="button">Asl praysga qaytarish</button><span id="pMsg" class="small"></span></div>`;
    $('#pgrid').innerHTML = h;
  }
  // katakdagi qiymatlarni PE ga yig'adi; noto'g'ri katak qizil bo'ladi, ularning soni qaytadi
  function readPrices() {
    let bad = 0;
    document.querySelectorAll('#pgrid .pin').forEach(el => {
      const v = num(el.value), path = el.dataset.p.split('.');
      el.classList.toggle('err', Number.isNaN(v)); if (Number.isNaN(v)) { bad++; return; }
      let o = PE; for (let i = 0; i < path.length - 1; i++) o = o[path[i]];
      o[path[path.length - 1]] = v;
    });
    document.querySelectorAll('#pgrid .pname').forEach(el => {
      const k = el.dataset.k, old = el.dataset.old, nw = el.value.trim();
      if (nw && nw !== old && !(nw in PE[k])) { const m = {}; Object.keys(PE[k]).forEach(x => m[x === old ? nw : x] = PE[k][x]); PE[k] = m; el.dataset.old = nw; }
    });
    return bad;
  }
  $('#pgrid').addEventListener('input', e => {
    const el = e.target;
    if (el.classList.contains('pname')) { unsaved(); return; }
    if (!el.classList.contains('pin')) return;
    el.classList.toggle('err', Number.isNaN(num(el.value)));
    const rate = num(($('#pgrid [data-p="rate"]') || {}).value) || PE.rate;
    document.querySelectorAll('#pgrid .psom').forEach(td => { const x = num(($(`#pgrid [data-p="${td.dataset.som}"]`) || {}).value); td.textContent = x == null || Number.isNaN(x) ? '—' : S.fmt(x * rate); });
    unsaved();
  });
  $('#pgrid').addEventListener('change', e => {
    const sel = e.target.closest('.padd'); if (!sel || !sel.value) return;
    readPrices(); PE.door = PE.door || {}; PE.door[sel.dataset.col] = PE.door[sel.dataset.col] || {}; PE.door[sel.dataset.col][sel.value] = [null, null];
    renderPrices(); unsaved();
  });
  $('#pgrid').addEventListener('click', async e => {
    const del = e.target.closest('[data-del]'), nw = e.target.closest('[data-new]');
    if (del) {
      readPrices(); const path = del.dataset.del, i = path.indexOf('.');
      if (path.startsWith('door.')) { const j = path.indexOf('.', 5), k = path.slice(5, j); delete PE.door[k][path.slice(j + 1)]; if (!Object.keys(PE.door[k]).length) PE.door[k] = null; }
      else delete PE[path.slice(0, i)][path.slice(i + 1)];
      renderPrices(); unsaved(); return;
    }
    if (nw) {
      readPrices(); const k = nw.dataset.new; let n = 'Yangi', c = 2; while (n in PE[k]) n = 'Yangi ' + c++; PE[k][n] = null; renderPrices(); unsaved();
      const last = [...document.querySelectorAll(`#pgrid .pname[data-k="${k}"]`)].pop(); if (last) { last.focus(); last.select(); }
      return;
    }
    if (e.target.id === 'pUndo') { PE = null; renderPrices(); return; }
    if (e.target.id === 'pReset') {
      if (!confirm("Joriy prays o'chirilib, asl prays (\"Прайс\" varag'i) qaytadimi?")) return;
      try { await S.api('admin/prices', { method: 'DELETE' }); S.setLivePrices(null); PE = null; renderPrices(); $('#pMsg').textContent = '✓ Asl prays qaytarildi'; $('#pMsg').className = 'small ok'; } catch (er) { fail(er); }
      return;
    }
    if (e.target.id === 'pSave') {
      if (readPrices()) { $('#pMsg').textContent = 'Qizil kataklarda xato: faqat son kiriting'; $('#pMsg').className = 'small warn'; return; }
      if (!(PE.rate > 0)) { $('#pMsg').textContent = 'Prays kursini kiriting'; $('#pMsg').className = 'small warn'; return; }
      // ikkala narxi bo'sh qoplama saytda ko'rinmaydi
      Object.keys(PE.door || {}).forEach(k => { const t = PE.door[k]; if (!t) return; Object.keys(t).forEach(f => { if (t[f][0] == null && t[f][1] == null) delete t[f]; }); if (!Object.keys(t).length) PE.door[k] = null; });
      const b = e.target; b.disabled = true;
      try {
        const v = await S.api('admin/prices', { method: 'PUT', body: { prices: PE } });
        S.setLivePrices(v); PE = null; renderPrices();
        $('#pMsg').textContent = '✓ Saqlandi. Saytda darhol yangi prays ishlaydi.'; $('#pMsg').className = 'small ok';
      } catch (er) { fail(er); b.disabled = false; }
    }
  });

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
    if (e.status === 400 || e.status === 404 || e.status === 429) { alert(e.message); return; }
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
      await S.loadPrices(); PE = null;
      if (window.MadeiraCRM) { window.MadeiraCRM.init({ S, C, esc, fail, openNew, openOrder: open, can: () => CAN }); if (CAN.leads) window.MadeiraCRM.load(); }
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
    CAN = { dashboard: false, leads: true, money: true, delete: true, settings: false, backup: false };   // serversiz: faqat brauzerdagi ma'lumot
    document.querySelectorAll('[data-need]').forEach(t => t.hidden = !CAN[t.dataset.need]);
    $('#logoutBtn').hidden = true;
    tab('board'); render(); renderLeads(); openFromHash();
  } else {
    $('#note').innerHTML = 'Buyurtmalar serverda saqlanadi va Telegram guruhiga yuboriladi. <button class="btn btn-line" id="syncBtn" type="button">Yangilash</button>';
    $('#syncBtn').addEventListener('click', refresh);
    if (S.hasAdminKey()) enter(); else showLogin();
  }
})();
