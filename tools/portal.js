// Fonsiz eshik (assets/doors-cut/*.webp) atrofiga klassik portal (nalichnik) chizadi → assets/doors-p/*.webp
// Portal eshikning O'Z materialidan: pilyastrlar eshik chap/o'ng chetidagi nalichnik tasmasidan,
// karniz eshik tepasidagi gorizontal tasmadan teksturalanadi, so'ng yorug'-soya bilan hajm beriladi.
// Shunda yong'oq eshikka yong'oq, oq eshikka oq, bo'yalgan eshikka o'sha rangdagi nalichnik chiqadi.
window.Portal = (function () {
  function lg(x, x0, y0, x1, y1, stops) { const g = x.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
  // eshikdan tekstura bo'lagini olib, kerakli to'rtburchakka cho'zib chizadi
  function tex(x, door, sx, sy, sw, sh, dx, dy, dw, dh) { x.drawImage(door, sx, sy, sw, sh, dx, dy, dw, dh); }
  // hajm: vertikal bo'lak uchun chapdan o'ngga yorug'-soya
  function shadeV(x, dx, dy, dw, dh) {
    x.fillStyle = lg(x, dx, 0, dx + dw, 0, [[0, 'rgba(0,0,0,.32)'], [.2, 'rgba(255,255,255,.10)'], [.45, 'rgba(255,255,255,.22)'], [.8, 'rgba(0,0,0,.06)'], [1, 'rgba(0,0,0,.35)']]);
    x.fillRect(dx, dy, dw, dh);
  }
  function shadeH(x, dx, dy, dw, dh, a) {
    x.fillStyle = lg(x, 0, dy, 0, dy + dh, [[0, `rgba(255,255,255,${.25 * a})`], [.5, 'rgba(255,255,255,0)'], [1, `rgba(0,0,0,${.3 * a})`]]);
    x.fillRect(dx, dy, dw, dh);
  }
  function make(door) {
    const w = door.width, h = door.height, s = Math.min(w, h * 0.55);
    const pil = Math.round(s * 0.11), ov = Math.round(s * 0.045), corn = Math.round(s * 0.17);
    const W = w + 2 * pil + 2 * ov, H = h + corn;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const x = cv.getContext('2d');
    // tekstura manbalari: chap/o'ng nalichnik tasmasi (eshik enining ~5%), tepadagi tasma
    const e = 3, sw = Math.max(4, Math.round(w * 0.05)), topH = Math.max(4, Math.round(h * 0.022)), midY = Math.round(h * 0.25), midH = Math.round(h * 0.5);
    const strips = [[e, midY], [w - e - sw, midY]];
    // pilyastrlar
    [ov, W - ov - pil].forEach((px, k) => {
      const [sx, sy] = strips[k];
      tex(x, door, sx, sy, sw, midH, px, corn, pil, h);
      shadeV(x, px, corn, pil, h);
      // kanelyuralar (o'yma chiziqlar)
      x.lineWidth = Math.max(1, pil * 0.06);
      for (let q = 1; q <= 3; q++) {
        const fx = px + pil * q / 4;
        x.strokeStyle = 'rgba(0,0,0,.28)'; x.beginPath(); x.moveTo(fx, corn + pil * 1.1); x.lineTo(fx, H - pil * 1.6); x.stroke();
        x.strokeStyle = 'rgba(255,255,255,.18)'; x.beginPath(); x.moveTo(fx + x.lineWidth, corn + pil * 1.1); x.lineTo(fx + x.lineWidth, H - pil * 1.6); x.stroke();
      }
      // kapitel va taglik — biroz kengroq bloklar
      for (const [by, bh] of [[corn, pil * .7], [H - pil * 1.4, pil * 1.4]]) {
        const bx = px - pil * .14, bw = pil * 1.28;
        tex(x, door, sx, sy, sw, midH * .2, bx, by, bw, bh);
        shadeV(x, bx, by, bw, bh); shadeH(x, bx, by, bw, bh, 1);
      }
    });
    // karniz: qopqoq, tishlar (dentikula), friz
    const cap = corn * .26, dent = corn * .2, friz = corn - cap - dent;
    // karniz teksturasi: chap nalichnik tasmasini 90° burib (tepasi arkali/o'ymali eshiklarda ham rang to'g'ri chiqadi)
    const band = (dx, dy, dw, dh, a) => {
      x.save(); x.translate(dx, dy + dh); x.rotate(-Math.PI / 2);
      x.drawImage(door, strips[0][0], strips[0][1], sw, midH, 0, 0, dh, dw);
      x.restore(); shadeH(x, dx, dy, dw, dh, a);
    };
    band(0, 0, W, cap, 1.3);
    x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(0, cap - Math.max(1, cap * .12), W, Math.max(1, cap * .12));
    band(ov * .5, cap, W - ov, dent, .6);
    const tw = Math.max(3, dent * .6); x.fillStyle = 'rgba(0,0,0,.33)';
    for (let tx = ov * .5 + tw * .5; tx < W - ov * .5 - tw; tx += tw * 1.7) x.fillRect(tx + tw, cap + dent * .2, tw * .7, dent * .8);
    band(ov, cap + dent, W - 2 * ov, friz, 1);
    x.fillStyle = 'rgba(0,0,0,.38)'; x.fillRect(ov, corn - Math.max(1, friz * .1), W - 2 * ov, Math.max(1, friz * .1));
    // eshik o'rni: ichki soya va eshikning o'zi
    x.fillStyle = 'rgba(30,18,8,.4)'; x.fillRect(ov + pil, corn, w, Math.max(2, corn * .08));
    x.drawImage(door, ov + pil, corn);
    return cv;
  }
  return { make };
})();
