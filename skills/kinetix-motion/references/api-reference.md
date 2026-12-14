# Anime.js v5 API Reference

Verified against **`animejs@5.0.1`** installed ESM exports (`dist/modules/index.d.ts`).

---

## 1. Module Imports & Subpath Exports

Full entry:
```js
import {
  animate,
  createTimeline,
  createTimer,
  createAnimatable,
  createDraggable,
  createLayout,
  createScope,
  onScroll,
  waapi,
  svg,
  text,
  splitText,
  scrambleText,
  stagger,
  spring,
  cubicBezier,
  steps,
  irregular,
  linear,
  eases,
  utils,
  engine,
} from 'animejs';
```

Tree-shakeable subpath exports (from `package.json#exports`):
- `'animejs/timer'` → `createTimer`, `Timer`
- `'animejs/animation'` → `animate`, `JSAnimation`
- `'animejs/timeline'` → `createTimeline`, `Timeline`
- `'animejs/animatable'` → `createAnimatable`, `Animatable`
- `'animejs/draggable'` → `createDraggable`, `Draggable`
- `'animejs/scope'` → `createScope`, `Scope`
- `'animejs/events'` → `onScroll`, `ScrollObserver`
- `'animejs/engine'` → `engine`
- `'animejs/easings'` → `eases`, `cubicBezier`, `spring`, `steps`, `irregular`, `linear`
- `'animejs/layout'` → `createLayout`, `AutoLayout`
- `'animejs/utils'` → `set`, `get`, `remove`, `$`, `stagger`, `random`, `clamp`, `snap`, `wrap`, `mapRange`, `lerp`, `damp`, `round`, `roundPad`, `padStart`, `padEnd`, `degToRad`, `radToDeg`, `sync`, `keepTime`, `cleanInlineStyles`
- `'animejs/svg'` → `createDrawable`, `morphTo`, `createMotionPath`
- `'animejs/text'` → `splitText`, `split`, `scrambleText`
- `'animejs/waapi'` → `waapi` (`waapi.animate`)
- `'animejs/adapters/three'` → side-effect adapter registration + `getInstances`, `commitChanges`

---

## 2. Core Animation Primitives

### `animate(targets, params)`
Animates DOM elements, CSS transforms (`x`, `y`, `z`, `rotate`, `rotateX`, `rotateY`, `rotateZ`, `scale`, `scaleX`, `scaleY`, `skewX`, `skewY`), SVG attributes, and plain JS objects.
```js
const anim = animate('.card', {
  id: 'Card entrance',
  y: { from: 24, to: 0 },
  opacity: { from: 0, to: 1 },
  duration: 600,
  delay: stagger(60),
  ease: 'out(3)',
});
```
Instance controls: `.play()`, `.pause()`, `.resume()`, `.restart()`, `.reverse()`, `.alternate()`, `.seek(ms)`, `.complete()`, `.cancel()`, `.revert()`, `.stretch(newDuration)`, `.refresh()`.

### Property Keyframes & Duration Math
An animation-level `duration` is **divided across keyframes per property**, NOT applied to each keyframe:
| Syntax (with `duration: 3000`) | Behavior |
| :--- | :--- |
| `x: [0, 100]` | 1 tween of `3000ms` |
| `x: [0, 100, 200, 300]` | 3 transitions of `1000ms` each |
| `x: [{ to: 100 }, { to: 200 }, { to: 0 }]` | 3 transitions of `1000ms` each |
| `x: [{ to: 100, duration: 400 }, { to: 0, duration: 300 }]` | Explicit `400ms` + `300ms` (`700ms` total) |

Set explicit `duration` on each keyframe object whenever exact cadence matters (e.g., squash-and-stretch).

### `createTimeline(params)`
Orchestrates multi-step choreography with labels, offsets, and nested syncs.
```js
const tl = createTimeline({
  id: 'Hero intro',
  autoplay: true,
  defaults: { duration: 500, ease: 'out(3)' },
});

tl.label('Enter', 0)
  .add('.title', { id: 'Title rise', y: { from: 28, to: 0 }, opacity: { from: 0, to: 1 } }, 'Enter')
  .set('.badge', { id: 'Badge snap', opacity: 1 }, 'Enter+=120')
  .add('.card', { id: 'Cards cascade', y: { from: 20, to: 0 }, opacity: { from: 0, to: 1 } }, stagger(70, { start: 'Enter+=160' }))
  .call({ id: 'Mark ready', callback: () => console.log('done') }, '+=0')
  .init();
```

Timeline position tokens:
| Position | Meaning |
| :--- | :--- |
| omitted | Current timeline end |
| `500` | Absolute `500ms` (prefer numbers, never `'500ms'`) |
| `'+=200'` / `'-=200'` | Relative to current timeline end |
| `'*=.5'` | Multiply current iteration duration |
| `'<'` / `'<<'` | Previous child's END / START |
| `'<+=100'`, `'<-=100'`, `'<<+=100'`, `'<<-=100'` | Offset from previous child's end/start |
| `'Label'`, `'Label+=100'`, `'Label-=100'` | Named label anchor (must be declared first) |
| `stagger(80, { start: 'Label' })` | Spreads child start times per target (not allowed on `tl.set()`) |

### `createTimer(params)`
Frame-synced clock (`duration`, `loop`, `frameRate`, `onUpdate`, `onLoop`, `onComplete`) without targets. Ideal for Canvas/WebGL loops combined with `autoplay: onScroll({ sync: 'play pause' })`.

### `createAnimatable(targets, params)`
High-frequency reactive property setter (e.g., pointer tracking / magnetic hover) with automatic smoothing:
```js
const cursor = createAnimatable('.cursor', {
  x: 180,
  y: 180,
  ease: 'out(3)',
});
window.addEventListener('pointermove', (e) => {
  cursor.x(e.clientX);
  cursor.y(e.clientY);
});
```

### `waapi.animate(targets, params)`
Hardware-accelerated Web Animations API wrapper for ultra-lightweight off-main-thread UI motion (`transform`, `opacity`, `clipPath`, `filter`). Supports `.play()`, `.pause()`, `.reverse()`, `.seek()`, `.commitStyles()`, `.revert()`.

---

## 3. Specialized Modules

### SVG (`svg`)
- **`svg.createDrawable(selector, start?, end?)`**: Animates stroke reveal via `draw: ['0 0', '0 1']` (visible `[start end]` fractions).
- **`svg.morphTo(targetPath, precision?)`**: Morphs `d` on `<path>` or `points` on `<polygon>`/`<polyline>`.
- **`svg.createMotionPath(pathSelector)`**: Returns `{ translateX, translateY, rotate }` to spread **first** inside `animate()` / `tl.add()` params.

### Text (`splitText` & `scrambleText`)
- **`splitText(target, { lines?, words?, chars?, accessible?, includeSpaces? })`**:
  Use `{ words: { wrap: 'clip' }, chars: false }` or `{ chars: { wrap: 'clip' }, words: false }` for razor-sharp masked kinetic reveals. Animate `splitter.chars` / `splitter.words`, not the clip wrappers. Call `splitter.revert()` on cleanup.
- **`scrambleText({ text?, chars?, duration, ease })`**: Decodes/scrambles text; write `delay` on the owning animation (`delay: stagger(50)`), not inside `scrambleText()`.

### Layout (`createLayout`)
Automatic FLIP-free layout animation for DOM insertions, removals, sorting, filtering, and resizing:
```js
const layout = createLayout('.board', {
  id: 'Board layout',
  children: ['.card'],
  swapAt: { opacity: 1 },
  enterFrom: { opacity: 0, transform: 'translateY(12px)' },
  leaveTo: { opacity: 0 },
});
layout.update(() => reorderCards(), { id: 'Board reflow', duration: 420, ease: 'out(3)' });
```
Also supports `.record()` + `.animate()` when an external framework (React/Vue) mutates the DOM.

### Scroll (`onScroll`)
Attach directly to `autoplay`:
```js
animate('.section .art', {
  id: 'Art parallax',
  y: { from: 80, to: 0 },
  ease: 'linear',
  autoplay: onScroll({
    id: 'Art scroll observer',
    target: '.section',
    enter: 'end start',
    leave: 'start end',
    sync: 0.9, // 0..1 smoothing, true for direct scrub, or 'play pause' / 'play none' / 'restart none'
  }),
});
```

### Draggable (`createDraggable`)
Physics-enabled drag with bounds, velocity, snap, and spring release:
```js
const drag = createDraggable('.handle', {
  container: '.track',
  x: { snap: 40 },
  y: false,
  releaseEase: spring({ bounce: 0.3, duration: 500 }),
});
```

### Scope (`createScope`)
Manages responsive media queries and clean unmount/HMR teardown:
```js
const scope = createScope({
  root: '.hero',
  mediaQueries: {
    mobile: '(max-width: 640px)',
    reduced: '(prefers-reduced-motion: reduce)',
  },
}).add((self) => {
  const { mobile, reduced } = self.matches;
  if (reduced) return;
  animate('.title', { id: 'Title intro', y: { from: mobile ? 16 : 32, to: 0 }, opacity: { from: 0, to: 1 } });
});
// On unmount / HMR:
scope.revert();
```

### Three.js Adapter (`animejs/adapters/three`)
```js
import 'animejs/adapters/three';
import { getInstances, commitChanges } from 'animejs/adapters/three';
import { animate, stagger } from 'animejs';

mesh.name = 'Hero cube';
animate(mesh, {
  id: 'Hero cube spin',
  rotateY: { from: 0, to: 180 }, // degrees (XYZ Euler)
  y: { from: -1, to: 0 },
  opacity: { from: 0, to: 1 },   // writes mesh.material.opacity (set material.transparent = true)
  duration: 900,
  ease: 'out(3)',
});

// InstancedMesh / BatchedMesh:
animate(getInstances(instancedMesh), {
  id: 'Instances wave',
  y: { from: 0, to: 2 },
  delay: stagger(12),
});
```

---

## 4. Easings & Utilities

### Built-in Easing Families
- **Tunable power eases (default choice)**: `'out(3)'`, `'in(2)'`, `'inOut(2.5)'`
- **Custom Bezier**: `cubicBezier(0.22, 1, 0.36, 1)`
- **Linear & piecewise linear**: `'linear'`, `linear(0, '0.25 40%', 1)`
- **Spring physics**: `spring({ bounce: 0.35, duration: 650 })` or `spring({ mass: 1, stiffness: 120, damping: 14, velocity: 0 })`
- **Named shapes**: `'outQuad'`, `'inQuad'`, `'inOutSine'`, `'outCubic'`, `'outExpo'`, `'outBack(1.4)'`, `'outElastic(1.2, 0.6)'`, `'outBounce'`
- **Stepped / irregular**: `steps(6)`, `irregular(12, 0.6, 7)`

### Utility Helpers (`utils.*`)
- DOM / state: `utils.set(target, { id, ... })`, `utils.get(target, prop)`, `utils.remove(target)`, `utils.$(selector)`, `utils.cleanInlineStyles(anim)`
- Random & stagger: `stagger(val, { from, grid, axis, start, ease, use })`, `utils.random({ min, max, perTarget: true, seed: 7 })`
- Chainable math: `utils.clamp`, `utils.snap`, `utils.wrap`, `utils.mapRange`, `utils.lerp`, `utils.damp`, `utils.round`, `utils.roundPad`, `utils.padStart`, `utils.padEnd`, `utils.degToRad`, `utils.radToDeg`
- Engine config: `engine.timeUnit = 'ms' | 's'`, `engine.precision = 4`, `engine.pauseOnDocumentHidden = true`

---

## 5. Quick Migration Table (v3 → v5)

| Legacy v3 (DO NOT USE) | Modern v5 |
| :--- | :--- |
| `anime({ targets: '.box', translateX: 250 })` | `animate('.box', { id: 'Box slide', x: 250 })` |
| `anime.timeline({ easing: 'easeOutExpo' })` | `createTimeline({ id: 'Main', defaults: { ease: 'outExpo' } })` |
| `tl.add({ targets: '.a', opacity: [0, 1] }, '-=200')` | `tl.add('.a', { id: 'Fade', opacity: { from: 0, to: 1 } }, '-=200')` + `tl.init()` |
| `anime.stagger(100, { from: 'center' })` | `stagger(100, { from: 'center' })` |
| `anime.setDashoffset` | `svg.createDrawable('.path')` + `draw: ['0 0', '0 1']` |
| `anime.path('.route')` | `...svg.createMotionPath('.route')` (spread first) |
| `easing: 'spring(1, 80, 10, 0)'` | `ease: spring({ mass: 1, stiffness: 80, damping: 10, velocity: 0 })` |
| `direction: 'alternate'` | `alternate: true` |
| `endDelay` / `complete` / `update` | `loopDelay` / `onComplete` / `onUpdate` |
