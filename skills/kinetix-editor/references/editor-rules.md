# Anime.js Editor Authoring Rules

Complete contract for writing native Anime.js v5 code that `@animatorkit/editor` (`v1.1.0+`) can register, scrub, edit, and **SAVE** back to source without errors.

---

## 1. Registered Call Shapes & Literal IDs

Only these calls create editor rows:
- `animate(targets, { id: 'Hero fade', ... })`
- `utils.set(targets, { id: 'Hero initial pose', ... })`
- `createTimeline({ id: 'Hero intro', ... })`
- `tl.add(targets, { id: 'Title rise', ... }, position)`
- `tl.add({ id: 'Pause beat', duration: 300 }, position)` (timeline timer)
- `tl.set(targets, { id: 'Snap visible', ... }, position)`
- `tl.call({ id: 'Trigger sound', callback: fn }, position)`
- `tl.sync({ id: 'Linked clip', target: animOrArray }, position)`
- `tl.label('Cards in', position)` (label name is its identity; must be unique in the timeline)
- `createLayout(root, { id: 'Cards layout', ... })`
- `layout.animate({ id: 'Cards enter', ... })`
- `layout.update(changeDOM, { id: 'Cards reflow', ... })`

ID rules:
- Use **plain-English title strings with spaces**—no dashes or camelCase (`'Blueprint outer frame'`, not `'blueprint-outer-frame'` or `'blueprintOuterFrame'`).
- **Never** generate IDs dynamically (no template literals, counters, variables, or loop indices).
- Top-level IDs (`animate`, `utils.set`, `createTimeline`, `createLayout`, `layout.update`) must be **unique across all scanned files** in `editor.config.json`.
- Timeline child IDs must be unique within their file; don't repeat the parent timeline's name inside child IDs.

---

## 2. Editable Values & Inline Factories

- **Editable**: Numbers, unit/color strings (`'12rem'`, `'#F5B700'`), property keyframes (`[{ to: 100, duration: 400 }, { to: 0, duration: 300 }]`), built-in ease strings (`'out(3)'`, `'outBack(1.4)'`), `cubicBezier(...)`, `linear(...)`, `muted: true|false`, and Editor Kit factories: `stagger(...)`, `utils.random({ min, max, perTarget, seed })`, `spring(...)`, `steps(...)`, `irregular(...)`, `autoplay: onScroll({ ... })`.
- **Keep factories inline**: Write `delay: stagger(60, { from: 'center' })` directly inside the call—**never** `const d = stagger(60); ... delay: d`. Saving replaces the expression at the call site.
- **Avoid custom function values & function eases**: Functions like `x: (_, i) => i * 80` break keyframe editing and saving. Use `stagger(80)` (or `stagger(80, { use: 'data-index' })` for custom ordering) instead.
- **Use object form for `random`**: `utils.random({ min: -80, max: 80, perTarget: true, seed: 7 })` is editable; positional `utils.random(-80, 80)` is not.
- **Explicit `{ from, to }` endpoints**: Always provide explicit `from` and `to` when start state matters for scrubbing backward or rebuilding.
- **Property keyframes vs top-level `keyframes`**: Use property keyframes (`y: [{ from: 16, to: -10, duration: 230 }, { to: 0, duration: 120 }]`); top-level `keyframes: [...]` has no editable rows.

---

## 3. Timelines & `tl.init()`

- Add children in playback order; declare every `tl.label('Name', pos)` **before** referencing it.
- Use `tl.set(targets, { id: '...', ... }, pos)` for instant changes—never `duration: 0`.
- Never pass `stagger()` or a function as `tl.set()`'s position argument (it throws).
- **Always call `tl.init()`** once at the end of timeline construction (and after rebuilds or async additions).
  - *Only exception*: A timeline containing a child that animates another timer/timeline's `progress` or `currentTime` (calling `init()` would fire its callbacks during construction).
- When combining an intro timeline and exit timeline on the same scene (e.g., a splash screen), animate **inner children** in `introTl` and **outer wrappers** in `exitTl` so calling `introTl.init()` and `exitTl.init()` never overwrite each other's resting state.

---

## 4. Settings (`utils.set`) & Reactive Accessors

Expose global non-animated constants to the editor via `utils.set()`:
```js
const config = {};
let introTl;

utils.set(config, {
  id: 'Scene config',
  accentColor: '#F5B700',
  itemCount: 8,
  onUpdate: () => {
    introTl?.revert();
    introTl = buildIntro(config);
  },
});
```

When animating a plain JS object that pushes side effects to DOM/Canvas, use **getter/setter accessors** rather than relying solely on `onUpdate` (because the editor applies edits as a seek with callbacks muted!):
```js
let blurPx = 0;
const backdrop = {
  get blur() { return blurPx; },
  set blur(v) {
    blurPx = v;
    $el.style.backdropFilter = `blur(${blurPx}px)`;
  },
};
```

---

## 5. Three.js Gizmo & Editor API

In dev-only code (after importing `@animatorkit/editor`):
```js
import { editor } from '@animatorkit/editor';

editor.config({
  three: {
    camera,
    renderer,
    render: () => renderer.render(scene, camera), // required if scene renders on demand
    // layer: 31, // use when post-processing composer draws the main scene
  },
});

editor.select('Hero intro'); // optionally pre-select a timeline/animation row
```
- Animate the raw `Object3D` through `import 'animejs/adapters/three'` (never `mesh.position` or `mesh.rotation` directly) and assign `mesh.name = 'Hero mesh'` so tracks have stable names.
- Pause playback to see and drag gizmo handles (the gizmo hides during active playback).

---

## 6. Free vs. Editor Kit Quick Reference

| Feature | Free (`@animatorkit/editor`) | Editor Kit (`@animatorkit/editor-kit`) |
| :--- | :---: | :---: |
| Timeline scrubbing, retiming, keyframes, muting, undo/redo | Yes | Yes |
| Power eases (`'out(3)'`) & `cubicBezier()` visual editor | Yes | Yes |
| Docked mode & direct source **SAVE** | Yes | Yes |
| Plays, displays, retimes, copies & saves Kit values in code | Yes | Yes |
| Visual editors for `stagger()`, `random()`, `onScroll()`, `spring()`, `steps()`, `irregular()` | View/retime/save only | Full visual editor |
| On-page 2D / SVG / Three.js transform gizmo | — | Yes |

Switch between editions:
- Activate Kit: `npx @animatorkit/editor@latest kit` (prompts interactively for user's key; never paste keys into commands or commit `.animatorkit/`).
- Revert to Free: `npx @animatorkit/editor free`.
