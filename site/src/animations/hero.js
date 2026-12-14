// site/src/animations/hero.js
// Hero choreography ("Final Result" squash-and-stretch + splitText + createAnimatable reticle)
import { createTimeline, createAnimatable, svg, splitText, stagger, cubicBezier } from 'animejs';

export function initHeroChoreography() {
  const bpFrame = svg.createDrawable('.hero-bp-frame');
  const bpAxis = svg.createDrawable('.hero-bp-axis');
  const bpCorners = svg.createDrawable('.hero-bp-corner');
  const swoosh = svg.createDrawable('.hero-swoosh');
  const leadSplit = splitText('.hero-lead-text', { words: { wrap: 'clip' }, chars: false });

  const heroTl = createTimeline({
    id: 'Hero showcase intro',
    autoplay: true,
  });

  heroTl
    .label('Frame', 0)
    .add(bpFrame, {
      id: 'Hero blueprint frame',
      draw: ['0 0', '0 1'],
      duration: 640,
      ease: cubicBezier(0.22, 1, 0.36, 1),
    }, 'Frame')
    .add(bpAxis, {
      id: 'Hero blueprint axes',
      draw: ['0 0', '0 1'],
      duration: 500,
      delay: stagger(45),
      ease: 'out(3)',
    }, 'Frame+=90')
    .add(bpCorners, {
      id: 'Hero gold corners',
      draw: ['0 0', '0 1'],
      duration: 380,
      delay: stagger(40),
      ease: 'out(3)',
    }, 'Frame+=160')
    .add('.hero-meta', {
      id: 'Hero eyebrow reveal',
      opacity: { from: 0, to: 1 },
      y: { from: -10, to: 0 },
      duration: 420,
      ease: 'out(3)',
    }, 'Frame+=140')

    .label('POP', 380)
    .add('.hero-cube', {
      id: 'Hero cube crouch',
      opacity: { from: 0, to: 1, duration: 90, ease: 'out(2)' },
      translateY: { from: 12, to: 12, duration: 140 },
      scaleY: { from: 1, to: 0.6, duration: 140, ease: 'inOut(3)' },
      scaleX: { from: 1, to: 1.3, duration: 140, ease: 'inOut(3)' },
      skewX: { from: 0, to: -6, duration: 140, ease: 'inOut(3)' },
    }, 'POP-=140')
    .add('.hero-cube', {
      id: 'Hero cube launch',
      translateY: [
        { from: 12, to: -22, duration: 280, ease: 'out(3)' },
        { to: 1, duration: 220, delay: 50, ease: 'in(2)' },
        { to: -5, duration: 140, ease: 'out(2)' },
        { to: 0, duration: 130, ease: 'in(2)' },
      ],
      scaleY: [
        { to: 1.42, duration: 90, ease: 'out(2)' },
        { to: 1, duration: 230, ease: 'outSine' },
        { to: 0.76, duration: 70, delay: 160, ease: 'out(2)' },
        { to: 1, duration: 230, ease: 'outQuad' },
      ],
      scaleX: [
        { to: 0.76, duration: 90, ease: 'out(2)' },
        { to: 1, duration: 230, ease: 'outSine' },
        { to: 1.22, duration: 70, delay: 160, ease: 'out(2)' },
        { to: 1, duration: 230, ease: 'outQuad' },
      ],
      skewX: { to: 0, duration: 180, ease: 'out(2)' },
      rotate: [
        { from: 0, to: -300, duration: 400, ease: 'out(2)' },
        { to: -360, duration: 360, ease: 'outBack(1.4)' },
      ],
    }, 'POP')
    .add('.hero-letter', {
      id: 'Hero letters pop',
      opacity: { from: 0, to: 1, duration: 110, ease: 'out(2)' },
      skewX: { from: -12, to: -12, duration: 200 },
      translateY: [
        { from: 22, to: -12, duration: 230, ease: cubicBezier(0.225, 1, 0.915, 0.98) },
        { to: 0, duration: 120, delay: 20, ease: 'inQuad' },
      ],
      scaleX: [
        { from: 0.25, to: 0.85, duration: 230, ease: 'outQuad' },
        { to: 1.08, duration: 120, delay: 75, ease: 'inOutSine' },
        { to: 1, duration: 240, delay: 20, ease: 'outQuad' },
      ],
      scaleY: [
        { from: 0.4, to: 1.48, duration: 120, ease: 'outSine' },
        { to: 0.6, duration: 120, delay: 165, ease: 'inOutSine' },
        { to: 1.18, duration: 170, delay: 20, ease: 'outQuad' },
        { to: 1, duration: 180, delay: 15, ease: 'outQuad' },
      ],
    }, stagger(52, { from: 'center', start: 'POP' }))
    .add('.hero-letter-center', {
      id: 'Hero center squish',
      scaleY: [
        { to: 0.54, duration: 100, ease: 'out(3)' },
        { to: 1, duration: 640, ease: 'outElastic(1.9, 0.58)' },
      ],
      scaleX: [
        { to: 1.3, duration: 60, ease: 'outSine' },
        { to: 1, duration: 700, ease: 'outElastic(1.9, 0.58)' },
      ],
    }, 'POP+=540')

    .label('SWEEP', 'POP+=720')
    .add('.hero-letter', {
      id: 'Hero letters upright',
      skewX: { to: 0, duration: 840, ease: 'outElastic(1.1, 0.85)' },
    }, 'SWEEP')
    .add(swoosh, {
      id: 'Hero swoosh draw',
      draw: ['0 0', '0 1'],
      duration: 340,
      ease: 'out(3)',
    }, 'SWEEP')

    .label('PUNCH', 'SWEEP+=300')
    .add('.kx-logo-stage', {
      id: 'Hero camera punch',
      scale: [
        { from: 1, to: 1.045, duration: 90, ease: 'out(2)' },
        { to: 1, duration: 500, ease: 'inOutSine' },
      ],
    }, 'PUNCH')
    .add('.hero-cube', {
      id: 'Hero cube hop',
      translateY: [
        { to: -7, duration: 160, ease: 'out(2)' },
        { to: 0, duration: 150, ease: 'in(2)' },
      ],
      scaleY: [
        { to: 1.15, duration: 160 },
        { to: 0.72, duration: 70 },
        { to: 1, duration: 240, ease: 'outBack(2)' },
      ],
      scaleX: [
        { to: 0.88, duration: 160 },
        { to: 1.24, duration: 70 },
        { to: 1, duration: 240, ease: 'outBack(2)' },
      ],
    }, 'PUNCH')

    .label('Details', 'SWEEP+=120')
    .add(leadSplit.words, {
      id: 'Hero lead words',
      y: { from: '115%', to: '0%' },
      opacity: { from: 0, to: 1 },
      duration: 460,
      delay: stagger(18),
      ease: cubicBezier(0.16, 1, 0.3, 1),
    }, 'Details')
    .add('.hero-cta-group', {
      id: 'Hero CTA buttons',
      y: { from: 16, to: 0 },
      opacity: { from: 0, to: 1 },
      duration: 420,
      ease: 'out(3)',
    }, 'Details+=240')
    .add('.hero-metric-item', {
      id: 'Hero metric cards',
      y: { from: 14, to: 0 },
      opacity: { from: 0, to: 1 },
      duration: 380,
      delay: stagger(65),
      ease: 'out(3)',
    }, 'Details+=320');

  heroTl.init();

  const replayBtn = document.getElementById('replayHeroBtn');
  if (replayBtn) {
    replayBtn.addEventListener('click', () => {
      heroTl.restart();
    });
  }

  // Smooth magnetic cursor reticle powered by createAnimatable()
  const reticleEl = document.querySelector('.kx-reticle');
  if (reticleEl && window.matchMedia('(pointer: fine)').matches) {
    const reticle = createAnimatable(reticleEl, {
      x: 220,
      y: 220,
      opacity: 250,
      ease: 'out(3)',
    });
    window.addEventListener('pointermove', (ev) => {
      reticle.opacity(1);
      reticle.x(ev.clientX);
      reticle.y(ev.clientY);
    }, { passive: true });
    document.addEventListener('pointerleave', () => {
      reticle.opacity(0);
    });
  }

  return heroTl;
}
