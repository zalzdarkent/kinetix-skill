// site/src/animations/staggerLab.js
// 75-Needle Kinetic Vector Field powered by stagger() + onScroll() entrance
import { animate, onScroll, stagger } from 'animejs';

export function initStaggerLab() {
  const grid = document.getElementById('needleGrid');
  if (!grid) return;

  const cols = 15;
  const rows = 5;
  const total = cols * rows;

  grid.innerHTML = '';
  for (let i = 0; i < total; i++) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'kx-needle';
    btn.dataset.index = String(i);
    btn.setAttribute('aria-label', `Trigger vector wave from needle ${i + 1}`);
    btn.innerHTML = '<span class="kx-needle-bar"></span>';
    grid.appendChild(btn);
  }

  // Automatic wave entrance when scrolling into view
  animate('#needleGrid .kx-needle-bar', {
    id: 'Needle field scroll intro',
    scaleY: [
      { from: 0.2, to: 1.5, duration: 240, ease: 'out(3)' },
      { to: 1, duration: 360, ease: 'out(2)' },
    ],
    rotate: [
      { from: -45, to: 24, duration: 260, ease: 'out(2)' },
      { to: 0, duration: 420, ease: 'out(3)' },
    ],
    delay: stagger(24, { grid: [15, 5], from: 'center' }),
    autoplay: onScroll({
      id: 'Needle field observer',
      target: '#wave-field',
      enter: '85% start',
      leave: 'start end',
      sync: 'play none',
      repeat: false,
    }),
  });

  const waveBtns = document.querySelectorAll('[data-field-wave]');
  const firePreset = (mode) => {
    waveBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.fieldWave === mode));
    if (mode === 'first') {
      animate('#needleGrid .kx-needle-bar', {
        id: 'Needle sweep forward',
        rotate: [
          { from: 0, to: 68, duration: 220, ease: 'out(2)' },
          { to: -18, duration: 220, ease: 'inOut(2)' },
          { to: 0, duration: 340, ease: 'out(3)' },
        ],
        scaleY: [
          { from: 1, to: 1.55, duration: 200, ease: 'out(2)' },
          { to: 1, duration: 380, ease: 'out(3)' },
        ],
        delay: stagger(22, { grid: [15, 5], from: 'first' }),
      });
      return;
    }

    if (mode === 'last') {
      animate('#needleGrid .kx-needle-bar', {
        id: 'Needle sweep reverse',
        rotate: [
          { from: 0, to: -68, duration: 220, ease: 'out(2)' },
          { to: 18, duration: 220, ease: 'inOut(2)' },
          { to: 0, duration: 340, ease: 'out(3)' },
        ],
        scaleY: [
          { from: 1, to: 1.55, duration: 200, ease: 'out(2)' },
          { to: 1, duration: 380, ease: 'out(3)' },
        ],
        delay: stagger(22, { grid: [15, 5], from: 'last' }),
      });
      return;
    }

    animate('#needleGrid .kx-needle-bar', {
      id: 'Needle ripple center',
      rotate: [
        { from: 0, to: 52, duration: 220, ease: 'out(2)' },
        { to: -20, duration: 220, ease: 'inOut(2)' },
        { to: 0, duration: 360, ease: 'out(3)' },
      ],
      scaleY: [
        { from: 1, to: 1.6, duration: 190, ease: 'out(2)' },
        { to: 0.72, duration: 180, ease: 'inOut(2)' },
        { to: 1, duration: 320, ease: 'out(3)' },
      ],
      delay: stagger(28, { grid: [15, 5], from: 'center' }),
    });
  };

  grid.addEventListener('click', (ev) => {
    const needle = ev.target.closest('.kx-needle');
    if (!needle) return;
    const idx = Number(needle.dataset.index || 0);
    animate('#needleGrid .kx-needle-bar', {
      id: 'Needle ripple origin',
      rotate: [
        { from: 0, to: 56, duration: 210, ease: 'out(2)' },
        { to: 0, duration: 420, ease: 'outElastic(1.2, 0.7)' },
      ],
      scaleY: [
        { from: 1, to: 1.65, duration: 180, ease: 'out(2)' },
        { to: 1, duration: 380, ease: 'out(3)' },
      ],
      delay: stagger(26, { grid: [15, 5], from: idx }),
    });
  });

  waveBtns.forEach((btn) => {
    btn.addEventListener('click', () => firePreset(btn.dataset.fieldWave));
  });
}
