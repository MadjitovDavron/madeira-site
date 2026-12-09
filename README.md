# MADEIRA — sayt va ERP ning birinchi bosqichi

Statik sayt: serversiz ishlaydi, GitHub Pages yoki istalgan hostingga qo'yiladi.

## Nima bor

| Sahifa | Nima qiladi |
| --- | --- |
| `index.html` | Bosh sahifa, 4 kolleksiya (Prestij, Premium, Exclusive, Hi-Tech), 322 modelli katalog, o'lcham kiritilganda avtomatik chizma, buyurtma formasi |
| `admin.html` | **Xodimlar paneli** (saytda havolasi yo'q): sex bosqichlari, buyurtmalar, to'lovlar, murojaatlar, xodimlar, bot sozlamasi. Xodim Telegram raqami orqali kiradi; lavozimlar: administrator, direktor, finansist, buxgalter, menejer, sex ustasi. **Dashboard** (sotuv, tushum, qarzdorlik, bosqichlar, kolleksiyalar) faqat administrator, direktor, finansist va buxgalterga ko'rinadi. Egasi ADMIN_KEY paroli bilan ham kira oladi |
| `kabinet.html` | **Mijoz kabineti**: mijoz Telegram raqami orqali kirib, o'z buyurtmalari holatini ko'radi |
| `orders.html` | eski manzil, `admin.html` ga yo'naltiradi |

Konfigurator proyom o'lchamidan quyidagilarni hisoblaydi: polotno, korobka, nalichnik o'lchami, dobor eni va uzunligi, maydon. Narx = kv.m narxi × maydon × Markaziy bank kursi (cbu.uz dan avtomatik) + qo'shimchalar.

## Sozlash

- **Narxlar:** `js/config.js` → `prices`. `null` qolsa, sayt "narxni menejer hisoblaydi" deb yozadi. Joriy narxlarni `admin.html` → "Sozlamalar" bo'limida ko'rish mumkin.
- **O'lcham qoidalari** (zazorlar, korobka, nalichnik eni, ruxsat etilgan o'lchamlar): `js/config.js` → `rules`. Usta bilan tekshirib chiqish kerak.
- **Bosqichlar, ranglar, telefon, Instagram, Telegram:** `js/config.js`.
- **Katalog rasmlari:** `tools/crop-catalog.ps1` katalog PDF'laridan (`Exclusive/Hi tech/Premium/Prestij Madeira.pdf`) har bir modelni `assets/doors/<KOD>.jpg` ga qirqadi va `js/catalog.js` ni yaratadi. Katalogda takrorlangan kodlar `-2` qo'shimchasi bilan saqlangan (S017-2…S020-2, E025-2…E028-2, P121-2…P128-2).

## Kompyuterda ochish

```powershell
powershell -ExecutionPolicy Bypass -File tools/serve.ps1
```
Keyin brauzerda http://localhost:8080 ni oching.

## Hozircha cheklovlar

- Buyurtmalar faqat brauzer xotirasida (localStorage) saqlanadi. Mijoz bergan buyurtma menejer kompyuteriga hali bormaydi: mijoz uni Telegram orqali yuboradi yoki qo'ng'iroq qiladi.
- Keyingi bosqich: server (buyurtmalar bazasi), Telegram bot, 1C bilan almashish — rejada batafsil.

## Qo'shimcha sozlamalar (`js/config.js`)

- `priceGate` — `true` bo'lsa, mijoz narxni telefon qoldirgandan keyin ko'radi. Telefonlar ERP'dagi "Murojaatlar" bo'limiga tushadi.
- `stock` — omborda tayyor eshiklar, masalan `{ 'P045': 5 }`. Kartochkada "Omborda: 5" yozuvi chiqadi, katalogda "Omborda tayyor" filtri paydo bo'ladi.
- `promos` — aksiyalar, masalan `[{ code: 'P045', title: '-15%', until: '2027-01-31' }]`. Ro'yxat bo'sh bo'lsa, bo'lim ko'rinmaydi.
- `portfolio` — "Bizning ishlar" rasmlari (`assets/works/` papkasiga qo'yiladi).
- `showrooms` — filiallar ro'yxati. Har biriga manzil va xaritadagi koordinatalar (lat/lng) yoziladi.
- `hours`, `youtube`, `facebook` — ish vaqti va qo'shimcha tarmoqlar.

## QR yorliqlar

Xodimlar panelida (`admin.html`) buyurtmani oching va **"QR yorliq"** tugmasini bosing. Har bir eshikka bitta yorliq (100 × 70 mm) chiqadi, A4 varaqqa 2 × 4 tadan joylashadi. Yorliqdagi QR kod `admin.html#<buyurtma raqami>` havolasini ochadi. Panelga kirgan istalgan telefonda ishlaydi. QR kutubxonasi: `js/vendor/qrcode.js` (Kazuhiko Arase, MIT litsenziyasi).

## 3D ko'rinish

Konfiguratordagi **"🧊 3D ko'rinish"** tugmasi kiritilgan o'lchamlardan eshikning 3D modelini quradi: korobka, polotno (chizmadagi naqsh bilan), tanlangan eni bo'yicha profilli nalichnik (Hi-Tech'dan boshqa kolleksiyalarda karniz va tagliklar bilan), dobor, naveslar va ruchka. Eshik jihozlangan uy ichida turadi: bir tomonda koridor, bir tomonda xona. Eshikning ustiga bosilsa yoki "Eshikni ochish" tugmasi bosilsa, eshik ochiladi va yopiladi. Kod: `js/door3d.js`. three.js faqat tugma bosilganda yuklanadi (`js/vendor/three/`, MIT litsenziyasi). Sinov uchun `index.html?debug3d` ochilsa, `window.__d3` orqali sahnaga kirish mumkin.

## Zaxira nusxa

Xodimlar panelida (Dashboard bo'limi tepasida) **"💾 Zaxira nusxa → Yuklab olish"** tugmasi bor. Uni faqat administrator va direktor ko'radi. Bosilganda ikkita fayl yuklanadi:

- `madeira-zaxira-<sana>.xlsx` — o'qish uchun: buyurtmalar, to'lovlar, bosqichlar tarixi, murojaatlar va xodimlar alohida varaqlarda;
- `madeira-zaxira-<sana>.json` — to'liq nusxa (keyin tiklash uchun).

Sessiyalar, kirish kodlari va maxfiy qiymatlar nusxaga kirmaydi. Har safar Telegram guruhiga nusxani kim olgani haqida xabar boradi. Excel kutubxonasi: `js/vendor/xlsx/` (SheetJS 0.20.3, Apache-2.0).

## ERP qulayliklari
- **+ Yangi buyurtma** (menejer, buxgalter, finansist, direktor, administrator): telefon orqali yoki do'konga kelgan mijoz uchun buyurtma ERP'ning o'zida kiritiladi. Narx prays bo'yicha avtomatik hisoblanadi, uni o'zgartirish mumkin. Avans darhol yozilishi ham mumkin.
- **Murojaatdan buyurtma:** "Murojaatlar" jadvalidagi "+ Buyurtma" tugmasi mijoz ismi va telefonini formaga o'tkazadi. Saqlangach murojaat "bog'lanildi" deb belgilanadi va buyurtma raqami ko'rinadi.
- **To'lovlar:** buyurtma oynasida summa, to'langan va qoldiq ko'rinadi.
  - "To'lov qo'shish" $ yoki so'mda kiritiladi; so'm buyurtma kursida $ ga o'tkaziladi.
  - Xato to'lov manfiy summa bilan tuzatiladi.
  - Har bir to'lov kim va qachon kiritgani bilan saqlanadi.
- **Tahrirlash:** mijoz ismi, telefoni, manzili, izoh va summa o'zgartiriladi. Kim nimani o'zgartirgani tarixda qoladi.
- **Filtrlar:** "Buyurtmalar" ro'yxatida qidiruv (raqam, ism, telefon, model), bosqich, "kechikayotganlar" va "faqat qarzdorlar" filtrlari bor, jami qoldiq ham ko'rsatiladi.
- **O'chirilgan buyurtma** darhol yo'qolmaydi: serverda 90 kun `deleted:<raqam>` kaliti ostida saqlanadi va guruhga xabar boradi.
- **Sex ustasi** to'lovlar, summalar va mijoz telefonini ko'rmaydi. Bosqichni orqaga qaytarishda tasdiq so'raladi.
