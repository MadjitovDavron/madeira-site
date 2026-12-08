(function () {
  const C = window.MADEIRA_CONFIG, S = window.MadeiraStore, D = window.MadeiraDoor;
  const MODELS = window.MADEIRA_MODELS.map(([code, col]) => ({ code, col }));
  const $ = s => document.querySelector(s), esc = S.esc;
  const img = code => `assets/doors/${encodeURIComponent(code)}.jpg`;
  const colOrder = ['E', 'P', 'S', 'H'];
  let rate = { rate: null };

  // aloqa
  $('#topCall').href = C.phoneLink; $('#topCall').textContent = C.phone;
  $('#cPhone').href = C.phoneLink; $('#cPhone').textContent = C.phone;
  $('#cInsta').href = C.instagram; $('#cTg').href = C.telegram;
  $('#year').textContent = new Date().getFullYear();

  // hero
  $('#heroDoors').innerHTML = ['S001', 'P045', 'H014'].map(c => `<img src="${img(c)}" alt="Madeira ${c}">`).join('');

  // kolleksiyalar
  const sample = { E: ['E001', 'E013', 'E054'], P: ['P001', 'P049', 'P081'], S: ['S010', 'S001', 'S014'], H: ['H013', 'H017', 'H025'] };
  $('#colCards').innerHTML = colOrder.map(k => {
    const n = MODELS.filter(m => m.col === k).length;
    return `<div class="col-card" data-col="${k}"><div class="imgs">${sample[k].map(c => `<img src="${img(c)}" alt="" loading="lazy">`).join('')}</div>
      <div class="t"><h3>${C.collections[k].name}</h3><p>${C.collections[k].note}</p><p class="n">${n} ta model</p></div></div>`;
  }).join('');
  document.querySelectorAll('.col-card').forEach(el => el.addEventListener('click', () => { setFilter(el.dataset.col); location.hash = '#katalog'; }));

  // katalog
  let filter = 'all', shown = 36;
  $('#colFilter').innerHTML = [['all', 'Hammasi']].concat(colOrder.map(k => [k, C.collections[k].name]))
    .map(([k, n]) => `<button class="chip" data-k="${k}">${n}</button>`).join('');
  $('#colFilter').addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) setFilter(b.dataset.k); });
  $('#codeSearch').addEventListener('input', () => { shown = 36; renderGrid(); });
  $('#moreBtn').addEventListener('click', () => { shown += 36; renderGrid(); });
  function setFilter(k) { filter = k; shown = 36; renderGrid(); }
  function list() {
    const q = $('#codeSearch').value.trim().toUpperCase();
    return MODELS.filter(m => (filter === 'all' || m.col === filter) && (!q || m.code.indexOf(q) >= 0));
  }
  function renderGrid() {
    document.querySelectorAll('#colFilter .chip').forEach(b => b.classList.toggle('on', b.dataset.k === filter));
    const l = list();
    $('#grid').innerHTML = l.slice(0, shown).map(m => `<div class="card" data-code="${esc(m.code)}">
      <img src="${img(m.code)}" alt="Madeira ${esc(m.code)}" loading="lazy"><span class="pick">Tanlash</span>
      <div class="lbl"><b>${esc(m.code)}</b><span>${C.collections[m.col].name}</span></div></div>`).join('') || '<p>Bunday kodli model topilmadi.</p>';
    $('#moreBtn').style.display = l.length > shown ? '' : 'none';
  }
  $('#grid').addEventListener('click', e => {
    const c = e.target.closest('.card'); if (!c) return;
    const m = MODELS.find(x => x.code === c.dataset.code);
    form.col.value = m.col; fillModels(); form.model.value = m.code;
    if (m.col === 'H' && ['yongoq', 'qora-yongoq', 'olcha'].includes(color)) setColor('oq');
    if (m.col !== 'H' && ['oq', 'kulrang', 'antrasit', 'kok'].includes(color)) setColor('yongoq');
    update(); $('#konfigurator').scrollIntoView({ behavior: 'smooth' });
  });

  // konfigurator
  const form = $('#cfgForm');
  form.col.innerHTML = colOrder.map(k => `<option value="${k}">${C.collections[k].name}</option>`).join('');
  function fillModels() { $('#modelList').innerHTML = MODELS.filter(m => m.col === form.col.value).map(m => `<option value="${m.code}">`).join(''); }
  form.col.addEventListener('change', () => { fillModels(); const f = MODELS.find(m => m.col === form.col.value); form.model.value = f ? f.code : ''; update(); });
  let color = 'yongoq';
  $('#swatches').innerHTML = C.colors.map(c => `<span class="sw" data-id="${c.id}" title="${esc(c.name)}" style="background:${c.hex}"></span>`).join('');
  $('#swatches').addEventListener('click', e => { const s = e.target.closest('.sw'); if (s) { setColor(s.dataset.id); update(); } });
  function setColor(id) { color = id; document.querySelectorAll('.sw').forEach(s => s.classList.toggle('on', s.dataset.id === id)); }

  function params() {
    const f = form;
    return {
      col: f.col.value, model: f.model.value.trim().toUpperCase(), color,
      glass: f.glass.checked, w: +f.w.value, h: +f.h.value, wall: +f.wall.value,
      leaves: +f.leaves.value, hingeSide: f.hingeSide.value, swing: f.swing.value, qty: Math.max(1, +f.qty.value || 1),
      nal: +f.nal.value, dobor: f.dobor.checked, lock: f.lock.checked, handle: f.handle.checked, hinges: f.hinges.checked, install: f.install.checked, discount: 0
    };
  }
  let last = null;
  function update() {
    const p = params(), r = D.calc(p, S.prices());
    last = { p, r };
    const m = MODELS.find(x => x.code === p.model);
    $('#pickImg').src = m ? img(m.code) : img(MODELS.find(x => x.col === p.col).code);
    $('#drawing').innerHTML = D.svg(p, r);
    $('#warn').innerHTML = (m ? '' : `<p>"${esc(p.model)}" kodli model katalogda yo'q.</p>`) + r.warn.map(w => `<p>${esc(w)}</p>`).join('');
    const colName = (C.colors.find(c => c.id === p.color) || {}).name;
    $('#spec').innerHTML = [
      ['Model', `${C.collections[p.col].name} ${p.model}${p.glass ? ', oynali' : ''}`],
      ['Rang', colName],
      ['Polotno', `${r.leafW} × ${r.leafH} mm${p.leaves === 2 ? ' (×2 tabaqa)' : ''}`],
      ['Korobka (tashqi)', `${r.frameW} × ${r.frameH} mm`],
      ['Nalichnik (tashqi)', p.nal ? `${r.nalW} × ${r.nalH} mm, ${p.nal} tomon` : 'yo\'q'],
      ['Dobor', r.dobor > 0 ? (p.dobor ? `${r.dobor} mm, ${r.doborLen.toFixed(2)} p.m` : `kerak (${r.dobor} mm), tanlanmagan`) : 'kerak emas'],
      ['Ochilishi', `${p.swing === 'ichkari' ? 'ichkariga' : 'tashqariga'}, naveslar ${p.hingeSide === 'chap' ? 'chapda' : "o'ngda"}`],
      ['Maydon', `${r.area.toFixed(2)} kv.m × ${p.qty} dona`]
    ].map(([a, b]) => `<tr><td>${a}</td><td>${esc(b)}</td></tr>`).join('');
    renderPrice();
  }
  function renderPrice() {
    if (!last) return;
    const r = last.r;
    if (r.priceUsd === null) {
      $('#price').innerHTML = `<div class="sum">Narxni menejer hisoblaydi</div><div class="usd">Prays-list hali saytga kiritilmagan. Buyurtma qoldiring — sizga qo'ng'iroq qilamiz.</div>`;
      return;
    }
    const som = rate.rate ? r.priceUsd * rate.rate : null;
    $('#price').innerHTML = `<div class="sum">${som ? S.fmt(Math.round(som / 1000) * 1000) + " so'm" : S.fmt(r.priceUsd, 0) + ' $'}</div>
      <div class="usd">${S.fmt(r.priceUsd, 0)} $ ${rate.rate ? `× ${S.fmt(rate.rate, 2)} (MB kursi, ${esc(rate.date)})` : ''}</div>
      ${r.missing.length ? `<div class="usd">Narxga kirmagan: ${esc(r.missing.join(', '))} — menejer qo'shadi.</div>` : ''}`;
  }
  form.addEventListener('input', update);
  form.addEventListener('change', update);
  fillModels(); form.model.value = 'P045'; form.col.value = 'P'; fillModels(); setColor('yongoq');
  S.usdRate().then(v => { rate = v; renderPrice(); });

  // buyurtma
  $('#toOrder').addEventListener('click', () => {
    const p = last.p;
    if (!MODELS.find(x => x.code === p.model)) { alert('Avval katalogdagi modelni tanlang.'); return; }
    $('#orderSummary').textContent = `${C.collections[p.col].name} ${p.model}, proyom ${p.w}×${p.h} mm, ${p.qty} dona`;
    $('#orderDlg').showModal();
  });
  $('#orderForm').addEventListener('submit', e => {
    if (e.submitter && e.submitter.value === 'cancel') return;
    const f = e.target, phone = f.phone.value.replace(/[^\d+]/g, '');
    if (phone.replace(/\D/g, '').length < 9) { e.preventDefault(); alert("Telefon raqamini to'liq kiriting."); return; }
    const o = S.addOrder({
      customer: { name: f.name.value.trim(), phone, address: f.address.value.trim() }, note: f.note.value.trim(),
      items: [{ ...last.p, calc: { leafW: last.r.leafW, leafH: last.r.leafH, frameW: last.r.frameW, frameH: last.r.frameH, nalW: last.r.nalW, nalH: last.r.nalH, dobor: last.r.dobor, area: last.r.area } }],
      priceUsd: last.r.priceUsd, rate: rate.rate, source: 'sayt'
    });
    f.reset();
    showDone(o);
  });
  function showDone(o) {
    const it = o.items[0];
    const text = `Madeira buyurtma ${o.no}\n${C.collections[it.col].name} ${it.model}${it.glass ? ' (oynali)' : ''}, ${it.qty} dona\nProyom: ${it.w}×${it.h} mm, devor ${it.wall} mm\nPolotno: ${it.calc.leafW}×${it.calc.leafH} mm\nMijoz: ${o.customer.name}, ${o.customer.phone}`;
    $('#doneText').innerHTML = `Raqami: <b>${esc(o.no)}</b>. Menejer tez orada ${esc(o.customer.phone)} raqamiga qo'ng'iroq qiladi.`;
    $('#tgShare').href = 'https://t.me/share/url?url=' + encodeURIComponent(location.href.split('#')[0]) + '&text=' + encodeURIComponent(text);
    $('#printArea').innerHTML = `<div class="pa-head"><h2>MADEIRA</h2><div>Buyurtma ${esc(o.no)}<br>${new Date(o.created).toLocaleDateString('ru-RU')}</div></div>
      <table>${$('#spec').innerHTML}<tr><td>Mijoz</td><td>${esc(o.customer.name)}, ${esc(o.customer.phone)}</td></tr><tr><td>Manzil</td><td>${esc(o.customer.address)}</td></tr></table>${$('#drawing').innerHTML}`;
    $('#doneDlg').showModal();
  }
  $('#printBtn').addEventListener('click', () => window.print());
  $('#doneClose').addEventListener('click', () => $('#doneDlg').close());

  // jarayon
  $('#steps').innerHTML = [
    ['Tanlov va o\'lcham', "Katalogdan model tanlaysiz, proyom o'lchamini kiritasiz"],
    ['Zamer', 'Usta kelib o\'lchamni aniqlaydi, chizma tasdiqlanadi'],
    ['Ishlab chiqarish', 'Kesish, yig\'ish, bo\'yash va pardozlash — har bosqich nazoratda'],
    ['Yetkazish', 'Tayyor eshik qadoqlanib, manzilga olib boriladi'],
    ["O'rnatish", "Usta o'rnatadi, siz qabul qilasiz"]
  ].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');

  renderGrid(); update();
})();
