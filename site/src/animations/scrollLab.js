// site/src/animations/scrollLab.js
// Sticky 3-act scroll-driven SVG morph theater powered by onScroll({ sync: 0.85 })
import { createTimeline, onScroll, svg } from 'animejs';

export function initScrollLab() {
  const pctEl = document.getElementById('scrollPctReadout');
  const scrollArc = svg.createDrawable('.scroll-arc-draw');
  const crossX = svg.createDrawable('.scroll-cross-x');
  const crossY = svg.createDrawable('.scroll-cross-y');

  const theaterTl = createTimeline({
    id: 'Scroll morph theater',
    autoplay: onScroll({
      id: 'Scroll theater observer',
      target: '.kx-scroll-theater',
      enter: 'start start',
      leave: 'end end',
      sync: 0.85,
    }),
    onUpdate: (self) => {
      if (pctEl) {
        const pct = Math.round(self.progress * 100);
        pctEl.textContent = `${String(pct).padStart(3, '0')}%`;
      }
    },
  });

  theaterTl
    // Continuous progress rail & outer dial rotation across full scroll (0 -> 3000)
    .label('Act one', 0)
    .add('.kx-h-rail-fill', {
      id: 'Scroll rail progress',
      scaleX: { from: 0, to: 1 },
      duration: 3000,
      ease: 'linear',
    }, 0)
    .add('.scroll-dial-outer', {
      id: 'Scroll outer dial spin',
      rotate: { from: 0, to: 360 },
      duration: 3000,
      ease: 'linear',
    }, 0)
    .add('.scroll-dial-inner', {
      id: 'Scroll inner dial counter spin',
      rotate: { from: 0, to: -240 },
      duration: 3000,
      ease: 'linear',
    }, 0)
    .add(scrollArc, {
      id: 'Scroll arc trace',
      draw: ['0 0', '0 1'],
      duration: 1800,
      ease: 'inOut(2)',
    }, 0)

    // Act 1 (0 -> 1000): Circle -> Hyperbolic Star
    .add('#scrollMorphPrimary', {
      id: 'Scroll morph to star',
      d: svg.morphTo('#sPrim1'),
      stroke: '#F5B700',
      rotate: { from: 0, to: 45 },
      scale: { from: 0.92, to: 1.06 },
      duration: 1000,
      ease: 'inOut(2)',
    }, 'Act one')
    .add('#scrollMorphCore', {
      id: 'Scroll core to star',
      d: svg.morphTo('#sCore1'),
      rotate: { from: 0, to: -90 },
      duration: 1000,
      ease: 'inOut(2)',
    }, 'Act one')

    // Act 2 (1000 -> 2000): Star -> Liquid Knot + Reel Shift to 02 / TENSION
    .label('Act two', 1000)
    .add('.kx-chapter-reel', {
      id: 'Chapter reel to 02',
      y: { from: '0%', to: '-33.333%' },
      duration: 450,
      ease: 'inOut(3)',
    }, 'Act two')
    .add('.kx-word-reel', {
      id: 'Word reel to tension',
      y: { from: '0%', to: '-33.333%' },
      duration: 450,
      ease: 'inOut(3)',
    }, 'Act two')
    .add('#scrollMorphPrimary', {
      id: 'Scroll morph to knot',
      d: svg.morphTo('#sPrim2'),
      stroke: '#38BDF8',
      rotate: 135,
      scale: 1.12,
      duration: 1000,
      ease: 'inOut(2)',
    }, 'Act two')
    .add('#scrollMorphCore', {
      id: 'Scroll core to knot',
      d: svg.morphTo('#sCore2'),
      rotate: -180,
      duration: 1000,
      ease: 'inOut(2)',
    }, 'Act two')

    // Act 3 (2000 -> 3000): Knot -> Diamond Crystal + Reel Shift to 03 / CRYSTAL + Crosshair Lock
    .label('Act three', 2000)
    .add('.kx-chapter-reel', {
      id: 'Chapter reel to 03',
      y: '-66.666%',
      duration: 450,
      ease: 'inOut(3)',
    }, 'Act three')
    .add('.kx-word-reel', {
      id: 'Word reel to crystal',
      y: '-66.666%',
      duration: 450,
      ease: 'inOut(3)',
    }, 'Act three')
    .add('#scrollMorphPrimary', {
      id: 'Scroll morph to diamond',
      d: svg.morphTo('#sPrim3'),
      stroke: '#FF4B4B',
      rotate: 180,
      scale: 1,
      duration: 1000,
      ease: 'inOut(2)',
    }, 'Act three')
    .add('#scrollMorphCore', {
      id: 'Scroll core to square',
      d: svg.morphTo('#sCore3'),
      rotate: -225,
      duration: 1000,
      ease: 'inOut(2)',
    }, 'Act three')
    .add(crossX, {
      id: 'Crosshair horizontal lock',
      draw: ['0.5 0.5', '0 1'],
      duration: 600,
      ease: 'out(3)',
    }, 'Act three+=250')
    .add(crossY, {
      id: 'Crosshair vertical lock',
      draw: ['0.5 0.5', '0 1'],
      duration: 600,
      ease: 'out(3)',
    }, 'Act three+=250');

  theaterTl.init();
  return theaterTl;
}
