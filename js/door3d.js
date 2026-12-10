// Eshikning 3D ko'rinishi (three.js). Konfiguratordagi o'lchamlardan quriladi:
// korobka, polotno (chizmadagi naqsh bilan), profilli nalichnik (Hi-Tech'dan boshqalarida karniz va
// tagliklar bilan), dobor, naveslar, ruchka — va eshik turgan uy: koridor hamda xona.
// Birliklar: 1 = 1 metr. x — devor bo'ylab, y — yuqoriga, z — devorga tik (z>0 — koridor, z<0 — xona).
import * as THREE from './vendor/three/three.module.min.js';
import { OrbitControls } from './vendor/three/OrbitControls.js';
import { RoomEnvironment } from './vendor/three/RoomEnvironment.js';
import { CODED, buildCoded, buildSpec } from './door3d-models.js?v=2';

const C = window.MADEIRA_CONFIG, D = window.MadeiraDoor;
const mm = v => v / 1000;
let ROOM_W = 4.6; const ROOM_D = 4.8, CEIL = 2.75;  // xona eni, chuqurligi, shift balandligi
const WALL_DEFAULT = '#e9e1d4';                   // devor bo'yog'i (p.wallColor bo'lmasa): iliq och tus

// ---------- kanvas teksturalar ----------
function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; }
function rnd(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

// Yog'och tolasi (oq fonda), rang bilan ko'paytiriladi
function grainCanvas(w = 256, h = 1024, seed = 7) {
  const R = rnd(seed);
  return canvas(w, h, g => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 140; i++) {
      const x = R() * w;
      g.strokeStyle = `rgba(60,35,15,${0.04 + R() * 0.08})`; g.lineWidth = 0.6 + R() * 2.2;
      g.beginPath(); g.moveTo(x, 0);
      for (let y = 0; y <= h; y += 32) g.lineTo(x + Math.sin(y / 90 + i) * 3 + Math.sin(y / 23 + i * 2) * 1.2, y);
      g.stroke();
    }
  });
}
// Parket: eni 0.2 m li taxtalar, turli uzunlikda, xonaga qarab (z bo'ylab). 1024 px = 1.6 m.
// Qaytaradi: rang va bo'rtma (choklar) kanvaslari
function parquetCanvases(base, seed = 11) {
  const R = rnd(seed), W = 1024, H = 1024, cols = 8, cw = W / cols;
  const col = document.createElement('canvas'), bmp = document.createElement('canvas');
  col.width = bmp.width = W; col.height = bmp.height = H;
  const g = col.getContext('2d'), b = bmp.getContext('2d');
  b.fillStyle = '#fff'; b.fillRect(0, 0, W, H);
  for (let c = 0; c < cols; c++) {
    let y = -R() * H;
    while (y < H) {
      const len = 380 + R() * 520, k = (R() - 0.5) * 0.22, x = c * cw;
      const pieces = y + len > H ? [[y, H - y], [y - H, len]] : [[y, len]];   // y bo'yicha davriy
      const tone = D.shade(base, k), hueR = R();
      pieces.forEach(([y0, l]) => {
        g.fillStyle = tone; g.fillRect(x, y0, cw, l);
        g.save(); g.beginPath(); g.rect(x, y0, cw, l); g.clip();
        // keng och/to'q yo'llar va mayda tola
        for (let i = 0; i < 6; i++) { g.fillStyle = `rgba(${hueR < 0.5 ? '255,230,190' : '60,30,10'},${0.03 + R() * 0.05})`; g.fillRect(x + R() * cw, y0, 4 + R() * 26, l); }
        for (let i = 0; i < 34; i++) {
          const gx = x + R() * cw, ph = R() * 9, amp = 1 + R() * 3;
          g.strokeStyle = `rgba(70,38,14,${0.05 + R() * 0.13})`; g.lineWidth = 0.5 + R() * 1.4;
          g.beginPath(); g.moveTo(gx, y0);
          for (let t = 0; t <= l; t += 24) g.lineTo(gx + Math.sin(t / 110 + ph) * amp + Math.sin(t / 31 + i) * 0.6, y0 + t);
          g.stroke();
        }
        if (R() < 0.35) {   // shox izi (sucha)
          const kx = x + 15 + R() * (cw - 30), ky = y0 + R() * l;
          for (let j = 5; j > 0; j--) { g.strokeStyle = `rgba(60,30,10,${0.08 + j * 0.03})`; g.lineWidth = 1; g.beginPath(); g.ellipse(kx, ky, j * 2.2, j * 5, 0, 0, 7); g.stroke(); }
        }
        g.restore();
        // choklar: ko'ndalang va bo'ylama (rang va bo'rtmada)
        g.fillStyle = 'rgba(35,18,6,.55)'; g.fillRect(x, y0, cw, 2);
        b.fillStyle = '#000'; b.fillRect(x, y0, cw, 2);
      });
      y += len;
    }
    g.fillStyle = 'rgba(35,18,6,.6)'; g.fillRect(c * cw, 0, 2, H);
    g.fillStyle = 'rgba(255,240,210,.12)'; g.fillRect(c * cw + 2, 0, 2, H);
    b.fillStyle = '#000'; b.fillRect(c * cw, 0, 2, H);
  }
  return [col, bmp];
}
// Devor: bo'yoq ustidagi juda mayda suvoq notekisligi va burchaklarga yaqin yumshoq qorong'ilik (AO).
// Tekstura butun devorga bir marta yoyiladi (pastki chet — pol).
function wallCanvas(seed = 3) {
  const R = rnd(seed);
  return canvas(512, 512, (g, w, h) => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 6000; i++) { const a = R() * 0.03; g.fillStyle = R() < 0.5 ? `rgba(0,0,0,${a})` : `rgba(255,255,255,${a})`; g.fillRect(R() * w, R() * h, 1 + R() * 3, 1 + R() * 3); }
    const lin = (x0, y0, x1, y1, a) => {
      const gr = g.createLinearGradient(x0, y0, x1, y1);
      gr.addColorStop(0, `rgba(45,32,20,${a})`); gr.addColorStop(1, 'rgba(45,32,20,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    };
    lin(0, h, 0, h * 0.95, 0.3); lin(0, h, 0, h * 0.7, 0.1);       // pol yonida
    lin(0, 0, 0, h * 0.1, 0.22);                                    // shift yonida
    lin(0, 0, w * 0.06, 0, 0.22); lin(w, 0, w * 0.94, 0, 0.22);     // burchaklar
  });
}
// Rasm: impressionistik manzara (osmon, tepaliklar, sarv daraxtlari, ko'l) va mo'yqalam izlari
function paintingCanvas(seed = 17) {
  const R = rnd(seed);
  return canvas(768, 512, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h * 0.55);
    sky.addColorStop(0, '#7f9fbf'); sky.addColorStop(0.6, '#c9d3d6'); sky.addColorStop(1, '#f0d9b5');
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(255,250,240,${0.15 + R() * 0.25})`; g.beginPath(); g.ellipse(R() * w, 30 + R() * h * 0.25, 40 + R() * 90, 10 + R() * 18, 0, 0, 7); g.fill(); }
    const hill = (col, yb, amp, f, ph) => {
      g.fillStyle = col; g.beginPath(); g.moveTo(0, h);
      for (let x = 0; x <= w; x += 8) g.lineTo(x, h * yb - Math.sin(x / f + ph) * amp - Math.sin(x / (f * 0.37) + ph * 2) * amp * 0.3);
      g.lineTo(w, h); g.fill();
    };
    hill('#9aa6b4', 0.5, 26, 120, 1); hill('#8d9a78', 0.58, 22, 90, 3); hill('#6f8250', 0.66, 18, 140, 5);
    g.fillStyle = '#a9bccb'; g.fillRect(0, h * 0.7, w, h * 0.08);                  // ko'l
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${R() * 0.25})`; g.fillRect(R() * w, h * (0.7 + R() * 0.08), 20 + R() * 40, 1.5); }
    hill('#b59a52', 0.84, 10, 160, 2); hill('#7d8a3c', 0.93, 8, 70, 4);           // dala
    for (let i = 0; i < 9; i++) {                                                    // sarvlar
      const x = w * (0.08 + R() * 0.84), y = h * (0.62 + R() * 0.12), s = 0.6 + R() * 0.7;
      g.fillStyle = R() < 0.5 ? '#2f4428' : '#3b5230'; g.beginPath(); g.ellipse(x, y - 40 * s, 7 * s, 42 * s, 0, 0, 7); g.fill();
    }
    // mo'yqalam izlari: har bir nuqtaning o'z rangida qisqa surtmalar
    const px = g.getImageData(0, 0, w, h).data;
    for (let i = 0; i < 7000; i++) {
      const x = R() * w | 0, y = R() * h | 0, o = (y * w + x) * 4, a = (R() - 0.5) * 0.9 + (y < h * 0.5 ? 0 : 1.57);
      g.strokeStyle = `rgba(${px[o] + (R() - 0.5) * 30 | 0},${px[o + 1] + (R() - 0.5) * 30 | 0},${px[o + 2] + (R() - 0.5) * 30 | 0},.55)`;
      g.lineWidth = 2 + R() * 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * (6 + R() * 10), y + Math.sin(a) * (3 + R() * 5)); g.stroke();
    }
  });
}
// Tosh / keramika tuvak va po'stloq uchun donador shovqin (oq fonda)
function noiseCanvas(seed, n = 4000, a = 0.08, w = 256, h = 256) {
  const R = rnd(seed);
  return canvas(w, h, g => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${R() < 0.6 ? '40,30,20' : '255,255,255'},${R() * a})`; g.fillRect(R() * w, R() * h, 1 + R() * 4, 1 + R() * 4); }
  });
}
// Po'stloq: bo'ylama chiziqlar
function barkCanvas(seed = 23) {
  const R = rnd(seed);
  return canvas(128, 256, (g, w, h) => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 120; i++) { const x = R() * w; g.strokeStyle = `rgba(30,20,10,${0.1 + R() * 0.3})`; g.lineWidth = 1 + R() * 3; g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= h; y += 16) g.lineTo(x + Math.sin(y / 30 + i) * 3, y); g.stroke(); }
  });
}

// Mato: mayda to'quv (ip chiziqlari) va notekis "slub" iplar — oq fonda, rang bilan ko'paytiriladi
function fabricCanvas(seed = 51, a = 0.09, slub = 1) {
  const R = rnd(seed);
  return canvas(256, 256, (g, w, h) => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) { g.fillStyle = `rgba(40,30,20,${R() * a})`; g.fillRect(0, y, w, 1); }
    for (let x = 0; x < w; x += 2) { g.fillStyle = `rgba(40,30,20,${R() * a})`; g.fillRect(x, 0, 1, h); }
    for (let i = 0; i < 260 * slub; i++) { g.fillStyle = `rgba(${R() < 0.5 ? '255,255,255' : '50,35,20'},${0.05 + R() * 0.1})`; g.fillRect(R() * w, R() * h, 4 + R() * 18, 1); }
  });
}
// Bosh taxta: vertikal tikuvli (channel) yumshoq qoplama — har bo'lak o'rtasi yorug', choklari soyada
function channelCanvas(n = 8) {
  const R = rnd(57);
  return canvas(256, 128, (g, w, h) => {
    const cw = w / n;
    for (let i = 0; i < n; i++) {
      const gr = g.createLinearGradient(i * cw, 0, (i + 1) * cw, 0);
      gr.addColorStop(0, '#7d7d7d'); gr.addColorStop(0.16, '#ececec'); gr.addColorStop(0.5, '#ffffff'); gr.addColorStop(0.84, '#e6e6e6'); gr.addColorStop(1, '#7a7a7a');
      g.fillStyle = gr; g.fillRect(i * cw, 0, cw, h);
    }
    for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${R() < 0.5 ? '255,255,255' : '40,30,20'},${R() * 0.07})`; g.fillRect(R() * w, R() * h, 1 + R() * 2, 1); }
  });
}
// Gilamlar: 'runner' — yo'lak gilami (kilim naqshi), 'soft' — yumshoq krem, 'geo' — geometrik panjara. Ustida jun tolasi.
function rugCanvas(kind, seed = 61) {
  const R = rnd(seed), W = 512, H = kind === 'runner' ? 128 : 384;
  const P = { runner: ['#8e4a35', '#2f3b4c', '#e6d8bf'], soft: ['#ebe3d6', '#cfc1ab', '#f6f1e8'], geo: ['#cbbca3', '#5b5650', '#e9e0cf'] }[kind];
  return canvas(W, H, (g, w, h) => {
    g.fillStyle = P[0]; g.fillRect(0, 0, w, h);
    const dia = (cx, cy, rx, ry, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(cx - rx, cy); g.lineTo(cx, cy - ry); g.lineTo(cx + rx, cy); g.lineTo(cx, cy + ry); g.closePath(); g.fill(); };
    if (kind === 'runner') {
      g.fillStyle = P[1]; g.fillRect(0, 0, w, 14); g.fillRect(0, h - 14, w, 14);
      g.fillStyle = P[2]; g.fillRect(0, 19, w, 4); g.fillRect(0, h - 23, w, 4);
      const n = 6, st = w / n;
      for (let i = 0; i < n; i++) { const cx = (i + 0.5) * st; dia(cx, h / 2, st * 0.36, h * 0.3, P[1]); dia(cx, h / 2, st * 0.24, h * 0.2, P[2]); dia(cx, h / 2, st * 0.1, h * 0.09, P[0]); }
    } else if (kind === 'geo') {
      g.strokeStyle = 'rgba(91,86,80,.55)'; g.lineWidth = 2;
      for (let x = -h; x < w + h; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + h, h); g.moveTo(x + h, 0); g.lineTo(x, h); g.stroke(); }
      g.lineWidth = 8; g.strokeStyle = P[1]; g.strokeRect(14, 14, w - 28, h - 28);
      g.lineWidth = 3; g.strokeStyle = P[2]; g.strokeRect(26, 26, w - 52, h - 52);
    } else { g.lineWidth = 7; g.strokeStyle = P[1]; g.strokeRect(18, 18, w - 36, h - 36); }
    const n = kind === 'soft' ? 9000 : 5000, a = kind === 'soft' ? 0.13 : 0.08;
    g.lineWidth = 1;
    for (let i = 0; i < n; i++) {
      const x = R() * w, y = R() * h, t = R() * 6.28, l = 1 + R() * 3;
      g.strokeStyle = `rgba(${R() < 0.5 ? '255,255,255' : '30,20,10'},${R() * a})`;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(t) * l, y + Math.sin(t) * l); g.stroke();
    }
  });
}

// Nalichnik / korobka uchun mayda to'g'ri tola (yog'och rangida) yoki deyarli tekis bo'yoq (oq/kulrang/rangli Hi-Tech)
function trimCanvas(woodLike, seed = 5) {
  const R = rnd(seed), w = 128, h = 512;
  return canvas(w, h, g => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
    if (woodLike) {
      for (let i = 0; i < 90; i++) {
        const x = R() * w;
        g.strokeStyle = `rgba(50,30,15,${0.03 + R() * 0.06})`; g.lineWidth = 0.4 + R() * 1.1;
        g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (R() - 0.5) * 2, h); g.stroke();
      }
    } else {   // bo'yoq: juda sezilmas dog'lar
      for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(0,0,0,${R() * 0.018})`; g.fillRect(R() * w, R() * h, 2 + R() * 4, 2 + R() * 4); }
    }
  });
}
function hexRgb(hex) { const n = parseInt(String(hex).replace('#', '').slice(0, 6), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
// Yog'och tusimi (jigarrang: R>G>B va to'yingan) — aks holda bo'yalgan sirt
function isWoodTone(hex) {
  const [r, g, b] = hexRgb(hex), mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  return r >= g && g >= b && mx > 0 && (mx - mn) / mx > 0.2 && mx < 235;
}

// Katalog rasmidan faqat polotnoni (nalichnik, korobka va karnizsiz) kesib olamiz. Chegaralar kolleksiya bo'yicha rasmlarda
// o'lchangan va biroz ichkariga olingan — chetda nalichnik bo'lagi qolmasin.
// Fotodagi ruchka: polotno yuqorisidan balandlik ulushi va chetdan masofa ulushi (rasmlarda ruchka CHAP chetda)
const PHOTO_HANDLE = { P: [0.5, 0.055], E: [0.48, 0.05], S: [0.5, 0.045], H: [0.49, 0.055] };
const LEAF_BOX = { P: [0.12, 0.885, 0.11], E: [0.11, 0.89, 0.07], S: [0.12, 0.885, 0.115], H: [0.115, 0.885, 0.06] };
async function photoFace(code, col, r, tint) {
  const base = location.hostname.indexOf('admin.') === 0 ? (C.siteUrl || 'https://madeira.uz') + '/' : '';
  const img = new Image(); img.crossOrigin = 'anonymous';
  img.src = base + 'assets/doors-cut/' + encodeURIComponent(code) + '.webp?v=7';
  await img.decode();
  const [x0, x1, y0] = LEAF_BOX[col] || LEAF_BOX.P, W = img.naturalWidth, H = img.naturalHeight;
  const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * r.leafH / r.leafW);
  const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
  g.drawImage(img, W * x0, H * y0, W * (x1 - x0), H * (1 - y0) - 1, 0, 0, c.width, c.height);
  eraseHandle(c);
  if (tint) tintPhoto(c, tint, (window.DOOR_COLORS || {})[code]);
  return c;
}
// Foto rangini tanlangan rangga o'tkazish (yorqinlik saqlanadi): yangi = rang × (L / L_asl). L_asl — model nalichnigining
// o'rtacha rangi (js/door-colors.js) yorqinligi. Juda och, kulrang piksellar (oyna, yaltirash) qisman asl holida qoladi.
function tintPhoto(c, hex, refHex) {
  const g = c.getContext('2d'), im = g.getImageData(0, 0, c.width, c.height), d = im.data;
  const [tr, tg, tb] = hexRgb(hex), L = (r, gg, b) => 0.2126 * r + 0.7152 * gg + 0.0722 * b;
  let ref = refHex && /^#[0-9a-f]{6}$/i.test(refHex) ? L(...hexRgb(refHex)) : 0;
  if (!ref) { let s = 0, n = 0; for (let i = 0; i < d.length; i += 64) { s += L(d[i], d[i + 1], d[i + 2]); n++; } ref = s / n; }
  ref = Math.max(20, ref);
  const ctr = L(tr, tg, tb) > 150 ? 0.45 : 0.7;   // och rangga o'tkazilganda foto kontrasti yumshatiladi
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], gg = d[i + 1], b = d[i + 2], l = L(r, gg, b), mx = Math.max(r, gg, b), sat = mx ? (mx - Math.min(r, gg, b)) / mx : 0;
    const k = 1 + (l / ref - 1) * ctr, keep = ref < 160 && l > 170 && sat < 0.18 ? 0.75 : 0;   // oyna/yaltirash
    const nr = Math.min(255, tr * k), ng = Math.min(255, tg * k), nb = Math.min(255, tb * k);
    d[i] = nr + (r - nr) * keep; d[i + 1] = ng + (gg - ng) * keep; d[i + 2] = nb + (b - nb) * keep;
  }
  g.putImageData(im, 0, 0);
}
// Fotodagi chizilgan ruchka va kalit teshigini o'chirish: chap chetdagi tasma o'rniga o'ng (navesli, ruchkasiz) chetning
// ko'zgu nusxasi qo'yiladi — eshiklar simmetrik bo'lgani uchun naqsh uzilmaydi. Yuqori/pastki chegarasi yumshoq.
function eraseHandle(c) {
  const bw = Math.round(c.width * 0.21), y0 = Math.round(c.height * 0.36), bh = Math.round(c.height * 0.3);
  const t = document.createElement('canvas'); t.width = bw; t.height = bh;
  const tg = t.getContext('2d');
  tg.translate(bw, 0); tg.scale(-1, 1);
  tg.drawImage(c, c.width - bw, y0, bw, bh, 0, 0, bw, bh);
  tg.setTransform(1, 0, 0, 1, 0, 0);
  tg.globalCompositeOperation = 'destination-in';
  const gr = tg.createLinearGradient(0, 0, 0, bh);
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.12, '#000'); gr.addColorStop(0.88, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  tg.fillStyle = gr; tg.fillRect(0, 0, bw, bh);
  const gx = tg.createLinearGradient(0, 0, bw, 0);   // ichki chegara ham yumshoq
  tg.globalCompositeOperation = 'destination-in';
  gx.addColorStop(0, '#000'); gx.addColorStop(0.85, '#000'); gx.addColorStop(1, 'rgba(0,0,0,0)');
  tg.fillStyle = gx; tg.fillRect(0, 0, bw, bh);
  c.getContext('2d').drawImage(t, 0, y0);
}
// ДО: rasmda oyna bo'lmasa — polotnoga oyna (chizmadagi kabi: eni 20–80%, bo'yi 10–48%), xira (matli) oyna va ingichka qora shtapik
function drawGlass(c) {
  const g = c.getContext('2d'), W = c.width, H = c.height;
  const x = W * 0.2, y = H * 0.1, w = W * 0.6, h = H * 0.38, m = Math.max(4, W * 0.018);
  g.save();
  g.fillStyle = 'rgba(25,18,12,.35)'; g.fillRect(x - m * 0.6, y - m * 0.6, w + m * 1.2, h + m * 1.2);      // soya
  g.fillStyle = '#3f3329'; g.fillRect(x - m * 0.4, y - m * 0.4, w + m * 0.8, h + m * 0.8);                 // shtapik
  g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x - m * 0.4, y - m * 0.4, w + m * 0.8, m * 0.25);
  const gr = g.createLinearGradient(x, y, x + w, y + h);
  gr.addColorStop(0, '#eef3f4'); gr.addColorStop(0.5, '#d4e0e4'); gr.addColorStop(1, '#e9f0f2');
  g.fillStyle = gr; g.fillRect(x + m * 0.4, y + m * 0.4, w - m * 0.8, h - m * 0.8);
  const R = rnd(13);   // matli oyna donadorligi
  for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${R() < 0.5 ? '255,255,255' : '120,140,150'},${R() * 0.12})`; g.fillRect(x + m * 0.4 + R() * (w - m * 0.8), y + m * 0.4 + R() * (h - m * 0.8), 1.5, 1.5); }
  g.beginPath(); g.rect(x + m * 0.4, y + m * 0.4, w - m * 0.8, h - m * 0.8); g.clip();
  g.fillStyle = 'rgba(255,255,255,.35)';   // diagonal yaltirash
  g.beginPath(); g.moveTo(x + w * 0.1, y + h); g.lineTo(x + w * 0.35, y + h); g.lineTo(x + w * 0.75, y); g.lineTo(x + w * 0.5, y); g.closePath(); g.fill();
  g.restore();
  g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 1.2; g.strokeRect(x + m * 0.4, y + m * 0.4, w - m * 0.8, h - m * 0.8);
}
// Bo'rtma uchun: foto yorqinligining xiralashtirilgan nusxasi (kuchsiz)
function bumpFrom(c) {
  return canvas(c.width >> 1, c.height >> 1, (g, w, h) => { g.filter = 'grayscale(1) blur(1.5px)'; g.drawImage(c, 0, 0, w, h); });
}

async function svgToCanvas(svg, width) {
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  await img.decode();
  const k = width / img.width, c = document.createElement('canvas');
  c.width = width; c.height = Math.round(img.height * k);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c;
}

// Profil (kesim) bo'ylab cho'zilgan detal. pts — [u, v] (u: eni bo'yicha, v: qalinligi), L — uzunligi.
// map(u, v, t) — kesim nuqtasi va uzunlik bo'yicha o'rnini dunyo koordinatasiga o'tkazadi.
function profileMesh(pts, L, map, mat) {
  const shape = new THREE.Shape(pts.map(([u, v]) => new THREE.Vector2(u, v)));
  const geo = new THREE.ExtrudeGeometry(shape, { depth: L, bevelEnabled: false, steps: 1 });
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) { const [x, y, z] = map(pos.getX(i), pos.getY(i), pos.getZ(i)); pos.setXYZ(i, x, y, z); }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; return m;
}

export async function show(host, p, r) {
  const color = (C.colors.find(c => c.id === p.color) || C.colors[0]).hex;
  const SP = window.DoorSpec ? window.DoorSpec.get(p.model) : null;   // spec.kz: 'classic' | 'gold' | 'none' — karniz turi
  const R = C.rules, leaves = +p.leaves || 1, classic = SP && SP.kz ? SP.kz !== 'none' : p.col !== 'H';
  const w = +p.w, h = +p.h, wall = Math.max(40, +p.wall);
  const inward = p.swing === 'ichkari';
  const openSide = inward ? -1 : 1;                    // eshik qaysi tomonga ochiladi (z belgisi)
  const T = mm(wall), faceZ = openSide * T / 2;        // korobka shu yuzaga tekis turadi
  ROOM_W = Math.max(5.2, mm(w) + 3.9);                 // keng (ikki tabaqali) eshikda ham yonida mebelga (karavot, divan) joy qolsin

  // ---- sahna ----
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;   // radius bilan yumshoq chetli soyalar
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  host.innerHTML = ''; host.append(renderer.domElement);
  renderer.domElement.style.display = 'block';
  // fotoapparatdagi kabi yengil vinyetka (GPU'siz, CSS qatlam)
  if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
  const vign = document.createElement('div');
  vign.style.cssText = 'position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 45%,rgba(0,0,0,0) 55%,rgba(20,12,6,.32) 100%)';
  host.append(vign);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#1c1814');
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.26;

  const camera = new THREE.PerspectiveCamera(44, 1, 0.05, 30);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.enablePan = false;
  controls.target.set(0, 1.2, 0);
  controls.minDistance = 1.0; controls.maxDistance = 4.2;
  controls.minPolarAngle = 0.95; controls.maxPolarAngle = 1.72;

  // ---- materiallar ----
  const textures = [];
  const tex = (c, rx = 1, ry = 1) => {
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); textures.push(t); return t;
  };
  const grain = tex(grainCanvas());
  const std = o => new THREE.MeshStandardMaterial(o);
  const wood = (hex, k = 0, side) => std({ color: k ? D.shade(hex, k) : hex, map: grain, roughness: 0.5, side: side || THREE.FrontSide });
  // Nalichnik, korobka, karniz — modelning o'z rangida (katalog rasmidan o'lchangan), bo'lmasa tanlangan rang
  const DC = window.DOOR_COLORS || window.MADEIRA_DOOR_COLORS || {};
  const trimHex = color;   // nalichnik/korobka ham tanlangan rangda (polotno bilan bir xil); DC — faqat foto rangini o'tkazish uchun
  const woodTrim = isWoodTone(trimHex);
  const trimTex = tex(trimCanvas(woodTrim), 1, 1);
  const trim = (k = 0, side) => std({
    color: D.shade(trimHex, k + (woodTrim ? -0.3 : -0.04)), map: woodTrim ? trimTex : null, side: side || THREE.FrontSide,
    roughness: woodTrim ? 0.62 : 0.5, envMapIntensity: 0.6,
  });
  const mFrame = trim(-0.06), mEdge = trim(-0.1);
  const mNal = trim(0, THREE.DoubleSide), mNalDark = trim(-0.12, THREE.DoubleSide);
  const mDobor = trim(0.03);
  const mGold = std({ color: '#c9a24a', metalness: 1, roughness: 0.3 });
  const mMetal = p.col === 'H' ? std({ color: '#d9d9d9', metalness: 1, roughness: 0.25 }) : mGold;
  const mWhite = std({ color: '#f4f1eb', roughness: 0.45, side: THREE.DoubleSide });   // plintus (bo'yalgan, yarim yaltiroq)
  // Devor bo'yog'i: p.wallColor (masalan "#b9c7b4"), bo'lmasa iliq och tus. AO gradienti tekstura orqali.
  const wallHex = /^#?[0-9a-f]{6}$/i.test(String(p.wallColor || '')) ? '#' + String(p.wallColor).replace('#', '') : WALL_DEFAULT;
  const wallC = wallCanvas();
  const wallTex = tex(wallC, 1 / ROOM_W, 1 / CEIL); wallTex.offset.set(0.5, 0);   // ShapeGeometry UV — metrda
  const mWall = std({ color: wallHex, map: wallTex, roughness: 0.93, envMapIntensity: 0.45 });
  const mWallP = std({ color: wallHex, map: tex(wallC), roughness: 0.93, envMapIntensity: 0.45 });   // yon/orqa devorlar (UV 0..1)
  // Xona tomoni (−z): p.wallColor2 berilsa — boshqa rang, bo'lmasa koridor bilan bir xil
  const wall2 = /^#?[0-9a-f]{6}$/i.test(String(p.wallColor2 || '')) ? '#' + String(p.wallColor2).replace('#', '') : null;
  const mWall2 = wall2 ? std({ color: wall2, map: wallTex, roughness: 0.93, envMapIntensity: 0.45 }) : mWall;
  const mWallP2 = wall2 ? std({ color: wall2, map: mWallP.map, roughness: 0.93, envMapIntensity: 0.45 }) : mWallP;
  const mCeil = std({ color: '#f6f4f0', roughness: 1, envMapIntensity: 0.4 });
  const mJamb = std({ color: D.shade(wallHex, 0.03), roughness: 0.95 });
  const [floorC, floorB] = parquetCanvases('#a9784c');
  const FT = 1.6;                                                    // parket teksturasining o'lchami (m)
  const floorTex = tex(floorC, ROOM_W / FT, (ROOM_D * 2) / FT), floorBump = tex(floorB, ROOM_W / FT, (ROOM_D * 2) / FT);
  floorBump.colorSpace = THREE.NoColorSpace;
  const mFloor = new THREE.MeshPhysicalMaterial({
    color: '#ffffff', map: floorTex, bumpMap: floorBump, bumpScale: 1.2, roughness: 0.42,
    clearcoat: 0.45, clearcoatRoughness: 0.16, envMapIntensity: 0.65,
  });

  const add = (geo, mat, x, y, z, parent = scene) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
  };
  const box = (wx, hy, dz, mat, x, y, z, parent) => add(new THREE.BoxGeometry(wx, hy, dz), mat, x, y, z, parent);

  // ================= UY: pol, shift, devorlar =================
  const doorPick = [];   // bosilganda eshik ochiladigan detallar
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_W, ROOM_D * 2 + T), mFloor);
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_W, ROOM_D * 2 + T), mCeil);
  ceil.rotation.x = Math.PI / 2; ceil.position.y = CEIL; scene.add(ceil);

  // Eshik turgan devor: ikki yuzasi proyom kesilgan bitta tekislik (AO gradienti butun devorga yoyiladi),
  // ichida — qalinlik uchun 3 bo'lak (proyom yonlari suvoq rangida)
  const ow = mm(w), oh = mm(h);
  const wallGeo = new THREE.ShapeGeometry(new THREE.Shape([[-ROOM_W / 2, 0], [-ow / 2, 0], [-ow / 2, oh], [ow / 2, oh], [ow / 2, 0], [ROOM_W / 2, 0], [ROOM_W / 2, CEIL], [-ROOM_W / 2, CEIL]].map(([x, y]) => new THREE.Vector2(x, y))));
  [1, -1].forEach(s => { const m = new THREE.Mesh(wallGeo, s > 0 ? mWall : mWall2); m.position.z = s * T / 2; if (s < 0) m.rotation.y = Math.PI; m.receiveShadow = m.castShadow = true; scene.add(m); });
  const side = (ROOM_W - ow) / 2;
  const wb = (wx, hy, x, y) => { const m = new THREE.Mesh(new THREE.BoxGeometry(wx, hy, T - 0.002), mJamb); m.position.set(x, y, 0); m.receiveShadow = true; scene.add(m); };   // soyani devor tekisliklari beradi
  wb(side, CEIL, -ow / 2 - side / 2, CEIL / 2);
  wb(side, CEIL, ow / 2 + side / 2, CEIL / 2);
  wb(ow, CEIL - oh, 0, oh + (CEIL - oh) / 2);
  // plintus profili: [balandlik, qalinlik]
  const SK = [[0, 0], [0.1, 0], [0.1, 0.007], [0.094, 0.012], [0.086, 0.015], [0.08, 0.016], [0, 0.016]];
  const skirt = (L, map) => scene.add(profileMesh(SK, L, map, mWhite));
  // yon va orqa devorlar (har ikki xonada) + plintuslar
  const wallPlane = new THREE.PlaneGeometry(1, 1);
  [1, -1].forEach(s => {
    const zc = s * (T / 2 + ROOM_D / 2);
    const back = new THREE.Mesh(wallPlane, s > 0 ? mWallP : mWallP2); back.scale.set(ROOM_W, CEIL, 1);
    back.position.set(0, CEIL / 2, s * (T / 2 + ROOM_D)); back.rotation.y = s > 0 ? Math.PI : 0; back.receiveShadow = true; scene.add(back);
    [-1, 1].forEach(k => {
      const sw = new THREE.Mesh(wallPlane, s > 0 ? mWallP : mWallP2); sw.scale.set(ROOM_D, CEIL, 1);
      sw.position.set(k * ROOM_W / 2, CEIL / 2, zc); sw.rotation.y = -k * Math.PI / 2; sw.receiveShadow = true; scene.add(sw);
      skirt(ROOM_D, (u, v, t) => [k * (ROOM_W / 2 - v), u, s * (T / 2 + t)]);                          // yon devor
    });
    skirt(ROOM_W, (u, v, t) => [-ROOM_W / 2 + t, u, s * (T / 2 + ROOM_D - v)]);                         // orqa devor
  });

  // ---- yorug'lik: tanlangan tomondagi "chiroqlar to'plami" (rig). Orqa tomonga o'tilganda y o'qi atrofida 180° buriladi —
  // chiroqlar soni o'zgarmaydi (shader qayta kompilyatsiya qilinmaydi), soyalar faqat ko'rinayotgan tomonda.
  scene.add(new THREE.HemisphereLight('#fff4e6', '#7a6450', 0.26));
  const rig = new THREE.Group(); scene.add(rig);
  const spot = (color, inten, angle, pen, pos, tgt, shadow) => {
    const l = new THREE.SpotLight(color, inten, 0, angle, pen, 2);
    l.position.set(...pos); l.target.position.set(...tgt);
    if (shadow) { l.castShadow = true; l.shadow.mapSize.set(512, 512); l.shadow.bias = -0.0004; l.shadow.normalBias = 0.015; l.shadow.radius = 4; l.shadow.camera.near = 0.1; l.shadow.camera.far = 6; }
    rig.add(l, l.target); return l;
  };
  // Devordagi bra (sconce) chiroqlari: har biri devorga pastga (soyali) va tepaga yumshoq "yoy" (scallop) tushiradi.
  // Spotlar soni o'zgarmas (2 past + 2 tepa); view() ularni ko'rinayotgan tomondagi bra'lar joyiga qo'yadi —
  // devordagi har bir yorug'lik dog'ining ko'rinadigan manbai bor. sconces[s] = [{ x, y, down, up }] (tomonning lokal koordinatasida)
  const sconces = { 1: [], '-1': [] };
  const SC_DOWN = [0, 1].map(() => spot('#ffd6a0', 0, 0.52, 0.8, [0, 2, 1], [0, 0, 1], true));
  const SC_UP = [0, 1].map(() => spot('#ffdcae', 0, 0.5, 0.85, [0, 2, 1], [0, CEIL + 1, 1], false));
  const setSconces = s => {
    const L = sconces[s], z = T / 2 + 0.1;
    SC_DOWN.forEach((l, i) => { const a = L[i]; l.intensity = a ? a.down : 0; if (a) { l.position.set(a.x, a.y - 0.08, z); l.target.position.set(a.x, 0, T / 2 - 0.3); } });   // o'q devorga biroz og'ik: yoy devorda, polda keskin dog' yo'q
    SC_UP.forEach((l, i) => { const a = L[i]; l.intensity = a ? a.up : 0; if (a) { l.position.set(a.x, a.y + 0.08, z); l.target.position.set(a.x, CEIL + 1, T / 2 - 0.25); } });
  };
  // Asosiy yumshoq yorug'lik (xona ichidan, kamera tomondan yuqoridan) — eshik va mebel soyalari devorga tushadi
  const key = new THREE.DirectionalLight('#fff1e0', 0.75);
  key.position.set(1.4, 2.6, T / 2 + 3.2); key.target.position.set(-0.2, 0.9, 0);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 5; key.shadow.bias = -0.0005; key.shadow.normalBias = 0.02;
  Object.assign(key.shadow.camera, { left: -2.6, right: 2.6, top: 2.2, bottom: -1.6, near: 0.5, far: 9 });
  rig.add(key, key.target);
  // qarama-qarshi xonada xira yorug'lik (eshik ochilganda u yoq qop-qorong'i bo'lmasin)
  const far = new THREE.PointLight('#ffe2bb', 2.2, 0, 2); far.position.set(0, 2.2, -(T / 2 + 2.2)); rig.add(far);


  // ================= EShIK =================
  // ---- korobka ----
  const fW = mm(r.frameW), fH = mm(r.frameH), fw = mm(R.frameWidth), fd = mm(R.frameDepth);
  const fz = faceZ - openSide * fd / 2;
  box(fw, fH, fd, mFrame, -fW / 2 + fw / 2, fH / 2, fz);
  box(fw, fH, fd, mFrame, fW / 2 - fw / 2, fH / 2, fz);
  box(fW, fw, fd, mFrame, 0, fH - fw / 2, fz);
  const stop = 0.012, sz = faceZ - openSide * (0.04 + stop / 2);       // chetvert
  box(stop, fH - fw, stop, mFrame, -fW / 2 + fw + stop / 2, (fH - fw) / 2, sz);
  box(stop, fH - fw, stop, mFrame, fW / 2 - fw - stop / 2, (fH - fw) / 2, sz);
  box(fW - 2 * fw, stop, stop, mFrame, 0, fH - fw - stop / 2, sz);
  // korobkadan qolgan devor qalinligi: dobor yoki suvoq
  const gap = mm(R.mountGap), restT = T - fd, jz = -openSide * fd / 2;
  if (restT > 0.002) {
    const hasDob = p.dobor && r.dobor > 0, mJ = hasDob ? mDobor : mJamb, dt = hasDob ? 0.01 : 0.002;
    box(dt, fH, restT, mJ, -fW / 2 + dt / 2, fH / 2, jz);
    box(dt, fH, restT, mJ, fW / 2 - dt / 2, fH / 2, jz);
    box(fW, dt, restT, mJ, 0, fH - dt / 2, jz);
  }
  box(gap, fH, T, mJamb, -mm(w) / 2 + gap / 2, fH / 2, 0);
  box(gap, fH, T, mJamb, mm(w) / 2 - gap / 2, fH / 2, 0);
  box(mm(w), gap + 0.001, T, mJamb, 0, fH + gap / 2, 0);

  // ---- nalichnik: tanlangan turdagi eni (masalan "T-8 × 120" → 120 mm), profilli ----
  const nalWmm = +(String(p.nalType || '').match(/×\s*(\d+)/) || [])[1] || R.nalichnikWidth;
  // Hi-Tech: ingichka zamonaviy nalichnik (karnizsiz, tagliksiz)
  const nw = classic ? mm(Math.min(160, Math.max(60, nalWmm))) : mm(Math.min(70, Math.max(50, nalWmm))), nt = classic ? 0.02 : 0.012, ov = mm(R.nalichnikOverlap);
  const x0 = fW / 2 - ov;                       // nalichnikning ichki cheti (o'qdan)
  const outer = x0 + nw;                        // tashqi cheti
  const topY = fH - ov;                         // tepadagi ichki chet
  // kesim: ichki chetda bo'rtma, o'rtada yassi, tashqi chetda yumaloq tushish
  const prof = classic
    ? [[0, 0], [0, 0.85], [0.06, 1], [0.16, 1], [0.22, 0.72], [0.55, 0.72], [0.62, 0.86], [0.78, 0.9], [0.9, 0.78], [0.97, 0.5], [1, 0.3], [1, 0]]
    : [[0, 0], [0, 0.9], [0.04, 1], [0.96, 1], [1, 0.9], [1, 0]];
  const P = prof.map(([u, v]) => [u * nw, v * nt]);
  const nalSides = +p.nal === 2 ? [1, -1] : +p.nal === 1 ? [openSide] : [];
  const plinthH = classic ? 0.16 : 0;
  nalSides.forEach(s => {
    const zf = s * T / 2;
    const vTop = classic ? topY + nw : topY + nw;               // yon bo'laklar tepaga qadar
    // chap va o'ng ustunlar
    [-1, 1].forEach(k => scene.add(profileMesh(P, vTop - plinthH, (u, v, t) => [k * (x0 + u), plinthH + t, zf + s * v], mNal)));
    // tepa bo'lak (ustunlar orasida)
    scene.add(profileMesh(P, 2 * x0, (u, v, t) => [-x0 + t, topY + u, zf + s * v], mNal));
    if (classic) {
      // tagliklar (pastki bloklar)
      [-1, 1].forEach(k => box(nw + 0.012, plinthH, nt + 0.008, mNalDark, k * (x0 + nw / 2), plinthH / 2, zf + s * (nt + 0.008) / 2));
      // karniz: friz + profilli toj + qopqoq
      const KW = 2 * outer + 0.03, y0 = topY + nw;
      box(KW, 0.075, nt + 0.006, mNal, 0, y0 + 0.0375, zf + s * (nt + 0.006) / 2);
      if (SP && SP.kz ? SP.kz === 'gold' : p.col === 'S') box(KW - 0.06, 0.008, 0.003, mGold, 0, y0 + 0.0375, zf + s * (nt + 0.0075));
      const crown = [[0, 0], [0.02, 0], [0.024, 0.012], [0.036, 0.022], [0.05, 0.03], [0.05, 0.05], [0, 0.05]].map(([a, b]) => [a, b]);
      scene.add(profileMesh(crown, KW + 0.04, (u, v, t) => [-(KW + 0.04) / 2 + t, y0 + 0.075 + v, zf + s * (nt + 0.006 + u)], mNal));
      box(KW + 0.12, 0.018, nt + 0.07, mNalDark, 0, y0 + 0.075 + 0.05 + 0.009, zf + s * (nt + 0.07) / 2);
    }
  });

  // ---- polotno(lar) ----
  // Katalogdagi bir tabaqali model: polotno yuzasi o'sha modelning fotosuratidan (chizmadagi bilan bir xil)
  let photo = false;
  // DOOR SPEC (js/specs/*.js) bo'lsa — polotno koddan (rang = p.color); bo'lmasa eski qo'lda yozilgan quruvchi yoki foto
  const spec = window.DoorSpec ? window.DoorSpec.get(p.model) : null;
  const coded = !!spec || !!CODED[p.model];   // 2 tabaqada ham har bir polotno shu modeldan
  let specLeaf = null;
  let face = !coded && (window.MADEIRA_MODELS || []).some(m => m[0] === p.model) ? await photoFace(p.model, p.col, r, color).catch(() => null) : null;
  photo = !!face;
  if (photo && p.glass && !(window.MADEIRA_GLASS && MADEIRA_GLASS.has(p.model))) drawGlass(face);
  if (!face) {
    face = await svgToCanvas(D.leafSvg(p, r), 640);
    const fg = face.getContext('2d');
    fg.globalCompositeOperation = 'multiply'; fg.globalAlpha = 0.9;
    fg.drawImage(grainCanvas(256, 1024, 3), 0, 0, face.width, face.height);
    fg.globalCompositeOperation = 'source-over'; fg.globalAlpha = 1;
  }
  const faceTex = tex(face);
  const faceBack = tex(face, -1, 1); faceBack.offset.x = 1;
  // Fotoda yorug'lik va soya allaqachon bor: yumshoq (yarim mat) sirt, kuchsiz bo'rtma — oppoq dog' bo'lmasin
  const bumpC = photo ? bumpFrom(face) : face;
  const bF = tex(bumpC), bB = tex(bumpC, -1, 1); bB.offset.x = 1;
  [bF, bB].forEach(t => { t.colorSpace = THREE.NoColorSpace; });
  const faceOpt = photo ? { color: '#a0a0a0', emissive: '#ffffff', emissiveIntensity: 0.4, roughness: 0.8, metalness: 0, envMapIntensity: 0.3, bumpScale: 0.2 } : { roughness: 0.55, envMapIntensity: 0.6, bumpScale: 0.8 };
  const mFace = std({ map: faceTex, bumpMap: bF, ...faceOpt, ...(photo ? { emissiveMap: faceTex } : {}) });
  const mFaceB = std({ map: faceBack, bumpMap: bB, ...faceOpt, ...(photo ? { emissiveMap: faceBack } : {}) });
  const lw = mm(r.leafW), lh = mm(r.leafH), lt = 0.04, ly = mm(R.leafGapFloor);
  const inner = fW - 2 * fw;
  const leavesArr = [];
  const handleRight = p.hingeSide === 'chap';
  for (let i = 0; i < leaves; i++) {
    const hingeLeft = leaves === 1 ? handleRight : i === 0;   // naves chapda → ruchka o'ngda
    const dirX = hingeLeft ? 1 : -1;
    const hingeX = hingeLeft ? -inner / 2 + mm(R.leafGapSide) : inner / 2 - mm(R.leafGapSide);
    const pivot = new THREE.Group(); pivot.position.set(hingeX, 0, faceZ); scene.add(pivot);
    const leafZ = -openSide * lt / 2;
    if (coded) {   // koddan qurilgan polotno (haqiqiy geometriya)
      let g;
      if (spec) {   // spec: ruchka chapda chizilgan — erkin chet +x da bo'lsa ko'zgu (ikkinchi tabaqa — klon)
        g = specLeaf ? specLeaf.clone() : (specLeaf = buildSpec(spec, { W: lw, H: lh, T: lt, glass: !!p.glass, color, tex }));
        g.scale.x = dirX > 0 ? -1 : 1;
      } else g = buildCoded(p.model, { W: lw, H: lh, T: lt, glass: !!p.glass, tex });
      g.position.set(dirX * lw / 2, ly + lh / 2, leafZ); pivot.add(g);
      g.traverse(o => { if (o.isMesh) doorPick.push(o); });
    } else {
      // Foto: rasmda ruchka chap chetda. Ruchka har ikki yuzada ham erkin (navessiz) chetda bo'lishi uchun
      // +z yuzada erkin chet +x bo'lsa — ko'zgu nusxa; −z yuzada aksincha.
      const fz = photo ? (dirX > 0 ? mFaceB : mFace) : (openSide > 0 ? mFace : mFaceB);
      const bz = photo ? (dirX > 0 ? mFace : mFaceB) : (openSide > 0 ? mFaceB : mFace);
      const leaf = add(new THREE.BoxGeometry(lw, lh, lt), [mEdge, mEdge, mEdge, mEdge, fz, bz], dirX * lw / 2, ly + lh / 2, leafZ, pivot);
      doorPick.push(leaf);
    }
    [0.1, 0.5, 0.88].forEach(t => add(new THREE.CylinderGeometry(0.007, 0.007, 0.1, 16), mMetal, 0, ly + lh * t, 0.002 * openSide, pivot));
    // Ruchka (har ikki yuzada, erkin chetda). Fotoda — rasmdagi chizilgan ruchka ustiga, o'sha balandlikda.
    const PH = PHOTO_HANDLE[p.col] || PHOTO_HANDLE.P;
    const hx = dirX * (photo ? lw - lw * PH[1] : lw - 0.065);
    const hy = photo ? ly + lh * (1 - PH[0]) : 1.0;
    const modern = p.col === 'H';
    [1, -1].forEach(s => {
      const zf = leafZ + s * lt / 2;
      const part = (geo, x, y, z, rot) => { const m = add(geo, mMetal, x, y, z, pivot); if (rot) m.rotation.set(...rot); doorPick.push(m); return m; };
      if (modern) {   // Hi-Tech: kvadrat rozetka va to'g'ri tutqich
        part(new THREE.BoxGeometry(0.05, 0.05, 0.009), hx, hy, zf + s * 0.0045);
        part(new THREE.CylinderGeometry(0.008, 0.008, 0.05, 16), hx, hy, zf + s * 0.03, [Math.PI / 2, 0, 0]);
        part(new THREE.BoxGeometry(0.13, 0.016, 0.014), hx - dirX * 0.058, hy, zf + s * 0.055);
      } else {
        part(new THREE.CylinderGeometry(0.03, 0.03, 0.008, 32), hx, hy, zf + s * 0.004, [Math.PI / 2, 0, 0]);
        part(new THREE.CylinderGeometry(0.008, 0.008, 0.05, 16), hx, hy, zf + s * 0.03, [Math.PI / 2, 0, 0]);
        part(new THREE.CapsuleGeometry(0.009, 0.11, 6, 16), hx - dirX * 0.055, hy, zf + s * 0.055, [0, 0, Math.PI / 2]);
        part(new THREE.CylinderGeometry(0.019, 0.019, 0.006, 24), hx, hy - (photo ? lh * 0.053 : 0.08), zf + s * 0.003, [Math.PI / 2, 0, 0]);
      }
    });
    // Qulf: polotno erkin chetida planka + tilcha (zashelka) + rigel; Hi-Tech'da ham kalit rozetkasi
    const mDark = std({ color: '#1b1b1b', roughness: 0.6 });
    const lockY = photo ? hy - lh * 0.026 : hy - 0.04;
    const ex = dirX * lw;   // erkin chet (pivot koordinatasida)
    add(new THREE.BoxGeometry(0.003, 0.235, 0.022), mMetal, ex + dirX * 0.0015, lockY, leafZ, pivot);
    add(new THREE.BoxGeometry(0.012, 0.02, 0.012), mMetal, ex + dirX * 0.006, hy, leafZ, pivot);           // tilcha
    add(new THREE.BoxGeometry(0.004, 0.026, 0.012), mDark, ex + dirX * 0.0025, lockY - 0.075, leafZ, pivot); // rigel teshigi
    if (modern) [1, -1].forEach(s => { const k = add(new THREE.CylinderGeometry(0.017, 0.017, 0.006, 24), mMetal, hx, hy - 0.085, leafZ + s * (lt / 2 + 0.003), pivot); k.rotation.x = Math.PI / 2; doorPick.push(k); });
    // Korobkada qarshi planka (otvetka) — tilcha kiradigan teshik bilan (faqat 1 tabaqada)
    if (leaves === 1) {
      const sx = dirX * (inner / 2 - 0.0015), sz = faceZ + leafZ;
      add(new THREE.BoxGeometry(0.003, 0.17, 0.026), mMetal, sx, hy - 0.02, sz, scene);
      add(new THREE.BoxGeometry(0.004, 0.026, 0.014), mDark, sx - dirX * 0.0005, hy, sz, scene);
      add(new THREE.BoxGeometry(0.004, 0.03, 0.014), mDark, sx - dirX * 0.0005, lockY - 0.075, sz, scene);
    }
    leavesArr.push({ pivot, sign: -openSide * dirX });
  }

  // ================= JIHOZLAR =================
  // Eshik devoridagi plintus: har tomonda nalichnik (yoki proyom) chetidan xona burchagigacha
  [1, -1].forEach(s => {
    const hasNal = nalSides.includes(s), x1 = hasNal ? outer + (classic ? 0.006 : 0) : ow / 2;
    [-1, 1].forEach(k => skirt(ROOM_W / 2 - x1, (u, v, t) => [k * (x1 + t), u, s * (T / 2 + v)]));
  });
  // Pol bilan devor tutashgan joyda yumshoq qorong'ilik (kontakt soya)
  const aoTex = tex(canvas(4, 64, (g, w, hh) => { const gr = g.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#000'); g.fillStyle = gr; g.fillRect(0, 0, w, hh); }));
  aoTex.colorSpace = THREE.NoColorSpace; aoTex.wrapS = aoTex.wrapT = THREE.ClampToEdgeWrapping;
  const mAO = new THREE.MeshBasicMaterial({ color: '#1a120a', alphaMap: aoTex, transparent: true, opacity: 0.32, depthWrite: false });
  [1, -1].forEach(s => { const m = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_W, 0.28), mAO); m.rotation.x = -Math.PI / 2; m.position.set(0, 0.0015, s * (T / 2 + 0.14)); if (s < 0) m.rotation.z = Math.PI; m.renderOrder = 1; scene.add(m); });

  // ================= BEZAK: ikki tomon — ikki xil xona =================
  // Har tomon o'z guruhida "+z" koordinatalarida quriladi (devor yuzasi z = Z0, x — devor bo'ylab, xona +z ga).
  // Koridor (dahliz) — +z. Xona (p.roomType: 'yotoqxona' | 'mehmonxona') — −z: guruhi 180° buriladi
  // (lokal x → dunyoda −x; ko'ruvchi uchun chap/o'ng saqlanadi). Joy yetmagan mebel qo'yilmaydi.
  const Z0 = T / 2;
  const doorOuter = nalSides.length ? outer + (classic ? 0.07 : 0.01) : ow / 2;
  const free = ROOM_W / 2 - doorOuter;                                    // eshikdan burchakkacha bo'sh devor
  // Eshik ochiladigan tomonda polotno aylanadigan yoy (radiusi = polotno eni) bo'sh qolsin
  const arcOk = (s, x0, x1, zNear) => s !== openSide || x1 < -doorOuter || x0 > doorOuter || zNear > Z0 + lw + 0.12;
  const lathe = (pts, seg = 32) => new THREE.LatheGeometry(pts.map(([r0, y]) => new THREE.Vector2(r0, y)), seg);
  const mBrass = std({ color: '#b8913f', metalness: 1, roughness: 0.3, envMapIntensity: 1.1 });
  const mBlack = std({ color: '#1e1c1a', roughness: 0.45, metalness: 0.4 });
  const mGlow = std({ color: '#fff3dc', emissive: '#ffd9a6', emissiveIntensity: 2.4 });
  const woodT = tex(trimCanvas(true, 9), 2, 1);
  const mWal = std({ color: '#7a5236', map: woodT, roughness: 0.48, envMapIntensity: 0.7 });
  const mOak = std({ color: '#b78d62', map: woodT, roughness: 0.55, envMapIntensity: 0.6 });
  const mGap = std({ color: '#1d130c', roughness: 0.8 });
  const fabT = tex(fabricCanvas(51), 3, 3), linT = tex(fabricCanvas(53, 0.05, 0.7), 4, 4), knitT = tex(fabricCanvas(52, 0.16, 1.6), 6, 3);
  const cloth = (hex, t = fabT, rough = 0.95) => std({ color: hex, map: t, roughness: rough, envMapIntensity: 0.35 });
  const UB = new THREE.BoxGeometry(1, 1, 1);
  // yumshoq shakl (yostiq, matras, divan): superellipsoid, birlik o'lchamda (mesh.scale bilan cho'ziladi); e kichik — qirraliroq
  const SGc = {};
  const SG = (e = 0.3) => SGc[e] || (SGc[e] = (() => {
    const g = new THREE.SphereGeometry(0.5, 18, 12), a = g.attributes.position;
    const f = v => Math.sign(v) * Math.pow(Math.abs(v) * 2, e) / 2;
    for (let i = 0; i < a.count; i++) a.setXYZ(i, f(a.getX(i)), f(a.getY(i)), f(a.getZ(i)));
    g.computeVertexNormals(); return g;
  })());
  const kit = grp => {
    const put = (geo, m, x, y, z, rot, sc) => { const o = add(geo, m, x, y, z, grp); if (rot) o.rotation.set(...rot); if (sc) o.scale.set(...sc); return o; };
    return {
      put,
      blk: (a, b, c, m, x, y, z, rot) => put(UB, m, x, y, z, rot, [a, b, c]),
      soft: (a, b, c, m, x, y, z, e, rot) => put(SG(e), m, x, y, z, rot, [a, b, c]),
    };
  };
  // Lampalar (torsher, stol chirog'i): bitta umumiy PointLight — ko'rinayotgan tomondagi lampa joyiga qo'yiladi
  const lampL = new THREE.PointLight('#ffc88a', 0, 0, 2); scene.add(lampL);
  const lamps = { 1: [], '-1': [] };
  const lamp = (s, x, y, z, I) => lamps[s].push({ pos: new THREE.Vector3(s * x, y, s * z), I });
  const setAccents = s => { const a = lamps[s][0]; lampL.intensity = a ? a.I : 0; if (a) lampL.position.copy(a.pos); };
  // Devor bra'si (qora silindr, latun halqa; tepa va past teshiklari yonib turadi) — devordagi yorug'lik "yoy"ining manbai
  const scG = new THREE.CylinderGeometry(0.036, 0.036, 0.16, 24), scRing = new THREE.CylinderGeometry(0.038, 0.038, 0.012, 24), scHole = new THREE.CircleGeometry(0.03, 20);
  const sconce = (K, s, x, y, down = 6, up = 2.2) => {
    K.blk(0.05, 0.1, 0.012, mBlack, x, y, Z0 + 0.006);
    K.put(new THREE.CylinderGeometry(0.007, 0.007, 0.06, 8), mBrass, x, y, Z0 + 0.04, [Math.PI / 2, 0, 0]);
    K.put(scG, mBlack, x, y, Z0 + 0.1);
    [-1, 1].forEach(k => {
      K.put(scRing, mBrass, x, y + k * 0.076, Z0 + 0.1).castShadow = false;
      K.put(scHole, mGlow, x, y + k * 0.0825, Z0 + 0.1, [-k * Math.PI / 2, 0, 0]).castShadow = false;
    });
    if (sconces[s].length < 2) sconces[s].push({ x, y, down, up });
  };
  // Rasm: ramka (to'q yog'och + ingichka oltin), oq paspartu, kanvas, ustida latun rasm chirog'i (yonib turgan chiziq)
  const picture = (K, PX, bottom, iw) => {
    const ih = iw * 0.66, pad = 0.075, fwid = 0.045;
    const PW = iw + 2 * pad + 2 * fwid, PH = ih + 2 * pad + 2 * fwid, PY = bottom + PH / 2;
    if (PY + PH / 2 + 0.16 > CEIL - 0.05) return;
    const mFr = std({ color: '#2a1d14', roughness: 0.45, envMapIntensity: 0.8 });
    K.blk(PW, fwid, 0.035, mFr, PX, PY + PH / 2 - fwid / 2, Z0 + 0.0175); K.blk(PW, fwid, 0.035, mFr, PX, PY - PH / 2 + fwid / 2, Z0 + 0.0175);
    K.blk(fwid, PH - 2 * fwid, 0.035, mFr, PX - PW / 2 + fwid / 2, PY, Z0 + 0.0175); K.blk(fwid, PH - 2 * fwid, 0.035, mFr, PX + PW / 2 - fwid / 2, PY, Z0 + 0.0175);
    K.blk(PW - 2 * fwid, PH - 2 * fwid, 0.012, std({ color: '#f3efe6', roughness: 0.95 }), PX, PY, Z0 + 0.012);
    const gl = (a, b, x, y) => K.blk(a, b, 0.004, mBrass, x, y, Z0 + 0.019);
    gl(iw + 0.016, 0.006, PX, PY + ih / 2 + 0.005); gl(iw + 0.016, 0.006, PX, PY - ih / 2 - 0.005);
    gl(0.006, ih + 0.016, PX - iw / 2 - 0.005, PY); gl(0.006, ih + 0.016, PX + iw / 2 + 0.005, PY);
    K.put(new THREE.PlaneGeometry(iw, ih), std({ map: tex(paintingCanvas()), roughness: 0.75, envMapIntensity: 0.3 }), PX, PY, Z0 + 0.0185);
    const by = PY + PH / 2 + 0.09;
    K.blk(0.07, 0.05, 0.012, mBrass, PX, by + 0.005, Z0 + 0.006);
    K.put(new THREE.CylinderGeometry(0.006, 0.006, 0.14, 10), mBrass, PX, by + 0.005, Z0 + 0.075, [Math.PI / 2, 0, 0]);
    K.put(new THREE.CylinderGeometry(0.019, 0.019, iw * 0.55, 24), mBrass, PX, by, Z0 + 0.145, [0, 0, Math.PI / 2]);
    K.blk(iw * 0.5, 0.004, 0.012, mGlow, PX, by - 0.019, Z0 + 0.145).castShadow = false;
  };
  // Stol chirog'i: sirlangan keramika asos + mato abajur (yonib turadi); lampa yorug'ligi shu joydan
  const tableLamp = (K, s, x, y, z, k = 1) => {
    K.put(lathe([[0, 0], [0.06, 0], [0.068, 0.015], [0.105, 0.12], [0.095, 0.22], [0.04, 0.3], [0.016, 0.3], [0.016, 0.36], [0, 0.36]].map(([a, b]) => [a * k, b * k])), std({ color: '#40595a', roughness: 0.22, envMapIntensity: 0.9 }), x, y, z);
    const sh = K.put(new THREE.CylinderGeometry(0.11 * k, 0.155 * k, 0.22 * k, 32, 1, true), std({ color: '#efe4cf', emissive: '#ffc887', emissiveIntensity: 0.6, roughness: 0.9, side: THREE.DoubleSide }), x, y + 0.4 * k, z);
    sh.castShadow = false;
    lamp(s, x, y + 0.36 * k, z, 0.9);
  };
  // Zaytun daraxti tosh tuvakda (ingichka shoxlar + instanced barglar)
  const olive = (grp, TX, TZ) => {
    const tree = new THREE.Group(); tree.position.set(TX, 0, TZ); grp.add(tree);
    const stoneT = tex(noiseCanvas(41, 3500, 0.07), 4, 2);
    const pot = new THREE.Mesh(lathe([[0, 0], [0.15, 0], [0.165, 0.02], [0.2, 0.3], [0.212, 0.43], [0.226, 0.445], [0.226, 0.48], [0.205, 0.48], [0.2, 0.455], [0, 0.455]], 40), std({ color: '#cfc7ba', map: stoneT, roughness: 0.88 }));
    pot.castShadow = pot.receiveShadow = true; tree.add(pot);
    const soil = new THREE.Mesh(new THREE.CircleGeometry(0.2, 24), std({ color: '#3b2d22', roughness: 1 })); soil.rotation.x = -Math.PI / 2; soil.position.y = 0.46; soil.receiveShadow = true; tree.add(soil);
    const R2 = rnd(31), V = (x, y, z) => new THREE.Vector3(x, y, z), up = V(0, 1, 0);
    const rv = k => V(R2() - 0.5, R2() - 0.5, R2() - 0.5).multiplyScalar(k);
    const tubes = [], leafM = [], tmpQ = new THREE.Quaternion(), rollQ = new THREE.Quaternion(), M4 = new THREE.Matrix4();
    const leafAt = (pos, tan) => {
      if (pos.z < -0.33) return;                                           // devorga kirmasin
      const d = tan.clone().multiplyScalar(0.5).add(rv(2)).add(V(pos.x, 0, pos.z).multiplyScalar(0.8)); d.y += 0.15; d.normalize();
      tmpQ.setFromUnitVectors(up, d); rollQ.setFromAxisAngle(d, R2() * 6.28); tmpQ.premultiply(rollQ);
      const s = 0.075 + R2() * 0.035;
      leafM.push(M4.clone().compose(pos.clone().add(rv(0.03)), tmpQ, V(s, s, s)));
    };
    const grow = (p0, dir, len, depth, rad) => {
      const pts = [p0.clone()]; let pp = p0.clone(); const d = dir.clone();
      for (let i = 0; i < 4; i++) { d.add(rv(0.5)).normalize(); if (d.y < 0.05) d.y = 0.05; d.normalize(); pp = pp.clone().addScaledVector(d, len / 4); pts.push(pp); }
      const cur = new THREE.CatmullRomCurve3(pts);
      tubes.push(new THREE.TubeGeometry(cur, 6, rad, 5, false));
      if (depth <= 1) for (let t = depth ? 0.45 : 0.15; t <= 1.001; t += 0.035 / len * 0.6) for (let j = 0; j < 4; j++) leafAt(cur.getPointAt(Math.min(1, t)), cur.getTangentAt(Math.min(1, t)));
      if (depth > 0) for (let i = 0; i < (depth === 2 ? 3 : 2); i++) {
        const t = 0.4 + R2() * 0.55, q = cur.getPointAt(t), nd = cur.getTangentAt(t).add(rv(1.6)); nd.y = nd.y * 0.6 + 0.12; nd.normalize();
        grow(q, nd, len * 0.6, depth - 1, rad * 0.62);
      }
    };
    [[0.03, [[0, 0.44, 0], [0.025, 0.7, 0.015], [-0.01, 0.95, 0.02], [0.01, 1.12, 0]]], [0.022, [[0.025, 0.44, -0.015], [0.0, 0.7, -0.01], [0.03, 0.92, 0.0], [0.0, 1.08, 0.01]]]]
      .forEach(([rad, pts]) => tubes.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(a => V(...a))), 12, rad, 7, false)));
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * 6.28 + R2() * 0.5, d = V(Math.cos(a) * 0.8, 0.9 + R2() * 0.6, Math.sin(a) * 0.5).normalize();
      grow(V(0, 0.98 + R2() * 0.14, 0), d, 0.34 + R2() * 0.22, 2, 0.016);
    }
    const pos = [], nor = [], uvs = [], idx = []; let base = 0;
    tubes.forEach(g => {
      pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); uvs.push(...g.attributes.uv.array);
      g.index.array.forEach(i => idx.push(i + base)); base += g.attributes.position.count; g.dispose();
    });
    const bg = new THREE.BufferGeometry();
    bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bg.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    bg.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); bg.setIndex(idx);
    const bark = new THREE.Mesh(bg, std({ color: '#6b5b4a', map: tex(barkCanvas(), 1, 2), roughness: 0.95 })); bark.castShadow = bark.receiveShadow = true; tree.add(bark);
    const lg = new THREE.PlaneGeometry(1, 1, 2, 6), lp = lg.attributes.position;
    for (let i = 0; i < lp.count; i++) {
      const y = lp.getY(i) + 0.5, hw = Math.pow(Math.sin(Math.PI * Math.min(1, y * 0.98 + 0.02)), 0.75) * 0.095, x = lp.getX(i) * 2 * hw;
      lp.setXYZ(i, x, y, -Math.abs(x) * 0.6 + y * y * 0.06);
    }
    lg.computeVertexNormals();
    const lv = new THREE.InstancedMesh(lg, std({ color: '#ffffff', roughness: 0.55, side: THREE.DoubleSide, envMapIntensity: 0.6 }), leafM.length);
    const ca = new THREE.Color('#465532'), cb = new THREE.Color('#b4bc9c'), cc = new THREE.Color();
    leafM.forEach((m, i) => { lv.setMatrixAt(i, m); lv.setColorAt(i, cc.copy(ca).lerp(cb, Math.pow(R2(), 1.4))); });
    lv.castShadow = lv.receiveShadow = true; tree.add(lv);
  };
  // Gilam: tekis bo'lak (ustki yuzada butun naqsh)
  const rug = (K, kind, x0, x1, z0, z1, hgt = 0.012) => K.blk(x1 - x0, hgt, z1 - z0, std({ map: tex(rugCanvas(kind)), roughness: 0.97, envMapIntensity: 0.2 }), (x0 + x1) / 2, hgt / 2, (z0 + z1) / 2);
  const SCX = doorOuter + 0.17, SCY = 2.06;                               // eshik yonidagi bra'lar (nalichnik/karnizdan tashqarida)

  // ---------- KORIDOR (dahliz), +z ----------
  const hall = new THREE.Group(); scene.add(hall);
  {
    const K = kit(hall), s = 1, R3 = rnd(71);
    // chap: devordagi kiyim ilgich (taxta + latun ilgaklar + shlyapa tokchasi), ostida poyabzal o'rindig'i
    const cw = Math.min(1.1, free - 0.4);
    if (cw > 0.55) {
      const LX = -(doorOuter + 0.3 + cw / 2), bz = Z0 + 0.19, bh = 0.46;
      [-1, 1].forEach(k => K.blk(0.03, bh - 0.035, 0.36, mOak, LX + k * (cw / 2 - 0.015), (bh - 0.035) / 2, bz));
      K.blk(cw, 0.035, 0.37, mOak, LX, bh - 0.0175, bz);
      K.blk(cw - 0.06, 0.02, 0.34, mOak, LX, 0.09, bz);
      K.blk(cw - 0.06, bh - 0.06, 0.01, mWal, LX, (bh - 0.035) / 2, Z0 + 0.012);
      K.soft(cw - 0.03, 0.06, 0.35, cloth('#7f8670'), LX, bh + 0.025, bz, 0.22);
      const mSh = [std({ color: '#3a2a20', roughness: 0.35, envMapIntensity: 0.8 }), cloth('#d2c6b2', fabT, 0.8), std({ color: '#6b4a32', roughness: 0.4 })];
      const pairs = Math.max(1, Math.min(3, Math.floor((cw - 0.06) / 0.28)));
      for (let i = 0; i < pairs; i++) {
        const px = LX - (cw - 0.06) / 2 + (i + 0.5) * (cw - 0.06) / pairs;
        [-1, 1].forEach(k => K.soft(0.085, 0.07, 0.25, mSh[i % 3], px + k * 0.052, 0.135, bz + 0.02, 0.4, [0, (R3() - 0.5) * 0.15, 0]));
      }
      const ry = 1.68;
      K.blk(cw, 0.1, 0.022, mOak, LX, ry, Z0 + 0.011);
      K.blk(cw, 0.022, 0.24, mOak, LX, ry + 0.17, Z0 + 0.12);
      [-1, 1].forEach(k => K.blk(0.022, 0.12, 0.2, mOak, LX + k * (cw / 2 - 0.08), ry + 0.1, Z0 + 0.1));
      const n = Math.max(3, Math.round(cw / 0.24)), hx = j => LX - cw / 2 + (j + 0.5) * cw / n;
      for (let j = 0; j < n; j++) {
        K.put(new THREE.CylinderGeometry(0.007, 0.007, 0.08, 8), mBrass, hx(j), ry, Z0 + 0.06, [Math.PI / 2, 0, 0]);
        K.put(new THREE.SphereGeometry(0.012, 10, 8), mBrass, hx(j), ry + 0.006, Z0 + 0.1);
      }
      // kiyimlar: ikki palto (qalin mato) va sumka
      const coatG = SG(0.5).clone(), ca = coatG.attributes.position;
      for (let i = 0; i < ca.count; i++) {
        const t = ca.getY(i) + 0.5, k = (0.8 + 0.2 * (1 - t)) * (t > 0.86 ? 1 - (t - 0.86) * 3.4 : 1);
        ca.setX(i, ca.getX(i) * k); ca.setZ(i, ca.getZ(i) * (0.75 + 0.25 * (1 - t)));
      }
      coatG.computeVertexNormals();
      [['#9a7650', 0], ['#2f3642', 1]].forEach(([c, j]) => K.put(coatG, cloth(c, linT), hx(j), ry - 0.47, Z0 + 0.13, [0.03, 0, (R3() - 0.5) * 0.06], [0.42, 0.94, 0.16]));
      const mLea = std({ color: '#7a4a2a', roughness: 0.45 });
      K.soft(0.28, 0.24, 0.1, mLea, hx(n - 1), ry - 0.36, Z0 + 0.09, 0.35);
      K.blk(0.012, 0.24, 0.008, mLea, hx(n - 1), ry - 0.13, Z0 + 0.1);
      K.put(lathe([[0, 0], [0.17, 0], [0.17, 0.01], [0.1, 0.014], [0.095, 0.1], [0.06, 0.115], [0, 0.115]], 24), cloth('#3d3a36', fabT), LX + cw / 2 - 0.2, ry + 0.181, Z0 + 0.12);
    }
    // o'ng: baland ko'zgu (ingichka latun ramka); burchakda vaza va quruq shoxlar
    if (free > 0.8) {
      const mw = Math.min(0.6, free - 0.5), MX = doorOuter + 0.32 + mw / 2, mb = 0.32, mh = 1.5, fr = 0.018;
      K.blk(mw, mh, 0.006, std({ color: '#dfe6e8', metalness: 1, roughness: 0.04, envMapIntensity: 1.3 }), MX, mb + mh / 2, Z0 + 0.012);
      K.blk(mw + 2 * fr, fr, 0.03, mBrass, MX, mb + mh + fr / 2, Z0 + 0.015); K.blk(mw + 2 * fr, fr, 0.03, mBrass, MX, mb - fr / 2, Z0 + 0.015);
      [-1, 1].forEach(k => K.blk(fr, mh, 0.03, mBrass, MX + k * (mw / 2 + fr / 2), mb + mh / 2, Z0 + 0.015));
      const vx = MX + mw / 2 + 0.3;
      if (vx + 0.13 < ROOM_W / 2) {
        K.put(lathe([[0, 0], [0.09, 0], [0.12, 0.12], [0.11, 0.32], [0.06, 0.44], [0.05, 0.5], [0, 0.5]], 28), std({ color: '#c7b49a', map: tex(noiseCanvas(43, 3000, 0.08)), roughness: 0.8 }), vx, 0, Z0 + 0.2);
        const mBr = std({ color: '#7b6650', roughness: 0.9 });
        for (let i = 0; i < 6; i++) {
          const a = i / 6 * 6.28, tl = 0.18 + R3() * 0.12, L = 0.6 + R3() * 0.35;
          K.put(new THREE.CylinderGeometry(0.004, 0.007, L, 5), mBr, vx + Math.cos(a) * tl * L * 0.5, 0.48 + L / 2 * Math.cos(tl), Z0 + 0.2 + Math.sin(a) * tl * L * 0.4, [Math.sin(a) * tl, 0, -Math.cos(a) * tl]);
        }
      }
    }
    // eshik yonidagi ikki bra
    if (free > 0.5) { sconce(K, s, -SCX, SCY); sconce(K, s, SCX, SCY); }
    // yo'lak gilami (devor bo'ylab, eshik oldida): yupqa (6 mm) — polotno ostidagi 10 mm tirqishdan o'tadi, ochilishiga xalal bermaydi
    const L = Math.min(ROOM_W - 0.9, 3.2), rw = 0.72, zn = Z0 + 0.45, rh = 0.006;
    if (rh < ly - 0.002 || arcOk(s, -L / 2, L / 2, zn)) rug(K, 'runner', -L / 2, L / 2, zn, zn + rw, rh);
  }

  // ---------- XONA, −z: yotoqxona (standart) yoki mehmonxona ----------
  const room = new THREE.Group(); room.rotation.y = Math.PI; scene.add(room);
  const living = true;   // xona tomoni doim mehmonxona
  {
    const K = kit(room), s = -1, R3 = rnd(83);
    if (!living) {
      // chap: tumba (eshik yonida, ustida bra) va karavot (bosh taxtasi eshik devorida)
      const nsW = 0.44;
      let ns = true, bw = Math.min(1.6, free - 0.15 - nsW - 0.07 - 0.06);
      if (bw < 1.0) { ns = false; bw = Math.min(1.6, free - 0.2); }
      if (bw >= 0.9) {
        const BL = 2.05, BX = -(doorOuter + (ns ? 0.15 + nsW + 0.07 : 0.15) + bw / 2), zc = Z0 + 0.06 + BL / 2;
        const mFab = cloth('#a99681'), mLin = cloth('#f2ede4', linT), mDuv = cloth('#dccfbc', linT), mPil = cloth('#ece6db', linT);
        K.soft(bw + 0.08, 0.28, BL, mFab, BX, 0.2, zc, 0.12);
        [-1, 1].forEach(i => [-1, 1].forEach(j => K.put(new THREE.CylinderGeometry(0.02, 0.016, 0.07, 10), mWal, BX + i * (bw / 2 - 0.05), 0.035, zc + j * (BL / 2 - 0.08))));
        K.soft(bw - 0.02, 0.2, BL - 0.06, mLin, BX, 0.43, zc + 0.01, 0.18);
        K.blk(bw + 0.2, 1.1, 0.09, std({ color: '#b3a08a', map: tex(channelCanvas(Math.max(5, Math.round(bw / 0.2)))), roughness: 0.95, envMapIntensity: 0.3 }), BX, 0.7, Z0 + 0.05);
        const dl = BL * 0.68, dz = Z0 + 0.06 + BL - dl / 2;
        K.soft(bw + 0.06, 0.07, dl, mDuv, BX, 0.545, dz, 0.2);
        [-1, 1].forEach(k => K.soft(0.04, 0.26, dl, mDuv, BX + k * (bw / 2 + 0.03), 0.43, dz, 0.25));
        K.soft(bw + 0.06, 0.24, 0.04, mDuv, BX, 0.43, Z0 + 0.06 + BL + 0.005, 0.25);
        K.soft(bw + 0.03, 0.05, 0.42, cloth('#a65f3e', knitT), BX, 0.6, Z0 + 0.06 + BL - 0.36, 0.3);
        const n = bw >= 1.2 ? 2 : 1, pw = Math.min(0.66, (bw - 0.1) / n);
        for (let i = 0; i < n; i++) K.soft(pw, 0.17, 0.42, mPil, BX + (i - (n - 1) / 2) * (pw + 0.04), 0.62, Z0 + 0.3, 0.35, [0.45, 0, 0]);
        K.soft(Math.min(0.42, bw * 0.35), 0.13, 0.36, cloth('#7d8a6a'), BX, 0.66, Z0 + 0.52, 0.38, [1.0, 0, 0]);
        // tumba (yong'oq) + kitob va grafin; ustida bra (o'qish chirog'i)
        if (ns) {
          const NX = -(doorOuter + 0.15 + nsW / 2), nz = Z0 + 0.2, nh = 0.52;
          K.blk(nsW, nh - 0.08, 0.38, mWal, NX, 0.08 + (nh - 0.08) / 2, nz);
          K.blk(nsW + 0.02, 0.025, 0.4, mWal, NX, nh, nz);
          [-1, 1].forEach(i => [-1, 1].forEach(j => K.blk(0.025, 0.08, 0.025, mWal, NX + i * (nsW / 2 - 0.03), 0.04, nz + j * 0.15)));
          K.blk(nsW - 0.04, 0.004, 0.004, mGap, NX, 0.34, nz + 0.191);
          K.put(new THREE.SphereGeometry(0.012, 10, 8), mBrass, NX, 0.42, nz + 0.2);
          K.blk(0.2, 0.035, 0.15, std({ color: '#3b4a5c', roughness: 0.8 }), NX - 0.06, nh + 0.03, nz + 0.03, [0, 0.2, 0]);
          K.put(lathe([[0, 0], [0.04, 0], [0.045, 0.1], [0.018, 0.16], [0.016, 0.2], [0, 0.2]], 20), std({ color: '#e8eef0', roughness: 0.05, transparent: true, opacity: 0.55 }), NX + 0.12, nh + 0.0125, nz + 0.04);
          sconce(K, s, NX, 1.4, 4, 1.4);
        }
        picture(K, BX, 1.38, Math.min(0.9, bw * 0.6));
        const rx0 = Math.max(-ROOM_W / 2 + 0.12, BX - bw / 2 - 0.45), rx1 = Math.min(BX + bw / 2 + 0.45, -doorOuter - 0.03), rz0 = Z0 + 0.85, rz1 = Math.min(Z0 + ROOM_D - 0.3, Z0 + 0.06 + BL + 0.65);
        if (rx1 - rx0 > 0.6 && arcOk(s, rx0, rx1, rz0)) rug(K, 'soft', rx0, rx1, rz0, rz1, 0.014);
      }
      // o'ng: komod (yong'oq, 3 tortma), ustida vaza; tepasida dumaloq ko'zgu
      const dw = Math.min(1.1, free - 0.45);
      if (dw > 0.6) {
        const DX = doorOuter + 0.3 + dw / 2, dz = Z0 + 0.23, dh = 0.82;
        K.blk(dw, dh - 0.08, 0.45, mWal, DX, 0.08 + (dh - 0.08) / 2, dz);
        K.blk(dw + 0.02, 0.025, 0.47, mWal, DX, dh, dz);
        [-1, 1].forEach(i => [-1, 1].forEach(j => K.blk(0.03, 0.08, 0.03, mWal, DX + i * (dw / 2 - 0.04), 0.04, dz + j * 0.18)));
        [0.3, 0.52].forEach(y => K.blk(dw - 0.04, 0.004, 0.004, mGap, DX, y, dz + 0.226));
        [0.2, 0.41, 0.64].forEach(y => [-1, 1].forEach(k => K.put(new THREE.CylinderGeometry(0.006, 0.006, 0.12, 8), mBrass, DX + k * dw * 0.22, y, dz + 0.24, [0, 0, Math.PI / 2])));
        K.put(lathe([[0, 0], [0.05, 0], [0.09, 0.08], [0.08, 0.2], [0.035, 0.27], [0.04, 0.3], [0, 0.3]], 24), std({ color: '#d9d2c4', roughness: 0.35 }), DX + dw * 0.25, dh + 0.0125, dz);
        tableLamp(K, s, DX - dw * 0.27, dh + 0.0125, dz, 0.85);
        const mr = Math.min(0.32, dw * 0.32), my = 1.42;
        K.put(new THREE.CircleGeometry(mr, 40), std({ color: '#dfe6e8', metalness: 1, roughness: 0.04, envMapIntensity: 1.3 }), DX, my, Z0 + 0.012);
        K.put(new THREE.TorusGeometry(mr + 0.01, 0.012, 8, 48), mBrass, DX, my, Z0 + 0.014);
      }
      if (free > 0.5) sconce(K, s, SCX, SCY);
    } else {
      // chap: torsher (eshik yonida), divan (orqasi eshik devorida), oldida dumaloq jurnal stolchasi va gilam
      let fl = true, sw = Math.min(2.1, free - 0.48 - 0.08);
      if (sw < 1.3) { fl = false; sw = Math.min(2.1, free - 0.2); }
      if (sw >= 1.0) {
        const SX = -(doorOuter + (fl ? 0.48 : 0.15) + sw / 2), sd = 0.92, sz = Z0 + 0.04 + sd / 2;
        const mSofa = cloth('#9d907f'), mAcc = [cloth('#c58a52', knitT), cloth('#5f6f62')];
        K.soft(sw, 0.3, sd, mSofa, SX, 0.25, sz, 0.15);
        [-1, 1].forEach(i => [-1, 1].forEach(j => K.put(new THREE.CylinderGeometry(0.018, 0.013, 0.1, 10), mWal, SX + i * (sw / 2 - 0.07), 0.05, sz + j * (sd / 2 - 0.07))));
        [-1, 1].forEach(k => K.soft(0.2, 0.52, sd, mSofa, SX + k * (sw / 2 - 0.1), 0.36, sz, 0.2));
        K.soft(sw - 0.04, 0.5, 0.2, mSofa, SX, 0.62, Z0 + 0.15, 0.2);
        const n = sw >= 1.7 ? 3 : 2, inner = sw - 0.4, cw2 = inner / n;
        for (let i = 0; i < n; i++) {
          const x = SX - inner / 2 + (i + 0.5) * cw2;
          K.soft(cw2 - 0.01, 0.15, sd - 0.24, mSofa, x, 0.47, sz + 0.1, 0.3);
          K.soft(cw2 - 0.02, 0.42, 0.16, mSofa, x, 0.74, Z0 + 0.3, 0.35, [-0.2, 0, 0]);
        }
        [-1, 1].forEach((k, i) => K.soft(0.4, 0.4, 0.13, mAcc[i], SX + k * (inner / 2 - 0.22), 0.74, Z0 + 0.44, 0.4, [-0.25, 0, k * 0.12]));
        // jurnal stolchasi
        const tr = Math.min(0.42, sw * 0.24), tz = Z0 + 0.04 + sd + 0.18 + tr;
        if (arcOk(s, SX - tr, SX + tr, tz - tr)) {
          K.put(new THREE.CylinderGeometry(tr, tr, 0.035, 40), mWal, SX, 0.42, tz);
          K.put(lathe([[0, 0], [tr * 0.55, 0], [tr * 0.55, 0.015], [0.05, 0.06], [0.04, 0.4], [0, 0.4]], 28), mWal, SX, 0, tz);
          ['#e8e1d3', '#9a3b2f'].forEach((c, i) => K.blk(0.24 - i * 0.03, 0.035, 0.17, std({ color: c, roughness: 0.8 }), SX - tr * 0.3, 0.455 + i * 0.035, tz, [0, 0.3 - i * 0.25, 0]));
          K.put(lathe([[0, 0], [0.04, 0], [0.09, 0.04], [0.11, 0.075], [0.105, 0.078], [0.085, 0.045], [0, 0.012]]), std({ color: '#d9d2c4', roughness: 0.35 }), SX + tr * 0.4, 0.4375, tz + 0.05);
        }
        const rx0 = Math.max(-ROOM_W / 2 + 0.12, SX - sw / 2 - 0.15), rx1 = Math.min(SX + sw / 2 + 0.15, -doorOuter - 0.03), rz0 = Z0 + 0.55, rz1 = Math.min(Z0 + ROOM_D - 0.3, tz + tr + 0.5);
        if (rx1 - rx0 > 0.6 && arcOk(s, rx0, rx1, rz0)) rug(K, 'geo', rx0, rx1, rz0, rz1, 0.01);
        // torsher: latun ustun, mato abajur (yonib turadi)
        if (fl) {
          const FX = -(doorOuter + 0.25), FZ = Z0 + 0.24;
          K.put(new THREE.CylinderGeometry(0.14, 0.15, 0.025, 32), mBlack, FX, 0.0125, FZ);
          K.put(new THREE.CylinderGeometry(0.011, 0.011, 1.42, 10), mBrass, FX, 0.73, FZ);
          K.put(new THREE.CylinderGeometry(0.16, 0.19, 0.28, 32, 1, true), std({ color: '#efe4cf', emissive: '#ffc887', emissiveIntensity: 0.65, roughness: 0.9, side: THREE.DoubleSide }), FX, 1.5, FZ).castShadow = false;
          lamp(s, FX, 1.45, FZ, 1.1);
        }
      }
      // o'ng: kitob javoni (ochiq tokchalar, kitoblar — bitta InstancedMesh), joy bo'lsa — burchakda zaytun daraxti
      const bw2 = Math.min(0.95, free - 0.45);
      if (bw2 > 0.5) {
        const BX = doorOuter + 0.32 + bw2 / 2, bz = Z0 + 0.17, bh = 1.92, bd = 0.32, th = 0.025;
        [-1, 1].forEach(k => K.blk(th, bh, bd, mOak, BX + k * (bw2 / 2 - th / 2), bh / 2, bz));
        K.blk(bw2, bh - 0.02, 0.01, mWal, BX, bh / 2, Z0 + 0.016);
        const shelves = [0.06, 0.44, 0.82, 1.2, 1.56, bh - th / 2];
        shelves.forEach(y => K.blk(bw2 - 2 * th, th, bd, mOak, BX, y, bz));
        const M = [], cols = [], pal = ['#8b3a2e', '#2f4256', '#d8cfbd', '#5d6b4c', '#b0874f', '#3a3330', '#9c6b4e', '#e5ddcc'], m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler();
        shelves.slice(0, -1).forEach((y0, si) => {
          let x = BX - bw2 / 2 + th + 0.02; const xe = BX + bw2 / 2 - th - 0.02, stop = si % 2 ? xe - 0.28 : xe;
          while (x < stop - 0.03) {
            const bwk = 0.022 + R3() * 0.03, bhk = 0.2 + R3() * 0.1, bdk = 0.18 + R3() * 0.06;
            if (x + bwk > stop) break;
            q.setFromEuler(e3.set(0, 0, 0));
            M.push(m4.clone().compose(new THREE.Vector3(x + bwk / 2, y0 + th / 2 + bhk / 2, bz + 0.02), q, new THREE.Vector3(bwk, bhk, bdk)));
            cols.push(pal[(R3() * pal.length) | 0]); x += bwk + 0.002;
          }
          if (si % 2) K.put(lathe([[0, 0], [0.04, 0], [0.07, 0.06], [0.06, 0.15], [0.03, 0.2], [0, 0.2]], 20), std({ color: si % 4 === 1 ? '#40595a' : '#cfc7ba', roughness: 0.3 }), xe - 0.13, y0 + th / 2, bz);
        });
        const books = new THREE.InstancedMesh(UB, std({ color: '#ffffff', roughness: 0.75 }), M.length);
        const cc = new THREE.Color();
        M.forEach((m, i) => { books.setMatrixAt(i, m); books.setColorAt(i, cc.set(cols[i])); });
        books.castShadow = books.receiveShadow = true; room.add(books);
        const TX = BX + bw2 / 2 + 0.42;
        if (TX + 0.26 < ROOM_W / 2) olive(room, TX, Z0 + 0.4);
      }
      if (free > 0.5) { sconce(K, s, SCX, SCY); if (!fl) sconce(K, s, -SCX, SCY); }
    }
  }

  // ================= kamera, eshikni ochish, chizish =================
  let curSide = 1;
  // Eshik (nalichnik + karniz) to'liq va markazda ko'rinsin, atrofida biroz devor: tor (telefon) va keng ekranda ham
  const doorTop = Math.max(mm(r.nalH || r.frameH), fH) + (classic && nalSides.length ? 0.15 : 0.03);
  const doorHalfW = (nalSides.length ? outer : fW / 2) + (classic && nalSides.length ? 0.08 : 0.02);
  const view = sideZ => {
    curSide = sideZ;
    rig.rotation.y = sideZ > 0 ? 0 : Math.PI;                 // chiroqlar ko'rinayotgan tomonga
    setSconces(sideZ); setAccents(sideZ);                      // shu tomondagi bra va lampalar yonadi
    const base = sideZ > 0 ? 0 : Math.PI;
    controls.minAzimuthAngle = base - 0.75; controls.maxAzimuthAngle = base + 0.75;
    const narrow = camera.aspect < 0.9;
    camera.fov = narrow ? 54 : 42; camera.updateProjectionMatrix();
    const tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), tanH = tanV * camera.aspect;
    const a = (narrow ? 0.07 : 0.12) * sideZ;                 // deyarli to'g'ridan (fotosurat kabi)
    const ty = doorTop / 2 + 0.03;                             // kamera nishon balandligiga teng — vertikallar to'g'ri
    const halfV = doorTop / 2 + (narrow ? 0.22 : 0.34);        // pol (plintus) va eshik tepasidan biroz joy
    const halfH = doorHalfW + (narrow ? 0.38 : 0.5);
    const need = Math.max(halfV / tanV, halfH / tanH) + Math.abs(T / 2);
    const dist = Math.min(ROOM_D - 0.4, Math.max(1.6, need));
    controls.maxDistance = Math.max(3.3, Math.min(ROOM_D - 0.3, dist + 0.6));
    controls.target.set(0, ty, 0);
    camera.position.set(Math.sin(base + a) * dist, ty + 0.04, Math.cos(base + a) * dist);
    controls.update();
  };
  let lastAspect = 0;
  function resize() {
    const W = host.clientWidth || 800, H = host.clientHeight || Math.round(W * 0.62) || 500;
    renderer.setSize(W, H, false); renderer.domElement.style.width = '100%'; renderer.domElement.style.height = '100%';
    camera.aspect = W / H; camera.updateProjectionMatrix();
    // ekran nisbati sezilarli o'zgarsa (telefonni burish, to'liq ekran, panel o'lchami) — qayta ramkalash
    if (lastAspect && Math.abs(camera.aspect - lastAspect) / lastAspect > 0.12) view(curSide);
    lastAspect = camera.aspect;
  }
  resize(); view(1);
  const ro = new ResizeObserver(resize); ro.observe(host);

  let target = 0, angle = 0, raf = 0, onToggle = null;
  const OPEN = THREE.MathUtils.degToRad(85);
  const toggle = () => { target = target ? 0 : OPEN; if (onToggle) onToggle(!!target); return !!target; };

  // Eshikning o'ziga bosilsa — ochiladi/yopiladi (aylantirish uchun surishdan ajratamiz)
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  let down = null;
  const el = renderer.domElement;
  const onDown = e => { down = { x: e.clientX, y: e.clientY }; };
  const onUp = e => {
    if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) { down = null; return; }
    down = null;
    const b = el.getBoundingClientRect();
    ptr.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    if (ray.intersectObjects(doorPick, false).length) toggle();
  };
  const onMove = e => {
    if (down) return;
    const b = el.getBoundingClientRect();
    ptr.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    el.style.cursor = ray.intersectObjects(doorPick, false).length ? 'pointer' : 'grab';
  };
  el.addEventListener('pointerdown', onDown); el.addEventListener('pointerup', onUp); el.addEventListener('pointermove', onMove);

  function frame() {
    raf = requestAnimationFrame(frame);
    angle += (target - angle) * 0.07;
    leavesArr.forEach(l => { l.pivot.rotation.y = l.sign * angle; });
    controls.update();
    renderer.render(scene, camera);
  }
  frame();
  if (/[?&]debug3d/.test(location.search)) window.__d3 = { renderer, scene, camera, controls, leavesArr, view, snap() { controls.update(); renderer.render(scene, camera); return renderer.domElement.toDataURL('image/png'); } };

  return {
    toggle, front() { view(1); }, back() { view(-1); },
    set onToggle(f) { onToggle = f; },
    dispose() {
      cancelAnimationFrame(raf); ro.disconnect(); controls.dispose();
      el.removeEventListener('pointerdown', onDown); el.removeEventListener('pointerup', onUp); el.removeEventListener('pointermove', onMove);
      scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => m.dispose()); });
      textures.forEach(t => t.dispose());
      pmrem.dispose(); renderer.dispose(); host.innerHTML = '';
    }
  };
}
