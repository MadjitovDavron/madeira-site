// DOOR SPEC: Exclusive (S001–S036) — polotno ko'rinishi kod bilan (2D chizma + 3D). Sxema: tools/SPEC-GUIDE.md
// Koordinatalar polotno ulushlarida: x 0..1 (chapdan, ruchka CHAPDA — fotodagi kabi), y 0..1 (tepadan).
// Tekshirish: tools/spec-preview.html?models=S001,S002  (3D: &mode=3d)
// Bu faylni faqat shu kolleksiya agenti tahrirlaydi. Kalitlar alfavit tartibida.
window.DOOR_SPECS = Object.assign(window.DOOR_SPECS || {}, {
  // Krem + tilla: yuqori panel pastki cheti yoy, ichida katta tilla o'yma vaza naqsh; pastki panelda akant toj
  S001: { c: 'krem', a: 'gold', ma: 1, items: [
    { t: 'panel', box: [.14, .05, .86, .66], bot: 'seg', bh: .03, k: 'flat', m: .03, in: .06, gx: 1 },
    { t: 'panel', box: [.14, .71, .86, .955], top: 'dip', th: .03, k: 'flat', m: .03, in: .06 },
    { t: 'orn', k: 'carve', box: [.28, .12, .72, .6], x: .5, y: .36 },
    { t: 'orn', k: 'crest', x: .5, y: .875, s: .56 },
  ] },
  // Krem + tilla: ikki to'rtburchak panel, ichida tilla o'yma kartushlar, oraliqda tilla gulchambar
  S002: { c: 'krem', a: 'gold', ma: 1, items: [
    { t: 'panel', box: [.15, .05, .85, .565], k: 'flat', m: .03, in: .05, gx: 1 },
    { t: 'panel', box: [.15, .645, .85, .955], k: 'flat', m: .03, in: .05 },
    { t: 'orn', k: 'carve', box: [.33, .11, .67, .52], x: .5, y: .315 },
    { t: 'orn', k: 'garland', x: .5, y: .605, s: .44 },
    { t: 'orn', k: 'crest', x: .5, y: .74, s: .36 },
    { t: 'orn', k: 'medallion', x: .5, y: .81, s: .16 },
    { t: 'orn', k: 'crest', x: .5, y: .88, s: .36, fl: 1 },
  ] },
  // Oq + kumush patina: qalpoqsimon (ogee) yuqori panel, osma bezak, pastki panelda ramka va toj
  S003: { c: 'oq', a: 'silver', ma: 1, items: [
    { t: 'panel', box: [.14, .04, .86, .6], top: 'ogee', th: .05, bot: 'seg', bh: .03, k: 'flat', m: .03, in: .05, gx: 1 },
    { t: 'panel', box: [.14, .66, .86, .955], top: 'dip', th: .03, k: 'flat', m: .03, in: .05 },
    { t: 'mould', box: [.27, .76, .73, .9], m: .012 },
    { t: 'orn', k: 'crest', x: .5, y: .14, s: .38, fl: 1 },
    { t: 'orn', k: 'medallion', x: .5, y: .2, s: .16 },
    { t: 'orn', k: 'crest', x: .5, y: .28, s: .2, fl: 1 },
    { t: 'orn', k: 'garland', x: .5, y: .55, s: .5 },
    { t: 'orn', k: 'crest', x: .5, y: .77, s: .3 },
  ] },
  // Och eman + tilla: katta ark ramka, ark ichida yelpig'ich barglar, markazda arkali vitraj oyna, yonlarda o'yma ustunlar, pastda 3 kvadrat
  S004: { c: 'dub', a: 'gold', ma: 1, items: [
    { t: 'glass', box: [.37, .16, .63, .83], top: 'round', g: 'clear', m: .025, bars: ['M .5 .2 C .42 .33 .42 .42 .5 .5 C .58 .58 .58 .7 .5 .8', 'M .5 .2 C .58 .33 .58 .42 .5 .5 C .42 .58 .42 .7 .5 .8'] },
    { t: 'mould', box: [.08, .04, .92, .955], top: 'round', m: .025 },
    { t: 'mould', box: [.31, .13, .69, .85], top: 'round', m: .02 },
    { t: 'panel', box: [.13, .27, .3, .5], k: 'flat', m: .015, mx: 1 },
    { t: 'panel', box: [.13, .54, .3, .82], k: 'flat', m: .015, mx: 1 },
    { t: 'panel', box: [.13, .86, .3, .94], k: 'flat', m: .015, mx: 1 },
    { t: 'panel', box: [.37, .86, .63, .94], k: 'flat', m: .015 },
    { t: 'strip', mat: 'gold', w: .012, mx: 1, l: [.16, .318, .215, .3, .215, .3, .27, .318, .16, .346, .215, .328, .215, .328, .27, .346, .16, .374, .215, .356, .215, .356, .27, .374, .16, .402, .215, .384, .215, .384, .27, .402, .16, .43, .215, .412, .215, .412, .27, .43, .16, .458, .215, .44, .215, .44, .27, .458, .16, .486, .215, .468, .215, .468, .27, .486, .16, .588, .215, .57, .215, .57, .27, .588, .16, .616, .215, .598, .215, .598, .27, .616, .16, .644, .215, .626, .215, .626, .27, .644, .16, .672, .215, .654, .215, .654, .27, .672, .16, .7, .215, .682, .215, .682, .27, .7, .16, .728, .215, .71, .215, .71, .27, .728, .16, .756, .215, .738, .215, .738, .27, .756, .16, .784, .215, .766, .215, .766, .27, .784, .16, .812, .215, .794, .215, .794, .27, .812] },
    { t: 'orn', k: 'rosette', x: .215, y: .9, s: .1, mx: 1 },
    { t: 'orn', k: 'scrolls', x: .5, y: .9, s: .22 },
    { t: 'orn', k: 'fleur', x: .5, y: .07, s: .09 },
    { t: 'orn', k: 'fleur', x: .356, y: .082, s: .09, rot: 25, mx: 1 },
    { t: 'orn', k: 'fleur', x: .24, y: .116, s: .09, rot: 50, mx: 1 },
    { t: 'orn', k: 'fleur', x: .172, y: .166, s: .09, rot: 75, mx: 1 },
  ] },
  // Oq + bronza patina: qalpoqli yuqori panel tepasida toj, markazda oval medalon va yon jingalaklar, pastki panel
  S005: { c: 'oq', a: 'bronze', ma: 1, items: [
    { t: 'panel', box: [.14, .07, .86, .53], top: 'ogee', th: .045, bot: 'dip', bh: .025, k: 'flat', m: .025, in: .05, gx: 1 },
    { t: 'panel', sh: 'oval', box: [.29, .535, .71, .655], k: 'flat', m: .025, in: .04 },
    { t: 'panel', box: [.14, .68, .86, .955], top: 'dip', th: .025, k: 'flat', m: .025, in: .05 },
    { t: 'orn', k: 'crest', x: .5, y: .035, s: .42 },
    { t: 'orn', k: 'crest', x: .2, y: .595, s: .16, rot: 90, mx: 1 },
  ] },
  // Oq-kulrang + kumush: marjonli ramkali katta panel, tepada osma bezak, o'rtada jingalak toj; pastda ramkali kartush
  S006: { c: 'oq', a: 'silver', ma: 1, items: [
    { t: 'panel', box: [.12, .05, .88, .65], k: 'flat', m: .03, in: .04, gx: 1 },
    { t: 'panel', box: [.12, .71, .88, .92], k: 'flat', m: .03, in: .04 },
    { t: 'mould', box: [.3, .77, .7, .87], cn: 'scoop', cr: .04, m: .012 },
    { t: 'orn', k: 'crest', x: .5, y: .12, s: .5, fl: 1 },
    { t: 'orn', k: 'medallion', x: .5, y: .21, s: .14 },
    { t: 'orn', k: 'crest', x: .5, y: .29, s: .2, fl: 1 },
    { t: 'orn', k: 'crest', x: .5, y: .5, s: .46 },
    { t: 'orn', k: 'scrolls', x: .5, y: .57, s: .5 },
    { t: 'orn', k: 'corner', q: 'tl', x: .3, y: .77, s: .08, mx: 1 },
    { t: 'orn', k: 'corner', q: 'bl', x: .3, y: .87, s: .08, mx: 1 },
  ] },
  // Yong'oq: polotno bo'yi matli oyna, ustida yog'och to'r (bir-biriga kirgan ovallar zanjiri)
  S007: { c: 'yongoq', items: [
    { t: 'glass', box: [.1, .04, .9, .92], g: 'frost', m: .035, bw: .03, bars: [
      'M .34 .13 C .34 .089 .412 .055 .5 .055 C .588 .055 .66 .089 .66 .13 C .66 .171 .588 .205 .5 .205 C .412 .205 .34 .171 .34 .13 Z',
      'M .34 .27 C .34 .229 .412 .195 .5 .195 C .588 .195 .66 .229 .66 .27 C .66 .311 .588 .345 .5 .345 C .412 .345 .34 .311 .34 .27 Z',
      'M .34 .41 C .34 .369 .412 .335 .5 .335 C .588 .335 .66 .369 .66 .41 C .66 .451 .588 .485 .5 .485 C .412 .485 .34 .451 .34 .41 Z',
      'M .34 .55 C .34 .509 .412 .475 .5 .475 C .588 .475 .66 .509 .66 .55 C .66 .591 .588 .625 .5 .625 C .412 .625 .34 .591 .34 .55 Z',
      'M .34 .69 C .34 .649 .412 .615 .5 .615 C .588 .615 .66 .649 .66 .69 C .66 .731 .588 .765 .5 .765 C .412 .765 .34 .731 .34 .69 Z',
      'M .34 .83 C .34 .789 .412 .755 .5 .755 C .588 .755 .66 .789 .66 .83 C .66 .871 .588 .905 .5 .905 C .412 .905 .34 .871 .34 .83 Z',
      'M .19 .2 C .19 .128 .329 .07 .5 .07 C .671 .07 .81 .128 .81 .2 C .81 .272 .671 .33 .5 .33 C .329 .33 .19 .272 .19 .2 Z',
      'M .19 .48 C .19 .408 .329 .35 .5 .35 C .671 .35 .81 .408 .81 .48 C .81 .552 .671 .61 .5 .61 C .329 .61 .19 .552 .19 .48 Z',
      'M .19 .76 C .19 .688 .329 .63 .5 .63 C .671 .63 .81 .688 .81 .76 C .81 .832 .671 .89 .5 .89 C .329 .89 .19 .832 .19 .76 Z',
    ] },
  ] },
  // Oq + tilla: ikki ustun tor panellar (yuqori, o'rta, pastki), panellar tepasida katta tilla jingalak tojlar
  S008: { c: 'oq', a: 'gold', ma: 1, items: [
    { t: 'panel', box: [.14, .12, .45, .5], top: 'ogee', th: .03, k: 'flat', m: .025, in: .04, mx: 1, gx: 1 },
    { t: 'panel', box: [.14, .55, .45, .64], k: 'flat', m: .025, mx: 1 },
    { t: 'panel', box: [.14, .73, .45, .95], top: 'seg', th: .02, k: 'flat', m: .025, in: .04, mx: 1 },
    { t: 'orn', k: 'crest', x: .295, y: .075, s: .42, mx: 1 },
    { t: 'orn', k: 'corner', q: 'tl', x: .15, y: .1, s: .14, mx: 1 },
    { t: 'orn', k: 'crest', x: .295, y: .69, s: .4, mx: 1 },
    { t: 'orn', k: 'corner', q: 'tl', x: .15, y: .72, s: .12, mx: 1 },
  ] },
  // Krem: yuqori panel (pasti botiq), markazda katta oval medalon va yon jingalaklar, pastki panel
  S009: { c: 'krem', a: 'gold', items: [
    { t: 'panel', box: [.15, .04, .85, .47], bot: 'dip', bh: .03, k: 'flat', m: .03, in: .05, gx: 1 },
    { t: 'panel', sh: 'oval', box: [.18, .47, .82, .66], k: 'flat', m: .03, in: .05 },
    { t: 'panel', box: [.15, .68, .85, .92], top: 'dip', th: .03, k: 'flat', m: .03, in: .05 },
    { t: 'orn', k: 'crest', x: .155, y: .565, s: .3, rot: 90, mx: 1 },
  ] },
  // Oq + bronza patina: yelkali yuqori panel, ichida arqonsimon ramka, ramka tepasi va pastida jingalak toj; pastki panelda toj
  S010: { c: 'oq', a: 'bronze', items: [
    { t: 'panel', box: [.12, .06, .88, .63], top: 'ogee', th: .035, bot: 'wave', bh: .025, k: 'flat', m: .03, in: .04, gx: 1 },
    { t: 'panel', box: [.12, .68, .88, .92], top: 'dip', th: .03, k: 'flat', m: .03, in: .04 },
    { t: 'mould', box: [.22, .15, .78, .56], cn: 'round', cr: .05, m: .012, ma: 1 },
    { t: 'orn', k: 'crest', x: .5, y: .16, s: .44 },
    { t: 'orn', k: 'crest', x: .5, y: .55, s: .44, fl: 1 },
    { t: 'orn', k: 'crest', x: .5, y: .79, s: .44 },
  ] },
  // Och kulrang (oqartirilgan) eman + kumush: ikki panel, ichida ajur panjara (romb frezalar va gullar)
  S011: { c: 'oq', a: 'silver', items: [
    { t: 'panel', box: [.15, .05, .85, .62], k: 'flat', m: .035, in: .04, gx: 1 },
    { t: 'panel', box: [.15, .68, .85, .93], k: 'flat', m: .035, in: .04 },
    { t: 'mould', box: [.23, .09, .77, .58], m: .014, ma: 1 },
    { t: 'mould', box: [.23, .72, .77, .89], m: .014, ma: 1 },
    { t: 'groove', w: .008, l: [.536, .101, .76, .19, .24, .19, .464, .101, .31, .1, .76, .28, .24, .28, .69, .1, .24, .162, .76, .37, .24, .37, .76, .162, .24, .252, .76, .46, .24, .46, .76, .252, .24, .342, .76, .55, .24, .55, .76, .342, .24, .432, .583, .569, .417, .569, .76, .432, .24, .522, .36, .57, .64, .57, .76, .522] },
    { t: 'groove', w: .008, l: [.536, .731, .76, .82, .24, .82, .464, .731, .31, .73, .685, .88, .315, .88, .69, .73, .24, .792, .458, .879, .542, .879, .76, .792] },
    { t: 'orn', k: 'rosette', x: .5, y: .145, s: .08, rep: [5, 0, .09] },
    { t: 'orn', k: 'rosette', x: .34, y: .19, s: .07, rep: [4, 0, .09], mx: 1 },
    { t: 'orn', k: 'rosette', x: .5, y: .775, s: .08 },
    { t: 'orn', k: 'rosette', x: .34, y: .82, s: .07, mx: 1 },
  ] },
  // Kulrang + bronza: ikki panel, tepada osma toj-medalon, o'rtada katta toj, pastki burchaklarda jingalaklar
  S012: { c: 'kulrang', a: 'bronze', ma: 1, items: [
    { t: 'panel', box: [.14, .05, .86, .54], cn: 'scoop', cr: .05, k: 'flat', m: .025, in: .04, gx: 1 },
    { t: 'panel', box: [.14, .6, .86, .93], cn: 'scoop', cr: .05, k: 'flat', m: .025, in: .04 },
    { t: 'orn', k: 'crest', x: .5, y: .075, s: .62, fl: 1 },
    { t: 'orn', k: 'medallion', x: .5, y: .14, s: .2 },
    { t: 'orn', k: 'crest', x: .5, y: .235, s: .22, fl: 1 },
    { t: 'orn', k: 'crest', x: .5, y: .48, s: .56 },
    { t: 'orn', k: 'scrolls', x: .5, y: .52, s: .5 },
    { t: 'orn', k: 'crest', x: .5, y: .63, s: .5, fl: 1 },
    { t: 'orn', k: 'crest', x: .5, y: .69, s: .2, fl: 1 },
    { t: 'orn', k: 'corner', q: 'bl', x: .2, y: .89, s: .1, mx: 1 },
  ] },
  // Oq + tilla: yelkali yuqori panel, tepada va o'rtada tilla jingalak tojlar, osma marjon zanjirlar; pastki panel ham shunday
  S013: { c: 'oq', a: 'gold', ma: 1, items: [
    { t: 'panel', box: [.13, .05, .87, .62], top: 'ogee', th: .035, bot: 'wave', bh: .02, k: 'flat', m: .022, in: .04, gx: 1 },
    { t: 'panel', box: [.13, .67, .87, .92], top: 'seg', th: .02, k: 'flat', m: .022, in: .04 },
    { t: 'strip', mat: 'gold', w: .01, l: [.26, .17, .26, .46], mx: 1 },
    { t: 'strip', mat: 'gold', w: .01, l: [.25, .76, .25, .87], mx: 1 },
    { t: 'orn', k: 'crest', x: .5, y: .125, s: .56 },
    { t: 'orn', k: 'stud', x: .26, y: .47, s: .03, mx: 1 },
    { t: 'orn', k: 'crest', x: .5, y: .53, s: .56 },
    { t: 'orn', k: 'garland', x: .5, y: .645, s: .5 },
    { t: 'orn', k: 'crest', x: .5, y: .735, s: .56 },
    { t: 'orn', k: 'stud', x: .25, y: .88, s: .03, mx: 1 },
  ] },
  // O'yma qizil daraxt: 3 panel, ichida o'yma naqsh (carve), bezaklar yog'och rangida (a:0)
  S014: { c: 'olcha', items: [
    { t: 'panel', box: [.13, .065, .87, .27], cn: 'scoop', cr: .06 },
    { t: 'panel', box: [.13, .31, .87, .73], cn: 'scoop', cr: .06 },
    { t: 'panel', box: [.13, .77, .87, .955], cn: 'scoop', cr: .06 },
    { t: 'orn', k: 'carve', box: [.25, .09, .75, .25], x: .5, y: .17, a: 0 },
    { t: 'orn', k: 'carve', box: [.22, .34, .78, .7], x: .5, y: .52, a: 0 },
    { t: 'orn', k: 'carve', box: [.25, .79, .75, .935], x: .5, y: .86, a: 0 },
  ] },
  // To'q qizil daraxt: ikki katta panel, butun maydoni zich o'yma naqsh (yog'och rangida)
  S015: { c: 'yongoq', items: [
    { t: 'panel', box: [.1, .04, .9, .57], k: 'flat', m: .03, in: .03, gx: 1 },
    { t: 'panel', box: [.1, .61, .9, .95], k: 'flat', m: .03, in: .03 },
    { t: 'orn', k: 'carve', box: [.16, .08, .84, .53], x: .5, y: .305, a: 0 },
    { t: 'orn', k: 'carve', box: [.16, .65, .84, .91], x: .5, y: .78, a: 0 },
  ] },
  // Oq + tilla: yuqori panel tepasi botiq (chig'anoq bezak), pastida doira medalon (katta rozetka), pastki panel
  S016: { c: 'oq', a: 'gold', ma: 1, items: [
    { t: 'panel', p: 'M .15 .04 L .36 .04 C .36 .095 .64 .095 .64 .04 L .85 .04 L .85 .6 L .69 .6 C .69 .53 .31 .53 .31 .6 L .15 .6 Z', k: 'flat', m: .025, in: .04, gx: 1 },
    { t: 'panel', sh: 'circle', box: [.34, .558, .66, .682], k: 'flat', m: .025, in: .04 },
    { t: 'panel', p: 'M .15 .665 L .31 .665 C .31 .72 .69 .72 .69 .665 L .85 .665 L .85 .95 L .15 .95 Z', k: 'flat', m: .025, in: .04 },
    { t: 'orn', k: 'crest', x: .5, y: .035, s: .26 },
    { t: 'orn', k: 'rosette', x: .5, y: .62, s: .2 },
    { t: 'orn', k: 'ring', x: .5, y: .62, s: .24 },
  ] },
  // Qizg'ish (olcha): o'yma eshik, qalpoqli yuqori panel va yoyli pastki panel, ichida o'yma naqsh (yog'och rangida)
  S017: { c: 'olcha', items: [
    { t: 'panel', box: [.13, .05, .87, .62], top: 'ogee', th: .04, bot: 'wave', bh: .025, cn: 'scoop', cr: .04, m: .03, in: .04, gx: 1 },
    { t: 'panel', box: [.13, .68, .87, .93], top: 'seg', th: .03, m: .03, in: .04 },
    { t: 'orn', k: 'carve', box: [.25, .13, .75, .56], x: .5, y: .345, a: 0 },
    { t: 'orn', k: 'carve', box: [.25, .74, .75, .9], x: .5, y: .82, a: 0 },
  ] },
  // Oq + tilla qirralar: yuqori panel (pasti botiq), markazda doira medalon-rozetka, pastki panel; panellar ichi zich o'yma naqsh
  'S017-2': { c: 'oq', a: 'gold', ma: 1, items: [
    { t: 'panel', p: 'M .12 .04 L .88 .04 L .88 .585 L .7 .585 C .7 .515 .3 .515 .3 .585 L .12 .585 Z', k: 'flat', m: .025, in: .035, gx: 1 },
    { t: 'panel', sh: 'circle', box: [.33, .555, .67, .685], k: 'flat', m: .025, in: .03 },
    { t: 'panel', p: 'M .12 .655 L .3 .655 C .3 .725 .7 .725 .7 .655 L .88 .655 L .88 .94 L .12 .94 Z', k: 'flat', m: .025, in: .035 },
    { t: 'orn', k: 'rosette', x: .27, y: .3, s: .1, rep: [3, 0, .1], mx: 1, a: 0 },
    { t: 'orn', k: 'carve', box: [.2, .08, .8, .52], x: .5, y: .3, a: 0 },
    { t: 'orn', k: 'carve', box: [.2, .74, .8, .91], x: .5, y: .825, a: 0 },
    { t: 'orn', k: 'medallion', x: .5, y: .62, s: .26 },
  ] },
  // Zumrad yashil + tilla: katta panel ichida yumaloq burchakli tilla ramka, burchaklarda jingalaklar; pastki panelda ramka va tojlar
  S018: { c: 'yashil', a: 'gold', ma: 1, items: [
    { t: 'panel', box: [.12, .06, .88, .655], top: 'seg', th: .02, k: 'flat', m: .025, in: .035, gx: 1 },
    { t: 'panel', box: [.12, .7, .88, .95], top: 'dip', th: .025, k: 'flat', m: .025, in: .035 },
    { t: 'mould', box: [.2, .12, .8, .6], top: 'seg', th: .035, bot: 'seg', bh: .035, cn: 'round', cr: .06, m: .014 },
    { t: 'mould', box: [.2, .77, .8, .9], top: 'dip', th: .02, m: .012 },
    { t: 'orn', k: 'scroll', x: .27, y: .2, s: .16, d: 1, rot: -70, mx: 1 },
    { t: 'orn', k: 'scroll', x: .27, y: .53, s: .16, d: 1, rot: 70, fl: 1, mx: 1 },
    { t: 'orn', k: 'scrolls', x: .5, y: .565, s: .4 },
    { t: 'orn', k: 'crest', x: .32, y: .79, s: .24, mx: 1 },
    { t: 'orn', k: 'garland', x: .5, y: .925, s: .4 },
  ] },
  // To'q yong'oq: klassik ikki ko'tarma panel, panellar ichida kichik o'yma jingalaklar
  'S018-2': { c: 'yongoq', items: [
    { t: 'panel', box: [.13, .09, .87, .6], m: .03, b: .04, in: .04, gx: 1 },
    { t: 'panel', box: [.13, .64, .87, .94], m: .03, b: .04, in: .04 },
    { t: 'orn', k: 'scrolls', x: .5, y: .135, s: .36, a: 0 },
    { t: 'orn', k: 'scrolls', x: .5, y: .55, s: .36, a: 0 },
    { t: 'orn', k: 'scrolls', x: .5, y: .7, s: .36, a: 0 },
  ] },
  // Krem + bronza patina: keng naqshli ramkali panellar, yuqori ichki panel qiya burchakli, o'rtada oval medalon-toj
  S019: { c: 'krem', a: 'bronze', ma: 1, items: [
    { t: 'panel', box: [.12, .03, .88, .57], top: 'seg', th: .02, cn: 'scoop', cr: .07, k: 'flat', m: .05, in: .035, gx: 1 },
    { t: 'panel', box: [.12, .67, .88, .94], k: 'flat', m: .05, in: .035 },
    { t: 'mould', box: [.27, .11, .73, .5], top: 'seg', th: .02, cn: 'cut', cr: .08, m: .02 },
    { t: 'mould', box: [.3, .79, .7, .88], m: .02 },
    { t: 'mould', sh: 'oval', box: [.3, .585, .7, .655], m: .016 },
    { t: 'orn', k: 'garland', x: .5, y: .62, s: .5 },
    { t: 'orn', k: 'medallion', x: .5, y: .62, s: .11 },
    { t: 'orn', k: 'rosette', x: .17, y: .075, s: .07, mx: 1 },
    { t: 'orn', k: 'crest', x: .5, y: .71, s: .3 },
  ] },
  // Och sariq (dub): markazda ikki doira medalon, ularni o'rab olgan ustunli panellar (yon tomonda 4 tadan), har birida o'yma bezak
  'S019-2': { c: 'dub', items: [
    { t: 'panel', box: [.09, .03, .33, .23], k: 'flat', m: .025, in: .03, mx: 1, gx: 1 },
    { t: 'panel', box: [.09, .26, .33, .48], k: 'flat', m: .025, in: .03, mx: 1 },
    { t: 'panel', box: [.09, .51, .33, .73], k: 'flat', m: .025, in: .03, mx: 1 },
    { t: 'panel', box: [.09, .76, .33, .95], k: 'flat', m: .025, in: .03, mx: 1 },
    { t: 'panel', box: [.39, .03, .61, .25], bot: 'dip', bh: .02, k: 'flat', m: .025, in: .03 },
    { t: 'panel', sh: 'circle', box: [.37, .27, .63, .37], k: 'flat', m: .025, in: .03 },
    { t: 'panel', box: [.39, .39, .61, .52], top: 'dip', th: .015, bot: 'dip', bh: .015, k: 'flat', m: .025, in: .03 },
    { t: 'panel', sh: 'circle', box: [.37, .54, .63, .64], k: 'flat', m: .025, in: .03 },
    { t: 'panel', box: [.39, .66, .61, .95], top: 'dip', th: .02, k: 'flat', m: .025, in: .03 },
    { t: 'orn', k: 'rosette', x: .5, y: .32, s: .14 },
    { t: 'orn', k: 'rosette', x: .5, y: .59, s: .14 },
    { t: 'orn', k: 'fleur', x: .21, y: .13, s: .14, mx: 1 },
    { t: 'orn', k: 'scroll', x: .15, y: .38, s: .15, mx: 1 },
    { t: 'orn', k: 'scroll', x: .15, y: .63, s: .15, mx: 1 },
    { t: 'orn', k: 'fleur', x: .21, y: .86, s: .14, mx: 1 },
  ] },
  // To'q jigarrang, tilla shtapiklar (ma), medalon, tilla toj va burchak bezaklari
  S020: { c: 'qora-yongoq', a: 'gold', ma: 1, items: [
    { t: 'panel', box: [.15, .09, .85, .615], top: 'seg', th: .03, bot: 'dip', bh: .03, k: 'flat', m: .025, in: .06, gx: 1 },
    { t: 'panel', box: [.15, .735, .85, .946], top: 'dip', th: .03, k: 'flat', m: .025, in: .06 },
    { t: 'panel', sh: 'circle', box: [.34, .6, .66, .752], m: .03, in: .07 },
    { t: 'orn', k: 'crest', x: .5, y: .54, s: .44 },
    { t: 'orn', k: 'crest', x: .5, y: .835, s: .42 },
    { t: 'orn', k: 'corner', q: 'tl', x: .21, y: .125, s: .2, mx: 1 },
    { t: 'orn', k: 'scroll', x: .25, y: .15, s: .14, d: 1, mx: 1 },
  ] },
  // Oq + tilla: yuqorida to'q (bronza) vitraj oyna — qalpoqli, burchaklari botiq, tilla jingalak raskladka; tepasida va ostida tojlar, pastki panel
  'S020-2': { c: 'oq', a: 'gold', ma: 1, items: [
    { t: 'glass', box: [.22, .08, .78, .57], top: 'ogee', th: .035, cn: 'scoop', cr: .05, g: 'bronze', m: .025, bw: .014, bars: [
      [.5, .09, .5, .56],
      'M .5 .14 C .34 .14 .3 .24 .4 .27 C .46 .29 .5 .24 .5 .2', 'M .5 .14 C .66 .14 .7 .24 .6 .27 C .54 .29 .5 .24 .5 .2',
      'M .5 .5 C .3 .5 .26 .36 .38 .36 C .46 .36 .46 .44 .5 .44', 'M .5 .5 C .7 .5 .74 .36 .62 .36 C .54 .36 .54 .44 .5 .44',
    ] },
    { t: 'mould', box: [.18, .05, .82, .6], top: 'ogee', th: .035, cn: 'scoop', cr: .06, m: .016 },
    { t: 'panel', box: [.16, .73, .84, .945], top: 'ogee', th: .035, k: 'flat', m: .022, in: .035 },
    { t: 'orn', k: 'crest', x: .5, y: .035, s: .4 },
    { t: 'orn', k: 'corner', q: 'tl', x: .12, y: .06, s: .1, mx: 1 },
    { t: 'orn', k: 'crest', x: .5, y: .64, s: .44, fl: 1 },
    { t: 'orn', k: 'crest', x: .5, y: .72, s: .32 },
  ] },
  // Oq + kumush: oddiy klassik — baland yuqori panel, ikki tor gorizontal panel, pastki panel
  S021: { c: 'oq', a: 'silver', items: [
    { t: 'panel', box: [.12, .04, .88, .47], k: 'flat', m: .025, in: .035, gx: 1 },
    { t: 'panel', box: [.12, .52, .88, .6], k: 'flat', m: .025 },
    { t: 'panel', box: [.12, .64, .88, .72], k: 'flat', m: .025 },
    { t: 'panel', box: [.12, .76, .88, .95], k: 'flat', m: .025, in: .035 },
  ] },
  // To'q yong'oq + tilla: ikki qator tilla ramka (burchaklari botiq), tepada matli oyna, markazda katta doira va oval rozetka, burchak bezaklari
  S022: { c: 'qora-yongoq', a: 'gold', ma: 1, items: [
    { t: 'glass', box: [.25, .1, .75, .46], cn: 'scoop', cr: .07, bot: 'dip', bh: .025, g: 'frost', m: .025 },
    { t: 'mould', box: [.1, .04, .9, .96], cn: 'scoop', cr: .1, m: .018 },
    { t: 'mould', box: [.17, .075, .83, .925], cn: 'scoop', cr: .08, m: .014 },
    { t: 'mould', sh: 'circle', box: [.2, .485, .8, .715], m: .02 },
    { t: 'panel', sh: 'oval', box: [.32, .545, .68, .655], k: 'flat', m: .02, in: .03 },
    { t: 'orn', k: 'medallion', x: .5, y: .6, s: .2 },
    { t: 'orn', k: 'corner', q: 'tl', x: .12, y: .055, s: .13, mx: 1 },
    { t: 'orn', k: 'corner', q: 'bl', x: .12, y: .945, s: .13, mx: 1 },
  ] },
  // To'q yong'oq + tilla: qalpoqli yuqori panel, ichki tilla ramka, tepada toj va o'rtada toj; pastki panelda osma bezaklar
  S023: { c: 'qora-yongoq', a: 'gold', ma: 1, items: [
    { t: 'panel', box: [.12, .04, .88, .63], top: 'ogee', th: .04, bot: 'dip', bh: .025, k: 'flat', m: .025, gx: 1 },
    { t: 'panel', box: [.12, .67, .88, .93], top: 'dip', th: .025, k: 'flat', m: .025 },
    { t: 'mould', box: [.19, .09, .81, .58], top: 'ogee', th: .035, bot: 'dip', bh: .022, m: .012 },
    { t: 'mould', box: [.19, .72, .81, .88], top: 'dip', th: .02, m: .012 },
    { t: 'strip', mat: 'gold', w: .008, l: [.28, .76, .28, .82], mx: 1 },
    { t: 'orn', k: 'crest', x: .5, y: .135, s: .48 },
    { t: 'orn', k: 'corner', q: 'tl', x: .23, y: .15, s: .1, mx: 1 },
    { t: 'orn', k: 'crest', x: .5, y: .535, s: .4 },
    { t: 'orn', k: 'crest', x: .5, y: .745, s: .42, fl: 1 },
    { t: 'orn', k: 'stud', x: .28, y: .83, s: .035, mx: 1 },
  ] },
  // Zumrad yashil + tilla: segment arkli ikki panel (tilla shtapik), ichi butunlay o'yma naqsh (yog'och rangida)
  S024: { c: 'yashil', a: 'gold', ma: 1, items: [
    { t: 'panel', box: [.13, .04, .87, .63], top: 'seg', th: .03, bot: 'seg', bh: .02, k: 'flat', m: .025, in: .03, gx: 1 },
    { t: 'panel', box: [.13, .67, .87, .93], top: 'seg', th: .02, bot: 'seg', bh: .02, k: 'flat', m: .025, in: .03 },
    { t: 'orn', k: 'carve', box: [.2, .09, .8, .59], x: .5, y: .34, a: 0 },
    { t: 'orn', k: 'carve', box: [.2, .71, .8, .9], x: .5, y: .805, a: 0 },
  ] },
  // To'q yong'oq + tilla o'yma: ikki panel ichi tilla o'yma naqsh, oraliqda va chetlarda o'yma bordyur
  S025: { c: 'yongoq', a: 'gold', items: [
    { t: 'panel', box: [.14, .06, .86, .6], k: 'flat', m: .025, in: .03, gx: 1 },
    { t: 'panel', box: [.14, .67, .86, .9], k: 'flat', m: .025, in: .03 },
    { t: 'mould', box: [.07, .03, .93, .965], m: .025, ma: 1 },
    { t: 'orn', k: 'carve', box: [.19, .09, .81, .57], x: .5, y: .33 },
    { t: 'orn', k: 'carve', box: [.2, .7, .8, .87], x: .5, y: .785 },
    { t: 'orn', k: 'garland', x: .5, y: .635, s: .74 },
    { t: 'orn', k: 'garland', x: .5, y: .935, s: .74 },
  ] },
  // Krem + tilla: segment arkli yuqori panel (toj va gulchambar), o'rtada tor panel (jingalak), pastki panelda romb panjara
  S026: { c: 'krem', a: 'gold', ma: 1, items: [
    { t: 'panel', box: [.15, .04, .85, .5], top: 'seg', th: .025, k: 'flat', m: .022, in: .035, gx: 1 },
    { t: 'panel', box: [.15, .54, .85, .64], top: 'seg', th: .01, bot: 'seg', bh: .01, k: 'flat', m: .022, in: .025 },
    { t: 'panel', box: [.15, .68, .85, .92], top: 'seg', th: .02, k: 'flat', m: .022, in: .035 },
    { t: 'strip', mat: 'gold', w: .006, l: [.63, .75, .78, .81, .22, .81, .37, .75, .48, .75, .78, .87, .22, .87, .52, .75, .331, .75, .667, .885, .333, .885, .669, .75, .22, .766, .517, .885, .483, .885, .78, .766, .22, .826, .367, .885, .633, .885, .78, .826] },
    { t: 'orn', k: 'garland', x: .5, y: .115, s: .52 },
    { t: 'orn', k: 'garland', x: .5, y: .43, s: .52 },
    { t: 'orn', k: 'scrolls', x: .5, y: .59, s: .44 },
    { t: 'orn', k: 'crest', x: .5, y: .725, s: .36 },
  ] },
  // Ko'k: chap tomonda katta yarim oy shaklidagi oyna, o'ng tomonda o'yma naqshli yarim oy panellar va pastda kichik uchburchak panel
  S027: { c: 'kok', items: [
    { t: 'glass', p: 'M .15 .19 C .34 .28 .42 .41 .42 .53 C .42 .66 .34 .78 .15 .87 Z', g: 'bronze', m: .025 },
    { t: 'panel', p: 'M .2 .05 L .86 .05 L .86 .44 C .76 .47 .64 .48 .54 .46 C .52 .3 .42 .15 .2 .05 Z', k: 'flat', m: .02 },
    { t: 'panel', p: 'M .86 .52 L .86 .93 L .61 .93 C .56 .8 .56 .68 .6 .6 C .66 .55 .76 .52 .86 .52 Z', k: 'flat', m: .02 },
    { t: 'panel', p: 'M .26 .79 L .4 .93 L .17 .93 Z', k: 'flat', m: .015 },
    { t: 'mould', p: 'M .13 .06 C .44 .16 .54 .36 .54 .53 C .54 .7 .44 .86 .13 .95', m: .016 },
    { t: 'orn', k: 'crest', x: .68, y: .1, s: .3, fl: 1 },
    { t: 'orn', k: 'medallion', x: .7, y: .2, s: .16 },
    { t: 'orn', k: 'scrolls', x: .72, y: .3, s: .26 },
    { t: 'orn', k: 'rosette', x: .78, y: .39, s: .07 },
    { t: 'orn', k: 'crest', x: .76, y: .6, s: .2 },
    { t: 'orn', k: 'rosette', x: .74, y: .7, s: .08, rep: [3, 0, .07] },
    { t: 'orn', k: 'crest', x: .74, y: .9, s: .2, fl: 1 },
    { t: 'orn', k: 'rosette', x: .27, y: .89, s: .08 },
  ] },
  // Oq (oqartirilgan eman) + tilla: ikki panel, ichida keng naqshli tilla bordyur-ramkalar
  S028: { c: 'oq', a: 'gold', ma: 1, items: [
    { t: 'panel', box: [.12, .06, .88, .575], bot: 'seg', bh: .025, k: 'flat', m: .022, in: .03, gx: 1 },
    { t: 'panel', box: [.12, .625, .88, .935], top: 'dip', th: .025, k: 'flat', m: .022, in: .03 },
    { t: 'mould', box: [.22, .11, .78, .53], m: .04, in: .012 },
    { t: 'mould', box: [.22, .69, .78, .88], m: .04, in: .012 },
    { t: 'mould', box: [.29, .15, .71, .49], m: .01 },
    { t: 'mould', box: [.29, .73, .71, .84], m: .01 },
  ] },
  // Pushtirang-krem + tilla: yuqori panelda vaza-panjara bezak, pastki panelda romb panjara
  S029: { c: 'krem', a: 'gold', ma: 1, items: [
    { t: 'panel', box: [.15, .06, .85, .6], k: 'flat', m: .022, in: .035, gx: 1 },
    { t: 'panel', box: [.15, .66, .85, .92], k: 'flat', m: .022, in: .035 },
    { t: 'strip', mat: 'gold', w: .006, l: [.476, .17, .6, .22, .4, .22, .524, .17, .4, .19, .6, .27, .4, .27, .6, .19, .4, .24, .475, .27, .525, .27, .6, .24] },
    { t: 'strip', mat: 'gold', w: .006, l: [.597, .71, .76, .775, .24, .775, .402, .71, .435, .71, .76, .84, .24, .84, .565, .71, .274, .711, .696, .88, .304, .88, .726, .711, .24, .762, .534, .88, .466, .88, .76, .762, .24, .827, .371, .88, .629, .88, .76, .827] },
    { t: 'orn', k: 'crest', x: .5, y: .13, s: .5, fl: 1 },
    { t: 'orn', k: 'scroll', x: .4, y: .22, s: .16, d: -1, rot: -60, mx: 1 },
    { t: 'orn', k: 'crest', x: .5, y: .3, s: .26, fl: 1 },
    { t: 'orn', k: 'garland', x: .5, y: .56, s: .4 },
  ] },
  // Qizg'ish yong'oq (olcha): segment arkli yuqori panel (marjonli qirra), o'yma tojlar; pastki panel (yog'och rangida bezak)
  S030: { c: 'olcha', items: [
    { t: 'panel', box: [.13, .05, .87, .6], top: 'seg', th: .04, bot: 'seg', bh: .02, m: .03, in: .035, gx: 1 },
    { t: 'panel', box: [.13, .65, .87, .93], top: 'seg', th: .025, m: .03, in: .035 },
    { t: 'orn', k: 'crest', x: .5, y: .13, s: .36, a: 0 },
    { t: 'orn', k: 'scrolls', x: .5, y: .55, s: .44, a: 0 },
    { t: 'orn', k: 'crest', x: .5, y: .73, s: .36, a: 0 },
    { t: 'orn', k: 'rosette', x: .5, y: .83, s: .07, a: 0 },
  ] },
  // Oq + tilla: ikki panel, markaziy tilla bezaklar
  S031: { c: 'oq', a: 'gold', items: [
    { t: 'panel', box: [.13, .06, .86, .62], bot: 'wave', bh: .03, k: 'flat', m: .02, in: .035, ma: 1, gx: 1 },
    { t: 'panel', box: [.13, .69, .86, .935], top: 'ogee', th: .04, k: 'flat', m: .02, in: .035, ma: 1 },
    { t: 'orn', k: 'crest', x: .5, y: .07, s: .5, fl: 1 },
    { t: 'orn', k: 'medallion', x: .5, y: .1, s: .14 },
    { t: 'orn', k: 'crest', x: .5, y: .49, s: .46 },
    { t: 'orn', k: 'medallion', x: .5, y: .55, s: .16 },
    { t: 'orn', k: 'garland', x: .5, y: .6, s: .56 },
    { t: 'orn', k: 'crest', x: .5, y: .72, s: .44, fl: 1 },
    { t: 'orn', k: 'corner', q: 'bl', x: .18, y: .9, s: .1, mx: 1 },
  ] },
  // Kulrang + tilla: bitta baland panel, ichki ramka, markazda vertikal bezak o'qi (lilya, toj, medalon, osma)
  S032: { c: 'kulrang', a: 'gold', items: [
    { t: 'panel', box: [.11, .04, .89, .94], k: 'flat', m: .025, in: .035, gx: 1 },
    { t: 'mould', box: [.2, .1, .8, .88], cn: 'scoop', cr: .06, m: .014, ma: 1 },
    { t: 'orn', k: 'fleur', x: .5, y: .33, s: .14 },
    { t: 'orn', k: 'crest', x: .5, y: .43, s: .42 },
    { t: 'orn', k: 'medallion', x: .5, y: .52, s: .26 },
    { t: 'orn', k: 'crest', x: .5, y: .61, s: .42, fl: 1 },
    { t: 'orn', k: 'stud', x: .5, y: .7, s: .03 },
    { t: 'orn', k: 'corner', q: 'bl', x: .23, y: .85, s: .09, mx: 1 },
  ] },
  // Och yong'oq (dub): oddiy ikki panel, yuqori panelda "archa" shpon naqshi (diagonal frezalar)
  S033: { c: 'dub', items: [
    { t: 'panel', box: [.12, .04, .88, .55], k: 'flat', m: .025, in: .03, gx: 1 },
    { t: 'panel', box: [.12, .6, .88, .93], k: 'flat', m: .025, in: .04 },
    { t: 'groove', w: .003, l: [.5, .07, .5, .52, .5, .2, .16, .07, .5, .2, .84, .07, .5, .33, .16, .2, .5, .33, .84, .2, .5, .46, .16, .33, .5, .46, .84, .33] },
  ] },
  // Zamonaviy: to'q yong'oq, karnizsiz; tilla diagonal qo'ymalar (ikki ichma-ich "<" burchak, vertikal va yon chiziqlar)
  S034: { c: 'qora-yongoq', a: 'gold', kz: 'none', items: [
    { t: 'strip', mat: 'gold', w: .014, l: [.03, .38, .97, .05, .03, .6, .97, .93, .22, .53, .97, .24, .22, .53, .97, .83, .47, .53, .97, .33, .47, .53, .97, .73] },
    { t: 'strip', mat: 'gold', w: .014, l: [.22, .03, .22, .4, .22, .53, .22, .68, .47, .22, .47, .53, .47, .8, .47, .97] },
  ] },
  // Zamonaviy: kulrang-moviy, karnizsiz; butun polotno bo'ylab "archa" (yolka) frezalar
  S035: { c: 'kulrang', kz: 'none', items: [
    { t: 'groove', w: .005, l: [.5, .03, .5, .97] },
    { t: 'groove', w: .005, l: [.5, .04, .06, .13], rep: [11, 0, .08] },
    { t: 'groove', w: .005, l: [.5, .04, .94, .13], rep: [11, 0, .08] },
  ] },
  // Zamonaviy: to'q ko'k-kulrang, karnizsiz; ruchka yonida vertikal naqshli (qora + xrom) tasma
  S036: { c: 'kok', a: 'chrome', kz: 'none', items: [
    { t: 'strip', mat: 'black', w: .05, l: [.1, .03, .1, .97] },
    { t: 'strip', mat: 'chrome', w: .008, l: [.07, .03, .07, .97, .13, .03, .13, .97] },
    { t: 'orn', k: 'fleur', x: .1, y: .12, s: .045, rep: [9, 0, .095] },
  ] },
});
