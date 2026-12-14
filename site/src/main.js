// site/src/main.js
// Entry point for KINETIX Kinetic Exhibition — 100% Anime.js v5 + Three.js Adapter
import { initThreeHero } from './animations/threeHero.js';
import { initHeroChoreography } from './animations/hero.js';
import { initScrollLab } from './animations/scrollLab.js';
import { initSvgLab } from './animations/svgLab.js';
import { initParticleLab } from './animations/particleLab.js';
import { initCurveLab } from './animations/curveLab.js';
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
  const threeHero = initThreeHero();
  initHeroChoreography((mode) => {
    if (threeHero) threeHero.playFormation(mode);
  });
  initScrollLab();
  initSvgLab();
  initParticleLab();
  initCurveLab();
  initStaggerLab();
  initPhysicsLab();
  initLayoutLab();
} else {
  initStaggerLab();
}
