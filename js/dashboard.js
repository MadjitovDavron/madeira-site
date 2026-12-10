// Xodimlar panelidagi Dashboard: sotuv, tushum, qarzdorlik, ishlab chiqarish oqimi, modellar, murojaatlar.
// Ma'lumot serverdan (/api/admin/dashboard) keladi — faqat dashboard huquqi bor lavozimlarga.
// Grafik ranglari tekshirilgan juftlik (rang ko'rlikda ham ajraladi): sotuv — bordo, tushum — oltin.
(function () {
  const S = window.MadeiraStore, esc = S.esc, fmt = S.fmt;
  // ranglar CSS'dan (--sales, --cash): kunduzgi va tungi rejimda alohida tekshirilgan juftliklar
  const SALES = 'var(--sales)', CASH = 'var(--cash)';
  const MONTHS = ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyn', 'Iyl', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek'];
  const MONTHS_FULL = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
  const PERIODS = [['month', 'Bu oy'], ['30', '30 kun'], ['year', 'Bu yil'], ['all', 'Hammasi']];
  const PREV = { month: "o'tgan oyga nisbatan", '30': 'oldingi 30 kunga nisbatan', year: "o'tgan yilning shu davriga nisbatan" };
  const ICONS = {
    orders: '<path d="M6 3h9l5 5v13H6z"/><path d="M14 3v6h6M9 13h8M9 17h6"/>',
    sales: '<path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/>',
    cash: '<rect x="2" y="6" width="20" height="13" rx="2"/><circle cx="12" cy="12.5" r="2.6"/><path d="M6 10v5M18 10v5"/>',
    avg: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    debt: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',
    leads: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>'
  };
  let period = 'month';

  const usd = o => +o.priceUsd || 0;
  const qtyOf = o => +((o.items && o.items[0] && o.items[0].qty) || 1);
  const paymentsOf = o => (o.payments && o.payments.length) ? o.payments : (o.paid ? [{ at: o.created, amount: +o.paid }] : []);
  const short = n => Math.abs(n) >= 1e6 ? fmt(n / 1e6, 1) + 'M' : Math.abs(n) >= 1e3 ? fmt(n / 1e3, n >= 1e4 ? 0 : 1) + 'k' : fmt(n);
  const somShort = (x, rate) => { const v = x * rate; return v >= 1e9 ? fmt(v / 1e9, 2) + ' mlrd so\'m' : v >= 1e6 ? fmt(v / 1e6, 1) + ' mln so\'m' : fmt(Math.round(v / 1000) * 1000) + " so'm"; };
  const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg>`;

  // tanlangan davr va undan oldingi teng davr: [from, to) va [pFrom, pTo)
  function range(p) {
    const d = new Date(), now = Date.now();
    if (p === 'month') { const f = new Date(d.getFullYear(), d.getMonth(), 1), pf = new Date(d.getFullYear(), d.getMonth() - 1, 1); return { from: f, to: new Date(now), pFrom: pf, pTo: new Date(pf.getTime() + (now - f.getTime())) }; }
    if (p === '30') return { from: new Date(now - 30 * 864e5), to: new Date(now), pFrom: new Date(now - 60 * 864e5), pTo: new Date(now - 30 * 864e5) };
    if (p === 'year') { const f = new Date(d.getFullYear(), 0, 1), pf = new Date(d.getFullYear() - 1, 0, 1); return { from: f, to: new Date(now), pFrom: pf, pTo: new Date(pf.getTime() + (now - f.getTime())) }; }
    return { from: new Date(0), to: new Date(now), pFrom: null, pTo: null };
  }

  function stats(orders, leads, from, to) {
    const inR = iso => { const t = new Date(iso); return t >= from && t < to; };
    const po = orders.filter(o => inR(o.created)), pl = leads.filter(l => inR(l.created));
    const sales = po.reduce((s, o) => s + usd(o), 0), cash = orders.flatMap(paymentsOf).filter(x => inR(x.at)).reduce((s, x) => s + (+x.amount || 0), 0);
    const priced = po.filter(o => o.priceUsd != null);
    return { po, pl, n: po.length, doors: po.reduce((s, o) => s + qtyOf(o), 0), sales, cash, avg: priced.length ? sales / priced.length : 0, leads: pl.length, conv: pl.filter(l => l.converted).length };
  }

  function render(el, d, C) {
    const rate = (S.prices && S.prices().rate) || (C.prices && C.prices.rate) || 13000;
    const IMG = location.hostname.indexOf('admin.') === 0 ? (C.siteUrl || 'https://madeira.uz') + '/' : '';
    const orders = d.orders || [], leads = d.leads || [], stages = d.stages || C.stages;
    const R = range(period), cur = stats(orders, leads, R.from, R.to), prev = R.pFrom ? stats(orders, leads, R.pFrom, R.pTo) : null;
    const debtors = orders.map(o => ({ o, debt: usd(o) - (+o.paid || 0) })).filter(x => x.debt > 0.5).sort((a, b) => b.debt - a.debt);
    const debt = debtors.reduce((s, x) => s + x.debt, 0);
    const noPrice = cur.po.filter(o => o.priceUsd == null).length;

    // oxirgi 12 oy (sparkline va asosiy grafik uchun)
    const now = new Date(), months = [];
    for (let i = 11; i >= 0; i--) { const m = new Date(now.getFullYear(), now.getMonth() - i, 1); months.push({ y: m.getFullYear(), m: m.getMonth(), s: 0, c: 0, n: 0 }); }
    const mi = iso => { const t = new Date(iso); return months.findIndex(x => x.y === t.getFullYear() && x.m === t.getMonth()); };
    orders.forEach(o => { const i = mi(o.created); if (i >= 0) { months[i].s += usd(o); months[i].n++; } });
    orders.flatMap(paymentsOf).forEach(x => { const i = mi(x.at); if (i >= 0) months[i].c += +x.amount || 0; });

    const delta = (a, b, invert) => {
      if (!prev) return '';
      if (!b) return a ? `<span class="dd up" title="${PREV[period]}">yangi</span>` : '';
      const p = (a - b) / b * 100, good = invert ? p < 0 : p > 0, r = Math.round(p);
      if (!r) return `<span class="dd flat" title="${PREV[period]}">● 0%</span>`;
      return `<span class="dd ${good ? 'up' : 'down'}" title="${PREV[period]}">${p > 0 ? '▲' : '▼'} ${Math.abs(r)}%</span>`;
    };
    const tile = (k, label, big, sub, dlt, spark, note) => `<div class="dtile t-${k}"><div class="dt-h"><span class="dt-i">${icon(k)}</span><span class="dt-l">${label}</span></div>
      <div class="dt-v"><b>${big}</b>${dlt || ''}</div><small>${sub}</small>${note ? `<em>${note}</em>` : ''}${spark ? `<div class="spark">${spark}</div>` : ''}</div>`;

    const today = `${now.getDate()} ${MONTHS_FULL[now.getMonth()]} ${now.getFullYear()}`;
    let h = `<div class="dhero"><div><p class="dh-eyebrow">MADEIRA · boshqaruv paneli</p><h2>Dashboard</h2><p class="dh-sub">${today} · prays kursi ${fmt(rate)} so'm / $</p></div>
      <div class="seg" role="group" aria-label="Davr">${PERIODS.map(([k, n]) => `<button type="button" class="${k === period ? 'on' : ''}" data-p="${k}" aria-pressed="${k === period}">${n}</button>`).join('')}</div></div>`;

    h += '<div class="dtiles">' +
      tile('orders', 'Buyurtmalar', fmt(cur.n), `${fmt(cur.doors)} ta eshik`, delta(cur.n, prev && prev.n), spark(months.map(x => x.n), SALES)) +
      tile('sales', 'Sotuv', fmt(cur.sales) + ' $', somShort(cur.sales, rate), delta(cur.sales, prev && prev.sales), spark(months.map(x => x.s), SALES), noPrice ? `${noPrice} ta buyurtma narxsiz` : '') +
      tile('cash', 'Tushum', fmt(cur.cash) + ' $', somShort(cur.cash, rate), delta(cur.cash, prev && prev.cash), spark(months.map(x => x.c), CASH)) +
      tile('avg', "O'rtacha chek", cur.avg ? fmt(cur.avg) + ' $' : '—', cur.avg ? somShort(cur.avg, rate) : 'davrda buyurtma yo\'q', delta(cur.avg, prev && prev.avg)) +
      tile('debt', 'Debitor qarz', fmt(debt) + ' $', `${debtors.length} ta buyurtma · hozirgi holat`, '') +
      tile('leads', 'Murojaatlar', fmt(cur.leads), cur.leads ? `${Math.round(cur.conv / cur.leads * 100)}% buyurtmaga aylandi` : "davrda murojaat yo'q", delta(cur.leads, prev && prev.leads)) +
      '</div>';

    // ---- asosiy grafik + to'lov holati ----
    const totalSales = orders.reduce((s, o) => s + usd(o), 0), totalPaid = Math.min(totalSales, orders.reduce((s, o) => s + Math.min(usd(o) || Infinity, +o.paid || 0), 0));
    const pct = totalSales ? totalPaid / totalSales : 0;
    h += `<div class="drow r21">
      <div class="dcard"><div class="dcard-h"><div><h3>Sotuv va tushum</h3><p class="small">Oxirgi 12 oy, $</p></div><div class="legend"><span><i style="background:${SALES}"></i>Sotuv</span><span><i style="background:${CASH}"></i>Tushum</span></div></div>
        <div class="dchart">${monthlySvg(months)}</div>
        <details><summary>Jadval ko'rinishi</summary><table class="tbl dtbl"><thead><tr><th>Oy</th><th>Buyurtma</th><th>Sotuv, $</th><th>Tushum, $</th></tr></thead><tbody>${months.map(x => `<tr><td>${MONTHS[x.m]} ${x.y}</td><td>${x.n}</td><td>${fmt(x.s)}</td><td>${fmt(x.c)}</td></tr>`).join('')}</tbody></table></details></div>
      <div class="dcard dring"><h3>To'lov holati</h3><p class="small">Barcha buyurtmalar bo'yicha</p>
        ${ring(pct)}
        <ul class="dkv"><li><span><i style="background:${CASH}"></i>To'langan</span><b>${fmt(totalPaid)} $</b></li><li><span><i class="hatch"></i>Qoldiq qarz</span><b>${fmt(debt)} $</b></li><li><span>Jami sotuv</span><b>${fmt(totalSales)} $</b></li></ul></div>
    </div>`;

    // ---- ishlab chiqarish oqimi ----
    const active = orders.filter(o => o.stage < stages.length - 1);
    const isLate = o => o.stage < 6 && (Date.now() - new Date(o.created)) / 864e5 > 21;
    const flow = stages.slice(0, -1).map((st, i) => { const os = active.filter(o => o.stage === i); return { name: st, n: os.length, q: os.reduce((s, o) => s + qtyOf(o), 0), late: os.filter(isLate).length }; });
    const fmax = Math.max(1, ...flow.map(x => x.n)), late = active.filter(isLate).length;
    h += `<div class="dcard"><div class="dcard-h"><div><h3>Ishlab chiqarish oqimi</h3><p class="small">Hozir jarayondagi ${active.length} ta buyurtma, ${fmt(active.reduce((s, o) => s + qtyOf(o), 0))} ta eshik</p></div>
        ${late ? `<span class="dbadge bad">⚠ ${late} ta buyurtma 21 kundan ko'p kechikmoqda</span>` : '<span class="dbadge ok">✓ Kechikish yo\'q</span>'}</div>
      <div class="flow">${flow.map((x, i) => `<div class="fl${x.n ? '' : ' zero'}" data-tip="<b>${esc(x.name)}</b><br>${x.n} ta buyurtma · ${x.q} ta eshik${x.late ? `<br>⚠ ${x.late} tasi kechikmoqda` : ''}">
        <div class="fl-bar"><i style="height:${x.n ? Math.max(8, x.n / fmax * 100) : 0}%"></i></div><b>${x.n}</b><span class="fl-late${x.late ? '' : ' none'}">${x.late ? x.late + ' kech' : '&nbsp;'}</span><span class="fl-n"><em>${i + 1}</em>${esc(x.name)}</span></div>`).join('')}</div></div>`;

    // ---- modellar va kolleksiyalar ----
    const byModel = {};
    cur.po.forEach(o => { const it = o.items[0]; const m = byModel[it.model] || (byModel[it.model] = { code: it.model, col: it.col, n: 0, q: 0, v: 0 }); m.n++; m.q += qtyOf(o); m.v += usd(o); });
    const top = Object.values(byModel).sort((a, b) => b.q - a.q || b.v - a.v).slice(0, 5);
    const cols = Object.keys(C.collections).map(k => { const os = cur.po.filter(o => o.items[0].col === k); return { name: C.collections[k].name, n: os.length, v: os.reduce((s, o) => s + usd(o), 0) }; });
    const cTot = cols.reduce((s, x) => s + x.v, 0) || 1;
    h += `<div class="drow">
      <div class="dcard"><h3>Eng ko'p sotilgan modellar</h3><p class="small">Tanlangan davr, eshik soni bo'yicha</p>${top.length ? `<ol class="tops">${top.map((m, i) => `<li><span class="rk">${i + 1}</span><img src="${IMG}assets/doors-cut/${encodeURIComponent(m.code)}.webp?v=7" alt="" loading="lazy"><div><b>№${esc(m.code)}</b><span class="small">${esc((C.collections[m.col] || {}).name || '')}</span></div><div class="tv"><b>${m.q} ta</b><span class="small">${fmt(m.v)} $</span></div></li>`).join('')}</ol>` : '<p class="dempty">Bu davrda buyurtma yo\'q.</p>'}</div>
      <div class="dcard"><h3>Kolleksiyalar ulushi</h3><p class="small">Tanlangan davrdagi sotuv, $</p>${hbars(cols.map(x => ({ ...x, share: x.v / cTot })), x => x.v, x => `${fmt(x.v)} $`, x => `${Math.round(x.share * 100)}%`)}
        <h3 class="mt">Murojaatdan buyurtmagacha</h3>${funnel(cur.pl)}</div>
    </div>`;

    // ---- so'nggi buyurtmalar va qarzdorlar ----
    const recent = orders.slice().sort((a, b) => new Date(b.created) - new Date(a.created)).slice(0, 6);
    const stPill = o => `<span class="spill s${Math.min(o.stage, 8)}${isLate(o) ? ' late' : ''}">${esc(stages[o.stage] || '')}</span>`;
    h += `<div class="drow r12">
      <div class="dcard"><h3>So'nggi buyurtmalar</h3>${recent.length ? `<ul class="recent">${recent.map(o => `<li data-no="${esc(o.no)}"><img src="${IMG}assets/doors-cut/${encodeURIComponent(o.items[0].model)}.webp?v=7" alt="" loading="lazy"><div><b>${esc(o.customer.name)}</b><span class="small">№${esc(o.items[0].model)} · ${qtyOf(o)} ta · ${new Date(o.created).toLocaleDateString('ru-RU')}</span></div>${stPill(o)}</li>`).join('')}</ul>` : '<p class="dempty">Hali buyurtma yo\'q.</p>'}</div>
      <div class="dcard"><div class="dcard-h"><h3>Qarzdorlar</h3>${debtors.length ? `<span class="dbadge bad">${fmt(debt)} $ qoldiq</span>` : ''}</div>` + (debtors.length
        ? `<table class="tbl dtbl debts"><thead><tr><th>Mijoz</th><th>Buyurtma</th><th>To'lov</th><th>Qoldiq, $</th></tr></thead><tbody>` +
          debtors.slice(0, 8).map(({ o, debt: q }) => { const pp = usd(o) ? Math.min(1, (+o.paid || 0) / usd(o)) : 0; return `<tr data-no="${esc(o.no)}"><td><b>${esc(o.customer.name)}</b><br><span class="small">${esc(o.customer.phone || '')}</span></td><td>${esc(o.no)}<br><span class="small">${new Date(o.created).toLocaleDateString('ru-RU')}</span></td><td><div class="pbarm" title="${Math.round(pp * 100)}% to'langan"><i style="width:${pp * 100}%"></i></div><span class="small">${fmt(+o.paid || 0)} / ${fmt(usd(o))} $</span></td><td class="debt">${fmt(q)}</td></tr>`; }).join('') +
          `</tbody></table>${debtors.length > 8 ? `<p class="small">Yana ${debtors.length - 8} ta: "Buyurtmalar" bo'limida "Faqat qarzdorlar" filtri bilan.</p>` : ''}`
        : '<p class="dempty">✓ Qarzdor yo\'q.</p>') + '</div></div>';

    h += `<p class="small dnote">Sotuv buyurtma sanasi bo'yicha, tushum to'lov kiritilgan sana bo'yicha hisoblanadi. Foiz o'zgarishi ${PREV[period] || ''}${prev ? '' : 'ko\'rsatilmaydi ("Hammasi" tanlangan)'}. So'mdagi qiymatlar prays kursi bo'yicha.</p>`;
    h += '<div class="dtip" id="dTip" hidden></div>';
    el.innerHTML = h;

    el.querySelectorAll('.seg [data-p]').forEach(b => b.addEventListener('click', () => { period = b.dataset.p; render(el, d, C); }));
    el.querySelectorAll('img').forEach(i => i.addEventListener('error', () => { i.style.visibility = 'hidden'; }));
    const tip = el.querySelector('#dTip');
    el.querySelectorAll('[data-tip]').forEach(t => {
      t.addEventListener('pointerenter', () => { tip.innerHTML = t.dataset.tip; tip.hidden = false; t.classList.add('hov'); });
      t.addEventListener('pointermove', e => { const b = el.getBoundingClientRect(); tip.style.left = Math.max(4, Math.min(e.clientX - b.left + 14, b.width - tip.offsetWidth - 4)) + 'px'; tip.style.top = (e.clientY - b.top + 14) + 'px'; });
      t.addEventListener('pointerleave', () => { tip.hidden = true; t.classList.remove('hov'); });
    });
  }

  // kichik chiziqli trend (12 oy), oxirgi nuqta belgilangan
  function spark(vals, color) {
    const W = 120, H = 30, max = Math.max(1, ...vals), n = vals.length;
    const pts = vals.map((v, i) => [i * W / (n - 1), H - 3 - (v / max) * (H - 6)]);
    const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('');
    const [lx, ly] = pts[n - 1];
    return `<svg viewBox="-3 0 ${W + 6} ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${line}L${W} ${H}L0 ${H}Z" style="fill:${color}" opacity=".14"/><path d="${line}" fill="none" style="stroke:${color}" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><circle cx="${lx}" cy="${ly}" r="3" style="fill:${color};stroke:var(--surface)" stroke-width="1.5"/></svg>`;
  }

  // to'lov foizi halqasi: to'langan — oltin, qoldiq — shtrixli kulrang
  function ring(p) {
    const r = 52, c = 2 * Math.PI * r, L = c * p;
    return `<div class="ring"><svg viewBox="0 0 140 140" role="img" aria-label="${Math.round(p * 100)}% to'langan">
      <defs><pattern id="dHatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" style="fill:var(--hatch1)"/><line x1="0" y1="0" x2="0" y2="6" style="stroke:var(--hatch2)" stroke-width="2.5"/></pattern></defs>
      <circle cx="70" cy="70" r="${r}" fill="none" stroke="url(#dHatch)" stroke-width="16"/>
      ${p > 0 ? `<circle cx="70" cy="70" r="${r}" fill="none" style="stroke:${CASH}" stroke-width="16" stroke-linecap="${p < 1 ? 'butt' : 'round'}" stroke-dasharray="${Math.max(0, L - (p < 1 ? 2 : 0))} ${c}" transform="rotate(-90 70 70)"/>` : ''}
      </svg><div class="ring-c"><b>${Math.round(p * 100)}%</b><span>to'langan</span></div></div>`;
  }

  // Guruhlangan ustunlar: bitta o'q, 2 px oraliq, yuqori uchlari 4 px yumaloq; ustiga kelganda oy ajraladi
  function monthlySvg(months) {
    const W = 760, H = 260, L = 46, B = 28, T = 12, max = Math.max(1, ...months.flatMap(x => [x.s, x.c]));
    const step = niceStep(max / 4), top = Math.ceil(max / step) * step;
    const y = v => T + (H - T - B) * (1 - v / top), gw = (W - L - 8) / months.length, bw = Math.min(20, (gw - 12) / 2);
    const bar = (x, v, c) => { if (v <= 0) return ''; const yy = y(v), hh = H - B - yy, r = Math.min(4, hh, bw / 2); return `<path d="M${x} ${H - B}V${yy + r}Q${x} ${yy} ${x + r} ${yy}H${x + bw - r}Q${x + bw} ${yy} ${x + bw} ${yy + r}V${H - B}Z" style="fill:${c}"/>`; };
    let s = '';
    for (let v = 0; v <= top + 1e-9; v += step) s += `<line x1="${L}" x2="${W - 4}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${short(v)}</text>`;
    const cur = months.length - 1;
    months.forEach((m, i) => {
      const gx = L + i * gw + (gw - 2 * bw - 2) / 2;
      s += `<rect class="hit" x="${L + i * gw}" y="${T}" width="${gw}" height="${H - T - B}" rx="6" data-tip="<b>${MONTHS[m.m]} ${m.y}</b><br>${m.n} ta buyurtma<br><i style='background:${SALES}'></i>Sotuv: ${fmt(m.s)} $<br><i style='background:${CASH}'></i>Tushum: ${fmt(m.c)} $"/>`;
      s += bar(gx, m.s, SALES) + bar(gx + bw + 2, m.c, CASH);
      s += `<text x="${L + i * gw + gw / 2}" y="${H - 9}" text-anchor="middle"${i === cur ? ' class="now"' : ''}>${MONTHS[m.m]}</text>`;
    });
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Oylik sotuv va tushum, oxirgi 12 oy">${s}<line x1="${L}" x2="${W - 4}" y1="${H - B}" y2="${H - B}" class="axis"/></svg>`;
  }
  function niceStep(x) { const p = Math.pow(10, Math.floor(Math.log10(x || 1))), n = x / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p; }

  // Gorizontal ustunlar (bitta seriya): nom, ulush, qiymat
  function hbars(rows, val, label, share) {
    const max = Math.max(1, ...rows.map(val));
    return `<div class="hbars">${rows.map(x => `<div class="hb" data-tip="<b>${esc(x.name)}</b><br>${esc(label(x))} · ${x.n} ta buyurtma"><div class="hb-top"><span class="hb-n">${esc(x.name)}</span><span class="hb-v">${esc(label(x))} <em>${share(x)}</em></span></div><span class="hb-t"><i style="width:${val(x) > 0 ? Math.max(1.5, val(x) / max * 100) : 0}%"></i></span></div>`).join('')}</div>`;
  }

  // murojaat → bog'lanildi → buyurtma
  function funnel(pl) {
    const steps = [['Murojaat', pl.length], ["Bog'lanildi", pl.filter(l => l.done || l.converted).length], ['Buyurtma', pl.filter(l => l.converted).length]];
    const max = Math.max(1, steps[0][1]);
    return `<div class="funnel">${steps.map(([n, v], i) => `<div class="fn"><span class="fn-n">${n}</span><span class="fn-t"><i style="width:${v ? Math.max(3, v / max * 100) : 0}%;opacity:${1 - i * .22}"></i></span><b>${v}</b><span class="small">${i && steps[0][1] ? Math.round(v / steps[0][1] * 100) + '%' : ''}</span></div>`).join('')}</div>`;
  }

  window.MadeiraDash = { render };
})();
