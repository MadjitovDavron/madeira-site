// DOOR SPEC: Premium P001–P095 — polotno ko'rinishi kod bilan (2D chizma + 3D). Sxema: tools/SPEC-GUIDE.md
// Koordinatalar polotno ulushlarida: x 0..1 (chapdan, ruchka CHAPDA — fotodagi kabi), y 0..1 (tepadan).
// Tekshirish: tools/spec-preview.html?models=P001,P002  (3D: &mode=3d)
// Bu faylni faqat shu kolleksiya agenti tahrirlaydi. Kalitlar alfavit tartibida.
window.DOOR_SPECS = Object.assign(window.DOOR_SPECS || {}, {
  // Yelkali arkli baland panel (tepada toj o'yma), o'rtada jingalak, pastda kesik burchakli panel
  P001: { c: 'dub', grain: 'oak', items: [
    { t: 'panel', box: [.14, .09, .86, .6], top: 'bell', th: .06, cn: 'cut', cr: .07, in: .06, gx: 1 },
    { t: 'orn', k: 'crest', x: .5, y: .15, s: .46 },
    { t: 'orn', k: 'corner', q: 'bl', x: .25, y: .565, s: .12, mx: 1 },
    { t: 'orn', k: 'scrolls', x: .5, y: .645, s: .6 },
    { t: 'panel', box: [.14, .685, .86, .915], cn: 'cut', cr: .08, in: .06 },
    { t: 'orn', k: 'corner', q: 'tl', x: .25, y: .725, s: .12, mx: 1 },
    { t: 'orn', k: 'corner', q: 'bl', x: .25, y: .875, s: .12, mx: 1 },
  ] },
  // Uchta to'g'ri burchakli panel: katta tepada, o'rtada jingalakli tor panel, pastda; burchaklarda o'yma
  P002: { c: 'dub', grain: 'oak', items: [
    { t: 'panel', box: [.14, .09, .86, .585], in: .06, gx: 1 },
    { t: 'orn', k: 'corner', q: 'tl', x: .23, y: .13, s: .13, mx: 1 },
    { t: 'orn', k: 'corner', q: 'bl', x: .23, y: .545, s: .13, mx: 1 },
    { t: 'panel', box: [.14, .6, .86, .665], in: .03 },
    { t: 'orn', k: 'scrolls', x: .5, y: .632, s: .5 },
    { t: 'panel', box: [.14, .69, .86, .915], in: .06 },
    { t: 'orn', k: 'corner', q: 'tl', x: .23, y: .73, s: .13, mx: 1 },
    { t: 'orn', k: 'corner', q: 'bl', x: .23, y: .875, s: .13, mx: 1 },
  ] },
  // Yelkali arkli shaffof oyna, o'rtada jingalak, pastda kesik burchakli panel
  P003: { c: 'dub', grain: 'oak', items: [
    { t: 'glass', box: [.18, .06, .82, .58], top: 'bell', th: .07, cn: 'cut', cr: .07, g: 'clear', bev: 1 },
    { t: 'orn', k: 'scrolls', x: .5, y: .645, s: .6 },
    { t: 'panel', box: [.14, .685, .86, .915], cn: 'cut', cr: .08, in: .06 },
    { t: 'orn', k: 'corner', q: 'tl', x: .25, y: .725, s: .12, mx: 1 },
    { t: 'orn', k: 'corner', q: 'bl', x: .25, y: .875, s: .12, mx: 1 },
  ] },
  // Bitta baland yelkali arkli panel, tepada toj, pastki burchaklarda o'yma
  P004: { c: 'dub', grain: 'oak', items: [
    { t: 'panel', box: [.14, .09, .86, .915], top: 'bell', th: .06, cn: 'cut', cr: .07, in: .06, gx: 1 },
    { t: 'orn', k: 'crest', x: .5, y: .15, s: .46 },
    { t: 'orn', k: 'corner', q: 'bl', x: .25, y: .875, s: .12, mx: 1 },
  ] },
  // 3×3 shaffof oyna, o'rtada jingalakli tor panel, pastda burchak o'ymali panel
  P005: { c: 'dub', grain: 'oak', items: [
    { t: 'glass', box: [.16, .095, .84, .5], g: 'clear', bev: 1, grid: [3, 3] },
    { t: 'panel', box: [.14, .555, .86, .66], in: .03 },
    { t: 'orn', k: 'scrolls', x: .5, y: .608, s: .5 },
    { t: 'panel', box: [.14, .69, .86, .915], in: .06 },
    { t: 'orn', k: 'corner', q: 'tl', x: .23, y: .73, s: .13, mx: 1 },
    { t: 'orn', k: 'corner', q: 'bl', x: .23, y: .875, s: .13, mx: 1 },
  ] },
  // Butun bo'y yelkali arkli oyna 3×6, pastki burchaklari kesik
  P006: { c: 'dub', grain: 'oak', items: [
    { t: 'glass', box: [.17, .095, .83, .915], top: 'bell', th: .06, cn: 'cut', cr: .07, g: 'clear', bev: 1, grid: [3, 6] },
  ] },
  // Yelkali arkli 3×3 oyna, o'yma jingalaklar, burchaklari kesik pastki panel + burchak bezaklari
  P007: { c: 'dub', grain: 'oak', items: [
    { t: 'glass', box: [.16, .065, .84, .585], top: 'bell', th: .07, cn: 'cut', cr: .07, g: 'clear', bev: 1, grid: [3, 3] },
    { t: 'orn', k: 'scrolls', x: .5, y: .655, s: .62 },
    { t: 'panel', box: [.16, .705, .84, .905], cn: 'cut', cr: .085, in: .06 },
    { t: 'orn', k: 'corner', q: 'tl', x: .28, y: .745, s: .13, mx: 1 },
    { t: 'orn', k: 'corner', q: 'bl', x: .28, y: .865, s: .13, mx: 1 },
  ] },
  // Egri panellar: tepada qiya yoy, chapda "D" panel, o'ngda o'rta panel, pastda yoyli panel
  P008: { c: 'yongoq', items: [
    { t: 'panel', p: 'M .13 .03 L .87 .03 L .87 .31 C .7 .29 .5 .2 .32 .12 C .24 .09 .17 .09 .13 .1 Z', m: .03 },
    { t: 'panel', p: 'M .14 .17 C .3 .17 .41 .24 .41 .34 L .41 .58 C .41 .68 .3 .76 .14 .79 Z', m: .03, gx: 1 },
    { t: 'panel', p: 'M .55 .34 C .65 .37 .77 .39 .87 .39 L .87 .55 C .76 .56 .64 .59 .55 .63 Z', m: .03 },
    { t: 'panel', p: 'M .13 .84 C .3 .78 .5 .67 .87 .64 L .87 .93 L .13 .93 Z', m: .03 },
  ] },
  // Ikki o'roqsimon va bitta linza shaklli amber oyna
  P009: { c: 'olcha', items: [
    { t: 'glass', g: 'amber', m: .025, p: 'M .87 .12 C .5 .13 .12 .26 .14 .42 C .15 .5 .22 .55 .3 .57 C .27 .48 .3 .38 .38 .3 C .5 .2 .7 .15 .87 .12 Z' },
    { t: 'glass', g: 'amber', m: .025, p: 'M .5 .29 C .38 .38 .37 .55 .5 .66 C .58 .55 .58 .38 .5 .29 Z' },
    { t: 'glass', g: 'amber', m: .025, p: 'M .72 .41 C .86 .48 .92 .58 .85 .67 C .75 .78 .4 .82 .13 .82 C .4 .74 .62 .68 .68 .6 C .72 .54 .73 .47 .72 .41 Z' },
  ] },
  // Chapda "U" oyna, o'ngda "J" shaklli katta oyna, tepada kichik panel, pastda yoyli panel
  P010: { c: 'yongoq', items: [
    { t: 'glass', g: 'amber', m: .03, p: 'M .14 .07 C .14 .05 .16 .04 .19 .04 L .41 .04 L .41 .45 C .41 .52 .35 .56 .27 .56 C .19 .56 .14 .5 .14 .42 Z' },
    { t: 'panel', box: [.53, .035, .87, .17], m: .03 },
    { t: 'glass', g: 'amber', m: .03, p: 'M .55 .22 L .87 .22 L .87 .45 C .87 .62 .6 .7 .14 .72 L .14 .62 C .4 .6 .55 .55 .55 .45 Z' },
    { t: 'panel', p: 'M .14 .8 C .5 .78 .8 .7 .87 .62 L .87 .93 L .14 .93 Z', m: .03 },
  ] },
  // Ikki yoysimon amber oyna-tasma va ikki kichik uchburchak oyna (diagonal kompozitsiya)
  P011: { c: 'yongoq', items: [
    { t: 'glass', g: 'amber', m: .025, p: 'M .85 .045 L .58 .09 L .73 .17 Z' },
    { t: 'glass', g: 'amber', m: .025, p: 'M .48 .12 C .78 .25 .9 .5 .54 .78 C .7 .55 .64 .33 .37 .2 Z' },
    { t: 'glass', g: 'amber', m: .025, p: 'M .27 .25 C .1 .4 .1 .62 .45 .8 C .3 .64 .27 .45 .33 .33 Z' },
    { t: 'glass', g: 'amber', m: .025, p: 'M .13 .83 L .25 .79 L .38 .86 L .13 .92 Z' },
  ] },
  // "Vaza": tepada qavariq yonli katta panel, pastda botiq yonli panel
  P012: { c: 'olcha', items: [
    { t: 'panel', p: 'M .2 .03 L .8 .03 L .86 .17 C .88 .35 .8 .5 .74 .6 L .26 .6 C .2 .5 .12 .35 .14 .17 Z', m: .03, gx: 1 },
    { t: 'panel', p: 'M .34 .65 L .67 .65 C .67 .8 .76 .88 .87 .93 L .14 .93 C .25 .88 .34 .8 .34 .65 Z', m: .03 },
  ] },
  // Bitta baland panel: tepasi va pasti segment ark
  P013: { c: 'yongoq', items: [
    { t: 'panel', box: [.12, .03, .88, .93], top: 'seg', th: .025, bot: 'seg', bh: .025, m: .03, gx: 1 },
  ] },
  // S-simon egri tasma bilan bo'lingan ikki panel
  P014: { c: 'yongoq', items: [
    { t: 'panel', p: 'M .13 .03 L .87 .03 L .87 .92 L .8 .92 C .74 .78 .64 .62 .46 .56 C .36 .53 .24 .52 .13 .52 Z', m: .03, gx: 1 },
    { t: 'panel', p: 'M .13 .59 C .3 .6 .46 .68 .56 .79 C .62 .86 .66 .9 .68 .92 L .13 .92 Z', m: .03 },
  ] },
  // Ikki ustunli panellar, o'rtada oval medalyon (panellar oval atrofida o'yilgan)
  P015: { c: 'yongoq', items: [
    { t: 'panel', p: 'M .13 .03 L .44 .03 L .44 .5 C .3 .505 .2 .515 .17 .535 L .13 .535 Z', m: .03, mx: 1, gx: 1 },
    { t: 'panel', p: 'M .13 .635 L .17 .635 C .2 .655 .3 .665 .44 .67 L .44 .93 L .13 .93 Z', m: .03, mx: 1 },
    { t: 'panel', sh: 'oval', box: [.25, .545, .75, .625], m: .03 },
  ] },
  // Ikki ustun: chapda egri yoylar bilan 3 bo'lak, o'ngda 2 bo'lak
  P016: { c: 'olcha', items: [
    { t: 'panel', p: 'M .12 .03 L .43 .03 L .43 .38 C .3 .35 .18 .3 .12 .26 Z', m: .03, gx: 1 },
    { t: 'panel', p: 'M .12 .36 C .22 .41 .33 .44 .43 .46 L .43 .58 C .33 .62 .2 .67 .12 .71 Z', m: .03 },
    { t: 'panel', p: 'M .12 .78 C .22 .74 .33 .71 .43 .69 L .43 .93 L .12 .93 Z', m: .03 },
    { t: 'panel', p: 'M .54 .03 L .87 .03 L .87 .45 C .77 .43 .65 .42 .54 .42 Z', m: .03, gx: 1 },
    { t: 'panel', p: 'M .54 .47 C .65 .47 .77 .48 .87 .5 L .87 .93 L .54 .93 Z', m: .03 },
  ] },
  // Katta tepa panel S-egri bilan kesilgan, pastda ikki egri panel
  P017: { c: 'olcha', items: [
    { t: 'panel', p: 'M .12 .03 L .88 .03 L .88 .5 C .72 .52 .62 .57 .52 .62 C .4 .68 .26 .69 .12 .69 Z', m: .03, gx: 1 },
    { t: 'panel', p: 'M .12 .76 C .25 .75 .35 .73 .45 .71 L .45 .93 L .12 .93 Z', m: .03 },
    { t: 'panel', p: 'M .6 .73 C .68 .62 .78 .57 .88 .56 L .88 .93 L .6 .93 Z', m: .03 },
  ] },
  // Ogee tepali katta panel, o'rtada tor panel, pastda burchaklari botiq panel
  P018: { c: 'olcha', items: [
    { t: 'panel', box: [.12, .025, .88, .5], top: 'ogee', th: .075, m: .03, gx: 1 },
    { t: 'panel', box: [.12, .555, .88, .66], m: .03 },
    { t: 'panel', box: [.12, .71, .88, .93], cn: 'scoop', cr: .04, m: .03 },
  ] },
  // Markazda romb, atrofida diagonal kesilgan to'rt panel
  P019: { c: 'olcha', items: [
    { t: 'panel', p: 'M .12 .03 L .43 .03 L .43 .39 L .12 .56 Z', m: .03, mx: 1, gx: 1 },
    { t: 'panel', sh: 'diamond', box: [.22, .48, .78, .7], m: .03 },
    { t: 'panel', p: 'M .12 .62 L .43 .79 L .43 .93 L .12 .93 Z', m: .03, mx: 1 },
  ] },
  // Ogee tepali ramka ichida oval amber oyna, pastda ikki panel
  P020: { c: 'yongoq', items: [
    { t: 'mould', box: [.12, .025, .88, .6], top: 'ogee', th: .045, bot: 'seg', bh: .025, m: .035 },
    { t: 'glass', sh: 'oval', box: [.26, .08, .74, .56], g: 'amber', m: .03 },
    { t: 'panel', box: [.13, .665, .44, .93], top: 'seg', th: .015, m: .03, mx: 1 },
  ] },
  // Oval naqshli oyna, atrofida oval hoshiya va tashqi ramka
  P021: { c: 'yongoq', items: [
    { t: 'mould', box: [.1, .035, .9, .95], top: 'seg', th: .03, m: .03 },
    { t: 'mould', sh: 'oval', box: [.12, .16, .88, .83], m: .04 },
    { t: 'glass', sh: 'oval', box: [.27, .22, .73, .74], g: 'pattern', m: .035 },
  ] },
  // Ikki "D" shaklli oyna (mx — ko'zgu juftligi), tepada yoy shtapik
  P022: { c: 'yongoq', items: [
    { t: 'mould', box: [.1, .035, .9, .95], top: 'seg', th: .04, m: .03 },
    { t: 'mould', p: 'M .1 .135 Q .5 .02 .9 .135', m: .03 },
    { t: 'glass', g: 'amber', p: 'M .16 .15 C .3 .15 .41 .3 .41 .47 C .41 .64 .3 .8 .16 .8 Z', mx: 1 },
    { t: 'mould', p: 'M .1 .86 Q .5 .8 .9 .86', m: .025 },
  ] },
  // Ochiq uchburchakli tepa, ikki qiya yon panel, pastki trapetsiya panel
  P023: { c: 'olcha', items: [
    { t: 'panel', p: 'M .12 .03 L .88 .03 L .88 .11 L .5 .2 L .12 .11 Z', m: .03 },
    { t: 'panel', p: 'M .12 .19 L .4 .27 L .4 .64 L .12 .73 Z', m: .03, mx: 1, gx: 1 },
    { t: 'panel', p: 'M .12 .81 L .5 .71 L .88 .81 L .88 .93 L .12 .93 Z', m: .03 },
  ] },
  // Katta oval panel, atrofida oval shtapik; tepada va pastda yoyli panellar
  P024: { c: 'yongoq', items: [
    { t: 'panel', p: 'M .12 .03 L .88 .03 L .88 .19 C .76 .11 .62 .08 .5 .08 C .38 .08 .24 .11 .12 .19 Z', m: .03 },
    { t: 'mould', sh: 'oval', box: [.11, .1, .89, .82], m: .03 },
    { t: 'panel', sh: 'oval', box: [.16, .18, .84, .745], m: .035, gx: 1 },
    { t: 'panel', p: 'M .12 .74 C .24 .82 .38 .845 .5 .845 C .62 .845 .76 .82 .88 .74 L .88 .93 L .12 .93 Z', m: .03 },
  ] },
  // Klassik 5 panel: tepada ikki baland, o'rtada keng, pastda ikki
  P025: { c: 'olcha', items: [
    { t: 'panel', box: [.12, .03, .42, .48], m: .03, mx: 1, gx: 1 },
    { t: 'panel', box: [.12, .535, .88, .645], m: .03 },
    { t: 'panel', box: [.12, .705, .42, .93], m: .03, mx: 1 },
  ] },
  // Ikki baland yarim doira tepali amber oyna, pastda ikki panel
  P026: { c: 'olcha', items: [
    { t: 'glass', box: [.13, .035, .41, .62], top: 'round', g: 'amber', m: .03, mx: 1 },
    { t: 'panel', box: [.12, .675, .42, .93], m: .03, mx: 1 },
  ] },
  // Chap ustun: kichik panel, uzun amber oyna, kichik panel
  P027: { c: 'yongoq', items: [
    { t: 'panel', box: [.12, .025, .43, .14], m: .03 },
    { t: 'glass', box: [.12, .2, .43, .74], g: 'amber', m: .03 },
    { t: 'panel', box: [.12, .8, .43, .93], m: .03 },
  ] },
  // Chapda butun bo'y amber oyna, o'ngda uchta panel
  P028: { c: 'yongoq', items: [
    { t: 'glass', box: [.13, .035, .42, .925], g: 'amber', m: .03 },
    { t: 'panel', box: [.56, .025, .88, .14], m: .03 },
    { t: 'panel', box: [.56, .2, .88, .63], m: .03 },
    { t: 'panel', box: [.56, .69, .88, .93], m: .03 },
  ] },
  // Tepa panel va pastki panel o'rtasida oval medalyon (oval shtapik)
  P029: { c: 'yongoq', items: [
    { t: 'panel', box: [.12, .025, .88, .48], bot: 'dip', bh: .025, m: .03, gx: 1 },
    { t: 'mould', p: 'M .12 .505 Q .5 .37 .88 .505', m: .03 },
    { t: 'mould', p: 'M .12 .655 Q .5 .79 .88 .655', m: .03 },
    { t: 'panel', sh: 'oval', box: [.14, .5, .86, .665], m: .03 },
    { t: 'panel', box: [.12, .71, .88, .93], top: 'dip', th: .02, m: .03 },
  ] },
  // To'rt panel: tepada ikki baland, pastda ikki
  P030: { c: 'yongoq', items: [
    { t: 'panel', box: [.12, .025, .43, .62], m: .03, mx: 1, gx: 1 },
    { t: 'panel', box: [.12, .67, .43, .93], m: .03, mx: 1 },
  ] },
  // Ikki butun bo'y tor panel
  P031: { c: 'yongoq', items: [
    { t: 'panel', box: [.12, .025, .42, .925], m: .03, mx: 1, gx: 1 },
  ] },
  // P028 bilan bir xil
  P032: { like: 'P028' },
  // Uch gorizontal panel: tepada past, o'rtada katta, pastda past
  P033: { c: 'yongoq', items: [
    { t: 'panel', box: [.12, .025, .88, .195], m: .03, gx: 1 },
    { t: 'panel', box: [.12, .245, .88, .705], m: .03 },
    { t: 'panel', box: [.12, .76, .88, .93], m: .03 },
  ] },
  // Olti panel: ikki ustunda baland, kichik, o'rta
  P034: { c: 'yongoq', items: [
    { t: 'panel', box: [.12, .025, .43, .47], m: .03, mx: 1, gx: 1 },
    { t: 'panel', box: [.12, .52, .43, .65], m: .03, mx: 1 },
    { t: 'panel', box: [.12, .7, .43, .93], m: .03, mx: 1 },
  ] },
  // Uch gorizontal panel: katta tepa, ikki pastki
  P035: { c: 'qora-yongoq', items: [
    { t: 'panel', box: [.12, .025, .88, .48], m: .03, gx: 1 },
    { t: 'panel', box: [.12, .53, .88, .68], m: .03 },
    { t: 'panel', box: [.12, .725, .88, .925], m: .03 },
  ] },
  // Ikki gorizontal panel: katta tepa, pastki
  P036: { c: 'yongoq', items: [
    { t: 'panel', box: [.12, .025, .88, .61], m: .03, gx: 1 },
    { t: 'panel', box: [.12, .67, .88, .93], m: .03 },
  ] },
  // Bitta butun bo'y panel
  P037: { c: 'yongoq', items: [
    { t: 'panel', box: [.12, .025, .88, .925], m: .03, gx: 1 },
  ] },
  // Olti panel: ikki ustunda kichik, baland, o'rta
  P038: { c: 'qora-yongoq', items: [
    { t: 'panel', box: [.12, .025, .43, .15], m: .03, mx: 1, gx: 1 },
    { t: 'panel', box: [.12, .2, .43, .63], m: .03, mx: 1 },
    { t: 'panel', box: [.12, .68, .43, .93], m: .03, mx: 1 },
  ] },
  // Olti panel: ikki ustunda kichik, juda baland, kichik
  P039: { c: 'olcha', items: [
    { t: 'panel', box: [.12, .025, .43, .15], m: .03, mx: 1, gx: 1 },
    { t: 'panel', box: [.12, .2, .43, .75], m: .03, mx: 1 },
    { t: 'panel', box: [.12, .8, .43, .93], m: .03, mx: 1 },
  ] },
  // To'rt panel, burchaklari botiq (scoop)
  P040: { c: 'qora-yongoq', items: [
    { t: 'panel', box: [.12, .02, .43, .62], cn: 'scoop', cr: .06, m: .03, mx: 1, gx: 1 },
    { t: 'panel', box: [.12, .67, .43, .93], cn: 'scoop', cr: .06, m: .03, mx: 1 },
  ] },
  // Uchta kvadrat panel, har birida X frezali chiziq
  P041: { c: 'yongoq', items: [
    { t: 'panel', box: [.18, .045, .82, .28], k: 'flat', m: .03, rep: [3, 0, .32], gx: 1 },
    { t: 'groove', l: [.26, .075, .74, .25, .74, .075, .26, .25], rep: [3, 0, .32] },
  ] },
  // Katta ramka ichida uchta botiq romb (bo'rtma)
  P042: { c: 'qora-yongoq', items: [
    { t: 'mould', box: [.12, .025, .88, .925], m: .03 },
    { t: 'panel', p: 'M .5 .145 Q .54 .205 .69 .22 Q .54 .235 .5 .295 Q .46 .235 .31 .22 Q .46 .205 .5 .145 Z', m: .03, rep: [3, 0, .25], gx: 1 },
  ] },
  // Yelkali tepali, to'lqinli pastli katta panel; pastda botiq tepali panel
  P043: { c: 'yongoq', items: [
    { t: 'panel', box: [.12, .02, .88, .6], top: 'bell', th: .05, bot: 'wave', bh: .03, m: .03, gx: 1 },
    { t: 'panel', box: [.12, .71, .88, .93], top: 'dip', th: .02, m: .03 },
  ] },
  // Beshta gorizontal panel
  P044: { c: 'qora-yongoq', items: [
    { t: 'panel', box: [.12, .02, .88, .16], m: .03, rep: [5, 0, .1925], gx: 1 },
  ] },
  // Bitta katta segment-arkli tekis panel
  P045: { c: 'yongoq', items: [
    { t: 'panel', box: [.13, .035, .87, .935], top: 'seg', th: .035, k: 'flat', m: .035, gx: 1 },
  ] },
  // Yelkali tepali katta panel (pasti botiq), pastda yelkali tepali panel
  P046: { c: 'yongoq', items: [
    { t: 'panel', box: [.12, .025, .88, .635], top: 'bell', th: .05, bot: 'dip', bh: .025, m: .03, gx: 1 },
    { t: 'panel', box: [.12, .665, .88, .93], top: 'bell', th: .05, m: .03 },
  ] },
  // Ikki panel, tepasi va pasti segment ark
  P047: { c: 'olcha', items: [
    { t: 'panel', box: [.12, .025, .88, .625], top: 'seg', th: .025, bot: 'seg', bh: .025, m: .03, gx: 1 },
    { t: 'panel', box: [.12, .665, .88, .93], top: 'seg', th: .02, bot: 'seg', bh: .02, m: .03 },
  ] },
  // Yelkali tepali katta panel va pastki to'g'ri panel
  P048: { c: 'yongoq', items: [
    { t: 'panel', box: [.12, .025, .88, .62], top: 'bell', th: .05, m: .03, gx: 1 },
    { t: 'panel', box: [.12, .67, .88, .93], m: .03 },
  ] },
  // Metall shtapikli ramkalar, markazda doira medalyon va lilya bezagi
  P049: { c: 'yongoq', a: 'silver', items: [
    { t: 'mould', box: [.11, .025, .88, .6], top: 'bell', th: .05, m: .025, a: 1 },
    { t: 'mould', box: [.11, .645, .88, .93], m: .025, a: 1 },
    { t: 'panel', sh: 'circle', box: [.12, .47, .88, .78], k: 'flat', pc: -.25, m: .01 },
    { t: 'mould', sh: 'circle', box: [.12, .49, .88, .76], m: .025, a: 1 },
    { t: 'orn', k: 'fleur', x: .5, y: .625, s: .38 },
  ] },
  // Ogee tepali katta panel, pastda ogee tepali panel
  P050: { c: 'yongoq', items: [
    { t: 'panel', box: [.12, .025, .88, .6], top: 'ogee', th: .05, bot: 'dip', bh: .015, m: .03, gx: 1 },
    { t: 'panel', box: [.12, .67, .88, .93], top: 'ogee', th: .04, m: .03 },
  ] },
  // Yelkali tepali panel (pasti botiq), pastda yelkali tepali panel
  P051: { c: 'yongoq', items: [
    { t: 'panel', box: [.12, .025, .88, .62], top: 'bell', th: .05, bot: 'dip', bh: .03, m: .03, gx: 1 },
    { t: 'panel', box: [.12, .65, .88, .93], top: 'bell', th: .045, m: .03 },
  ] },
  // Ogee tepali katta panel (pasti botiq) va ogee tepali pastki panel
  P052: { c: 'yongoq', items: [
    { t: 'panel', box: [.12, .025, .88, .62], top: 'ogee', th: .035, bot: 'dip', bh: .025, m: .03, gx: 1 },
    { t: 'panel', box: [.12, .665, .88, .93], top: 'ogee', th: .03, m: .03 },
  ] },
  // Ikki baland amber oyna (tashqi tepasi to'lqinli qiya), pastda ikki panel
  P053: { c: 'yongoq', items: [
    { t: 'glass', g: 'amber', m: .03, mx: 1, p: 'M .14 .19 C .19 .17 .22 .11 .28 .07 C .33 .045 .39 .035 .44 .03 L .44 .62 C .33 .635 .22 .65 .14 .66 Z' },
    { t: 'panel', p: 'M .12 .72 C .24 .71 .34 .7 .44 .685 L .44 .93 L .12 .93 Z', m: .03, mx: 1 },
  ] },
  // Olti panel: tepada qiya kichik, o'rtada baland (pasti egri), pastda egri tepali
  P054: { c: 'yongoq', items: [
    { t: 'panel', p: 'M .12 .055 C .24 .045 .34 .035 .43 .025 L .43 .15 L .12 .15 Z', m: .03, mx: 1 },
    { t: 'panel', p: 'M .12 .2 L .43 .2 L .43 .665 C .33 .655 .22 .64 .12 .625 Z', m: .03, mx: 1, gx: 1 },
    { t: 'panel', p: 'M .12 .705 C .22 .69 .33 .68 .43 .675 L .43 .93 L .12 .93 Z', m: .03, mx: 1 },
  ] },
  // To'rt panel: tepada baland (qiya tepali, egri pastli), pastda ikki
  P055: { c: 'yongoq', items: [
    { t: 'panel', p: 'M .12 .045 C .24 .037 .34 .03 .43 .025 L .43 .635 C .33 .62 .22 .6 .12 .585 Z', m: .03, mx: 1, gx: 1 },
    { t: 'panel', p: 'M .12 .67 C .22 .67 .33 .675 .43 .68 L .43 .93 L .12 .93 Z', m: .03, mx: 1 },
  ] },
  // Ikki amber oyna, o'rtada doira medalyon, pastda doira atrofidagi ikki panel
  P056: { c: 'yongoq', items: [
    { t: 'glass', g: 'amber', m: .03, mx: 1, p: 'M .13 .045 C .24 .037 .34 .03 .44 .025 L .44 .52 C .36 .54 .3 .57 .28 .6 L .13 .6 Z' },
    { t: 'mould', sh: 'circle', box: [.27, .545, .73, .775], m: .03 },
    { t: 'panel', sh: 'circle', box: [.35, .585, .65, .735], m: .03 },
    { t: 'panel', p: 'M .12 .67 L .19 .67 C .23 .73 .33 .78 .44 .79 L .44 .93 C .34 .91 .22 .91 .12 .925 Z', m: .03, mx: 1 },
  ] },
  // Tepa panel pastdan doira atrofida o'yilgan, markazda halqa, pastki panel
  P057: { c: 'yongoq', items: [
    { t: 'panel', p: 'M .12 .065 Q .3 .015 .5 .025 Q .7 .015 .88 .065 L .88 .63 C .82 .63 .77 .6 .74 .56 C .69 .5 .6 .48 .5 .48 C .4 .48 .31 .5 .26 .56 C .23 .6 .18 .63 .12 .63 Z', m: .03, gx: 1 },
    { t: 'mould', sh: 'circle', box: [.3, .54, .7, .7], m: .03 },
    { t: 'panel', sh: 'circle', box: [.39, .58, .61, .66], m: .025 },
    { t: 'panel', p: 'M .12 .7 C .18 .7 .23 .68 .26 .65 C .32 .72 .4 .745 .5 .745 C .6 .745 .68 .72 .74 .65 C .77 .68 .82 .7 .88 .7 L .88 .93 L .12 .93 Z', m: .03 },
  ] },
  // Tepa panel, o'rtada linza panel, pastki panel (egri chegaralar)
  P058: { c: 'yongoq', items: [
    { t: 'panel', box: [.12, .025, .88, .5], top: 'seg', th: .015, bot: 'dip', bh: .015, m: .03, gx: 1 },
    { t: 'panel', box: [.13, .555, .87, .68], top: 'seg', th: .015, bot: 'seg', bh: .015, m: .03 },
    { t: 'panel', box: [.12, .715, .88, .93], top: 'dip', th: .015, m: .03 },
  ] },
  // O'rtasi arkli katta amber oyna, tepa burchaklarida panellar, pastki panel
  P059: { c: 'yongoq', items: [
    { t: 'panel', p: 'M .13 .03 L .42 .03 C .32 .06 .26 .1 .24 .155 L .13 .155 Z', m: .025, mx: 1 },
    { t: 'glass', g: 'amber', m: .03, p: 'M .14 .2 L .29 .2 C .29 .12 .39 .07 .5 .07 C .61 .07 .71 .12 .71 .2 L .86 .2 L .86 .61 L .14 .61 Z' },
    { t: 'panel', box: [.12, .665, .88, .93], m: .03 },
  ] },
  // Ogee tepali katta panel, pastda botiq tepali va botiq burchakli panel
  P060: { c: 'yongoq', items: [
    { t: 'panel', box: [.12, .025, .88, .61], top: 'ogee', th: .05, bot: 'dip', bh: .02, m: .03, gx: 1 },
    { t: 'panel', box: [.12, .665, .88, .93], top: 'dip', th: .02, cn: 'scoop', cr: .06, m: .03 },
  ] },
  // Yelkali ramka ichida yelkali panel, pastda botiq tepali panel
  P061: { c: 'yongoq', items: [
    { t: 'mould', box: [.11, .025, .89, .625], top: 'bell', th: .04, bot: 'seg', bh: .02, m: .03 },
    { t: 'panel', box: [.18, .075, .82, .575], top: 'bell', th: .04, bot: 'seg', bh: .025, m: .03, gx: 1 },
    { t: 'panel', box: [.12, .68, .88, .93], top: 'dip', th: .02, m: .03 },
  ] },
  // Botiq yonli tepa panel, o'rtada doira, pastda doira ostidan o'yilgan panel
  P062: { c: 'yongoq', items: [
    { t: 'panel', p: 'M .13 .04 Q .5 .055 .87 .04 C .82 .15 .82 .3 .86 .43 Q .5 .38 .14 .43 C .18 .3 .18 .15 .13 .04 Z', m: .03, gx: 1 },
    { t: 'panel', sh: 'circle', box: [.2, .455, .8, .695], m: .03 },
    { t: 'panel', p: 'M .13 .68 L .2 .68 C .3 .74 .4 .755 .5 .755 C .6 .755 .7 .74 .8 .68 L .87 .68 L .87 .93 L .13 .93 Z', m: .03 },
  ] },
  // Ogee tepali panel, o'rtada to'lqinli tasma-panel, pastki panel
  P063: { c: 'yongoq', items: [
    { t: 'panel', box: [.12, .025, .88, .5], top: 'ogee', th: .04, bot: 'dip', bh: .015, m: .03, gx: 1 },
    { t: 'panel', p: 'M .12 .565 C .3 .53 .4 .585 .5 .565 C .65 .535 .75 .53 .88 .565 L .88 .63 C .75 .6 .65 .605 .5 .635 C .4 .655 .3 .6 .12 .635 Z', m: .025 },
    { t: 'panel', box: [.12, .705, .88, .93], top: 'ogee', th: .025, m: .03 },
  ] },
  // Ogee tepali panel, o'rtada oval panel, pastda botiq burchakli panel
  P064: { c: 'yongoq', items: [
    { t: 'panel', box: [.12, .025, .88, .5], top: 'ogee', th: .045, bot: 'dip', bh: .02, m: .03, gx: 1 },
    { t: 'panel', sh: 'oval', box: [.22, .56, .78, .68], m: .03 },
    { t: 'panel', box: [.12, .7, .88, .93], top: 'dip', th: .02, cn: 'scoop', cr: .06, m: .03 },
  ] },
  // Segment tepali panel, keng oval panel, pastki panel
  P065: { c: 'yongoq', items: [
    { t: 'panel', box: [.12, .025, .88, .5], top: 'seg', th: .02, bot: 'dip', bh: .02, m: .03, gx: 1 },
    { t: 'panel', sh: 'oval', box: [.13, .54, .87, .67], m: .03 },
    { t: 'panel', box: [.12, .7, .88, .93], top: 'dip', th: .02, m: .03 },
  ] },
  // Ogee tepali panel, o'rtada linza panel, pastda ogee tepali panel
  P066: { c: 'yongoq', items: [
    { t: 'panel', box: [.12, .025, .88, .5], top: 'ogee', th: .045, bot: 'dip', bh: .02, m: .03, gx: 1 },
    { t: 'panel', box: [.13, .55, .87, .67], top: 'seg', th: .02, bot: 'seg', bh: .02, m: .03 },
    { t: 'panel', box: [.12, .715, .88, .93], top: 'ogee', th: .03, m: .03 },
  ] },
  // Past tepa panel, katta segment arkli panel, pastki panel
  P067: { c: 'yongoq', items: [
    { t: 'panel', box: [.12, .025, .88, .2], bot: 'dip', bh: .02, m: .03 },
    { t: 'panel', box: [.12, .255, .88, .7], top: 'seg', th: .03, bot: 'seg', bh: .02, m: .03, gx: 1 },
    { t: 'panel', box: [.12, .745, .88, .93], top: 'dip', th: .02, m: .03 },
  ] },
  // Tepa tor panel, katta yelkali panel ichida arkli shtapik, pastki tor panel
  P068: { c: 'yongoq', items: [
    { t: 'panel', box: [.12, .025, .88, .15], bot: 'dip', bh: .015, m: .03 },
    { t: 'panel', box: [.12, .2, .88, .77], top: 'bell', th: .04, m: .03, gx: 1 },
    { t: 'mould', box: [.27, .245, .73, .72], top: 'round', m: .015 },
    { t: 'panel', box: [.12, .81, .88, .93], m: .03 },
  ] },
  // Butun bo'y tekis panel ustida oval va kesishuvchi yoylar frezasi
  P069: { c: 'yongoq', items: [
    { t: 'panel', box: [.12, .025, .88, .93], k: 'flat', m: .03, gx: 1 },
    { t: 'groove', sh: 'oval', box: [.22, .065, .78, .89], w: .012 },
    { t: 'groove', p: 'M .5 .14 C .3 .28 .3 .44 .22 .48 M .5 .14 C .7 .28 .7 .44 .78 .48 M .5 .82 C .3 .68 .3 .52 .22 .48 M .5 .82 C .7 .68 .7 .52 .78 .48 M .5 .25 C .36 .38 .36 .58 .5 .72 C .64 .58 .64 .38 .5 .25', w: .012 },
  ] },
  // Pasti yoyli katta panel va botiq tepali pastki panel, ichida ingichka shtapik chiziqlari
  P070: { c: 'yongoq', items: [
    { t: 'panel', box: [.12, .025, .88, .62], bot: 'seg', bh: .03, m: .03, gx: 1 },
    { t: 'panel', box: [.12, .67, .88, .93], top: 'dip', th: .02, m: .03 },
    { t: 'mould', box: [.25, .075, .75, .575], bot: 'seg', bh: .02, m: .012 },
    { t: 'mould', box: [.25, .725, .75, .895], m: .012 },
  ] },
  // Pilyastrli (vertikal frezalar), burchaklarda rozetkalar, ikki markaziy panel
  P071: { c: 'yongoq', items: [
    { t: 'panel', box: [.24, .09, .76, .63], m: .03, gx: 1 },
    { t: 'panel', box: [.24, .71, .76, .9], m: .03 },
    { t: 'groove', l: [.12, .09, .12, .63, .14, .09, .14, .63, .16, .09, .16, .63, .12, .71, .12, .89, .14, .71, .14, .89, .16, .71, .16, .89], mx: 1 },
    { t: 'groove', l: [.25, .025, .75, .025, .25, .045, .75, .045, .25, .065, .75, .065, .25, .655, .75, .655, .25, .675, .75, .675] },
    { t: 'orn', k: 'rosette', x: .14, y: .042, s: .07, mx: 1, rep: [2, 0, .625] },
    { t: 'orn', k: 'rosette', x: .14, y: .915, s: .07, mx: 1 },
  ] },
  // Segment arkli ramka; ichida tor panel va o'rtasida doira bilan bog'langan shtapik
  P072: { c: 'yongoq', items: [
    { t: 'mould', box: [.12, .025, .88, .93], top: 'seg', th: .04, m: .03 },
    { t: 'panel', box: [.24, .085, .76, .15], top: 'seg', th: .015, m: .02 },
    { t: 'mould', box: [.24, .18, .76, .9], m: .025 },
    { t: 'mould', sh: 'circle', box: [.37, .53, .63, .665], m: .025 },
  ] },
  // Ikki panel, ularda vertikal o'yma (toj + medalyon + toj) va pastda medalyon
  P073: { c: 'yongoq', items: [
    { t: 'panel', box: [.12, .025, .88, .6], m: .03, gx: 1 },
    { t: 'orn', k: 'crest', x: .5, y: .11, s: .4 },
    { t: 'orn', k: 'medallion', x: .5, y: .32, s: .38 },
    { t: 'orn', k: 'crest', x: .5, y: .53, s: .4, fl: 1 },
    { t: 'panel', box: [.12, .665, .88, .93], m: .03 },
    { t: 'orn', k: 'medallion', x: .5, y: .795, s: .32 },
  ] },
  // Pilyastrli, bitta baland markaziy panel, burchaklarda rozetkalar
  P074: { c: 'yongoq', items: [
    { t: 'panel', box: [.24, .09, .76, .9], m: .03, gx: 1 },
    { t: 'groove', l: [.12, .09, .12, .89, .14, .09, .14, .89, .16, .09, .16, .89], mx: 1 },
    { t: 'groove', l: [.25, .025, .75, .025, .25, .045, .75, .045, .25, .065, .75, .065, .25, .915, .75, .915, .25, .935, .75, .935] },
    { t: 'orn', k: 'rosette', x: .14, y: .042, s: .07, mx: 1 },
    { t: 'orn', k: 'rosette', x: .14, y: .915, s: .07, mx: 1 },
  ] },
  // Segment tepali katta panel va pastki panel, ichida ingichka shtapiklar
  P075: { c: 'yongoq', items: [
    { t: 'panel', box: [.12, .025, .88, .62], top: 'seg', th: .03, m: .03, gx: 1 },
    { t: 'panel', box: [.12, .67, .88, .93], m: .03 },
    { t: 'mould', box: [.26, .09, .74, .56], top: 'seg', th: .02, m: .012 },
    { t: 'mould', box: [.26, .73, .74, .88], m: .012 },
  ] },
  // Yelkali/to'lqinli ramkali tepa panel, jingalak o'ymalar, yelkali tepali pastki panel
  P076: { c: 'yongoq', items: [
    { t: 'mould', box: [.12, .065, .88, .59], top: 'bell', th: .05, bot: 'ogee', bh: .04, m: .02 },
    { t: 'panel', box: [.17, .085, .83, .57], top: 'bell', th: .05, bot: 'ogee', bh: .04, m: .03, gx: 1 },
    { t: 'panel', box: [.12, .725, .88, .93], top: 'bell', th: .04, m: .03 },
    { t: 'orn', k: 'scroll', x: .2, y: .04, s: .2, mx: 1 },
    { t: 'orn', k: 'scrolls', x: .5, y: .62, s: .62 },
    { t: 'orn', k: 'scrolls', x: .5, y: .69, s: .62, fl: 1 },
  ] },
  // Ogee tepali panelda vertikal o'yma naqsh, pastda segment tepali panel
  P077: { c: 'yongoq', items: [
    { t: 'panel', box: [.12, .035, .88, .62], top: 'ogee', th: .045, bot: 'seg', bh: .02, m: .03, gx: 1 },
    { t: 'orn', k: 'crest', x: .5, y: .18, s: .6 },
    { t: 'orn', k: 'rosette', x: .5, y: .3, s: .14 },
    { t: 'orn', k: 'crest', x: .5, y: .42, s: .55, fl: 1 },
    { t: 'panel', box: [.12, .68, .88, .93], top: 'seg', th: .015, m: .03 },
  ] },
  // Katta oval panel ichida oval shtapik va o'ymalar, burchaklarda bezaklar
  P078: { c: 'yongoq', items: [
    { t: 'panel', sh: 'oval', box: [.13, .1, .87, .85], m: .035, gx: 1 },
    { t: 'mould', sh: 'oval', box: [.25, .17, .75, .78], m: .012 },
    { t: 'orn', k: 'crest', x: .5, y: .21, s: .45 },
    { t: 'orn', k: 'medallion', x: .5, y: .46, s: .5 },
    { t: 'orn', k: 'crest', x: .5, y: .72, s: .45, fl: 1 },
    { t: 'orn', k: 'corner', q: 'tl', x: .12, y: .04, s: .17, mx: 1 },
    { t: 'orn', k: 'corner', q: 'bl', x: .12, y: .92, s: .17, mx: 1 },
  ] },
  // Ogee tepali panelda yuqori va pastki o'yma tojlar, vertikal frezalar; pastki panel
  P079: { c: 'yongoq', items: [
    { t: 'panel', box: [.12, .035, .88, .62], top: 'ogee', th: .045, bot: 'seg', bh: .02, m: .03, gx: 1 },
    { t: 'orn', k: 'crest', x: .5, y: .2, s: .7 },
    { t: 'orn', k: 'crest', x: .5, y: .49, s: .7, fl: 1 },
    { t: 'groove', l: [.27, .26, .27, .42, .29, .26, .29, .42], mx: 1 },
    { t: 'panel', box: [.12, .68, .88, .93], top: 'seg', th: .015, m: .03 },
  ] },
  // Qadah shaklli tepa panel (vertikal o'yma bilan), yon o'roqchalar, pastda o'ymali panel
  P080: { c: 'yongoq', items: [
    { t: 'panel', p: 'M .13 .065 Q .5 .02 .87 .065 C .74 .2 .7 .4 .73 .6 L .37 .6 C .4 .4 .3 .2 .13 .065 Z', m: .03, gx: 1 },
    { t: 'panel', p: 'M .13 .4 C .18 .47 .21 .55 .2 .62 L .13 .62 Z', m: .02, mx: 1 },
    { t: 'panel', box: [.12, .67, .88, .93], top: 'seg', th: .03, m: .03 },
    { t: 'orn', k: 'fleur', x: .5, y: .14, s: .4 },
    { t: 'orn', k: 'carve', box: [.47, .17, .53, .55], x: .5, y: .36 },
    { t: 'orn', k: 'garland', x: .5, y: .82, s: .5 },
  ] },
  // (Foto: bir yarim tabaqali; keng tabaqa yozilgan) Ikki baland amber oyna, ostida S-egri panel
  P081: { c: 'yongoq', items: [
    { t: 'glass', g: 'amber', m: .03, p: 'M .16 .035 L .48 .035 L .48 .66 C .4 .7 .3 .72 .21 .72 C .17 .72 .16 .7 .16 .68 Z' },
    { t: 'glass', g: 'amber', m: .03, p: 'M .62 .035 L .92 .035 L .92 .49 C .8 .5 .7 .53 .62 .57 Z' },
    { t: 'panel', p: 'M .16 .79 C .35 .77 .45 .72 .55 .64 C .65 .57 .75 .55 .92 .55 L .92 .93 L .16 .93 Z', m: .03 },
  ] },
  // (Foto: bir yarim tabaqali; keng tabaqa) Katta amber oyna (pastda yoy bo'ylab), ostida egri va to'g'ri panellar
  P082: { c: 'yongoq', items: [
    { t: 'glass', g: 'amber', m: .03, p: 'M .16 .035 L .92 .035 L .92 .78 C .84 .64 .66 .53 .4 .5 L .16 .5 Z', bars: [[.16, .25, .92, .25], [.16, .47, .92, .47]] },
    { t: 'panel', p: 'M .16 .56 L .34 .56 C .5 .58 .62 .63 .72 .7 L .16 .7 Z', m: .03 },
    { t: 'panel', box: [.16, .755, .9, .93], m: .03 },
  ] },
  // Chapda baland panel (pasti egri), o'ngda tepa panel, ostida S-egri katta panel
  P083: { c: 'olcha', items: [
    { t: 'panel', p: 'M .12 .03 L .43 .03 L .43 .66 C .35 .69 .25 .72 .15 .72 C .13 .72 .12 .7 .12 .68 Z', m: .03, gx: 1 },
    { t: 'panel', p: 'M .57 .03 L .88 .03 L .88 .5 C .78 .5 .66 .53 .57 .57 Z', m: .03, gx: 1 },
    { t: 'panel', p: 'M .12 .79 C .3 .77 .4 .72 .5 .64 C .6 .56 .74 .55 .88 .55 L .88 .93 L .12 .93 Z', m: .03 },
  ] },
  // (Foto: bir yarim tabaqali; keng tabaqa) To'lqinli tepa panel, to'lqinli raskladkali amber oyna, pastki panel
  P084: { c: 'yongoq', items: [
    { t: 'panel', p: 'M .14 .025 L .9 .025 L .9 .245 C .7 .2 .5 .15 .14 .165 Z', m: .03 },
    { t: 'glass', g: 'amber', m: .03, p: 'M .14 .235 C .4 .21 .6 .27 .9 .32 L .9 .72 C .65 .66 .45 .6 .14 .62 Z', bars: [[.57, .15, .57, .8], 'M .1 .38 C .4 .35 .6 .42 .95 .48', 'M .1 .5 C .4 .47 .6 .54 .95 .6'] },
    { t: 'panel', p: 'M .14 .7 C .45 .68 .65 .74 .9 .8 L .9 .93 L .14 .93 Z', m: .03 },
  ] },
  // S-egri chegarali uch panel
  P085: { c: 'yongoq', items: [
    { t: 'panel', p: 'M .12 .025 L .88 .025 L .88 .15 C .65 .16 .45 .23 .12 .235 Z', m: .03 },
    { t: 'panel', p: 'M .12 .3 C .45 .29 .65 .22 .88 .215 L .88 .68 C .65 .68 .45 .73 .12 .735 Z', m: .03, gx: 1 },
    { t: 'panel', p: 'M .12 .8 C .45 .79 .65 .74 .88 .74 L .88 .93 L .12 .93 Z', m: .03 },
  ] },
  // Katta yoy bilan bo'lingan: tepa katta panel, yoy ostida ikki panel
  P086: { c: 'yongoq', items: [
    { t: 'panel', p: 'M .12 .025 L .88 .025 L .88 .76 C .8 .6 .6 .5 .12 .47 Z', m: .03, gx: 1 },
    { t: 'panel', p: 'M .12 .54 C .38 .56 .55 .62 .66 .69 L .12 .69 Z', m: .03 },
    { t: 'panel', p: 'M .12 .76 L .74 .76 C .79 .81 .82 .87 .84 .93 L .12 .93 Z', m: .03 },
  ] },
  // S-egri chegarali uch panel (P085 ning teskari egrisi)
  P087: { c: 'yongoq', items: [
    { t: 'panel', p: 'M .12 .025 L .88 .025 L .88 .235 C .6 .225 .4 .15 .12 .135 Z', m: .03 },
    { t: 'panel', p: 'M .12 .195 C .4 .205 .6 .28 .88 .295 L .88 .615 C .6 .625 .4 .69 .12 .745 Z', m: .03, gx: 1 },
    { t: 'panel', p: 'M .12 .815 C .35 .76 .6 .7 .88 .69 L .88 .93 L .12 .93 Z', m: .03 },
  ] },
  // Tepada yelpig'ich panel, ikki egri tepali baland panel, pastda ikki panel
  P088: { c: 'olcha', items: [
    { t: 'panel', p: 'M .36 .03 L .88 .03 C .78 .07 .66 .1 .56 .13 C .51 .08 .44 .05 .36 .03 Z', m: .025 },
    { t: 'panel', p: 'M .12 .06 C .28 .1 .39 .17 .42 .25 L .42 .68 L .12 .68 Z', m: .03, gx: 1 },
    { t: 'panel', p: 'M .57 .18 C .7 .15 .82 .1 .88 .06 L .88 .57 C .8 .62 .7 .64 .57 .66 Z', m: .03, gx: 1 },
    { t: 'panel', box: [.12, .73, .42, .93], m: .03 },
    { t: 'panel', p: 'M .57 .73 C .7 .71 .8 .69 .88 .66 L .88 .93 L .57 .93 Z', m: .03 },
  ] },
  // (Foto: bir yarim tabaqali; keng tabaqa) Yelpig'ich panel, ikki egri tepali amber oyna, pastda ikki panel
  P089: { c: 'qora-yongoq', items: [
    { t: 'panel', p: 'M .45 .03 L .9 .03 C .8 .07 .7 .1 .6 .14 C .57 .09 .52 .05 .45 .03 Z', m: .025 },
    { t: 'glass', g: 'amber', m: .03, p: 'M .16 .09 C .3 .12 .42 .19 .46 .27 L .46 .66 L .16 .66 Z' },
    { t: 'glass', g: 'amber', m: .03, p: 'M .62 .23 C .74 .2 .84 .15 .9 .1 L .9 .56 C .82 .6 .72 .63 .62 .64 Z' },
    { t: 'panel', box: [.16, .72, .46, .93], m: .03 },
    { t: 'panel', p: 'M .62 .72 C .74 .7 .84 .68 .9 .65 L .9 .93 L .62 .93 Z', m: .03 },
  ] },
  // (Foto: bir yarim tabaqali; keng tabaqa) Diagonal egri chiziqlar bilan bo'lingan to'rt panel
  P090: { c: 'yongoq', items: [
    { t: 'panel', p: 'M .15 .03 L .55 .03 C .5 .25 .35 .42 .15 .53 Z', m: .03, gx: 1 },
    { t: 'panel', p: 'M .68 .03 L .9 .03 L .9 .4 C .82 .44 .74 .48 .66 .5 L .6 .46 C .7 .32 .72 .16 .68 .03 Z', m: .03 },
    { t: 'panel', p: 'M .15 .63 C .3 .56 .42 .52 .52 .52 L .56 .56 C .42 .68 .34 .8 .34 .93 L .15 .93 Z', m: .03 },
    { t: 'panel', p: 'M .5 .93 C .52 .8 .66 .65 .9 .55 L .9 .93 Z', m: .03 },
  ] },
  // Diagonal egri chiziqlar bilan bo'lingan to'rt panel (P090 keng tabaqasiga o'xshash)
  P091: { c: 'olcha', items: [
    { t: 'panel', p: 'M .12 .03 L .49 .03 C .44 .25 .3 .4 .12 .51 Z', m: .03, gx: 1 },
    { t: 'panel', p: 'M .62 .03 L .88 .03 L .88 .36 C .76 .4 .62 .45 .44 .44 C .58 .3 .63 .15 .62 .03 Z', m: .03 },
    { t: 'panel', p: 'M .12 .6 C .22 .53 .3 .5 .36 .5 L .52 .53 C .42 .62 .36 .76 .35 .93 L .12 .93 Z', m: .03 },
    { t: 'panel', p: 'M .5 .93 C .53 .76 .68 .6 .88 .53 L .88 .93 Z', m: .03 },
  ] },
  // (Foto: bir yarim tabaqali) Keng tabaqa P084 bilan bir xil
  P092: { like: 'P084' },
  // (Foto: bir yarim tabaqali; keng tabaqa) Chorak-yoyli amber oyna, yon panellar, S-egri pastki panel
  P093: { c: 'qora-yongoq', items: [
    { t: 'glass', g: 'amber', m: .03, p: 'M .18 .19 C .36 .21 .53 .36 .58 .62 C .45 .7 .3 .75 .18 .78 Z' },
    { t: 'mould', p: 'M .15 .12 C .46 .14 .67 .3 .71 .6', m: .03 },
    { t: 'panel', p: 'M .45 .035 L .92 .035 L .92 .45 L .79 .45 C .77 .28 .66 .13 .45 .035 Z', m: .03 },
    { t: 'panel', box: [.76, .5, .92, .7], m: .03 },
    { t: 'panel', p: 'M .16 .9 C .4 .82 .6 .77 .92 .755 L .92 .93 L .16 .93 Z', m: .03 },
  ] },
  // (Foto: bir yarim tabaqali; keng tabaqa) Egri panel, uchta amber oyna (diagonal tasma, yuqori va pastki), yon o'roq panel
  P094: { c: 'yongoq', items: [
    { t: 'panel', p: 'M .15 .03 L .62 .03 C .6 .2 .45 .35 .15 .45 Z', m: .03 },
    { t: 'glass', g: 'amber', m: .025, p: 'M .73 .035 L .91 .035 L .91 .3 L .7 .3 C .74 .2 .75 .1 .73 .035 Z' },
    { t: 'glass', g: 'amber', m: .025, p: 'M .15 .6 C .27 .5 .45 .42 .62 .35 L .82 .34 C .66 .46 .46 .55 .32 .6 Z' },
    { t: 'glass', g: 'amber', m: .025, p: 'M .2 .68 L .52 .68 C .6 .76 .67 .85 .72 .92 L .2 .92 Z' },
    { t: 'panel', p: 'M .91 .43 C .79 .56 .77 .76 .91 .9 Z', m: .02 },
  ] },
  // Chorak-yoyli amber oyna, yon panellar, S-egri pastki panel
  P095: { c: 'olcha', items: [
    { t: 'glass', g: 'amber', m: .03, p: 'M .14 .18 C .34 .21 .5 .34 .53 .61 C .42 .67 .26 .71 .14 .73 Z' },
    { t: 'mould', p: 'M .12 .11 C .44 .13 .63 .3 .66 .6', m: .03 },
    { t: 'panel', p: 'M .42 .03 L .88 .03 L .88 .47 L .72 .47 C .7 .28 .6 .12 .42 .03 Z', m: .03 },
    { t: 'panel', box: [.7, .505, .88, .7], m: .03 },
    { t: 'panel', p: 'M .12 .84 C .35 .78 .6 .75 .88 .745 L .88 .93 L .12 .93 Z', m: .03 },
  ] },
});
