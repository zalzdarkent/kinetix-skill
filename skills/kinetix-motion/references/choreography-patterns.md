# Anime.js v5 Choreography Patterns

Production-tested recipes that follow Disney motion principles and stay 100% compatible with Anime.js Editor (`@animatorkit/editor`).

---

## 1. "Final Result" Squash-and-Stretch Logo Pop
Inspired by the official `animejs.com/editor` showcase:
- **Anticipation crouch** → **Airborne arc + 360° spin** → **Center-out letter squash-and-stretch** → **Impact squish on center letter** → **Elastic italic un-skew** → **Accent draw + camera punch + celebratory hop**.

```js
import { createTimeline, svg, stagger, cubicBezier } from 'animejs';

const swoosh = svg.createDrawable('.logo-swoosh');

const tl = createTimeline({ id: 'Logo reveal', autoplay: true });

tl.label('POP', 200)
  .add('.logo-dot', {
    id: 'Dot crouch',
    opacity: { from: 0, to: 1, duration: 90, ease: 'out(2)' },
    translateY: { from: 10, to: 10, duration: 150 },
    scaleY: { from: 1, to: 0.62, duration: 150, ease: 'inOut(3)' },
    scaleX: { from: 1, to: 1.28, duration: 150, ease: 'inOut(3)' },
    skewX: { from: 0, to: -6, duration: 150, ease: 'inOut(3)' },
  }, 'POP-=150')
  .add('.logo-dot', {
    id: 'Dot launch',
    translateY: [
      { from: 10, to: -16, duration: 280, ease: 'out(3)' },
      { to: 1, duration: 220, delay: 50, ease: 'in(2)' },
      { to: -3.5, duration: 150, ease: 'out(2)' },
      { to: 0, duration: 140, ease: 'in(2)' },
    ],
    scaleY: [
      { to: 1.4, duration: 90, ease: 'out(2)' },
      { to: 1, duration: 240, ease: 'outSine' },
      { to: 0.78, duration: 70, delay: 160, ease: 'out(2)' },
      { to: 1, duration: 240, ease: 'outQuad' },
    ],
    scaleX: [
      { to: 0.78, duration: 90, ease: 'out(2)' },
      { to: 1, duration: 240, ease: 'outSine' },
      { to: 1.2, duration: 70, delay: 160, ease: 'out(2)' },
      { to: 1, duration: 240, ease: 'outQuad' },
    ],
    skewX: { to: 0, duration: 180, ease: 'out(2)' },
    rotate: [
      { from: 0, to: -300, duration: 420, ease: 'out(2)' },
      { to: -360, duration: 380, ease: 'outBack(1.4)' },
    ],
  }, 'POP')
  .add('.logo-letter', {
    id: 'Letters pop',
    opacity: { from: 0, to: 1, duration: 110, ease: 'out(2)' },
    skewX: { from: -12, to: -12, duration: 200 },
    translateY: [
      { from: 16, to: -10, duration: 230, ease: cubicBezier(0.225, 1, 0.915, 0.98) },
      { to: 0, duration: 120, delay: 20, ease: 'inQuad' },
    ],
    scaleX: [
      { from: 0.25, to: 0.85, duration: 230, ease: 'outQuad' },
      { to: 1.08, duration: 120, delay: 75, ease: 'inOutSine' },
      { to: 1, duration: 240, delay: 20, ease: 'outQuad' },
    ],
    scaleY: [
      { from: 0.4, to: 1.46, duration: 120, ease: 'outSine' },
      { to: 0.62, duration: 120, delay: 165, ease: 'inOutSine' },
      { to: 1.18, duration: 170, delay: 20, ease: 'outQuad' },
      { to: 1, duration: 180, delay: 15, ease: 'outQuad' },
    ],
  }, stagger(50, { from: 'center', start: 'POP' }))
  .add('.logo-letter-center', {
    id: 'Center letter squish',
    scaleY: [
      { to: 0.56, duration: 105, ease: 'out(3)' },
      { to: 1, duration: 640, ease: 'outElastic(1.9, 0.58)' },
    ],
    scaleX: [
      { to: 1.28, duration: 60, ease: 'outSine' },
      { to: 1, duration: 700, ease: 'outElastic(1.9, 0.58)' },
    ],
  }, 'POP+=550')
  .label('SWEEP', 'POP+=740')
  .add('.logo-letter', {
    id: 'Letters upright',
    skewX: { to: 0, duration: 860, ease: 'outElastic(1.1, 0.85)' },
  }, 'SWEEP')
  .add(swoosh, {
    id: 'Swoosh draw',
    draw: ['0 0', '0 1'],
    duration: 320,
    ease: 'out(3)',
  }, 'SWEEP')
  .label('PUNCH', 'SWEEP+=300')
  .add('.logo-stage', {
    id: 'Camera punch',
    scale: [
      { from: 1, to: 1.045, duration: 90, ease: 'out(2)' },
      { to: 1, duration: 520, ease: 'inOutSine' },
    ],
  }, 'PUNCH')
  .init();
```

---

## 2. Masked Kinetic Typography (`splitText`)
Clean editorial reveal without blurry AI slop:
```js
import { createTimeline, splitText, stagger, cubicBezier } from 'animejs';

const heading = splitText('.hero-heading', { words: { wrap: 'clip' }, chars: false });
const copy = splitText('.hero-copy', { words: { wrap: 'clip' }, chars: false });

const tl = createTimeline({ id: 'Editorial hero', autoplay: true });

tl.add(heading.words, {
  id: 'Heading words rise',
  y: { from: '115%', to: '0%' },
  opacity: { from: 0, to: 1 },
  duration: 560,
  delay: stagger(45),
  ease: cubicBezier(0.16, 1, 0.3, 1),
}, 0)
  .add(copy.words, {
    id: 'Copy words rise',
    y: { from: '115%', to: '0%' },
    opacity: { from: 0, to: 1 },
    duration: 480,
    delay: stagger(18),
    ease: cubicBezier(0.16, 1, 0.3, 1),
  }, 240)
  .add('.hero-cta', {
    id: 'CTA enter',
    y: { from: 16, to: 0 },
    opacity: { from: 0, to: 1 },
    duration: 420,
    ease: 'out(3)',
  }, 480)
  .init();
```

---

## 3. Architectural Split-Door Splash Exit (Non-Conflicting Wrapper Rule)
Keep intro animations on **inner children** and exit animations on **outer wrappers** so calling both `introTl.init()` and `exitTl.init()` never fights over the same target's initial pose:
```js
const exitTl = createTimeline({ id: 'Splash exit', autoplay: false });

exitTl
  .label('Clear', 0)
  .add('.splash-stage', {
    id: 'Stage recede',
    opacity: { from: 1, to: 0 },
    scale: { from: 1, to: 0.96 },
    y: { from: 0, to: -14 },
    duration: 280,
    ease: 'in(2)',
  }, 'Clear')
  .label('Doors part', 160)
  .add('.splash-door-left', {
    id: 'Left door slide',
    x: { from: '0%', to: '-102%' },
    duration: 560,
    ease: cubicBezier(0.76, 0, 0.24, 1),
  }, 'Doors part')
  .add('.splash-door-right', {
    id: 'Right door slide',
    x: { from: '0%', to: '102%' },
    duration: 560,
    ease: cubicBezier(0.76, 0, 0.24, 1),
  }, 'Doors part')
  .init();
```

---

## 4. SVG Line Draw + Morph + Motion Path
- **Line draw**: Never override SVG `stroke-dasharray` in CSS on elements passed to `svg.createDrawable()` (CSS overrides SVG presentation attributes!).
- **Motion path**: Always place `...svg.createMotionPath('#route')` **first** in the parameter object, before `id`, so Anime.js Editor can still rewrite fields after the spread.

```js
import { animate, svg } from 'animejs';

animate(svg.createDrawable('.blueprint-line'), {
  id: 'Blueprint trace',
  draw: ['0 0', '0 1'],
  duration: 700,
  ease: 'out(3)',
});

animate('.vehicle', {
  ...svg.createMotionPath('#route-curve'),
  id: 'Vehicle follow route',
  duration: 2200,
  ease: 'inOut(2)',
  loop: true,
});
```

---

## 5. `createLayout` Card Filtering & Reorder
- Root stays mounted and does not change position when its size changes.
- Hide leaving elements with a non-`!important` CSS class (`.card.is-hidden { display: none; }`) inside `layout.update()`, then remove from DOM in `onComplete`.
- Write `enterFrom` / `leaveTo` with CSS properties (`transform: 'translateY(12px)'`), not `x` / `y` shorthands.

---

## 6. Scroll-Driven Reveal vs. Scrubbed Parallax
- **One-shot reveal**: `sync: 'play none', repeat: false`
- **Play while visible**: `sync: 'play pause'` (default)
- **Smoothed scrub**: `sync: 0.9` with `ease: 'linear'`
- Always put `onScroll({ id: '...', ... })` inline inside `autoplay:`.

---

## 7. Three.js `InstancedMesh` Wave (`animejs/adapters/three`)
Animate hundreds of 3D instances in a single draw call while keeping every track editable in Anime.js Editor:
```js
import 'animejs/adapters/three';
import { getInstances, commitChanges } from 'animejs/adapters/three';
import { animate, stagger } from 'animejs';

instancedMesh.name = 'Monolith grid';
const instances = getInstances(instancedMesh);

animate(instances, {
  id: 'Monolith wave',
  y: [
    { from: 0, to: 1.4, duration: 600, ease: 'out(3)' },
    { to: 0, duration: 750, ease: 'inOut(2)' },
  ],
  rotateY: { from: 0, to: 90, duration: 1350, ease: 'inOut(2)' },
  delay: stagger(28, { grid: [12, 12], from: 'center' }),
  loop: true,
  onUpdate: () => commitChanges(instancedMesh),
});
```

---

## 8. Generative Canvas 2D Particle Engine (`createTimer` + `utils.random`)
Animate plain JS particle objects with deterministic seeded randomness (`utils.random({ min, max, perTarget: true, seed })`) and render at 60fps with `createTimer`:
```js
import { animate, createTimer, stagger, utils } from 'animejs';

const particles = Array.from({ length: 120 }, () => ({ x: 0, y: 0, r: 2, alpha: 0.8 }));

animate(particles, {
  id: 'Particles scatter',
  x: utils.random({ min: -240, max: 240, perTarget: true, seed: 7 }),
  y: utils.random({ min: -140, max: 140, perTarget: true, seed: 13 }),
  duration: 1200,
  delay: stagger(6),
  ease: 'outElastic(1.1, 0.7)',
});

createTimer({
  onUpdate: () => {
    // Draw particles onto 2D canvas context
  },
});
```

---

## 9. Live Easing & Spring Curve Visualizer
Sample any Anime.js easing function (`spring()`, `cubicBezier()`, `steps()`, `irregular()`, `'outElastic(1.4, 0.5)'`) directly via `eases` or calling the returned easing function `fn(t)` for `t` in `[0..1]` to plot real-time SVG paths.

