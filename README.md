# MADEIRA — sayt va ERP ning birinchi bosqichi

Statik sayt: serversiz ishlaydi, GitHub Pages yoki istalgan hostingga qo'yiladi.

## Nima bor

| Sahifa | Nima qiladi |
| --- | --- |
| `index.html` | Bosh sahifa, 4 kolleksiya (Prestij, Premium, Exclusive, Hi-Tech), 322 modelli katalog, o'lcham kiritilganda avtomatik chizma, buyurtma formasi |
| `orders.html` | ERP namunasi: sex bosqichlari taxtasi (9 bosqich), buyurtmalar ro'yxati, avans, kechikayotganlar, narxlar sozlamasi |

Konfigurator proyom o'lchamidan quyidagilarni hisoblaydi: polotno, korobka, nalichnik o'lchami, dobor eni va uzunligi, maydon. Narx = kv.m narxi × maydon × Markaziy bank kursi (cbu.uz dan avtomatik) + qo'shimchalar.

## Sozlash

- **Narxlar:** `js/config.js` → `prices`. `null` qolsa, sayt "narxni menejer hisoblaydi" deb yozadi. Sinash uchun `orders.html` → "Narxlar" bo'limida ham kiritish mumkin (faqat shu brauzerga).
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

ERP'da (`orders.html`) buyurtmani oching va **"QR yorliq"** tugmasini bosing. Har bir eshikka bitta yorliq (100 × 70 mm) chiqadi, A4 varaqqa 2 × 4 tadan joylashadi. Yorliqdagi QR kod `orders.html#<buyurtma raqami>` havolasini ochadi. Bu havola buyurtma kiritilgan qurilmada ishlaydi; server ulangach, istalgan telefonda ishlaydi. QR kutubxonasi: `js/vendor/qrcode.js` (Kazuhiko Arase, MIT litsenziyasi).
