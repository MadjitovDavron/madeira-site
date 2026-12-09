// Umumiy yordamchilar: sozlamalar, kurs, buyurtmalar (hozircha brauzer xotirasida — keyin ERP serveriga ulanadi)
(function () {
  const C = window.MADEIRA_CONFIG;
  const KEY_ORDERS = 'madeira.orders', KEY_RATE = 'madeira.usd';

  // Prays: config.js dagi asl prays, ustidan ERP "Sozlamalar"da administrator kiritgan joriy prays (serverda saqlanadi).
  // Oxirgi olingan joriy prays brauzerda keshlanadi, shunda sahifa darhol ochiladi.
  const KEY_LIVE = 'madeira.prices.live';
  function prices() {
    const p = JSON.parse(JSON.stringify(C.prices));
    let o = null;
    try { o = JSON.parse(localStorage.getItem(KEY_LIVE) || 'null'); } catch (e) { }
    return o && o.prices && typeof o.prices === 'object' ? Object.assign(p, o.prices) : p;
  }
  function pricesInfo() { try { return JSON.parse(localStorage.getItem(KEY_LIVE) || 'null'); } catch (e) { return null; } }
  // Serverdan joriy praysni oladi. O'zgargan bo'lsa true qaytaradi (sahifa qayta hisoblaydi).
  async function loadPrices() {
    if (!C.apiUrl) return false;
    try {
      const r = await fetch(C.apiUrl.replace(/\/$/, '') + '/api/prices', { cache: 'no-store' });
      if (!r.ok) return false;
      const v = await r.json(), before = localStorage.getItem(KEY_LIVE) || 'null', now = JSON.stringify(v && v.prices ? v : null);
      if (now === 'null') localStorage.removeItem(KEY_LIVE); else localStorage.setItem(KEY_LIVE, now);
      return before !== now;
    } catch (e) { return false; }
  }
  function setLivePrices(v) { if (v && v.prices) localStorage.setItem(KEY_LIVE, JSON.stringify(v)); else localStorage.removeItem(KEY_LIVE); }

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
    const n = list.filter(x => x.no.indexOf('M-' + ymd) === 0).reduce((m, x) => Math.max(m, parseInt(x.no.slice(9, 12), 10) || 0), 0) + 1;
    o.no = 'M-' + ymd + '-' + String(n).padStart(3, '0');
    o.created = d.toISOString();
    o.stage = 0;
    o.history = [{ stage: 0, at: o.created }];
    o.paid = 0;
    list.unshift(o); saveOrders(list);
    return o;
  }

  // Murojaatlar (lid): "Narxni ko'rish" / "Qayta qo'ng'iroq" orqali qoldirilgan telefonlar
  const KEY_LEADS = 'madeira.leads', KEY_ME = 'madeira.me', KEY_FAV = 'madeira.fav';
  function leads() { try { return JSON.parse(localStorage.getItem(KEY_LEADS) || '[]'); } catch (e) { return []; } }
  function saveLeads(list) { localStorage.setItem(KEY_LEADS, JSON.stringify(list)); }
  function addLead(l) {
    const list = leads();
    l.id = 'L-' + Date.now().toString(36).toUpperCase();
    l.created = new Date().toISOString();
    l.done = false;
    list.unshift(l); saveLeads(list);
    localStorage.setItem(KEY_ME, JSON.stringify({ phone: l.phone, name: l.name || '' }));
    return l;
  }
  function me() { try { return JSON.parse(localStorage.getItem(KEY_ME) || 'null'); } catch (e) { return null; } }

  // Sevimlilar
  function favs() { try { return JSON.parse(localStorage.getItem(KEY_FAV) || '[]'); } catch (e) { return []; } }
  function toggleFav(code) {
    const f = favs(), i = f.indexOf(code);
    if (i >= 0) f.splice(i, 1); else f.push(code);
    localStorage.setItem(KEY_FAV, JSON.stringify(f));
    return i < 0;
  }

  // ---- Server (C.apiUrl) ----
  const KEY_ADMIN = 'madeira.adminKey', KEY_STAFF = 'madeira.staff';
  const remote = !!C.apiUrl;
  async function api(path, opt = {}) {
    const h = { 'Content-Type': 'application/json' };
    if (path.indexOf('admin/') === 0) {
      if (localStorage.getItem(KEY_STAFF)) h['X-Staff'] = localStorage.getItem(KEY_STAFF);
      if (localStorage.getItem(KEY_ADMIN)) h['X-Admin-Key'] = localStorage.getItem(KEY_ADMIN);
    }
    const r = await fetch(C.apiUrl.replace(/\/$/, '') + '/api/' + path, { method: opt.method || 'GET', headers: h, body: opt.body ? JSON.stringify(opt.body) : undefined });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(j.error || ('HTTP ' + r.status)); e.status = r.status; throw e; }
    return j;
  }
  // Saytdan: serverga yuborish, ishlamasa brauzerda saqlash
  async function submitOrder(o) {
    if (remote) { try { const j = await api('order', { method: 'POST', body: o }); return { order: j.order, sent: true }; } catch (e) { } }
    return { order: addOrder(o), sent: false };
  }
  async function submitLead(l) {
    let sent = false;
    const body = Object.assign({}, l);
    addLead(l);   // shu zahoti "me" ni eslab qolamiz (narx ochiladi); ERP esa serverdan o'qiydi
    if (remote) { try { await api('lead', { method: 'POST', body }); sent = true; } catch (e) { } }
    return sent;
  }
  // ERP: serverdan yangilash
  async function syncAdmin(withLeads = true) {
    const [o, l] = await Promise.all([api('admin/orders'), withLeads ? api('admin/leads') : Promise.resolve([])]);
    saveOrders(o); saveLeads(l);
  }
  const setAdminKey = k => localStorage.setItem(KEY_ADMIN, k);
  const setStaffToken = t => localStorage.setItem(KEY_STAFF, t);
  const hasAdminKey = () => !!(localStorage.getItem(KEY_ADMIN) || localStorage.getItem(KEY_STAFF));
  const clearAdmin = () => { localStorage.removeItem(KEY_ADMIN); localStorage.removeItem(KEY_STAFF); };

  const fmt =(n, d = 0) => (n === null || n === undefined || isNaN(n)) ? '—' : Number(n).toLocaleString('ru-RU', { minimumFractionDigits: d, maximumFractionDigits: d });
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

  window.MadeiraStore = { prices, pricesInfo, loadPrices, setLivePrices, usdRate, orders, saveOrders, addOrder, leads, saveLeads, addLead, me, favs, toggleFav, fmt, esc,
    remote, api, submitOrder, submitLead, syncAdmin, setAdminKey, setStaffToken, hasAdminKey, clearAdmin };
})();
