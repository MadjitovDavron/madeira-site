// Eshikning 3D ko'rinishi (three.js). Konfiguratordagi o'lchamlardan quriladi:
// korobka, polotno (chizmadagi naqsh bilan), profilli nalichnik (Hi-Tech'dan boshqalarida karniz va
// tagliklar bilan), dobor, naveslar, ruchka — va eshik turgan uy: koridor hamda xona.
// Birliklar: 1 = 1 metr. x — devor bo'ylab, y — yuqoriga, z — devorga tik (z>0 — koridor, z<0 — xona).
import * as THREE from './vendor/three/three.module.min.js';
import { OrbitControls } from './vendor/three/OrbitControls.js';
import { RoomEnvironment } from './vendor/three/RoomEnvironment.js';

const C = window.MADEIRA_CONFIG, D = window.MadeiraDoor;
const mm = v => v / 1000;
const ROOM_W = 4.2, ROOM_D = 4.2, CEIL = 2.8;   // xona eni, chuqurligi, shift balandligi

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
// Parket: turli uzunlikdagi taxtachalar
function parquetCanvas(base) {
  const R = rnd(11);
  return canvas(1024, 1024, (g, w, h) => {
    const rows = 8, rh = h / rows;
    for (let r = 0; r < rows; r++) {
      let x = -R() * 300;
      while (x < w) {
        const len = 260 + R() * 320, k = (R() - 0.5) * 0.16;
        g.fillStyle = D.shade(base, k); g.fillRect(x, r * rh, len, rh);
        for (let i = 0; i < 10; i++) {   // tola
          g.strokeStyle = `rgba(70,40,15,${0.05 + R() * 0.08})`; g.lineWidth = 1 + R() * 2;
          const y = r * rh + R() * rh; g.beginPath(); g.moveTo(x, y);
          for (let t = x; t < x + len; t += 40) g.lineTo(t, y + Math.sin(t / 60 + i) * 2);
          g.stroke();
        }
        g.fillStyle = 'rgba(40,20,5,.55)'; g.fillRect(x, r * rh, 2, rh);
        x += len;
      }
      g.fillStyle = 'rgba(40,20,5,.5)'; g.fillRect(0, r * rh, w, 2);
    }
  });
}
// Gilam: hoshiya va naqsh
function rugCanvas(a, b, c) {
  return canvas(512, 768, (g, w, h) => {
    g.fillStyle = a; g.fillRect(0, 0, w, h);
    g.strokeStyle = b; g.lineWidth = 18; g.strokeRect(30, 30, w - 60, h - 60);
    g.lineWidth = 4; g.strokeStyle = c; g.strokeRect(58, 58, w - 116, h - 116);
    g.fillStyle = b;
    for (let y = 120; y < h - 100; y += 110) for (let x = 110; x < w - 90; x += 100) {
      g.beginPath(); g.moveTo(x, y - 28); g.lineTo(x + 24, y); g.lineTo(x, y + 28); g.lineTo(x - 24, y); g.closePath(); g.fill();
    }
  });
}
// Rasm (abstrakt manzara)
function paintingCanvas() {
  return canvas(512, 384, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#f3d9b1'); sky.addColorStop(1, '#e9a96b');
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    g.fillStyle = '#f7efe0'; g.beginPath(); g.arc(w * 0.7, h * 0.35, 40, 0, 7); g.fill();
    [['#8c5a3c', 0.62], ['#5e3b2a', 0.75], ['#3f2a20', 0.88]].forEach(([col, y], i) => {
      g.fillStyle = col; g.beginPath(); g.moveTo(0, h);
      for (let x = 0; x <= w; x += 16) g.lineTo(x, h * y - Math.sin(x / (70 + i * 30) + i) * 30);
      g.lineTo(w, h); g.fill();
    });
  });
}
// Deraza ortidagi osmon
function skyCanvas() {
  return canvas(256, 256, (g, w, h) => {
    const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#9fc8ea'); s.addColorStop(0.75, '#e4f1fb'); s.addColorStop(1, '#c9d9c1');
    g.fillStyle = s; g.fillRect(0, 0, w, h);
  });
}

// Katalog rasmidan faqat polotnoni (nalichnik va karnizsiz) kesib olamiz. Chegaralar kolleksiya bo'yicha rasmlarda o'lchangan.
const LEAF_BOX = { P: [0.115, 0.89, 0.1], E: [0.115, 0.89, 0.07], S: [0.115, 0.89, 0.11], H: [0.06, 0.94, 0.05] };
async function photoFace(code, col, r) {
  const base = location.hostname.indexOf('admin.') === 0 ? (C.siteUrl || 'https://madeira.uz') + '/' : '';
  const img = new Image(); img.crossOrigin = 'anonymous';
  img.src = base + 'assets/doors-cut/' + encodeURIComponent(code) + '.webp?v=6';
  await img.decode();
  const [x0, x1, y0] = LEAF_BOX[col] || LEAF_BOX.P, W = img.naturalWidth, H = img.naturalHeight;
  const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * r.leafH / r.leafW);
  c.getContext('2d').drawImage(img, W * x0, H * y0, W * (x1 - x0), H * (1 - y0) - 1, 0, 0, c.width, c.height);
  return c;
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
  const R = C.rules, leaves = +p.leaves || 1, classic = p.col !== 'H';
  const w = +p.w, h = +p.h, wall = Math.max(40, +p.wall);
  const inward = p.swing === 'ichkari';
  const openSide = inward ? -1 : 1;                    // eshik qaysi tomonga ochiladi (z belgisi)
  const T = mm(wall), faceZ = openSide * T / 2;        // korobka shu yuzaga tekis turadi

  // ---- sahna ----
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  host.innerHTML = ''; host.append(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#d9d2c7');
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;

  const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 30);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.enablePan = false;
  controls.target.set(0, 1.2, 0);
  controls.minDistance = 1.0; controls.maxDistance = 3.3;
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
  const mFrame = wood(color, -0.1), mEdge = wood(color, -0.2);
  const mNal = wood(color, -0.04, THREE.DoubleSide), mNalDark = wood(color, -0.22, THREE.DoubleSide);
  const mDobor = wood(color, 0.04);
  const mGold = std({ color: '#c9a24a', metalness: 1, roughness: 0.3 });
  const mMetal = p.col === 'H' ? std({ color: '#d9d9d9', metalness: 1, roughness: 0.25 }) : mGold;
  const mWhite = std({ color: '#f5f2ec', roughness: 0.6 });
  // koridor va xona devorlari har xil rangda
  const mWallC = std({ color: '#e9dfcf', roughness: 0.95 }), mWallR = std({ color: '#dfe5e0', roughness: 0.95 });
  const mCeil = std({ color: '#f7f5f1', roughness: 1 });
  const mJamb = std({ color: '#ece6dc', roughness: 0.95 });
  const floorTex = tex(parquetCanvas('#b8875a'), ROOM_W / 1.6, ROOM_D * 2 / 1.6);
  const mFloor = std({ color: '#ffffff', map: floorTex, roughness: 0.45 });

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

  // Eshik turgan devor: proyom atrofida 3 bo'lak; koridor tomoni (+z) va xona tomoni (−z) har xil rangda
  const wallMats = [mJamb, mJamb, mJamb, mJamb, mWallC, mWallR];
  const side = (ROOM_W - mm(w)) / 2;
  const wb = (wx, hy, x, y) => { const m = new THREE.Mesh(new THREE.BoxGeometry(wx, hy, T), wallMats); m.position.set(x, y, 0); m.receiveShadow = m.castShadow = true; scene.add(m); };
  wb(side, CEIL, -mm(w) / 2 - side / 2, CEIL / 2);
  wb(side, CEIL, mm(w) / 2 + side / 2, CEIL / 2);
  wb(mm(w), CEIL - mm(h), 0, mm(h) + (CEIL - mm(h)) / 2);
  // yon va orqa devorlar (har ikki xonada)
  [1, -1].forEach(s => {
    const mW = s > 0 ? mWallC : mWallR, zc = s * (T / 2 + ROOM_D / 2);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_W, CEIL), mW);
    back.position.set(0, CEIL / 2, s * (T / 2 + ROOM_D)); back.rotation.y = s > 0 ? Math.PI : 0; back.receiveShadow = true; scene.add(back);
    [-1, 1].forEach(k => {
      const sw = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_D, CEIL), mW);
      sw.position.set(k * ROOM_W / 2, CEIL / 2, zc); sw.rotation.y = -k * Math.PI / 2; sw.receiveShadow = true; scene.add(sw);
      box(0.015, 0.08, ROOM_D, mWhite, k * (ROOM_W / 2 - 0.0075), 0.04, zc);                       // plintus (yon)
    });
    box(ROOM_W, 0.08, 0.015, mWhite, 0, 0.04, s * (T / 2 + ROOM_D - 0.0075));                          // plintus (orqa)
    // eshik devoridagi plintus (proyomgacha)
    [-1, 1].forEach(k => box(side - 0.09, 0.08, 0.015, mWhite, k * (ROOM_W / 2 - (side - 0.09) / 2), 0.04, s * (T / 2 + 0.0075)));
    // shift karnizi (galtel)
    [-1, 1].forEach(k => box(0.04, 0.05, ROOM_D, mWhite, k * (ROOM_W / 2 - 0.02), CEIL - 0.025, zc));
    box(ROOM_W, 0.05, 0.04, mWhite, 0, CEIL - 0.025, s * (T / 2 + ROOM_D - 0.02));
  });

  // ---- yorug'lik ----
  scene.add(new THREE.HemisphereLight('#fffaf0', '#8a7560', 0.55));
  const lamp = (x, z, inten) => {
    const l = new THREE.SpotLight('#fff1dc', inten, 9, 1.15, 0.6, 1.6);
    l.position.set(x, CEIL - 0.06, z); l.target.position.set(x * 0.4, 0, z * 0.35);
    l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -0.0006; l.shadow.normalBias = 0.02;
    scene.add(l, l.target);
    const pt = new THREE.PointLight('#ffe9cc', inten * 0.18, 6, 1.5); pt.position.set(x, CEIL - 0.4, z); scene.add(pt);
  };
  lamp(0.2, 1.9, 22);       // koridor
  lamp(-0.3, -2.0, 20);     // xona
  // deraza yorug'ligi (xonada)
  const win = new THREE.DirectionalLight('#eaf4ff', 0.9); win.position.set(4, 2.4, -2.2); win.target.position.set(0, 0.6, -1.2);
  scene.add(win, win.target);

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
  const nw = mm(Math.min(160, Math.max(60, nalWmm))), nt = 0.02, ov = mm(R.nalichnikOverlap);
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
      if (p.col === 'S') box(KW - 0.06, 0.008, 0.003, mGold, 0, y0 + 0.0375, zf + s * (nt + 0.0075));
      const crown = [[0, 0], [0.02, 0], [0.024, 0.012], [0.036, 0.022], [0.05, 0.03], [0.05, 0.05], [0, 0.05]].map(([a, b]) => [a, b]);
      scene.add(profileMesh(crown, KW + 0.04, (u, v, t) => [-(KW + 0.04) / 2 + t, y0 + 0.075 + v, zf + s * (nt + 0.006 + u)], mNal));
      box(KW + 0.12, 0.018, nt + 0.07, mNalDark, 0, y0 + 0.075 + 0.05 + 0.009, zf + s * (nt + 0.07) / 2);
    }
  });

  // ---- polotno(lar) ----
  // Katalogdagi bir tabaqali model: polotno yuzasi o'sha modelning fotosuratidan (chizmadagi bilan bir xil)
  let photo = false;
  let face = leaves === 1 && (window.MADEIRA_MODELS || []).some(m => m[0] === p.model) ? await photoFace(p.model, p.col, r).catch(() => null) : null;
  photo = !!face;
  if (!face) {
    face = await svgToCanvas(D.leafSvg(p, r), 640);
    const fg = face.getContext('2d');
    fg.globalCompositeOperation = 'multiply'; fg.globalAlpha = 0.9;
    fg.drawImage(grainCanvas(256, 1024, 3), 0, 0, face.width, face.height);
    fg.globalCompositeOperation = 'source-over'; fg.globalAlpha = 1;
  }
  const faceTex = tex(face);
  const faceBack = tex(face, -1, 1); faceBack.offset.x = 1;
  const mFace = std({ map: faceTex, bumpMap: faceTex, bumpScale: 1.2, roughness: 0.45 });
  const mFaceB = std({ map: faceBack, bumpMap: faceBack, bumpScale: 1.2, roughness: 0.45 });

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
    const mats = [mEdge, mEdge, mEdge, mEdge, openSide > 0 ? mFace : mFaceB, openSide > 0 ? mFaceB : mFace];
    const leaf = add(new THREE.BoxGeometry(lw, lh, lt), mats, dirX * lw / 2, ly + lh / 2, leafZ, pivot);
    doorPick.push(leaf);
    [0.1, 0.5, 0.88].forEach(t => add(new THREE.CylinderGeometry(0.007, 0.007, 0.1, 16), mMetal, 0, ly + lh * t, 0.002 * openSide, pivot));
    const hx = dirX * (lw - 0.065);
    if (!photo) [1, -1].forEach(s => {   // fotoda ruchka allaqachon bor
      const zf = leafZ + s * lt / 2;
      const part = (geo, x, y, z, rot) => { const m = add(geo, mMetal, x, y, z, pivot); if (rot) m.rotation.set(...rot); doorPick.push(m); return m; };
      part(new THREE.CylinderGeometry(0.026, 0.026, 0.008, 32), hx, 1.0, zf + s * 0.004, [Math.PI / 2, 0, 0]);
      part(new THREE.CylinderGeometry(0.008, 0.008, 0.05, 16), hx, 1.0, zf + s * 0.03, [Math.PI / 2, 0, 0]);
      part(new THREE.CapsuleGeometry(0.009, 0.11, 6, 16), hx - dirX * 0.055, 1.0, zf + s * 0.055, [0, 0, Math.PI / 2]);
      part(new THREE.CylinderGeometry(0.016, 0.016, 0.006, 24), hx, 0.92, zf + s * 0.003, [Math.PI / 2, 0, 0]);
    });
    leavesArr.push({ pivot, sign: -openSide * dirX });
  }

  // ================= JIHOZLAR =================
  const mat = (c, o = {}) => std({ color: c, roughness: 0.7, ...o });
  const doorHalf = outer + 0.25;                        // eshik atrofida bo'sh joy
  // ---- koridor (+z): gilam yo'lak, konsol stol, ko'zgu, gul, kiyim ilgich ----
  {
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.2), std({ map: tex(rugCanvas('#7d2b2b', '#d8b46a', '#f1e6cf')), roughness: 0.95 }));
    rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.004, T / 2 + 1.5); rug.receiveShadow = true; scene.add(rug);
    // konsol stol (eshikdan chapda devor yonida)
    const cx = -Math.max(doorHalf + 0.55, 1.15), cz = T / 2 + 0.2;
    const mTable = wood('#5a3a24', 0);
    box(1.0, 0.035, 0.34, mTable, cx, 0.8, cz);
    [-0.46, 0.46].forEach(dx => [-0.14, 0.14].forEach(dz => box(0.035, 0.78, 0.035, mTable, cx + dx, 0.39, cz + dz)));
    box(0.92, 0.12, 0.3, mTable, cx, 0.72, cz);
    // ko'zgu
    box(0.7, 0.95, 0.025, mGold, cx, 1.55, T / 2 + 0.0125);
    add(new THREE.PlaneGeometry(0.62, 0.87), std({ color: '#eef3f5', metalness: 0.9, roughness: 0.12 }), cx, 1.55, T / 2 + 0.027);
    // vaza va gullar
    add(new THREE.CylinderGeometry(0.06, 0.045, 0.2, 24), mat('#2f5d62', { roughness: 0.25 }), cx + 0.3, 0.92, cz);
    const leafM = mat('#4f7f3a');
    for (let i = 0; i < 7; i++) add(new THREE.SphereGeometry(0.05 + (i % 3) * 0.012, 12, 10), leafM, cx + 0.3 + Math.sin(i * 2.1) * 0.06, 1.08 + (i % 3) * 0.05, cz + Math.cos(i * 2.1) * 0.05);
    // katta gul tuvakda (o'ng tomonda)
    const px = Math.max(doorHalf + 0.35, 0.95), pz = T / 2 + 0.35;
    add(new THREE.CylinderGeometry(0.17, 0.13, 0.38, 28), mat('#e7e1d6', { roughness: 0.5 }), px, 0.19, pz);
    for (let i = 0; i < 14; i++) {
      const a = i * 2.4, rr = 0.07 + (i % 4) * 0.035, hh = 0.5 + (i % 5) * 0.14;
      add(new THREE.SphereGeometry(0.1 - (i % 3) * 0.015, 12, 10), mat(i % 2 ? '#3d6b2e' : '#5b8c40'), px + Math.cos(a) * rr, hh, pz + Math.sin(a) * rr);
    }
    // shiftdagi chiroq
    add(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 40), std({ color: '#fffdf6', emissive: '#fff3d8', emissiveIntensity: 1.2 }), 0.2, CEIL - 0.02, 1.9);
  }
  // ---- xona (−z): eshik devori yonida komod va rasm, chap devorda divan, o'ngda deraza, torsher ----
  {
    const zW = -T / 2;                                            // xona tomonidagi devor yuzasi
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.7), std({ map: tex(rugCanvas('#c9b79a', '#6a4a3a', '#8e2f2f')), roughness: 0.95 }));
    rug.rotation.x = -Math.PI / 2; rug.position.set(-0.3, 0.004, zW - 1.9); rug.receiveShadow = true; scene.add(rug);
    // komod (eshikdan chapda) + stol chirog'i + kitoblar
    const kx = -Math.max(doorHalf + 0.6, 1.2), kz = zW - 0.25, mK = wood('#3e2a1e', 0);
    box(1.1, 0.8, 0.45, mK, kx, 0.42, kz);
    [0.22, 0.5].forEach(y => box(1.04, 0.006, 0.01, mGold, kx, y, kz - 0.228));
    [-1, 1].forEach(k => box(0.05, 0.04, 0.05, mK, kx + k * 0.5, 0.02, kz));
    add(new THREE.CylinderGeometry(0.07, 0.09, 0.28, 24), mat('#b9a27c', { roughness: 0.4 }), kx - 0.35, 0.96, kz);
    add(new THREE.CylinderGeometry(0.11, 0.17, 0.2, 28, 1, true), std({ color: '#f6efe2', emissive: '#ffdcaa', emissiveIntensity: 0.7, side: THREE.DoubleSide }), kx - 0.35, 1.2, kz);
    ['#7a2e2e', '#2f4a63', '#c79a4b', '#3e5c3a'].forEach((c, i) => box(0.04, 0.24 - i * 0.02, 0.17, mat(c), kx + 0.15 + i * 0.045, 0.94 - i * 0.01, kz));
    const kl = new THREE.PointLight('#ffd9a0', 1.6, 3, 1.6); kl.position.set(kx - 0.35, 1.25, kz - 0.1); scene.add(kl);
    // rasm komod ustida
    box(0.9, 0.66, 0.03, mGold, kx, 1.72, zW - 0.016);
    add(new THREE.PlaneGeometry(0.82, 0.58), std({ map: tex(paintingCanvas()), roughness: 0.8 }), kx, 1.72, zW - 0.032).rotation.y = Math.PI;
    // divan (chap devorda, xona o'rtasiga qarab)
    const dx = -ROOM_W / 2 + 0.47, dz = zW - 2.1, mS = mat('#4b5d73', { roughness: 0.9 }), mS2 = mat('#56697f', { roughness: 0.9 });
    box(0.9, 0.42, 2.0, mS, dx, 0.21, dz);
    box(0.2, 0.45, 2.0, mS, dx - 0.35, 0.62, dz);
    [-1, 1].forEach(k => box(0.9, 0.6, 0.18, mS, dx, 0.3, dz + k * 0.95));
    [-0.43, 0.43].forEach(o => box(0.7, 0.12, 0.84, mS2, dx + 0.08, 0.48, dz + o));
    box(0.14, 0.38, 0.42, mat('#c79a4b', { roughness: 0.9 }), dx - 0.2, 0.68, dz + 0.5);
    // jurnal stoli
    const mT = wood('#3e2a1e', 0), tx = dx + 1.05;
    box(0.55, 0.04, 1.0, mT, tx, 0.42, dz);
    [-0.22, 0.22].forEach(ox => [-0.45, 0.45].forEach(oz => box(0.04, 0.4, 0.04, mT, tx + ox, 0.2, dz + oz)));
    add(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 20), mat('#f2f2f2', { roughness: 0.3 }), tx, 0.49, dz - 0.2);
    // deraza (o'ng devorda)
    const wx = ROOM_W / 2 - 0.01, wz = zW - 2.1;
    const skyT = tex(skyCanvas());
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.5), std({ map: skyT, emissive: '#ffffff', emissiveMap: skyT, emissiveIntensity: 0.9 }));
    sky.position.set(wx - 0.005, 1.55, wz); sky.rotation.y = -Math.PI / 2; scene.add(sky);
    [[1.52, 0.06, 0, 2.33], [1.52, 0.06, 0, 0.77], [0.06, 1.6, -0.73, 1.55], [0.06, 1.6, 0.73, 1.55], [0.04, 1.5, 0, 1.55]].forEach(([a, b, oz, y]) => box(0.06, b, a, mWhite, wx - 0.03, y, wz + oz));
    box(0.22, 0.04, 1.6, mWhite, wx - 0.11, 0.76, wz);
    [-1, 1].forEach(k => box(0.05, 2.3, 0.35, mat('#efe6d4', { roughness: 1 }), wx - 0.12, 1.5, wz + k * 0.95));
    // torsher (eshikdan o'ngda)
    const lx = Math.max(doorHalf + 0.45, 1.05), lz = zW - 0.35;
    add(new THREE.CylinderGeometry(0.15, 0.15, 0.02, 32), mGold, lx, 0.01, lz);
    add(new THREE.CylinderGeometry(0.012, 0.012, 1.5, 12), mGold, lx, 0.76, lz);
    add(new THREE.CylinderGeometry(0.16, 0.24, 0.3, 32, 1, true), std({ color: '#f3ead8', emissive: '#ffdca8', emissiveIntensity: 0.6, side: THREE.DoubleSide }), lx, 1.6, lz);
    const tl = new THREE.PointLight('#ffd9a0', 2.2, 3.5, 1.6); tl.position.set(lx, 1.5, lz); scene.add(tl);
    // qandil
    add(new THREE.CylinderGeometry(0.005, 0.005, 0.5, 8), mGold, -0.3, CEIL - 0.25, zW - 2.0);
    add(new THREE.SphereGeometry(0.16, 24, 16), std({ color: '#fffaf0', emissive: '#fff0d0', emissiveIntensity: 1.1 }), -0.3, CEIL - 0.55, zW - 2.0);
  }

  // ================= kamera, eshikni ochish, chizish =================
  let curSide = 1;
  const view = sideZ => {
    curSide = sideZ;
    const base = sideZ > 0 ? 0 : Math.PI;
    controls.minAzimuthAngle = base - 0.7; controls.maxAzimuthAngle = base + 0.7;
    const dist = Math.min(3.2, Math.max(2.3, (mm(r.nalH) / 2 + 0.35) / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / Math.min(1, camera.aspect * 1.3)));
    const a = 0.3 * sideZ;
    camera.position.set(Math.sin(base + a) * dist, 1.45, Math.cos(base + a) * dist);
    controls.update();
  };
  function resize() {
    const W = host.clientWidth, H = host.clientHeight || 500;
    renderer.setSize(W, H, false); renderer.domElement.style.width = '100%'; renderer.domElement.style.height = '100%';
    camera.aspect = W / H; camera.updateProjectionMatrix();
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
