(function () {
  const C = window.MADEIRA_CONFIG, S = window.MadeiraStore, D = window.MadeiraDoor;
  const MODELS = window.MADEIRA_MODELS.map(([code, col]) => ({ code, col }));
  const $ = s => document.querySelector(s), esc = S.esc;
  // plintus rangi = eshik nalichnigi rangi (js/door-colors.js)
  const plc = code => (window.DOOR_COLORS || {})[code] || '#fbf8f3';
  const img = code => `assets/doors-cut/${encodeURIComponent(code)}.webp?v=6`;   // fonsiz eshik (tools/cutout.js)
  const colOrder = ['E', 'P', 'S', 'H'];
  let rate = { rate: null };

  // aloqa
  $('#cPhone').href = C.phoneLink; $('#cPhone').textContent = C.phone;
  $('#fPhone').href = C.phoneLink; $('#fPhone').textContent = C.phone;
  $('#fHours').textContent = C.hours || '';
  $('#fabCall').href = C.phoneLink; $('#fabTg').href = C.telegram;
  $('#year').textContent = new Date().getFullYear();
  $('#socials').innerHTML = [['Instagram', C.instagram, '@madeira_doors'], ['Telegram', C.telegram, '@Madeira_doors'], ['YouTube', C.youtube], ['Facebook', C.facebook]]
    .filter(s => s[1]).map(([n, u, h]) => `<a href="${esc(u)}" target="_blank" rel="noopener"><b>${n}</b>${h ? ' ' + esc(h) : ''}</a>`).join('');

  // raqamlar (faqat aniq ma'lumot)
  $('#stats').innerHTML = [[MODELS.length, 'model'], [colOrder.length, 'kolleksiya'], [C.colors.length, 'rang'], ['Samarqand', "o'z fabrikamiz"]]
    .map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('');

  const stockOf = code => (C.stock || {})[code] || 0;
  const promoOf = code => (C.promos || []).find(p => p.code === code && (!p.until || p.until >= new Date().toISOString().slice(0, 10)));
  const favSet = () => new Set(S.favs());
  function favCount() { const b = document.querySelector('.chip[data-k="fav"]'); if (b) b.textContent = '♡ Sevimlilar' + (S.favs().length ? ' (' + S.favs().length + ')' : ''); }
  favCount();

  // hero
  $('#heroDoors').innerHTML = ['S001', 'P045', 'H014'].map(c => `<img src="${img(c)}" alt="Madeira ${c}">`).join('');

  // kolleksiyalar
  const sample = { E: ['E001', 'E013', 'E054'], P: ['P001', 'P049', 'P081'], S: ['S010', 'S001', 'S014'], H: ['H013', 'H017', 'H025'] };
  $('#colCards').innerHTML = colOrder.map(k => {
    const n = MODELS.filter(m => m.col === k).length;
    return `<div class="col-card" data-col="${k}"><div class="imgs" style="--pl:${plc(sample[k][1] || sample[k][0])}">${sample[k].map(c => `<img src="${img(c)}" alt="" loading="lazy">`).join('')}</div>
      <div class="t"><h3>${C.collections[k].name}</h3><p>${C.collections[k].note}</p><p class="n">${n} ta model</p></div></div>`;
  }).join('');
  document.querySelectorAll('.col-card').forEach(el => el.addEventListener('click', () => { setFilter(el.dataset.col); location.hash = '#katalog'; }));

  // katalog
  let filter = 'all', shown = 36;
  $('#colFilter').innerHTML = [['all', 'Hammasi']].concat(colOrder.map(k => [k, C.collections[k].name]), Object.keys(C.stock || {}).length ? [['stock', 'Omborda tayyor']] : [], [['fav', '♡ Sevimlilar']])
    .map(([k, n]) => `<button class="chip" data-k="${k}">${n}</button>`).join('');
  $('#colFilter').addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) setFilter(b.dataset.k); });
  favCount();
  $('#codeSearch').addEventListener('input', () => { shown = 36; renderGrid(); });
  $('#moreBtn').addEventListener('click', () => { shown += 36; renderGrid(); });
  function setFilter(k) { filter = k; shown = 36; renderGrid(); }
  function list() {
    const q = $('#codeSearch').value.trim().toUpperCase();
    const fs = favSet();
    return MODELS.filter(m => (filter === 'all' || m.col === filter || (filter === 'fav' && fs.has(m.code)) || (filter === 'stock' && stockOf(m.code) > 0)) && (!q || m.code.indexOf(q) >= 0));
  }
  function cardHtml(m) {
    const st = stockOf(m.code), pr = promoOf(m.code), fav = favSet().has(m.code);
    return `<div class="card" style="--pl:${plc(m.code)}" data-code="${esc(m.code)}">
      <img src="${img(m.code)}" alt="Madeira ${esc(m.code)}" loading="lazy">
      <button class="heart${fav ? ' on' : ''}" type="button" data-fav="${esc(m.code)}" aria-label="Sevimlilarga">${fav ? '♥' : '♡'}</button>
      <div class="badges">${pr ? `<span class="badge promo">${esc(pr.title)}</span>` : ''}${st ? `<span class="badge stock">Omborda: ${st}</span>` : ''}</div>
      <div class="lbl"><b>№${esc(m.code)}</b><span>${C.collections[m.col].name}</span></div>
      <span class="see">Narxni ko'rish</span></div>`;
  }
  function renderGrid() {
    document.querySelectorAll('#colFilter .chip').forEach(b => b.classList.toggle('on', b.dataset.k === filter));
    const l = list();
    $('#grid').innerHTML = l.slice(0, shown).map(cardHtml).join('') ||
      (filter === 'fav' ? '<p>Sevimlilar ro\'yxati bo\'sh. Kartochkadagi ♡ belgisini bosing.</p>' : '<p>Bunday kodli model topilmadi.</p>');
    $('#moreBtn').style.display = l.length > shown ? '' : 'none';
  }
  function onCardClick(e) {
    const h = e.target.closest('[data-fav]');
    if (h) { e.stopPropagation(); S.toggleFav(h.dataset.fav); favCount(); renderGrid(); renderPromos(); return; }
    const c = e.target.closest('.card'); if (!c) return;
    if (e.target.closest('.see')) { openLead(c.dataset.code); return; }
    openModel(c.dataset.code);
  }
  $('#grid').addEventListener('click', onCardClick);

  // aksiyalar
  function renderPromos() {
    const ps = (C.promos || []).filter(p => promoOf(p.code) && MODELS.find(m => m.code === p.code));
    $('#aksiyalar').hidden = $('#navPromo').hidden = !ps.length;
    $('#promoSub').textContent = ps.length + ' ta aksiya · kartochkani bosing';
    $('#promoGrid').innerHTML = ps.map(p => cardHtml(MODELS.find(m => m.code === p.code))).join('');
  }
  $('#promoGrid').addEventListener('click', onCardClick);
  renderPromos();

  // model kartochkasi
  let mdCode = null;
  function openModel(code) {
    const m = MODELS.find(x => x.code === code); if (!m) return;
    mdCode = code;
    const st = stockOf(code), pr = promoOf(code);
    $('.md-img').style.setProperty('--pl', plc(code)); $('#mdImg').src = img(code); $('#mdImg').alt = 'Madeira ' + code;
    $('#mdCol').textContent = C.collections[m.col].name + ' kolleksiyasi';
    $('#mdCode').textContent = '№' + code;
    $('#mdStock').textContent = st ? `Omborda tayyor: ${st} dona` : 'Buyurtma asosida tayyorlanadi';
    $('#mdPromo').textContent = pr ? pr.title + (pr.until ? ` (${pr.until} gacha)` : '') : '';
    $('#mdPromo').hidden = !pr;
    $('#mdFav').textContent = favSet().has(code) ? '♥ Sevimlilarda' : '♡ Sevimlilarga';
    $('#modelDlg').showModal();
  }
  function pickModel(code) {
    const m = MODELS.find(x => x.code === code);
    form.col.value = m.col; fillModels(); form.model.value = m.code;
    if (m.col === 'H' && ['yongoq', 'qora-yongoq', 'olcha'].includes(color)) setColor('oq');
    if (m.col !== 'H' && ['oq', 'kulrang', 'antrasit', 'kok'].includes(color)) setColor('yongoq');
    update(); $('#konfigurator').scrollIntoView({ behavior: 'smooth' });
  }
  $('#mdClose').addEventListener('click', () => $('#modelDlg').close());
  $('#modelDlg').addEventListener('click', e => { if (e.target === $('#modelDlg')) $('#modelDlg').close(); });
  $('#mdCfg').addEventListener('click', () => { $('#modelDlg').close(); pickModel(mdCode); });
  $('#mdPrice').addEventListener('click', () => { $('#modelDlg').close(); pickModel(mdCode); openLead(mdCode); });
  $('#mdFav').addEventListener('click', () => { S.toggleFav(mdCode); favCount(); renderGrid(); renderPromos(); $('#mdFav').textContent = favSet().has(mdCode) ? '♥ Sevimlilarda' : '♡ Sevimlilarga'; });

  // telefon qoldirish (lid)
  let leadModel = null;
  function openLead(code, callback) {
    leadModel = code || null;
    $('#leadTitle').textContent = callback ? "Qayta qo'ng'iroq" : "Narxni ko'rish" + (code ? ' — №' + code : '');
    $('#leadText').textContent = callback ? 'Telefon raqamingizni qoldiring — menejerimiz sizga qo\'ng\'iroq qiladi.'
      : "Narxni ko'rish uchun telefon raqamingizni qoldiring — menejerimiz siz bilan bog'lanadi.";
    const u = S.me(); const f = $('#leadForm');
    if (u) { f.phone.value = u.phone; f.name.value = u.name || ''; }
    $('#leadDlg').showModal();
  }
  $('#callBack').addEventListener('click', () => openLead(null, true));
  $('#gateBtn').addEventListener('click', () => openLead(last && last.p.model));
  $('#leadForm').addEventListener('submit', e => {
    if (e.submitter && e.submitter.value === 'cancel') return;
    const f = e.target, phone = f.phone.value.replace(/[^\d+]/g, '');
    if (phone.replace(/\D/g, '').length < 9) { e.preventDefault(); alert("Telefon raqamini to'liq kiriting."); return; }
    S.submitLead({ name: f.name.value.trim(), phone, model: leadModel, source: 'sayt', website: f.website ? f.website.value : '' });
    renderPrice();
    if (leadModel && last && last.r.priceUsd !== null) $('#price').scrollIntoView({ behavior: 'smooth', block: 'center' });
    else alert("Rahmat! Menejerimiz tez orada qo'ng'iroq qiladi.");
  });

  // bizning ishlar
  const works = C.portfolio || [];
  $('#ishlar').hidden = $('#navWorks').hidden = !works.length;
  $('#works').innerHTML = works.map((w, i) => `<figure data-i="${i}"><img src="${esc(w.img)}" alt="${esc(w.title || '')}" loading="lazy"><figcaption>${esc(w.title || '')}</figcaption></figure>`).join('');
  $('#works').addEventListener('click', e => { const f = e.target.closest('figure'); if (!f) return; const w = works[+f.dataset.i]; $('#workImg').src = w.img; $('#workCap').textContent = w.title || ''; $('#workDlg').showModal(); });
  $('#workDlg').addEventListener('click', () => $('#workDlg').close());

  // filiallar
  $('#shops').innerHTML = (C.showrooms || []).map(s => {
    const q = s.lat ? `${s.lat},${s.lng}` : `Madeira ${s.city}`;
    const g = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
    const y = s.lat ? `https://yandex.com/maps/?pt=${s.lng},${s.lat}&z=17&l=map` : 'https://yandex.com/maps/?text=' + encodeURIComponent(q);
    return `<div class="shop"><h3>${esc(s.name)}</h3><p>${esc(s.city)}${s.address ? ', ' + esc(s.address) : ''}</p>
      ${s.hours || C.hours ? `<p class="small">${esc(s.hours || C.hours)}</p>` : ''}
      <p class="shop-links"><a href="${g}" target="_blank" rel="noopener">Google Maps</a> · <a href="${y}" target="_blank" rel="noopener">Yandex Maps</a> · <a href="${C.phoneLink}">${esc(C.phone)}</a></p></div>`;
  }).join('');

  // konfigurator
  const form = $('#cfgForm');
  form.col.innerHTML = colOrder.map(k => `<option value="${k}">${C.collections[k].name}</option>`).join('');
  let PR = S.prices();
  const opts = (obj, none) => (none ? `<option value="">${none}</option>` : '') + Object.keys(obj || {}).map(k => `<option value="${esc(k)}">${esc(k)}</option>`).join('');
  function fillPriceOpts() {
    const keep = sel => sel.value, set = (sel, v, def) => { const vals = [...sel.options].map(o => o.value); sel.value = vals.includes(v) ? v : (vals.includes(def) ? def : vals[0]); };
    const n = keep(form.nalType), l = keep(form.lock), h = keep(form.hinge);
    form.nalType.innerHTML = opts(PR.nalichnik); set(form.nalType, n, 'T-8 × 120');
    form.lock.innerHTML = opts(PR.locks, 'Kerak emas'); set(form.lock, l, 'Melloni (katta)');
    form.hinge.innerHTML = opts(PR.hinges, 'Kerak emas'); set(form.hinge, h, 'Apek');
  }
  fillPriceOpts();
  function fillFinish() {
    const t = (PR.door || {})[form.col.value], keep = form.finish.value;
    const keys = t ? Object.keys(t) : Object.keys(C.finishes);
    form.finish.innerHTML = keys.map(k => `<option value="${k}">${esc(C.finishes[k] || k)}</option>`).join('');
    form.finish.value = keys.includes(keep) ? keep : (keys.includes('shpon') ? 'shpon' : keys[0]);
  }
  function fillModels() { $('#modelList').innerHTML = MODELS.filter(m => m.col === form.col.value).map(m => `<option value="${m.code}">`).join(''); fillFinish(); }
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
      finish: f.finish.value, nal: +f.nal.value, nalType: f.nalType.value, dobor: f.dobor.checked,
      lock: f.lock.value, hinge: f.hinge.value, install: f.install.checked, discount: 0
    };
  }
  let last = null;
  // ---- 3D ko'rinish (three.js faqat tugma bosilganda yuklanadi) ----
  let d3 = null;
  $('#d3Btn').addEventListener('click', async () => {
    const { p, r } = last;
    $('#d3Title').textContent = `3D: ${C.collections[p.col].name} ${p.model} · proyom ${p.w}×${p.h} mm, devor ${p.wall} mm`;
    $('#d3View').innerHTML = '<p class="d3-load">3D model tayyorlanmoqda…</p>';
    $('#d3Open').textContent = '🚪 Eshikni ochish';
    $('#d3Dlg').showModal();
    try {
      const mod = await import(new URL('js/door3d.js?v=4', document.baseURI).href);
      d3 = await mod.show($('#d3View'), p, r);
      d3.onToggle = open => { $('#d3Open').textContent = open ? '🚪 Eshikni yopish' : '🚪 Eshikni ochish'; };
    } catch (e) {
      $('#d3View').innerHTML = "<p class='d3-load'>3D ko'rinishni ochib bo'lmadi: brauzeringiz WebGL'ni qo'llamasligi mumkin.</p>";
    }
  });
  $('#d3Open').addEventListener('click', () => { if (d3) d3.toggle(); });
  $('#d3Front').addEventListener('click', () => d3 && d3.front());
  $('#d3Back').addEventListener('click', () => d3 && d3.back());
  $('#d3Close').addEventListener('click', () => $('#d3Dlg').close());
  $('#d3Dlg').addEventListener('close', () => { if (d3) { d3.dispose(); d3 = null; } });

  let lastModel = null;
  function update() {
    // model almashganda "Oynali" belgisi modelning o'ziga qarab qo'yiladi (katalog rasmida oyna bormi)
    const code = form.model.value.trim().toUpperCase();
    if (code !== lastModel) { lastModel = code; if (window.MADEIRA_GLASS && MODELS.some(x => x.code === code)) form.glass.checked = MADEIRA_GLASS.has(code); }
    const p = params(), r = D.calc(p, S.prices());
    last = { p, r };
    const m = MODELS.find(x => x.code === p.model);
    $('#pickImg').src = m ? img(m.code) : img(MODELS.find(x => x.col === p.col).code);
    $('#drawing').innerHTML = D.svg(p, r);
    const photoGlass = m && window.MADEIRA_GLASS && MADEIRA_GLASS.has(m.code);
    $('#warn').innerHTML = (m ? '' : `<p>"${esc(p.model)}" kodli model katalogda yo'q.</p>`) +
      (m && photoGlass && !p.glass ? `<p>Rasmda bu model oynali. Siz oynasiz (ДГ) variantni tanladingiz: oyna o'rniga yog'och panel qo'yiladi.</p>` : '') +
      (m && !photoGlass && p.glass ? `<p>Bu model katalogda oynasiz. Oynali (ДО) variant chizmada taxminiy ko'rsatilgan, oyna shakli zamerda kelishiladi.</p>` : '') + r.warn.map(w => `<p>${esc(w)}</p>`).join('');
    const colName = (C.colors.find(c => c.id === p.color) || {}).name;
    $('#spec').innerHTML = [
      ['Model', `${C.collections[p.col].name} ${p.model}${p.glass ? ', oynali' : ''}`],
      ['Qoplama', C.finishes[p.finish] || '—'],
      ['Rang', colName],
      ['Polotno', `${r.leafW} × ${r.leafH} mm${p.leaves === 2 ? ' (×2 tabaqa)' : ''}`],
      ['Korobka (tashqi)', `${r.frameW} × ${r.frameH} mm`],
      ['Nalichnik (tashqi)', p.nal ? `${p.nalType}, ${r.nalW} × ${r.nalH} mm, ${p.nal} tomon` : 'yo\'q'],
      ['Furnitura', [p.lock && 'qulf ' + p.lock, p.hinge && 'naves ' + p.hinge].filter(Boolean).join(', ') || 'yo\'q'],
      ['Dobor', r.dobor > 0 ? (p.dobor ? `${r.dobor} mm, ${r.doborLen.toFixed(2)} p.m` : `kerak (${r.dobor} mm), tanlanmagan`) : 'kerak emas'],
      ['Ochilishi', `${p.swing === 'ichkari' ? 'ichkariga' : 'tashqariga'}, naveslar ${p.hingeSide === 'chap' ? 'chapda' : "o'ngda"}`],
      ['Maydon', `${r.area.toFixed(2)} kv.m × ${p.qty} dona`]
    ].map(([a, b]) => `<tr><td>${a}</td><td>${esc(b)}</td></tr>`).join('');
    renderPrice();
  }
  function renderPrice() {
    if (!last) return;
    const r = last.r;
    $('#gateBtn').hidden = true;
    if (r.priceUsd === null) {
      $('#price').innerHTML = `<div class="sum">Narxni menejer hisoblaydi</div><div class="usd">${esc(C.collections[last.p.col].name)}: ${esc(r.missing[0] || 'narx')} praysda yo'q. Telefon qoldiring — sizga qo'ng'iroq qilamiz.</div>`;
      $('#gateBtn').textContent = "Narxni so'rash"; $('#gateBtn').hidden = false;
      return;
    }
    if (C.priceGate && !S.me()) {
      $('#price').innerHTML = `<div class="sum locked">●●● ●●● so'm</div><div class="usd">Narxni ko'rish uchun telefon raqamingizni qoldiring.</div>`;
      $('#gateBtn').textContent = "Narxni ko'rish"; $('#gateBtn').hidden = false;
      return;
    }
    const som = Math.round(r.priceUsd * r.rate / 1000) * 1000, qty = last.p.qty;
    $('#price').innerHTML = `<div class="sum">${S.fmt(som)} so'm</div>
      <div class="usd">${S.fmt(r.priceUsd, 0)} $ · prays kursi ${S.fmt(r.rate)} so'm${qty > 1 ? ` · ${qty} dona` : ''}</div>
      <details class="breakdown"><summary>Narx tarkibi (1 eshik)</summary><table>${r.lines.map(([n, v]) => `<tr><td>${esc(n)}</td><td>${S.fmt(Math.round(v * r.rate / 1000) * 1000)}</td></tr>`).join('')}</table></details>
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
    e.preventDefault();
    const btn = $('#orderOk'); btn.disabled = true; btn.textContent = 'Yuborilmoqda…';
    S.submitOrder({
      customer: { name: f.name.value.trim(), phone, address: f.address.value.trim() }, note: f.note.value.trim(),
      items: [{ ...last.p, calc: { leafW: last.r.leafW, leafH: last.r.leafH, frameW: last.r.frameW, frameH: last.r.frameH, nalW: last.r.nalW, nalH: last.r.nalH, dobor: last.r.dobor, area: last.r.area } }],
      priceUsd: last.r.priceUsd, rate: last.r.rate || rate.rate, source: 'sayt', website: f.website ? f.website.value : ''
    }).then(({ order, sent }) => {
      btn.disabled = false; btn.textContent = 'Yuborish';
      $('#orderDlg').close(); f.reset();
      showDone(order, sent);
    });
  });
  function showDone(o, sent) {
    const it = o.items[0];
    const text = `Madeira buyurtma ${o.no}\n${C.collections[it.col].name} ${it.model}${it.glass ? ' (oynali)' : ''}, ${it.qty} dona\nProyom: ${it.w}×${it.h} mm, devor ${it.wall} mm\nPolotno: ${it.calc.leafW}×${it.calc.leafH} mm\nMijoz: ${o.customer.name}, ${o.customer.phone}`;
    $('#doneText').innerHTML = `Raqami: <b>${esc(o.no)}</b>. Menejer tez orada ${esc(o.customer.phone)} raqamiga qo'ng'iroq qiladi.` +
      (S.remote && !sent ? `<br><span class="small">Aloqada uzilish bo'ldi — iltimos, buyurtmani pastdagi tugma orqali Telegramda ham yuboring.</span>` : '');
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
  // joriy prays serverdan (ERP'da o'zgartirilgan bo'lsa) — kelgach qayta hisoblaymiz
  S.loadPrices().then(changed => { if (changed) { PR = S.prices(); fillPriceOpts(); fillFinish(); update(); } });
})();
