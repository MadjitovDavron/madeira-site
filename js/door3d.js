// Eshikning 3D ko'rinishi (three.js). Konfiguratordagi o'lchamlardan quriladi:
// devor proyomi, korobka, polotno (chizmadagi naqsh bilan), nalichnik, dobor, naveslar va ruchka.
// Birliklar: 1 = 1 metr. x — devor bo'ylab, y — yuqoriga, z — devorga tik (z>0 — koridor tomoni).
import * as THREE from './vendor/three/three.module.min.js';
import { OrbitControls } from './vendor/three/OrbitControls.js';
import { RoomEnvironment } from './vendor/three/RoomEnvironment.js';

const C = window.MADEIRA_CONFIG, D = window.MadeiraDoor;
const mm = v => v / 1000;

// Yog'och tolasi (kanvasda chiziladi), rang bilan ko'paytiriladi
function grainCanvas(w = 256, h = 1024) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 140; i++) {
    const x = Math.random() * w, a = 0.04 + Math.random() * 0.08;
    g.strokeStyle = `rgba(60,35,15,${a})`; g.lineWidth = 0.6 + Math.random() * 2.2;
    g.beginPath(); g.moveTo(x, 0);
    for (let y = 0; y <= h; y += 32) g.lineTo(x + Math.sin(y / 90 + i) * 3 + Math.sin(y / 23 + i * 2) * 1.2, y);
    g.stroke();
  }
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

export async function show(host, p, r) {
  const color = (C.colors.find(c => c.id === p.color) || C.colors[0]).hex;
  const R = C.rules, leaves = +p.leaves || 1;
  const w = +p.w, h = +p.h, wall = Math.max(40, +p.wall);
  const inward = p.swing === 'ichkari';
  const openSide = inward ? -1 : 1;                    // eshik qaysi tomonga ochiladi (z belgisi)
  const faceZ = openSide * mm(wall) / 2;               // korobka shu yuzaga tekis turadi

  // ---- sahna ----
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  host.innerHTML = ''; host.append(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#ece6dd');
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(38, 1, 0.05, 50);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.target.set(0, mm(r.nalH) / 2 + 0.03, 0);
  controls.minDistance = 1.2; controls.maxDistance = 8; controls.maxPolarAngle = Math.PI * 0.53;
  controls.enablePan = false;

  scene.add(new THREE.HemisphereLight('#ffffff', '#b8a898', 0.9));
  const sun = new THREE.DirectionalLight('#fff4e6', 1.6);
  sun.position.set(1.6, 3.2, 2.6 * openSide || 2.6); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -2.5, right: 2.5, top: 3.5, bottom: -0.5, near: 0.5, far: 10 });
  scene.add(sun);
  const back = new THREE.DirectionalLight('#ffffff', 0.7); back.position.set(-1.5, 2.5, -2.6 * openSide); scene.add(back);

  // ---- materiallar ----
  const tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const grain = tex(grainCanvas()); grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
  const wood = (hex, k = 0) => new THREE.MeshStandardMaterial({ color: k ? D.shade(hex, k) : hex, map: grain, roughness: 0.55, metalness: 0 });
  const mFrame = wood(color, -0.12), mNal = wood(color, -0.05), mEdge = wood(color, -0.2);
  const mDobor = wood(color, 0.04);
  const mWall = new THREE.MeshStandardMaterial({ color: '#f4f1ec', roughness: 0.95 });
  const mJamb = new THREE.MeshStandardMaterial({ color: '#e7e2da', roughness: 0.95 });
  const mFloor = new THREE.MeshStandardMaterial({ color: '#cdb89a', roughness: 0.8 });
  const mMetal = new THREE.MeshStandardMaterial({ color: p.col === 'H' ? '#d9d9d9' : '#c9a24a', metalness: 1, roughness: 0.28 });

  // Polotno yuzasi: chizmadagi naqsh + yog'och tolasi; bo'rtma (bump) ham shu rasmdan
  const face = await svgToCanvas(D.leafSvg(p, r), 640);
  const fg = face.getContext('2d');
  fg.globalCompositeOperation = 'multiply'; fg.globalAlpha = 0.9;
  fg.drawImage(grainCanvas(256, 1024), 0, 0, face.width, face.height);
  fg.globalCompositeOperation = 'source-over'; fg.globalAlpha = 1;
  const faceTex = tex(face);
  const faceBack = faceTex.clone(); faceBack.wrapS = THREE.RepeatWrapping; faceBack.repeat.x = -1; faceBack.offset.x = 1; faceBack.needsUpdate = true;
  const mFace = new THREE.MeshStandardMaterial({ map: faceTex, bumpMap: faceTex, bumpScale: 1.2, roughness: 0.5 });
  const mFaceB = new THREE.MeshStandardMaterial({ map: faceBack, bumpMap: faceBack, bumpScale: 1.2, roughness: 0.5 });

  const box = (wx, hy, dz, mat, x, y, z, parent = scene) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(wx, hy, dz), mat);
    m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
  };

  // ---- devor (proyom atrofida) va pol ----
  const WW = Math.max(4.5, mm(r.nalW) + 2.4), WH = Math.max(2.8, mm(h) + 0.5), T = mm(wall);
  const side = (WW - mm(w)) / 2;
  box(side, WH, T, mWall, -mm(w) / 2 - side / 2, WH / 2, 0);
  box(side, WH, T, mWall, mm(w) / 2 + side / 2, WH / 2, 0);
  box(mm(w), WH - mm(h), T, mWall, 0, mm(h) + (WH - mm(h)) / 2, 0);
  // proyom ichki yuzalari (montaj zazori ko'rinmasin)
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(WW + 4, 10), mFloor);
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  // plintus
  [-1, 1].forEach(s => [-1, 1].forEach(k => box(side - 0.02, 0.07, 0.012, mJamb, k * (mm(w) / 2 + side / 2 + 0.01), 0.035, s * (T / 2 + 0.006))));

  // ---- korobka ----
  const fW = mm(r.frameW), fH = mm(r.frameH), fw = mm(R.frameWidth), fd = mm(R.frameDepth);
  const fz = faceZ - openSide * fd / 2;                 // korobka markazi (z)
  box(fw, fH, fd, mFrame, -fW / 2 + fw / 2, fH / 2, fz);
  box(fw, fH, fd, mFrame, fW / 2 - fw / 2, fH / 2, fz);
  box(fW, fw, fd, mFrame, 0, fH - fw / 2, fz);
  // chetvert (polotno tiraladigan tirgak)
  const stop = 0.012, sz = faceZ - openSide * (0.04 + stop / 2);
  box(stop, fH - fw, stop, mFrame, -fW / 2 + fw + stop / 2, (fH - fw) / 2, sz);
  box(stop, fH - fw, stop, mFrame, fW / 2 - fw - stop / 2, (fH - fw) / 2, sz);
  box(fW - 2 * fw, stop, stop, mFrame, 0, fH - fw - stop / 2, sz);
  // montaj zazori: devorning proyomdagi yuzasi
  const gap = mm(R.mountGap), restT = T - fd;
  const jz = -openSide * fd / 2;                         // korobkadan qolgan devor qismi markazi
  if (restT > 0.002) {
    const mJ = p.dobor && r.dobor > 0 ? mDobor : mJamb, dt = p.dobor && r.dobor > 0 ? 0.01 : 0.002;
    box(dt, fH, restT, mJ, -fW / 2 + dt / 2, fH / 2, jz);
    box(dt, fH, restT, mJ, fW / 2 - dt / 2, fH / 2, jz);
    box(fW, dt, restT, mJ, 0, fH - dt / 2, jz);
  }
  box(gap, fH, T, mJamb, -mm(w) / 2 + gap / 2, fH / 2, 0);
  box(gap, fH, T, mJamb, mm(w) / 2 - gap / 2, fH / 2, 0);
  box(mm(w), gap + 0.001, T, mJamb, 0, fH + gap / 2, 0);

  // ---- nalichnik ----
  const nW = mm(R.nalichnikWidth), nT = 0.012, nalW = mm(r.nalW), nalH = mm(r.nalH);
  const nalSides = +p.nal === 2 ? [1, -1] : +p.nal === 1 ? [1] : [];
  nalSides.forEach(s => {
    const z = s * (T / 2 + nT / 2);
    box(nW, nalH, nT, mNal, -nalW / 2 + nW / 2, nalH / 2, z);
    box(nW, nalH, nT, mNal, nalW / 2 - nW / 2, nalH / 2, z);
    box(nalW, nW, nT, mNal, 0, nalH - nW / 2, z);
    // qirra (fasaka) — ichki chetidagi ingichka bo'rtma
    box(0.006, nalH - nW, 0.004, mEdge, -nalW / 2 + nW - 0.003, (nalH - nW) / 2, z + s * nT / 2);
    box(0.006, nalH - nW, 0.004, mEdge, nalW / 2 - nW + 0.003, (nalH - nW) / 2, z + s * nT / 2);
  });

  // ---- polotno(lar) ----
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
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(lw, lh, lt), mats);
    leaf.position.set(dirX * lw / 2, ly + lh / 2, leafZ); leaf.castShadow = leaf.receiveShadow = true; pivot.add(leaf);
    // naveslar
    [0.12, 0.5, 0.86].slice(0, leaves === 2 || lh < 2.1 ? 3 : 3).forEach(t => {
      const n = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.1, 16), mMetal);
      n.position.set(0, ly + lh * t, 0.002 * openSide); n.castShadow = true; pivot.add(n);
    });
    // ruchka (ikki tomonda)
    const hx = dirX * (lw - 0.065);
    [1, -1].forEach(s => {
      const zf = leafZ + s * lt / 2;
      const ros = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.008, 32), mMetal);
      ros.rotation.x = Math.PI / 2; ros.position.set(hx, 1.0, zf + s * 0.004); pivot.add(ros);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.05, 16), mMetal);
      neck.rotation.x = Math.PI / 2; neck.position.set(hx, 1.0, zf + s * 0.03); pivot.add(neck);
      const lever = new THREE.Mesh(new THREE.CapsuleGeometry(0.009, 0.11, 6, 16), mMetal);
      lever.rotation.z = Math.PI / 2; lever.position.set(hx - dirX * 0.055, 1.0, zf + s * 0.055); lever.castShadow = true; pivot.add(lever);
      const key = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.006, 24), mMetal);
      key.rotation.x = Math.PI / 2; key.position.set(hx, 0.92, zf + s * 0.003); pivot.add(key);
    });
    leavesArr.push({ pivot, sign: -openSide * dirX });
  }

  // ---- kamera, o'lcham, animatsiya ----
  // butun eshik (nalichnik bilan) kadrga sig'adigan masofa
  let curSide = 1;
  const view = sideZ => {
    curSide = sideZ;
    const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const dist = Math.max((mm(r.nalH) / 2 + 0.3) / t, (mm(r.nalW) / 2 + 0.45) / (t * camera.aspect)) + 0.2;
    const a = 0.32;   // biroz qiyalab qaraymiz
    camera.position.set(Math.sin(a) * dist * sideZ, mm(r.nalH) / 2 + 0.35, Math.cos(a) * dist * sideZ);
    controls.update();
  };
  function resize() {
    const W = host.clientWidth, H = host.clientHeight || 500;
    renderer.setSize(W, H, false); renderer.domElement.style.width = '100%'; renderer.domElement.style.height = '100%';
    camera.aspect = W / H; camera.updateProjectionMatrix();
  }
  resize(); view(1);
  const ro = new ResizeObserver(resize); ro.observe(host);

  let target = 0, angle = 0, raf = 0;
  function frame() {
    raf = requestAnimationFrame(frame);
    angle += (target - angle) * 0.08;
    leavesArr.forEach(l => { l.pivot.rotation.y = l.sign * angle; });
    controls.update();
    renderer.render(scene, camera);
  }
  frame();
  if (/[?&]debug3d/.test(location.search)) window.__d3 = { renderer, scene, camera, controls, leavesArr, snap() { controls.update(); renderer.render(scene, camera); return renderer.domElement.toDataURL('image/png'); } };

  return {
    toggle() { target = target ? 0 : THREE.MathUtils.degToRad(82); return !!target; },
    front() { view(1); }, back() { view(-1); },
    dispose() {
      cancelAnimationFrame(raf); ro.disconnect(); controls.dispose();
      scene.traverse(o => { if (o.geometry) o.geometry.dispose(); });
      [grain, faceTex, faceBack].forEach(t => t.dispose());
      pmrem.dispose(); renderer.dispose(); host.innerHTML = '';
    }
  };
}
