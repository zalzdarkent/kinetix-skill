// site/src/animations/particleLab.js
// Generative 160-particle Canvas 2D engine powered by utils.random(), stagger(), and createTimer()
import { animate, createTimer, stagger, utils } from 'animejs';

export function initParticleLab() {
  const canvas = document.getElementById('particleCanvas');
  const modeLabel = document.getElementById('particleModeLabel');
  if (!canvas) return null;

  const ctx = canvas.getContext('2d');
  const count = 160;
  const colors = ['#38BDF8', '#F5B700', '#FF4B4B', '#E2E8F0'];

  const particles = Array.from({ length: count }, (_, i) => ({
    x: 0,
    y: 0,
    r: (i % 3) + 1.8,
    alpha: 0.85,
    color: colors[i % colors.length],
  }));

  const resize = () => {
    const rect = canvas.parentElement?.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(300, Math.floor(rect?.width || 540));
    const h = 280;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });

  let pointer = { x: 0, y: 0, active: false };
  canvas.addEventListener('pointermove', (ev) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ev.clientX - rect.left - rect.width * 0.5;
    pointer.y = ev.clientY - rect.top - rect.height * 0.5;
    pointer.active = true;
  }, { passive: true });
  canvas.addEventListener('pointerleave', () => {
    pointer.active = false;
  });

  let activeAnim = null;
  const setFormation = (mode) => {
    if (activeAnim) activeAnim.revert();
    if (modeLabel) modeLabel.textContent = mode.toUpperCase();

    if (mode === 'matrix') {
      activeAnim = animate(particles, {
        id: 'Particles matrix grid',
        x: stagger(24, { grid: [16, 10], axis: 'x', from: 'center' }),
        y: stagger(22, { grid: [16, 10], axis: 'y', from: 'center' }),
        duration: 820,
        delay: stagger(6, { grid: [16, 10], from: 'center' }),
        ease: 'outElastic(1.05, 0.72)',
      });
      return;
    }

    if (mode === 'ring') {
      activeAnim = animate(particles, {
        id: 'Particles orbital ring',
        x: stagger([-180, 180], { from: 'center' }),
        y: utils.random({ min: -42, max: 42, perTarget: true, seed: 41 }),
        duration: 860,
        delay: stagger(5, { from: 'center' }),
        ease: 'out(3)',
      });
      return;
    }

    // Default: 'scatter'
    activeAnim = animate(particles, {
      id: 'Particles burst scatter',
      x: utils.random({ min: -240, max: 240, perTarget: true, seed: 7 }),
      y: utils.random({ min: -115, max: 115, perTarget: true, seed: 19 }),
      duration: 940,
      delay: stagger(4),
      ease: 'outElastic(1.15, 0.7)',
    });
  };

  setFormation('scatter');

  const btns = document.querySelectorAll('[data-particle-mode]');
  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      btns.forEach((b) => b.classList.toggle('is-active', b === btn));
      setFormation(btn.dataset.particleMode || 'scatter');
    });
  });

  createTimer({
    onUpdate: () => {
      if (!ctx) return;
      const w = canvas.clientWidth || 540;
      const h = canvas.clientHeight || 280;
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.5;
      for (const p of particles) {
        let drawX = cx + p.x;
        let drawY = cy + p.y;
        if (pointer.active) {
          const dx = pointer.x - p.x;
          const dy = pointer.y - p.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 110 && dist > 1) {
            const pull = (1 - dist / 110) * 18;
            drawX += (dx / dist) * pull;
            drawY += (dy / dist) * pull;
          }
        }
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(drawX, drawY, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    },
  });

  return { setFormation };
}
