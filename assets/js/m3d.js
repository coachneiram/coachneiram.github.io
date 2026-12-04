/* =========================================================
   COACH NEIRAM — Haltère 3D (WebGL, three.js r170)
   Chargé à la demande quand la section approche.
   Défilement : l'haltère change de pose à chaque étape.
   Pointeur / doigt : on le fait tourner (avec inertie).
   Aucune rotation automatique si « réduire les animations ».
   ========================================================= */
import * as THREE from "./vendor/three/three.module.min.js";
import { RoomEnvironment } from "./vendor/three/RoomEnvironment.js";

const host = document.querySelector("[data-m3d]");
const steps = Array.from(document.querySelectorAll("[data-steps] .step"));
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function supportsWebGL() {
  try { const c = document.createElement("canvas"); return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl"))); }
  catch (e) { return false; }
}

if (host && supportsWebGL()) init();

function init() {
  const canvas = host.querySelector("canvas");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.matchMedia("(max-width: 899px)").matches ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0.4, 9);

  /* ---- Lumières : clé chaude, contre-jour jaune ---- */
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(4, 6, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffd60a, 3.2); rim.position.set(-6, 2, -4); scene.add(rim);
  scene.add(new THREE.AmbientLight(0xffffff, 0.15));

  /* ---- Matériaux ---- */
  const matPlate = new THREE.MeshPhysicalMaterial({ color: 0x111113, metalness: 0.35, roughness: 0.38, clearcoat: 0.8, clearcoatRoughness: 0.25 });
  const matYellow = new THREE.MeshPhysicalMaterial({ color: 0xffd60a, metalness: 0.2, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.15, emissive: 0xffb800, emissiveIntensity: 0.06 });
  const matChrome = new THREE.MeshStandardMaterial({ color: 0xdedee3, metalness: 1, roughness: 0.18 });
  const matKnurl = new THREE.MeshStandardMaterial({ color: 0xb9b9c0, metalness: 1, roughness: 0.45 });

  /* ---- Haltère : disques en profil tourné (lathe), poignée moletée ---- */
  const dumbbell = new THREE.Group();
  const lathe = (r, w, bevel) => {
    const pts = [
      new THREE.Vector2(0.16, -w / 2), new THREE.Vector2(r - bevel, -w / 2), new THREE.Vector2(r, -w / 2 + bevel),
      new THREE.Vector2(r, w / 2 - bevel), new THREE.Vector2(r - bevel, w / 2), new THREE.Vector2(0.16, w / 2)
    ];
    const g = new THREE.LatheGeometry(pts, 96); g.rotateZ(Math.PI / 2); return g;
  };
  const ring = (r, w) => { const g = new THREE.TorusGeometry(r, w, 18, 120); g.rotateY(Math.PI / 2); return g; };

  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 2.3, 48).rotateZ(Math.PI / 2), matKnurl);
  dumbbell.add(handle);
  // Bagues de moletage
  for (let i = -5; i <= 5; i++) {
    const m = new THREE.Mesh(new THREE.TorusGeometry(0.172, 0.012, 8, 40).rotateY(Math.PI / 2), matChrome);
    m.position.x = i * 0.17; dumbbell.add(m);
  }
  [-1, 1].forEach((s) => {
    const side = new THREE.Group();
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.16, 48).rotateZ(Math.PI / 2), matChrome);
    collar.position.x = 1.23; side.add(collar);
    const big = new THREE.Mesh(lathe(1.05, 0.34, 0.07), matPlate); big.position.x = 1.5; side.add(big);
    const bigRim = new THREE.Mesh(ring(1.0, 0.045), matYellow); bigRim.position.x = 1.5 + 0.17; side.add(bigRim);
    const bigRim2 = bigRim.clone(); bigRim2.position.x = 1.5 - 0.17; side.add(bigRim2);
    const mid = new THREE.Mesh(lathe(0.82, 0.26, 0.06), matPlate); mid.position.x = 1.84; side.add(mid);
    const midRim = new THREE.Mesh(ring(0.78, 0.04), matYellow); midRim.position.x = 1.97; side.add(midRim);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.12, 48).rotateZ(Math.PI / 2), matYellow);
    cap.position.x = 2.03; side.add(cap);
    side.scale.x = s; dumbbell.add(side);
  });
  scene.add(dumbbell);

  /* ---- Poussière dorée en profondeur ---- */
  const N = 140, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - 0.5) * 12; pos[i * 3 + 1] = (Math.random() - 0.5) * 7; pos[i * 3 + 2] = -2 - Math.random() * 6; }
  const dust = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(pos, 3)),
    new THREE.PointsMaterial({ color: 0xffd60a, size: 0.035, transparent: true, opacity: 0.55, depthWrite: false }));
  scene.add(dust);

  /* ---- Poses par étape : rotation (x,y,z), zoom, inclinaison ---- */
  const POSES = [
    { rx: 0.35, ry: -0.6, rz: 0.18, z: 9.6 },   // Évaluer : on l'observe
    { rx: 0.1, ry: 0.9, rz: -0.08, z: 8.4 },    // Construire : profil, on assemble
    { rx: -0.25, ry: 2.3, rz: 0.35, z: 7.6 },   // Accompagner : plus près
    { rx: 0.2, ry: Math.PI * 2 - 0.5, rz: 0, z: 9.2 } // Rendre autonome : tour complet
  ];
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  /* ---- Progression au défilement à travers les étapes ---- */
  let progress = 0; // 0 → steps.length-1
  function readProgress() {
    if (!steps.length) return 0;
    const mid = window.innerHeight * 0.55;
    let p = 0;
    steps.forEach((s, i) => {
      const r = s.getBoundingClientRect();
      if (r.top < mid) p = i + Math.min(1, Math.max(0, (mid - r.top) / Math.max(1, r.height)));
    });
    return Math.min(steps.length - 1, Math.max(0, p - 0.5));
  }

  /* ---- Glisser pour tourner (souris et tactile), avec inertie ---- */
  let dragX = 0, dragY = 0, velX = 0, velY = 0, dragging = false, lastX = 0, lastY = 0, touchedAt = 0;
  canvas.addEventListener("pointerdown", (e) => {
    dragging = true; lastX = e.clientX; lastY = e.clientY; velX = velY = 0;
    canvas.setPointerCapture(e.pointerId); host.classList.add("is-grabbing"); host.classList.add("was-touched");
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = (e.clientX - lastX) / 120, dy = (e.clientY - lastY) / 160;
    lastX = e.clientX; lastY = e.clientY;
    dragX += dx; dragY = Math.max(-0.9, Math.min(0.9, dragY + dy));
    velX = dx; velY = dy; touchedAt = performance.now();
  });
  const end = () => { dragging = false; host.classList.remove("is-grabbing"); };
  canvas.addEventListener("pointerup", end); canvas.addEventListener("pointercancel", end);
  // Clavier : flèches pour tourner (accessibilité)
  host.addEventListener("keydown", (e) => {
    const k = { ArrowLeft: [-0.3, 0], ArrowRight: [0.3, 0], ArrowUp: [0, -0.2], ArrowDown: [0, 0.2] }[e.key];
    if (!k) return; e.preventDefault(); dragX += k[0]; dragY = Math.max(-0.9, Math.min(0.9, dragY + k[1])); host.classList.add("was-touched");
  });

  /* ---- Parallaxe douce à la souris (PC) ---- */
  let mx = 0, my = 0;
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    host.addEventListener("pointermove", (e) => {
      const r = host.getBoundingClientRect();
      mx = ((e.clientX - r.left) / r.width - 0.5); my = ((e.clientY - r.top) / r.height - 0.5);
    });
    host.addEventListener("pointerleave", () => { mx = my = 0; });
  }

  /* ---- Taille ---- */
  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Sur écran étroit on recule pour garder l'haltère entier
    camera.userData.k = Math.max(1, 1.3 / Math.max(0.6, w / h));
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(host);
  resize();

  /* ---- Boucle : uniquement quand la section est visible ---- */
  let visible = false, raf = 0, t0 = performance.now();
  const cur = { rx: POSES[0].rx, ry: POSES[0].ry, rz: POSES[0].rz, z: POSES[0].z };
  function frame(now) {
    raf = visible ? requestAnimationFrame(frame) : 0;
    const t = (now - t0) / 1000;
    progress = readProgress();
    const i = Math.min(POSES.length - 2, Math.floor(progress)), f = ease(progress - i);
    const a = POSES[i], b = POSES[i + 1];
    const target = { rx: lerp(a.rx, b.rx, f), ry: lerp(a.ry, b.ry, f), rz: lerp(a.rz, b.rz, f), z: lerp(a.z, b.z, f) };
    // Lissage (le modèle « rattrape » la pose : mouvement organique, jamais saccadé)
    for (const k in cur) cur[k] += (target[k] - cur[k]) * 0.08;
    if (!dragging) { dragX += velX; dragY += velY; velX *= 0.93; velY *= 0.93; dragY *= 0.985; }
    const idle = reduce ? 0 : Math.sin(t * 0.8) * 0.06;
    dumbbell.rotation.set(cur.rx + dragY + my * 0.25, cur.ry + dragX + mx * 0.5 + (reduce ? 0 : t * 0.05), cur.rz + idle);
    dumbbell.position.y = reduce ? 0 : Math.sin(t * 1.1) * 0.08;
    camera.position.z = cur.z * (camera.userData.k || 1);
    dust.rotation.y = reduce ? 0 : t * 0.02 + mx * 0.1;
    matYellow.emissiveIntensity = 0.06 + (reduce ? 0 : (Math.sin(t * 2) + 1) * 0.03);
    renderer.render(scene, camera);
  }
  new IntersectionObserver((en) => {
    visible = en[0].isIntersecting;
    if (visible && !raf) { raf = requestAnimationFrame(frame); }
  }, { rootMargin: "100px" }).observe(host);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { cancelAnimationFrame(raf); raf = 0; }
    else if (visible && !raf) raf = requestAnimationFrame(frame);
  });

  host.classList.add("is-ready");
}
