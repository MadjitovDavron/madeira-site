// spec-preview.html?mode=3d&m=CODE (yoki &models=A,B) — faqat polotno: to'g'ridan, 3/4 burchakdan va orqadan.
// &color=oq &glass=0|1 &h=520 (katak balandligi)
import * as THREE from '../js/vendor/three/three.module.min.js';
import { RoomEnvironment } from '../js/vendor/three/RoomEnvironment.js';
import { buildSpec } from '../js/door3d-models.js?v=2';

export async function run(codes, Q) {
  const H = +Q.get('h') || 520, Wc = Math.round(H * 0.5), views = [[0, 'old'], [0.6, '3/4'], [Math.PI, 'orqa']];
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(Wc, H);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#e9e4dc');
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.35;
  scene.add(new THREE.HemisphereLight('#fff4e6', '#7a6450', 0.5));
  const key = new THREE.DirectionalLight('#fff1e0', 1.6); key.position.set(-1.2, 2.2, 2.5); key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -1.2, right: 1.2, top: 1.3, bottom: -1.3, near: 0.5, far: 8 }); key.shadow.bias = -0.0004;
  scene.add(key);
  const back = new THREE.DirectionalLight('#fff1e0', 0.8); back.position.set(1.2, 1.5, -2.5); scene.add(back);
  const cam = new THREE.PerspectiveCamera(22, Wc / H, 0.1, 20);
  const textures = [];
  const tex = (c, rx = 1, ry = 1) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); textures.push(t); return t; };
  const out = document.getElementById('grid');
  for (const code of codes) {
    const spec = window.DoorSpec.get(code), cell = document.createElement('div'); cell.className = 'cell';
    cell.innerHTML = `<h3>${code} <small>${spec ? '3D' : '<span class="no">spec yo\'q</span>'}</small></h3><div class="row"></div>`;
    out.append(cell);
    if (!spec) continue;
    const glass = Q.get('glass') == null ? (window.MADEIRA_GLASS && MADEIRA_GLASS.has(code)) || spec.items.some(i => i.t === 'glass') : Q.get('glass') === '1';
    let g;
    try { g = buildSpec(spec, { W: 0.8, H: 2.0, T: 0.04, glass, color: Q.get('color') || spec.c || 'yongoq', tex }); }
    catch (e) { cell.querySelector('.row').innerHTML = `<div style="color:red">XATO: ${e.message}</div>`; console.error(e); continue; }
    g.position.y = 1.0; scene.add(g);
    const tris = (() => { let n = 0, d = 0; g.traverse(o => { if (o.isMesh) { d++; n += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; } }); return `${d} mesh, ${Math.round(n / 1000)}k uchb.`; })();
    cell.querySelector('small').textContent = '3D · ' + tris;
    for (const [a, label] of views) {
      const d = 5.6;
      cam.position.set(Math.sin(a) * d, 1.0, Math.cos(a) * d); cam.lookAt(0, 1.0, 0);
      key.position.set(Math.sin(a - 0.5) * 2.6, 2.2, Math.cos(a - 0.5) * 2.6);
      renderer.render(scene, cam);
      const c = document.createElement('canvas'); c.width = Wc; c.height = H; c.getContext('2d').drawImage(renderer.domElement, 0, 0);
      const col = document.createElement('div'); col.className = 'col'; col.append(c); col.insertAdjacentHTML('beforeend', `<span>${label}</span>`);
      cell.querySelector('.row').append(col);
    }
    scene.remove(g);
    g.traverse(o => { if (o.isMesh) o.geometry.dispose(); });
  }
  textures.forEach(t => t.dispose());
}
