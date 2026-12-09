// Katalog rasmidagi bordo naqshli fonni olib tashlab, eshikni shaffof fonli rasmga aylantiradi.
// Brauzerda ishlaydi (canvas): tools/cutout.html ochiladi va assets/doors/*.jpg → assets/doors-cut/*.webp
// Usul: chetdagi piksellardan fon ranglari olinadi, chetdan "suv quyish" (flood fill) bilan fon belgilanadi,
// so'ng eng katta bo'lak (eshik) va uning ichidagi bo'laklar qoldiriladi (pastdagi model kodi yozuvi tushib qoladi).
window.Cutout = (function () {
  function kmeans(px, k, iters) {
    let c = []; for (let i = 0; i < k; i++) c.push(px[Math.floor(i * px.length / k)].slice());
    for (let it = 0; it < iters; it++) {
      const s = c.map(() => [0, 0, 0, 0]);
      for (const p of px) { let b = 0, bd = 1e9; for (let j = 0; j < k; j++) { const d = (p[0] - c[j][0]) ** 2 + (p[1] - c[j][1]) ** 2 + (p[2] - c[j][2]) ** 2; if (d < bd) { bd = d; b = j; } } s[b][0] += p[0]; s[b][1] += p[1]; s[b][2] += p[2]; s[b][3]++; }
      c = s.map((v, j) => v[3] ? [v[0] / v[3], v[1] / v[3], v[2] / v[3]] : c[j]);
    }
    return c;
  }

  function cut(img, opt = {}) {
    const W = img.naturalWidth, H = img.naturalHeight, T = opt.tol || 31;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0);
    const im = x.getImageData(0, 0, W, H), d = im.data;
    // fon: bordo (qizil-binafsha) — qizil ustun, ko'k yashildan kam emas. Yog'och (jigarrang) da yashil > ko'k bo'ladi.
    const dist = new Float32Array(W * H);
    for (let p = 0, i = 0; p < W * H; p++, i += 4) {
      const r = d[i], g = d[i + 1], b = d[i + 2];
      // 0 = aniq fon, katta = aniq eshik
      const redness = r - 1.55 * g - 8, purple = b - 0.8 * g;
      dist[p] = (redness > 0 && purple > 0 && r < 215) ? Math.max(0, 30 - Math.min(redness, purple * 1.5)) : 60 + Math.max(-redness, -purple);
    }
    // chetdan flood fill
    const bg = new Uint8Array(W * H), st = [];
    const push = p => { if (!bg[p] && dist[p] < T) { bg[p] = 1; st.push(p); } };
    for (let xx = 0; xx < W; xx++) { push(xx); push((H - 1) * W + xx); }
    for (let y = 0; y < H; y++) { push(y * W); push(y * W + W - 1); }
    while (st.length) { const p = st.pop(), xx = p % W, y = (p / W) | 0; if (xx > 0) push(p - 1); if (xx < W - 1) push(p + 1); if (y > 0) push(p - W); if (y < H - 1) push(p + W); }
    // oldingi plan bo'laklari
    const lab = new Int32Array(W * H), comps = []; let n = 0;
    for (let p0 = 0; p0 < W * H; p0++) {
      if (bg[p0] || lab[p0]) continue;
      n++; let cnt = 0, x0 = W, y0 = H, x1 = 0, y1 = 0; const s = [p0]; lab[p0] = n;
      while (s.length) {
        const p = s.pop(), xx = p % W, y = (p / W) | 0; cnt++;
        if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (y < y0) y0 = y; if (y > y1) y1 = y;
        const nb = [xx > 0 ? p - 1 : -1, xx < W - 1 ? p + 1 : -1, y > 0 ? p - W : -1, y < H - 1 ? p + W : -1];
        for (const q of nb) if (q >= 0 && !bg[q] && !lab[q]) { lab[q] = n; s.push(q); }
      }
      comps.push({ id: n, cnt, x0, y0, x1, y1 });
    }
    comps.sort((a, b) => b.cnt - a.cnt);
    const main = comps[0]; if (!main) return null;
    // asosiy bo'lak va uning chegarasi ichidagi (yoki unga yopishgan) bo'laklar
    const keep = new Set([main.id]);
    for (const c of comps.slice(1)) {
      const inside = c.x0 >= main.x0 - 2 && c.x1 <= main.x1 + 2 && c.y0 >= main.y0 - 2 && c.y1 <= main.y1 + 2;
      if (inside && c.cnt > 6) keep.add(c.id);
    }
    // Eshik chetlari to'g'ri chiziqli: har qatordagi chap/o'ng chegara va har ustundagi tepa/past chegara
    // median (oyna 41) bilan tekislanadi — "tishlangan" (yeyilgan) chetlar yo'qoladi, zinapoya/egri tepa saqlanadi.
    const m = new Uint8Array(W * H);
    for (let p = 0; p < W * H; p++) if (keep.has(lab[p])) m[p] = 1;
    const med = (arr, r) => { const out = arr.slice(); for (let k = 0; k < arr.length; k++) { if (arr[k] < 0) continue; const w = []; for (let j = Math.max(0, k - r); j <= Math.min(arr.length - 1, k + r); j++) if (arr[j] >= 0) w.push(arr[j]); w.sort((u, v) => u - v); out[k] = w[w.length >> 1]; } return out; };
    let L = new Array(H).fill(-1), R = new Array(H).fill(-1), Tp = new Array(W).fill(-1), Bt = new Array(W).fill(-1);
    for (let y = 0; y < H; y++) for (let xx = 0; xx < W; xx++) if (m[y * W + xx]) { if (L[y] < 0) L[y] = xx; R[y] = xx; }
    for (let xx = 0; xx < W; xx++) for (let y = 0; y < H; y++) if (m[y * W + xx]) { if (Tp[xx] < 0) Tp[xx] = y; Bt[xx] = y; }
    // juda qisqa qatorlar/ustunlar (qoldiq) hisobga olinmaydi
    const rw = L.map((l, y) => l < 0 ? 0 : R[y] - l), ch0 = Tp.map((t, xx) => t < 0 ? 0 : Bt[xx] - t);
    const maxW = Math.max(...rw), maxH = Math.max(...ch0);
    for (let y = 0; y < H; y++) if (rw[y] < maxW * 0.15) L[y] = R[y] = -1;
    for (let xx = 0; xx < W; xx++) if (ch0[xx] < maxH * 0.15) Tp[xx] = Bt[xx] = -1;
    L = med(L, 20); R = med(R, 20); Tp = med(Tp, 20); Bt = med(Bt, 20);
    let bx0 = W, by0 = H, bx1 = 0, by1 = 0;
    for (let y = 0; y < H; y++) for (let xx = 0; xx < W; xx++) {
      const i = (y * W + xx) * 4;
      const inR = L[y] >= 0 && xx >= L[y] && xx <= R[y], inC = Tp[xx] >= 0 && y >= Tp[xx] && y <= Bt[xx];
      if (!(inR && inC)) { d[i + 3] = 0; continue; }
      if (xx < bx0) bx0 = xx; if (xx > bx1) bx1 = xx; if (y < by0) by0 = y; if (y > by1) by1 = y;
      // 1 px yumshoq chet
      d[i + 3] = (xx === L[y] || xx === R[y] || y === Tp[xx] || y === Bt[xx]) ? 150 : 255;
    }
    x.putImageData(im, 0, 0);
    const pad = 1, cw = bx1 - bx0 + 1 + 2 * pad, ch = by1 - by0 + 1 + 2 * pad;
    const out = document.createElement('canvas'); out.width = cw; out.height = ch;
    out.getContext('2d').drawImage(cv, bx0 - pad, by0 - pad, cw, ch, 0, 0, cw, ch);
    return { canvas: out, box: [bx0, by0, bx1, by1], W, H, parts: keep.size, coverage: main.cnt / (W * H) };
  }
  return { cut };
})();
