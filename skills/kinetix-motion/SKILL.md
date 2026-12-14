---
name: kinetix-motion
description: >-
  Build, choreograph, audit, and bundle web animations powered by Anime.js v5 (modular ESM API).
  Use when creating or upgrading UI motion, timelines, SVG line drawing/morphing/motion paths,
  kinetic typography (splitText/scrambleText), layout transitions (createLayout), scroll-linked
  animations (onScroll), spring/stagger choreography, draggable interactions, WAAPI animations,
  or Three.js object animations with Anime.js.
---

# Kinetix Motion (for Anime.js v5)

Write clean, modular **Anime.js v5** animations that hold 60fps, respect `prefers-reduced-motion`, and remain compatible with **Anime.js Editor (`@animatorkit/editor`)** out of the box.

> **Never use legacy v3 syntax** (`anime({ targets: ... })`, `anime.timeline()`, `anime.stagger()`). Anime.js v5 uses named ESM imports and targets-first signatures (`animate(targets, params)`).

---

## Workflow

1. **Inspect & setup the project**
   - Check `package.json`, bundler (Vite / Next / PHP / static), and existing animation files.
   - To install and configure Anime.js (and optional Vite `dist/` bundle for PHP/static projects), run:
     ```bash
     node ./scripts/setup-animejs.mjs <project-dir> [--with-editor] [--vite-dist]
     ```
2. **Choose the right Anime.js v5 primitive**
   - See [references/api-reference.md](./references/api-reference.md) for the full module list and signatures.
   - Quick routing:
     - Single tween / staggered group → `animate(targets, params)` (or `waapi.animate()` for compositor-only lightweight UI motion)
     - Multi-step sequence / splash / logo reveal → `createTimeline(params)` + `.label()` + `.add()` + **`tl.init()`**
     - SVG stroke reveal / morph / route → `svg.createDrawable()`, `svg.morphTo()`, `svg.createMotionPath()`
     - Kinetic text / matrix decode → `splitText(target, { chars: { wrap: 'clip' } })` / `scrambleText()`
     - DOM reorder / enter / leave / resize → `createLayout(root, params)` + `layout.update()` (no manual FLIP)
     - Scroll trigger or scrub → `autoplay: onScroll({ target, enter, leave, sync })`
     - Drag + inertia + snap → `createDraggable(target, params)`
     - Responsive & reduced-motion branching → `createScope({ mediaQueries })`
     - High-frequency pointer/mouse follow → `createAnimatable(target, params)`
     - Three.js meshes, materials, uniforms, instanced meshes → `import 'animejs/adapters/three'`
3. **Scaffold or author Editor-friendly code**
   - Optionally start from a proven template:
     ```bash
     node ./scripts/scaffold-animation.mjs <pattern> --out <file.js>
     ```
     Available patterns: `hero-reveal`, `splash-doors`, `logo-pop`, `svg-draw`, `scroll-parallax`, `layout-cards`, `three-mesh`, `three-instanced-wave`, `canvas-particles`, `scroll-cinema`, `easing-visualizer`.
   - **Motion Craft Bar (Anti-Basic)**: Avoid single-shape or opacity-only demos. Combine at least **two coordinated motion layers** (e.g. primary hero/3D `InstancedMesh` + secondary `svg.createDrawable()`/`morphTo()` + ambient `createTimer()` or `onScroll()` depth), use explicit `{ from, to }` endpoints, and end every timeline with `tl.init()`.
   - For multi-beat choreography recipes (including squash-and-stretch logo reveals, sliding doors, SVG drawables, and Three.js), read [references/choreography-patterns.md](./references/choreography-patterns.md).
4. **Enforce performance, SVG pivots & accessibility**
   - Read [references/performance-a11y.md](./references/performance-a11y.md) before finalizing complex scenes.
   - Animate compositor transforms (`x`, `y`, `scale`, `rotate`, `skewX`, `opacity`) and SVG `draw`—avoid layout properties (`width`, `height`, `top`, `left`, `margin`) and avoid animating CSS variables.
   - On SVG shapes, use `translateX` / `translateY` (never `x` / `y` on `<rect>`/`<text>`/`<svg>` unless intentionally animating the SVG attribute) and set `transform-box: fill-box; transform-origin: 50% 50%;` on shapes without a `transform` attribute.
5. **Audit & verify**
   - Run the static auditor against your animation files:
     ```bash
     node ./scripts/audit-animejs.mjs <file-or-dir> --strict
     ```
   - If the project builds a production bundle (`dist/`), build with `npm run build` (using [assets/vite-dist.config.mjs](./assets/vite-dist.config.mjs) for PHP/static sites) and verify in a real browser with `0` console errors.
   - If visually tuning in **Anime.js Editor**, switch to the companion **`kinetix-editor`** skill.

---

## Non-Negotiable Rules

1. **v5 Modular Imports Only**: Import explicitly from `'animejs'` (or subpath exports like `'animejs/animation'`, `'animejs/svg'`, `'animejs/adapters/three'`).
2. **Always Call `tl.init()`**: End every `createTimeline()` construction with `tl.init()` (exception: a timeline driving another timer's `progress` or `currentTime`).
3. **Explicit Endpoints**: Write `{ from, to }` on animated properties so seeking, reversing, and timeline rebuilds render deterministically.
4. **Inline Editable Factories**: Write `stagger(...)`, `cubicBezier(...)`, `spring(...)`, `utils.random({ ... })`, and `onScroll({ ... })` inline in the call—never hoisted into helper variables if the code may be edited in Anime.js Editor.
5. **Reduced Motion**: Respect `prefers-reduced-motion: reduce` via `createScope({ mediaQueries })` or an early guard before constructing heavy motion.
6. **Zero Dev Leakage in Production**: Never import `@animatorkit/editor` in production bundles; serve built `dist/` files or tree-shaken bundles to end users.
