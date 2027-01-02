// Scène 3D de la page Télécharger : télé, ordinateur et téléphone modélisés en three.js, écrans = vraies captures de l'application
// (public/telecharger/ecrans). `npm run build` écrit public/telecharger/scene.js.
import {
  ACESFilmicToneMapping, Box3, BoxGeometry, CanvasTexture, Color, CylinderGeometry, DirectionalLight, ExtrudeGeometry, Group, InstancedMesh,
  LinearFilter, LinearMipmapLinearFilter, MathUtils, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PerspectiveCamera,
  PlaneGeometry, PMREMGenerator, Scene, ShaderMaterial, Shape, ShapeGeometry, SRGBColorSpace, TextureLoader, Vector3, WebGLRenderer,
} from 'three';

const BASE = './telecharger/ecrans/';
const PI = Math.PI;

// ---------- formes ----------
function rrect(w, h, r) {
  const s = new Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -PI / 2, 0);
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, PI / 2);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, PI / 2, PI);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, PI, PI * 1.5);
  return s;
}
// Dalle à coins arrondis et arêtes biseautées, centrée ; d = épaisseur totale.
function slab(w, h, d, r, bevel, material) {
  const g = new ExtrudeGeometry(rrect(w - bevel * 2, h - bevel * 2, Math.max(0.002, r - bevel)), { depth: d - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 5, curveSegments: 24 });
  g.translate(0, 0, -(d - bevel * 2) / 2);
  return new Mesh(g, material);
}
const flat = (w, h, r, material) => new Mesh(new ShapeGeometry(rrect(w, h, r), 24), material);
const put = (mesh, x, y, z, parent) => { mesh.position.set(x, y, z); parent.add(mesh); return mesh; };

// ---------- matières ----------
const metal = (color, roughness = 0.32) => new MeshPhysicalMaterial({ color, metalness: 0.92, roughness, clearcoat: 0.3, clearcoatRoughness: 0.3 });
const M = {
  graphite: metal(0x2a2d34, 0.3),
  titane: metal(0x777b86, 0.26),
  alu: metal(0xa9adb8, 0.38),
  aluSombre: metal(0x7d818c, 0.42),
  verre: new MeshPhysicalMaterial({ color: 0x030304, metalness: 0, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.08 }),
  touche: new MeshStandardMaterial({ color: 0x121318, roughness: 0.55, metalness: 0.2 }),
  creux: new MeshStandardMaterial({ color: 0x0c0d11, roughness: 0.7 }),
};

// ---------- écrans ----------
const VERT = 'varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv = uv; vec4 p = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = -p.xyz; gl_Position = projectionMatrix * p; }';
const FRAG = `uniform sampler2D mapA; uniform sampler2D mapB; uniform float mixv; uniform float dim; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
void main(){
  vec2 uv = vUv;
  vec3 a = texture2D(mapA, uv, -0.45).rgb;
  vec3 b = texture2D(mapB, uv, -0.45).rgb;
  float pos = uv.x * 0.9 + (1.0 - uv.y) * 0.1;
  float k = mixv >= 1.0 ? 1.0 : smoothstep(mixv * 1.04 - 0.02, mixv * 1.04 - 0.045, pos);
  vec3 col = mix(a, b, k);
  col += vec3(0.05) * smoothstep(0.006, 0.0, abs(pos - (mixv * 1.04 - 0.032))) * step(mixv, 0.999);
  vec3 n = normalize(vN), v = normalize(vV);
  float band = vUv.x * 0.75 + vUv.y * 0.55 - 0.62 - n.x * 1.6 + v.x * 0.9;
  col += vec3(0.032) * smoothstep(0.32, 0.0, abs(band)) * smoothstep(0.0, 0.5, vUv.y);
  gl_FragColor = vec4(col * dim, 1.0);
  #include <colorspace_fragment>
}`;
function screenMesh(w, h, r) {
  const g = new ShapeGeometry(rrect(w, h, r), 24);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  const m = new ShaderMaterial({ uniforms: { mapA: { value: null }, mapB: { value: null }, mixv: { value: 1 }, dim: { value: 1 } }, vertexShader: VERT, fragmentShader: FRAG });
  return new Mesh(g, m);
}

// ---------- appareils ----------
// Chaque appareil : un groupe posé au sol (y = 0 en bas), face vers +z.
function makeTv() {
  const g = new Group(), w = 3.9, h = w * 9 / 16, y = 0.34 + h / 2;
  put(slab(w + 0.06, h + 0.075, 0.07, 0.035, 0.012, M.graphite), 0, y - 0.008, 0, g);
  put(flat(w + 0.035, h + 0.035, 0.022, M.verre), 0, y, 0.0362, g);
  const screen = put(screenMesh(w, h, 0.008), 0, y, 0.0372, g);
  put(slab(w - 0.9, h - 0.6, 0.09, 0.1, 0.03, M.graphite), 0, y - 0.12, -0.07, g);
  put(slab(0.3, 0.52, 0.05, 0.02, 0.008, M.alu), 0, 0.27, -0.12, g);
  const foot = put(slab(1.35, 0.46, 0.028, 0.08, 0.008, M.alu), 0, 0.016, -0.02, g);
  foot.rotation.x = -PI / 2;
  return { group: g, screen };
}
function makeLaptop() {
  const g = new Group(), W = 2.72, D = 1.82, T = 0.075;
  const base = put(slab(W, D, T, 0.11, 0.022, M.alu), 0, T / 2, 0, g);
  base.rotation.x = -PI / 2;
  const top = T + 0.001;
  const deck = put(flat(W - 0.26, 0.9, 0.035, M.creux), 0, top, -0.25, g);
  deck.rotation.x = -PI / 2;
  // Clavier : touches instanciées.
  const key = new ExtrudeGeometry(rrect(0.135, 0.125, 0.018), { depth: 0.008, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.005, bevelSegments: 2 });
  key.rotateX(-PI / 2);
  const rows = [14, 14, 13, 12], keys = new InstancedMesh(key, M.touche, 14 * 4 + 8), m = new Matrix4();
  let n = 0;
  rows.forEach((count, r) => {
    const span = W - 0.36, step = span / count;
    for (let i = 0; i < count; i++) {
      m.makeScale((step - 0.022) / 0.145, 1, 1).setPosition(-span / 2 + step * (i + 0.5), top + 0.002, -0.59 + r * 0.16);
      keys.setMatrixAt(n++, m);
    }
  });
  [[-1.07, 1], [-0.88, 1], [-0.69, 1], [0, 5.6], [0.69, 1], [0.88, 1], [1.07, 1]].forEach(([x, k]) => {
    m.makeScale(k > 1 ? 7.4 : 1.15, 1, 1).setPosition(x, top + 0.002, 0.05);
    keys.setMatrixAt(n++, m);
  });
  keys.count = n;
  g.add(keys);
  const pad = put(flat(0.98, 0.54, 0.04, M.aluSombre), 0, top, 0.54, g);
  pad.rotation.x = -PI / 2;
  // Couvercle, charnière au bord arrière.
  const lid = new Group(); lid.position.set(0, T + 0.012, -D / 2 + 0.03); lid.rotation.x = -0.24; g.add(lid);
  const sw = W - 0.11, sh = sw * 10 / 16, LH = sh + 0.13;
  put(slab(W, LH, 0.045, 0.085, 0.014, M.alu), 0, LH / 2, 0, lid);
  put(flat(W - 0.028, LH - 0.028, 0.07, M.verre), 0, LH / 2, 0.0236, lid);
  const screen = put(screenMesh(sw, sh, 0.022), 0, LH / 2 + 0.004, 0.0248, lid);
  const notch = put(flat(0.018, 0.018, 0.009, M.creux), 0, LH - 0.032, 0.026, lid); notch.renderOrder = 1;
  const hinge = put(new Mesh(new CylinderGeometry(0.026, 0.026, W - 0.5, 20), M.aluSombre), 0, T, -D / 2 + 0.03, g);
  hinge.rotation.z = PI / 2;
  return { group: g, screen };
}
function makePhone() {
  const g = new Group(), sw = 0.78, sh = sw * 2532 / 1170, w = sw + 0.052, h = sh + 0.052, y = h / 2;
  put(slab(w, h, 0.095, 0.135, 0.026, M.titane), 0, y, 0, g);
  put(flat(w - 0.022, h - 0.022, 0.125, M.verre), 0, y, 0.0485, g);
  const screen = put(screenMesh(sw, sh, 0.105), 0, y, 0.0495, g);
  put(new Mesh(new BoxGeometry(0.016, 0.24, 0.032), M.titane), w / 2 + 0.002, y + 0.24, 0, g);
  put(new Mesh(new BoxGeometry(0.016, 0.13, 0.032), M.titane), -w / 2 - 0.002, y + 0.42, 0, g);
  put(new Mesh(new BoxGeometry(0.016, 0.13, 0.032), M.titane), -w / 2 - 0.002, y + 0.26, 0, g);
  return { group: g, screen, centre: y };
}

// ---------- décor ----------
function radial(stops) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d'), gr = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  stops.forEach(([o, col]) => gr.addColorStop(o, col));
  x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
  return new CanvasTexture(c);
}
function ground(tex, w, d, y, opacity) {
  const m = new Mesh(new PlaneGeometry(w, d), new MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity, toneMapped: false }));
  m.rotation.x = -PI / 2; m.position.y = y;
  return m;
}
// Environnement de reflets : un petit studio de boîtes à lumière.
function studio(renderer) {
  const s = new Scene(); s.background = new Color(0x08090d);
  const box = (w, h, color, k, x, y, z) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(k), side: 2 }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  box(9, 3, 0xffffff, 3.2, -4, 7, 4);
  box(1.4, 8, 0xdfe6ff, 4, -8, 2, 1);
  box(1.4, 8, 0xff8a6a, 2.2, 8, 2, -2);
  box(10, 1.2, 0xffffff, 1.6, 2, 3, -8);
  box(12, 6, 0x9aa0b4, 0.5, 0, 1, 9);
  const pm = new PMREMGenerator(renderer), t = pm.fromScene(s, 0.03).texture;
  pm.dispose();
  return t;
}

// ---------- poses : [x, y, z, rotation, taille] par appareil, selon l'appareil mis en avant ----------
const WIDE = {
  all: { tv: [0, 0.5, -0.55, 0, 1], pc: [-2.05, 0, 0.85, 0.4, 1], phone: [2.2, 0, 1.05, -0.38, 1] },
  tv: { tv: [0, 0.4, -0.2, -0.08, 1], pc: [-2.15, 0, 0.75, 0.5, 0.6], phone: [2.2, 0, 0.8, -0.5, 0.78] },
  pc: { tv: [-1.55, 0.55, -1.7, 0.28, 0.8], pc: [0, 0, 0.9, 0.16, 1.08], phone: [2.05, 0, 0.9, -0.45, 0.82] },
  phone: { tv: [-1.75, 0.35, -1.3, 0.32, 0.68], pc: [1.7, 0, -0.4, -0.45, 0.68], phone: [0, 0, 1.5, -0.18, 1.28] },
  player: { tv: [-0.25, 0.5, -0.4, 0.06, 1], pc: [-2.35, 0, 0.65, 0.55, 0.56], phone: [1.65, 0.05, 1.2, -0.22, 1.12] },
};
// Écran tout en hauteur (téléphone tenu droit) : l'appareil mis en avant seul compte pour le cadrage, les autres dépassent derrière.
const TALL = {
  all: { tv: [0, 1.15, -1.3, 0, 1], pc: [-0.5, 0, 0.35, 0.3, 1], phone: [1.05, 0, 1.15, -0.3, 1] },
  phone: { tv: [-0.85, 0.75, -1.5, 0.28, 0.75], pc: [0.9, 0, -0.9, -0.4, 0.62], phone: [0, 0, 1.0, -0.16, 1.15] },
  player: { tv: [0, 0.75, -0.3, 0, 1], pc: [-1.5, 0, -1.2, 0.5, 0.6], phone: [0.25, 0, 1.0, -0.12, 1.3] },
};

export function createScene(canvas, { still, reduced } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: !!still, powerPreference: 'high-performance' });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = SRGBColorSpace;
  const scene = new Scene();
  scene.environment = studio(renderer);
  const camera = new PerspectiveCamera(24, 1, 0.1, 80);
  const sun = new DirectionalLight(0xffffff, 1.4); sun.position.set(-3, 6, 5); scene.add(sun);

  const dev = { tv: makeTv(), pc: makeLaptop(), phone: makePhone() };
  const shadowTex = radial([[0, 'rgba(0,0,0,.85)'], [0.55, 'rgba(0,0,0,.45)'], [1, 'rgba(0,0,0,0)']]);
  const SIZE = { tv: [2.4, 1.1], pc: [3.7, 2.7], phone: [1.5, 0.8] };
  for (const k in dev) {
    const d = dev[k];
    d.holder = new Group(); d.holder.add(d.group); scene.add(d.holder);
    d.shadow = ground(shadowTex, SIZE[k][0], SIZE[k][1], 0.002, still ? 0.8 : 0.95); scene.add(d.shadow);
    d.pose = [...WIDE.all[k]]; d.url = '';
  }
  if (!still) scene.add(ground(radial([[0, 'rgba(224,50,40,.20)'], [0.45, 'rgba(150,40,60,.08)'], [1, 'rgba(0,0,0,0)']]), 11, 6.5, -0.004, 1));

  const loader = new TextureLoader(), cache = new Map();
  let small = false;
  // Mémoire graphique : les téléphones ferment l'onglet au-delà de quelques centaines de Mo, on ne garde que les dernières images.
  const KEEP = 9;
  function trim() {
    const used = new Set();
    for (const k in dev) { const u = dev[k].screen.material.uniforms; used.add(u.mapA.value); used.add(u.mapB.value); }
    for (const [url, e] of cache) {
      if (cache.size <= KEEP) return;
      if (!e.t || used.has(e.t)) continue;
      e.t.dispose(); cache.delete(url);
    }
  }
  const texture = (name) => {
    const url = BASE + name + (small ? '-s' : '') + '.webp';
    let e = cache.get(url);
    if (e) { cache.delete(url); cache.set(url, e); return e.p; }
    e = { t: null };
    cache.set(url, e);
    e.p = new Promise((ok, ko) => loader.load(url, (t) => {
      t.colorSpace = SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy();
      t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter;
      renderer.initTexture(t); e.t = t; ok(t); setTimeout(trim, 0);
    }, undefined, (err) => { cache.delete(url); ko(err); }));
    return e.p;
  };
  function show(key, name, cut) {
    const d = dev[key];
    if (d.want === name) return d.ready;
    d.want = name;
    d.ready = texture(name).then((t) => {
      if (d.want !== name) return;
      const u = d.screen.material.uniforms;
      u.mapA.value = u.mapB.value || t;
      u.mapB.value = t;
      u.mixv.value = u.mapA.value === t || cut || reduced || still ? 1 : 0;
      kick();
    }).catch(() => { d.want = ''; });
    return d.ready;
  }

  // Cadrage : où regarde la caméra et à quelle distance, pour que l'appareil mis en avant tienne dans la zone libre.
  let layout = 'all', roll = 0, turn = 0, W = 1, H = 1, area = { x: 0, y: 0, w: 1, h: 1 };
  const cam = { target: new Vector3(0, 1, 0), dist: 12 };
  const probe = new Box3(), size = new Vector3(), center = new Vector3();
  function framing() {
    const tall = W / H < 0.85, poses = (tall ? TALL : WIDE)[layout] || WIDE[layout];
    // Écran large : les trois appareils restent entiers. Écran haut : on cadre celui qui est mis en avant.
    const only = tall && layout !== 'all' ? (layout === 'player' ? null : layout) : null;
    probe.makeEmpty();
    for (const k in dev) {
      if (only && k !== only) continue;
      if (tall && layout === 'player' && k === 'pc') continue;
      const d = dev[k], p = poses[k], h = d.holder, sc = h.scale.x;
      const px = h.position.clone(), ry = h.rotation.y, gy = d.group.position.y;
      h.position.set(p[0], p[1], p[2]); h.rotation.y = p[3]; h.scale.setScalar(p[4]);
      const gx = d.group.position.x, rz = d.group.rotation.z, lie = d.centre ? roll : 0;
      d.group.rotation.z = lie; d.group.position.set(Math.sin(lie) * (d.centre || 0), (d.centre || 0) * (1 - Math.cos(lie)) * 0.6, 0); h.updateMatrixWorld(true);
      probe.expandByObject(h);
      h.position.copy(px); h.rotation.y = ry; h.scale.setScalar(sc); d.group.rotation.z = rz; d.group.position.set(gx, gy, 0); h.updateMatrixWorld(true);
    }
    probe.getSize(size); probe.getCenter(center);
    const t = Math.tan(MathUtils.degToRad(camera.fov / 2)), aw = area.w, ah = area.h;
    const margin = layout === 'all' ? 0.98 : tall ? 1.02 : 1.02;
    const need = Math.max(size.y / (2 * t * ah), size.x / (2 * t * (W / H) * aw)) * margin + size.z / 2;
    return { target: center.clone(), dist: need, poses };
  }

  let goal = null, px = 0, py = 0, mx = 0, my = 0, visible = true, raf = 0, last = 0, t0 = performance.now(), intro = reduced || still ? 1 : 0;
  function apply(k) {
    const time = (performance.now() - t0) / 1000;
    for (const name in dev) {
      const d = dev[name], p = goal.poses[name];
      for (let i = 0; i < 5; i++) d.pose[i] += (p[i] - d.pose[i]) * k;
      const off = name === 'tv' ? 0 : name === 'pc' ? 2.1 : 4.2;
      const live = reduced || still ? 0 : 1;
      const rise = (1 - intro) ** 3;
      d.holder.position.set(d.pose[0], d.pose[1] - rise * (name === 'tv' ? 0.5 : 0.9), d.pose[2]);
      d.holder.scale.setScalar(d.pose[4]);
      d.holder.rotation.y = d.pose[3] + live * Math.sin(time * 0.45 + off) * 0.035 + rise * (name === 'pc' ? -0.7 : 0.7);
      const bob = live * (Math.sin(time * 0.7 + off) * 0.5 + 0.5) * (name === 'tv' ? 0.02 : 0.055);
      d.group.position.y = bob;
      // Le téléphone se couche pour le lecteur, autour de son centre.
      if (d.centre) {
        turn += (roll - turn) * Math.min(1, k * 1.1);
        d.group.rotation.z = turn;
        d.group.position.x = Math.sin(turn) * d.centre;
        d.group.position.y = bob + d.centre * (1 - Math.cos(turn)) * 0.6;
      }
      // Seul l'appareil mis en avant reste en pleine lumière.
      const u = d.screen.material.uniforms.dim;
      u.value += ((layout === 'all' || layout === 'player' || layout === name ? 1 : 0.72) - u.value) * Math.min(1, k * 1.4);
      d.shadow.scale.setScalar(d.pose[4]);
      d.shadow.position.x = d.pose[0]; d.shadow.position.z = d.pose[2] + (name === 'tv' ? 0 : 0.05);
      d.shadow.rotation.z = d.pose[3];
      d.shadow.material.opacity = Math.max(0.2, 0.95 - d.pose[1] * 0.7 - bob * 3) * intro;
    }
    cam.target.lerp(goal.target, k); cam.dist += (goal.dist - cam.dist) * k;
    mx += (px - mx) * Math.min(1, k * 1.2); my += (py - my) * Math.min(1, k * 1.2);
    const yaw = mx * 0.13 + turnIn + (idle ? Math.sin(clock * 0.55) * 0.14 : 0), pitch = 0.075 + my * 0.05 + (still ? 0.03 : 0), dist = cam.dist * (1 + (1 - intro) ** 2 * 0.25);
    camera.position.set(cam.target.x + Math.sin(yaw) * dist * Math.cos(pitch), cam.target.y + Math.sin(pitch) * dist, cam.target.z + Math.cos(yaw) * dist * Math.cos(pitch));
    camera.lookAt(cam.target);
  }
  // Sans souris, la scène se balance doucement ; à chaque chapitre elle arrive de côté et se pose.
  const idle = !reduced && !still && !!window.matchMedia && window.matchMedia('(hover: none)').matches;
  let turnIn = 0, clock = 0, held = null;
  function frame(now) {
    raf = 0;
    if (!visible || document.hidden) return;
    const real = (now - (last || now)) / 1000, dt = Math.min(0.05, real); last = now;
    intro = Math.min(1, intro + dt / 1.5);
    clock += Math.min(0.1, real); turnIn = held === null ? turnIn * Math.exp(-Math.min(0.1, real) * 3.2) : held;
    apply(reduced || still ? 1 : 1 - Math.exp(-dt * 3.4));
    let moving = false;
    for (const name in dev) {
      const u = dev[name].screen.material.uniforms;
      dev[name].screen.visible = !!u.mapB.value;
      if (u.mixv.value < 1) { u.mixv.value = Math.min(1, u.mixv.value + Math.min(0.25, real) / 0.55); moving = true; }
    }
    renderer.render(scene, camera);
    if (!reduced && !still) kick(); else if (moving) kick();
  }
  function kick() { if (!raf && visible) raf = requestAnimationFrame(frame); }

  const api = {
    // zone libre (en fractions du canvas) où doit tenir l'appareil : le reste est pris par le texte.
    resize(w, h, free) {
      W = w; H = h; area = free || { x: 0, y: 0, w: 1, h: 1 };
      const dpr = Math.min(2, Math.max(window.devicePixelRatio || 1, still ? 2 : 1.5));
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      small = !still && (Math.min(w, h) < 900 || w * Math.min(window.devicePixelRatio || 1, 2) < 1600);
      camera.aspect = w / h;
      const cx = area.x + area.w / 2 - 0.5, cy = area.y + area.h / 2 - 0.5;
      camera.setViewOffset(w, h, -cx * w, -cy * h, w, h);
      camera.updateProjectionMatrix();
      const first = !goal;
      goal = framing();
      if (first) { cam.target.copy(goal.target); cam.dist = goal.dist; for (const k in dev) dev[k].pose = [...goal.poses[k]]; }
      kick();
    },
    focus(name) { layout = name; roll = name === 'player' ? -PI / 2 : 0; if (goal) { goal = framing(); kick(); } },
    screens(set, cut) { return Promise.all(Object.entries(set).map(([k, v]) => show(k, v, cut))); },
    preload(names) { names.forEach((n) => texture(n).catch(() => {})); },
    pointer(x, y) { px = x; py = y; },
    drag(x) { held = x === null || reduced || still ? null : -x * 0.7; kick(); },
    swing(dir) { if (!reduced && !still) { turnIn = 0.42 * dir; kick(); } },
    visible(v) { visible = v; last = 0; if (v) kick(); },
    // Image fixe d'un appareil seul (tuiles de téléchargement, repli sans WebGL).
    solo(name) {
      for (const k in dev) { dev[k].holder.visible = k === name; dev[k].shadow.visible = k === name; }
      layout = name; goal = framing(); cam.target.copy(goal.target); cam.dist = goal.dist; for (const k in dev) dev[k].pose = [...goal.poses[k]];
      kick();
    },
    render() { apply(1); for (const name in dev) dev[name].screen.visible = !!dev[name].screen.material.uniforms.mapB.value; renderer.render(scene, camera); },
    kick,
  };
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); document.documentElement.classList.add('lost'); });
  canvas.addEventListener('webglcontextrestored', () => { document.documentElement.classList.remove('lost'); scene.environment = studio(renderer); kick(); });
  document.addEventListener('visibilitychange', () => { last = 0; kick(); });
  return api;
}

window.potiScene = createScene;
