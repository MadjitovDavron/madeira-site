// MADEIRA buyurtma serveri (Cloudflare Worker).
// Saytdan buyurtma va murojaatlarni qabul qiladi, KV'da saqlaydi va Telegram guruhiga yuboradi.
// Maxfiy qiymatlar (kodda YO'Q, Cloudflare'da "secret" sifatida saqlanadi):
//   BOT_TOKEN  — @BotFather bergan token
//   ADMIN_KEY  — ERP sahifasi uchun parol
//   HOOK_PATH  — Telegram webhook yo'li uchun tasodifiy so'z
// KV: DB (buyurtmalar, murojaatlar, sozlamalar)

const STAGES = ['Qabul qilindi', 'Kesish', "Frezerlash / yig'ish", "Shpon yoki bo'yash", 'Pardozlash, lak', 'Furnitura, qadoqlash', 'Tayyor (omborda)', 'Yetkazildi', "O'rnatildi"];

export default {
  async scheduled(ev, env, ctx) { ctx.waitUntil(crmDigest(env)); },
  async fetch(req, env) {
    const url = new URL(req.url);
    const origin = req.headers.get('Origin') || '';
    const allowed = (env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
    const cors = {
      'Access-Control-Allow-Origin': allowed.includes(origin) ? origin : (allowed[0] || '*'),
      'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type,X-Admin-Key,X-Session,X-Staff',
      'Vary': 'Origin'
    };
    const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8' } });
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });

    try {
      // Telegram webhook: guruhda /ulash yozilsa, xabarlar shu guruhga keladi
      if (env.HOOK_PATH && url.pathname === '/tg/' + env.HOOK_PATH && req.method === 'POST') {
        await onTelegram(env, await req.json());
        return new Response('ok');
      }

      // ---- mijoz kabineti: Telegram orqali telefonni tasdiqlab kirish ----
      if (url.pathname === '/api/login/start' && req.method === 'POST') {
        if (!allowedOrigin(origin, allowed)) return json({ error: 'origin' }, 403);
        if (await limited(env, req, 'login', 20)) return json({ error: 'Juda tez-tez.' }, 429);
        const b = await req.json().catch(() => ({}));
        const nonce = rnd(12), kind = b && b.kind === 'staff' ? 'staff' : 'customer';
        await env.DB.put('login:' + nonce, JSON.stringify({ state: 'new', kind }), { expirationTtl: 900 });
        return json({ nonce, url: `https://t.me/${await botName(env)}?start=login_${nonce}` });
      }
      if (url.pathname === '/api/login/check' && req.method === 'GET') {
        const nonce = str(url.searchParams.get('nonce'), 40), key = 'login:' + nonce;
        const l = JSON.parse(await env.DB.get(key) || 'null');
        if (!l) return json({ error: 'Muddati o\'tdi' }, 410);
        if (l.state === 'denied') { await env.DB.delete(key); return json({ error: "Bu raqam xodimlar ro'yxatida yo'q" }, 403); }
        if (!l.phone9) return json({ wait: true });
        const token = rnd(24);
        if (l.kind === 'staff') {
          const s = JSON.parse(await env.DB.get('staff:' + l.phone9) || 'null');
          await env.DB.delete(key);
          if (!s) return json({ error: "Bu raqam xodimlar ro'yxatida yo'q" }, 403);
          await env.DB.put('ssess:' + token, l.phone9, { expirationTtl: 14 * 86400 });
          return json({ token, staff: { name: s.name, role: s.role } });
        }
        await env.DB.put('sess:' + token, l.phone9, { expirationTtl: 30 * 86400 });
        await env.DB.delete(key);
        return json({ token, phone: '+998' + l.phone9 });
      }
      if (url.pathname === '/api/me' && req.method === 'GET') {
        const p9 = await env.DB.get('sess:' + str(req.headers.get('X-Session'), 60));
        if (!p9) return json({ error: 'Kirish kerak' }, 401);
        const mine = (await listAll(env, 'order:', true)).filter(o => phone9(o.customer.phone) === p9).map(publicOrder);
        return json({ phone: '+998' + p9, telegram: !!(await env.DB.get('tgcust:' + p9)), stages: STAGES, orders: mine });
      }
      if (url.pathname === '/api/logout' && req.method === 'POST') {
        await env.DB.delete('sess:' + str(req.headers.get('X-Session'), 60));
        return json({ ok: true });
      }

      // ---- ochiq: joriy prays (ERP "Sozlamalar"da qo'lda o'zgartiriladi; null = config.js dagi asl prays)
      if (url.pathname === '/api/prices' && req.method === 'GET') {
        const v = JSON.parse(await env.DB.get('cfg:prices') || 'null');
        return json(v || { prices: null });
      }

      if (url.pathname === '/api/health') return json({ ok: true, chat: !!(await env.DB.get('cfg:chat')), tgError: (await env.DB.get('cfg:lastError')) || null });

      // ---- ochiq: sayt ----
      if (url.pathname === '/api/order' && req.method === 'POST') {
        if (!allowedOrigin(origin, allowed)) return json({ error: 'origin' }, 403);
        if (await limited(env, req, 'order', 10)) return json({ error: 'Juda tez-tez. Birozdan keyin urinib ko\'ring.' }, 429);
        const b = await req.json();
        if (b.website) return json({ ok: true });                       // bot tuzog'i
        const o = cleanOrder(b);
        if (!o) return json({ error: 'Ma\'lumot to\'liq emas' }, 400);
        o.no = await nextNo(env);
        o.created = new Date().toISOString();
        o.stage = 0; o.history = [{ stage: 0, at: o.created }]; o.paid = 0; o.source = 'sayt';
        await env.DB.put('order:' + o.no, JSON.stringify(o));
        await notify(env, orderText(o, env));
        await notifyCustomer(env, o, `✅ Buyurtmangiz qabul qilindi: <b>${esc(o.no)}</b>\n№${esc(o.items[0].model)}, ${o.items[0].qty} dona. Menejer tez orada bog'lanadi.`);
        return json({ ok: true, order: o });
      }
      if (url.pathname === '/api/lead' && req.method === 'POST') {
        if (!allowedOrigin(origin, allowed)) return json({ error: 'origin' }, 403);
        if (await limited(env, req, 'lead', 10)) return json({ error: 'Juda tez-tez.' }, 429);
        const b = await req.json();
        if (b.website) return json({ ok: true });
        const phone = str(b.phone, 20).replace(/[^\d+]/g, '');
        if (phone.replace(/\D/g, '').length < 9) return json({ error: 'Telefon' }, 400);
        const l = { id: 'L-' + Date.now().toString(36).toUpperCase(), created: new Date().toISOString(), name: str(b.name, 80), phone, model: str(b.model, 20) || null, done: false };
        await env.DB.put('lead:' + l.created + ':' + l.id, JSON.stringify(l));
        await notify(env, `📞 <b>Yangi murojaat</b>\n${esc(l.name || 'Ism yo\'q')} — ${esc(l.phone)}\n${l.model ? 'Model: №' + esc(l.model) + " (narxni so'radi)" : "Qayta qo'ng'iroq so'radi"}`);
        return json({ ok: true, lead: l });
      }

      // ---- yopiq: xodimlar paneli (X-Staff — Telegram orqali kirgan xodim, X-Admin-Key — egasi) ----
      if (url.pathname.startsWith('/api/admin/')) {
        // noto'g'ri egasi paroli bilan ko'p urinishlarni to'xtatamiz
        if (req.headers.get('X-Admin-Key') && req.headers.get('X-Admin-Key') !== env.ADMIN_KEY && await limited(env, req, 'adm', 20)) return json({ error: 'Juda tez-tez.' }, 429);
        const who = await staffAuth(env, req);
        if (!who) return json({ error: 'Kirish kerak' }, 401);
        const p = url.pathname.slice('/api/admin/'.length);
        const deny = () => json({ error: "Bu amal uchun huquqingiz yo'q" }, 403);
        if (p === 'whoami' && req.method === 'GET') return json({ name: who.name, role: who.role, roleName: ROLES[who.role], owner: !!who.owner, can: rights(who.role) });
        if (p === 'logout' && req.method === 'POST') { await env.DB.delete('ssess:' + str(req.headers.get('X-Staff'), 60)); return json({ ok: true }); }
        if (p === 'orders' && req.method === 'GET') return json((await listAll(env, 'order:', true)).map(o => forRole(o, who.role)));
        // ERP'da qo'lda buyurtma (telefon orqali yoki do'konga kelgan mijoz; murojaatdan ham)
        if (p === 'order' && req.method === 'POST') {
          if (!rights(who.role).money) return deny();
          const b = await req.json().catch(() => ({}));
          const o = cleanOrder(b);
          if (!o) return json({ error: "Mijoz ismi, telefoni (9 raqam), model va o'lchamlar kerak" }, 400);
          o.no = await nextNo(env);
          o.created = new Date().toISOString();
          o.stage = 0; o.history = [{ stage: 0, at: o.created, by: who.name }]; o.paid = 0; o.source = 'ERP'; o.createdBy = who.name;
          const adv = Math.round((num(b.paid, 0, 1e7) || 0) * 100) / 100;
          if (adv) { o.paid = adv; o.payments = [{ at: o.created, amount: adv, by: who.name }]; }
          if (b.leadId) {
            const lk = await findKey(env, 'lead:', ':' + str(b.leadId, 40));
            if (lk) { const l = JSON.parse(await env.DB.get(lk)); l.done = true; l.orderNo = o.no; await env.DB.put(lk, JSON.stringify(l)); o.leadId = l.id; }
          }
          await env.DB.put('order:' + o.no, JSON.stringify(o));
          await notify(env, orderText(o, env) + '\n✍️ ' + esc(who.name) + " (ERP'da kiritildi)");
          await notifyCustomer(env, o, `✅ Buyurtmangiz qabul qilindi: <b>${esc(o.no)}</b>\n№${esc(o.items[0].model)}, ${o.items[0].qty} dona.`);
          return json({ ok: true, order: o });
        }
        if (p.startsWith('order/') && req.method === 'PUT') {
          const no = decodeURIComponent(p.slice(6)), key = 'order:' + no;
          const o = JSON.parse(await env.DB.get(key) || 'null'); if (!o) return json({ error: 'Topilmadi' }, 404);
          const b = await req.json().catch(() => ({})), r = rights(who.role);
          if (b.paid !== undefined && b.addPaid !== undefined) return json({ error: "paid va addPaid birga yuborilmaydi" }, 400);
          if ((b.delete && !r.delete) || ((b.paid !== undefined || b.addPaid !== undefined || b.edit !== undefined) && !r.money)) return deny();
          if (b.delete) {
            // darhol yo'qolmaydi: 90 kun "deleted:" ostida saqlanadi (xato bilan o'chirilsa tiklash mumkin)
            o.deletedAt = new Date().toISOString(); o.deletedBy = who.name;
            await env.DB.put('deleted:' + no, JSON.stringify(o), { expirationTtl: 90 * 86400 });
            await env.DB.delete(key);
            await notify(env, `🗑 ${esc(o.no)} o'chirildi (${esc(o.customer.name)}) · ${esc(who.name)}`);
            return json({ ok: true });
          }
          if (b.edit && typeof b.edit === 'object') {
            // mijoz ma'lumotlari, izoh va summani tahrirlash (kim, qachon, nima — o.edits ga yoziladi)
            const e = b.edit, ch = [];
            const set = (label, cur, val, apply) => { if (val !== undefined && val !== cur) { ch.push(label); apply(val); } };
            if (e.name !== undefined && !str(e.name, 80)) return json({ error: 'Mijoz ismi kerak' }, 400);
            if (e.phone !== undefined && str(e.phone, 20).replace(/\D/g, '').length < 9) return json({ error: "Telefon noto'g'ri" }, 400);
            set('ism', o.customer.name, e.name === undefined ? undefined : str(e.name, 80), v => o.customer.name = v);
            set('telefon', o.customer.phone, e.phone === undefined ? undefined : str(e.phone, 20).replace(/[^\d+]/g, ''), v => o.customer.phone = v);
            set('manzil', o.customer.address || '', e.address === undefined ? undefined : str(e.address, 160), v => o.customer.address = v);
            set('izoh', o.note || '', e.note === undefined ? undefined : str(e.note, 400), v => o.note = v);
            if (e.priceUsd !== undefined) {
              const v = e.priceUsd === null || e.priceUsd === '' ? null : num(e.priceUsd, 0, 1e7);
              if (v === null && e.priceUsd !== null && e.priceUsd !== '') return json({ error: "Summa noto'g'ri" }, 400);
              set('summa', o.priceUsd == null ? null : o.priceUsd, v, x => o.priceUsd = x);
            }
            if (ch.length) { o.edits = o.edits || []; o.edits.push({ at: new Date().toISOString(), by: who.name, what: ch.join(', ') }); }
          }
          if (b.addPaid !== undefined) {
            // yangi to'lov qo'shish (manfiy — tuzatish/qaytarish); jami to'langan 0 dan kam bo'lmaydi
            const a = Math.round(Number(b.addPaid) * 100) / 100;
            if (!Number.isFinite(a) || a === 0 || Math.abs(a) > 1e7) return json({ error: "To'lov summasi noto'g'ri" }, 400);
            if ((o.paid || 0) + a < 0) return json({ error: "To'langan summa manfiy bo'lib qoladi" }, 400);
            o.payments = o.payments || [];
            o.payments.push({ at: new Date().toISOString(), amount: a, by: who.name, ...(b.som ? { som: num(b.som, -1e12, 1e12) } : {}) });
            o.paid = Math.round(((o.paid || 0) + a) * 100) / 100;
          }
          if (Number.isInteger(b.stage) && b.stage >= 0 && b.stage < STAGES.length && b.stage !== o.stage) {
            o.stage = b.stage; o.history.push({ stage: b.stage, at: new Date().toISOString(), by: who.name });
            await notify(env, `🔧 ${esc(o.no)} — <b>${esc(STAGES[b.stage])}</b>\n${esc(o.customer.name)}, ${esc(o.items[0].model)} × ${o.items[0].qty}\n👷 ${esc(who.name)}`);
            await notifyCustomer(env, o, `🚪 Buyurtma <b>${esc(o.no)}</b>: ${esc(STAGES[b.stage])}`);
          }
          if (typeof b.paid === 'number' && Number.isFinite(b.paid) && b.paid >= 0 && b.paid <= 1e7 && b.paid !== (o.paid || 0)) {
            b.paid = Math.round(b.paid * 100) / 100;
            // to'lovlar tarixi: dashboard'dagi "tushum" shundan hisoblanadi
            o.payments = o.payments || [];
            o.payments.push({ at: new Date().toISOString(), amount: Math.round((b.paid - (o.paid || 0)) * 100) / 100, by: who.name });
            o.paid = b.paid;
          }
          await env.DB.put(key, JSON.stringify(o));
          return json({ ok: true, order: forRole(o, who.role) });
        }
        // Zaxira nusxa: barcha ish ma'lumotlari (sessiyalar, kirish kodlari va maxfiy qiymatlarsiz)
        if (p === 'backup' && req.method === 'GET') {
          if (!rights(who.role).backup) return deny();
          const [orders, leads, staff] = await Promise.all([listAll(env, 'order:', false), listAll(env, 'lead:', false), listAll(env, 'staff:', false)]);
          const tgcust = {}; let cursor;
          do { const r = await env.DB.list({ prefix: 'tgcust:', cursor }); for (const k of r.keys) tgcust[k.name.slice(7)] = await env.DB.get(k.name); cursor = r.list_complete ? null : r.cursor; } while (cursor);
          await notify(env, `💾 Zaxira nusxa olindi: ${esc(who.name)} (${orders.length} buyurtma, ${leads.length} murojaat)`);
          return json({ app: 'madeira', version: 1, exportedAt: new Date().toISOString(), exportedBy: who.name, stages: STAGES, orders, leads, staff, telegramCustomers: tgcust, groupChat: await env.DB.get('cfg:chat') });
        }
        // prays: faqat administrator o'zgartiradi. Oldingi holat bir qadam orqaga saqlanadi.
        if (p === 'prices' && (req.method === 'PUT' || req.method === 'DELETE')) {
          if (!rights(who.role).settings) return deny();
          const old = await env.DB.get('cfg:prices');
          if (old) await env.DB.put('cfg:pricesPrev', old);
          if (req.method === 'DELETE') { await env.DB.delete('cfg:prices'); return json({ prices: null }); }
          const b = await req.json().catch(() => null), pr = cleanPrices(b && b.prices);
          if (!pr) return json({ error: "Prays noto'g'ri" }, 400);
          const v = { prices: pr, updated: new Date().toISOString(), by: who.name };
          await env.DB.put('cfg:prices', JSON.stringify(v));
          return json(v);
        }
        if (p === 'dashboard' && req.method === 'GET') {
          if (!rights(who.role).dashboard) return deny();
          const orders = await listAll(env, 'order:', true), leads = await listAll(env, 'lead:', true);
          const ordPhones = new Set(orders.map(o => phone9(o.customer.phone)));
          // murojaatlardan faqat statistika (telefonlarsiz)
          return json({ orders, leads: leads.map(l => ({ created: l.created, done: !!l.done, model: l.model || null, converted: ordPhones.has(phone9(l.phone)) })), stages: STAGES });
        }
        if ((p === 'leads' || p.startsWith('lead/')) && !rights(who.role).leads) return deny();
        if ((p === 'setup' || p === 'test' || p.startsWith('staff')) && !rights(who.role).settings) return deny();
        if (p === 'staff' && req.method === 'GET') {
          const list = await listAll(env, 'staff:', false);
          return json(list.map(s => ({ ...s, roleName: ROLES[s.role] })));
        }
        if (p === 'staff' && req.method === 'POST') {
          const b = await req.json(), p9 = phone9(b.phone);
          if (!p9 || !str(b.name, 60) || !ROLES[b.role]) return json({ error: "Ism, telefon va lavozim kerak" }, 400);
          const old = JSON.parse(await env.DB.get('staff:' + p9) || 'null');
          const s = { phone: '+998' + p9, name: str(b.name, 60), role: b.role, created: (old && old.created) || new Date().toISOString() };
          await env.DB.put('staff:' + p9, JSON.stringify(s));
          return json({ ok: true, staff: s });
        }
        if (p.startsWith('staff/') && req.method === 'DELETE') { await env.DB.delete('staff:' + phone9(decodeURIComponent(p.slice(6)))); return json({ ok: true }); }
        if (p === 'setup' && req.method === 'POST') {
          // Telegram'ga webhook manzilini aytamiz (tokenni server o'zi ishlatadi) va guruhni ulash kodini beramiz
          const r = await tg(env, 'setWebhook', { url: url.origin + '/tg/' + env.HOOK_PATH, allowed_updates: ['message', 'channel_post'] });
          await env.DB.delete('cfg:botname');
          const code = String(Math.floor(100000 + Math.random() * 900000));
          await env.DB.put('cfg:linkcode', code, { expirationTtl: 3600 });
          return json({ ok: (await r.json()).ok, bot: await botName(env), chat: !!(await env.DB.get('cfg:chat')), code });
        }
        if (p === 'test' && req.method === 'POST') { await notify(env, '🔔 Sinov xabari: MADEIRA serveri ishlayapti.'); return json({ ok: true, chat: !!(await env.DB.get('cfg:chat')) }); }
        // ---- CRM: mijozlar (telefon raqami bo'yicha bitta karta: murojaatlar + buyurtmalar + izohlar + holat) ----
        if (p === 'clients' || p.startsWith('client')) {
          if (!rights(who.role).leads) return deny();
          const money = rights(who.role).money;
          if (p === 'clients' && req.method === 'GET') {
            const [recs, leads, orders, staff] = await Promise.all([listAll(env, 'client:', true), listAll(env, 'lead:', true), listAll(env, 'order:', true), listAll(env, 'staff:', false)]);
            const map = {};
            const get = (p9, name, phone, at) => {
              const c = map[p9] || (map[p9] = { phone9: p9, phone: phone || '+998' + p9, name: name || '', created: at, lastAt: at, leads: 0, orders: 0, sumUsd: 0, paid: 0, lastModel: null, source: null });
              if (!c.name && name) c.name = name;
              if (at && (!c.created || at < c.created)) c.created = at;
              if (at && (!c.lastAt || at > c.lastAt)) c.lastAt = at;
              return c;
            };
            leads.forEach(l => { const p9 = phone9(l.phone); if (!p9) return; const c = get(p9, l.name, l.phone, l.created); c.leads++; c.leadOpen = c.leadOpen || !l.done; if (l.model && !c.lastModel) c.lastModel = l.model; c.source = c.source || 'sayt'; });
            orders.forEach(o => { const p9 = phone9(o.customer.phone); if (!p9) return; const c = get(p9, o.customer.name, o.customer.phone, o.created); c.orders++; c.sumUsd += +o.priceUsd || 0; c.paid += +o.paid || 0; if (!c.lastModel) c.lastModel = o.items[0].model; c.source = c.source || (o.source === 'ERP' ? 'ERP' : 'sayt'); });
            recs.forEach(r => { const c = get(r.phone9, r.name, r.phone, r.created); Object.assign(c, { name: r.name || c.name, status: r.status, manager: r.manager || null, nextAt: r.nextAt || null, nextNote: r.nextNote || '', address: r.address || '', source: r.source || c.source, notes: (r.notes || []).length, updated: r.updated }); if (r.updated && r.updated > c.lastAt) c.lastAt = r.updated; });
            const list = Object.values(map).map(c => {
              c.status = effStatus(c.status, c.orders, c.leadOpen);
              if (!money) { delete c.sumUsd; delete c.paid; } else c.debt = Math.max(0, Math.round((c.sumUsd - c.paid) * 100) / 100);
              return c;
            }).sort((a, b) => (a.lastAt < b.lastAt ? 1 : -1));
            const managers = staff.filter(s => ['admin', 'direktor', 'menejer'].includes(s.role)).map(s => s.name);
            if (who.owner && !managers.includes(who.name)) managers.unshift(who.name);
            return json({ clients: list, statuses: CRM_STATUS, managers, me: who.name });
          }
          if (p === 'client' && req.method === 'POST') {
            const b = await req.json().catch(() => ({})), p9 = phone9(b.phone);
            if (!p9 || !str(b.name, 80)) return json({ error: 'Ism va telefon (9 raqam) kerak' }, 400);
            const old = JSON.parse(await env.DB.get('client:' + p9) || 'null');
            if (old) return json({ error: 'Bu raqamli mijoz bor', phone9: p9 }, 409);
            const now = new Date().toISOString();
            const c = { phone9: p9, phone: '+998' + p9, name: str(b.name, 80), status: CRM_STATUS[b.status] ? b.status : 'yangi', source: str(b.source, 40) || "qo'lda", manager: str(b.manager, 60) || who.name, address: str(b.address, 160), created: now, updated: now, notes: [] };
            if (str(b.note, 1000)) c.notes.push({ at: now, by: who.name, kind: 'note', text: str(b.note, 1000) });
            await env.DB.put('client:' + p9, JSON.stringify(c));
            return json({ ok: true, client: c });
          }
          const p9 = phone9(decodeURIComponent(p.slice(7)));
          if (!p9) return json({ error: 'Telefon' }, 400);
          if (req.method === 'GET') {
            const [rec, leads, orders] = await Promise.all([env.DB.get('client:' + p9), listAll(env, 'lead:', true), listAll(env, 'order:', true)]);
            const r = JSON.parse(rec || 'null'), ls = leads.filter(l => phone9(l.phone) === p9), os = orders.filter(o => phone9(o.customer.phone) === p9).map(o => forRole(o, who.role));
            if (!r && !ls.length && !os.length) return json({ error: 'Topilmadi' }, 404);
            const base = r || { phone9: p9, phone: (os[0] && os[0].customer.phone) || (ls[0] && ls[0].phone) || '+998' + p9, name: (os[0] && os[0].customer.name) || (ls[0] && ls[0].name) || '', notes: [], address: (os[0] && os[0].customer.address) || '' };
            base.status = effStatus(r && r.status, os.length, ls.some(l => !l.done));
            if (!money) os.forEach(o => { delete o.priceUsd; delete o.paid; delete o.payments; });
            return json({ client: base, leads: ls, orders: os });
          }
          if (req.method === 'PUT') {
            const b = await req.json().catch(() => ({})), now = new Date().toISOString();
            let c = JSON.parse(await env.DB.get('client:' + p9) || 'null');
            if (!c) {
              // kartani birinchi marta saqlash: ism va telefonni murojaat yoki buyurtmadan olamiz
              const ls = (await listAll(env, 'lead:', true)).filter(l => phone9(l.phone) === p9), os = (await listAll(env, 'order:', true)).filter(o => phone9(o.customer.phone) === p9);
              c = { phone9: p9, phone: '+998' + p9, name: (os[0] && os[0].customer.name) || (ls[0] && ls[0].name) || '', source: ls.length ? 'sayt' : (os.length ? 'ERP' : "qo'lda"), created: (ls.concat(os).map(x => x.created).sort()[0]) || now, notes: [] };
              c.status = effStatus(null, os.length, ls.some(l => !l.done));
            }
            const log = (kind, text) => c.notes.push({ at: now, by: who.name, kind, text: str(text, 1000) });
            if (b.name !== undefined && str(b.name, 80)) c.name = str(b.name, 80);
            if (b.address !== undefined) c.address = str(b.address, 160);
            if (b.status !== undefined && CRM_STATUS[b.status] && b.status !== c.status) { log('status', `${CRM_STATUS[c.status] || c.status || '—'} → ${CRM_STATUS[b.status]}`); c.status = b.status; }
            if (b.manager !== undefined && str(b.manager, 60) !== (c.manager || '')) { c.manager = str(b.manager, 60); log('status', 'Menejer: ' + (c.manager || 'biriktirilmagan')); }
            if (b.nextAt !== undefined) { const d = b.nextAt ? new Date(b.nextAt) : null; c.nextAt = d && !isNaN(d) ? d.toISOString() : null; c.nextNote = str(b.nextNote, 200); }
            if (b.note && str(b.note.text, 1000)) log(['note', 'call', 'zamer', 'meet'].includes(b.note.kind) ? b.note.kind : 'note', b.note.text);
            if (c.notes.length > 300) c.notes = c.notes.slice(-300);
            c.updated = now;
            await env.DB.put('client:' + p9, JSON.stringify(c));
            return json({ ok: true, client: c });
          }
        }
        if (p === 'leads' && req.method === 'GET') return json(await listAll(env, 'lead:', true));
        if (p.startsWith('lead/') && req.method === 'PUT') {
          const id = decodeURIComponent(p.slice(5));
          const k = await findKey(env, 'lead:', ':' + id); if (!k) return json({ error: 'Topilmadi' }, 404);
          const l = JSON.parse(await env.DB.get(k)); l.done = !!(await req.json().catch(() => ({}))).done;
          await env.DB.put(k, JSON.stringify(l));
          return json({ ok: true });
        }
      }
      return json({ error: 'Not found' }, 404);
    } catch (e) {
      console.error(e && e.stack || e);
      return json({ error: 'Server xatosi' }, 500);
    }
  }
};

// ---- Telegram: guruhni ulash va mijoz raqamini tasdiqlash ----
async function onTelegram(env, u) {
  const m = u.message || u.channel_post; if (!m) return;
  const chat = m.chat, text = (m.text || '').trim(), priv = chat.type === 'private';
  const reply = (t, extra = {}) => tg(env, 'sendMessage', { chat_id: chat.id, text: t, parse_mode: 'HTML', ...extra });
  const contactKb = { reply_markup: { keyboard: [[{ text: '📱 Raqamni yuborish', request_contact: true }]], resize_keyboard: true, one_time_keyboard: true } };

  // Guruh: "/ulash 123456" — kod ERP'dagi "Botni ulash" tugmasidan olinadi
  if (!priv && /^\/ulash(@\w+)?\b/.test(text)) {
    const code = await env.DB.get('cfg:linkcode'), given = (text.split(/\s+/)[1] || '').trim();
    if (!code || given !== code) { await reply("Kod noto'g'ri yoki eskirgan. ERP → Narxlar → \"Botni ulash\" tugmasini bosib, chiqqan kodni yozing: /ulash KOD"); return; }
    await env.DB.put('cfg:chat', String(chat.id)); await env.DB.delete('cfg:linkcode');
    await reply('✅ MADEIRA buyurtmalari endi shu chatga keladi.');
    return;
  }
  if (!priv) return;

  // Shaxsiy chat: mijoz
  if (/^\/start\b/.test(text)) {
    const arg = text.split(/\s+/)[1] || '';
    if (arg.indexOf('login_') === 0) {
      const nonce = arg.slice(6), l = await env.DB.get('login:' + nonce);
      if (l) await env.DB.put('tglogin:' + m.from.id, nonce, { expirationTtl: 900 });
      else { await reply("Kirish havolasining muddati o'tgan. Saytda qaytadan \"Telegram orqali kirish\" ni bosing."); return; }
      if (JSON.parse(l).kind === 'staff') { await reply("MADEIRA <b>xodimlar paneli</b>ga kirish uchun pastdagi <b>📱 Raqamni yuborish</b> tugmasini bosing.", contactKb); return; }
    }
    await reply("Assalomu alaykum! MADEIRA kabinetiga kirish uchun pastdagi <b>📱 Raqamni yuborish</b> tugmasini bosing. Buyurtmangiz holati haqida shu yerga xabar beramiz.", contactKb);
    return;
  }
  if (m.contact) {
    if (m.contact.user_id !== m.from.id) { await reply("Iltimos, o'zingizning raqamingizni tugma orqali yuboring.", contactKb); return; }
    const p9 = phone9(m.contact.phone_number);
    if (!p9) { await reply("Raqamni aniqlab bo'lmadi."); return; }
    const nonce = await env.DB.get('tglogin:' + m.from.id);
    const lg = nonce && JSON.parse(await env.DB.get('login:' + nonce) || 'null');
    if (lg && lg.kind === 'staff') {
      await env.DB.delete('tglogin:' + m.from.id);
      const st = await env.DB.get('staff:' + p9);
      await env.DB.put('login:' + nonce, JSON.stringify(st ? { state: 'ok', kind: 'staff', phone9: p9 } : { state: 'denied', kind: 'staff' }), { expirationTtl: 900 });
      await reply(st ? '✅ Tasdiqlandi. Xodimlar paneliga qayting.' : "⛔ Bu raqam xodimlar ro'yxatida yo'q. Administratorga murojaat qiling.", { reply_markup: { remove_keyboard: true } });
      return;
    }
    await env.DB.put('tgcust:' + p9, String(chat.id));
    if (lg) {
      await env.DB.put('login:' + nonce, JSON.stringify({ state: 'ok', phone9: p9 }), { expirationTtl: 900 });
      await env.DB.delete('tglogin:' + m.from.id);
      await reply('✅ Raqamingiz tasdiqlandi. Saytga qayting — kabinet ochiladi.', { reply_markup: { remove_keyboard: true } });
    } else {
      await reply('✅ Raqamingiz saqlandi. Buyurtmangiz holati haqida shu yerga xabar beramiz.', { reply_markup: { remove_keyboard: true } });
    }
    return;
  }
  await reply("Kabinetga kirish uchun saytdagi \"Kabinet\" bo'limidan foydalaning yoki raqamingizni yuboring.", contactKb);
}

const ROLES = { admin: 'Administrator', direktor: 'Direktor', finansist: 'Finansist', buxgalter: 'Buxgalter', menejer: 'Menejer', usta: 'Sex ustasi' };
// Kim nimani qila oladi. dashboard — moliyaviy ko'rsatkichlar (faqat rahbariyat va moliya bo'limi)
const RIGHTS = {
  admin:     { dashboard: true,  leads: true,  money: true,  delete: true,  settings: true,  backup: true },
  direktor:  { dashboard: true,  leads: true,  money: true,  delete: true,  settings: false, backup: true },
  finansist: { dashboard: true,  leads: false, money: true,  delete: false, settings: false, backup: false },
  buxgalter: { dashboard: true,  leads: false, money: true,  delete: false, settings: false, backup: false },
  menejer:   { dashboard: false, leads: true,  money: true,  delete: false, settings: false, backup: false },
  usta:      { dashboard: false, leads: false, money: false, delete: false, settings: false, backup: false }
};
// Prays: faqat sonlar (yoki null — "yo'q") va qisqa nomlar; 3 qavatdan chuqur emas, 30 KB gacha
function cleanPrices(p) {
  if (!p || typeof p !== 'object' || Array.isArray(p) || JSON.stringify(p).length > 30000) return null;
  const num = v => v === null || v === '' ? null : (typeof v === 'number' && isFinite(v) && v >= 0 && v < 1e10 ? Math.round(v * 1e4) / 1e4 : undefined);
  const walk = (v, d) => {
    if (Array.isArray(v)) { if (d > 3 || v.length > 4) return undefined; const a = v.map(num); return a.some(x => x === undefined) ? undefined : a; }
    if (v && typeof v === 'object') {
      if (d > 3) return undefined;
      const o = {}; for (const k of Object.keys(v)) { if (k.length > 60) return undefined; const w = walk(v[k], d + 1); if (w === undefined) return undefined; o[k] = w; }
      return o;
    }
    return num(v);
  };
  const r = walk(p, 0);
  return r && typeof r === 'object' && typeof r.rate === 'number' && r.rate > 0 ? r : null;
}
// CRM voronkasi. Buyurtmasi bor mijoz kamida "Buyurtma" bosqichida ko'rinadi (rad etilganlar bundan mustasno).
const CRM_STATUS = { yangi: 'Yangi', aloqa: "Bog'lanildi", zamer: 'Zamer', taklif: 'Narx berildi', buyurtma: 'Buyurtma', rad: 'Rad etdi' };
const CRM_ORDER = ['yangi', 'aloqa', 'zamer', 'taklif', 'buyurtma'];
function effStatus(st, orders, leadOpen) {
  if (st === 'rad') return 'rad';
  const auto = orders ? 'buyurtma' : (leadOpen === false ? 'aloqa' : 'yangi');
  if (!CRM_STATUS[st]) return auto;
  return CRM_ORDER.indexOf(st) < CRM_ORDER.indexOf(auto) ? auto : st;
}
// Har kuni ertalab (cron) guruhga: bugun va o'tib ketgan "keyingi qadam"lar
async function crmDigest(env) {
  const recs = await listAll(env, 'client:', false), end = new Date(); end.setUTCHours(18, 59, 59, 999);   // Toshkent bo'yicha kun oxiri
  const due = recs.filter(c => c.nextAt && new Date(c.nextAt) <= end && c.status !== 'rad').sort((a, b) => (a.nextAt < b.nextAt ? -1 : 1));
  if (!due.length) return;
  const now = Date.now(), t = d => new Date(d).toLocaleString('ru-RU', { timeZone: 'Asia/Tashkent', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  const lines = due.slice(0, 40).map(c => `${new Date(c.nextAt) < now ? '🔴' : '🟡'} ${t(c.nextAt)} — <b>${esc(c.name || c.phone)}</b> ${esc(c.phone)}${c.nextNote ? ': ' + esc(c.nextNote) : ''}${c.manager ? ' · 👤 ' + esc(c.manager) : ''}`);
  await notify(env, `📋 <b>Bugungi CRM vazifalari</b> (${due.length} ta)\n` + lines.join('\n') + (due.length > 40 ? `\n…yana ${due.length - 40} ta` : ''));
}
function rights(role) { return RIGHTS[role] || RIGHTS.usta; }
async function staffAuth(env, req) {
  const key = req.headers.get('X-Admin-Key');
  if (key && env.ADMIN_KEY && key === env.ADMIN_KEY) return { role: 'admin', name: 'Egasi', owner: true };
  const t = str(req.headers.get('X-Staff'), 60); if (!t) return null;
  const p9 = await env.DB.get('ssess:' + t); if (!p9) return null;
  const s = JSON.parse(await env.DB.get('staff:' + p9) || 'null');   // xodim o'chirilsa, kirishi darhol yopiladi
  return s && ROLES[s.role] ? s : null;
}
// Sex ustasiga mijozning telefoni, manzili va pul ma'lumotlari ko'rsatilmaydi
function forRole(o, role) {
  if (role !== 'usta') return o;
  const { priceUsd, rate, paid, payments, edits, ...rest } = o;
  return { ...rest, customer: { name: o.customer.name } };
}

async function notifyCustomer(env, o, html) {
  const id = await env.DB.get('tgcust:' + phone9(o.customer.phone));
  if (id && env.BOT_TOKEN) await tg(env, 'sendMessage', { chat_id: id, text: html, parse_mode: 'HTML' });
}

// Mijozga ko'rsatiladigan qism (ichki izohlarsiz)
function publicOrder(o) {
  const it = o.items[0];
  return {
    no: o.no, created: o.created, stage: o.stage, history: o.history, paid: o.paid || 0, priceUsd: o.priceUsd, rate: o.rate,
    item: { col: it.col, model: it.model, color: it.color, finish: it.finish, glass: it.glass, w: it.w, h: it.h, qty: it.qty, leaves: it.leaves, install: it.install }
  };
}

function phone9(p) { const d = String(p || '').replace(/\D/g, ''); return d.length >= 9 ? d.slice(-9) : ''; }
function rnd(n) { const a = new Uint8Array(n); crypto.getRandomValues(a); return [...a].map(b => b.toString(16).padStart(2, '0')).join(''); }
async function botName(env) {
  let n = await env.DB.get('cfg:botname');
  if (!n) { const me = await (await tg(env, 'getMe', {})).json(); n = me.result && me.result.username; if (n) await env.DB.put('cfg:botname', n, { expirationTtl: 86400 }); }
  return n;
}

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
  // xodimlar paneli: admin.madeira.uz (ADMIN_URL), bo'lmasa asosiy saytdagi admin.html
  const admin = env.ADMIN_URL ? env.ADMIN_URL.replace(/\/$/, '') + '/' : env.SITE_URL ? env.SITE_URL.replace(/\/$/, '') + '/admin.html' : '';
  return `🆕 <b>Buyurtma ${esc(o.no)}</b>
👤 ${esc(o.customer.name)} — ${esc(o.customer.phone)}${o.customer.address ? '\n📍 ' + esc(o.customer.address) : ''}
🚪 №${esc(it.model)}${it.glass ? ' (oynali)' : ''}, ${it.qty} dona
Proyom ${it.w}×${it.h} mm, devor ${it.wall} mm${c.leafW ? `\nPolotno ${c.leafW}×${c.leafH} mm` : ''}
${it.leaves === 2 ? 'Ikki tabaqali, ' : ''}${it.swing === 'tashqari' ? 'tashqariga' : 'ichkariga'}, naves ${it.hingeSide === 'ong' ? "o'ngda" : 'chapda'}
${[it.finish && 'Qoplama: ' + it.finish, it.lock && 'Qulf: ' + it.lock, it.hinge && 'Naves: ' + it.hinge, it.install && "O'rnatish kerak"].filter(Boolean).map(esc).join('\n')}${som ? `\n💰 ${som.toLocaleString('ru-RU')} so'm` : ''}${o.note ? '\n💬 ' + esc(o.note) : ''}${admin ? `\n<a href="${admin}#${o.no}">ERP'da ochish</a>` : ''}`;
}

async function nextNo(env) {
  const d = new Date(Date.now() + 5 * 3600e3);   // Toshkent vaqti
  const ymd = d.toISOString().slice(2, 10).replace(/-/g, '');
  const key = 'seq:' + ymd;
  const n = (parseInt(await env.DB.get(key) || '0', 10) || 0) + 1;
  await env.DB.put(key, String(n), { expirationTtl: 3 * 86400 });
  let no = 'M-' + ymd + '-' + String(n).padStart(3, '0');
  // KV hisoblagichi atomar emas: raqam band bo'lsa (bir vaqtda ikki buyurtma), qo'shimcha belgi qo'shamiz
  while (await env.DB.get('order:' + no)) no = 'M-' + ymd + '-' + String(n).padStart(3, '0') + '-' + rnd(2).toUpperCase();
  return no;
}

// 1000 dan ortiq kalit bo'lsa ham sahifalab qidiradi
async function findKey(env, prefix, suffix) {
  let cursor;
  do {
    const r = await env.DB.list({ prefix, cursor });
    const k = r.keys.find(x => x.name.endsWith(suffix)); if (k) return k.name;
    cursor = r.list_complete ? null : r.cursor;
  } while (cursor);
  return null;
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

// Har bir amal turi uchun alohida hisob (bir ofisdagi mijozlar bir-birini to'sib qo'ymasin)
async function limited(env, req, bucket, max) {
  const ip = req.headers.get('CF-Connecting-IP') || 'x', key = 'rl:' + bucket + ':' + ip;
  const n = parseInt(await env.DB.get(key) || '0', 10);
  if (n >= max) return true;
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
