// Madeira sayti sozlamalari. Narxlarni shu yerda yoki "Buyurtmalar → Sozlamalar" sahifasida kiriting.
window.MADEIRA_CONFIG = {
  brand: 'MADEIRA',
  city: 'Samarqand',
  phone: '+998 90 921 83 33',
  phoneLink: 'tel:+998909218333',
  instagram: 'https://www.instagram.com/madeira_doors/',
  telegram: 'https://t.me/Madeira_doors',
  youtube: null, facebook: null,      // bo'lsa havolasini yozing

  // Buyurtma serveri (Cloudflare Worker, worker/ papkasi). null = buyurtmalar faqat brauzerda saqlanadi.
  apiUrl: 'https://madeira-api.madjitovdavronjon.workers.dev',
  siteUrl: 'https://madeira.uz',        // asosiy sayt (xodimlar paneli admin.madeira.uz dan rasmlarni shu yerdan oladi)
  hours: null,                        // ish vaqti, masalan "Du–Sha 9:00–18:00" (null = ko'rsatilmaydi)

  // Narxni ko'rish uchun mijoz telefon qoldiradi (muhtasham.uz dagi kabi). false = narx darhol ko'rinadi.
  priceGate: true,

  // Omborda tayyor eshiklar: { 'P045': 5, 'H014': 2 } — kartochkada "Omborda tayyor: 5" chiqadi
  stock: {},

  // Aksiyalar: [{ code: 'P045', title: '-15% chegirma', until: '2027-01-31' }] — bo'sh bo'lsa bo'lim yashiriladi
  promos: [],

  // Bizning ishlar (portfolio): [{ img: 'assets/works/1.jpg', title: 'Uy, Samarqand' }] — bo'sh bo'lsa yashiriladi
  portfolio: [],

  // Filiallar / showroomlar. lat/lng bo'lsa xarita aniq nuqtani ko'rsatadi, bo'lmasa nom bo'yicha qidiradi.
  showrooms: [
    { name: 'Fabrika va showroom', city: 'Samarqand', address: null, hours: null, lat: null, lng: null }
  ],

  collections: {
    E: { name: 'Prestij',   note: 'Klassik shpon, oynali va oynasiz modellar' },
    P: { name: 'Premium',   note: 'Klassik panelli, bir va ikki tabaqali, arkali eshiklar' },
    S: { name: 'Exclusive', note: "O'ymakor bezakli, patina va oltin rangli eshiklar" },
    H: { name: 'Hi-Tech',   note: 'Zamonaviy minimalistik, bo\'yalgan eshiklar' }
  },

  // Qoplama turlari (prays bo'yicha)
  finishes: {
    krashen:     "Bo'yalgan",
    shpon:       'Shpon / lak',
    shponOrex:   "Shpon / lak, yong'oq",
    rezina:      'Shpon / lak, rezinali',
    rezinaOrex:  "Shpon / lak, rezinali, yong'oq",
    naplyv:      'Shpon / lak, naplyv, rezinali',
    naplyvOrex:  "Shpon / lak, naplyv, rezinali, yong'oq"
  },

  // Narxlar — "Прайс" varag'idan (Самандар ака_вокзал (2).xlsx). null = yo'q: sayt "menejer hisoblaydi" deb yozadi.
  prices: {
    rate: 13000,               // prays kursi, so'm / $ (prays varag'idagi "Курс доллара")
    // Eshik, $ / kv.m (proyom maydoni bo'yicha): [ДГ — oynasiz, ДО — oynali]
    door: {
      E: { krashen: [95, 65.673], shpon: [64.52, 72.97], shponOrex: [64.52, 72.97], rezina: [67.8, 73.72], rezinaOrex: [67.8, 73.72], naplyv: [73.891, 79.82], naplyvOrex: [73.89, 79.82] },
      P: { krashen: [71.0586, 73.6695], shpon: [78.954, 81.855], shponOrex: [78.95, 81.86], rezina: [79.456, 82.606], rezinaOrex: [79.456, 82.606], naplyv: [85.554, 91.651], naplyvOrex: [85.554, 91.651] },
      S: { shpon: [84, 89], shponOrex: [88.2, 93.45], rezina: [88.2, 93.45], rezinaOrex: [92.61, 98.1225], naplyv: [92.4, 102.795], naplyvOrex: [97.02, 107.93475] },
      H: null                   // Hi-Tech praysda yo'q
    },
    glassM2: 11,               // oyna, $ / kv.m (ДО eshikka alohida; maydoni modelga bog'liq — menejer qo'shadi)
    obshivkaM2: 19,            // obshivka (dobor), $ / kv.m
    obshivkaOrexM2: 17.415,
    nalichnik: {               // $ / pogon metr
      'T-8 × 80': 3.0732, 'T-8 × 90': 3.0732, 'T-8 × 120': 4.6097, 'T-10 × 80': 2.5
    },
    nalichnikOrex: { 'T-8 × 80': 3.0732, 'T-8 × 90': 3.0732, 'T-8 × 120': 5, 'T-10 × 80': 2.5 },
    locks: {                   // qulf, so'm / dona
      'Bailemen (kichik)': 220000, 'Bailemen (o\'rta)': 240000, 'Bailemen (katta)': 280000,
      'Melloni (kichik)': 71500, 'Melloni (katta)': 200000,
      'Kolori (kichik)': 160000, 'Kolori (katta)': 240000,
      'Trodos (kichik)': 270000, 'Trodos (katta)': 475000
    },
    hinges: { 'Apek': 32000, 'Argent': 20000, 'Argent (burchak)': 25000, "G'alaba": 20000, 'Trodos': 35000 },  // naves, so'm / dona
    hingesPerLeaf: 3,
    shpingalet: 25000,         // so'm, ikki tabaqali eshikka
    install: { 1: 77000, 1.5: 99000, 2: 121000 },   // o'rnatish, so'm / eshik (tabaqa soni bo'yicha)
    installDobor: 33000,       // dobor o'rnatish, so'm / eshik
    nonStandardPct: 0          // nostandart o'lcham ustamasi, % (praysda yo'q)
  },

  // O'lcham qoidalari (mm). Usta bilan tekshirib, kerak bo'lsa o'zgartiring.
  rules: {
    mountGap: 15,        // proyom va korobka orasidagi montaj zazori (yon va tepa)
    frameWidth: 30,      // korobka profilining ko'rinadigan eni
    frameDepth: 75,      // korobka chuqurligi (devor qalinligidan kam bo'lsa dobor kerak)
    leafGapSide: 3, leafGapTop: 3, leafGapFloor: 10,
    nalichnikWidth: 70, nalichnikOverlap: 10,
    minW: 550, maxW: 1000, minW2: 1000, maxW2: 1900,   // bir / ikki tabaqali
    minH: 1800, maxH: 2600,
    stdW: [600, 700, 800, 900], stdH: 2000          // standart polotno o'lchamlari
  },

  // Ishlab chiqarish bosqichlari (ERP)
  stages: ['Qabul qilindi', 'Kesish', "Frezerlash / yig'ish", "Shpon yoki bo'yash", 'Pardozlash, lak', "Furnitura, qadoqlash", 'Tayyor (omborda)', 'Yetkazildi', "O'rnatildi"],

  colors: [
    { id: 'yongoq', name: "Yong'oq", hex: '#6b3f22' },
    { id: 'qora-yongoq', name: "To'q yong'oq", hex: '#3e2414' },
    { id: 'olcha', name: 'Olcha', hex: '#7a2a1c' },
    { id: 'dub', name: 'Dub (och)', hex: '#b48a5a' },
    { id: 'oq', name: 'Oq', hex: '#f4f1ea' },
    { id: 'krem', name: 'Krem / patina', hex: '#e9dcc0' },
    { id: 'kulrang', name: 'Kulrang', hex: '#8a8f94' },
    { id: 'antrasit', name: 'Antrasit', hex: '#34373b' },
    { id: 'kok', name: "Ko'k", hex: '#3f5a86' },
    { id: 'yashil', name: 'Zumrad', hex: '#1f5d52' }
  ]
};
