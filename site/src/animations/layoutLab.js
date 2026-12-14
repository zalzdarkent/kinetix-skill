// site/src/animations/layoutLab.js
// Compact createLayout() interactive pattern chip filtering & shuffling
import { createLayout } from 'animejs';

export function initLayoutLab() {
  const grid = document.getElementById('layoutGrid');
  if (!grid) return null;

  const layout = createLayout('#layoutGrid', {
    id: 'Pattern pills layout',
    children: ['.kx-pat-pill'],
    duration: 380,
    ease: 'out(3)',
    swapAt: { opacity: 1 },
    enterFrom: { opacity: 0, transform: 'translateY(10px) scale(0.94)' },
    leaveTo: { opacity: 0, transform: 'scale(0.92)' },
  });

  const filterButtons = document.querySelectorAll('[data-layout-filter]');
  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.layoutFilter;
      filterButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      layout.update(() => {
        grid.querySelectorAll('.kx-pat-pill').forEach((pill) => {
          const match = cat === 'all' || pill.dataset.cat === cat;
          pill.classList.toggle('is-filtered-out', !match);
        });
      }, { id: 'Pattern pills filter' });
    });
  });

  const shuffleBtn = document.getElementById('layoutShuffleBtn');
  if (shuffleBtn) {
    shuffleBtn.addEventListener('click', () => {
      layout.update(() => {
        const pills = Array.from(grid.querySelectorAll('.kx-pat-pill'));
        for (let i = pills.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const temp = pills[i];
          pills[i] = pills[j];
          pills[j] = temp;
        }
        pills.forEach((p) => grid.appendChild(p));
      }, { id: 'Pattern pills shuffle' });
    });
  }

  return layout;
}
