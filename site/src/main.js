// site/src/main.js
// Entry point for KINETIX Showcase Landing Page — 100% Anime.js v5
import { initHeroChoreography } from './animations/hero.js';
import { initStaggerLab } from './animations/staggerLab.js';
import { initSvgLab } from './animations/svgLab.js';
import { initLayoutLab } from './animations/layoutLab.js';
import { initScrollLab } from './animations/scrollLab.js';
import { initPhysicsLab } from './animations/physicsLab.js';

const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Initialize copy install button
const copyBtn = document.getElementById('copyInstallBtn');
const copyLabel = document.getElementById('copyInstallLabel');
if (copyBtn) {
  copyBtn.addEventListener('click', async () => {
    const cmd = copyBtn.dataset.cmd || 'npx skills add zalzdarkent/kinetix-skill';
    try {
      await navigator.clipboard.writeText(cmd);
      if (copyLabel) copyLabel.textContent = 'Copied!';
      window.setTimeout(() => {
        if (copyLabel) copyLabel.textContent = 'Copy';
      }, 1600);
    } catch (_) {}
  });
}

if (!reducedMotion) {
  initHeroChoreography();
  initStaggerLab();
  initSvgLab();
  initLayoutLab();
  initScrollLab();
  initPhysicsLab();
} else {
  // Ensure grid cells still render cleanly under prefers-reduced-motion
  initStaggerLab();
}
