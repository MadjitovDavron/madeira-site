// DOOR SPEC: Premium P096–P178 (va -2 variantlar) — polotno ko'rinishi kod bilan (2D chizma + 3D). Sxema: tools/SPEC-GUIDE.md
// Koordinatalar polotno ulushlarida: x 0..1 (chapdan, ruchka CHAPDA — fotodagi kabi), y 0..1 (tepadan).
// Ikki tabaqali fotolarda (P096–P164, P175–P178) fotodagi O'NG tabaqa yozilgan; ikkinchisini chizgich ko'zgu qiladi.
// Tekshirish: tools/spec-preview.html?models=P096,P097  (3D: &mode=3d)
// Bu faylni faqat shu kolleksiya agenti tahrirlaydi. Kalitlar alfavit tartibida.
window.DOOR_SPECS = Object.assign(window.DOOR_SPECS || {}, {
  // Katta "C" yoy, ichida X-kesishgan oyna bo'laklari; tepada va pastda yoy bilan kesilgan panellar
  P096: { c: 'yongoq', items: [
    { t: 'panel', p: 'M .19 .03 L .845 .03 L .845 .33 L .671 .33 C .604 .2 .44 .09 .19 .03 Z' },
    { t: 'panel', p: 'M .19 .95 L .845 .95 L .845 .65 L .671 .65 C .604 .78 .44 .89 .19 .95 Z' },
    { t: 'glass', g: 'amber', m: .025, p: 'M .103 .15 C .296 .19 .459 .29 .537 .39 C .402 .4 .267 .43 .19 .47 L .103 .41 Z' },
    { t: 'glass', g: 'amber', m: .025, p: 'M .103 .83 C .296 .79 .459 .69 .537 .59 C .402 .58 .267 .55 .19 .51 L .103 .57 Z' },
    { t: 'glass', g: 'amber', m: .02, p: 'M .305 .49 C .382 .45 .479 .43 .565 .43 C .585 .47 .585 .51 .565 .55 C .479 .55 .382 .53 .305 .49 Z' },
    { t: 'mould', p: 'M .074 .07 C .392 .14 .633 .3 .633 .49 C .633 .68 .392 .84 .074 .91', m: .035 },
  ] },
  // Chap ustun: diagonal panellar orasida o'q-uchli oyna; o'ng ustun: 3 panel
  P097: { c: 'yongoq', items: [
    { t: 'panel', p: 'M .142 .03 L .411 .03 L .411 .34 L .142 .21 Z' },
    { t: 'glass', g: 'amber', m: .025, p: 'M .132 .28 L .411 .45 L .411 .52 L .132 .71 Z' },
    { t: 'panel', p: 'M .142 .78 L .411 .61 L .411 .96 L .142 .96 Z' },
    { t: 'panel', box: [.537, .03, .845, .36] },
    { t: 'panel', box: [.537, .41, .845, .54] },
    { t: 'panel', box: [.537, .59, .845, .96] },
  ] },
  // Chorak doira katta oyna, ichida D-oyna; pastda panellar
  P098: { c: 'yongoq', items: [
    { t: 'glass', g: 'amber', m: .03, p: 'M .132 .03 C .537 .05 .825 .25 .825 .55 C .691 .57 .575 .62 .498 .7 C .488 .48 .344 .35 .132 .34 Z' },
    { t: 'glass', g: 'amber', m: .03, p: 'M .132 .39 C .325 .39 .45 .52 .45 .74 L .132 .74 Z' },
    { t: 'panel', p: 'M .585 .03 L .845 .03 L .845 .22 C .787 .13 .7 .07 .585 .03 Z', k: 'flat' },
    { t: 'panel', box: [.151, .79, .431, .96] },
    { t: 'panel', p: 'M .565 .7 C .633 .64 .729 .61 .845 .6 L .845 .96 L .565 .96 Z' },
  ] },
  // P096 dizayni, oynasiz (bo'laklar yog'och panel)
  P099: { c: 'yongoq', items: [
    { t: 'panel', p: 'M .19 .03 L .845 .03 L .845 .33 L .671 .33 C .604 .2 .44 .09 .19 .03 Z' },
    { t: 'panel', p: 'M .19 .95 L .845 .95 L .845 .65 L .671 .65 C .604 .78 .44 .89 .19 .95 Z' },
    { t: 'panel', m: .025, p: 'M .103 .15 C .296 .19 .459 .29 .537 .39 C .402 .4 .267 .43 .19 .47 L .103 .41 Z', gx: 1 },
    { t: 'panel', m: .025, p: 'M .103 .83 C .296 .79 .459 .69 .537 .59 C .402 .58 .267 .55 .19 .51 L .103 .57 Z', gx: 1 },
    { t: 'panel', m: .02, p: 'M .305 .49 C .382 .45 .479 .43 .565 .43 C .585 .47 .585 .51 .565 .55 C .479 .55 .382 .53 .305 .49 Z', gx: 1 },
    { t: 'mould', p: 'M .074 .07 C .392 .14 .633 .3 .633 .49 C .633 .68 .392 .84 .074 .91', m: .035 },
  ] },
  // Katta oyna o'ng tomoni yoy bilan, o'roqsimon panel
  P100: { c: 'yongoq', items: [
    { t: 'glass', g: 'amber', m: .03, p: 'M .122 .03 L .488 .03 C .71 .08 .825 .2 .825 .32 C .614 .38 .459 .5 .402 .63 L .122 .63 Z' },
    { t: 'panel', p: 'M .585 .03 L .845 .03 L .845 .25 C .787 .14 .7 .07 .585 .03 Z', k: 'flat' },
    { t: 'panel', p: 'M .845 .4 C .633 .46 .498 .58 .498 .7 C .498 .82 .614 .9 .748 .95 L .845 .95 Z' },
    { t: 'panel', p: 'M .122 .7 L .373 .7 C .392 .8 .45 .89 .537 .95 L .122 .95 Z' },
    { t: 'mould', p: 'M .845 .35 C .556 .42 .411 .56 .411 .7 C .411 .8 .479 .9 .585 .97', m: .03 },
  ] },
  // Klassik: segment arkli 2×4 raskladkali oyna, arkli pastki panel
  P101: { c: 'yongoq', items: [
    { t: 'glass', box: [.12, .03, .88, .61], top: 'seg', th: .04, g: 'amber', m: .035, grid: [2, 4] },
    { t: 'panel', box: [.12, .66, .88, .95], top: 'seg', th: .03 },
  ] },
  // S-simon oyna bo'laklari, chapda egri panel, o'ngda o'roq panel
  P102: { c: 'yongoq', items: [
    { t: 'panel', p: 'M .12 .03 L .46 .03 C .42 .2 .3 .34 .12 .43 Z' },
    { t: 'glass', g: 'amber', m: .025, p: 'M .77 .03 L .88 .03 C .87 .15 .79 .27 .6 .31 C .7 .22 .76 .12 .77 .03 Z' },
    { t: 'glass', g: 'amber', m: .025, p: 'M .45 .35 L .72 .35 C .6 .43 .52 .52 .5 .62 L .12 .62 C .2 .5 .33 .41 .45 .35 Z' },
    { t: 'glass', g: 'amber', m: .025, p: 'M .15 .68 L .46 .68 C .5 .79 .6 .87 .72 .92 L .2 .92 C .2 .82 .18 .74 .15 .68 Z' },
    { t: 'panel', p: 'M .88 .4 C .7 .47 .6 .6 .6 .72 C .6 .83 .66 .9 .76 .95 L .88 .95 Z' },
  ] },
  // P098 dizayni (bir tabaqali)
  P103: { like: 'P098' },
  // P100 dizayni, oynasiz
  P104: { c: 'olcha', items: [
    { t: 'panel', m: .03, p: 'M .122 .03 L .488 .03 C .71 .08 .825 .2 .825 .32 C .614 .38 .459 .5 .402 .63 L .122 .63 Z', gx: 1 },
    { t: 'panel', p: 'M .585 .03 L .845 .03 L .845 .25 C .787 .14 .7 .07 .585 .03 Z', k: 'flat' },
    { t: 'panel', p: 'M .845 .4 C .633 .46 .498 .58 .498 .7 C .498 .82 .614 .9 .748 .95 L .845 .95 Z' },
    { t: 'panel', p: 'M .122 .7 L .373 .7 C .392 .8 .45 .89 .537 .95 L .122 .95 Z' },
    { t: 'mould', p: 'M .845 .35 C .556 .42 .411 .56 .411 .7 C .411 .8 .479 .9 .585 .97', m: .03 },
  ] },
  // Barg/o'roq shaklli oynalar, uchburchak va egri panellar
  P105: { c: 'yongoq', items: [
    { t: 'panel', p: 'M .286 .03 L .845 .03 L .845 .18 L .633 .28 Z' },
    { t: 'glass', g: 'amber', m: .025, p: 'M .132 .17 C .286 .25 .392 .35 .459 .47 L .132 .51 Z' },
    { t: 'glass', g: 'amber', m: .025, p: 'M .517 .47 C .498 .65 .363 .8 .171 .9 C .19 .72 .344 .55 .517 .47 Z' },
    { t: 'panel', p: 'M .845 .33 L .845 .72 L .585 .83 C .585 .62 .681 .46 .845 .33 Z' },
    { t: 'panel', p: 'M .267 .96 C .421 .88 .614 .84 .845 .82 L .845 .96 Z' },
  ] },
  // Ikki ustun: kichik panellar va ikkita tik oyna
  P106: { c: 'yongoq', items: [
    { t: 'panel', box: [.132, .03, .411, .15] },
    { t: 'glass', box: [.132, .21, .411, .56], g: 'amber', m: .03 },
    { t: 'panel', box: [.132, .62, .411, .74] },
    { t: 'panel', box: [.132, .8, .411, .95] },
    { t: 'panel', box: [.585, .03, .845, .15] },
    { t: 'panel', box: [.585, .21, .845, .33] },
    { t: 'glass', box: [.585, .39, .845, .74], g: 'amber', m: .03 },
    { t: 'panel', box: [.585, .8, .845, .95] },
  ] },
  // P108 dizayni, oynasiz
  P107: { c: 'yongoq', items: [
    { t: 'panel', box: [.122, .03, .344, .21] },
    { t: 'panel', m: .03, p: 'M .122 .29 L .363 .29 L .806 .48 L .363 .67 L .122 .67 Z', gx: 1 },
    { t: 'panel', box: [.122, .74, .344, .96] },
    { t: 'panel', p: 'M .488 .03 L .845 .03 L .845 .4 L .488 .24 Z' },
    { t: 'panel', p: 'M .488 .73 L .845 .57 L .845 .96 L .488 .96 Z' },
  ] },
  // O'q-uchli katta oyna, diagonal panellar
  P108: { c: 'yongoq', items: [
    { t: 'panel', box: [.122, .03, .344, .21] },
    { t: 'glass', g: 'amber', m: .03, p: 'M .122 .29 L .363 .29 L .806 .48 L .363 .67 L .122 .67 Z' },
    { t: 'panel', box: [.122, .74, .344, .96] },
    { t: 'panel', p: 'M .488 .03 L .845 .03 L .845 .4 L .488 .24 Z' },
    { t: 'panel', p: 'M .488 .73 L .845 .57 L .845 .96 L .488 .96 Z' },
  ] },
  // Quyosh: yarim doira oyna, atrofida halqa va nurlar (yuqori nurlar oynali)
  P109: { c: 'yongoq', items: [
    { t: 'glass', g: 'amber', m: .03, p: 'M .09 .371 L .1 .371 L .12 .372 L .14 .374 L .159 .377 L .178 .38 L .197 .383 L .215 .387 L .232 .392 L .248 .397 L .264 .402 L .279 .408 L .293 .414 L .306 .421 L .317 .428 L .328 .435 L .338 .443 L .346 .45 L .353 .458 L .359 .466 L .364 .475 L .367 .483 L .369 .491 L .37 .5 L .369 .509 L .367 .517 L .364 .525 L .359 .534 L .353 .542 L .346 .55 L .338 .557 L .328 .565 L .317 .572 L .306 .579 L .293 .586 L .279 .592 L .264 .598 L .248 .603 L .232 .608 L .215 .613 L .197 .617 L .178 .62 L .159 .623 L .14 .626 L .12 .628 L .1 .629 L .09 .629 Z' },
    { t: 'glass', g: 'amber', m: .025, p: 'M .102 .03 L .583 .03 L .222 .328 L .105 .316 L .102 .295 Z' },
    { t: 'glass', g: 'amber', m: .025, p: 'M .677 .03 L .87 .03 L .87 .202 L .414 .357 L .373 .37 L .302 .345 L .309 .333 Z' },
    { t: 'glass', g: 'amber', m: .025, p: 'M .87 .247 L .87 .403 L .495 .44 L .477 .44 L .43 .4 L .441 .393 Z' },
    { t: 'glass', g: 'amber', m: .025, p: 'M .87 .439 L .87 .561 L .506 .525 L .497 .522 L .506 .475 Z' },
    { t: 'panel', p: 'M .87 .597 L .87 .753 L .441 .607 L .43 .6 L .474 .563 L .495 .56 Z' },
    { t: 'panel', p: 'M .87 .798 L .87 .96 L .665 .96 L .306 .664 L .302 .654 L .366 .633 L .414 .643 Z' },
    { t: 'panel', p: 'M .571 .96 L .102 .96 L .102 .702 L .105 .684 L .221 .672 Z' },
    { t: 'mould', p: 'M .06 .345 L .108 .346 L .156 .35 L .201 .357 L .245 .366 L .285 .377 L .321 .39 L .353 .406 L .38 .423 L .401 .441 L .416 .46 L .426 .48 L .429 .5 L .426 .52 L .416 .54 L .401 .559 L .38 .578 L .353 .594 L .321 .61 L .285 .623 L .245 .634 L .201 .643 L .156 .65 L .108 .654 L .06 .655', m: .03 },
  ] },
  // Yelpig'ich: uchta egri oyna bo'lagi, pastda egri panel
  P110: { c: 'olcha', items: [
    { t: 'glass', g: 'amber', m: .03, p: 'M .11 .025 L .58 .025 C .45 .18 .35 .4 .32 .59 L .11 .59 Z' },
    { t: 'glass', g: 'amber', m: .025, p: 'M .84 .045 L .84 .31 C .72 .4 .64 .5 .58 .62 L .43 .63 C .5 .4 .66 .18 .84 .045 Z' },
    { t: 'glass', g: 'amber', m: .025, p: 'M .84 .45 L .84 .72 C .78 .7 .72 .69 .67 .7 C .7 .6 .76 .51 .84 .45 Z' },
    { t: 'panel', p: 'M .11 .66 C .45 .64 .74 .75 .86 .91 L .11 .91 Z' },
  ] },
  // Quyosh: yarim doira oyna, halqa va yog'och nurlar
  P111: { c: 'yongoq', items: [
    { t: 'glass', g: 'amber', m: .03, p: 'M .11 .361 L .124 .361 L .145 .363 L .166 .365 L .187 .367 L .208 .371 L .227 .374 L .247 .379 L .265 .384 L .283 .389 L .3 .395 L .316 .401 L .331 .408 L .344 .415 L .357 .422 L .369 .43 L .379 .438 L .388 .446 L .396 .455 L .402 .464 L .407 .473 L .41 .482 L .413 .491 L .413 .5 L .413 .509 L .41 .518 L .407 .527 L .402 .536 L .396 .545 L .388 .554 L .379 .562 L .369 .57 L .357 .578 L .344 .585 L .331 .592 L .316 .599 L .3 .605 L .283 .611 L .265 .616 L .247 .621 L .227 .626 L .208 .629 L .187 .633 L .166 .635 L .145 .637 L .124 .639 L .11 .639 Z' },
    { t: 'panel', p: 'M .122 .03 L .443 .03 L .203 .307 L .131 .301 L .122 .277 Z' },
    { t: 'panel', p: 'M .532 .03 L .88 .03 L .88 .261 L .461 .375 L .417 .359 L .376 .343 L .325 .329 L .289 .32 L .285 .315 Z' },
    { t: 'panel', p: 'M .88 .303 L .88 .429 L .542 .451 L .505 .41 L .522 .4 Z' },
    { t: 'panel', p: 'M .88 .465 L .88 .535 L .569 .515 L .555 .513 L .556 .489 L .569 .485 Z' },
    { t: 'panel', p: 'M .88 .571 L .88 .697 L .522 .6 L .502 .593 L .542 .549 Z' },
    { t: 'panel', p: 'M .88 .739 L .88 .96 L .523 .96 L .282 .682 L .326 .671 L .376 .657 L .417 .641 L .461 .625 Z' },
    { t: 'panel', p: 'M .434 .96 L .122 .96 L .122 .719 L .124 .699 L .194 .694 L .226 .719 Z' },
    { t: 'mould', p: 'M .08 .33 L .133 .331 L .185 .336 L .235 .343 L .282 .353 L .326 .365 L .366 .38 L .401 .397 L .431 .415 L .454 .435 L .471 .456 L .481 .478 L .485 .5 L .481 .522 L .471 .544 L .454 .565 L .431 .585 L .401 .603 L .366 .62 L .326 .635 L .282 .647 L .235 .657 L .185 .664 L .133 .669 L .08 .67', m: .03 },
  ] },
  // Katta oyna o'ng tomoni yoy, yonida o'roq oyna, pastda arkli panel
  P112: { c: 'yongoq', items: [
    { t: 'glass', g: 'amber', m: .03, p: 'M .13 .04 L .82 .04 C .65 .2 .5 .4 .45 .61 L .13 .61 Z' },
    { t: 'glass', g: 'amber', m: .025, p: 'M .84 .24 L .84 .655 L .57 .63 C .62 .47 .72 .33 .84 .24 Z' },
    { t: 'panel', box: [.13, .68, .84, .91], top: 'seg', th: .02 },
  ] },
  // P112 dizayni, oynasiz
  P113: { c: 'olcha', items: [
    { t: 'panel', m: .03, p: 'M .13 .04 L .82 .04 C .65 .2 .5 .4 .45 .61 L .13 .61 Z', gx: 1 },
    { t: 'panel', m: .025, p: 'M .84 .24 L .84 .655 L .57 .63 C .62 .47 .72 .33 .84 .24 Z', gx: 1 },
    { t: 'panel', box: [.13, .68, .84, .91], top: 'seg', th: .02 },
  ] },
  // P110 dizayni, oynasiz
  P114: { c: 'yongoq', items: [
    { t: 'panel', m: .03, p: 'M .11 .025 L .58 .025 C .45 .18 .35 .4 .32 .59 L .11 .59 Z', gx: 1 },
    { t: 'panel', m: .025, p: 'M .84 .045 L .84 .31 C .72 .4 .64 .5 .58 .62 L .43 .63 C .5 .4 .66 .18 .84 .045 Z', gx: 1 },
    { t: 'panel', m: .025, p: 'M .84 .45 L .84 .72 C .78 .7 .72 .69 .67 .7 C .7 .6 .76 .51 .84 .45 Z', gx: 1 },
    { t: 'panel', p: 'M .11 .66 C .45 .64 .74 .75 .86 .91 L .11 .91 Z' },
  ] },
  // Ikki ustun kichik panellar va ikkita tik oyna (P106 ning bir tabaqali varianti)
  P115: { c: 'yongoq', items: [
    { t: 'panel', box: [.12, .025, .42, .146] },
    { t: 'glass', box: [.12, .21, .42, .56], g: 'amber', m: .03 },
    { t: 'panel', box: [.12, .62, .42, .74] },
    { t: 'panel', box: [.12, .8, .42, .92] },
    { t: 'panel', box: [.57, .025, .88, .146] },
    { t: 'panel', box: [.57, .2, .88, .325] },
    { t: 'glass', box: [.57, .38, .88, .74], g: 'amber', m: .03 },
    { t: 'panel', box: [.57, .8, .88, .92] },
  ] },
  // Uchburchak va egri uzun panellar (oynasiz)
  P116: { c: 'olcha', items: [
    { t: 'panel', box: [.13, .025, .49, .155] },
    { t: 'panel', box: [.6, .025, .88, .15] },
    { t: 'panel', p: 'M .18 .2 L .48 .19 L .42 .53 Z', gx: 1 },
    { t: 'panel', p: 'M .58 .19 L .88 .18 L .88 .4 C .87 .55 .83 .67 .78 .76 C .7 .6 .62 .4 .58 .19 Z', gx: 1 },
    { t: 'panel', p: 'M .12 .41 C .25 .53 .38 .66 .5 .77 L .12 .77 Z' },
    { t: 'panel', p: 'M .12 .815 L .7 .815 L .78 .89 L .12 .89 Z' },
  ] },
  // Yarim doira oyna va o'roq oyna, yoy bilan kesilgan tepa/pastki panellar
  P117: { c: 'yongoq', items: [
    { t: 'panel', p: 'M .13 .025 L .85 .025 L .85 .1 C .68 .14 .52 .22 .45 .29 L .13 .29 Z' },
    { t: 'glass', g: 'amber', m: .03, p: 'M .13 .37 A .26 .1 0 0 1 .13 .57 Z' },
    { t: 'glass', g: 'amber', m: .03, p: 'M .86 .16 C .47 .33 .47 .61 .86 .78 Z' },
    { t: 'panel', p: 'M .13 .92 L .85 .92 L .85 .84 C .68 .8 .52 .72 .45 .65 L .13 .65 Z' },
  ] },
  // Ikki kesishgan doira yoyi: markazda vesika oyna, to'rt burchak oynalari
  P118: { c: 'qora-yongoq', items: [
    { t: 'panel', box: [.13, .025, .86, .17], bot: 'dip', bh: .025 },
    { t: 'glass', g: 'amber', m: .025, p: 'M .13 .2 L .4 .2 C .32 .26 .28 .34 .27 .44 L .13 .44 Z', mx: 1 },
    { t: 'glass', g: 'amber', m: .025, p: 'M .13 .74 L .4 .74 C .32 .68 .28 .6 .27 .5 L .13 .5 Z', mx: 1 },
    { t: 'glass', g: 'amber', m: .03, p: 'M .5 .28 C .62 .37 .62 .57 .5 .66 C .38 .57 .38 .37 .5 .28 Z' },
    { t: 'panel', box: [.13, .78, .86, .92], top: 'dip', th: .025 },
    { t: 'mould', p: 'M .14 .18 C .78 .25 .78 .69 .14 .76', m: .03, mx: 1 },
  ] },
  // Konsentrik yarim halqalar (chap o'rtada markaz), tepada/pastda yoy bilan kesilgan panellar
  P119: { c: 'yongoq', items: [
    { t: 'panel', p: 'M .12 .025 L .88 .025 L .88 .29 L .753 .29 L .12 .155 Z' },
    { t: 'panel', p: 'M .753 .63 L .88 .63 L .88 .92 L .12 .92 L .12 .765 Z' },
    { t: 'panel', p: 'M .12 .195 L .185 .197 L .25 .202 L .313 .208 L .374 .217 L .432 .229 L .488 .242 L .54 .258 L .587 .275 L .631 .295 L .669 .315 L .702 .337 L .73 .36 L .751 .384 L .767 .409 L .776 .435 L .779 .46 L .776 .485 L .767 .511 L .751 .536 L .73 .56 L .702 .583 L .669 .605 L .631 .625 L .587 .645 L .54 .662 L .488 .678 L .432 .691 L .374 .703 L .313 .712 L .25 .718 L .185 .723 L .12 .725 L .12 .645 L .165 .643 L .21 .64 L .253 .635 L .295 .629 L .336 .621 L .374 .611 L .41 .6 L .442 .588 L .472 .575 L .499 .56 L .521 .545 L .54 .529 L .555 .512 L .566 .495 L .572 .478 L .574 .46 L .572 .442 L .566 .425 L .555 .408 L .54 .391 L .521 .375 L .499 .36 L .472 .345 L .442 .332 L .41 .32 L .374 .309 L .336 .299 L .295 .291 L .253 .285 L .21 .28 L .165 .277 L .12 .275 Z', gx: 1 },
    { t: 'panel', p: 'M .12 .305 L .158 .307 L .195 .309 L .231 .314 L .266 .319 L .299 .326 L .331 .334 L .361 .343 L .388 .353 L .413 .364 L .435 .376 L .453 .389 L .469 .402 L .481 .416 L .49 .431 L .496 .445 L .497 .46 L .496 .475 L .49 .489 L .481 .504 L .469 .518 L .453 .531 L .435 .544 L .413 .556 L .388 .567 L .361 .577 L .331 .586 L .299 .594 L .266 .601 L .231 .606 L .195 .611 L .158 .613 L .12 .615 L .12 .58 L .149 .578 L .177 .576 L .205 .573 L .231 .568 L .257 .563 L .281 .557 L .304 .55 L .325 .542 L .343 .533 L .36 .524 L .374 .514 L .386 .504 L .396 .493 L .402 .482 L .406 .471 L .408 .46 L .406 .449 L .402 .438 L .396 .427 L .386 .416 L .374 .406 L .36 .396 L .343 .387 L .325 .378 L .304 .37 L .281 .363 L .257 .357 L .231 .352 L .205 .347 L .177 .344 L .149 .342 L .12 .34 Z' },
    { t: 'panel', p: 'M .12 .37 L .13 .371 L .145 .372 L .16 .373 L .174 .375 L .188 .377 L .202 .379 L .215 .382 L .228 .385 L .24 .389 L .252 .392 L .263 .396 L .274 .401 L .283 .405 L .292 .41 L .3 .415 L .307 .42 L .313 .426 L .319 .431 L .323 .437 L .326 .442 L .329 .448 L .33 .454 L .331 .46 L .33 .466 L .329 .472 L .326 .478 L .323 .483 L .319 .489 L .313 .494 L .307 .5 L .3 .505 L .292 .51 L .283 .515 L .274 .519 L .263 .524 L .252 .528 L .24 .531 L .228 .535 L .215 .538 L .202 .541 L .188 .543 L .174 .545 L .16 .547 L .145 .548 L .13 .549 L .12 .55 Z' },
  ] },
  // P119 dizayni, katta halqa oynali
  P120: { c: 'yongoq', items: [
    { t: 'panel', p: 'M .13 .025 L .86 .025 L .86 .315 L .738 .315 L .723 .312 L .131 .18 Z' },
    { t: 'panel', p: 'M .715 .662 L .738 .655 L .86 .655 L .86 .92 L .13 .92 L .13 .79 Z' },
    { t: 'glass', g: 'amber', m: .03, p: 'M .13 .22 L .192 .222 L .253 .227 L .313 .233 L .371 .243 L .427 .254 L .479 .268 L .529 .283 L .574 .301 L .615 .32 L .652 .34 L .683 .362 L .709 .385 L .73 .41 L .744 .434 L .753 .46 L .756 .485 L .753 .51 L .744 .536 L .73 .56 L .709 .585 L .683 .608 L .652 .63 L .615 .65 L .574 .669 L .529 .687 L .479 .702 L .427 .716 L .371 .727 L .313 .737 L .253 .743 L .192 .748 L .13 .75 L .13 .67 L .173 .668 L .215 .665 L .256 .66 L .296 .653 L .335 .645 L .371 .636 L .405 .625 L .436 .613 L .464 .6 L .489 .585 L .511 .57 L .529 .554 L .543 .537 L .553 .52 L .559 .503 L .561 .485 L .559 .467 L .553 .45 L .543 .433 L .529 .416 L .511 .4 L .489 .385 L .464 .37 L .436 .357 L .405 .345 L .371 .334 L .335 .325 L .296 .317 L .256 .31 L .215 .305 L .173 .302 L .13 .3 Z' },
    { t: 'panel', p: 'M .13 .33 L .166 .332 L .201 .335 L .235 .339 L .268 .344 L .3 .351 L .33 .359 L .358 .368 L .384 .378 L .408 .389 L .428 .401 L .446 .414 L .461 .428 L .473 .441 L .481 .456 L .486 .47 L .488 .485 L .486 .5 L .481 .514 L .473 .529 L .461 .542 L .446 .556 L .428 .569 L .408 .581 L .384 .592 L .358 .602 L .33 .611 L .3 .619 L .268 .626 L .235 .631 L .201 .635 L .166 .638 L .13 .64 L .13 .605 L .157 .603 L .184 .601 L .21 .598 L .236 .593 L .26 .588 L .283 .582 L .304 .575 L .324 .567 L .342 .558 L .357 .549 L .371 .539 L .382 .529 L .391 .518 L .398 .507 L .401 .496 L .403 .485 L .401 .474 L .398 .463 L .391 .452 L .382 .441 L .371 .431 L .357 .421 L .342 .412 L .324 .403 L .304 .395 L .283 .388 L .26 .382 L .236 .377 L .21 .372 L .184 .369 L .157 .367 L .13 .365 Z' },
    { t: 'panel', p: 'M .13 .395 L .139 .396 L .153 .397 L .167 .398 L .181 .4 L .194 .402 L .207 .404 L .22 .407 L .232 .41 L .244 .414 L .255 .417 L .265 .421 L .275 .426 L .284 .43 L .293 .435 L .3 .44 L .307 .445 L .313 .451 L .318 .456 L .322 .462 L .325 .467 L .328 .473 L .329 .479 L .33 .485 L .329 .491 L .328 .497 L .325 .503 L .322 .508 L .318 .514 L .313 .519 L .307 .525 L .3 .53 L .293 .535 L .284 .54 L .275 .544 L .265 .549 L .255 .553 L .244 .556 L .232 .56 L .22 .563 L .207 .566 L .194 .568 L .181 .57 L .167 .572 L .153 .573 L .139 .574 L .13 .575 Z' },
  ] },
  // Chapda ikki egri oyna, o'ngda yoy bilan kesilgan ikki panel
  P121: { c: 'yongoq', items: [
    { t: 'glass', g: 'amber', m: .03, p: 'M .14 .04 C .3 .12 .42 .27 .45 .41 L .14 .41 Z' },
    { t: 'glass', g: 'amber', m: .03, p: 'M .14 .46 L .45 .46 C .42 .65 .3 .82 .15 .9 Z' },
    { t: 'panel', p: 'M .3 .025 L .86 .025 L .86 .45 L .62 .41 C .59 .26 .47 .11 .3 .025 Z' },
    { t: 'panel', p: 'M .62 .5 L .86 .46 L .86 .92 L .3 .92 C .47 .84 .59 .7 .62 .5 Z' },
  ] },
  // Yarim linza oyna, o'ngda o'roq panel, tepa/pastki panellar uchli
  'P121-2': { c: 'yongoq', items: [
    { t: 'panel', box: [.14, .024, .85, .24], bot: 'gothic', bh: .07 },
    { t: 'glass', g: 'amber', m: .03, p: 'M .14 .21 C .52 .3 .52 .66 .14 .75 Z' },
    { t: 'panel', p: 'M .86 .22 L .86 .74 C .66 .66 .6 .56 .6 .48 C .6 .4 .66 .3 .86 .22 Z' },
    { t: 'panel', box: [.14, .72, .85, .92], top: 'gothic', th: .07 },
  ] },
  // Katta o'roq oyna, o'ngda uch panel
  P122: { c: 'yongoq', items: [
    { t: 'glass', g: 'amber', m: .03, p: 'M .14 .04 C .62 .25 .62 .7 .14 .9 Z' },
    { t: 'panel', p: 'M .31 .025 L .85 .025 L .85 .19 L .5 .19 C .44 .13 .38 .07 .31 .025 Z' },
    { t: 'panel', p: 'M .62 .25 L .85 .25 L .85 .62 L .62 .62 C .6 .5 .6 .37 .62 .25 Z' },
    { t: 'panel', p: 'M .31 .92 L .85 .92 L .85 .67 L .62 .67 C .55 .76 .43 .86 .31 .92 Z' },
  ] },
  // D-oyna, yoy bilan kesilgan ikki katta panel
  'P122-2': { c: 'yongoq', items: [
    { t: 'glass', g: 'amber', m: .03, p: 'M .14 .19 C .5 .3 .5 .64 .14 .75 Z' },
    { t: 'panel', p: 'M .14 .024 L .85 .024 L .85 .44 L .56 .44 C .53 .29 .41 .17 .14 .12 Z' },
    { t: 'panel', p: 'M .14 .92 L .85 .92 L .85 .5 L .56 .5 C .53 .65 .41 .77 .14 .82 Z' },
  ] },
  // Konsentrik yoylar: D-oyna, o'roq tasma panel, burchak panellari
  P123: { c: 'yongoq', items: [
    { t: 'glass', g: 'amber', m: .03, p: 'M .13 .22 C .56 .32 .56 .62 .13 .72 Z' },
    { t: 'panel', p: 'M .13 .04 C .66 .12 .8 .36 .8 .47 C .8 .58 .66 .82 .13 .9 L .13 .84 C .56 .76 .66 .56 .66 .47 C .66 .38 .56 .18 .13 .1 Z' },
    { t: 'panel', p: 'M .4 .025 L .87 .025 L .87 .25 C .78 .14 .62 .06 .4 .025 Z' },
    { t: 'panel', p: 'M .4 .92 L .87 .92 L .87 .7 C .78 .81 .62 .88 .4 .92 Z' },
  ] },
  // P121-2 dizayni (bir tabaqali)
  'P123-2': { like: 'P121-2' },
  // P123 dizayni (ikki tabaqali fotoning o'ng tabaqasi)
  P124: { like: 'P123' },
  // P123 dizayni, o'roq tasma radial shtapiklar bilan bo'lingan
  'P124-2': { like: 'P123', add: [
    { t: 'mould', p: 'M .451 .317 L .564 .263 M .608 .412 L .776 .391 M .608 .528 L .776 .549 M .451 .623 L .564 .677', m: .02 },
  ] },
  // P118 dizayni (bir tabaqali)
  P125: { like: 'P118' },
  // Yarim ellips oyna, katta yoy tasmalar, burchak panellari
  'P125-2': { c: 'yongoq', items: [
    { t: 'glass', g: 'amber', m: .03, p: 'M .69 .14 C .42 .24 .34 .42 .34 .55 C .34 .68 .45 .76 .69 .78 Z' },
    { t: 'panel', p: 'M .14 .025 L .55 .025 C .38 .08 .24 .15 .14 .25 Z' },
    { t: 'panel', p: 'M .86 .79 L .86 .92 L .42 .92 C .6 .89 .75 .85 .86 .79 Z' },
    { t: 'mould', p: 'M .86 .04 C .32 .18 .22 .4 .22 .55 C .22 .68 .4 .74 .7 .76', m: .03 },
  ] },
  // P122 dizayni, oynasiz
  P126: { c: 'olcha', items: [
    { t: 'panel', m: .03, p: 'M .14 .04 C .62 .25 .62 .7 .14 .9 Z', gx: 1 },
    { t: 'panel', p: 'M .31 .025 L .85 .025 L .85 .19 L .5 .19 C .44 .13 .38 .07 .31 .025 Z' },
    { t: 'panel', p: 'M .62 .25 L .85 .25 L .85 .62 L .62 .62 C .6 .5 .6 .37 .62 .25 Z' },
    { t: 'panel', p: 'M .31 .92 L .85 .92 L .85 .67 L .62 .67 C .55 .76 .43 .86 .31 .92 Z' },
  ] },
  // D-oyna, yoy bilan kesilgan katta panel, pastda o'roq va uchburchak panellar
  'P126-2': { c: 'yongoq', items: [
    { t: 'glass', g: 'amber', m: .03, p: 'M .14 .18 C .55 .28 .55 .7 .14 .8 Z' },
    { t: 'panel', p: 'M .14 .025 L .85 .025 L .85 .5 L .67 .52 C .63 .33 .48 .2 .14 .14 Z' },
    { t: 'panel', p: 'M .85 .57 L .85 .92 C .66 .86 .56 .78 .56 .71 C .58 .63 .7 .58 .85 .57 Z' },
    { t: 'panel', p: 'M .14 .92 L .52 .92 L .52 .79 C .4 .83 .26 .87 .14 .89 Z' },
  ] },
  // P121 dizayni, oynasiz
  P127: { c: 'yongoq', items: [
    { t: 'panel', m: .03, p: 'M .14 .04 C .3 .12 .42 .27 .45 .41 L .14 .41 Z', gx: 1 },
    { t: 'panel', m: .03, p: 'M .14 .46 L .45 .46 C .42 .65 .3 .82 .15 .9 Z', gx: 1 },
    { t: 'panel', p: 'M .3 .025 L .86 .025 L .86 .45 L .62 .41 C .59 .26 .47 .11 .3 .025 Z' },
    { t: 'panel', p: 'M .62 .5 L .86 .46 L .86 .92 L .3 .92 C .47 .84 .59 .7 .62 .5 Z' },
  ] },
  // P125-2 dizayni (bir tabaqali)
  'P127-2': { like: 'P125-2' },
  // P117 dizayni: yarim doira oyna, o'roq panel
  P128: { c: 'yongoq', items: [
    { t: 'panel', p: 'M .13 .025 L .85 .025 L .85 .1 C .68 .14 .52 .22 .45 .29 L .13 .29 Z' },
    { t: 'glass', g: 'amber', m: .03, p: 'M .13 .37 A .26 .1 0 0 1 .13 .57 Z' },
    { t: 'panel', p: 'M .86 .16 C .47 .33 .47 .61 .86 .78 Z' },
    { t: 'panel', p: 'M .13 .92 L .85 .92 L .85 .84 C .68 .8 .52 .72 .45 .65 L .13 .65 Z' },
  ] },
  // D-oyna, S-egri chegarali katta panel
  'P128-2': { c: 'yongoq', items: [
    { t: 'glass', g: 'amber', m: .03, p: 'M .14 .18 C .55 .28 .55 .7 .14 .8 Z' },
    { t: 'panel', p: 'M .14 .025 L .85 .025 L .85 .78 C .7 .74 .62 .64 .64 .52 C .62 .33 .48 .2 .14 .14 Z' },
    { t: 'panel', p: 'M .14 .92 L .85 .92 L .85 .86 C .7 .85 .6 .81 .53 .77 C .42 .83 .28 .87 .14 .89 Z' },
  ] },
  // P124-2 dizayni (bir tabaqali)
  P129: { like: 'P124-2' },
  // P122-2 dizayni (bir tabaqali)
  P130: { like: 'P122-2' },
  // P128-2 dizayni (bir tabaqali)
  P131: { like: 'P128-2', c: 'olcha' },
  // P126-2 dizayni (bir tabaqali)
  P132: { like: 'P126-2' },
  // Diagonal barg shaklli katta oq oyna, egri tepa/pastki panellar
  P133: { c: 'yongoq', items: [
    { t: 'panel', p: 'M .15 .025 L .86 .025 L .86 .17 C .6 .2 .35 .25 .15 .31 Z' },
    { t: 'glass', g: 'frost', m: .03, p: 'M .15 .73 C .18 .45 .45 .27 .86 .23 C .87 .5 .65 .7 .15 .73 Z' },
    { t: 'panel', p: 'M .15 .92 L .86 .92 L .86 .67 C .65 .76 .4 .8 .15 .82 Z' },
  ] },
  // O'roq va yarim linza oynalar, yoy bilan kesilgan panellar
  P134: { c: 'yongoq', items: [
    { t: 'glass', g: 'amber', m: .03, p: 'M .15 .05 C .4 .14 .54 .32 .53 .5 C .42 .44 .3 .42 .15 .43 Z' },
    { t: 'glass', g: 'amber', m: .03, p: 'M .15 .49 C .3 .49 .41 .53 .45 .6 C .4 .68 .28 .74 .15 .76 Z' },
    { t: 'panel', p: 'M .32 .025 L .86 .025 L .86 .57 L .6 .57 C .63 .35 .52 .14 .32 .025 Z' },
    { t: 'panel', p: 'M .15 .92 L .86 .92 L .86 .63 C .55 .63 .3 .7 .15 .83 Z' },
  ] },
  // Egri tepa/pastki panellar, o'rtada D-simon katta panel (oynasiz)
  P135: { c: 'qora-yongoq', items: [
    { t: 'panel', p: 'M .12 .025 L .88 .025 L .88 .16 C .6 .17 .3 .24 .12 .31 Z' },
    { t: 'panel', p: 'M .14 .42 C .3 .28 .6 .21 .88 .21 L .88 .5 C .75 .66 .45 .73 .14 .74 Z', gx: 1 },
    { t: 'panel', p: 'M .12 .92 L .88 .92 L .88 .64 C .7 .73 .4 .78 .12 .79 Z' },
  ] },
  // Baland panel, barg shaklli oyna, kichik panellar
  P136: { c: 'qora-yongoq', items: [
    { t: 'panel', p: 'M .14 .025 L .59 .025 L .59 .52 C .56 .6 .52 .66 .49 .71 L .14 .71 Z' },
    { t: 'panel', p: 'M .67 .025 L .87 .025 L .87 .17 C .8 .19 .72 .21 .67 .22 Z' },
    { t: 'glass', g: 'amber', m: .03, p: 'M .87 .25 L .87 .4 C .82 .55 .66 .65 .5 .68 C .53 .48 .66 .32 .87 .25 Z' },
    { t: 'panel', box: [.14, .75, .35, .91] },
    { t: 'panel', p: 'M .44 .91 L .87 .91 L .87 .63 C .72 .71 .56 .75 .44 .77 Z' },
  ] },
  // Vitraj: D-oyna, o'roq va gulbarg oynalar, egri panellar
  P137: { c: 'yongoq', items: [
    { t: 'panel', p: 'M .15 .025 L .6 .025 C .57 .1 .5 .17 .42 .2 L .15 .2 Z' },
    { t: 'glass', g: 'stained', m: .03, p: 'M .15 .25 C .55 .32 .55 .58 .15 .66 Z' },
    { t: 'glass', g: 'stained', m: .025, p: 'M .86 .06 L .86 .2 C .78 .25 .7 .28 .62 .29 C .66 .18 .75 .1 .86 .06 Z' },
    { t: 'glass', g: 'stained', m: .025, p: 'M .86 .32 L .86 .47 C .8 .63 .62 .75 .3 .79 C .5 .69 .66 .5 .86 .32 Z' },
    { t: 'panel', p: 'M .15 .91 L .86 .91 L .86 .65 C .7 .78 .45 .85 .15 .87 Z' },
  ] },
  // Vitraj: ikki bo'lakli chap oyna va baland o'ng oyna, egri panellar
  P138: { c: 'yongoq', items: [
    { t: 'panel', p: 'M .14 .025 L .78 .025 C .7 .12 .58 .2 .47 .24 C .35 .2 .22 .14 .14 .09 Z' },
    { t: 'glass', g: 'stained', m: .025, p: 'M .15 .19 C .37 .25 .47 .36 .48 .48 L .15 .48 Z' },
    { t: 'glass', g: 'stained', m: .025, p: 'M .15 .53 L .48 .53 C .46 .62 .4 .68 .3 .71 L .15 .71 Z' },
    { t: 'glass', g: 'stained', m: .025, p: 'M .86 .08 L .86 .62 C .75 .64 .66 .66 .59 .67 C .56 .45 .64 .2 .86 .08 Z' },
    { t: 'panel', p: 'M .14 .91 L .86 .91 L .86 .7 C .6 .74 .35 .77 .14 .79 Z' },
  ] },
  // P137 dizayni: faqat D-oyna vitraj, qolganlari yog'och
  P139: { c: 'yongoq', items: [
    { t: 'panel', p: 'M .15 .025 L .6 .025 C .57 .1 .5 .17 .42 .2 L .15 .2 Z' },
    { t: 'glass', g: 'stained', m: .03, p: 'M .15 .25 C .55 .32 .55 .58 .15 .66 Z' },
    { t: 'panel', p: 'M .86 .06 L .86 .2 C .78 .25 .7 .28 .62 .29 C .66 .18 .75 .1 .86 .06 Z' },
    { t: 'panel', p: 'M .86 .32 L .86 .47 C .8 .63 .62 .75 .3 .79 C .5 .69 .66 .5 .86 .32 Z' },
    { t: 'panel', p: 'M .15 .91 L .86 .91 L .86 .65 C .7 .78 .45 .85 .15 .87 Z' },
  ] },
  // Vitraj D-oyna, oq o'roq oyna, yoy bilan kesilgan panellar
  P140: { c: 'yongoq', items: [
    { t: 'panel', p: 'M .15 .025 L .86 .025 L .86 .27 C .75 .27 .66 .29 .6 .32 C .5 .24 .32 .18 .15 .17 Z' },
    { t: 'glass', g: 'stained', m: .03, p: 'M .15 .24 C .55 .3 .55 .56 .15 .62 Z' },
    { t: 'glass', g: 'frost', m: .025, p: 'M .84 .31 C .86 .55 .62 .74 .18 .76 L .18 .7 C .55 .67 .72 .52 .72 .39 C .75 .35 .79 .32 .84 .31 Z' },
    { t: 'panel', p: 'M .15 .91 L .86 .91 L .86 .7 C .65 .78 .4 .81 .15 .82 Z' },
  ] },
  // P136 dizayni (bir tabaqali)
  P141: { like: 'P136', c: 'yongoq' },
  // P134 dizayni (bir tabaqali)
  P142: { like: 'P134', c: 'qora-yongoq' },
  // P138 dizayni (bir tabaqali)
  P143: { like: 'P138', c: 'qora-yongoq' },
  // P140 dizayni (bir tabaqali)
  P144: { like: 'P140' },
  // Vitraj: to'lqinli tepali katta oyna, tutqich yonida D-panel, pastki panel
  P145: { c: 'qora-yongoq', items: [
    { t: 'panel', p: 'M .42 .025 L .87 .025 L .87 .1 C .72 .09 .56 .055 .42 .025 Z' },
    { t: 'glass', g: 'stained', m: .03, p: 'M .15 .06 C .4 .05 .6 .09 .85 .14 L .85 .46 C .79 .49 .78 .54 .8 .58 L .5 .58 C .45 .53 .3 .5 .15 .51 Z' },
    { t: 'panel', p: 'M .15 .55 A .28 .085 0 0 1 .15 .72 Z' },
    { t: 'panel', p: 'M .15 .91 L .85 .91 L .85 .64 C .72 .66 .6 .68 .55 .75 L .15 .76 Z' },
  ] },
  // To'lqinli tepali katta naqshli oyna, D-panel, pastki panel
  P146: { c: 'olcha', items: [
    { t: 'glass', g: 'pattern', m: .03, p: 'M .16 .045 C .4 .04 .62 .07 .85 .13 L .85 .66 C .7 .64 .6 .6 .55 .55 C .52 .5 .45 .47 .38 .47 L .16 .47 Z' },
    { t: 'panel', p: 'M .15 .51 A .28 .09 0 0 1 .15 .69 Z' },
    { t: 'panel', box: [.16, .73, .85, .92] },
  ] },
  // P145 dizayni, oynasiz
  P147: { c: 'qora-yongoq', items: [
    { t: 'panel', p: 'M .42 .025 L .87 .025 L .87 .1 C .72 .09 .56 .055 .42 .025 Z' },
    { t: 'panel', m: .03, p: 'M .15 .06 C .4 .05 .6 .09 .85 .14 L .85 .46 C .79 .49 .78 .54 .8 .58 L .5 .58 C .45 .53 .3 .5 .15 .51 Z', gx: 1 },
    { t: 'panel', p: 'M .15 .55 A .28 .085 0 0 1 .15 .72 Z' },
    { t: 'panel', p: 'M .15 .91 L .85 .91 L .85 .64 C .72 .66 .6 .68 .55 .75 L .15 .76 Z' },
  ] },
  // Vitraj: egri katta oyna, o'ngda D-panel, pastda egri panel
  P148: { c: 'yongoq', items: [
    { t: 'glass', g: 'stained', m: .03, p: 'M .15 .025 L .58 .025 C .47 .12 .45 .3 .54 .44 C .61 .54 .7 .61 .8 .66 C .6 .62 .4 .55 .15 .5 Z' },
    { t: 'panel', p: 'M .87 .06 L .87 .4 C .72 .37 .64 .3 .64 .22 C .64 .14 .72 .08 .87 .06 Z' },
    { t: 'panel', p: 'M .15 .58 C .45 .62 .7 .7 .87 .74 L .87 .91 L .15 .91 Z' },
  ] },
  // Vitraj: tepasi egri katta oyna, burchak panel, S-egri pastki panel
  P149: { c: 'yongoq', items: [
    { t: 'glass', g: 'stained', m: .03, p: 'M .16 .05 C .3 .05 .45 .1 .55 .17 L .87 .21 L .87 .7 C .7 .66 .55 .57 .4 .56 L .16 .56 Z' },
    { t: 'panel', p: 'M .5 .025 L .87 .025 L .87 .16 L .6 .13 Z' },
    { t: 'panel', p: 'M .15 .62 L .4 .62 C .55 .63 .7 .72 .87 .77 L .87 .92 L .15 .92 Z' },
  ] },
  // Vitraj: segment arkli katta oyna, pastki arkli panel
  P150: { c: 'yongoq', items: [
    { t: 'glass', g: 'stained', m: .03, p: 'M .15 .1 C .35 .04 .65 .04 .87 .1 L .87 .67 C .65 .61 .35 .59 .15 .61 Z' },
    { t: 'panel', box: [.15, .71, .87, .92], top: 'seg', th: .03 },
  ] },
  // P149 dizayni, oynasiz
  P151: { c: 'yongoq', items: [
    { t: 'panel', m: .03, p: 'M .16 .05 C .3 .05 .45 .1 .55 .17 L .87 .21 L .87 .7 C .7 .66 .55 .57 .4 .56 L .16 .56 Z', gx: 1 },
    { t: 'panel', p: 'M .5 .025 L .87 .025 L .87 .16 L .6 .13 Z' },
    { t: 'panel', p: 'M .15 .62 L .4 .62 C .55 .63 .7 .72 .87 .77 L .87 .92 L .15 .92 Z' },
  ] },
  // S-egri katta oyna, kichik oyna, halqa ichida doira panel
  P152: { c: 'yongoq', items: [
    { t: 'glass', g: 'amber', m: .03, p: 'M .16 .025 L .88 .025 L .88 .59 L .7 .59 C .72 .48 .62 .41 .48 .39 C .3 .37 .19 .31 .16 .22 Z' },
    { t: 'glass', g: 'amber', m: .03, p: 'M .16 .29 C .24 .38 .38 .43 .5 .46 C .56 .49 .58 .53 .58 .57 L .48 .57 C .44 .53 .38 .52 .3 .52 L .16 .52 Z' },
    { t: 'panel', sh: 'circle', box: [.13, .565, .45, .685], k: 'flat' },
    { t: 'mould', sh: 'circle', box: [.06, .535, .52, .715], m: .025 },
    { t: 'panel', p: 'M .55 .65 L .88 .65 L .88 .91 L .16 .91 L .16 .75 C .32 .75 .48 .72 .55 .65 Z' },
  ] },
  // P146 dizayni, oynasiz
  P153: { c: 'yongoq', items: [
    { t: 'panel', m: .03, p: 'M .16 .045 C .4 .04 .62 .07 .85 .13 L .85 .66 C .7 .64 .6 .6 .55 .55 C .52 .5 .45 .47 .38 .47 L .16 .47 Z', gx: 1 },
    { t: 'panel', p: 'M .15 .51 A .28 .09 0 0 1 .15 .69 Z' },
    { t: 'panel', box: [.16, .73, .85, .92] },
  ] },
  // P152 dizayni, oynasiz
  P154: { c: 'yongoq', items: [
    { t: 'panel', m: .03, p: 'M .16 .025 L .88 .025 L .88 .59 L .7 .59 C .72 .48 .62 .41 .48 .39 C .3 .37 .19 .31 .16 .22 Z', gx: 1 },
    { t: 'panel', m: .03, p: 'M .16 .29 C .24 .38 .38 .43 .5 .46 C .56 .49 .58 .53 .58 .57 L .48 .57 C .44 .53 .38 .52 .3 .52 L .16 .52 Z', gx: 1 },
    { t: 'panel', sh: 'circle', box: [.13, .565, .45, .685], k: 'flat' },
    { t: 'mould', sh: 'circle', box: [.06, .535, .52, .715], m: .025 },
    { t: 'panel', p: 'M .55 .65 L .88 .65 L .88 .91 L .16 .91 L .16 .75 C .32 .75 .48 .72 .55 .65 Z' },
  ] },
  // S-egri chegarali katta panel, o'ngda D-panel, pastda egri panel (oynasiz)
  P155: { c: 'qora-yongoq', items: [
    { t: 'panel', p: 'M .12 .025 L .66 .025 C .46 .1 .44 .25 .58 .38 C .7 .48 .8 .56 .84 .66 C .65 .6 .4 .57 .12 .56 Z', gx: 1 },
    { t: 'panel', p: 'M .88 .07 L .88 .4 C .72 .37 .64 .3 .64 .23 C .64 .15 .72 .09 .88 .07 Z' },
    { t: 'panel', p: 'M .12 .63 C .45 .65 .7 .73 .88 .77 L .88 .92 L .12 .92 Z' },
  ] },
  // Klassik: yelkali arkli ikki panel
  P156: { c: 'yongoq', items: [
    { t: 'panel', box: [.13, .03, .88, .64], top: 'bell', th: .07, gx: 1 },
    { t: 'panel', box: [.13, .7, .88, .92], top: 'bell', th: .05 },
  ] },
  // Katta oyna, pastki o'ng burchagi yoy bilan kesilgan; D-panel, arkli pastki panel
  P157: { c: 'yongoq', items: [
    { t: 'glass', g: 'amber', m: .03, p: 'M .15 .03 L .88 .03 L .88 .36 C .65 .42 .5 .52 .45 .63 L .15 .64 Z' },
    { t: 'panel', p: 'M .88 .42 L .88 .64 L .56 .64 C .6 .54 .72 .46 .88 .42 Z' },
    { t: 'panel', box: [.15, .69, .88, .92], top: 'bell', th: .05 },
  ] },
  // Uch qator: chapda oynalar (yuqori va pastki egri), o'ngda panellar
  P158: { c: 'olcha', items: [
    { t: 'glass', g: 'amber', m: .03, p: 'M .13 .025 L .86 .025 C .65 .08 .52 .18 .47 .31 L .13 .31 Z' },
    { t: 'panel', p: 'M .87 .08 L .87 .31 L .57 .31 C .62 .2 .72 .12 .87 .08 Z' },
    { t: 'glass', box: [.13, .35, .44, .57], g: 'amber', m: .03 },
    { t: 'panel', box: [.57, .35, .87, .57] },
    { t: 'glass', g: 'amber', m: .03, p: 'M .13 .62 L .45 .62 C .4 .73 .3 .82 .15 .88 L .13 .88 Z' },
    { t: 'panel', p: 'M .57 .62 L .87 .62 L .87 .92 L .22 .92 C .38 .86 .5 .76 .57 .62 Z' },
  ] },
  // Arkli tepa va uchli past qismli katta panel; pastda ikki o'roq panel va uchburchak
  P159: { c: 'qora-yongoq', items: [
    { t: 'panel', box: [.15, .03, .86, .6], top: 'seg', th: .04, bot: 'gothic', bh: .1, gx: 1 },
    { t: 'panel', p: 'M .15 .58 C .38 .65 .42 .75 .42 .8 C .42 .86 .36 .9 .3 .92 L .15 .92 Z', mx: 1 },
    { t: 'panel', p: 'M .5 .85 L .63 .925 L .37 .925 Z', k: 'flat' },
  ] },
  // Egri katta panel, markazda linza panel, burchak va pastki panellar (oynasiz)
  P160: { c: 'olcha', items: [
    { t: 'panel', p: 'M .12 .05 C .38 .07 .58 .15 .6 .22 C .5 .4 .4 .55 .32 .7 L .12 .7 Z', gx: 1 },
    { t: 'panel', p: 'M .38 .025 L .87 .025 L .87 .22 C .75 .13 .6 .065 .38 .025 Z' },
    { t: 'panel', p: 'M .84 .27 C .86 .45 .75 .6 .5 .7 C .52 .5 .62 .35 .84 .27 Z' },
    { t: 'panel', p: 'M .12 .78 C .4 .76 .65 .7 .87 .62 L .87 .92 L .12 .92 Z' },
  ] },
  // Diagonal egri chiziqlar bilan bo'lingan to'rt panel (oynasiz)
  P161: { c: 'yongoq', items: [
    { t: 'panel', p: 'M .14 .02 L .49 .02 L .49 .2 C .42 .32 .28 .42 .15 .48 Z', gx: 1 },
    { t: 'panel', p: 'M .62 .02 L .86 .02 L .86 .4 C .78 .42 .7 .42 .56 .4 C .64 .28 .66 .15 .62 .02 Z' },
    { t: 'panel', p: 'M .15 .56 C .3 .53 .43 .5 .5 .48 C .46 .65 .4 .8 .32 .91 L .15 .91 Z' },
    { t: 'panel', p: 'M .86 .47 L .86 .91 L .45 .91 C .58 .78 .7 .6 .86 .47 Z' },
  ] },
  // Vitraj: yelkali arkli katta oyna, pastda yelkali panel
  P162: { c: 'yongoq', items: [
    { t: 'glass', box: [.14, .03, .86, .63], top: 'bell', th: .07, bot: 'bell', bh: .05, g: 'stained', m: .03 },
    { t: 'panel', box: [.14, .68, .86, .92], top: 'bell', th: .05 },
  ] },
  // P161 dizayni (bir tabaqali)
  P163: { like: 'P161', c: 'olcha' },
  // P116 dizayni, yuqori panellar va uzun egri bo'laklar oynali
  P164: { c: 'yongoq', items: [
    { t: 'glass', g: 'amber', m: .03, box: [.13, .025, .49, .155] },
    { t: 'glass', g: 'amber', m: .03, box: [.6, .025, .88, .15] },
    { t: 'glass', g: 'amber', m: .03, p: 'M .18 .2 L .48 .19 L .42 .53 Z' },
    { t: 'glass', g: 'amber', m: .03, p: 'M .58 .19 L .88 .18 L .88 .4 C .87 .55 .83 .67 .78 .76 C .7 .6 .62 .4 .58 .19 Z' },
    { t: 'panel', p: 'M .12 .41 C .25 .53 .38 .66 .5 .77 L .12 .77 Z' },
    { t: 'panel', p: 'M .12 .815 L .7 .815 L .78 .89 L .12 .89 Z' },
  ] },
  // P116 dizayni
  P165: { like: 'P116' },
  // P162 dizayni, oynasiz (yelkali arkli panellar)
  P166: { c: 'qora-yongoq', items: [
    { t: 'panel', box: [.14, .03, .86, .63], top: 'bell', th: .07, bot: 'bell', bh: .05, m: .03, gx: 1 },
    { t: 'panel', box: [.14, .68, .86, .92], top: 'bell', th: .05 },
  ] },
  // S-egri chegarali katta oyna, o'ngda D-panel, pastki panel
  P167: { c: 'yongoq', items: [
    { t: 'glass', g: 'amber', m: .03, p: 'M .15 .025 L .87 .025 L .87 .25 C .68 .27 .56 .32 .55 .42 L .55 .56 C .53 .66 .4 .74 .18 .76 L .15 .76 Z' },
    { t: 'panel', p: 'M .87 .31 L .87 .62 L .61 .62 L .61 .46 C .61 .38 .7 .32 .87 .31 Z' },
    { t: 'panel', p: 'M .15 .92 L .87 .92 L .87 .68 L .58 .68 C .47 .74 .32 .8 .15 .82 Z' },
  ] },
  // Uchli tepa panel, yoy bilan ajratilgan to'rt panel (oynasiz)
  P168: { c: 'yongoq', items: [
    { t: 'panel', box: [.15, .025, .87, .2], bot: 'gothic', bh: .07 },
    { t: 'panel', p: 'M .15 .21 C .35 .25 .44 .4 .44 .55 C .44 .64 .4 .7 .36 .74 L .15 .74 Z', gx: 1 },
    { t: 'panel', p: 'M .87 .21 L .87 .55 C .72 .55 .62 .58 .56 .62 C .56 .4 .66 .27 .87 .21 Z', gx: 1 },
    { t: 'panel', p: 'M .87 .61 L .87 .92 L .57 .92 L .57 .75 C .6 .67 .72 .62 .87 .61 Z' },
    { t: 'panel', p: 'M .15 .8 C .25 .8 .35 .78 .43 .75 L .43 .92 L .15 .92 Z' },
  ] },
  // Arkali: ark shtapigi, tepada yelpig'ich oynalar, uchta tik oyna va pastda uch panel
  P169: { c: 'yongoq', items: [
    { t: 'mould', box: [.07, .015, .93, .965], top: 'round', m: .03 },
    { t: 'glass', g: 'amber', m: .025, p: 'M .37 .045 C .45 .03 .55 .03 .63 .045 L .58 .16 L .42 .16 Z' },
    { t: 'glass', g: 'amber', m: .025, p: 'M .2 .16 C .21 .11 .25 .08 .31 .06 L .35 .16 Z', mx: 1 },
    { t: 'glass', box: [.22, .2, .36, .69], g: 'amber', m: .025, rep: [3, .21, 0] },
    { t: 'panel', box: [.22, .73, .36, .91], rep: [3, .21, 0] },
  ] },
  // Arkali: ark shtapigi, ikki yelpig'ich oyna, yumaloq tepali markaziy oyna, yon oynalar, pastda uch panel
  P170: { c: 'yongoq', items: [
    { t: 'mould', box: [.07, .015, .93, .965], top: 'round', m: .03 },
    { t: 'glass', g: 'amber', m: .025, p: 'M .15 .17 C .16 .11 .23 .06 .36 .04 L .36 .17 Z', mx: 1 },
    { t: 'glass', box: [.41, .07, .59, .63], top: 'round', g: 'amber', m: .025 },
    { t: 'glass', box: [.14, .21, .34, .63], g: 'amber', m: .025, mx: 1 },
    { t: 'panel', box: [.14, .69, .34, .91], mx: 1 },
    { t: 'panel', box: [.41, .69, .59, .91] },
  ] },
  // Arkali: ark shtapigi, yarim halqa panel, yumaloq tepali markaziy panel, yon va pastki panellar
  P171: { c: 'olcha', items: [
    { t: 'mould', box: [.07, .015, .93, .965], top: 'round', m: .03 },
    { t: 'panel', p: 'M .13 .18 C .15 .1 .3 .05 .5 .05 C .7 .05 .85 .1 .87 .18 L .7 .18 C .66 .12 .58 .1 .5 .1 C .42 .1 .34 .12 .3 .18 Z' },
    { t: 'panel', box: [.38, .13, .62, .6], top: 'round', gx: 1 },
    { t: 'panel', box: [.14, .22, .31, .37], mx: 1 },
    { t: 'panel', box: [.14, .41, .31, .6], mx: 1 },
    { t: 'panel', box: [.14, .65, .86, .9], top: 'seg', th: .03 },
  ] },
  // Arkali: ark shtapigi, tepada yoysimon oyna, ikki baland egri oyna, pastda ikki panel
  P172: { c: 'yongoq', items: [
    { t: 'mould', box: [.07, .015, .93, .965], top: 'round', m: .03 },
    { t: 'glass', g: 'amber', m: .025, p: 'M .15 .135 C .17 .08 .3 .05 .5 .05 C .7 .05 .83 .08 .85 .135 C .74 .12 .6 .13 .5 .2 C .4 .13 .26 .12 .15 .135 Z' },
    { t: 'glass', g: 'amber', m: .025, p: 'M .14 .18 C .28 .19 .39 .23 .44 .3 L .44 .64 C .25 .64 .14 .58 .14 .5 Z', mx: 1 },
    { t: 'panel', box: [.14, .69, .43, .9], mx: 1 },
  ] },
  // Arkali: ark shtapigi, yumaloq tepali katta panel va pastki panel
  P173: { c: 'qora-yongoq', items: [
    { t: 'mould', box: [.07, .015, .93, .965], top: 'round', m: .03 },
    { t: 'panel', box: [.14, .035, .86, .6], top: 'round', in: .06 },
    { t: 'panel', box: [.14, .66, .86, .91], in: .06 },
  ] },
  // Arkali: yumaloq tepali katta panel, tepasi va pastida o'yma bezaklar, pastki segment panel
  P174: { c: 'yongoq', items: [
    { t: 'mould', box: [.07, .015, .93, .965], top: 'round', m: .03 },
    { t: 'panel', box: [.14, .04, .86, .62], top: 'round', k: 'flat' },
    { t: 'panel', box: [.14, .68, .86, .92], top: 'seg', th: .025 },
    { t: 'orn', k: 'crest', x: .5, y: .14, s: .5 },
    { t: 'orn', k: 'scrolls', x: .5, y: .55, s: .55 },
  ] },
  // Portal (ikki tabaqa + yon oynalar + ark fortochka): markaziy tabaqa — vitraj katta oyna, tutqich yonida D-panel, pastki panel
  P175: { c: 'qora-yongoq', items: [
    { t: 'glass', g: 'stained', m: .03, p: 'M .13 .06 C .4 .02 .6 .03 .84 .08 L .84 .68 L .52 .68 C .5 .58 .42 .51 .3 .5 L .13 .5 Z' },
    { t: 'panel', p: 'M .13 .54 A .25 .085 0 0 1 .13 .71 Z' },
    { t: 'panel', box: [.13, .76, .84, .93], top: 'seg', th: .02 },
    { t: 'mould', box: [.06, .02, .91, .96], top: 'seg', th: .02, m: .02 },
  ] },
  // Portal: markaziy tabaqa — egri panel, vitraj bo'laklari (qum soati shakli), o'roq panel
  P176: { c: 'qora-yongoq', items: [
    { t: 'panel', p: 'M .13 .05 L .5 .05 C .46 .15 .45 .25 .48 .34 L .13 .34 Z' },
    { t: 'glass', g: 'stained', m: .025, p: 'M .59 .05 L .84 .05 L .84 .1 C .76 .18 .7 .26 .61 .33 C .63 .24 .62 .14 .59 .05 Z' },
    { t: 'glass', g: 'stained', m: .025, p: 'M .15 .39 L .66 .39 C .56 .47 .56 .57 .66 .64 L .15 .64 C .24 .57 .24 .47 .15 .39 Z' },
    { t: 'panel', p: 'M .85 .43 L .85 .93 C .74 .84 .7 .74 .7 .66 C .71 .57 .76 .49 .85 .43 Z' },
    { t: 'glass', g: 'stained', m: .025, p: 'M .15 .69 L .62 .69 C .57 .78 .57 .86 .62 .93 L .15 .93 C .22 .86 .22 .78 .15 .69 Z' },
  ] },
  // Portal: markaziy tabaqa — vitraj linza va o'roq bo'laklari, egri tepa/pastki panellar
  P177: { c: 'qora-yongoq', items: [
    { t: 'panel', p: 'M .13 .05 L .86 .05 L .86 .16 C .74 .18 .64 .22 .56 .28 C .48 .18 .34 .1 .13 .08 Z' },
    { t: 'glass', g: 'stained', m: .025, p: 'M .22 .14 C .43 .27 .49 .46 .43 .7 C .23 .58 .15 .4 .22 .14 Z' },
    { t: 'glass', g: 'stained', m: .025, p: 'M .86 .23 L .86 .52 L .58 .52 C .6 .4 .7 .3 .86 .23 Z' },
    { t: 'glass', g: 'stained', m: .025, p: 'M .58 .57 L .86 .57 L .86 .77 C .72 .74 .62 .67 .58 .57 Z' },
    { t: 'panel', p: 'M .13 .93 L .86 .93 L .86 .83 C .7 .79 .55 .77 .45 .79 C .35 .81 .25 .85 .13 .88 Z' },
  ] },
  // Portal: markaziy tabaqa — segment arkli, yelkali tagli vitraj oyna va yelkali pastki panel
  P178: { c: 'qora-yongoq', items: [
    { t: 'glass', box: [.11, .03, .86, .66], top: 'seg', th: .04, bot: 'bell', bh: .06, g: 'stained', m: .03 },
    { t: 'panel', box: [.11, .72, .86, .93], top: 'bell', th: .05 },
  ] },
});
