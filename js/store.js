// Umumiy yordamchilar: sozlamalar, kurs, buyurtmalar (hozircha brauzer xotirasida — keyin ERP serveriga ulanadi)
(function () {
  const C = window.MADEIRA_CONFIG;
  const KEY_PRICES = 'madeira.prices', KEY_ORDERS = 'madeira.orders', KEY_RATE = 'madeira.usd';

  function prices() {
    let o = {};
    try { o = JSON.parse(localStorage.getItem(KEY_PRICES) || '{}'); } catch (e) { }
    const p = JSON.parse(JSON.stringify(C.prices));
    Object.keys(o).forEach(k => {
      if (k === 'perM2') Object.keys(o.perM2 || {}).forEach(c => { if (o.perM2[c] !== null && o.perM2[c] !== '') p.perM2[c] = Number(o.perM2[c]); });
      else if (o[k] !== null && o[k] !== '') p[k] = Number(o[k]);
    });
    return p;
  }
  function savePrices(p) { localStorage.setItem(KEY_PRICES, JSON.stringify(p)); }

  async function usdRate() {
    try {
      const c = JSON.parse(localStorage.getItem(KEY_RATE) || 'null');
      if (c && c.day === new Date().toISOString().slice(0, 10)) return c;
    } catch (e) { }
    try {
      const r = await fetch('https://cbu.uz/uz/arkhiv-kursov-valyut/json/USD/');
      const j = await r.json();
      const v = { rate: Number(j[0].Rate) / Number(j[0].Nominal || 1), date: j[0].Date, day: new Date().toISOString().slice(0, 10) };
      localStorage.setItem(KEY_RATE, JSON.stringify(v));
      return v;
    } catch (e) {
      const c = JSON.parse(localStorage.getItem(KEY_RATE) || 'null');
      return c || { rate: null, date: null };
    }
  }

  function orders() { try { return JSON.parse(localStorage.getItem(KEY_ORDERS) || '[]'); } catch (e) { return []; } }
  function saveOrders(list) { localStorage.setItem(KEY_ORDERS, JSON.stringify(list)); }
  function addOrder(o) {
    const list = orders();
    const d = new Date(), ymd = d.toISOString().slice(2, 10).replace(/-/g, '');
    const n = list.filter(x => x.no.indexOf('M-' + ymd) === 0).length + 1;
    o.no = 'M-' + ymd + '-' + String(n).padStart(3, '0');
    o.created = d.toISOString();
    o.stage = 0;
    o.history = [{ stage: 0, at: o.created }];
    o.paid = 0;
    list.unshift(o); saveOrders(list);
    return o;
  }

  const fmt = (n, d = 0) => (n === null || n === undefined || isNaN(n)) ? '—' : Number(n).toLocaleString('ru-RU', { minimumFractionDigits: d, maximumFractionDigits: d });
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

  window.MadeiraStore = { prices, savePrices, usdRate, orders, saveOrders, addOrder, fmt, esc };
})();
