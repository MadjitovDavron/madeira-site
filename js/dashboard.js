// Xodimlar panelidagi Dashboard: sotuv, tushum, qarzdorlik, bosqichlar, kolleksiyalar.
// Ma'lumot serverdan (/api/admin/dashboard) keladi — faqat dashboard huquqi bor lavozimlarga.
(function () {
  const S = window.MadeiraStore, esc = S.esc, fmt = S.fmt;
  const SERIES = ['#257de0', '#f47230'];   // 1: sotuv, 2: tushum (tekshirilgan juftlik)
  const MONTHS = ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyn', 'Iyl', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek'];
  const PERIODS = [['month', 'Bu oy'], ['30', '30 kun'], ['year', 'Bu yil'], ['all', 'Hammasi']];
  let period = 'month';

  const usd = o => +o.priceUsd || 0;
  const paymentsOf = o => (o.payments && o.payments.length) ? o.payments : (o.paid ? [{ at: o.created, amount: +o.paid }] : []);
  const short = n => Math.abs(n) >= 1e6 ? fmt(n / 1e6, 1) + 'M' : Math.abs(n) >= 1e3 ? fmt(n / 1e3, n >= 1e4 ? 0 : 1) + 'k' : fmt(n);
  const som = (x, rate) => fmt(Math.round(x * rate / 1000) * 1000) + " so'm";

  function startOf(p) {
    const d = new Date();
    if (p === 'month') return new Date(d.getFullYear(), d.getMonth(), 1);
    if (p === '30') return new Date(Date.now() - 30 * 864e5);
    if (p === 'year') return new Date(d.getFullYear(), 0, 1);
    return new Date(0);
  }

  function render(el, d, C) {
    const rate = (C.prices && C.prices.rate) || 13000;
    const from = startOf(period), inP = iso => new Date(iso) >= from;
    const orders = d.orders || [], leads = d.leads || [];
    const po = orders.filter(o => inP(o.created));
    const sales = po.reduce((s, o) => s + usd(o), 0);
    const doors = po.reduce((s, o) => s + (+o.items[0].qty || 1), 0);
    const pays = orders.flatMap(paymentsOf).filter(x => inP(x.at));
    const cash = pays.reduce((s, x) => s + x.amount, 0);
    const debtors = orders.map(o => ({ o, debt: usd(o) - (+o.paid || 0) })).filter(x => x.debt > 0.5).sort((a, b) => b.debt - a.debt);
    const debt = debtors.reduce((s, x) => s + x.debt, 0);
    const pl = leads.filter(l => inP(l.created)), conv = pl.filter(l => l.converted).length;
    const noPrice = po.filter(o => o.priceUsd == null).length;

    const tile = (label, big, sub, note) => `<div class="dtile"><span>${label}</span><b>${big}</b><small>${sub}</small>${note ? `<em>${note}</em>` : ''}</div>`;
    let h = `<div class="dash-top"><h2>Dashboard</h2><div class="chips" role="group" aria-label="Davr">${PERIODS.map(([k, n]) => `<button type="button" class="chip${k === period ? ' on' : ''}" data-p="${k}">${n}</button>`).join('')}</div></div>`;
    h += '<div class="dtiles">' +
      tile('Buyurtmalar', fmt(po.length), `${fmt(doors)} ta eshik`) +
      tile('Sotuv', fmt(sales) + ' $', som(sales, rate), noPrice ? `${noPrice} ta buyurtma narxsiz` : '') +
      tile('Tushum (to\'lovlar)', fmt(cash) + ' $', som(cash, rate)) +
      tile('Debitor qarz (hozir)', fmt(debt) + ' $', `${debtors.length} ta buyurtma bo'yicha`) +
      tile("O'rtacha buyurtma", po.length ? fmt(sales / po.length) + ' $' : '—', po.length ? som(sales / po.length, rate) : '') +
      tile('Murojaatlar', fmt(pl.length), pl.length ? `${Math.round(conv / pl.length * 100)}% buyurtmaga aylandi` : 'davrda murojaat yo\'q') +
      '</div>';

    // ---- oylik sotuv va tushum (oxirgi 12 oy, davr tanlovidan qat'i nazar) ----
    const now = new Date(), months = [];
    for (let i = 11; i >= 0; i--) { const m = new Date(now.getFullYear(), now.getMonth() - i, 1); months.push({ y: m.getFullYear(), m: m.getMonth(), s: 0, c: 0 }); }
    const idx = iso => { const t = new Date(iso); return months.findIndex(x => x.y === t.getFullYear() && x.m === t.getMonth()); };
    orders.forEach(o => { const i = idx(o.created); if (i >= 0) months[i].s += usd(o); });
    orders.flatMap(paymentsOf).forEach(x => { const i = idx(x.at); if (i >= 0) months[i].c += x.amount; });
    h += `<div class="dcard"><div class="dcard-h"><h3>Oylik sotuv va tushum, $</h3><div class="legend"><span><i style="background:${SERIES[0]}"></i>Sotuv</span><span><i style="background:${SERIES[1]}"></i>Tushum</span></div></div>
      <div class="dchart" id="dMonthly">${monthlySvg(months)}</div>
      <details><summary>Jadval ko'rinishi</summary><table class="tbl dtbl"><thead><tr><th>Oy</th><th>Sotuv, $</th><th>Tushum, $</th></tr></thead><tbody>${months.map(x => `<tr><td>${MONTHS[x.m]} ${x.y}</td><td>${fmt(x.s)}</td><td>${fmt(x.c)}</td></tr>`).join('')}</tbody></table></details></div>`;

    // ---- bosqichlar va kolleksiyalar ----
    const stages = d.stages || C.stages;
    const active = orders.filter(o => o.stage < stages.length - 1);
    const byStage = stages.slice(0, -1).map((st, i) => { const os = active.filter(o => o.stage === i); return { name: st, n: os.length, v: os.reduce((s, o) => s + usd(o), 0) }; });
    const cols = Object.keys(C.collections).map(k => { const os = po.filter(o => o.items[0].col === k); return { name: C.collections[k].name, n: os.length, v: os.reduce((s, o) => s + usd(o), 0) }; });
    const late = active.filter(o => o.stage < 6 && (Date.now() - new Date(o.created)) / 864e5 > 21).length;
    h += `<div class="dgrid">
      <div class="dcard"><h3>Ishlab chiqarishda (bosqichlar bo'yicha)</h3>${hbars(byStage, x => x.n, x => `${x.n} ta · ${fmt(x.v)} $`)}
        <p class="small">${late ? `⚠ ${late} ta buyurtma 21 kundan ko'p vaqtdan beri tayyor emas.` : 'Kechikayotgan buyurtma yo\'q.'}</p></div>
      <div class="dcard"><h3>Kolleksiyalar bo'yicha sotuv (tanlangan davr)</h3>${hbars(cols, x => x.v, x => `${fmt(x.v)} $ · ${x.n} ta`)}</div>
    </div>`;

    // ---- qarzdorlar ----
    h += `<div class="dcard"><h3>Qarzdorlar</h3>` + (debtors.length
      ? `<table class="tbl dtbl"><thead><tr><th>Buyurtma</th><th>Mijoz</th><th>Sana</th><th>Bosqich</th><th>Summa, $</th><th>To'langan, $</th><th>Qoldiq, $</th></tr></thead><tbody>` +
        debtors.slice(0, 15).map(({ o, debt: q }) => `<tr data-no="${esc(o.no)}"><td>${esc(o.no)}</td><td>${esc(o.customer.name)}<br><span class="small">${esc(o.customer.phone || '')}</span></td><td>${new Date(o.created).toLocaleDateString('ru-RU')}</td><td>${esc(stages[o.stage])}</td><td>${fmt(usd(o))}</td><td>${fmt(+o.paid || 0)}</td><td><b>${fmt(q)}</b></td></tr>`).join('') +
        `</tbody></table>${debtors.length > 15 ? `<p class="small">Yana ${debtors.length - 15} ta — "Buyurtmalar" bo'limida.</p>` : ''}`
      : '<p class="small">Qarzdor yo\'q.</p>') + '</div>';
    h += `<p class="small dnote">Sotuv buyurtma sanasi bo'yicha, tushum to'lov kiritilgan sana bo'yicha hisoblanadi. So'mdagi qiymatlar prays kursi (${fmt(rate)}) bo'yicha.</p>`;
    h += '<div class="dtip" id="dTip" hidden></div>';
    el.innerHTML = h;

    el.querySelectorAll('[data-p]').forEach(b => b.addEventListener('click', () => { period = b.dataset.p; render(el, d, C); }));
    // tooltip
    const tip = el.querySelector('#dTip');
    el.querySelectorAll('[data-tip]').forEach(t => {
      t.addEventListener('pointerenter', () => { tip.innerHTML = t.dataset.tip; tip.hidden = false; t.classList.add('hov'); });
      t.addEventListener('pointermove', e => { const b = el.getBoundingClientRect(); tip.style.left = Math.min(e.clientX - b.left + 14, b.width - tip.offsetWidth - 4) + 'px'; tip.style.top = (e.clientY - b.top + 14) + 'px'; });
      t.addEventListener('pointerleave', () => { tip.hidden = true; t.classList.remove('hov'); });
    });
  }

  // Guruhlangan ustunlar: bitta o'q, 2 px oraliq, yuqori uchlari 4 px yumaloq
  function monthlySvg(months) {
    const W = 720, H = 240, L = 44, B = 26, T = 10, max = Math.max(1, ...months.flatMap(x => [x.s, x.c]));
    const step = niceStep(max / 4), top = Math.ceil(max / step) * step;
    const y = v => T + (H - T - B) * (1 - v / top), gw = (W - L - 8) / months.length, bw = Math.min(18, (gw - 10) / 2);
    const bar = (x, v, c) => { if (v <= 0) return ''; const yy = y(v), hh = H - B - yy, r = Math.min(4, hh, bw / 2); return `<path d="M${x} ${H - B}V${yy + r}Q${x} ${yy} ${x + r} ${yy}H${x + bw - r}Q${x + bw} ${yy} ${x + bw} ${yy + r}V${H - B}Z" fill="${c}"/>`; };
    let s = '';
    for (let v = 0; v <= top + 1e-9; v += step) s += `<line x1="${L}" x2="${W - 4}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${short(v)}</text>`;
    months.forEach((m, i) => {
      const gx = L + i * gw + (gw - 2 * bw - 2) / 2;
      s += bar(gx, m.s, SERIES[0]) + bar(gx + bw + 2, m.c, SERIES[1]);
      s += `<text x="${L + i * gw + gw / 2}" y="${H - 8}" text-anchor="middle">${MONTHS[m.m]}</text>`;
      s += `<rect class="hit" x="${L + i * gw}" y="${T}" width="${gw}" height="${H - T - B}" data-tip="<b>${MONTHS[m.m]} ${m.y}</b><br><i style='background:${SERIES[0]}'></i>Sotuv: ${fmt(m.s)} $<br><i style='background:${SERIES[1]}'></i>Tushum: ${fmt(m.c)} $"/>`;
    });
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Oylik sotuv va tushum, oxirgi 12 oy">${s}<line x1="${L}" x2="${W - 4}" y1="${H - B}" y2="${H - B}" class="axis"/></svg>`;
  }
  function niceStep(x) { const p = Math.pow(10, Math.floor(Math.log10(x || 1))), n = x / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p; }

  // Gorizontal ustunlar (bitta seriya): yorliq chapda, qiymat o'ngda
  function hbars(rows, val, label) {
    const max = Math.max(1, ...rows.map(val));
    return `<div class="hbars">${rows.map(x => `<div class="hb" data-tip="<b>${esc(x.name)}</b><br>${esc(label(x))}"><span class="hb-n">${esc(x.name)}</span><span class="hb-t"><i style="width:${val(x) > 0 ? Math.max(1.5, val(x) / max * 100) : 0}%"></i></span><span class="hb-v">${esc(label(x))}</span></div>`).join('')}</div>`;
  }

  window.MadeiraDash = { render };
})();
