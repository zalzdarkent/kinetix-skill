// site/src/main.js
// Entry point for KINETIX Kinetic Exhibition — 100% Anime.js v5
import { initHeroChoreography } from './animations/hero.js';
import { initScrollLab } from './animations/scrollLab.js';
import { initSvgLab } from './animations/svgLab.js';
import { initStaggerLab } from './animations/staggerLab.js';
import { initPhysicsLab } from './animations/physicsLab.js';
import { initLayoutLab } from './animations/layoutLab.js';

const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const copyBtn = document.getElementById('copyInstallBtn');
if (copyBtn) {
  copyBtn.addEventListener('click', async () => {
    const cmd = copyBtn.dataset.cmd || 'npx skills add zalzdarkent/kinetix-skill';
    try {
      await navigator.clipboard.writeText(cmd);
      copyBtn.textContent = 'COPIED';
      window.setTimeout(() => {
        copyBtn.textContent = 'COPY';
      }, 1500);
    } catch (_) {}
  });
}

if (!reducedMotion) {
  initHeroChoreography();
  initScrollLab();
  initSvgLab();
  initStaggerLab();
  initPhysicsLab();
  initLayoutLab();
} else {
  initStaggerLab();
}
