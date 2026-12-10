// "Kodlangan eshiklar": polotno ko'rinishining deklarativ tavsifi (DOOR SPEC) uchun umumiy geometriya va 2D (SVG) chizgich.
// Ma'lumotlar: js/specs/{E,P1,P2,S,H}.js → window.DOOR_SPECS. Sxema va qoidalar: tools/SPEC-GUIDE.md.
// 3D quruvchi (js/door3d-models.js → buildSpec) shu fayldagi outline()/ornPrims() dan foydalanadi — 2D va 3D bitta manbadan.
//
// Koordinatalar (spec ichida): x — polotno eni ulushi (0 — chap chet, 1 — o'ng), y — bo'yi ulushi (0 — tepa, 1 — pol).
// Katalog fotosidagi kabi RUCHKA CHAP chetda (x=0 tomonda) deb chiziladi; o'ng qo'l eshik uchun chizgich o'zi ko'zgu qiladi.
// Ichki "L-fazo": metrda, markaz (0,0), y tepaga (three.js bilan bir xil).
(function () {
  'use strict';
  const TAU = Math.PI * 2;

  // ---------- spec olish: like/add, mx/rep yoyish ----------
  function raw(code) { return (window.DOOR_SPECS || {})[code] || null; }
  function resolve(code, depth = 0) {
    const s = raw(code); if (!s || depth > 5) return s;
    if (!s.like) return s;
    const b = resolve(s.like, depth + 1) || {};
    const o = Object.assign({}, b, s);
    o.items = s.items ? s.items.slice() : (b.items || []).slice();
    if (s.add) o.items = o.items.concat(s.add);
    delete o.like; delete o.add;
    return o;
  }
  function expand(items) {
    const out = [];
    (items || []).forEach(it => {
      if (!it || typeof it !== 'object') return;
      const R = it.rep || [1, 0, 0];
      for (let i = 0; i < Math.max(1, R[0] | 0); i++) {
        const b = Object.assign({}, it, { _dx: i * (R[1] || 0), _dy: i * (R[2] || 0), _m: false });
        out.push(b);
        if (it.mx) out.push(Object.assign({}, b, { _m: true }));
      }
    });
    return out;
  }
  // Normallashtirilgan spec: { c, a, ma, grain, edge, kz, items[] }. Yo'q bo'lsa — null.
  function get(code) {
    const s = resolve(code); if (!s) return null;
    return { c: s.c || null, a: s.a === undefined ? null : s.a, ma: !!s.ma, grain: s.grain || 'plain', edge: s.edge || null, kz: s.kz || null, pair: s.pair || 'mirror', items: expand(s.items) };
  }
  // Ko'rinishdagi tartib: oldin oyna/panellar, keyin chiziqlar, oxirida bezaklar
  const ORDER = { panel: 0, glass: 0, mould: 1, groove: 2, strip: 3, orn: 4 };

  // Oyna rejimi: model oynalimi (glass elementi bor) va foydalanuvchi ДО/ДГ tanlovi
  // glass=false → oynalar yog'och panelga; glass=true va oyna yo'q → gx:1 belgilangan (yoki eng yuqoridagi) panel oynaga
  function applyGlass(spec, glass) {
    const its = spec.items.map(it => Object.assign({}, it));
    const hasG = its.some(it => it.t === 'glass');
    if (!glass) its.forEach(it => { if (it.t === 'glass') { it._wood = true; } });
    else if (!hasG) {
      let pick = its.filter(it => it.t === 'panel' && it.gx);
      if (!pick.length) { const ps = its.filter(it => it.t === 'panel' && it.box); if (ps.length) { const top = Math.min(...ps.map(p => p.box[1])); pick = ps.filter(p => p.box[1] === top); } }
      pick.forEach(it => { it.t = 'glass'; it.g = it.g || 'frost'; it._conv = true; });
    }
    return its.sort((a, b) => (ORDER[a.t] || 0) - (ORDER[b.t] || 0));
  }

  // ---------- yo'l (SVG path) tahlili: M L H V C S Q T A Z, katta/kichik harf ----------
  function parsePath(d) {
    const toks = String(d).match(/[a-zA-Z]|-?(?:\d*\.\d+|\d+\.?)(?:e[-+]?\d+)?/g) || [];
    const subs = []; let cur = null, i = 0, cmd = 'M', x = 0, y = 0, sx = 0, sy = 0, lc = null, lq = null;
    const num = () => +toks[i++];
    const push = p => { cur.pts.push(p); x = p[0]; y = p[1]; };
    while (i < toks.length) {
      if (/[a-zA-Z]/.test(toks[i])) cmd = toks[i++];
      const rel = cmd === cmd.toLowerCase() && cmd !== 'z', C = cmd.toUpperCase(), ox = rel ? x : 0, oy = rel ? y : 0;
      if (C === 'Z') { if (cur) { cur.closed = true; x = sx; y = sy; } lc = lq = null; continue; }
      if (C === 'M') { cur = { pts: [], closed: false }; subs.push(cur); const p = [ox + num(), oy + num()]; push(p); sx = p[0]; sy = p[1]; cmd = rel ? 'l' : 'L'; lc = lq = null; continue; }
      if (!cur) { cur = { pts: [[0, 0]], closed: false }; subs.push(cur); }
      if (C === 'L') { push([ox + num(), oy + num()]); lc = lq = null; }
      else if (C === 'H') { push([ox + num(), y]); lc = lq = null; }
      else if (C === 'V') { push([x, (rel ? y : 0) + num()]); lc = lq = null; }
      else if (C === 'C' || C === 'S') {
        const p0 = [x, y]; let c1;
        if (C === 'C') c1 = [ox + num(), oy + num()]; else c1 = lc ? [2 * x - lc[0], 2 * y - lc[1]] : [x, y];
        const c2 = [ox + num(), oy + num()], p3 = [ox + num(), oy + num()];
        for (let k = 1; k <= 12; k++) { const t = k / 12, u = 1 - t; push([u * u * u * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p3[1]]); }
        lc = c2; lq = null;
      } else if (C === 'Q' || C === 'T') {
        const p0 = [x, y]; let c;
        if (C === 'Q') c = [ox + num(), oy + num()]; else c = lq ? [2 * x - lq[0], 2 * y - lq[1]] : [x, y];
        const p2 = [ox + num(), oy + num()];
        for (let k = 1; k <= 10; k++) { const t = k / 10, u = 1 - t; push([u * u * p0[0] + 2 * u * t * c[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p2[1]]); }
        lq = c; lc = null;
      } else if (C === 'A') {
        const rx0 = Math.abs(num()), ry0 = Math.abs(num()), rot = num() * Math.PI / 180, fa = num(), fs = num(), p2 = [ox + num(), oy + num()];
        arcTo(cur.pts, [x, y], p2, rx0, ry0, rot, fa, fs); x = p2[0]; y = p2[1]; lc = lq = null;
      } else { i++; }
    }
    return subs;
  }
  // SVG elliptik yoy (endpoint → markaz parametrlari)
  function arcTo(out, p1, p2, rx, ry, phi, fa, fs) {
    if (!rx || !ry) { out.push(p2); return; }
    const c = Math.cos(phi), s = Math.sin(phi), dx = (p1[0] - p2[0]) / 2, dy = (p1[1] - p2[1]) / 2;
    const x1 = c * dx + s * dy, y1 = -s * dx + c * dy;
    let L = x1 * x1 / (rx * rx) + y1 * y1 / (ry * ry); if (L > 1) { rx *= Math.sqrt(L); ry *= Math.sqrt(L); }
    const sg = fa === fs ? -1 : 1, nu = rx * rx * ry * ry - rx * rx * y1 * y1 - ry * ry * x1 * x1;
    const k = sg * Math.sqrt(Math.max(0, nu / (rx * rx * y1 * y1 + ry * ry * x1 * x1)));
    const cx1 = k * rx * y1 / ry, cy1 = -k * ry * x1 / rx;
    const cx = c * cx1 - s * cy1 + (p1[0] + p2[0]) / 2, cy = s * cx1 + c * cy1 + (p1[1] + p2[1]) / 2;
    const ang = (ux, uy, vx, vy) => { const a = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy); return a; };
    const t1 = ang(1, 0, (x1 - cx1) / rx, (y1 - cy1) / ry);
    let dt = ang((x1 - cx1) / rx, (y1 - cy1) / ry, (-x1 - cx1) / rx, (-y1 - cy1) / ry);
    if (!fs && dt > 0) dt -= TAU; else if (fs && dt < 0) dt += TAU;
    const n = Math.max(2, Math.ceil(Math.abs(dt) / (Math.PI / 16)));
    for (let k2 = 1; k2 <= n; k2++) { const t = t1 + dt * k2 / n, ex = rx * Math.cos(t), ey = ry * Math.sin(t); out.push([c * ex - s * ey + cx, s * ex + c * ey + cy]); }
  }

  // ---------- shakllar (M-fazo: metr, y pastga, chap-yuqori burchakdan) ----------
  const ell = (cx, cy, rx, ry, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
  const qd = (a, c, b, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]; });
  const cb = (a, c1, c2, b, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * u * a[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * b[0], u * u * u * a[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * b[1]]; });
  // Yuqori chet (chapdan o'ngga), Y0 — cho'qqi, r — ko'tarilish. Birinchi nuqta — chap yon tepasi.
  function archTop(kind, X0, X1, Y0, r) {
    const Xc = (X0 + X1) / 2, hw = (X1 - X0) / 2;
    switch (kind) {
      case 'round': return ell(Xc, Y0 + r, hw, r, Math.PI, TAU, 24);
      case 'seg': {   // aylana segmenti
        const R = (hw * hw + r * r) / (2 * r), a = Math.asin(Math.min(1, hw / R));
        return ell(Xc, Y0 + R, R, R, 1.5 * Math.PI - a, 1.5 * Math.PI + a, 20);
      }
      case 'gothic': {   // uchli (lansetsimon) ark
        const L = qd([X0, Y0 + r], [X0 + hw * 0.08, Y0 + r * 0.28], [Xc, Y0], 10);
        return L.concat(L.slice(0, -1).reverse().map(([x, y]) => [2 * Xc - x, y]));
      }
      case 'bell': {   // yelkali ark (P007): yon tepada yelka, o'rtada segment ark
        const ys = Y0 + r * 0.55, xs = X0 + hw * 0.32;
        const L = qd([X0, Y0 + r], [X0 + hw * 0.02, ys], [X0 + hw * 0.12, ys], 5).concat([[xs, ys]]);
        const R = ((Xc - xs) ** 2 + (ys - Y0) ** 2) / (2 * (ys - Y0)), a = Math.asin(Math.min(1, (Xc - xs) / R));
        const A = ell(Xc, Y0 + R, R, R, 1.5 * Math.PI - a, 1.5 * Math.PI + a, 16);
        return L.concat(A.slice(1, -1), L.slice().reverse().map(([x, y]) => [2 * Xc - x, y]));
      }
      case 'ogee': {   // S-simon ("piyoz"/qalpoq): yonda botiq, o'rtada qavariq
        const L = cb([X0, Y0 + r], [X0 + hw * 0.5, Y0 + r], [Xc - hw * 0.5, Y0], [Xc, Y0], 14);
        return L.concat(L.slice(0, -1).reverse().map(([x, y]) => [2 * Xc - x, y]));
      }
      case 'dip': return qd([X0, Y0], [Xc, Y0 + 2 * r], [X1, Y0], 16);   // botiq: o'rtasi pastda
      case 'wave': {   // to'lqin: yonlari yuqorida, o'rtada kichik ko'tarilish
        const L = cb([X0, Y0], [X0 + hw * 0.4, Y0], [X0 + hw * 0.5, Y0 + r], [X0 + hw * 0.75, Y0 + r], 10)
          .concat(qd([X0 + hw * 0.75, Y0 + r], [Xc, Y0 + r], [Xc, Y0 + r * 0.45], 5).slice(1));
        return L.concat(L.slice(0, -1).reverse().map(([x, y]) => [2 * Xc - x, y]));
      }
      default: return [[X0, Y0], [X1, Y0]];
    }
  }
  const DEF_RISE = { seg: 0.035, gothic: 0.07, bell: 0.06, ogee: 0.05, dip: 0.025, wave: 0.03 };
  // Burchak (TL shabloni (0,c)→(c,0), sx/sy bilan aylantiriladi)
  function corner(style, Xc, Yc, sx, sy, c) {
    let T;
    if (!style || style === 'none' || c <= 0) T = [[0, 0]];
    else if (style === 'cut') T = [[0, c], [c, 0]];
    else if (style === 'round') T = ell(c, c, c, c, Math.PI, 1.5 * Math.PI, 8);
    else if (style === 'scoop') T = ell(0, 0, c, c, Math.PI / 2, 0, 8);
    else if (style === 'notch') T = [[0, c], [c, c], [c, 0]];
    else if (style === 'step') T = [[0, c], [c * 0.5, c], [c * 0.5, c * 0.5], [c, c * 0.5], [c, 0]];
    else T = [[0, 0]];
    const P = T.map(([u, v]) => [Xc + sx * u, Yc + sy * v]);
    return sx * sy < 0 ? P.reverse() : P;
  }
  // Element konturi(lari): [{ pts:[[x,y]..] (L-fazo), closed }]
  function outline(it, W, H) {
    const dx = (it._dx || 0) * W, dy = (it._dy || 0) * H, m = !!it._m;
    const toL = ([X, Y]) => { X += dx; Y += dy; if (m) X = W - X; return [X - W / 2, H / 2 - Y]; };
    let subs;
    if (it.p) subs = parsePath(it.p).map(s => ({ pts: s.pts.map(([x, y]) => [x * W, y * H]), closed: s.closed }));
    else if (it.l) { const l = it.l; subs = []; for (let i = 0; i + 3 < l.length; i += 4) subs.push({ pts: [[l[i] * W, l[i + 1] * H], [l[i + 2] * W, l[i + 3] * H]], closed: false }); }
    else if (it.box) subs = [{ pts: boxShape(it, W, H), closed: true }];
    else return [];
    return subs.map(s => {
      let pts = dedupe(s.pts.map(toL));
      if (s.closed) { if (pts.length > 2 && near(pts[0], pts[pts.length - 1])) pts.pop(); if (area(pts) < 0) pts.reverse(); }
      return { pts, closed: s.closed };
    }).filter(s => s.pts.length > 1);
  }
  function boxShape(it, W, H) {
    const [a0, b0, c0, d0] = it.box, X0 = a0 * W, Y0 = b0 * H, X1 = c0 * W, Y1 = d0 * H, bw = X1 - X0, bh = Y1 - Y0;
    const sh = it.sh || 'rect', Xc = (X0 + X1) / 2, Yc = (Y0 + Y1) / 2;
    if (sh === 'circle') { const r = Math.min(bw, bh) / 2; return ell(Xc, Yc, r, r, 0, TAU, 48).slice(0, -1); }
    if (sh === 'oval') return ell(Xc, Yc, bw / 2, bh / 2, 0, TAU, 48).slice(0, -1);
    if (sh === 'diamond') return [[Xc, Y0], [X1, Yc], [Xc, Y1], [X0, Yc]];
    if (sh === 'arch2' || sh === 'arch3') {   // ko'p arkli tepa: n ta yarim aylana yonma-yon
      const n = sh === 'arch2' ? 2 : 3, w = bw / n, r = it.th != null ? it.th * H : w / 2, P = [];
      for (let i = 0; i < n; i++) P.push(...ell(X0 + w * (i + 0.5), Y0 + r, w / 2, r, Math.PI, TAU, 14).slice(i ? 1 : 0));
      return P.concat(bottom(it, X0, X1, Y1, W, H));
    }
    const c = (it.cr != null ? it.cr : 0.05) * W, cn = it.cn || null;
    let P = [];
    if (it.top && it.top !== 'rect') {
      const r = it.th != null ? it.th * H : it.top === 'round' ? bw / 2 : DEF_RISE[it.top] * H;
      P = archTop(it.top, X0, X1, Y0, Math.min(r, bh * 0.95));
    } else P = corner(cn, X0, Y0, 1, 1, c).concat(corner(cn, X1, Y0, -1, 1, c));
    return P.concat(bottom(it, X0, X1, Y1, W, H, c, cn));
  }
  function bottom(it, X0, X1, Y1, W, H, c = 0, cn = null) {
    if (it.bot && it.bot !== 'rect') {
      const bw = X1 - X0, r = it.bh != null ? it.bh * H : it.bot === 'round' ? bw / 2 : DEF_RISE[it.bot] * H;
      return archTop(it.bot, X0, X1, 0, r).map(([x, y]) => [x, Y1 - y]).reverse();
    }
    return corner(cn, X1, Y1, -1, -1, c).concat(corner(cn, X0, Y1, 1, -1, c));
  }
  const near = (a, b) => Math.abs(a[0] - b[0]) < 1e-5 && Math.abs(a[1] - b[1]) < 1e-5;
  function dedupe(P) { const o = []; P.forEach(p => { if (!o.length || !near(o[o.length - 1], p)) o.push(p); }); return o; }
  function area(P) { let s = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; }
  // Ko'pburchakni d ga siljitish (d>0 — tashqariga; CCW, L-fazo). Burchaklarda mitr (cheklangan).
  function offset(P, d, closed = true) {
    const n = P.length;
    return P.map((p, i) => {
      const a = closed ? P[(i - 1 + n) % n] : P[Math.max(0, i - 1)], b = closed ? P[(i + 1) % n] : P[Math.min(n - 1, i + 1)];
      let d1 = [p[0] - a[0], p[1] - a[1]], d2 = [b[0] - p[0], b[1] - p[1]];
      if (!closed && i === 0) d1 = d2; if (!closed && i === n - 1) d2 = d1;
      const l1 = Math.hypot(...d1) || 1, l2 = Math.hypot(...d2) || 1;
      const n1 = [d1[1] / l1, -d1[0] / l1], n2 = [d2[1] / l2, -d2[0] / l2];
      let mx = n1[0] + n2[0], my = n1[1] + n2[1]; const ml = Math.hypot(mx, my) || 1; mx /= ml; my /= ml;
      const k = Math.min(2.5, 1 / Math.max(0.3, mx * n1[0] + my * n1[1]));
      return [p[0] + mx * k * d, p[1] + my * k * d];
    });
  }
  function inside(P, x, y) {
    let c = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; }
    return c;
  }
  // Kesmani ko'pburchak ichidagi bo'laklarga kesish
  function clipSeg(P, a, b) {
    const ts = [0, 1], dx = b[0] - a[0], dy = b[1] - a[1];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length], ex = q[0] - p[0], ey = q[1] - p[1], den = dx * ey - dy * ex;
      if (Math.abs(den) < 1e-12) continue;
      const t = ((p[0] - a[0]) * ey - (p[1] - a[1]) * ex) / den, u = ((p[0] - a[0]) * dy - (p[1] - a[1]) * dx) / den;
      if (t > 0 && t < 1 && u >= 0 && u <= 1) ts.push(t);
    }
    ts.sort((x, y) => x - y);
    const out = [];
    for (let i = 0; i < ts.length - 1; i++) {
      const t0 = ts[i], t1 = ts[i + 1]; if (t1 - t0 < 1e-6) continue;
      const tm = (t0 + t1) / 2;
      if (inside(P, a[0] + dx * tm, a[1] + dy * tm)) out.push([[a[0] + dx * t0, a[1] + dy * t0], [a[0] + dx * t1, a[1] + dy * t1]]);
    }
    return out;
  }
  // Oyna raskladkasi (L-fazo polilinlar, kontur ichiga kesilgan)
  function barLines(it, poly, W, H) {
    const res = [], xs = poly.map(p => p[0]), ys = poly.map(p => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), e = 0.01;
    if (it.grid) {
      const [nc, nr] = it.grid;
      for (let i = 1; i < nc; i++) { const x = x0 + (x1 - x0) * i / nc; res.push(...clipSeg(poly, [x, y0 - e], [x, y1 + e])); }
      for (let j = 1; j < nr; j++) { const y = y1 - (y1 - y0) * j / nr; res.push(...clipSeg(poly, [x0 - e, y], [x1 + e, y])); }
    }
    (it.bars || []).forEach(b => {
      const sub = typeof b === 'string' ? outline({ p: b, _dx: it._dx, _dy: it._dy, _m: it._m }, W, H) : outline({ l: b, _dx: it._dx, _dy: it._dy, _m: it._m }, W, H);
      sub.forEach(s => {
        const pts = s.closed ? s.pts.concat([s.pts[0]]) : s.pts; let run = null;
        for (let i = 0; i < pts.length - 1; i++) {
          clipSeg(poly, pts[i], pts[i + 1]).forEach(([a, b2]) => {
            if (run && near(run[run.length - 1], a)) run.push(b2); else { run = [a, b2]; res.push(run); }
          });
        }
      });
    });
    return res;
  }

  // ---------- bezaklar: primitivlar (L-fazo) ----------
  // tubes: [{pts, r}] (novda), leaves: [[x,y,ang,len,wid]] (barg — ellipsoid), buds: [[x,y,r,h]] (gumbazcha)
  function ornPrims(it, W, H) {
    const pr = { tubes: [], leaves: [], buds: [] };
    const s = (it.s || 0.12) * W, m = !!it._m, fl = !!it.fl, rot = (it.rot || 0) * Math.PI / 180;
    const cxM = ((it.x != null ? it.x : 0.5) + (it._dx || 0)) * W, cyM = ((it.y != null ? it.y : 0.5) + (it._dy || 0)) * H;
    const cx = (m ? W - cxM : cxM) - W / 2, cy = H / 2 - cyM;
    const cr = Math.cos(rot), sr = Math.sin(rot);
    const P = (x, y) => { if (fl) y = -y; let X = x * cr - y * sr, Y = x * sr + y * cr; if (m) X = -X; return [cx + X, cy + Y]; };
    const A = a => { if (fl) a = -a; a += rot; return m ? Math.PI - a : a; };
    const tube = (pts, r) => pr.tubes.push({ pts: pts.map(([x, y]) => P(x, y)), r });
    const leaf = (x, y, ang, len, wid) => { const [X, Y] = P(x, y); pr.leaves.push([X, Y, A(ang), len, wid]); };
    const bud = (x, y, r, h = 0.5) => { const [X, Y] = P(x, y); pr.buds.push([X, Y, r, h]); };
    const scroll = (x, y, dir, L, r, up = 1) => {
      const S = [[0, 0], [0.22, 0.13], [0.5, 0.1], [0.75, -0.04], [0.95, 0.02], [0.98, 0.16], [0.86, 0.2], [0.8, 0.12], [0.86, 0.08]];
      tube(S.map(([a, b]) => [x + dir * a * L, y + up * b * L]), r);
      [[0.18, 0.2, 0.9], [0.42, 0.18, 0.5], [0.64, 0.05, 0.2]].forEach(([t, b, a]) => leaf(x + dir * t * L, y + up * b * L, dir > 0 ? a * up : Math.PI - a * up, L * 0.26, L * 0.09));
      bud(x + dir * 0.88 * L, y + up * 0.13 * L, r * 1.6, 0.4);
    };
    const rosette = (x, y, D) => { const q = D / 1.3; bud(x, y, q * 0.3, 0.55); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; leaf(x + Math.cos(a) * q * 0.45, y + Math.sin(a) * q * 0.45, a, q * 0.42, q * 0.22); } };
    const crest = (x, y, Wd, up = 1) => {
      const q = Wd / 2.4;
      for (let i = -2; i <= 2; i++) { const a = Math.PI / 2 + i * 0.38; leaf(x + Math.cos(a) * q * 0.28, y + up * Math.sin(a) * q * 0.28, up > 0 ? a : -a, q * 0.4, q * 0.12); }
      bud(x, y, q * 0.13, 0.6);
      [-1, 1].forEach(d => scroll(x + d * q * 0.1, y - up * q * 0.04, d, q * 1.1, q * 0.03, -up));
    };
    const cornerO = (x, y, qx, qy, L) => {
      const r = L * 0.042, S = [[0.95, 0.12], [0.9, 0.02], [0.6, 0.04], [0.3, 0.1], [0.1, 0.1], [0.1, 0.3], [0.04, 0.6], [0.02, 0.9], [0.12, 0.95]];
      tube(S.map(([a, b]) => [x + qx * a * L, y + qy * b * L]), r);
      leaf(x + qx * L * 0.3, y + qy * L * 0.3, Math.atan2(qy, qx), L * 0.42, L * 0.14);
      bud(x + qx * L * 0.12, y + qy * L * 0.12, L * 0.09, 0.6);
      bud(x + qx * L * 0.95, y + qy * L * 0.12, r * 1.5, 0.5); bud(x + qx * L * 0.12, y + qy * L * 0.95, r * 1.5, 0.5);
    };
    const ring = (x, y, R, r) => tube(Array.from({ length: 41 }, (_, i) => [x + Math.cos(i / 40 * TAU) * R, y + Math.sin(i / 40 * TAU) * R]), r);
    switch (it.k) {
      case 'rosette': rosette(0, 0, s); break;
      case 'stud': bud(0, 0, s / 2, 0.5); break;
      case 'ring': ring(0, 0, s / 2, s * 0.04); break;
      case 'scroll': scroll(0, 0, it.d || 1, s, s * 0.035, 1); break;
      case 'scrolls': rosette(0, 0, s * 0.24); [-1, 1].forEach(d => { scroll(d * s * 0.08, -s * 0.01, d, s * 0.42, s * 0.017, 1); scroll(d * s * 0.1, -s * 0.02, d, s * 0.3, s * 0.014, -1); }); break;
      case 'crest': crest(0, 0, s, 1); break;
      case 'corner': { const q = it.q || 'tl'; cornerO(0, 0, q[1] === 'l' ? 1 : -1, q[0] === 't' ? -1 : 1, s); break; }
      case 'garland': {
        const n = 24, amp = s * 0.05, pts = Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [(t - 0.5) * s, Math.sin(t * TAU * 2) * amp]; });
        tube(pts, s * 0.012);
        for (let i = 1; i < 12; i++) { const t = i / 12, x = (t - 0.5) * s, y = Math.sin(t * TAU * 2) * amp, sg = i % 2 ? 1 : -1; leaf(x, y + sg * s * 0.03, sg * 0.6 + (x > 0 ? 0 : Math.PI), s * 0.1, s * 0.035); }
        rosette(0, 0, s * 0.14); bud(-s * 0.5, 0, s * 0.02); bud(s * 0.5, 0, s * 0.02); break;
      }
      case 'medallion': ring(0, 0, s * 0.46, s * 0.03); ring(0, 0, s * 0.33, s * 0.015); rosette(0, 0, s * 0.42); break;
      case 'fleur': {
        leaf(0, s * 0.18, Math.PI / 2, s * 0.55, s * 0.16); bud(0, -s * 0.12, s * 0.06, 0.5);
        [-1, 1].forEach(d => { tube([[0, -s * 0.08], [d * s * 0.12, -s * 0.02], [d * s * 0.24, s * 0.12], [d * s * 0.2, s * 0.24], [d * s * 0.1, s * 0.2], [d * s * 0.12, s * 0.12]], s * 0.025); leaf(d * s * 0.14, -s * 0.3, d > 0 ? -1.2 : Math.PI + 1.2, s * 0.22, s * 0.07); });
        tube([[-s * 0.16, -s * 0.15], [s * 0.16, -s * 0.15]], s * 0.03); break;
      }
      case 'carve': {   // to'rtburchak maydonni to'ldiruvchi o'yma naqsh (box bo'yicha)
        const b = it.box || [0.3, 0.3, 0.7, 0.5];
        const bw = (b[2] - b[0]) * W, bh = (b[3] - b[1]) * H;
        // markaz box o'rtasi bo'lsin
        const ox = ((b[0] + b[2]) / 2 - (it.x != null ? it.x : 0.5)) * W, oy = -((b[1] + b[3]) / 2 - (it.y != null ? it.y : 0.5)) * H;
        const n = Math.max(1, Math.round(bh / (bw * 0.55)));
        tube([[ox, oy - bh * 0.46], [ox, oy + bh * 0.46]], bw * 0.018);
        for (let i = 0; i < n; i++) {
          const y = oy - bh / 2 + bh * (i + 0.5) / n, L = bw * 0.46, up = i % 2 ? -1 : 1;
          [-1, 1].forEach(d => { scroll(ox + d * bw * 0.02, y - up * L * 0.08, d, L, bw * 0.016, up); scroll(ox + d * bw * 0.04, y + up * L * 0.1, d, L * 0.7, bw * 0.013, -up); });
          rosette(ox, y, Math.min(bw * 0.2, bh / n * 0.35));
        }
        crest(ox, oy + bh * 0.46, bw * 0.55, 1);
        break;
      }
      default: rosette(0, 0, s);
    }
    return pr;
  }

  // ---------- ranglar ----------
  const COLORS = () => ((window.MADEIRA_CONFIG || {}).colors || []);
  function hexOf(id) { if (/^#[0-9a-f]{6}$/i.test(id || '')) return id; const c = COLORS().find(c => c.id === id); return c ? c.hex : '#6b3f22'; }
  function shade(hex, k) {
    const n = parseInt(hex.slice(1), 16); const r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const f = v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)));
    return '#' + [f(r), f(g), f(b)].map(v => v.toString(16).padStart(2, '0')).join('');
  }
  function rgb(hex) { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function lum(hex) { const [r, g, b] = rgb(hex); return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; }
  // Yog'och tusimi (jigarrang) — aks holda bo'yalgan sirt (tolasiz)
  function isWood(hex) { const [r, g, b] = rgb(hex), mx = Math.max(r, g, b), mn = Math.min(r, g, b); return r >= g && g >= b && mx > 0 && (mx - mn) / mx > 0.2 && mx < 235; }
  const ACCENT = { gold: ['#f6dc95', '#c9a24a', '#7c5a1c'], silver: ['#fbfbfb', '#c3c6ca', '#7b7f85'], bronze: ['#d9b07a', '#9a6b37', '#4f3314'], black: ['#5a5a5a', '#1d1d1d', '#000000'], chrome: ['#ffffff', '#cfd3d6', '#8b9095'] };

  // ---------- 2D: SVG ----------
  let uid = 0;
  const f2 = v => Math.round(v * 100) / 100;
  // opts: { w, h (px), color (id|hex), glass (bool), mirror (bool), id, grain (bool) } → '<g>…</g>' (0..w × 0..h)
  function svg(spec, o) {
    if (typeof spec === 'string') spec = get(spec);
    if (!spec) return '';
    const w = o.w, h = o.h, W = 0.8, H = W * h / w, k = w / W;   // L-fazo → px
    const id = o.id || 'ds' + (++uid);
    const hex = hexOf(o.color || spec.c), wood = isWood(hex), L = lum(hex), lightC = L > 0.6;
    const acc = ACCENT[spec.a || 'gold'] || ACCENT.gold;
    const glass = o.glass == null ? spec.items.some(i => i.t === 'glass') : !!o.glass;
    const items = applyGlass(spec, glass);
    const X = x => f2(x * k + w / 2), Y = y => f2(h / 2 - y * k);
    const pd = (P, closed = true) => P.map((p, i) => (i ? 'L' : 'M') + X(p[0]) + ' ' + Y(p[1])).join('') + (closed ? 'Z' : '');
    const dk = (v) => shade(hex, v);
    const C = { face: hex, dark: dk(lightC ? -0.22 : -0.42), mid: dk(lightC ? -0.1 : -0.2), hi: dk(lightC ? 0.6 : 0.28), deep: dk(lightC ? -0.45 : -0.65) };
    let defs = '', body = '';
    // gradientlar
    defs += `<linearGradient id="${id}bv" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.hi}"/><stop offset=".48" stop-color="${hex}"/><stop offset="1" stop-color="${C.deep}"/></linearGradient>`;
    defs += `<linearGradient id="${id}sh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".16"/><stop offset=".12" stop-color="#fff" stop-opacity=".07"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".14"/></linearGradient>`;
    defs += `<linearGradient id="${id}ac" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${acc[0]}"/><stop offset=".5" stop-color="${acc[1]}"/><stop offset="1" stop-color="${acc[2]}"/></linearGradient>`;
    defs += `<radialGradient id="${id}bd" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="${C.hi}"/><stop offset="1" stop-color="${C.deep}"/></radialGradient>`;
    defs += `<radialGradient id="${id}ab" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="${acc[0]}"/><stop offset="1" stop-color="${acc[2]}"/></radialGradient>`;
    // polotno + yog'och tolasi
    body += `<rect width="${w}" height="${h}" fill="${hex}"/>`;
    if (wood && o.grain !== false) {
      let s = 0, gpath = '', gpath2 = ''; const R = () => (s = (s * 16807 + 12345) % 2147483647) / 2147483647; s = 7;
      const n = Math.round(w / 2.2);
      for (let i = 0; i < n; i++) {
        const x = R() * w, ph = R() * 9, a1 = 0.6 + R() * 1.6; let d = '';
        for (let j = 0; j <= 10; j++) { const yy = j / 10 * h; d += (j ? 'L' : 'M') + f2(x + Math.sin(yy / h * 6 + ph) * a1 + Math.sin(yy / h * 23 + i) * 0.4) + ' ' + f2(yy); }
        if (i % 3) gpath += d; else gpath2 += d;
      }
      body += `<path d="${gpath}" fill="none" stroke="${C.deep}" stroke-opacity=".16" stroke-width=".5"/><path d="${gpath2}" fill="none" stroke="${C.hi}" stroke-opacity=".12" stroke-width="1.1"/>`;
    }
    body += `<rect width="${w}" height="${h}" fill="url(#${id}sh)"/>`;
    const accOn = (it, def) => it.ma != null ? !!it.ma : (it.a != null && it.t !== 'orn' ? !!it.a : def);
    // shtapik (molding) — konturning TASHQARISIDA m kenglikda; ichkari keyin panel/oyna bilan yopiladi
    const mould = (P, mw, ac, both, closed = true) => {
      const mpx = mw * w, d = pd(P, closed);
      if (mpx < 0.4) return '';
      const s1 = ac ? `url(#${id}ac)` : C.dark, s2 = ac ? acc[1] : C.mid, s3 = ac ? acc[0] : C.hi;
      const f = both ? 1 : 2;
      return `<path d="${d}" fill="none" stroke="${ac ? acc[2] : C.deep}" stroke-opacity=".55" stroke-width="${f2(mpx * f + 1.2)}" stroke-linejoin="round"/>` +
        `<path d="${d}" fill="none" stroke="${s1}" stroke-width="${f2(mpx * f)}" stroke-linejoin="round"/>` +
        `<path d="${d}" fill="none" stroke="${s2}" stroke-width="${f2(mpx * f * 0.62)}" stroke-linejoin="round"/>` +
        `<path d="${d}" fill="none" stroke="${s3}" stroke-opacity=".7" stroke-width="${f2(Math.max(0.5, mpx * f * 0.22))}" stroke-linejoin="round"/>`;
    };
    let cl = 0;
    const clip = P => { const cid = `${id}c${++cl}`; defs += `<clipPath id="${cid}"><path d="${pd(P)}"/></clipPath>`; return cid; };
    const panelFill = (P, it, raisedK) => {
      const d = pd(P), cid = clip(P), pc = it.pc ? shade(hex, it.pc) : hex;
      let s = `<path d="${d}" fill="${pc}" fill-opacity="${wood && !it.pc ? 0.35 : 1}"/>`;   // yog'ochda tola ko'rinib tursin
      if (raisedK === 'raised') {
        const b = (it.b != null ? it.b : 0.035) * w;
        s += `<path d="${d}" fill="none" stroke="url(#${id}bv)" stroke-width="${f2(b * 2)}" clip-path="url(#${cid})" stroke-linejoin="round"/>`;
        s += `<path d="${pd(offset(P, -(it.b != null ? it.b : 0.035) * W))}" fill="none" stroke="${C.deep}" stroke-opacity=".25" stroke-width=".7"/>`;
      } else if (raisedK === 'flat') {
        s += `<path d="${d}" fill="none" stroke="${C.deep}" stroke-opacity=".5" stroke-width="2.4" clip-path="url(#${cid})"/>`;
      }
      if (it.in) s += bead(offset(P, -it.in * W), accOn(it, spec.ma));
      return s;
    };
    const bead = (P, ac) => `<path d="${pd(P)}" fill="none" stroke="${ac ? acc[2] : C.deep}" stroke-opacity=".6" stroke-width="${f2(Math.max(1, 0.006 * k))}"/>` +
      `<path d="${pd(P)}" fill="none" stroke="${ac ? `url(#${id}ac)` : C.hi}" stroke-opacity="${ac ? 1 : 0.45}" stroke-width="${f2(Math.max(0.6, 0.0035 * k))}"/>`;
    // oyna turlari
    const GL = {
      clear: ['#eef5f8', '#b7cfda', '#f4f9fb'], frost: ['#f3f6f7', '#dbe4e8', '#eef3f5'], amber: ['#f1c98e', '#c98a45', '#e9b26f'],
      bronze: ['#b39a7c', '#6e5640', '#9b8166'], satin: ['#f7f8f8', '#e5e9ea', '#f2f4f5'], pattern: ['#f2f6f7', '#d6e1e5', '#eef3f5'],
      black: ['#3a3d40', '#0e0f10', '#2a2c2e'], mirror: ['#f4f6f7', '#a8b1b6', '#e3e8ea'], stained: ['#f3e4b8', '#d9b77a', '#f1d9a6'],
    };
    defs += `<pattern id="${id}fd" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".55" fill="#fff"/><circle cx="3" cy="3" r=".45" fill="#8aa1ad" fill-opacity=".5"/></pattern>`;
    defs += `<pattern id="${id}rn" width="9" height="16" patternUnits="userSpaceOnUse"><ellipse cx="2.5" cy="4" rx="1.4" ry="3.6" fill="#fff" fill-opacity=".38"/><ellipse cx="7" cy="11" rx="1.2" ry="3.2" fill="#6b3a14" fill-opacity=".3"/><ellipse cx="6" cy="2" rx=".8" ry="1.6" fill="#6b3a14" fill-opacity=".22"/></pattern>`;
    defs += `<pattern id="${id}st" width="4" height="10" patternUnits="userSpaceOnUse"><rect width="1.2" height="10" fill="#fff" fill-opacity=".7"/><rect x="2.4" width=".6" height="10" fill="#9aa4a8" fill-opacity=".35"/></pattern>`;
    let gi = 0;
    const glassFill = (P, it) => {
      const t = GL[it.g] ? it.g : 'frost', c3 = GL[t], gid = `${id}g${++gi}`, cid = clip(P), d = pd(P);
      const xs = P.map(p => X(p[0])), ys = P.map(p => Y(p[1])), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      defs += `<linearGradient id="${gid}" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="${c3[0]}"/><stop offset=".5" stop-color="${c3[1]}"/><stop offset="1" stop-color="${c3[2]}"/></linearGradient>`;
      let s = `<path d="${d}" fill="url(#${gid})"/>`;
      if (t === 'frost' || t === 'pattern' || t === 'clear') s += `<path d="${d}" fill="url(#${id}fd)" opacity="${t === 'clear' ? 0.15 : 0.5}"/>`;
      if (t === 'amber' || t === 'stained') s += `<path d="${d}" fill="url(#${id}rn)"/>`;
      if (t === 'satin') s += `<path d="${d}" fill="url(#${id}st)" opacity=".8"/>`;
      if (t === 'pattern' || t === 'stained') {   // gul naqsh (siluet)
        const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, r = Math.min(x1 - x0, y1 - y0) * 0.32, col = t === 'stained' ? '#c0392b' : '#ffffff', col2 = t === 'stained' ? '#2e8b57' : '#ffffff';
        let f = '';
        for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; f += `<ellipse cx="${f2(cx + Math.cos(a) * r * 0.45)}" cy="${f2(cy + Math.sin(a) * r * 0.45)}" rx="${f2(r * 0.42)}" ry="${f2(r * 0.18)}" transform="rotate(${f2(a * 180 / Math.PI)} ${f2(cx + Math.cos(a) * r * 0.45)} ${f2(cy + Math.sin(a) * r * 0.45)})" fill="${col}" fill-opacity="${t === 'stained' ? 0.55 : 0.6}"/>`; }
        f += `<path d="M${f2(cx)} ${f2(cy + r * 0.4)} Q${f2(cx - r * 0.2)} ${f2(cy + r * 1.6)} ${f2(cx - r * 0.1)} ${f2(y1)}" stroke="${col2}" stroke-opacity=".6" stroke-width="${f2(r * 0.08)}" fill="none"/>`;
        s += `<g clip-path="url(#${cid})">${f}</g>`;
      }
      // yaltirash
      const gw = x1 - x0, gh = y1 - y0, rf = t === 'black' ? 0.18 : t === 'mirror' ? 0.5 : 0.32;
      s += `<g clip-path="url(#${cid})"><path d="M${f2(x0 + gw * 0.05)} ${f2(y1)} L${f2(x0 + gw * 0.32)} ${f2(y1)} L${f2(x0 + gw * 0.95)} ${f2(y0)} L${f2(x0 + gw * 0.68)} ${f2(y0)}Z" fill="#fff" opacity="${rf}"/>` +
        `<path d="M${f2(x0 + gw * 0.4)} ${f2(y1)} L${f2(x0 + gw * 0.46)} ${f2(y1)} L${f2(x0 + gw * 1.05)} ${f2(y0)} L${f2(x0 + gw * 0.99)} ${f2(y0)}Z" fill="#fff" opacity="${rf * 0.8}"/></g>`;
      if (it.g === 'clear' || it.bev) s += `<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="${f2(0.012 * k)}" clip-path="url(#${cid})"/>`;
      s += `<path d="${d}" fill="none" stroke="#000" stroke-opacity=".3" stroke-width=".8"/>`;
      // raskladka
      const lines = barLines(it, P, W, H);
      if (lines.length) {
        const bw = (it.bw != null ? it.bw : 0.022) * w, ac = accOn(it, spec.ma) && it.ba !== 0;
        const dd = lines.map(l => pd(l, false)).join('');
        s += `<path d="${dd}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="${f2(bw + 1.2)}" stroke-linecap="butt" clip-path="url(#${cid})"/>` +
          `<path d="${dd}" fill="none" stroke="${ac ? `url(#${id}ac)` : C.mid}" stroke-width="${f2(bw)}" clip-path="url(#${cid})"/>` +
          `<path d="${dd}" fill="none" stroke="${ac ? acc[0] : C.hi}" stroke-opacity=".55" stroke-width="${f2(Math.max(0.5, bw * 0.3))}" clip-path="url(#${cid})"/>`;
      }
      return s;
    };
    const STRIP = { alu: ACCENT.silver, chrome: ACCENT.chrome, gold: ACCENT.gold, black: ['#444', '#111', '#000'], bronze: ACCENT.bronze, glass: ['#f4f8f9', '#cfdde3', '#9fb2ba'] };
    items.forEach(it => {
      const t = it.t;
      if (t === 'orn') { body += ornSvg(ornPrims(it, W, H), it.a != null ? !!it.a : !!spec.a); return; }
      const subs = outline(it, W, H); if (!subs.length) return;
      if (t === 'panel' || t === 'mould') {
        const P = subs[0].pts, mw = it.m != null ? it.m : (t === 'mould' ? 0.02 : 0.035), ac = accOn(it, spec.ma);
        if (t === 'mould' || it.k === 'none') { subs.forEach(s => { body += mould(s.pts, mw / 2, ac, true, s.closed); }); if (it.in) body += bead(offset(P, -it.in * W), ac); return; }
        body += mould(P, mw, ac) + panelFill(P, it, it.k || 'raised');
      } else if (t === 'glass') {
        const P = subs[0].pts, mw = it.m != null ? it.m : 0.03;
        body += mould(P, mw, accOn(it, spec.ma));
        body += it._wood ? panelFill(P, it, 'raised') : glassFill(P, it);
      } else if (t === 'groove') {
        const ww = Math.max(0.8, (it.w || 0.006) * w);
        subs.forEach(s => { const d = pd(s.pts, s.closed); body += `<path d="${d}" fill="none" stroke="${C.hi}" stroke-opacity=".55" stroke-width="${f2(ww * 0.7)}" transform="translate(.6 .7)" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${C.deep}" stroke-opacity=".85" stroke-width="${f2(ww)}" stroke-linejoin="round" stroke-linecap="round"/>`; });
      } else if (t === 'strip') {
        const ww = Math.max(1, (it.w || 0.012) * w), c3 = STRIP[it.mat || 'alu'] || STRIP.alu;
        subs.forEach(s => { const d = pd(s.pts, s.closed); body += `<path d="${d}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="${f2(ww + 1)}" stroke-linecap="square"/><path d="${d}" fill="none" stroke="${c3[1]}" stroke-width="${f2(ww)}" stroke-linecap="square"/><path d="${d}" fill="none" stroke="${c3[0]}" stroke-opacity=".8" stroke-width="${f2(ww * 0.35)}" stroke-linecap="square"/>`; });
      }
    });
    if (spec.edge === 'alu') body += `<rect width="${w}" height="${f2(Math.max(1.5, 0.004 * k))}" fill="url(#${id}ac)"/><rect y="${f2(h - Math.max(1.5, 0.004 * k))}" width="${w}" height="${f2(Math.max(1.5, 0.004 * k))}" fill="#b9bcc0"/>`;
    body += `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" fill="none" stroke="#000" stroke-opacity=".45"/>`;
    // ornament SVG
    function ornSvg(pr, ac) {
      let s = '';
      const st = ac ? `url(#${id}ac)` : C.dark, lo = ac ? acc[2] : C.deep, hi = ac ? acc[0] : C.hi;
      pr.tubes.forEach(tb => {
        const d = pd(tb.pts, false), rw = Math.max(0.6, tb.r * 2 * k);
        s += `<path d="${d}" fill="none" stroke="${lo}" stroke-opacity=".6" stroke-width="${f2(rw + 0.8)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${st}" stroke-width="${f2(rw)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${hi}" stroke-opacity=".6" stroke-width="${f2(rw * 0.35)}" stroke-linecap="round" transform="translate(-.3 -.3)"/>`;
      });
      pr.leaves.forEach(([x, y, a, l, wd]) => { s += `<ellipse cx="${X(x)}" cy="${Y(y)}" rx="${f2(Math.max(0.4, l / 2 * k))}" ry="${f2(Math.max(0.3, wd / 2 * k))}" transform="rotate(${f2(-a * 180 / Math.PI)} ${X(x)} ${Y(y)})" fill="url(#${id}${ac ? 'ab' : 'bd'})" stroke="${lo}" stroke-opacity=".5" stroke-width=".4"/>`; });
      pr.buds.forEach(([x, y, r]) => { s += `<circle cx="${X(x)}" cy="${Y(y)}" r="${f2(Math.max(0.5, r * k))}" fill="url(#${id}${ac ? 'ab' : 'bd'})" stroke="${lo}" stroke-opacity=".5" stroke-width=".4"/>`; });
      return s;
    }
    const inner = o.mirror ? `<g transform="translate(${w} 0) scale(-1 1)">${body}</g>` : body;
    return `<g class="door-spec"><defs>${defs}</defs>${inner}</g>`;
  }
  // Mustaqil SVG (preview, leafSvg)
  function svgDoc(spec, o) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${o.w} ${o.h}" width="${o.w}" height="${o.h}">${svg(spec, o)}</svg>`;
  }

  // Katalog fotosida polotno chegarasi: [x0, x1, y0] (eni ulushlari; y0 — tepadan; pastki chet — rasm tagi). door3d.js LEAF_BOX bilan bir xil.
  const LEAF_BOX = { P: [0.12, 0.885, 0.11], E: [0.11, 0.89, 0.07], S: [0.12, 0.885, 0.115], H: [0.115, 0.885, 0.06] };
  window.DoorSpec = { LEAF_BOX, get, raw, applyGlass, outline, offset, barLines, ornPrims, parsePath, inside, clipSeg, area, svg, svgDoc, hexOf, shade, lum, isWood, ACCENT, has: code => !!raw(code) };
})();
