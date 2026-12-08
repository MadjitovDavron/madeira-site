// MADEIRA buyurtma serveri (Cloudflare Worker).
// Saytdan buyurtma va murojaatlarni qabul qiladi, KV'da saqlaydi va Telegram guruhiga yuboradi.
// Maxfiy qiymatlar (kodda YO'Q, Cloudflare'da "secret" sifatida saqlanadi):
//   BOT_TOKEN  — @BotFather bergan token
//   ADMIN_KEY  — ERP sahifasi uchun parol
//   HOOK_PATH  — Telegram webhook yo'li uchun tasodifiy so'z
// KV: DB (buyurtmalar, murojaatlar, sozlamalar)

const STAGES = ['Qabul qilindi', 'Kesish', "Frezerlash / yig'ish", "Shpon yoki bo'yash", 'Pardozlash, lak', 'Furnitura, qadoqlash', 'Tayyor (omborda)', 'Yetkazildi', "O'rnatildi"];

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const origin = req.headers.get('Origin') || '';
    const allowed = (env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
    const cors = {
      'Access-Control-Allow-Origin': allowed.includes(origin) ? origin : (allowed[0] || '*'),
      'Access-Control-Allow-Methods': 'GET,POST,PUT,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type,X-Admin-Key',
      'Vary': 'Origin'
    };
    const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8' } });
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });

    try {
      // Telegram webhook: guruhda /ulash yozilsa, xabarlar shu guruhga keladi
      if (env.HOOK_PATH && url.pathname === '/tg/' + env.HOOK_PATH && req.method === 'POST') {
        const u = await req.json();
        const m = u.message || u.channel_post;
        if (m && m.text && /^\/(ulash|start)(@\w+)?\b/.test(m.text)) {
          await env.DB.put('cfg:chat', String(m.chat.id));
          await tg(env, 'sendMessage', { chat_id: m.chat.id, text: "✅ MADEIRA buyurtmalari endi shu chatga keladi." });
        }
        return new Response('ok');
      }

      if (url.pathname === '/api/health') return json({ ok: true, chat: !!(await env.DB.get('cfg:chat')), tgError: (await env.DB.get('cfg:lastError')) || null });

      // ---- ochiq: sayt ----
      if (url.pathname === '/api/order' && req.method === 'POST') {
        if (!allowedOrigin(origin, allowed)) return json({ error: 'origin' }, 403);
        if (await limited(env, req)) return json({ error: 'Juda tez-tez. Birozdan keyin urinib ko\'ring.' }, 429);
        const b = await req.json();
        if (b.website) return json({ ok: true });                       // bot tuzog'i
        const o = cleanOrder(b);
        if (!o) return json({ error: 'Ma\'lumot to\'liq emas' }, 400);
        o.no = await nextNo(env);
        o.created = new Date().toISOString();
        o.stage = 0; o.history = [{ stage: 0, at: o.created }]; o.paid = 0; o.source = 'sayt';
        await env.DB.put('order:' + o.no, JSON.stringify(o));
        await notify(env, orderText(o, env));
        return json({ ok: true, order: o });
      }
      if (url.pathname === '/api/lead' && req.method === 'POST') {
        if (!allowedOrigin(origin, allowed)) return json({ error: 'origin' }, 403);
        if (await limited(env, req)) return json({ error: 'Juda tez-tez.' }, 429);
        const b = await req.json();
        if (b.website) return json({ ok: true });
        const phone = str(b.phone, 20).replace(/[^\d+]/g, '');
        if (phone.replace(/\D/g, '').length < 9) return json({ error: 'Telefon' }, 400);
        const l = { id: 'L-' + Date.now().toString(36).toUpperCase(), created: new Date().toISOString(), name: str(b.name, 80), phone, model: str(b.model, 20) || null, done: false };
        await env.DB.put('lead:' + l.created + ':' + l.id, JSON.stringify(l));
        await notify(env, `📞 <b>Yangi murojaat</b>\n${esc(l.name || 'Ism yo\'q')} — ${esc(l.phone)}\n${l.model ? 'Model: №' + esc(l.model) + " (narxni so'radi)" : "Qayta qo'ng'iroq so'radi"}`);
        return json({ ok: true, lead: l });
      }

      // ---- yopiq: ERP (X-Admin-Key) ----
      if (url.pathname.startsWith('/api/admin/')) {
        if (!env.ADMIN_KEY || req.headers.get('X-Admin-Key') !== env.ADMIN_KEY) return json({ error: 'Parol noto\'g\'ri' }, 401);
        const p = url.pathname.slice('/api/admin/'.length);
        if (p === 'setup' && req.method === 'POST') {
          // Telegram'ga webhook manzilini aytamiz (tokenni server o'zi ishlatadi)
          const r = await tg(env, 'setWebhook', { url: url.origin + '/tg/' + env.HOOK_PATH, allowed_updates: ['message', 'channel_post'] });
          const me = await (await tg(env, 'getMe', {})).json();
          return json({ ok: (await r.json()).ok, bot: me.result && me.result.username, chat: !!(await env.DB.get('cfg:chat')) });
        }
        if (p === 'test' && req.method === 'POST') { await notify(env, '🔔 Sinov xabari: MADEIRA serveri ishlayapti.'); return json({ ok: true, chat: !!(await env.DB.get('cfg:chat')) }); }
        if (p === 'orders' && req.method === 'GET') return json(await listAll(env, 'order:', true));
        if (p === 'leads' && req.method === 'GET') return json(await listAll(env, 'lead:', true));
        if (p.startsWith('order/') && req.method === 'PUT') {
          const no = decodeURIComponent(p.slice(6)), key = 'order:' + no;
          const o = JSON.parse(await env.DB.get(key) || 'null'); if (!o) return json({ error: 'Topilmadi' }, 404);
          const b = await req.json();
          if (b.delete) { await env.DB.delete(key); return json({ ok: true }); }
          if (Number.isInteger(b.stage) && b.stage >= 0 && b.stage < STAGES.length && b.stage !== o.stage) {
            o.stage = b.stage; o.history.push({ stage: b.stage, at: new Date().toISOString() });
            await notify(env, `🔧 ${esc(o.no)} — <b>${esc(STAGES[b.stage])}</b>\n${esc(o.customer.name)}, ${esc(o.items[0].model)} × ${o.items[0].qty}`);
          }
          if (typeof b.paid === 'number' && b.paid >= 0) o.paid = b.paid;
          await env.DB.put(key, JSON.stringify(o));
          return json({ ok: true, order: o });
        }
        if (p.startsWith('lead/') && req.method === 'PUT') {
          const id = decodeURIComponent(p.slice(5));
          const list = await env.DB.list({ prefix: 'lead:' });
          const k = list.keys.find(x => x.name.endsWith(':' + id)); if (!k) return json({ error: 'Topilmadi' }, 404);
          const l = JSON.parse(await env.DB.get(k.name)); l.done = !!(await req.json()).done;
          await env.DB.put(k.name, JSON.stringify(l));
          return json({ ok: true });
        }
      }
      return json({ error: 'Not found' }, 404);
    } catch (e) {
      return json({ error: 'Server xatosi' }, 500);
    }
  }
};

function allowedOrigin(origin, allowed) { return !allowed.length || allowed.includes(origin); }
const str = (v, n) => String(v == null ? '' : v).trim().slice(0, n);
const num = (v, lo, hi) => { const x = Number(v); return Number.isFinite(x) && x >= lo && x <= hi ? x : null; };
const esc = s => String(s == null ? '' : s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

function cleanOrder(b) {
  const c = b.customer || {}, it = (b.items || [])[0];
  const phone = str(c.phone, 20).replace(/[^\d+]/g, '');
  if (!it || !str(c.name, 80) || phone.replace(/\D/g, '').length < 9) return null;
  const item = {
    col: str(it.col, 2), model: str(it.model, 20), color: str(it.color, 30), finish: str(it.finish, 30), glass: !!it.glass,
    w: num(it.w, 300, 4000), h: num(it.h, 1000, 4000), wall: num(it.wall, 20, 1000), leaves: num(it.leaves, 1, 2) || 1,
    hingeSide: str(it.hingeSide, 10), swing: str(it.swing, 10), qty: num(it.qty, 1, 500) || 1,
    nal: num(it.nal, 0, 2) || 0, nalType: str(it.nalType, 20), dobor: !!it.dobor, lock: str(it.lock, 40), hinge: str(it.hinge, 40), install: !!it.install,
    calc: {}
  };
  if (!item.model || !item.w || !item.h) return null;
  for (const k of ['leafW', 'leafH', 'frameW', 'frameH', 'nalW', 'nalH', 'dobor', 'area']) item.calc[k] = num((it.calc || {})[k], 0, 10000);
  return {
    customer: { name: str(c.name, 80), phone, address: str(c.address, 160) }, note: str(b.note, 400),
    items: [item], priceUsd: num(b.priceUsd, 0, 1e7), rate: num(b.rate, 0, 1e6)
  };
}

function orderText(o, env) {
  const it = o.items[0], c = it.calc;
  const som = o.priceUsd != null && o.rate ? Math.round(o.priceUsd * o.rate / 1000) * 1000 : null;
  const site = (env.SITE_URL || '').replace(/\/$/, '');
  return `🆕 <b>Buyurtma ${esc(o.no)}</b>
👤 ${esc(o.customer.name)} — ${esc(o.customer.phone)}${o.customer.address ? '\n📍 ' + esc(o.customer.address) : ''}
🚪 №${esc(it.model)}${it.glass ? ' (oynali)' : ''}, ${it.qty} dona
Proyom ${it.w}×${it.h} mm, devor ${it.wall} mm${c.leafW ? `\nPolotno ${c.leafW}×${c.leafH} mm` : ''}
${it.leaves === 2 ? 'Ikki tabaqali, ' : ''}${it.swing === 'tashqari' ? 'tashqariga' : 'ichkariga'}, naves ${it.hingeSide === 'ong' ? "o'ngda" : 'chapda'}
${[it.finish && 'Qoplama: ' + it.finish, it.lock && 'Qulf: ' + it.lock, it.hinge && 'Naves: ' + it.hinge, it.install && "O'rnatish kerak"].filter(Boolean).map(esc).join('\n')}${som ? `\n💰 ${som.toLocaleString('ru-RU')} so'm` : ''}${o.note ? '\n💬 ' + esc(o.note) : ''}${site ? `\n<a href="${site}/orders.html#${o.no}">ERP'da ochish</a>` : ''}`;
}

async function nextNo(env) {
  const d = new Date(Date.now() + 5 * 3600e3);   // Toshkent vaqti
  const ymd = d.toISOString().slice(2, 10).replace(/-/g, '');
  const key = 'seq:' + ymd;
  const n = (parseInt(await env.DB.get(key) || '0', 10) || 0) + 1;
  await env.DB.put(key, String(n), { expirationTtl: 3 * 86400 });
  let no = 'M-' + ymd + '-' + String(n).padStart(3, '0');
  if (await env.DB.get('order:' + no)) no += '-' + Math.random().toString(36).slice(2, 5).toUpperCase();
  return no;
}

async function listAll(env, prefix, newestFirst) {
  const out = []; let cursor;
  do {
    const r = await env.DB.list({ prefix, cursor });
    const vals = await Promise.all(r.keys.map(k => env.DB.get(k.name)));
    vals.forEach(v => v && out.push(JSON.parse(v)));
    cursor = r.list_complete ? null : r.cursor;
  } while (cursor);
  out.sort((a, b) => (a.created < b.created ? 1 : -1) * (newestFirst ? 1 : -1));
  return out;
}

async function limited(env, req) {
  const ip = req.headers.get('CF-Connecting-IP') || 'x', key = 'rl:' + ip;
  const n = parseInt(await env.DB.get(key) || '0', 10);
  if (n >= 10) return true;
  await env.DB.put(key, String(n + 1), { expirationTtl: 600 });
  return false;
}

async function notify(env, html) {
  const chat = await env.DB.get('cfg:chat');
  if (!chat || !env.BOT_TOKEN) { await env.DB.put('cfg:lastError', !chat ? 'guruh ulanmagan' : 'BOT_TOKEN yo\'q'); return; }
  const send = async id => (await tg(env, 'sendMessage', { chat_id: id, text: html, parse_mode: 'HTML', disable_web_page_preview: true })).json();
  let r = await send(chat);
  // Guruh supergroupga aylangan bo'lsa, yangi raqamga o'tamiz
  const mig = r && r.parameters && r.parameters.migrate_to_chat_id;
  if (!r.ok && mig) { await env.DB.put('cfg:chat', String(mig)); r = await send(mig); }
  if (!r.ok) { // HTML xatosi bo'lsa, oddiy matn bilan qayta urinamiz
    const plain = html.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
    const r2 = await (await tg(env, 'sendMessage', { chat_id: mig || chat, text: plain })).json();
    if (r2.ok) r = r2;
  }
  await env.DB.put('cfg:lastError', r.ok ? '' : String(r.description || 'nomaʼlum xato').slice(0, 200));
}
function tg(env, method, body) {
  return fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
}
