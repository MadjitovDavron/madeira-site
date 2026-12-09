// Eshikni haqiqiy xonaga o'rnatilgandek ko'rsatadi (Telegram'dagi o'rnatilgan eshik suratlari uslubida).
// Sahna: tepada oq shift va karniz, iliq kulrang-jigarrang bo'yalgan devor, shiftdagi chiroqdan devorga tushgan yorug',
// o'ng tomonda perspektivadagi yon devor, plintus eshik rangida (bo'rtma profil), perspektivali taxta laminat pol
// (har bir taxta o'z tusida), poldagi xira aks, nalichnik atrofida devorga va polga tushgan soya.
// Eshikning o'z nalichnigi saqlanadi, qo'shimcha ramka chizilmaydi.
// Foydalanish (brauzerda): Scene.make(doorImage, '#rrggbb', 900, 1600) → canvas
window.Scene = (function () {
  function rnd(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
  function lg(x, x0, y0, x1, y1, stops) { const g = x.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
  function hex(c) { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function poly(x, pts, fill) { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) x.lineTo(p[0], p[1]); x.closePath(); x.fillStyle = fill; x.fill(); }

  function make(door, pl, W = 900, H = 1600) {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const x = cv.getContext('2d');
    const r = rnd(7);
    const floorY = Math.round(H * .845), ceilY = Math.round(H * .045), baseH = Math.round(H * .036);
    const cx = W;                                  // tekis devor (burchak yo'q)
    const floorAt = () => floorY;

    // --- devor rangi eshikka qarama-qarshi: och eshik → to'qroq devor, to'q eshik → och devor
    const [lr, lg2, lb] = hex(pl), lum = .3 * lr + .59 * lg2 + .11 * lb;
    const wall = lum > 140 ? '#7a6b5d' : lum > 95 ? '#cdbfac' : '#d8ccbb';

    // --- shift
    x.fillStyle = '#ece8e1'; x.fillRect(0, 0, W, ceilY + 40);
    // --- devor
    x.fillStyle = wall; x.fillRect(0, ceilY, W, floorY - ceilY);
    // shiftdan tushgan umumiy yumshoq yorug'
    let g = x.createRadialGradient(W * .5, ceilY, 4, W * .5, ceilY + H * .2, H * .62);
    g.addColorStop(0, 'rgba(255,236,205,.35)'); g.addColorStop(.4, 'rgba(255,236,205,.1)'); g.addColorStop(1, 'rgba(255,236,205,0)');
    x.fillStyle = g; x.fillRect(0, ceilY, W, floorY - ceilY);
    x.fillStyle = lg(x, 0, 0, W, 0, [[0, 'rgba(30,20,12,.2)'], [.2, 'rgba(30,20,12,0)'], [.8, 'rgba(30,20,12,0)'], [1, 'rgba(30,20,12,.2)']]);
    x.fillRect(0, ceilY, W, floorY - ceilY);
    // bo'yoq donadorligi
    for (let i = 0; i < 14000; i++) { x.fillStyle = r() < .55 ? 'rgba(0,0,0,.03)' : 'rgba(255,255,255,.035)'; x.fillRect(r() * W, ceilY + r() * (floorY - ceilY), 1.3, 1.3); }
    // --- karniz (shift va devor tutashgan joyda oq profil)
    const kH = Math.round(H * .022);
    x.fillStyle = lg(x, 0, ceilY - 2, 0, ceilY + kH, [[0, '#f7f4ef'], [.45, '#e6e1d8'], [.55, '#f4f1ec'], [1, '#d8d1c6']]);
    x.fillRect(0, ceilY - 2, cx, kH);
    x.fillStyle = 'rgba(40,28,18,.22)'; x.fillRect(0, ceilY + kH, cx, 3);

    // --- pol: perspektivali taxta laminat
    const vx = W * .5, vy = floorY - H * 1.1;    // yo'qolish nuqtasi
    x.save(); x.beginPath(); x.moveTo(0, floorY); x.lineTo(cx, floorY); x.lineTo(W, floorAt(W)); x.lineTo(W, H); x.lineTo(0, H); x.closePath(); x.clip();
    x.fillStyle = '#b39f88'; x.fillRect(0, floorY - 5, W, H - floorY + 5);
    const proj = (bx, y) => vx + (bx - vx) * (y - vy) / (H - vy);   // pastdagi x → y qatordagi x
    // perspektivada chuqurlik: pastdagi qator uzun, uzoqdagisi qisqa
    const depthY = d => floorY - 4 + (H - floorY + 4) * (1 - 1 / (1 + d * .9)) / (1 - 1 / (1 + 6 * .9));
    const plankW = W * .105, rr = rnd(23);
    for (let i = -10; i < 20; i++) {
      const b0 = i * plankW, b1 = b0 + plankW;
      let d = -rr() * 2.2;                          // har taxtada choklar har xil joyda
      while (d < 6) {
        const d1 = d + 2.2 + rr() * .6, y0 = depthY(Math.max(0, d)), y1 = depthY(Math.min(6, d1));
        const t = rr(); const c = [170 + t * 26, 146 + t * 22, 118 + t * 18].map(v => Math.round(v));
        poly(x, [[proj(b0, y0), y0], [proj(b1, y0), y0], [proj(b1, y1), y1], [proj(b0, y1), y1]], 'rgb(' + c + ')');
        x.strokeStyle = 'rgba(80,58,38,.1)'; x.lineWidth = 1;
        for (let q = 0; q < 3; q++) { const f = (q + .4 + rr() * .5) / 3.4, aa = b0 + (b1 - b0) * f; x.beginPath(); x.moveTo(proj(aa, y0), y0); x.lineTo(proj(aa, y1), y1); x.stroke(); }
        if (d > 0) { x.fillStyle = 'rgba(70,50,32,.35)'; x.fillRect(proj(b0, y0), y0, proj(b1, y0) - proj(b0, y0), 1.2); }
        d = d1;
      }
      x.strokeStyle = 'rgba(70,50,32,.35)'; x.lineWidth = 1.3; x.beginPath(); x.moveTo(proj(b0, floorY), floorY); x.lineTo(b0, H); x.stroke();
    }
    // laminat yaltirashi (chiroqdan)
    g = x.createRadialGradient(W * .5, H * .97, 10, W * .5, H * .97, W * .7);
    g.addColorStop(0, 'rgba(255,248,235,.35)'); g.addColorStop(1, 'rgba(255,248,235,0)');
    x.fillStyle = g; x.fillRect(0, floorY, W, H - floorY);
    x.restore();

    // --- plintus (eshik rangida, bo'rtma profil) — asosiy devor va yon devor bo'ylab
    const [pr, pg, pb] = hex(pl);
    const base = (x0, x1) => {
      const y0a = floorAt(x0) - baseH, y0b = floorAt(x1) - baseH;
      poly(x, [[x0, y0a], [x1, y0b], [x1, floorAt(x1)], [x0, floorAt(x0)]], `rgb(${pr},${pg},${pb})`);
      poly(x, [[x0, y0a], [x1, y0b], [x1, y0b + baseH * .22], [x0, y0a + baseH * .22]], 'rgba(255,255,255,.3)');
      poly(x, [[x0, y0a + baseH * .22], [x1, y0b + baseH * .22], [x1, y0b + baseH * .3], [x0, y0a + baseH * .3]], 'rgba(0,0,0,.16)');
      poly(x, [[x0, floorAt(x0) - baseH * .15], [x1, floorAt(x1) - baseH * .15], [x1, floorAt(x1)], [x0, floorAt(x0)]], 'rgba(0,0,0,.2)');
      poly(x, [[x0, y0a - 3], [x1, y0b - 3], [x1, y0b], [x0, y0a]], 'rgba(35,24,15,.14)');
    };
    base(0, W);
    x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(0, floorY, cx, 3);

    // --- eshik: balandligi devorning ~78%, o'rtada
    let dh = (floorY - ceilY) * .78, dw = door.width * dh / door.height;
    if (dw > W * .6) { dw = W * .6; dh = door.height * dw / door.width; }   // ikki yonda chiroqlarga joy qoladi
    const dx = Math.round(W * .5 - dw / 2), dy = Math.round(floorY - dh) + 2;
    // --- ikki yonda devor chiroqlari (bra): yorug'i devor bo'ylab tepaga va pastga tarqaladi
    const lampY = dy + dh * .3, lampX = [dx / 2, W - dx / 2], lw = W * .05, lh = lw * 2.1;
    x.save(); x.beginPath(); x.rect(0, ceilY + kH, W, floorY - baseH - ceilY - kH); x.clip();
    x.globalCompositeOperation = 'screen';
    for (const lx of lampX) {
      for (const [cy, ry] of [[lampY - lh * 2.1, lh * 3.2], [lampY + lh * 2.1, lh * 3.2]]) {
        const gg = x.createRadialGradient(lx, lampY, 2, lx, cy, ry);
        gg.addColorStop(0, 'rgba(255,214,150,.75)'); gg.addColorStop(.35, 'rgba(255,200,130,.32)'); gg.addColorStop(1, 'rgba(255,200,130,0)');
        x.save(); x.translate(lx, cy); x.scale(.42, 1); x.translate(-lx, -cy); x.fillStyle = gg; x.fillRect(lx - ry * 2.4, cy - ry, ry * 4.8, ry * 2); x.restore();
      }
      const halo = x.createRadialGradient(lx, lampY, 2, lx, lampY, lw * 3.2);
      halo.addColorStop(0, 'rgba(255,225,170,.6)'); halo.addColorStop(1, 'rgba(255,225,170,0)');
      x.fillStyle = halo; x.fillRect(lx - lw * 3.2, lampY - lw * 3.2, lw * 6.4, lw * 6.4);
    }
    x.restore();
    for (const lx of lampX) {
      // devorga soya, asos plastinka (bronza), yonib turgan abajur, mis qopqoqlar
      x.fillStyle = 'rgba(30,18,8,.3)'; x.beginPath(); x.ellipse(lx + 3, lampY + 4, lw * .62, lh * .62, 0, 0, 7); x.fill();
      x.fillStyle = '#3a2a1e'; x.beginPath(); x.roundRect(lx - lw * .28, lampY - lh * .55, lw * .56, lh * 1.1, 4); x.fill();
      x.fillStyle = lg(x, lx - lw / 2, 0, lx + lw / 2, 0, [[0, '#f2d9a8'], [.45, '#fff6e0'], [1, '#e6c48a']]);
      x.beginPath(); x.roundRect(lx - lw / 2, lampY - lh / 2, lw, lh, 3); x.fill();
      x.fillStyle = lg(x, lx - lw / 2, 0, lx + lw / 2, 0, [[0, '#8a6a32'], [.5, '#d8b56a'], [1, '#7a5a28']]);
      x.fillRect(lx - lw * .56, lampY - lh / 2 - 4, lw * 1.12, 6); x.fillRect(lx - lw * .56, lampY + lh / 2 - 2, lw * 1.12, 6);
    }
    // poldagi aks
    x.save(); x.beginPath(); x.rect(0, floorY, W, H - floorY); x.clip();
    x.globalAlpha = .2; x.translate(0, 2 * floorY); x.scale(1, -1); x.drawImage(door, dx, dy, dw, dh); x.restore();
    x.fillStyle = lg(x, 0, floorY, 0, floorY + dh * .45, [[0, 'rgba(179,159,136,0)'], [1, 'rgba(179,159,136,.85)']]);
    x.fillRect(dx - 20, floorY, dw + 40, dh * .45);
    // devorga tushgan soya va polga kontakt soya
    x.save(); x.shadowColor = 'rgba(25,15,8,.5)'; x.shadowBlur = 30; x.shadowOffsetX = 6; x.shadowOffsetY = 10; x.drawImage(door, dx, dy, dw, dh); x.restore();
    g = x.createRadialGradient(dx + dw / 2, floorY + 2, 2, dx + dw / 2, floorY + 2, dw * .62);
    g.addColorStop(0, 'rgba(25,15,8,.4)'); g.addColorStop(1, 'rgba(25,15,8,0)');
    x.save(); x.translate(0, floorY); x.scale(1, .07); x.fillStyle = g; x.fillRect(0, -dw, W, dw * 2); x.restore();
    x.drawImage(door, dx, dy, dw, dh);
    // chiroq yorug'i eshik ustiga ham tushadi (yuqori qismi biroz yorug'roq)
    x.save(); x.globalCompositeOperation = 'soft-light';
    x.fillStyle = lg(x, 0, dy, 0, floorY, [[0, 'rgba(255,240,215,.35)'], [.6, 'rgba(255,240,215,0)'], [1, 'rgba(0,0,0,.18)']]);
    x.fillRect(dx, dy, dw, dh); x.restore();

    // --- umumiy: iliq tus va chetlarda vinyetka (fotoapparat effekti)
    g = x.createRadialGradient(W * .5, H * .48, H * .22, W * .5, H * .5, H * .82);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(22,13,6,.32)');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    return cv;
  }
  return { make };
})();
