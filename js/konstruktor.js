// 3D konstruktor (konstruktor.html): chapda katta 3D ko'rinish, o'ngda parametrlar.
// Parametrlar ob'ekti (p) js/app.js params() bilan bir xil — narx (MadeiraDoor.calc) va 3D (js/door3d.js) bir xil ishlaydi.
(function () {
  const C = window.MADEIRA_CONFIG, S = window.MadeiraStore, D = window.MadeiraDoor;
  const MODELS = window.MADEIRA_MODELS.map(([code, col]) => ({ code, col }));
  const $ = s => document.querySelector(s), esc = S.esc;
  const plc = code => (window.DOOR_COLORS || {})[code] || '#fbf8f3';
  const img = code => `assets/doors-cut/${encodeURIComponent(code)}.webp?v=7`;
  const colOrder = ['E', 'P', 'S', 'H'];
  const isDouble = code => !!(window.MADEIRA_DOUBLE && MADEIRA_DOUBLE.has(code));   // js/catalog-leaves.js
  const D3 = 'js/door3d.js?v=12';   // js/app.js dagi versiya bilan bir xil
  const WALLS = [['oq', 'Oq', '#f2efe9'], ['krem', 'Krem', '#ece0c8'], ['kulrang', 'Och kulrang', '#d4d3cf'], ['sage', 'Sage yashil', '#b9c3a8'], ['kok', "Och ko'k", '#c3d2dc'], ['terrakota', 'Terrakota', '#c98b6c']];
  const form = $('#knForm');
  let PR = S.prices(), color = 'yongoq', model = 'P045', wc = 'oq', rt = 'mehmonxona';
  const ROOMS = ['yotoqxona', 'mehmonxona'];   // xona tomoni: yotoqxona yoki mehmonxona (URL: rt)
  const opt = { leaves: '1', handle: 'ong', swing: 'tashqari' };   // handle — ruchka tomoni (naveslar qarshi tomonda)

  // ---- tanlovlar ----
  form.col.innerHTML = colOrder.map(k => `<option value="${k}">${C.collections[k].name}</option>`).join('');
  const opts = (obj, none) => (none ? `<option value="">${none}</option>` : '') + Object.keys(obj || {}).map(k => `<option value="${esc(k)}">${esc(k)}</option>`).join('');
  const setSel = (sel, v, def) => { const vals = [...sel.options].map(o => o.value); sel.value = vals.includes(v) ? v : (vals.includes(def) ? def : vals[0]); };
  function fillPriceOpts() {
    const n = form.nalType.value, l = form.lock.value, h = form.hinge.value;
    form.nalType.innerHTML = opts(PR.nalichnik); setSel(form.nalType, n, 'T-8 × 120');
    form.lock.innerHTML = opts(PR.locks, 'Kerak emas'); setSel(form.lock, l, 'Melloni (katta)');
    form.hinge.innerHTML = opts(PR.hinges, 'Kerak emas'); setSel(form.hinge, h, 'Apek');
  }
  function fillFinish() {
    const t = (PR.door || {})[form.col.value], keep = form.finish.value;
    const keys = t ? Object.keys(t) : Object.keys(C.finishes);
    form.finish.innerHTML = keys.map(k => `<option value="${esc(k)}">${esc(C.finishes[k] || k)}</option>`).join('');
    form.finish.value = keys.includes(keep) ? keep : (keys.includes('shpon') ? 'shpon' : keys[0]);
  }
  $('#knSw').innerHTML = C.colors.map(c => `<button type="button" class="sw" data-id="${c.id}" title="${esc(c.name)}" aria-label="${esc(c.name)}" style="background:${c.hex}"></button>`).join('');
  function setColor(id) {
    if (!C.colors.some(c => c.id === id)) return;
    color = id;
    document.querySelectorAll('#knSw .sw').forEach(s => { const on = s.dataset.id === id; s.classList.toggle('on', on); s.setAttribute('aria-pressed', on); });
    const c = C.colors.find(x => x.id === id) || {};
    $('#knColorName').textContent = c.name || '';
    $('#knCpName').textContent = c.name || ''; $('#knCpSw').style.background = c.hex || '';
    document.querySelectorAll('#knCpList .kn-cp-it').forEach(b => { const on = b.dataset.id === id; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
  }
  // 3D ustidagi rang ro'yxati (chap yuqori burchak)
  const cp = { btn: $('#knCpBtn'), pop: $('#knCpPop'), q: $('#knCpQ'), list: $('#knCpList') };
  function cpRender() {
    const q = cp.q.value.trim().toLowerCase();
    const l = C.colors.filter(c => !q || c.name.toLowerCase().includes(q) || c.id.includes(q));
    cp.list.innerHTML = l.map(c => `<button type="button" class="kn-cp-it${c.id === color ? ' on' : ''}" role="option" aria-selected="${c.id === color}" data-id="${c.id}"><i style="background:${c.hex}"></i>${esc(c.name)}</button>`).join('') || '<p class="kn-cp-none">Topilmadi</p>';
  }
  function cpShow(on) {
    cp.pop.hidden = !on; cp.btn.setAttribute('aria-expanded', on);
    if (on) { cp.q.value = ''; cpRender(); const s = cp.list.querySelector('.on'); if (s) s.scrollIntoView({ block: 'nearest' }); cp.q.focus({ preventScroll: true }); }
  }
  cp.btn.addEventListener('click', () => cpShow(cp.pop.hidden));
  cp.q.addEventListener('input', cpRender);
  cp.q.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); const b = cp.list.querySelector('.kn-cp-it'); if (b) b.click(); } });
  cp.list.addEventListener('click', e => { const b = e.target.closest('.kn-cp-it'); if (!b) return; cpShow(false); if (b.dataset.id !== color) { setColor(b.dataset.id); update(true); } });
  document.addEventListener('click', e => { if (!cp.pop.hidden && !e.target.closest('#knCp')) cpShow(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !cp.pop.hidden) { cpShow(false); cp.btn.focus(); } });
  $('#knSw').addEventListener('click', e => { const s = e.target.closest('.sw'); if (s) { setColor(s.dataset.id); update(); } });
  $('#knWalls').insertAdjacentHTML('beforeend', WALLS.map(([id, n, hex]) => `<button type="button" class="kn-wc" role="radio" data-id="${id}" title="${n}" aria-label="Devor: ${n}" style="background:${hex}"></button>`).join(''));
  function setWall(id) {
    if (!WALLS.some(w => w[0] === id)) id = 'oq';
    wc = id; document.querySelectorAll('.kn-wc').forEach(b => { const on = b.dataset.id === id; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
  }
  $('#knWalls').addEventListener('click', e => { const b = e.target.closest('.kn-wc'); if (b && b.dataset.id !== wc) { setWall(b.dataset.id); update(true); } });
  function setRoom(id) {
    rt = 'mehmonxona';
    document.querySelectorAll('#knRt button').forEach(b => { const on = b.dataset.rt === rt; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
  }
  // xona turi o'zgarsa — 3D qayta quriladi va kamera xona tomoniga o'tadi (o'zgarish ko'rinsin)
  $('#knRt').addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.rt !== rt) { setRoom(b.dataset.rt); side = -1; update(true); } });
  function setOpt(name, v) {
    const g = document.querySelector(`.kn-opts[data-name="${name}"]`);
    if (![...g.children].some(b => b.dataset.v === v)) return;
    opt[name] = v; [...g.children].forEach(b => { const on = b.dataset.v === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  }
  document.querySelectorAll('.kn-opts').forEach(g => g.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { setOpt(g.dataset.name, b.dataset.v); update(); } }));

  // model tanlash (rang qoidasi app.js pickModel bilan bir xil)
  function pickModel(code, keepGlass) {
    const m = MODELS.find(x => x.code === code); if (!m) return false;
    const prev = model; model = m.code; form.col.value = m.col; fillFinish();
    // ikki tabaqali model — "2 tabaqali" va mos en (mijoz o'zgartirishi mumkin); bir tabaqaliga qaytsa — aksincha (app.js leavesFor bilan bir xil)
    if (isDouble(m.code)) { setOpt('leaves', '2'); if (+form.w.value < C.rules.minW2) form.w.value = 1400; }
    else if (isDouble(prev)) { setOpt('leaves', '1'); if (+form.w.value > C.rules.maxW) form.w.value = 800; }
    if (!keepGlass && window.MADEIRA_GLASS) form.glass.checked = MADEIRA_GLASS.has(m.code);
    if (m.col === 'H' && ['yongoq', 'qora-yongoq', 'olcha'].includes(color)) setColor('oq');
    if (m.col !== 'H' && ['oq', 'kulrang', 'antrasit', 'kok'].includes(color)) setColor('yongoq');
    { const sp = window.DoorSpec && DoorSpec.raw(m.code); if (sp && sp.c && C.colors.some(c => c.id === sp.c)) setColor(sp.c); }   // spec: katalogdagi asl rang
    return true;
  }
  form.col.addEventListener('change', () => { const f = MODELS.find(m => m.col === form.col.value); if (f) pickModel(f.code); update(); });

  // ---- model tanlash oynasi (index.html #mpDlg kabi) ----
  const mp = { dlg: $('#mpDlg'), grid: $('#mpGrid'), q: $('#mpSearch'), col: 'P' };
  const hasGlass = code => !!(window.MADEIRA_GLASS && MADEIRA_GLASS.has(code));
  $('#mpCols').innerHTML = colOrder.map(k => `<button type="button" class="chip" role="tab" data-k="${k}">${C.collections[k].name}</button>`).join('');
  function mpRender() {
    const q = mp.q.value.trim().toUpperCase().replace(/^№\s*/, '');
    document.querySelectorAll('#mpCols .chip').forEach(b => { const on = !q && b.dataset.k === mp.col; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    const l = MODELS.filter(m => q ? m.code.indexOf(q) >= 0 : m.col === mp.col);
    $('#mpTitle').textContent = q ? `Qidiruv: ${l.length} ta model` : `${C.collections[mp.col].name}: ${l.length} ta model`;
    mp.grid.innerHTML = l.map(m => `<button type="button" class="mp-it${m.code === model ? ' on' : ''}" role="option" aria-selected="${m.code === model}" data-code="${esc(m.code)}" style="--pl:${plc(m.code)}">
      <span class="mp-im"><img src="${img(m.code)}" alt="" loading="lazy" decoding="async"></span><b>${esc(m.code)}</b>${hasGlass(m.code) ? '<i>oynali</i>' : ''}</button>`).join('') ||
      '<p class="mp-none">Bunday kodli model topilmadi.</p>';
  }
  function mpOpen() {
    mp.col = form.col.value; mp.q.value = ''; mpRender(); mp.dlg.showModal();
    const on = mp.grid.querySelector('.mp-it.on'); mp.grid.scrollTop = 0;
    if (on) { on.focus({ preventScroll: true }); on.scrollIntoView({ block: 'center' }); }
  }
  $('#knPick').addEventListener('click', mpOpen);
  $('#knThumb').addEventListener('click', mpOpen);
  $('#mpClose').addEventListener('click', () => mp.dlg.close());
  mp.dlg.addEventListener('click', e => { if (e.target === mp.dlg) mp.dlg.close(); });
  $('#mpCols').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; mp.col = b.dataset.k; mp.q.value = ''; mpRender(); mp.grid.scrollTop = 0; });
  mp.q.addEventListener('input', () => { mpRender(); mp.grid.scrollTop = 0; });
  mp.q.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); const b = mp.grid.querySelector('.mp-it'); if (b) b.click(); } });
  mp.grid.addEventListener('click', e => { const b = e.target.closest('.mp-it'); if (!b) return; mp.dlg.close(); pickModel(b.dataset.code); update(); });

  // ---- parametrlar ----
  function params() {
    const f = form;
    return {
      col: f.col.value, model, color,
      glass: f.glass.checked, w: +f.w.value, h: +f.h.value, wall: +f.wall.value,
      leaves: +opt.leaves, hingeSide: opt.handle === 'chap' ? 'ong' : 'chap', swing: opt.swing, qty: 1,
      finish: f.finish.value, nal: +f.nal.value, nalType: f.nalType.value, dobor: f.dobor.checked,
      lock: f.lock.value, hinge: f.hinge.value, install: f.install.checked, discount: 0
    };
  }
  function query(p) {
    const q = new URLSearchParams({ m: p.model, col: p.col, color: p.color, finish: p.finish, glass: p.glass ? 1 : 0, w: p.w, h: p.h, wall: p.wall, leaves: p.leaves, hinge: p.hingeSide, swing: p.swing, wc, rt,
      nal: p.nal, nt: p.nalType, lk: p.lock, nv: p.hinge, db: p.dobor ? 1 : 0, ins: p.install ? 1 : 0 });
    return q.toString();
  }
  function sizeError() {
    const bad = ['h', 'w', 'wall'].map(n => form[n]).filter(i => { const v = +i.value; const b = !i.value || isNaN(v) || v < +i.min || v > +i.max; i.classList.toggle('bad', b); return b; });
    const names = { h: "Bo'yi", w: 'Eni', wall: 'Devor qalinligi' };
    $('#knErr').hidden = !bad.length;
    $('#knErr').textContent = bad.map(i => `${names[i.name]}: ${i.min}–${i.max} mm`).join(' · ');
    return bad.length > 0;
  }

  let last = null;
  function update(wallOnly) {
    const bad = sizeError();
    if (!bad || !last) {
      const p = params(), r = D.calc(p, S.prices());
      last = { p, r };
    }
    const { p, r } = last, m = MODELS.find(x => x.code === p.model);
    $('#knCode').textContent = '№' + p.model; $('#knH').textContent = '№' + p.model;
    $('#knCol').textContent = C.collections[p.col].name + ' kolleksiyasi';
    $('#knImg').src = img(p.model); $('#knImg').alt = 'Madeira ' + p.model;
    $('.kn-thumb').style.setProperty('--pl', plc(p.model));
    document.title = `№${p.model} — 3D konstruktor · MADEIRA`;
    const photoGlass = m && hasGlass(m.code);
    $('#knInfo').innerHTML = (m && isDouble(m.code) ? `<p>Ikki tabaqali model (katalog rasmida). Kerak bo'lsa, «Tabaqa»da 1 tabaqalini tanlang.</p>` : '') + (photoGlass && !p.glass ? `<p>Rasmda bu model oynali. Siz oynasiz (ДГ) variantni tanladingiz: oyna o'rniga yog'och panel qo'yiladi.</p>` : '') +
      (!photoGlass && p.glass ? `<p>Oyna o'rnatiladi (ДО): oyna shakli va turi zamerda tanlanadi.</p>` : '');
    $('#knWarn').innerHTML = r.warn.map(w => `<p>${esc(w)}</p>`).join('');
    $('#knSpec').innerHTML = [
      ['Polotno', `${r.leafW} × ${r.leafH} mm${p.leaves === 2 ? ' (×2 tabaqa)' : ''}`],
      ['Korobka (tashqi)', `${r.frameW} × ${r.frameH} mm`],
      ['Nalichnik (tashqi)', p.nal ? `${r.nalW} × ${r.nalH} mm, ${p.nal} tomon` : "yo'q"],
      ['Dobor', r.dobor > 0 ? (p.dobor ? `${r.dobor} mm` : `kerak (${r.dobor} mm), tanlanmagan`) : 'kerak emas']
    ].map(([a, b]) => `<tr><td>${a}</td><td>${esc(b)}</td></tr>`).join('');
    if (mode === '2d') $('#knDraw').innerHTML = D.svg(p, r);
    renderPrice();
    const q = query(p);
    history.replaceState(null, '', '?' + q);
    $('#knOrder').href = 'index.html?' + q + '#konfigurator';
    if (!bad) schedule3d(wallOnly);
  }
  function renderPrice() {
    if (!last) return;
    const r = last.r, gate = $('#knGate');
    gate.hidden = true;
    let sum;
    if (r.priceUsd === null) {
      $('#knPrice').innerHTML = `<div class="sum">Narxni menejer hisoblaydi</div><div class="usd">${esc(C.collections[last.p.col].name)}: ${esc(r.missing[0] || 'narx')} praysda yo'q. Telefon qoldiring — sizga qo'ng'iroq qilamiz.</div>`;
      gate.textContent = "Narxni so'rash"; gate.hidden = false; sum = '<span>Narx</span><b>so\'rov bo\'yicha</b>';
    } else if (C.priceGate && !S.me()) {
      $('#knPrice').innerHTML = `<div class="sum locked">●●● ●●● so'm</div><div class="usd">Narxni ko'rish uchun telefon raqamingizni qoldiring.</div>`;
      gate.textContent = "Narxni ko'rish"; gate.hidden = false;
      sum = `<span>Narx</span><button type="button" class="kn-sum-gate" data-gate>●●● so'm</button>`;
    } else {
      const som = Math.round(r.priceUsd * r.rate / 1000) * 1000;
      $('#knPrice').innerHTML = `<div class="sum">${S.fmt(som)} so'm</div>
        <div class="usd">${S.fmt(r.priceUsd, 0)} $ · prays kursi ${S.fmt(r.rate)} so'm</div>
        <details class="breakdown"><summary>Narx tarkibi</summary><table>${r.lines.map(([n, v]) => `<tr><td>${esc(n)}</td><td>${S.fmt(Math.round(v * r.rate / 1000) * 1000)}</td></tr>`).join('')}</table></details>
        ${r.missing.length ? `<div class="usd">Narxga kirmagan: ${esc(r.missing.join(', '))} — menejer qo'shadi.</div>` : ''}`;
      sum = `<span>Jami</span><b>${S.fmt(som)} so'm</b>`;
    }
    $('#knSum').innerHTML = sum;
  }
  form.addEventListener('input', e => { if (e.target.type !== 'number' || e.type === 'change') update(); else { clearTimeout(form._t); form._t = setTimeout(update, 200); } });
  form.addEventListener('change', e => { if (e.target.name !== 'col') update(); });
  form.addEventListener('submit', e => e.preventDefault());

  // ---- narx: telefon qoldirish (index.html dagi kabi) ----
  function openLead() {
    const u = S.me(), f = $('#leadForm');
    $('#leadTitle').textContent = "Narxni ko'rish — №" + model;
    if (u) { f.phone.value = u.phone; f.name.value = u.name || ''; }
    $('#leadDlg').showModal();
  }
  $('#knGate').addEventListener('click', openLead);
  $('#knSum').addEventListener('click', e => { if (e.target.closest('[data-gate]')) openLead(); });
  $('#leadForm').addEventListener('submit', e => {
    if (e.submitter && e.submitter.value === 'cancel') return;
    const f = e.target, phone = f.phone.value.replace(/[^\d+]/g, '');
    if (phone.replace(/\D/g, '').length < 9) { e.preventDefault(); alert("Telefon raqamini to'liq kiriting."); return; }
    S.submitLead({ name: f.name.value.trim(), phone, model, source: 'konstruktor', website: f.website ? f.website.value : '' });
    renderPrice();
    if (last && last.r.priceUsd === null) alert("Rahmat! Menejerimiz tez orada qo'ng'iroq qiladi.");
  });

  // ---- 3D (three.js) ----
  const view = $('#knView');
  let mod = null, viewer = null, seq = 0, t3 = 0, side = 1, isOpen = false, dirty = true, mode = '3d';
  function schedule3d(now) { dirty = true; if (mode !== '3d') return; clearTimeout(t3); t3 = setTimeout(build3d, now === true ? 0 : 250); }
  async function build3d() {
    if (!last || mode !== '3d') return;
    const my = ++seq; dirty = false;
    const { p, r } = last;
    let host = null;
    try {
      if (!mod) mod = await import(new URL(D3, document.baseURI).href);
      if (my !== seq) return;
      host = document.createElement('div'); host.className = 'kn-host'; view.append(host);
      const v = await mod.show(host, Object.assign({}, p, { wallColor: (WALLS.find(w => w[0] === wc) || WALLS[0])[2], roomType: rt }), r);
      if (my !== seq) { v.dispose(); host.remove(); return; }
      const old = viewer; viewer = v; viewer.host = host;
      if (old) { old.dispose(); old.host.remove(); }
      const ld = view.querySelector('.kn-load'); if (ld) ld.remove();
      if (side < 0) v.back();
      v.onToggle = o => { isOpen = o; $('#knOpen').textContent = o ? 'Eshikni yopish' : 'Eshikni ochish'; };
      if (isOpen) v.toggle();
    } catch (e) {
      console.warn(e);
      if (host) host.remove();
      if (my === seq && !viewer) view.innerHTML = "<p class='kn-load'>3D ko'rinishni ochib bo'lmadi: brauzeringiz WebGL'ni qo'llamasligi mumkin. «Rasm» bo'limida chizmani ko'ring.</p>";
    }
  }
  $('#knOpen').addEventListener('click', () => { if (viewer) viewer.toggle(); });
  $('#knFront').addEventListener('click', () => { side = 1; if (viewer) viewer.front(); });
  $('#knBack').addEventListener('click', () => { side = -1; if (viewer) viewer.back(); });
  function setMode(m) {
    mode = m;
    document.querySelectorAll('.kn-seg button').forEach(b => { const on = b.dataset.mode === m; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    view.hidden = m !== '3d'; $('#knDraw').hidden = m !== '2d'; $('#knCtl').classList.toggle('off', m !== '3d');
    $('#knWalls').classList.toggle('off', m !== '3d');
    if (m === '2d' && last) $('#knDraw').innerHTML = D.svg(last.p, last.r);
    if (m === '3d' && dirty) schedule3d(true);
  }
  document.querySelector('.kn-seg').addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.mode !== mode) setMode(b.dataset.mode); });
  $('#knFull').addEventListener('click', () => {
    const st = $('#knStage');
    if (document.fullscreenElement) document.exitFullscreen();
    else if (st.requestFullscreen) st.requestFullscreen().catch(() => { });
    else if (st.webkitRequestFullscreen) st.webkitRequestFullscreen();
  });
  document.addEventListener('fullscreenchange', () => $('#knStage').classList.toggle('fs', !!document.fullscreenElement));

  // ---- ulashish va buyurtma ----
  let toastT = 0;
  function toast(t) { const el = $('#knToast'); el.textContent = t; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, 2600); }
  $('#knShare').addEventListener('click', async () => {
    const url = location.href.split('#')[0];
    const title = `MADEIRA №${model} — 3D konstruktor`;
    if (navigator.share) { try { await navigator.share({ title, url }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(url); toast('Havola nusxalandi'); }
    catch (e) { prompt('Havolani nusxalang:', url); }
  });

  // ---- boshlang'ich holat: URL parametrlari ----
  fillPriceOpts();
  const Q = new URLSearchParams(location.search), g = k => Q.get(k);
  setColor(g('color') || 'yongoq');
  const startCode = (g('m') || '').trim().toUpperCase().replace(/^№\s*/, '');
  if (!pickModel(MODELS.some(m => m.code === startCode) ? startCode : 'P045')) pickModel(MODELS[0].code);
  if (g('color')) setColor(g('color'));   // pickModel kolleksiyaga mos rang qo'ygan bo'lishi mumkin — URL dagi rang ustun
  if (g('finish')) setSel(form.finish, g('finish'), form.finish.value);
  if (g('glass') !== null) form.glass.checked = g('glass') === '1';
  ['w', 'h', 'wall'].forEach(k => { if (g(k) && !isNaN(+g(k))) form[k].value = Math.round(+g(k)); });
  setOpt('leaves', g('leaves') === null ? opt.leaves : g('leaves') === '2' ? '2' : '1');   // URL da bo'lmasa — pickModel qo'ygani (ikki tabaqali model → 2)
  setOpt('handle', g('hinge') === 'ong' ? 'chap' : 'ong');      // URL: hinge = naveslar tomoni (app.js hingeSide)
  setOpt('swing', g('swing') === 'ichkari' ? 'ichkari' : 'tashqari');
  if (['0', '1', '2'].includes(g('nal'))) form.nal.value = g('nal');
  if (g('nt')) setSel(form.nalType, g('nt'), form.nalType.value);
  if (g('lk') !== null) setSel(form.lock, g('lk'), form.lock.value);
  if (g('nv') !== null) setSel(form.hinge, g('nv'), form.hinge.value);
  if (g('db') !== null) form.dobor.checked = g('db') === '1';
  if (g('ins') !== null) form.install.checked = g('ins') === '1';
  setWall(g('wc') || 'oq');
  setRoom(g('rt'));
  update();
  S.loadPrices().then(changed => { if (changed) { PR = S.prices(); fillPriceOpts(); fillFinish(); update(); } }).catch(() => { });
})();
