// site/src/animations/staggerLab.js
// Interactive 9x5 matrix ripple lab powered by Anime.js v5 stagger()
import { animate, stagger } from 'animejs';

export function initStaggerLab() {
  const grid = document.getElementById('staggerGrid');
  const readout = document.getElementById('staggerOriginReadout');
  if (!grid) return;

  const cols = 9;
  const rows = 5;
  const total = cols * rows;

  grid.innerHTML = '';
  for (let i = 0; i < total; i++) {
    const cell = document.createElement('button');
    cell.type = 'button';
    cell.className = 'kx-cell';
    cell.dataset.index = String(i);
    cell.setAttribute('aria-label', `Trigger ripple from cell ${i + 1}`);
    grid.appendChild(cell);
  }

  const triggerPreset = (preset) => {
    if (preset === 'first') {
      if (readout) readout.textContent = 'ORIGIN: FIRST (0)';
      animate('#staggerGrid .kx-cell', {
        id: 'Stagger wave first',
        scale: [
          { from: 1, to: 0.45, duration: 180, ease: 'in(2)' },
          { to: 1.12, duration: 240, ease: 'out(3)' },
          { to: 1, duration: 260, ease: 'out(2)' },
        ],
        rotate: [
          { from: 0, to: 18, duration: 200, ease: 'out(2)' },
          { to: 0, duration: 360, ease: 'out(3)' },
        ],
        delay: stagger(36, { grid: [9, 5], from: 'first' }),
      });
      return;
    }

    if (preset === 'last') {
      if (readout) readout.textContent = 'ORIGIN: LAST (44)';
      animate('#staggerGrid .kx-cell', {
        id: 'Stagger wave last',
        scale: [
          { from: 1, to: 0.45, duration: 180, ease: 'in(2)' },
          { to: 1.12, duration: 240, ease: 'out(3)' },
          { to: 1, duration: 260, ease: 'out(2)' },
        ],
        rotate: [
          { from: 0, to: -18, duration: 200, ease: 'out(2)' },
          { to: 0, duration: 360, ease: 'out(3)' },
        ],
        delay: stagger(36, { grid: [9, 5], from: 'last' }),
      });
      return;
    }

    if (readout) readout.textContent = 'ORIGIN: CENTER (22)';
    animate('#staggerGrid .kx-cell', {
      id: 'Stagger wave center',
      scale: [
        { from: 1, to: 0.42, duration: 180, ease: 'in(2)' },
        { to: 1.14, duration: 240, ease: 'out(3)' },
        { to: 1, duration: 280, ease: 'out(2)' },
      ],
      rotate: [
        { from: 0, to: 22, duration: 220, ease: 'out(2)' },
        { to: 0, duration: 380, ease: 'out(3)' },
      ],
      delay: stagger(38, { grid: [9, 5], from: 'center' }),
    });
  };

  grid.addEventListener('click', (ev) => {
    const cell = ev.target.closest('.kx-cell');
    if (!cell) return;
    const idx = Number(cell.dataset.index || 0);
    if (readout) readout.textContent = `ORIGIN: CELL (${idx})`;
    animate('#staggerGrid .kx-cell', {
      id: 'Stagger wave click',
      scale: [
        { from: 1, to: 0.42, duration: 170, ease: 'in(2)' },
        { to: 1.14, duration: 230, ease: 'out(3)' },
        { to: 1, duration: 260, ease: 'out(2)' },
      ],
      delay: stagger(38, { grid: [9, 5], from: idx }),
    });
  });

  document.querySelectorAll('[data-stagger-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      triggerPreset(btn.dataset.staggerPreset);
    });
  });
}
