// DOOR SPEC: Hi-Tech (H001–H032) — polotno ko'rinishi kod bilan (2D chizma + 3D). Sxema: tools/SPEC-GUIDE.md
// Koordinatalar polotno ulushlarida: x 0..1 (chapdan, ruchka CHAPDA — fotodagi kabi), y 0..1 (tepadan).
// Tekshirish: tools/spec-preview.html?models=H001,H002  (3D: &mode=3d)
// Bu faylni faqat shu kolleksiya agenti tahrirlaydi. Kalitlar alfavit tartibida.
window.DOOR_SPECS = Object.assign(window.DOOR_SPECS || {}, {
  // Ikkita to'liq bo'yli satin oyna chizig'i, alyuminiy hoshiya, o'rtada frezalangan tor panel
  H001: { c: 'yongoq', a: 'silver', edge: 'alu', items: [
    { t: 'glass', box: [.15, .035, .39, .94], g: 'satin', m: .008, ma: 1, mx: 1 },
    { t: 'groove', box: [.44, .035, .56, .94], w: .005 },
    { t: 'groove', l: [0, .965, 1, .965], w: .004 },
  ] },
  // Yong'oq, ramka-stoyka chiziqlari, o'rtada vertikal profilli tor panel
  H002: { c: 'yongoq', items: [
    { t: 'mould', box: [.405, .03, .595, .925], m: .02 },
    { t: 'groove', box: [.45, .065, .55, .89], w: .004 },
    { t: 'groove', l: [.13, 0, .13, .945, .87, 0, .87, .945, .13, .945, .87, .945], w: .005 },
  ] },
  // H002 kabi, profil o'rtasida ingichka vertikal oyna tasma
  H003: { c: 'yongoq', a: 'silver', items: [
    { t: 'mould', box: [.41, .03, .59, .93], m: .018 },
    { t: 'glass', box: [.475, .035, .525, .905], g: 'satin', m: .008, ma: 1 },
    { t: 'groove', l: [.13, 0, .13, .945, .87, 0, .87, .945, .13, .945, .87, .945], w: .005 },
  ] },
  // Katta matli oyna, ikki gorizontal naqsh-bandi (qumli chiziqlar)
  H004: { c: 'yongoq', a: 'silver', items: [
    { t: 'glass', box: [.14, .035, .86, .94], g: 'frost', m: .01, bw: .005, bars: [
      'M .18 .18 H .82 V .27 H .18 Z', 'M .21 .2 H .79 V .25 H .21 Z',
      'M .18 .65 H .82 V .74 H .18 Z', 'M .21 .67 H .79 V .72 H .21 Z'] },
    { t: 'groove', l: [0, .965, 1, .965], w: .004 },
  ] },
  // Yong'oq, ikki gorizontal qiya qirrali panel
  H005: { c: 'yongoq', items: [
    { t: 'panel', box: [.142, .18, .85, .262], m: .02, b: .025, gx: 1 },
    { t: 'panel', box: [.142, .656, .85, .736], m: .02, b: .025, gx: 1 },
    { t: 'groove', l: [.125, 0, .125, .944, .87, 0, .87, .944, .125, .944, .87, .944], w: .005 },
  ] },
  // Ikki gorizontal oq oyna tasma, atrofida freza ramka
  H006: { c: 'yongoq', a: 'silver', edge: 'alu', items: [
    { t: 'glass', box: [.2, .205, .8, .228], g: 'satin', m: .006, ma: 1 },
    { t: 'glass', box: [.2, .678, .8, .701], g: 'satin', m: .006, ma: 1 },
    { t: 'groove', box: [.15, .18, .85, .25], w: .005 },
    { t: 'groove', box: [.15, .653, .85, .723], w: .005 },
  ] },
  // Oq, ramka chiziqlari, o'rtadan pastda bitta gorizontal alyuminiy qo'yma
  H007: { c: 'oq', items: [
    { t: 'groove', l: [.133, 0, .133, .927, .87, 0, .87, .927, .133, .927, .87, .927, .133, .578, .87, .578], w: .005 },
    { t: 'strip', l: [.18, .537, .83, .537], w: .016, mat: 'alu' },
  ] },
  // Oq, ramka chiziqlari, ikki gorizontal alyuminiy qo'yma (tepada va pastda)
  H008: { c: 'oq', items: [
    { t: 'groove', l: [.13, 0, .13, .93, .865, 0, .865, .93, .13, .93, .865, .93,
      .13, .195, .865, .195, .13, .255, .865, .255, .13, .71, .865, .71, .13, .79, .865, .79], w: .005 },
    { t: 'strip', l: [.2, .225, .8, .225, .2, .75, .8, .75], w: .016, mat: 'alu' },
  ] },
  // Oq, ikki oilali to'lqin frezalar (sinusoidlar kesishib "ko'z" hosil qiladi)
  H009: { c: 'oq', items: [
    { t: 'groove', w: .005, rep: [9, 0, .11], p: 'M 0 .065 C .16 .028 .32 .028 .48 .065 C .65 .102 .83 .102 1 .065 M 0 .065 C .16 .102 .32 .102 .48 .065 C .65 .028 .83 .028 1 .065' },
  ] },
  // Oq, ramka (stoyka) chiziqlari va uchta gorizontal rigel frezasi
  H010: { c: 'oq', items: [
    { t: 'groove', w: .006, l: [.133, 0, .133, .93, .87, 0, .87, .93, .133, .27, .87, .27, .133, .497, .87, .497, .133, .72, .87, .72, .133, .93, .87, .93] },
  ] },
  // Oq, tasodifiy diagonal kesishgan frezalar
  H011: { c: 'oq', items: [
    { t: 'groove', w: .005, l: [.355, 0, .105, 1, .25, 1, 1, .1, 0, .1, 1, .653, .38, 0, 1, .262, 0, .53, 1, .27, 0, .67, 1, .94, .51, 1, 1, .78, 0, .16, .5, 0] },
  ] },
  // Oq, to'rtta to'liq enli gorizontal freza
  H012: { c: 'oq', items: [
    { t: 'groove', w: .007, l: [0, .107, 1, .107, 0, .329, 1, .329, 0, .55, 1, .55, 0, .771, 1, .771] },
  ] },
  // Oq, to'rtta gorizontal freza (fotoda ruchka o'ngda; simmetrik)
  H013: { c: 'oq', items: [
    { t: 'groove', w: .006, l: [0, .144, 1, .144, 0, .362, 1, .362, 0, .579, 1, .579, 0, .795, 1, .795] },
  ] },
  // Krem, bitta katta yumaloq qirrali tekis panel (fotoda ruchka o'ngda; simmetrik)
  H014: { c: 'krem', items: [
    { t: 'panel', box: [.1, .03, .9, .92], k: 'flat', m: .018, cn: 'round', cr: .02, gx: 1 },
  ] },
  // Oq, ruchka atrofini aylanib o'tuvchi uchta vertikal freza
  H015: { c: 'oq', items: [
    { t: 'groove', w: .007, p: 'M .114 .03 L .114 .383 C .16 .395 .186 .42 .186 .449 C .186 .478 .16 .503 .114 .516 L .114 .9 ' +
      'M .178 .06 L .178 .367 C .235 .385 .26 .415 .26 .451 C .26 .487 .235 .517 .178 .535 L .178 .84 ' +
      'M .24 .12 L .24 .358 C .3 .38 .327 .415 .327 .452 C .327 .489 .3 .524 .24 .545 L .24 .78' },
  ] },
  // Oq, olti burchakli "asalari uyasi" frezalari
  H016: { c: 'oq', items: [
    { t: 'groove', w: .005, p: 'M 0 .123 L .122 .168 L .402 .131 L .627 .211 L 1 .163 M .402 .131 L .43 0 M .847 0 L 1 .053 ' +
      'M .122 .168 L .066 .283 L 0 .278 M .066 .283 L .285 .366 L .566 .331 L .78 .404 L 1 .381 M .627 .211 L .566 .331 ' +
      'M .285 .366 L .212 .484 L 0 .45 M .78 .404 L .722 .529 M .212 .484 L .444 .564 L .722 .529 L .944 .6 L 1 .59 ' +
      'M .444 .564 L .395 .685 L .098 .72 L 0 .68 M .944 .6 L .88 .73 M .395 .685 L .61 .77 L .88 .73 L 1 .77 ' +
      'M .098 .72 L .037 .84 L 0 .845 M .61 .77 L .54 .885 M .037 .84 L .256 .92 L .54 .885 L .76 .96 L 1 .93 M .256 .92 L .23 1 M .76 .96 L .735 1' },
  ] },
  // Antrasit, singan diagonal frezalar
  H017: { c: 'antrasit', items: [
    { t: 'groove', w: .007, l: [0, .098, .276, .173, .276, .173, 1, .4, .276, .173, .57, 0, .859, .354, 0, .705, 1, .785, .11, 1] },
  ] },
  // Moviy (eng yaqini ko'k), H017 dagi kabi singan diagonal frezalar
  H018: { c: 'kok', items: [
    { t: 'groove', w: .007, l: [0, .19, .19, .236, .19, .236, 1, .442, .19, .236, .548, 0, .758, .384, 0, .71, 1, .828, .227, 1] },
  ] },
  // Kulrang, to'rtta to'liq enli gorizontal freza
  H019: { c: 'kulrang', items: [
    { t: 'groove', w: .007, l: [0, .103, 1, .103, 0, .329, 1, .329, 0, .552, 1, .552, 0, .777, 1, .777] },
  ] },
  // Och kulrang, ikkita vertikal va ikkita gorizontal freza (xoch-to'r)
  H020: { c: 'kulrang', items: [
    { t: 'groove', w: .007, l: [.207, 0, .207, 1, .793, 0, .793, 1, 0, .429, 1, .429, 0, .508, 1, .508] },
  ] },
  // Ko'k, tasodifiy diagonal frezalar (fotoda ruchka o'ngda — ko'zgu qilingan)
  H021: { c: 'kok', items: [
    { t: 'groove', w: .007, l: [0.797, 0, 0, 0.105, 0.797, 0, 0.268, 1, 1, 0.383, 0, 0.055, 0.39, 0, 0, 0.19, 1, 0.646, 0, 0.378, 0, 0.267, 1, 0.74, 1, 0.92, 0, 0.71, 1, 0.99, 0, 0.79] },
  ] },
  // Zumrad, olti burchakli frezalar
  H022: { c: 'yashil', items: [
    { t: 'groove', w: .006, p: 'M 0 .166 L .139 .204 L .409 .171 L .627 .247 L 1 .198 M .409 .171 L .473 .055 L .73 .024 L .96 .095 L 1 .085 M .73 .024 L .71 0 M .473 .055 L .27 0 ' +
      'M .139 .204 L .075 .322 L 0 .31 M .075 .322 L .293 .396 L .571 .363 L .784 .436 L 1 .408 M .627 .247 L .571 .363 ' +
      'M .293 .396 L .229 .51 L 0 .53 M .784 .436 L .717 .551 M .229 .51 L .447 .585 L .717 .551 L 1 .631 ' +
      'M .447 .585 L .395 .702 L .1 .737 L 0 .7 M .395 .702 L .601 .777 L .938 .742 L 1 .76 M .938 .742 L 1 .631 ' +
      'M .1 .737 L .036 .858 L 0 .85 M .036 .858 L .293 .919 L .55 .884 L .756 .965 L 1 .935 M .601 .777 L .55 .884 M .293 .919 L .27 1 M .756 .965 L .74 1' },
  ] },
  // Oq, ruchka ostida bitta to'liq enli qora qo'yma
  H023: { c: 'oq', items: [
    { t: 'strip', l: [0, .471, 1, .471], w: .012, mat: 'black' },
  ] },
  // Oq, ikkita to'liq bo'yli vertikal qora qo'yma
  H024: { c: 'oq', items: [
    { t: 'strip', l: [.189, 0, .189, 1, .811, 0, .811, 1], w: .012, mat: 'black' },
  ] },
  // Oq, ruchka atrofida ikkita gorizontal qora qo'yma
  H025: { c: 'oq', items: [
    { t: 'strip', l: [0, .428, 1, .428, 0, .479, 1, .479], w: .012, mat: 'black' },
  ] },
  // Oq, to'rtta gorizontal qora qo'yma va o'rtada vertikal freza
  H026: { c: 'oq', items: [
    { t: 'groove', w: .005, l: [.5, 0, .5, 1] },
    { t: 'strip', l: [0, .129, 1, .129, 0, .348, 1, .348, 0, .566, 1, .566, 0, .785, 1, .785], w: .012, mat: 'black' },
  ] },
  // Pushti (ro'yxatda yo'q — eng yaqini olcha), turli o'lchamdagi aylana frezalar
  H027: { c: 'olcha', items: [
    { t: 'groove', w: .006, p: 'M 0.501 0.112 L 0.498 0.135 L 0.49 0.157 L 0.476 0.179 L 0.456 0.2 L 0.43 0.22 L 0.4 0.24 L 0.365 0.258 L 0.325 0.274 L 0.282 0.289 L 0.234 0.303 L 0.184 0.314 L 0.131 0.324 L 0.075 0.332 L 0.018 0.337 ' +
      'M 0.456 0.025 L 0.476 0.046 L 0.49 0.068 L 0.498 0.09 L 0.501 0.112 ' +
      'M 0.862 0.011 L 0.773 0.023 L 0.681 0.032 L 0.588 0.037 L 0.493 0.039 L 0.399 0.037 L 0.305 0.032 L 0.213 0.023 L 0.124 0.011 ' +
      'M 0.987 0.401 L 0.948 0.401 L 0.909 0.401 L 0.87 0.398 L 0.832 0.395 L 0.795 0.39 L 0.759 0.383 L 0.726 0.376 L 0.694 0.367 L 0.665 0.357 L 0.639 0.346 L 0.616 0.334 L 0.595 0.321 L 0.579 0.307 L 0.565 0.293 L 0.556 0.279 L 0.55 0.264 L 0.548 0.249 L 0.55 0.234 L 0.556 0.219 L 0.565 0.205 L 0.579 0.191 L 0.595 0.177 L 0.616 0.164 L 0.639 0.152 L 0.665 0.141 L 0.694 0.131 L 0.726 0.122 L 0.759 0.115 L 0.795 0.108 L 0.832 0.103 L 0.87 0.1 L 0.909 0.097 L 0.948 0.097 L 0.987 0.097 ' +
      'M 0.993 0.17 L 0.984 0.169 L 0.975 0.169 L 0.966 0.167 L 0.957 0.166 L 0.949 0.164 L 0.942 0.162 L 0.935 0.159 L 0.928 0.157 L 0.923 0.154 L 0.918 0.151 L 0.914 0.147 L 0.91 0.144 L 0.908 0.141 L 0.907 0.137 L 0.906 0.133 L 0.907 0.13 L 0.908 0.126 L 0.91 0.123 L 0.914 0.119 L 0.918 0.116 L 0.923 0.113 L 0.928 0.11 L 0.935 0.107 L 0.942 0.105 L 0.949 0.103 L 0.957 0.101 L 0.966 0.099 L 0.975 0.098 L 0.984 0.097 L 0.993 0.097 ' +
      'M 0.3 0.485 L 0.299 0.497 L 0.294 0.509 L 0.287 0.52 L 0.276 0.532 L 0.263 0.542 L 0.247 0.552 L 0.228 0.562 L 0.207 0.571 L 0.184 0.579 L 0.159 0.586 L 0.133 0.592 L 0.105 0.597 L 0.075 0.601 L 0.045 0.604 L 0.015 0.606 ' +
      'M 0.015 0.365 L 0.045 0.367 L 0.075 0.37 L 0.105 0.374 L 0.133 0.379 L 0.159 0.385 L 0.184 0.392 L 0.207 0.4 L 0.228 0.409 L 0.247 0.418 L 0.263 0.428 L 0.276 0.439 L 0.287 0.45 L 0.294 0.462 L 0.299 0.473 L 0.3 0.485 ' +
      'M 0.057 0.515 L 0.123 0.5 L 0.193 0.487 L 0.265 0.477 L 0.34 0.47 L 0.416 0.466 L 0.493 0.464 L 0.57 0.466 L 0.646 0.47 L 0.721 0.477 L 0.794 0.487 L 0.863 0.5 L 0.929 0.515 L 0.991 0.532 ' +
      'M 0.314 0.837 L 0.311 0.863 L 0.301 0.888 L 0.284 0.913 L 0.262 0.938 L 0.233 0.961 L 0.198 0.983 ' +
      'M 0.008 0.619 L 0.062 0.634 L 0.112 0.651 L 0.158 0.671 L 0.198 0.691 L 0.233 0.713 L 0.262 0.737 L 0.284 0.761 L 0.301 0.786 L 0.311 0.811 L 0.314 0.837 ' +
      'M 0.972 0.863 L 0.941 0.861 L 0.911 0.858 L 0.882 0.854 L 0.853 0.849 L 0.827 0.843 L 0.802 0.836 L 0.779 0.828 L 0.758 0.819 L 0.739 0.81 L 0.723 0.8 L 0.71 0.789 L 0.7 0.778 L 0.692 0.766 L 0.687 0.754 L 0.686 0.743 L 0.687 0.731 L 0.692 0.719 L 0.7 0.708 L 0.71 0.696 L 0.723 0.686 L 0.739 0.676 L 0.758 0.666 L 0.779 0.657 L 0.802 0.649 L 0.827 0.642 L 0.853 0.636 L 0.882 0.631 L 0.911 0.627 L 0.941 0.624 L 0.972 0.622 ' },
  ] },
  // Oq, pastda vertikal dasta bo'lib, tepaga yelpig'ichdek tarqaluvchi egri frezalar
  H028: { c: 'oq', items: [
    { t: 'groove', w: .006, mx: 1, p: 'M .47 1 L .47 .48 C .47 .264 .427 .15 .42 0 M .444 1 L .444 .52 C .444 .286 .279 .15 .25 0 ' +
      'M .417 1 L .417 .56 C .417 .308 .131 .15 .08 0 M .39 1 L .39 .6 C .39 .384 .117 .14 0 .12 ' +
      'M .363 1 L .363 .64 C .363 .46 .109 .26 0 .24 M .336 1 L .336 .68 C .336 .536 .101 .38 0 .36' },
  ] },
  // Oq, kulrang qo'yma chiziqlar: katta "]" qavs va o'ng tomonda ikki burchak
  H029: { c: 'oq', items: [
    { t: 'groove', w: .011, p: 'M 0 .057 L .694 .057 L .694 .858 L 0 .858 M .543 0 L .543 .172 L 1 .172 M .543 1 L .543 .693 L 1 .693' },
  ] },
  // Oq, singan to'g'ri chiziqli frezalar
  H030: { c: 'oq', items: [
    { t: 'groove', w: .006, l: [.353, 0, .617, .3, 0, .42, .97, .236, .252, .375, 1, .685, .78, .595, .605, 1] },
  ] },
  // Oq, uchta uzun qiya freza (X va uchburchak)
  H031: { c: 'oq', items: [
    { t: 'groove', w: .006, l: [.158, 0, .426, 1, .316, 0, .158, 1, .316, .154, .657, 1] },
  ] },
  // Oq, ikkita vertikal freza, ruchka balandligida "qum soat" kabi qisilgan
  H032: { c: 'oq', items: [
    { t: 'groove', w: .007, p: 'M .172 0 L .172 .39 C .172 .425 .238 .415 .244 .44 C .238 .465 .172 .455 .172 .49 L .172 1 ' +
      'M .331 0 L .331 .39 C .331 .425 .265 .415 .259 .44 C .265 .465 .331 .455 .331 .49 L .331 1' },
  ] },
});
