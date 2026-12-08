// Madeira sayti sozlamalari. Narxlarni shu yerda yoki "Buyurtmalar → Sozlamalar" sahifasida kiriting.
window.MADEIRA_CONFIG = {
  brand: 'MADEIRA',
  city: 'Samarqand',
  phone: '+998 90 921 83 33',
  phoneLink: 'tel:+998909218333',
  instagram: 'https://www.instagram.com/madeira_doors/',
  telegram: 'https://t.me/Madeira_doors',

  collections: {
    E: { name: 'Prestij',   note: 'Klassik shpon, oynali va oynasiz modellar' },
    P: { name: 'Premium',   note: 'Klassik panelli, bir va ikki tabaqali, arkali eshiklar' },
    S: { name: 'Exclusive', note: "O'ymakor bezakli, patina va oltin rangli eshiklar" },
    H: { name: 'Hi-Tech',   note: 'Zamonaviy minimalistik, bo\'yalgan eshiklar' }
  },

  // Narxlar (AQSH dollarida). null = hali kiritilmagan: sayt narx o'rniga "menejer hisoblaydi" deb yozadi.
  prices: {
    perM2: { E: null, P: null, S: null, H: null },  // 1 kv.m eshik (proyom o'lchami bo'yicha)
    glassPerDoor: null,         // oyna qo'shilsa, 1 eshikka
    nalichnikSet: null,         // nalichnik to'plami (bir tomon), 1 eshikka
    doborPerM: null,            // dobor, 1 pogon metr
    lock: null, handle: null, hinges: null,   // qulf, ruchka, naves (1 eshikka)
    install: null,              // o'rnatish, 1 eshikka
    nonStandardPct: 15          // nostandart o'lcham ustamasi, %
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
