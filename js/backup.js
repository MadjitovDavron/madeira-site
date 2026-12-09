// Zaxira nusxa: serverdagi barcha ish ma'lumotlarini kompyuterga yuklab olish.
// 1) JSON — to'liq nusxa (keyin tiklash uchun), 2) Excel — o'qish va hisob-kitob uchun.
(function () {
  let libP = null;
  const loadXlsx = () => libP || (libP = new Promise((ok, no) => {
    if (window.XLSX) return ok(window.XLSX);
    const s = document.createElement('script'); s.src = 'js/vendor/xlsx/xlsx.mini.min.js';
    s.onload = () => ok(window.XLSX); s.onerror = () => { libP = null; no(new Error('Excel kutubxonasi yuklanmadi')); };
    document.head.append(s);
  }));

  const save = (blob, name) => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
  const dt = iso => iso ? new Date(iso) : null;

  async function download(S, C) {
    const d = await S.api('admin/backup');
    const stamp = new Date(d.exportedAt).toISOString().slice(0, 16).replace(/[-:]/g, '').replace('T', '-');
    save(new Blob([JSON.stringify(d, null, 1)], { type: 'application/json' }), `madeira-zaxira-${stamp}.json`);

    const X = await loadXlsx();
    const st = i => (d.stages || C.stages)[i] || i;
    const colName = k => (C.collections[k] || {}).name || k;
    const orders = d.orders.map(o => {
      const it = o.items[0] || {}, usd = o.priceUsd == null ? null : +o.priceUsd, paid = +o.paid || 0;
      return {
        'Buyurtma': o.no, 'Sana': dt(o.created), 'Mijoz': o.customer.name, 'Telefon': o.customer.phone, 'Manzil': o.customer.address || '',
        'Kolleksiya': colName(it.col), 'Model': it.model, 'Rang': it.color, 'Qoplama': (C.finishes || {})[it.finish] || it.finish || '',
        'Oynali': it.glass ? 'ha' : "yo'q", 'Proyom eni, mm': it.w, 'Proyom bo\'yi, mm': it.h, 'Devor, mm': it.wall, 'Tabaqa': it.leaves,
        'Soni': it.qty, 'Nalichnik': it.nal ? `${it.nalType || ''} (${it.nal} tomon)` : "yo'q", 'Qulf': it.lock || '', 'Naves': it.hinge || '',
        "O'rnatish": it.install ? 'ha' : "yo'q", 'Bosqich': st(o.stage), 'Summa, $': usd, 'Kurs': o.rate || null,
        "Summa, so'm": usd != null && o.rate ? Math.round(usd * o.rate / 1000) * 1000 : null,
        "To'langan, $": paid, 'Qoldiq, $': usd == null ? null : Math.round((usd - paid) * 100) / 100, 'Manba': o.source || '', 'Izoh': o.note || ''
      };
    });
    const pays = d.orders.flatMap(o => (o.payments || []).map(p => ({ 'Buyurtma': o.no, 'Mijoz': o.customer.name, 'Sana': dt(p.at), 'Summa, $': p.amount, 'Kiritgan': p.by || '' })));
    const hist = d.orders.flatMap(o => (o.history || []).map(h => ({ 'Buyurtma': o.no, 'Bosqich': st(h.stage), 'Sana': dt(h.at), 'Kim': h.by || '' })));
    const leads = d.leads.map(l => ({ 'Sana': dt(l.created), 'Ism': l.name || '', 'Telefon': l.phone, 'Model': l.model || "qayta qo'ng'iroq", "Bog'lanildi": l.done ? 'ha' : "yo'q" }));
    const staff = d.staff.map(s => ({ 'Ism': s.name, 'Telefon': s.phone, 'Lavozim': s.role, "Qo'shilgan": dt(s.created) }));
    const info = [{ 'Nima': 'Yaratilgan vaqt', 'Qiymat': new Date(d.exportedAt) }, { 'Nima': 'Kim oldi', 'Qiymat': d.exportedBy },
      { 'Nima': 'Buyurtmalar', 'Qiymat': d.orders.length }, { 'Nima': 'Murojaatlar', 'Qiymat': d.leads.length }, { 'Nima': 'Xodimlar', 'Qiymat': d.staff.length },
      { 'Nima': 'Eslatma', 'Qiymat': "To'liq nusxa (tiklash uchun) shu fayl bilan birga yuklangan .json faylda." }];

    const wb = X.utils.book_new();
    const sheet = (rows, name, widths) => {
      const ws = X.utils.json_to_sheet(rows.length ? rows : [{ '—': "Ma'lumot yo'q" }], { cellDates: true, dateNF: 'dd.mm.yyyy hh:mm' });
      if (widths) ws['!cols'] = widths.map(w => ({ wch: w }));
      X.utils.book_append_sheet(wb, ws, name);
    };
    sheet(info, "Ma'lumot", [18, 60]);
    sheet(orders, 'Buyurtmalar', [15, 16, 18, 15, 24, 11, 8, 12, 16, 7, 9, 9, 9, 7, 6, 18, 16, 10, 9, 20, 10, 8, 13, 12, 10, 8, 24]);
    sheet(pays, "To'lovlar", [15, 18, 16, 10, 18]);
    sheet(hist, 'Bosqichlar tarixi', [15, 22, 16, 18]);
    sheet(leads, 'Murojaatlar', [16, 18, 15, 16, 11]);
    sheet(staff, 'Xodimlar', [20, 15, 12, 16]);
    X.writeFile(wb, `madeira-zaxira-${stamp}.xlsx`, { compression: true });
    return d;
  }

  window.MadeiraBackup = { download };
})();
