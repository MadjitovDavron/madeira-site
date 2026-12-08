// Mijoz kabineti: telefon raqami Telegram orqali tasdiqlanadi, keyin buyurtmalar holati ko'rinadi.
(function () {
  const C = window.MADEIRA_CONFIG, S = window.MadeiraStore, esc = S.esc;
  const $ = s => document.querySelector(s);
  const KEY = 'madeira.session';
  const img = code => `assets/doors/${encodeURIComponent(code)}.jpg`;

  $('#topCall').href = C.phoneLink; $('#topCall').textContent = C.phone;
  $('#year').textContent = new Date().getFullYear();
  if (!S.remote) { $('#noApi').hidden = false; $('#noApiPhone').href = C.phoneLink; $('#noApiPhone').textContent = C.phone; return; }

  const base = C.apiUrl.replace(/\/$/, '') + '/api/';
  const call = (path, opt = {}) => fetch(base + path, {
    method: opt.method || 'GET',
    headers: Object.assign({ 'Content-Type': 'application/json' }, localStorage.getItem(KEY) ? { 'X-Session': localStorage.getItem(KEY) } : {})
  }).then(async r => { const j = await r.json().catch(() => ({})); if (!r.ok) { const e = new Error(j.error || r.status); e.status = r.status; throw e; } return j; });

  // ---- kirish ----
  let poll = null;
  $('#tgLogin').addEventListener('click', async () => {
    // Telegram oynasini darhol ochamiz (brauzer bloklamasligi uchun), havolani keyin beramiz
    const w = window.open('', '_blank');
    try {
      const j = await call('login/start', { method: 'POST' });
      if (w) w.location = j.url; else location.href = j.url;
      $('#loginState').textContent = 'Telegram\'da "📱 Raqamni yuborish" tugmasini bosing. Kutilmoqda…';
      clearInterval(poll);
      const until = Date.now() + 14 * 60e3;
      poll = setInterval(async () => {
        if (Date.now() > until) { clearInterval(poll); $('#loginState').textContent = "Vaqt tugadi. Qaytadan urinib ko'ring."; return; }
        try {
          const c = await call('login/check?nonce=' + encodeURIComponent(j.nonce));
          if (c.token) { clearInterval(poll); localStorage.setItem(KEY, c.token); load(); }
        } catch (e) { if (e.status === 410) { clearInterval(poll); $('#loginState').textContent = "Havola eskirdi. Qaytadan bosing."; } }
      }, 2500);
    } catch (e) {
      if (w) w.close();
      $('#loginState').textContent = 'Xatolik: ' + e.message;
    }
  });

  $('#logout').addEventListener('click', async () => { try { await call('logout', { method: 'POST' }); } catch (e) { } localStorage.removeItem(KEY); show(false); });
  $('#refresh').addEventListener('click', load);

  function show(inside) { $('#loginBox').hidden = inside; $('#meBox').hidden = !inside; }

  async function load() {
    if (!localStorage.getItem(KEY)) { show(false); return; }
    try {
      const me = await call('me');
      $('#mePhone').textContent = me.phone;
      render(me);
      show(true);
    } catch (e) {
      if (e.status === 401) { localStorage.removeItem(KEY); show(false); }
      else { show(false); $('#loginState').textContent = 'Server bilan aloqa yo\'q: ' + e.message; }
    }
  }

  function render(me) {
    const st = me.stages;
    if (!me.orders.length) {
      $('#orders').innerHTML = `<div class="kab-card"><p>Bu raqam bilan buyurtma topilmadi.</p>
        <p class="small">Buyurtmani boshqa raqam bilan bergan bo'lsangiz yoki menejer orqali rasmiylashtirgan bo'lsangiz, qo'ng'iroq qiling: <a href="${C.phoneLink}">${esc(C.phone)}</a></p>
        <a class="btn btn-gold" href="index.html#konfigurator">Yangi buyurtma berish</a></div>`;
      return;
    }
    $('#orders').innerHTML = me.orders.map(o => {
      const it = o.item, col = (C.collections[it.col] || {}).name || '';
      const rate = o.rate || (C.prices && C.prices.rate) || 13000;
      const total = o.priceUsd != null ? Math.round(o.priceUsd * rate / 1000) * 1000 : null;
      const paidSom = Math.round((o.paid || 0) * rate / 1000) * 1000;
      const pct = Math.round(o.stage / (st.length - 1) * 100);
      const color = (C.colors.find(c => c.id === it.color) || {}).name || '';
      return `<article class="kab-card kab-order">
        <img src="${img(it.model)}" alt="">
        <div class="ko-main">
          <div class="ko-top"><h2>${esc(o.no)}</h2><span class="ko-stage">${esc(st[o.stage])}</span></div>
          <p>${esc(col)} №${esc(it.model)}${it.glass ? ', oynali' : ''} · ${it.qty} dona · ${it.w}×${it.h} mm${color ? ' · ' + esc(color) : ''}</p>
          <div class="ko-bar"><i style="width:${pct}%"></i></div>
          <ol class="ko-steps">${st.map((s, i) => {
            const h = (o.history || []).filter(x => x.stage === i).pop();
            return `<li class="${i < o.stage ? 'done' : ''}${i === o.stage ? ' cur' : ''}"><span>${esc(s)}</span>${h ? `<small>${new Date(h.at).toLocaleDateString('ru-RU')}</small>` : ''}</li>`;
          }).join('')}</ol>
          <div class="ko-money">
            <div><small>Buyurtma sanasi</small><b>${new Date(o.created).toLocaleDateString('ru-RU')}</b></div>
            <div><small>Summa</small><b>${total != null ? S.fmt(total) + " so'm" : 'menejer hisoblaydi'}</b></div>
            <div><small>To'langan</small><b>${S.fmt(paidSom)} so'm</b></div>
            ${total != null ? `<div><small>Qoldiq</small><b>${S.fmt(Math.max(0, total - paidSom))} so'm</b></div>` : ''}
          </div>
        </div>
      </article>`;
    }).join('') + `<p class="small">Savollar bo'lsa: <a href="${C.phoneLink}">${esc(C.phone)}</a>. Buyurtma holati o'zgarganda Telegram botimiz sizga xabar beradi.</p>`;
  }

  load();
})();
