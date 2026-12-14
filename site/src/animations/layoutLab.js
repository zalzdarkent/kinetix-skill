// site/src/animations/layoutLab.js
// Automatic DOM filtering & shuffling via createLayout() (zero manual FLIP)
import { createLayout } from 'animejs';

export function initLayoutLab() {
  const grid = document.getElementById('layoutGrid');
  if (!grid) return null;

  const layout = createLayout('#layoutGrid', {
    id: 'Patterns grid layout',
    children: ['.kx-card'],
    duration: 420,
    ease: 'out(3)',
    swapAt: { opacity: 1 },
    enterFrom: { opacity: 0, transform: 'translateY(14px) scale(0.95)' },
    leaveTo: { opacity: 0, transform: 'scale(0.94)' },
  });

  const filterButtons = document.querySelectorAll('[data-layout-filter]');
  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.layoutFilter;
      filterButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      layout.update(() => {
        grid.querySelectorAll('.kx-card').forEach((card) => {
          const match = cat === 'all' || card.dataset.cat === cat;
          card.classList.toggle('is-filtered-out', !match);
        });
      }, { id: 'Patterns filter reflow' });
    });
  });

  const shuffleBtn = document.getElementById('layoutShuffleBtn');
  if (shuffleBtn) {
    shuffleBtn.addEventListener('click', () => {
      layout.update(() => {
        const cards = Array.from(grid.querySelectorAll('.kx-card'));
        for (let i = cards.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const temp = cards[i];
          cards[i] = cards[j];
          cards[j] = temp;
        }
        cards.forEach((c) => grid.appendChild(c));
      }, { id: 'Patterns shuffle reflow' });
    });
  }

  return layout;
}
