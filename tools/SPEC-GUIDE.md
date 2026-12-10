# DOOR SPEC: qo'llanma (eshiklarni "koddan" chizish)

Har bir katalog modeli uchun polotno (eshik tabaqasi) ko'rinishini qisqa JSON-ga o'xshash obyekt bilan yozamiz.
Shu bitta yozuvdan ikkita ko'rinish chiqadi:

- **2D**: `DoorSpec.svg()` (js/door-spec.js). Konfigurator chizmasi (`MadeiraDoor.svg`), admin bosma varag'i, `leafSvg`.
- **3D**: `buildSpec()` (js/door3d-models.js). 3D ko'rinish (index.html dagi #d3Btn oynasi, konstruktor.html).

Rang **har doim** foydalanuvchi tanlagan `p.color` dan olinadi. `c` faqat katalogdagi asl rang: model tanlanganda shu rang avtomatik qo'yiladi va preview'da ishlatiladi.
Spec'i yo'q model eski usulda (foto) ko'rsatiladi. Foto ham tanlangan rangga bo'yaladi, lekin qo'pol chiqadi. Maqsad: 322 modelning hammasiga spec yozish.

## Fayllar: kim nimani tahrirlaydi

| Agent | Fayl | Modellar |
|---|---|---|
| 1 | `js/specs/E.js` | E001–E060 (va E0xx-2), Prestij |
| 2 | `js/specs/P1.js` | P001–P095 |
| 3 | `js/specs/P2.js` | P096–P178 va P1xx-2 |
| 4 | `js/specs/S.js` | S001–S036 (va S0xx-2), Exclusive |
| 5 | `js/specs/H.js` | H001–H032, Hi-Tech |

Faqat o'zingizning faylingizni tahrirlang. `door-spec.js`, `door3d-models.js`, `door.js` va `door3d.js` fayllariga tegmang.
Renderer'da xato topsangiz, uni hisobotda yozing. Kalitlar alfavit tartibida bo'lsin.
Fayl formati: `window.DOOR_SPECS = Object.assign(window.DOOR_SPECS || {}, { E001: {...}, ... });`

## Tekshirish (preview)

Lokal server (`tools/serve.ps1`, http://localhost:8080) yoki istalgan statik server kerak.

- `tools/spec-preview.html?models=E001,E002,E003`: har model uchun **foto (o'lchov to'ri bilan) | spec 2D | ustma-ust** (foto ustida 55% shaffof SVG).
- `tools/spec-preview.html?col=P&from=0&n=12`: kolleksiya bo'yicha ketma-ket.
- Qo'shimcha parametrlar: `&color=oq` (rangni tekshirish), `&glass=0|1`, `&h=380` (katak balandligi px), `&ov=0`, `&grid=0`.
- 3D: `tools/spec-preview.html?mode=3d&models=P007,S020`. Faqat polotno ko'rsatiladi, uch ko'rinishda: old, 3/4, orqa. Tepada mesh va uchburchak soni yoziladi.
- Sahifa tayyor bo'lganda `document.title === 'ready'` bo'ladi.

Headless PNG (Edge). Har safar yangi profil oling; fayl chiqmasa, qayta urinib ko'ring:
```
E="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
timeout 90 "$E" --headless=new --use-angle=swiftshader --enable-unsafe-swiftshader --hide-scrollbars \
  --user-data-dir="<scratch>/p$RANDOM" --virtual-time-budget=15000 --window-size=1900,900 \
  --screenshot="<scratch>/x.png" "http://localhost:8080/tools/spec-preview.html?models=E001,E002,E003,E004,E005,E006&h=380&z=$RANDOM"
```
`h=380` bo'lsa, bir qatorga taxminan 4 model sig'adi (1900 px). Har bir buyruq 2 daqiqadan qisqa bo'lsin.
Spec'ni JS sintaksisi bo'yicha tekshirish: `node --check js/specs/E.js`.

## Koordinatalar

- `x`: polotno **eni** ulushi, 0 = chap chet, 1 = o'ng chet. `y`: **bo'yi** ulushi, 0 = tepa, 1 = pastki chet.
- Model fotodagidek chiziladi: **ruchka CHAP tomonda** (x≈0). O'ng qo'l eshik va ikkinchi tabaqa uchun chizgich ko'zgu nusxani o'zi yasaydi.
- Polotno fotoning qaysi qismi ekani `LEAF_BOX` da berilgan (`[x0, x1, y0]` foto ulushlarida, pastki chet = rasm tagi):
  P `[.12,.885,.11]`, E `[.11,.89,.07]`, S `[.12,.885,.115]`, H `[.115,.885,.06]`.
  Preview'dagi "foto" ustuni aynan shu kesim. Undagi to'r har 0.1 da chizilgan, 0.5 chizig'i qalinroq.
  Shuning uchun koordinatani to'g'ridan to'rdan o'qing. Ko'p fotolarda LEAF_BOX ichkarida biroz nalichnik qoladi; chetlardagi 2–4% ga e'tibor bermang.
- O'lchamlar (`m`, `w`, `s`, `cr`, `b`, `bw`, `in`) polotno **eni** ulushida beriladi (0.8 m eshikda 0.01 ≈ 8 mm).
  `th` va `bh` (ark ko'tarilishi) polotno **bo'yi** ulushida.
- Ikki tabaqali foto (E018, E020, E022, P081–P096, P1xx-2, P175–P178): **bitta** tabaqani yozing, ya'ni fotodagi O'NG tabaqani. Uning ruchkasi markazda, ya'ni o'z chap chetida turadi. Ikkinchisi avtomatik ko'zgu qilinadi.

## Spec tuzilishi

```js
P007: { c: 'dub', grain: 'oak', a: 'gold', ma: 0, edge: null, kz: null, items: [ ...elementlar ] },
```
| Maydon | Ma'nosi |
|---|---|
| `c` | asl rang id: `yongoq`, `qora-yongoq`, `olcha`, `dub`, `oq`, `krem`, `kulrang`, `antrasit`, `kok`, `yashil` (js/config.js) |
| `grain` | `'oak'`: eman "sobor" naqshi bilan; aks holda oddiy tola. Bo'yoq ranglarida (oq, kulrang...) tola chizilmaydi |
| `a` | aksent metall: `gold` \| `silver` \| `bronze` \| `black` \| `chrome`. Berilsa, bezaklar (`orn`) shu metallda chiqadi |
| `ma` | `1`: barcha shtapiklar va raskladkalar aksent metallda (S kolleksiyasidagi tilla patina) |
| `edge` | `'alu'`: tepa va pastki chetda alyuminiy kromka (Hi-Tech) |
| `kz` | karniz: `'classic'`, `'gold'` (tilla chiziqli), `'none'` (karnizsiz va tagliksiz, zamonaviy). Standart: H uchun none, boshqalarga classic, S uchun gold |
| `like` | `'P121'`: boshqa model spec'idan nusxa olish (masalan, -2 variantlar). `items` bersangiz, ular almashtiriladi; `add: [...]` bersangiz, qo'shiladi |
| `items` | elementlar ro'yxati (pastdagi jadval) |

### Elementlar (`t`)

| `t` | Nima | Asosiy maydonlar |
|---|---|---|
| `panel` | shtapikli panel | shakl; `k`: `raised` (standart, qiya qirrali) \| `flat` (tekis) \| `none` (faqat shtapik); `m` shtapik eni (.035); `b` qiyalik eni (.035); `in` ichki ingichka chiziq (bead) chetdan masofasi; `pc` panel rangi siljishi (masalan -.1); `gx:1` (pastga qarang) |
| `glass` | oyna (teshik) | shakl; `g` turi; `m` (.03); `grid:[ustun,qator]`; `bars:[...]`; `bw` raskladka eni (.022); `bev:1` qirrasi qiya. ДГ (oynasiz) tanlansa, avtomatik yog'och panelga aylanadi |
| `mould` | faqat shtapik chizig'i (yopiq yoki ochiq yo'l) | shakl yoki `p`; `m` (.02); `in` |
| `groove` | frezalangan ariq (V-chiziq) | `l:[x0,y0,x1,y1, x0,y0,x1,y1...]` (bir nechta chiziq), yoki `p`, yoki shakl (kontur); `w` (.006) |
| `strip` | qo'yma tasma (metall yoki shisha) | `l` / `p` / shakl; `w` (.012); `mat`: `alu` \| `chrome` \| `gold` \| `bronze` \| `black` \| `glass` |
| `orn` | o'yma yoki quyma bezak | `k` turi, `x`, `y` (markaz), `s` (eni), `rot` (gradus), `fl:1` (vertikal ag'darish), `a:0\|1` (yog'och yoki metall) |

Hamma elementlar uchun yordamchilar:
- `mx: 1`: element va uning ko'zgu nusxasi (x → 1−x). Chap va o'ng juftliklar uchun.
- `rep: [n, dx, dy]`: n marta takrorlash, har safar (dx, dy) ga siljitib. Masalan, 4 ta bir xil oyna: `rep:[4,0,.12]`.
- `ma: 1` / `a: 1`: shu elementning shtapigi aksent metallda bo'ladi.

### Shakl maydonlari (panel, glass, mould, groove, strip)

- `box: [x0, y0, x1, y1]`: chegara to'rtburchagi.
- `sh`: `rect` (standart), `circle` (box ichiga sig'adigan eng katta doira), `oval`, `diamond`, `arch2` / `arch3` (yonma-yon 2 yoki 3 yarim aylana tepa).
- `top`: tepa chet shakli. `round` (yarim aylana; `th` berilmasa, haqiqiy yarim doira), `seg` (aylana segmenti, `th` ≈ .03), `gothic` (uchli), `bell` (yelkali ark, P007 kabi), `ogee` (S-simon "qalpoq"), `dip` (botiq: o'rtasi pastda), `wave` (to'lqin). `th`: ko'tarilish (bo'y ulushida).
- `bot`, `bh`: pastki chet uchun xuddi shunday, vertikal ko'zgu. `bot:'dip'` bo'lsa, o'rtasi tepaga botadi (medalon ostidagi o'yiq).
- `cn`: qolgan burchaklar shakli. `cut` (qiya kesik), `round`, `scoop` (ichkariga botiq chorak doira; klassik P panellar), `notch` (to'rtburchak o'yiq), `step` (pog'ona). `cr`: burchak o'lchami (.05).
- `p`: erkin yo'l, SVG path sintaksisida, polotno ulushlarida: `M L H V C S Q T A Z` (kichik harf = nisbiy). `Z` bilan tugasa, yopiq kontur.
  Bitta `p` da bir nechta `M` bo'lishi mumkin (groove/strip/mould uchun).
  Masalan, o'roqsimon oyna: `p: 'M .46 .035 C .22 .14 .09 .33 .09 .5 L .15 .5 C .17 .35 .27 .18 .48 .075 Z'`.

### Oyna turlari (`g`)
`clear` (shaffof, qirrasi qiya) · `frost` (matli, ДО bo'lmagan modelga standart) · `amber` (sariq-jigarrang "yomg'ir", E va P dagi eng keng tarqalgan tur) · `bronze` (to'q tonirovka) · `satin` (oq mat, ingichka chiziqli; Hi-Tech) · `pattern` (matli, oq gulli) · `stained` (rangli vitraj, P137–P150) · `black` (qora shisha) · `mirror` (oyna-ko'zgu).

### Raskladka (`grid`, `bars`)
- `grid: [3, 3]`: oyna konturi bo'yicha teng 3×3 bo'lish (kontur ichida kesiladi).
- `bars`: `[x0,y0,x1,y1]` chiziqlar va/yoki path satrlari (masalan, romb uchun `'M .5 .12 L .62 .17 L .5 .22 L .38 .17 Z'`). Hammasi avtomatik ravishda oyna ichiga kesiladi. Namuna: E036.

### Bezak turlari (`orn.k`)
`rosette` (gul) · `scrolls` (markazda gul va ikki yonga jingalaklar; P007 dagi panellar orasidagi bezak) · `scroll` (bitta jingalak, `d:1|-1` yo'nalishi) · `crest` (toj: yelpig'ich barglar va jingalaklar) · `corner` (burchak jingalagi; `q: 'tl'|'tr'|'bl'|'br'` qaysi burchakda turishi; `x,y` burchak nuqtasi) · `garland` (gorizontal novda va barglar) · `medallion` (halqa va rozetka) · `fleur` (lilya) · `ring` (yupqa halqa) · `stud` (bo'rtiq nuqta) · `carve` (to'rtburchak maydonni to'ldiruvchi o'yma naqsh; `box` beriladi, `x,y` = box markazi).
Rangi: spec'da `a` bo'lsa, metallda; aks holda eshik rangida o'yma. `a:0` bilan majburan yog'och rangida chiqariladi.

### ДО / ДГ (oyna bor yoki yo'q)
- Modelda `glass` elementlari bor va foydalanuvchi ДГ tanlasa, ular qiya qirrali yog'och panelga aylanadi.
- Modelda oyna yo'q va foydalanuvchi ДО tanlasa, `gx:1` belgilangan panel(lar) matli oynaga aylanadi. Belgi qo'yilmagan bo'lsa, eng yuqoridagi panel(lar) aylanadi.
  Shuning uchun oynasiz modellarda oyna qo'yilishi mumkin bo'lgan panelga `gx:1` qo'ying.
- Qaysi model katalogda oynali ekani `js/catalog-glass.js` da (MADEIRA_GLASS) yozilgan. Spec shunga mos bo'lsin: oynali modelda `glass` elementlari bo'lishi shart.

## Kolleksiyalar bo'yicha andozalar

**P (klassik/premium, 186)**: ko'pincha chetdan ~.1 ichkarida katta tashqi ramka bor:
`{ t:'mould', box:[.1,.035,.9,.95], top:'seg', th:.03, m:.03 }`.
Ichida egri bo'laklar bo'ladi: egri oynalarni `glass` + `p` (C-egrilar) va `mx:1` bilan, egri shtapik chiziqlarini `mould` + ochiq `p` bilan yozing.
Klassik panellar: `panel` + `cn:'scoop'` yoki `top:'seg'`/`'ogee'`. Oyna asosan `amber`. P001–P007: oq eman (`dub`, `grain:'oak'`), o'yma bezaklar bilan.
P169–P174 arkali polotnolar: polotnoning o'zi to'rtburchak qoladi, tepasini katta `mould top:'round'` bilan ko'rsating.

**E (Prestij, 64)**: tekis polotno, ustida erkin shaklli oyna bo'laklari (o'roq, to'lqin, tomchi, doira, kvadratchalar). Asosan `glass` + `p` + `g:'amber'` + `m:.02–.03`.
Mayda kvadrat oynalar uchun `rep` ishlating: `{ t:'glass', box:[.2,.1,.3,.15], g:'amber', rep:[6,0,.13] }`. Klassik panelli E (E004, E009, E052, E054): `panel`.

**S (Exclusive, 40)**: oq/krem (`oq`/`krem`) yoki to'q yog'och; tilla patina (`a:'gold'`, kerak bo'lsa `ma:1`). Panellar `k:'flat'`, `m:.02–.03`, `in:.05–.06` (ichki tilla chiziq).
Bezaklar: `crest` (panel tepasi va pasti), `corner` (burchaklar, `mx:1`), `garland`, `fleur`, `carve` (zich o'yma maydonlar: S011, S014, S017, S025). S034–S036 zamonaviy: `kz:'none'`, `strip mat:'gold'` diagonal chiziqlar bilan.

**H (Hi-Tech, 32)**: `kz` yozmang (H uchun standart none). Bo'yalgan ranglar (`oq`, `kulrang`, `antrasit`, `kok`, `yashil`). Ba'zilarida yog'och (H001–H006 `yongoq`).
Elementlar: `groove` (to'g'ri chiziqlar `l:[...]`, to'lqin va yoylar `p`), `strip mat:'alu'|'black'` (gorizontal qo'ymalar), oyna tasmalari (`glass` + `g:'satin'|'black'`).
Kerak bo'lsa `edge:'alu'`. Foto rangi ro'yxatda bo'lmasa (pushti H027, moviy H018), eng yaqin id ni tanlang.

## Maslahatlar va xatolar

- Bir yozuv o'rtacha **3–8 element** bo'lsin. Har bir chiziqni ko'chirish shart emas: asosiy siluet (panellar, oynalar, katta egri chiziqlar) va bezak joylari muhim.
- **Oyna konturlari** bir-biriga ham, polotno chetiga ham tegmasin va kesishmasin. Bu 3D da teshik bo'ladi, chetdan kamida .03 masofa qoldiring. Aks holda 3D tana triangulyatsiyasi buziladi.
- Oyna ustiga `panel` qo'ymang: 3D da panel teshikni yopib qo'yadi. Oyna atrofidagi ramkani `glass.m` beradi.
- Yo'l (`p`) kesishmasdan, bir aylanma bo'yicha yurishi kerak (o'zini kesib o'tgan kontur buziladi). Burchaklar haddan tashqari o'tkir bo'lmasin.
- Elementlar chizilish tartibi: panel/oyna → mould → groove → strip → orn. `items` ichidagi tartib faqat bir turdagi elementlar orasida ahamiyatga ega.
- Bezakni nosimmetrik joyga qo'ysangiz, `mx:1` ishlatishni unutmang. Markazdagi (`x:.5`) bezakka `mx` kerak emas.
- O'lchamni foto ustidagi to'rdan o'qing va natijani "ustma-ust" ustunida tekshiring: chiziqlar 1–2% ichida mos kelishi kerak.
- Telefon unumdorligi: `carve` va ko'p `orn` 3D da uchburchaklarni oshiradi. Bir eshikka 25 tadan ortiq bezak qo'ymang. 3D preview sarlavhasida uchburchak soni ko'rinadi, 60k dan oshmasin.
- `c` uchun fotodagi rangga eng yaqin id ni tanlang. Oq eman yoki och yog'och: `dub`. Qizg'ish: `olcha`. Venge yoki to'q: `qora-yongoq`.

## Namunalar (js/specs/*)
E004 (3 klassik panel) · E010 (erkin o'roq oynalar) · E036 (amber, romb raskladka) · E043 (3 doira) ·
P007 (bell ark, 3×3 grid, jingalak, burchak bezaklari) · P021 (oval naqshli oyna) · P022 (D oynalar, ochiq yoy shtapiklar) · P045 (segment arkli tekis panel) ·
S014 (carve, o'yma) · S020 (tilla shtapik, medalon, crest) · S031 (oq va tilla bezaklar) ·
H001 (satin oyna tasmalari, alu) · H006 (alu qo'ymalar) · H010 (gorizontal frezalar) · H011 (diagonal frezalar).
