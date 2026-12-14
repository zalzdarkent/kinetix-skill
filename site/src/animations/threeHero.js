// site/src/animations/threeHero.js
// 144-Instance Three.js InstancedMesh 3D field driven by animejs/adapters/three
import * as THREE from 'three';
import 'animejs/adapters/three';
import { getInstances, commitChanges } from 'animejs/adapters/three';
import { animate, createTimer, stagger, utils } from 'animejs';

export function initThreeHero() {
  const canvas = document.getElementById('hero3dCanvas');
  if (!canvas) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch (_) {
    return null;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 7.5, 13.5);
  camera.lookAt(0, 0, 0);

  const resize = () => {
    const rect = canvas.parentElement?.getBoundingClientRect();
    const w = Math.max(1, Math.floor(rect?.width || window.innerWidth));
    const h = Math.max(1, Math.floor(rect?.height || window.innerHeight));
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });

  // Architectural studio lighting
  scene.add(new THREE.AmbientLight('#94A3B8', 0.85));
  const keyLight = new THREE.DirectionalLight('#F8FAFC', 2.1);
  keyLight.position.set(6, 12, 8);
  scene.add(keyLight);

  const rimCyan = new THREE.PointLight('#38BDF8', 18, 28);
  rimCyan.position.set(-7, 4, -4);
  scene.add(rimCyan);

  const rimRed = new THREE.PointLight('#FF4B4B', 14, 24);
  rimRed.position.set(7, 3, 5);
  scene.add(rimRed);

  // 12x12 = 144 monolith instances in a single WebGL draw call
  const cols = 12;
  const rows = 12;
  const count = cols * rows;
  const geometry = new THREE.BoxGeometry(0.46, 0.9, 0.46);
  const material = new THREE.MeshStandardMaterial({
    color: '#1E293B',
    metalness: 0.65,
    roughness: 0.28,
  });

  const mesh = new THREE.InstancedMesh(geometry, material, count);
  mesh.name = 'Hero monolith matrix';
  scene.add(mesh);

  const instances = getInstances(mesh);
  const spacing = 1.05;
  const palette = [new THREE.Color('#1E293B'), new THREE.Color('#38BDF8'), new THREE.Color('#F5B700'), new THREE.Color('#FF4B4B')];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      const inst = instances[idx];
      if (!inst) continue;
      inst.x = (c - (cols - 1) / 2) * spacing;
      inst.z = (r - (rows - 1) / 2) * spacing;
      inst.y = 0;
      const dist = Math.hypot(c - 5.5, r - 5.5);
      const col = dist < 2.2 ? palette[3] : dist < 4.2 ? palette[1] : dist < 5.6 ? palette[2] : palette[0];
      mesh.setColorAt(idx, col);
    }
  }
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  commitChanges(mesh);

  let activeAnim = null;
  const playFormation = (mode) => {
    if (activeAnim) activeAnim.revert();

    if (mode === 1) {
      // STAR / VORTEX
      activeAnim = animate(instances, {
        id: 'Hero 3D vortex',
        y: [
          { from: 0, to: 1.8, duration: 540, ease: 'out(3)' },
          { to: -0.4, duration: 640, ease: 'inOut(2)' },
          { to: 0, duration: 520, ease: 'out(2)' },
        ],
        rotateY: { from: 0, to: 180, duration: 1700, ease: 'inOut(2)' },
        scaleY: [
          { from: 1, to: 2.1, duration: 540, ease: 'out(3)' },
          { to: 1, duration: 1160, ease: 'inOut(2)' },
        ],
        delay: stagger(24, { grid: [cols, rows], from: 'center' }),
        loop: true,
        onUpdate: () => commitChanges(mesh),
      });
      return;
    }

    if (mode === 2) {
      // WAVE sweep
      activeAnim = animate(instances, {
        id: 'Hero 3D wave',
        y: [
          { from: -0.3, to: 1.4, duration: 600, ease: 'inOutSine' },
          { to: -0.3, duration: 600, ease: 'inOutSine' },
        ],
        rotateX: { from: 0, to: 90, duration: 1200, ease: 'inOut(2)' },
        delay: stagger(32, { grid: [cols, rows], from: 'first', axis: 'x' }),
        loop: true,
        onUpdate: () => commitChanges(mesh),
      });
      return;
    }

    if (mode === 3) {
      // PRISM scatter
      activeAnim = animate(instances, {
        id: 'Hero 3D prism',
        y: utils.random({ min: -0.8, max: 1.6, perTarget: true, seed: 11 }),
        rotateY: utils.random({ min: -90, max: 90, perTarget: true, seed: 23 }),
        scaleY: utils.random({ min: 0.4, max: 2.2, perTarget: true, seed: 31 }),
        duration: 900,
        delay: stagger(14, { from: 'center' }),
        ease: 'outElastic(1.1, 0.72)',
        onUpdate: () => commitChanges(mesh),
      });
      return;
    }

    // 0: ORBIT calm pulse
    activeAnim = animate(instances, {
      id: 'Hero 3D orbit pulse',
      y: [
        { from: 0, to: 0.9, duration: 750, ease: 'inOutSine' },
        { to: 0, duration: 750, ease: 'inOutSine' },
      ],
      rotateY: { from: 0, to: 90, duration: 1500, ease: 'inOut(2)' },
      delay: stagger(28, { grid: [cols, rows], from: 'center' }),
      loop: true,
      onUpdate: () => commitChanges(mesh),
    });
  };

  playFormation(0);

  let targetCamX = 0;
  let targetCamY = 7.5;
  window.addEventListener('pointermove', (ev) => {
    const nx = (ev.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    const ny = (ev.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    targetCamX = nx * 2.2;
    targetCamY = 7.5 - ny * 1.1;
  }, { passive: true });

  createTimer({
    onUpdate: () => {
      camera.position.x = utils.damp(camera.position.x, targetCamX, 4, 0.016);
      camera.position.y = utils.damp(camera.position.y, targetCamY, 4, 0.016);
      camera.lookAt(0, 0, 0);
      mesh.rotation.y += 0.0014;
      renderer.render(scene, camera);
    },
  });

  return { playFormation };
}
