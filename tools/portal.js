// Fonsiz eshik (assets/doors-cut/*.webp) atrofiga oq klassik portal chizadi → assets/doors-p/*.webp
// Portal: ikki yonda kanelyurali pilyastr (kapitel + taglik bilan), tepada tishli (dentikula) karniz.
// O'lchamlar eshik eniga nisbatan, shuning uchun bir va ikki tabaqali eshiklarda bir xil ko'rinadi.
window.Portal = (function () {
  function lg(x, x0, y0, x1, y1, stops) { const g = x.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
  function make(door) {
    const w = door.width, h = door.height, s = Math.min(w, h * 0.55);
    const pil = Math.round(s * 0.11), ov = Math.round(s * 0.045), corn = Math.round(s * 0.17);
    const W = w + 2 * pil + 2 * ov, H = h + corn;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const x = cv.getContext('2d');
    const white = (x0, x1) => lg(x, x0, 0, x1, 0, [[0, '#d9d5cd'], [.18, '#f7f5f1'], [.5, '#ffffff'], [.82, '#efece6'], [1, '#cfcac1']]);
    // pilyastrlar
    for (const px of [ov, W - ov - pil]) {
      x.fillStyle = white(px, px + pil); x.fillRect(px, corn, pil, h);
      // kanelyuralar
      x.strokeStyle = 'rgba(150,140,125,.45)'; x.lineWidth = Math.max(1, pil * 0.05);
      for (let k = 1; k <= 3; k++) { const fx = px + pil * k / 4; x.beginPath(); x.moveTo(fx, corn + pil * 1.1); x.lineTo(fx, H - pil * 1.6); x.stroke(); }
      // kapitel
      x.fillStyle = white(px - pil * .12, px + pil * 1.12); x.fillRect(px - pil * .12, corn, pil * 1.24, pil * .7);
      x.fillStyle = 'rgba(140,130,115,.35)'; x.fillRect(px - pil * .12, corn + pil * .7, pil * 1.24, Math.max(1, pil * .06));
      // taglik
      x.fillStyle = white(px - pil * .15, px + pil * 1.15); x.fillRect(px - pil * .15, H - pil * 1.4, pil * 1.3, pil * 1.4);
      x.fillStyle = 'rgba(140,130,115,.35)'; x.fillRect(px - pil * .15, H - pil * 1.4, pil * 1.3, Math.max(1, pil * .06));
    }
    // karniz: qopqoq, tishlar, friz
    const cap = corn * .26, dent = corn * .2, friz = corn - cap - dent;
    x.fillStyle = lg(x, 0, 0, 0, cap, [[0, '#ffffff'], [1, '#e6e2da']]); x.fillRect(0, 0, W, cap);
    x.fillStyle = 'rgba(120,110,95,.35)'; x.fillRect(0, cap - Math.max(1, cap * .1), W, Math.max(1, cap * .1));
    x.fillStyle = '#f1eee8'; x.fillRect(ov * .5, cap, W - ov, dent);
    const tw = Math.max(3, dent * .6); x.fillStyle = 'rgba(150,140,125,.5)';
    for (let tx = ov * .5 + tw * .5; tx < W - ov * .5 - tw; tx += tw * 1.7) x.fillRect(tx + tw, cap + dent * .2, tw * .7, dent * .8);
    x.fillStyle = lg(x, 0, cap + dent, 0, corn, [[0, '#fbfaf7'], [1, '#e9e5de']]); x.fillRect(ov, cap + dent, W - 2 * ov, friz);
    x.fillStyle = 'rgba(120,110,95,.4)'; x.fillRect(ov, corn - Math.max(1, friz * .08), W - 2 * ov, Math.max(1, friz * .08));
    // eshik o'rni: ichki soya
    x.fillStyle = 'rgba(60,40,25,.35)'; x.fillRect(ov + pil, corn, w, Math.max(2, corn * .08));
    x.drawImage(door, ov + pil, corn);
    return cv;
  }
  return { make };
})();
