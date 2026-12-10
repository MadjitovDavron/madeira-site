// Koddan to'liq quriladigan polotnolar (rasm emas, haqiqiy geometriya): har kolleksiyadan bitta murakkab model.
// Polotno markazi (0,0,0) da: x — eni bo'ylab, y — yuqoriga, z — qalinligi (±T/2). Naqsh chap-o'ng simmetrik,
// ruchkani door3d.js qo'yadi. Old yuzadagi bezaklar bitta guruhda quriladi va orqa yuzaga ko'zgu-nusxa qilinadi.
import * as THREE from './vendor/three/three.module.min.js';

const rnd = seed => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
function cnv(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; }
const rgb = hex => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };

// ---------- teksturalar ----------
// Rangli yog'och tolasi (vertikal, y bo'yicha davriy — chok ko'rinmaydi); oak — "sobor" yoylari bilan
function woodCanvas(base, dark, seed, oak) {
  const R = rnd(seed), w = 512, h = 1024, [r, g0, b] = rgb(dark), TAU = Math.PI * 2;
  return cnv(w, h, g => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) { g.fillStyle = `rgba(${R() < 0.5 ? '255,226,180' : '30,15,5'},${0.025 + R() * 0.05})`; g.fillRect(R() * w, 0, 8 + R() * 50, h); }
    for (let i = 0; i < 260; i++) {
      const x = R() * w, k1 = 1 + (R() * 3 | 0), k2 = 4 + (R() * 6 | 0), ph = R() * 9;
      g.strokeStyle = `rgba(${r},${g0},${b},${0.06 + R() * 0.22})`; g.lineWidth = 0.5 + R() * 1.8;
      g.beginPath();
      for (let y = 0; y <= h; y += 16) { const xx = x + Math.sin(y / h * TAU * k1 + ph) * 5 + Math.sin(y / h * TAU * k2 + i) * 1.5; y ? g.lineTo(xx, y) : g.moveTo(xx, y); }
      g.stroke();
    }
    if (oak) for (let k = 0; k < 7; k++) {
      const cx = 40 + R() * (w - 80), cy = 150 + R() * (h - 300), n = 5 + (R() * 6 | 0);
      for (let j = 0; j < n; j++) {
        g.strokeStyle = `rgba(${r},${g0},${b},${0.12 + R() * 0.18})`; g.lineWidth = 1 + R() * 1.6;
        g.beginPath(); g.ellipse(cx, cy, 6 + j * 7, 50 + j * 28, 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
      }
    }
  });
}
// Amber "yomg'ir" oyna (E036): cho'zilgan tomchilar — rang va bo'rtma uchun
function rainCanvas(seed = 21) {
  const R = rnd(seed);
  return cnv(256, 512, (g, w, h) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      const x = R() * w, y = R() * h, rx = 2 + R() * 5, ry = 6 + R() * 18, l = R() < 0.5;
      const gr = g.createRadialGradient(x, y, 0, x, y, ry);
      gr.addColorStop(0, l ? 'rgba(255,255,255,.35)' : 'rgba(0,0,0,.3)'); gr.addColorStop(1, 'rgba(128,128,128,0)');
      g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, rx, ry, (R() - 0.5) * 0.3, 0, 7); g.fill();
    }
  });
}
// Hi-Tech matli oyna: ingichka vertikal chiziqlar
function stripeCanvas(seed = 5) {
  const R = rnd(seed);
  return cnv(256, 16, (g, w, h) => {
    g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 3 + R() * 3) { g.fillStyle = `rgba(255,255,255,${0.2 + R() * 0.4})`; g.fillRect(x, 0, 1 + R() * 1.5, h); }
  });
}

// ---------- geometriya yordamchilari ----------
// Tekis (XY) proyeksiya bo'yicha UV: 1 m = tekstura eni 2 marta, bo'yi 1 marta (512×1024 → izotrop)
function planarUV(geo) {
  const p = geo.attributes.position, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) * 2 + 0.5; uv[i * 2 + 1] = p.getY(i) + 0.5; }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geo;
}
// Profilni (o — yo'lga tik siljish, + tashqariga; z) 2D yo'l bo'ylab cho'zish (shtapik, raskladka). Yopiq yo'l CCW bo'lsin.
function sweepGeo(path, closed, prof) {
  const n = path.length, m = prof.length, rings = closed ? n + 1 : n;
  const pos = new Float32Array(rings * m * 3), uv = new Float32Array(rings * m * 2), idx = [];
  let len = 0;
  for (let i = 0; i < rings; i++) {
    const ii = i % n, p = path[ii];
    const a = closed ? path[(ii - 1 + n) % n] : path[Math.max(0, ii - 1)];
    const b = closed ? path[(ii + 1) % n] : path[Math.min(n - 1, ii + 1)];
    let d1 = [p[0] - a[0], p[1] - a[1]], d2 = [b[0] - p[0], b[1] - p[1]];
    if (!closed && ii === 0) d1 = d2; if (!closed && ii === n - 1) d2 = d1;
    const l1 = Math.hypot(...d1) || 1, l2 = Math.hypot(...d2) || 1;
    const n1 = [d1[1] / l1, -d1[0] / l1], n2 = [d2[1] / l2, -d2[0] / l2];
    let mx = n1[0] + n2[0], my = n1[1] + n2[1]; const ml = Math.hypot(mx, my) || 1; mx /= ml; my /= ml;
    const k = Math.min(2.5, 1 / Math.max(0.3, mx * n1[0] + my * n1[1]));
    if (i > 0) { const q = path[(i - 1) % n]; len += Math.hypot(p[0] - q[0], p[1] - q[1]); }
    for (let j = 0; j < m; j++) {
      const [o, z] = prof[j], v = (i * m + j);
      pos[v * 3] = p[0] + mx * k * o; pos[v * 3 + 1] = p[1] + my * k * o; pos[v * 3 + 2] = z;
      uv[v * 2] = 0.3 + j / m * 0.08; uv[v * 2 + 1] = len;
    }
  }
  for (let i = 0; i < rings - 1; i++) for (let j = 0; j < m - 1; j++) {
    const A = i * m + j, B = (i + 1) * m + j, Cc = (i + 1) * m + j + 1, Dd = i * m + j + 1;
    idx.push(A, B, Dd, B, Cc, Dd);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setIndex(idx); geo.computeVertexNormals();
  return geo;
}
const shapeOf = pts => new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
// Bo'rtma (fasetli) panel / qirrasi qiya oyna: shakl chegarasi ichida qiya, markazi ko'tarilgan
function bevelGeo(pts, depth, bt, bs, segs = 1) {
  const g = new THREE.ExtrudeGeometry(shapeOf(pts), { depth, bevelEnabled: true, bevelThickness: bt, bevelSize: bs, bevelOffset: -bs, bevelSegments: segs, curveSegments: 6 });
  return planarUV(g);
}
// Sutherland–Hodgman: ko'pburchakni to'g'ri to'rtburchakka kesish
function clipRect(poly, x0, y0, x1, y1) {
  const planes = [[p => p[0] >= x0, (a, b) => lerpX(a, b, x0)], [p => p[0] <= x1, (a, b) => lerpX(a, b, x1)], [p => p[1] >= y0, (a, b) => lerpY(a, b, y0)], [p => p[1] <= y1, (a, b) => lerpY(a, b, y1)]];
  function lerpX(a, b, x) { const t = (x - a[0]) / (b[0] - a[0]); return [x, a[1] + (b[1] - a[1]) * t]; }
  function lerpY(a, b, y) { const t = (y - a[1]) / (b[1] - a[1]); return [a[0] + (b[0] - a[0]) * t, y]; }
  let out = poly;
  for (const [inside, cut] of planes) {
    const inp = out; out = [];
    for (let i = 0; i < inp.length; i++) {
      const a = inp[i], b = inp[(i + 1) % inp.length], ia = inside(a), ib = inside(b);
      if (ia) out.push(a);
      if (ia !== ib) out.push(cut(a, b));
    }
    if (!out.length) break;
  }
  return out;
}
// Ko'pburchakning x nuqtadagi eng yuqori chegarasi (raskladkani tepagacha cho'zish uchun)
function topAt(poly, x) {
  let best = -1e9;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    if ((a[0] - x) * (b[0] - x) <= 0 && a[0] !== b[0]) best = Math.max(best, a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]));
  }
  return best;
}
const quad = (a, c, b, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]; });
const arc = (cx, cy, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
const roundRect = (x0, y0, x1, y1, cut) => [[x0 + cut, y0], [x1 - cut, y0], [x1, y0 + cut], [x1, y1 - cut], [x1 - cut, y1], [x0 + cut, y1], [x0, y1 - cut], [x0, y0 + cut]];

// Profillar (o, z): z — yuzadan balandlik. Klassik shtapik: ichki chetda bo'rtma, ogee tushish
const CLASSIC = [[-0.14, -0.5], [-0.14, 0.45], [-0.08, 0.75], [0.02, 0.95], [0.15, 1], [0.28, 0.93], [0.36, 0.76], [0.46, 0.66], [0.58, 0.7], [0.7, 0.62], [0.84, 0.4], [0.95, 0.14], [1, 0]];
const BEAD = [[-0.5, 0], [-0.45, 0.45], [-0.25, 0.85], [0, 1], [0.25, 0.85], [0.45, 0.45], [0.5, 0]];
const STADIUM = [[-1, -0.6], [-1, 0.6], [-0.75, 0.92], [-0.3, 1], [0.3, 1], [0.75, 0.92], [1, 0.6], [1, -0.6], [0.75, -0.92], [0.3, -1], [-0.3, -1], [-0.75, -0.92], [-1, -0.6]];
const prof = (P, w, h, z0) => P.map(([u, v]) => [u * w, z0 + v * h]);

// ---------- o'yma bezaklar (oddiy hajmli shakllar) ----------
// Bezak qismlari z0 yuzasida yotadi (yarmi botgan). Barchasi bitta guruhga qo'shiladi.
function Ornaments(grp, mat, z0) {
  const sph = new THREE.SphereGeometry(1, 12, 8), dome = new THREE.LatheGeometry([[0, 1], [0.45, 0.92], [0.8, 0.62], [1, 0.2], [1, 0]].map(([x, y]) => new THREE.Vector2(x, y)), 18);
  const mesh = (geo, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); grp.add(m); return m; };
  const api = {
    // tolaga o'xshash novda: 2D nuqtalar bo'ylab trubka
    tube(pts, r) { const c = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, z0 + r * 0.35))); mesh(new THREE.TubeGeometry(c, Math.max(12, pts.length * 5), r, 6, false), 0, 0, 0); },
    // barg: cho'zilgan yarim ellipsoid
    leaf(x, y, ang, len, wid) { const m = mesh(sph, x, y, z0); m.scale.set(len / 2, wid / 2, wid * 0.42); m.rotation.z = ang; },
    bud(x, y, r, hgt = 0.5) { const m = mesh(dome, x, y, z0); m.rotation.x = Math.PI / 2; m.scale.set(r, r * hgt * 2, r); },
    // S-jingalak: (x,y) dan dir tomonga, s — uzunligi; uchida burama va barglar
    scroll(x, y, dir, s, r = 0.004, up = 1) {
      const P = [[0, 0], [0.22, 0.13], [0.5, 0.1], [0.75, -0.04], [0.95, 0.02], [0.98, 0.16], [0.86, 0.2], [0.8, 0.12], [0.86, 0.08]];
      api.tube(P.map(([a, b]) => [x + dir * a * s, y + up * b * s]), r);
      [[0.18, 0.2, 0.9], [0.42, 0.18, 0.5], [0.64, 0.05, 0.2]].forEach(([t, b, a]) => api.leaf(x + dir * t * s, y + up * b * s, dir > 0 ? a * up : Math.PI - a * up, s * 0.26, s * 0.09));
      api.bud(x + dir * 0.88 * s, y + up * 0.13 * s, r * 1.6, 0.4);
    },
    // gul (rozetka): markaz + gulbarglar
    rosette(x, y, s) {
      api.bud(x, y, s * 0.3, 0.55);
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; api.leaf(x + Math.cos(a) * s * 0.45, y + Math.sin(a) * s * 0.45, a, s * 0.42, s * 0.22); }
    },
    // yelpig'ichsimon toj (akant): markazdan tepaga barglar va ikki yonga jingalak
    crest(x, y, s, up = 1) {
      for (let i = -2; i <= 2; i++) { const a = Math.PI / 2 + i * 0.38; api.leaf(x + Math.cos(a) * s * 0.28, y + up * Math.sin(a) * s * 0.28, up > 0 ? a : -a, s * 0.4, s * 0.12); }
      api.bud(x, y, s * 0.13, 0.6);
      [-1, 1].forEach(d => api.scroll(x + d * s * 0.1, y - up * s * 0.04, d, s * 1.1, s * 0.03, -up));
    },
    // burchak jingalagi: (x,y) burchakda, qx/qy — ichkariga yo'nalish
    corner(x, y, qx, qy, s, r = 0.0035) {
      const P = [[0.95, 0.12], [0.9, 0.02], [0.6, 0.04], [0.3, 0.1], [0.1, 0.1], [0.1, 0.3], [0.04, 0.6], [0.02, 0.9], [0.12, 0.95]];
      api.tube(P.map(([a, b]) => [x + qx * a * s, y + qy * b * s]), r);
      api.leaf(x + qx * s * 0.3, y + qy * s * 0.3, Math.atan2(qy, qx), s * 0.42, s * 0.14);
      api.bud(x + qx * s * 0.12, y + qy * s * 0.12, s * 0.09, 0.6);
      api.bud(x + qx * s * 0.95, y + qy * s * 0.12, r * 1.5, 0.5); api.bud(x + qx * s * 0.12, y + qy * s * 0.95, r * 1.5, 0.5);
    },
  };
  return api;
}

// ---------- modellar ----------
// ctx: { W, H, T, glass, tex(canvas, rx, ry) } → THREE.Group
function common(ctx) {
  const { W, H, T } = ctx;
  const X = f => (f - 0.5) * W, Y = f => (0.5 - f) * H;
  const grp = new THREE.Group(), front = new THREE.Group();
  const add = (geo, mat, parent = grp) => { const m = new THREE.Mesh(geo, mat); parent.add(m); return m; };
  const woodMat = (base, dark, seed, oak, o = {}) => {
    const t = ctx.tex(woodCanvas(base, dark, seed, oak));
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.48, envMapIntensity: 0.7, ...o });
  };
  // polotno tanasi: tashqi to'rtburchak, ichida teshiklar (oyna o'rinlari)
  const body = (holes, mat, edge) => {
    const s = shapeOf([[-W / 2, -H / 2], [W / 2, -H / 2], [W / 2, H / 2], [-W / 2, H / 2]]);
    holes.forEach(h => s.holes.push(new THREE.Path(h.slice().reverse().map(([x, y]) => new THREE.Vector2(x, y)))));
    const g = new THREE.ExtrudeGeometry(s, { depth: T, bevelEnabled: false, curveSegments: 6 });
    g.translate(0, 0, -T / 2); planarUV(g);
    return add(g, [mat, edge || mat]);
  };
  const sweep = (path, closed, pr, mat, parent = front) => add(sweepGeo(path, closed, pr), mat, parent);
  // old yuzadagi bo'rtma panel (orqa tomoni yuzaga botgan)
  const raised = (pts, mat, bt = 0.004, bs = 0.024, parent = front) => { const m = add(bevelGeo(pts, 0.001, bt, bs), mat, parent); m.position.z = T / 2 + bt - 0.0015; return m; };
  // oyna yoki uning o'rniga yog'och panel (teshik ichida, ikki tomonlama)
  const fill = (pts, glassMat, woodPanel, bevel = 0) => {
    if (ctx.glass) { const m = add(bevel ? bevelGeo(pts, 0.001, 0.0018, bevel) : planarUV(new THREE.ShapeGeometry(shapeOf(pts))), glassMat); m.position.z = bevel ? -0.0005 : 0; m.renderOrder = 2; return m; }
    const m = add(bevelGeo(pts, 0.012, 0.004, 0.02), woodPanel); m.position.z = -0.006; return m;
  };
  const finish = () => {
    const back = front.clone(); back.rotation.y = Math.PI; grp.add(front, back);
    grp.traverse(o => { if (o.isMesh) { const tr = [].concat(o.material).some(m => m.transparent); o.castShadow = !tr; o.receiveShadow = true; [].concat(o.material).forEach(m => { m.side = THREE.DoubleSide; }); } });
    return grp;
  };
  return { W, H, T, X, Y, grp, front, add, woodMat, body, sweep, raised, fill, finish };
}

// Premium P007: tilla yong'oq/eman, tepasida 3×3 qirrasi qiya oynali arkali bo'lim, o'rtada o'yma rozetka, pastda burchaklari kesik bo'rtma panel
function buildP007(ctx) {
  const c = common(ctx), { W, H, T, X, Y } = c;
  const mW = c.woodMat('#7d552b', '#3a230d', 7, true);
  const mDark = c.woodMat('#6e4a22', '#3a240e', 9, false, { roughness: 0.5 });
  const mCarve = new THREE.MeshStandardMaterial({ color: '#6a4520', roughness: 0.6, envMapIntensity: 0.5 });
  const mGlass = new THREE.MeshStandardMaterial({ color: '#cdd8dc', metalness: 0.35, roughness: 0.04, transparent: true, opacity: 0.42, envMapIntensity: 1.6 });
  // oyna bo'limi konturi (CCW): pastki burchaklar kesik, yon tomonlar, yelka (qiya) va yoy cho'qqisi
  const x0 = X(0.16), x1 = X(0.84), yb = Y(0.595), ys = Y(0.125), yp = Y(0.06), cb = W * 0.07;
  const xs = W * 0.21, ysh = Y(0.085);
  const top = quad([xs, ysh], [0, yp + (yp - ysh) * 1.0], [-xs, ysh], 14);
  const win = [[x0 + cb, yb], [x1 - cb, yb], [x1, yb + cb], [x1, ys], ...quad([x1, ys], [x1 - 0.01, ysh + 0.002], [xs, ysh], 5).slice(1), ...top.slice(1), ...quad([-xs, ysh], [x0 + 0.01, ysh + 0.002], [x0, ys], 5).slice(1), [x0, yb + cb]];
  // pastki panel
  const pan = roundRect(X(0.16), Y(0.905), X(0.84), Y(0.705), W * 0.085);
  c.body([win], mW, mDark);
  c.sweep(win, true, prof(CLASSIC, 0.034, 0.012, T / 2), mDark);
  // oyna: 3×3 alohida qirrasi qiya oynalar + raskladka
  const xs3 = [x0 - 0.02, X(0.385), X(0.615), x1 + 0.02], ys3 = [yb - 0.02, Y(0.42), Y(0.258), yp + 0.05], mw = 0.022;
  if (ctx.glass) {
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      const poly = clipRect(win, xs3[i] + (i ? mw / 2 : 0), ys3[j] + (j ? mw / 2 : 0), xs3[i + 1] - (i < 2 ? mw / 2 : 0), ys3[j + 1] - (j < 2 ? mw / 2 : 0));
      if (poly.length > 2) c.fill(poly, mGlass, mW, 0.011);
    }
    const bar = STADIUM.map(([u, v]) => [u * mw / 2, v * 0.012]);
    [1, 2].forEach(i => c.sweep([[xs3[i], yb - 0.01], [xs3[i], topAt(win, xs3[i]) + 0.01]], false, bar, mDark, c.grp));
    [1, 2].forEach(j => c.sweep([[x1 + 0.01, ys3[j]], [x0 - 0.01, ys3[j]]], false, bar, mDark, c.grp));
  } else c.fill(win, null, mW);
  // o'rtadagi o'yma rozetka (jingalaklar bilan)
  const orn = Ornaments(c.front, mCarve, T / 2);
  const oy = Y(0.648);
  orn.rosette(0, oy, 0.036);
  [-1, 1].forEach(d => { orn.scroll(d * 0.03, oy - 0.004, d, 0.15, 0.006, 1); orn.scroll(d * 0.04, oy - 0.006, d, 0.11, 0.005, -1); });
  // pastki bo'rtma panel + shtapik + burchak bezaklari
  c.raised(pan, mW, 0.0045, 0.03);
  c.sweep(pan, true, prof(CLASSIC, 0.032, 0.012, T / 2), mDark);
  c.sweep(pan, true, prof(BEAD, 0.006, 0.003, T / 2 + 0.006).map(([o, z]) => [o - 0.06, z]), mDark);
  const orn2 = Ornaments(c.front, mCarve, T / 2 + 0.0055);
  const px = X(0.84) - 0.075, py0 = Y(0.905) + 0.07, py1 = Y(0.705) - 0.07;
  [[-1, 1, py0], [1, 1, py0], [-1, -1, py1], [1, -1, py1]].forEach(([sx, sy, y]) => orn2.corner(sx * px, y, -sx, sy, 0.09, 0.0055));
  return c.finish();
}

// Prestij E036: yong'oq, to'liq bo'yli amber "yomg'ir" oyna, uchta romb va to'g'ri to'rtburchakli raskladka to'ri
function buildE036(ctx) {
  const c = common(ctx), { W, H, T, X, Y } = c;
  const mW = c.woodMat('#64381a', '#2e1607', 13, false, { roughness: 0.4 });
  const mBar = c.woodMat('#56301a', '#2a1408', 17, false, { roughness: 0.42 });
  const rain = rainCanvas(), tC = ctx.tex(rain, 1, 1), tB = ctx.tex(rain, 1, 1); tB.colorSpace = THREE.NoColorSpace;
  [tC, tB].forEach(t => t.repeat.set(1.6, 1.5));
  const mGlass = new THREE.MeshStandardMaterial({ color: '#e7ad74', map: tC, bumpMap: tB, bumpScale: 2.5, emissive: '#6b3a14', emissiveIntensity: 0.35, roughness: 0.32, transparent: true, opacity: 0.86, envMapIntensity: 1.1, side: THREE.DoubleSide });
  const x0 = X(0.165), x1 = X(0.835), y0 = Y(0.895), y1 = Y(0.035);
  const win = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  c.body([win], mW);
  c.sweep(win, true, prof(CLASSIC, 0.03, 0.011, T / 2), mBar);
  c.fill(win, mGlass, mW);
  // raskladka: markaziy vertikal, uchta gorizontal, uchta romb
  const mw = 0.021, bar = STADIUM.map(([u, v]) => [u * mw / 2, v * 0.013]);
  const dw = W * 0.117, dh = H * 0.05, rows = [Y(0.173), Y(0.456), Y(0.741)];
  const bars = [];
  let yy = y1 + 0.01;
  rows.forEach(ry => {
    bars.push([[0, yy], [0, ry + dh]]);                                   // markaz vertikal (rombgacha)
    bars.push([[x0 - 0.01, ry], [-dw, ry]], [[dw, ry], [x1 + 0.01, ry]]);  // gorizontal (romb burchaklarigacha)
    yy = ry - dh;
  });
  bars.push([[0, yy], [0, y0 - 0.01]]);
  bars.forEach(([a, b]) => c.sweep(b[1] < a[1] || b[0] < a[0] ? [b, a] : [a, b], false, bar, mBar, c.grp));
  rows.forEach(ry => c.sweep([[0, ry - dh], [dw, ry], [0, ry + dh], [-dw, ry]], true, bar, mBar, c.grp));
  return c.finish();
}

// Exclusive S020: to'q jigarrang, tilla patinali shtapiklar, arkali yuqori panel, markazda doira medalon, pastki panel, tilla bezaklar
function buildS020(ctx) {
  const c = common(ctx), { W, H, T, X, Y } = c;
  const mW = c.woodMat('#38190d', '#1a0a04', 23, false, { roughness: 0.38 });
  const mW2 = c.woodMat('#3e1d10', '#1c0b05', 29, false, { roughness: 0.4 });
  const mGold = new THREE.MeshStandardMaterial({ color: '#c9a157', metalness: 0.85, roughness: 0.36, envMapIntensity: 1.2 });
  const x0 = X(0.15), x1 = X(0.85), yc = Y(0.676), r = W * 0.148, rn = r + 0.048;
  // yuqori panel: segment yoy tepasi, pastida medalon atrofida botiq o'yiq
  const ub = Y(0.643), us = Y(0.09), up = Y(0.06), dyu = ub - yc, aU = Math.asin(dyu / rn);
  const upper = [[x0, ub], ...arc(0, yc, rn, Math.PI - aU, aU, 16).map(([x, y]) => [x, y]), [x1, ub], [x1, us], ...quad([x1, us], [0, up + (up - us)], [x0, us], 16).slice(1, -1), [x0, us]];
  // pastki panel: tepasida medalon ostida botiq o'yiq
  const lt = Y(0.71), lb = Y(0.946), dyl = yc - lt, aL = Math.asin(dyl / rn);
  const lower = [[x0, lb], [x1, lb], [x1, lt], ...arc(0, yc, rn, -aL, -Math.PI + aL, 16), [x0, lt]];
  c.body([], mW);
  // panellar: yuzadan biroz pastroq tekis maydon + tilla shtapik + ichki ingichka tilla chiziq
  [upper, lower].forEach(pl => {
    c.raised(pl, mW2, 0.002, 0.012);
    c.sweep(pl, true, prof(CLASSIC, 0.02, 0.009, T / 2), mGold);
    c.sweep(pl, true, prof(BEAD, 0.005, 0.0025, T / 2 + 0.002).map(([o, z]) => [o - 0.055, z]), mGold);
  });
  // medalon: tilla halqa shtapik + ichida gumbazsimon yog'och disk + ingichka tilla halqa
  const circ = arc(0, yc, r, 0, Math.PI * 2, 48).slice(0, -1);
  c.sweep(circ, true, prof(CLASSIC, 0.022, 0.01, T / 2), mGold);
  const disk = new THREE.Mesh(new THREE.LatheGeometry([[0, 0.016], [r * 0.5, 0.013], [r * 0.85, 0.006], [r - 0.004, 0]].map(([a, b]) => new THREE.Vector2(a, b)), 40), mW2);
  disk.rotation.x = Math.PI / 2; disk.position.set(0, yc, T / 2); c.front.add(disk);
  planarUV(disk.geometry);
  c.sweep(arc(0, yc, r * 0.62, 0, Math.PI * 2, 40).slice(0, -1), true, prof(BEAD, 0.005, 0.0025, T / 2 + 0.01), mGold);
  // tilla bezaklar: yuqori burchaklar, yuqori panel pastida toj, pastki panelda toj
  const o = Ornaments(c.front, mGold, T / 2 + 0.002);
  [-1, 1].forEach(d => { o.corner(d * (x1 - 0.07), Y(0.105), -d, -1, 0.13, 0.005); o.scroll(d * (x1 - 0.1), Y(0.13), -d, 0.17, 0.005, -1); o.rosette(d * (x1 - 0.16), Y(0.19), 0.03); });
  o.crest(0, Y(0.548), 0.16, 1);
  o.crest(0, Y(0.83), 0.14, 1);
  return c.finish();
}

// Hi-Tech H001: to'q yong'oq/venge tekis polotno, ikkita to'liq bo'yli matli oyna chizig'i, ingichka alyuminiy hoshiya
function buildH001(ctx) {
  const c = common(ctx), { W, H, T, X, Y } = c;
  const mW = c.woodMat('#5e3f27', '#2a1a0e', 31, false, { roughness: 0.42 });
  const mAl = new THREE.MeshStandardMaterial({ color: '#c9ccd0', metalness: 0.9, roughness: 0.32 });
  const st = stripeCanvas(), tC = ctx.tex(st), tB = ctx.tex(st); tB.colorSpace = THREE.NoColorSpace;
  [tC, tB].forEach(t => t.repeat.set(3, 1));
  const mGlass = new THREE.MeshStandardMaterial({ color: '#eef1f2', map: tC, bumpMap: tB, bumpScale: 1.2, roughness: 0.55, transparent: true, opacity: 0.9, emissive: '#ffffff', emissiveIntensity: 0.08, envMapIntensity: 0.9, side: THREE.DoubleSide });
  const yb = Y(0.955), yt = Y(0.035);
  const L = [[X(0.15), yb], [X(0.4), yb], [X(0.4), yt], [X(0.15), yt]], Rr = L.map(([x, y]) => [-x, y]).reverse();
  c.body([L, Rr], mW);
  const al = [[-0.002, -0.006], [-0.002, 0.003], [0.004, 0.003], [0.004, 0]];
  [L, Rr].forEach(w => { c.fill(w, mGlass, mW); c.sweep(w, true, al.map(([a, b]) => [a, T / 2 + b]), mAl); });
  // o'rta ustundagi frezalangan ingichka to'rtburchak (V-ariq o'rniga ingichka to'q chiziq)
  const groove = [[X(0.445), Y(0.94)], [X(0.555), Y(0.94)], [X(0.555), Y(0.06)], [X(0.445), Y(0.06)]];
  const mGroove = new THREE.MeshStandardMaterial({ color: '#2a1a10', roughness: 0.8 });
  c.sweep(groove, true, [[-0.002, 0.0004], [0, 0.0008], [0.002, 0.0004]].map(([a, b]) => [a, T / 2 + b]), mGroove);
  // polotno chetlari: ingichka alyuminiy kromka (tepada va pastda)
  [-1, 1].forEach(s => { const m = c.add(new THREE.BoxGeometry(W, 0.004, T + 0.001), mAl); m.position.y = s * (H / 2 - 0.002); });
  return c.finish();
}

// ================= DOOR SPEC → 3D (umumiy quruvchi) =================
// spec: window.DoorSpec.get(code) natijasi (yoki kod). ctx: { W, H, T, glass, color (id|hex), tex(canvas, rx, ry) }
// Geometriya js/door-spec.js dagi outline()/ornPrims() dan (2D chizma bilan bir xil). Bir xil materialli bo'laklar
// bitta geometriyaga birlashtiriladi (telefon uchun: chizish chaqiruvlari kam). Orqa yuza — old yuzaning z bo'yicha ko'zgusi.
const ACC3 = { gold: ['#c9a157', 0.85, 0.36], silver: ['#cfd2d6', 0.9, 0.3], chrome: ['#e4e7ea', 1, 0.15], bronze: ['#8a6236', 0.8, 0.42], black: ['#1d1d1d', 0.4, 0.4] };
function patternCanvas(stained) {   // naqshli oyna: matli fon ustida gullar
  const R = rnd(41);
  return cnv(256, 512, (g, w, h) => {
    g.fillStyle = stained ? '#e8d3a0' : '#c9cfd2'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(255,255,255,${R() * 0.25})`; g.fillRect(R() * w, R() * h, 2, 2); }
    const fl = (x, y, r, c) => { for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; g.fillStyle = c; g.beginPath(); g.ellipse(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, r * 0.45, r * 0.2, a, 0, 7); g.fill(); } };
    for (let i = 0; i < 5; i++) fl(40 + R() * 176, 60 + i * 95, 26 + R() * 14, stained ? ['rgba(190,50,40,.75)', 'rgba(40,120,80,.7)', 'rgba(220,170,40,.8)'][i % 3] : 'rgba(255,255,255,.7)');
  });
}
function mergeGeos(list) {
  let n = 0; const gs = list.map(g => { const q = g.index ? g.toNonIndexed() : g; if (!q.attributes.normal) q.computeVertexNormals(); n += q.attributes.position.count; return q; });
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2); let o = 0;
  gs.forEach(g => { const c = g.attributes.position.count; pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); if (g.attributes.uv) uv.set(g.attributes.uv.array, o * 2); o += c; });
  const m = new THREE.BufferGeometry();
  m.setAttribute('position', new THREE.BufferAttribute(pos, 3)); m.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); m.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return m;
}
const MOULD = [[-0.5, 0], [-0.46, 0.4], [-0.32, 0.8], [-0.12, 1], [0.1, 0.92], [0.22, 0.7], [0.34, 0.6], [0.44, 0.45], [0.5, 0]];
export function buildSpec(spec, ctx) {
  const DS = window.DoorSpec;
  if (typeof spec === 'string') spec = DS.get(spec);
  const { W, H, T } = ctx, hex = DS.hexOf(ctx.color || spec.c), wood = DS.isWood(hex), lightC = DS.lum(hex) > 0.6;
  const items = DS.applyGlass(spec, ctx.glass == null ? spec.items.some(i => i.t === 'glass') : !!ctx.glass);
  const std = o => new THREE.MeshStandardMaterial(o);
  // ---- materiallar (rang — tanlangan p.color) ----
  let mFace, mPanel, mMould, mCarve;
  if (wood) {
    const t = ctx.tex(woodCanvas(hex, DS.shade(hex, -0.62), 7, spec.grain === 'oak'));
    mFace = std({ map: t, roughness: 0.48, envMapIntensity: 0.7 });
    mPanel = std({ map: t, color: '#f2f2f2', roughness: 0.46, envMapIntensity: 0.7 });
    mMould = std({ map: t, color: '#c4c4c4', roughness: 0.5, envMapIntensity: 0.7 });
    mCarve = std({ color: DS.shade(hex, -0.12), roughness: 0.58, envMapIntensity: 0.55 });
  } else {
    mFace = std({ color: hex, roughness: 0.42, envMapIntensity: 0.6 });
    mPanel = std({ color: DS.shade(hex, lightC ? -0.015 : 0.02), roughness: 0.42, envMapIntensity: 0.6 });
    mMould = std({ color: DS.shade(hex, lightC ? -0.03 : -0.06), roughness: 0.4, envMapIntensity: 0.6 });
    mCarve = mMould;
  }
  const mEdge = wood ? std({ color: DS.shade(hex, -0.12), roughness: 0.55 }) : mFace;
  const mGroove = std({ color: DS.shade(hex, lightC ? -0.38 : -0.62), roughness: 0.85 });
  const accCache = {};
  const accent = name => { name = name || 'gold'; if (!accCache[name]) { const a = ACC3[name] || ACC3.gold; accCache[name] = std({ color: a[0], metalness: a[1], roughness: a[2], envMapIntensity: 1.2 }); } return accCache[name]; };
  const glassCache = {};
  const glassMat = g => {
    if (glassCache[g]) return glassCache[g];
    let m;
    const texPair = (c, rx, ry) => { const a = ctx.tex(c, rx, ry), b = ctx.tex(c, rx, ry); b.colorSpace = THREE.NoColorSpace; return [a, b]; };
    if (g === 'amber' || g === 'bronze') { const [a, b] = texPair(rainCanvas(), 1.6, 1.5); m = std({ color: g === 'amber' ? '#e7ad74' : '#9a7a5a', map: a, bumpMap: b, bumpScale: 2.5, emissive: g === 'amber' ? '#6b3a14' : '#2e2012', emissiveIntensity: 0.35, roughness: 0.32, transparent: true, opacity: g === 'amber' ? 0.86 : 0.8, envMapIntensity: 1.1 }); }
    else if (g === 'satin') { const [a, b] = texPair(stripeCanvas(), 3, 1); m = std({ color: '#eef1f2', map: a, bumpMap: b, bumpScale: 1.2, roughness: 0.55, transparent: true, opacity: 0.9, emissive: '#ffffff', emissiveIntensity: 0.08, envMapIntensity: 0.9 }); }
    else if (g === 'pattern' || g === 'stained') { const [a] = texPair(patternCanvas(g === 'stained'), 1.6, 0.8); m = std({ color: '#ffffff', map: a, roughness: 0.45, transparent: true, opacity: 0.9, emissive: '#ffffff', emissiveIntensity: 0.1, envMapIntensity: 0.9 }); }
    else if (g === 'frost') m = std({ color: '#e6ecee', roughness: 0.5, transparent: true, opacity: 0.88, emissive: '#ffffff', emissiveIntensity: 0.07, envMapIntensity: 0.9 });
    else if (g === 'black') m = std({ color: '#111213', roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.96, envMapIntensity: 1.4 });
    else if (g === 'mirror') m = std({ color: '#dfe3e5', roughness: 0.04, metalness: 1, envMapIntensity: 1.6 });
    else m = std({ color: '#cdd8dc', metalness: 0.35, roughness: 0.04, transparent: true, opacity: 0.42, envMapIntensity: 1.6 });
    return (glassCache[g] = m);
  };
  // ---- geometriya ----
  const grp = new THREE.Group(), front = new THREE.Group();
  const parts = { front: new Map(), grp: new Map() };
  const put = (geo, mat, where = 'front', order) => { const M = parts[where]; if (!M.has(mat)) M.set(mat, []); M.get(mat).push(geo); if (order) mat.userData.order = order; };
  const zf = T / 2;
  const sweep = (path, closed, pr, mat, where) => put(sweepGeo(path, closed, pr), mat, where);
  const raisedOn = [];   // bo'rtma panellar (bezak shu sathda turadi)
  const holes = [];
  const outl = it => DS.outline(it, W, H);
  const mouldMat = it => (it.ma != null ? it.ma : (it.a != null && it.t !== 'orn' ? it.a : spec.ma)) ? accent(spec.a) : mMould;
  const panel = (P, it, kind) => {
    const bs = (it.b != null ? it.b : 0.035) * W, raisedK = kind !== 'flat';
    const bt = raisedK ? 0.0045 : 0.0012, geo = bevelGeo(P, 0.001, bt, raisedK ? bs : 0.004);
    geo.translate(0, 0, zf + bt - 0.0015);
    put(geo, it.pc ? std({ color: DS.shade(hex, it.pc), map: mPanel.map, roughness: 0.46 }) : mPanel);
    if (raisedK) raisedOn.push({ P, z: bt * 1.6 });
    if (it.in) sweep(DS.offset(P, -it.in * W), true, prof(BEAD, 0.006, 0.0028, zf + (raisedK ? 0.002 : 0.0008)), mouldMat(it));
  };
  const moulding = (P, mw, mat, closed = true) => { if (mw > 0.0005) sweep(P, closed, prof(CLASSIC, mw, Math.min(0.014, mw * 0.38), zf), mat); };
  items.forEach(it => {
    const t = it.t;
    if (t === 'orn') return;
    const subs = outl(it); if (!subs.length) return;
    const P = subs[0].pts;
    if (t === 'panel') {
      const mw = (it.m != null ? it.m : 0.035) * W;
      if (it.k === 'none') { subs.forEach(s => sweep(s.pts, s.closed, prof(MOULD, mw / 2, Math.min(0.01, mw * 0.2), zf), mouldMat(it))); return; }
      moulding(P, mw, mouldMat(it)); panel(P, it, it.k || 'raised');
    } else if (t === 'mould') {
      const mw = (it.m != null ? it.m : 0.02) * W;
      subs.forEach(s => sweep(s.pts, s.closed, prof(MOULD, mw, Math.min(0.012, mw * 0.4), zf), mouldMat(it)));
      if (it.in) sweep(DS.offset(P, -it.in * W), true, prof(BEAD, 0.006, 0.0028, zf), mouldMat(it));
    } else if (t === 'glass') {
      moulding(P, (it.m != null ? it.m : 0.03) * W, mouldMat(it));
      if (it._wood) { panel(P, it, 'raised'); return; }
      holes.push(P);
      const gm = glassMat(it.g || 'frost'), bev = it.g === 'clear' || it.bev;
      const geo = bev ? bevelGeo(P, 0.001, 0.0018, 0.011) : planarUV(new THREE.ShapeGeometry(shapeOf(P)));
      if (bev) geo.translate(0, 0, -0.0005);
      put(geo, gm, 'grp', 2);
      const lines = DS.barLines(it, P, W, H);
      if (lines.length) {
        const bw = (it.bw != null ? it.bw : 0.022) * W, bar = STADIUM.map(([u, v]) => [u * bw / 2, v * Math.min(0.013, T * 0.33)]);
        const bm = (mouldMat(it) !== mMould && it.ba !== 0) ? mouldMat(it) : mMould;
        lines.forEach(l => sweep(l, false, bar, bm, 'grp'));
      }
    } else if (t === 'groove') {
      const w2 = (it.w || 0.006) * W / 2;
      subs.forEach(s => sweep(s.pts, s.closed, [[-w2, zf + 0.0008], [-w2 * 0.4, zf + 0.0012], [w2 * 0.4, zf + 0.0012], [w2, zf + 0.0008]], mGroove));
    } else if (t === 'strip') {
      const w2 = (it.w || 0.012) * W / 2, mat = it.mat === 'glass' ? glassMat('frost') : it.mat === 'black' ? accent('black') : accent(it.mat === 'gold' ? 'gold' : it.mat === 'bronze' ? 'bronze' : it.mat === 'chrome' ? 'chrome' : 'silver');
      subs.forEach(s => sweep(s.pts, s.closed, [[-w2, zf - 0.001], [-w2, zf + 0.0016], [-w2 * 0.6, zf + 0.0022], [w2 * 0.6, zf + 0.0022], [w2, zf + 0.0016], [w2, zf - 0.001]], mat));
    }
  });
  // ---- bezaklar ----
  const sph = new THREE.SphereGeometry(1, 8, 5), dome = new THREE.LatheGeometry([[0, 1], [0.45, 0.92], [0.8, 0.62], [1, 0.2], [1, 0]].map(([x, y]) => new THREE.Vector2(x, y)), 10);
  const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  items.filter(it => it.t === 'orn').forEach(it => {
    const pr = DS.ornPrims(it, W, H), mat = (it.a != null ? it.a : spec.a) ? accent(spec.a) : mCarve;
    const at = (x, y) => { let z = zf; raisedOn.forEach(r => { if (DS.inside(r.P, x, y)) z = Math.max(z, zf + r.z); }); return z; };
    const [cx, cy] = DS.outline({ box: [it.x || 0.5, it.y || 0.5, (it.x || 0.5) + 1e-3, (it.y || 0.5) + 1e-3], _m: it._m, _dx: it._dx, _dy: it._dy }, W, H)[0].pts[0];
    const z0 = at(cx, cy);
    pr.tubes.forEach(tb => { if (tb.pts.length < 2) return; const c = new THREE.CatmullRomCurve3(tb.pts.map(([x, y]) => new THREE.Vector3(x, y, z0 + tb.r * 0.35))); put(new THREE.TubeGeometry(c, Math.min(40, Math.max(8, tb.pts.length * 3)), Math.max(0.0012, tb.r), 5, false), mat); });
    pr.leaves.forEach(([x, y, a, len, wid]) => { const g = sph.clone(); mtx.compose(v.set(x, y, z0), q.setFromEuler(e.set(0, 0, a)), sc.set(len / 2, wid / 2, wid * 0.42)); g.applyMatrix4(mtx); put(g, mat); });
    pr.buds.forEach(([x, y, r, h]) => { const g = dome.clone(); mtx.compose(v.set(x, y, z0), q.setFromEuler(e.set(Math.PI / 2, 0, 0)), sc.set(r, r * h * 2, r)); g.applyMatrix4(mtx); put(g, mat); });
  });
  // ---- tana (oyna teshiklari bilan) ----
  const s = shapeOf([[-W / 2, -H / 2], [W / 2, -H / 2], [W / 2, H / 2], [-W / 2, H / 2]]);
  holes.forEach(h => s.holes.push(new THREE.Path(h.slice().reverse().map(([x, y]) => new THREE.Vector2(x, y)))));
  const bg = new THREE.ExtrudeGeometry(s, { depth: T, bevelEnabled: false, curveSegments: 6 });
  bg.translate(0, 0, -T / 2); planarUV(bg);
  grp.add(new THREE.Mesh(bg, [mFace, mEdge]));
  if (spec.edge === 'alu') [-1, 1].forEach(k => { const m = new THREE.Mesh(new THREE.BoxGeometry(W, 0.004, T + 0.001), accent('silver')); m.position.y = k * (H / 2 - 0.002); grp.add(m); });
  // ---- birlashtirish ----
  [['front', front], ['grp', grp]].forEach(([k, parent]) => parts[k].forEach((list, mat) => { const m = new THREE.Mesh(mergeGeos(list), mat); if (mat.userData.order) m.renderOrder = mat.userData.order; parent.add(m); list.forEach(g => g.dispose()); }));
  sph.dispose(); dome.dispose();
  const back = front.clone(); back.scale.z = -1;
  grp.add(front, back);
  grp.traverse(o => { if (o.isMesh) { const tr = [].concat(o.material).some(m => m.transparent); o.castShadow = !tr; o.receiveShadow = true; [].concat(o.material).forEach(m => { m.side = THREE.DoubleSide; }); } });
  return grp;
}

export const CODED = { P007: buildP007, E036: buildE036, S020: buildS020, H001: buildH001 };
export function buildCoded(code, ctx) { return CODED[code] ? CODED[code](ctx) : null; }
