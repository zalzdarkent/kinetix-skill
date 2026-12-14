// site/src/animations/scrollLab.js
// Scroll-driven scrubbed progress rail & parallax plates via onScroll()
import { animate, onScroll, stagger } from 'animejs';

export function initScrollLab() {
  const railAnim = animate('.kx-scroll-rail-fill', {
    id: 'Scroll rail progress',
    scaleX: { from: 0, to: 1 },
    ease: 'linear',
    autoplay: onScroll({
      id: 'Scroll rail observer',
      target: '.kx-scroll-section',
      enter: '85% start',
      leave: '25% end',
      sync: 0.9,
    }),
  });

  const platesAnim = animate('.kx-scroll-plates .kx-plate', {
    id: 'Scroll plates entrance',
    y: { from: 36, to: 0 },
    opacity: { from: 0, to: 1 },
    duration: 560,
    delay: stagger(90),
    ease: 'out(3)',
    autoplay: onScroll({
      id: 'Scroll plates observer',
      target: '.kx-scroll-plates',
      enter: '88% start',
      leave: 'start end',
      sync: 'play none',
      repeat: false,
    }),
  });

  return { railAnim, platesAnim };
}
