# Performance, SVG Pivots & Accessibility (Anime.js v5)

Target **60fps under 4x CPU throttling** while remaining fully accessible.

---

## 1. Compositor-First Properties
- **Animate**: `x`, `y`, `z`, `translateX`, `translateY`, `rotate`, `rotateX`, `rotateY`, `rotateZ`, `scale`, `scaleX`, `scaleY`, `skewX`, `skewY`, `opacity`, and SVG `draw`.
- **Avoid animating**: `width`, `height`, `top`, `left`, `right`, `bottom`, `margin`, `padding`, `border-width`, `font-size`, or `filter: blur(...)` during continuous motion.
- **Avoid animating CSS custom properties** (`'--x': 100`): CSS variables are inherited, restyling the element and every descendant on every frame. If a pseudo-element truly requires one, register it with `@property` and `inherits: false` on the narrowest element.
- **Use `waapi.animate()`** for simple UI micro-interactions that can run completely off the main thread.

---

## 2. Layout Thrashing & Layer Discipline
- Read layout (`getBoundingClientRect`, `offsetWidth`, `getComputedStyle`) **once** during setup or on resize—never inside `onUpdate`, `onRender`, or an accessor setter after a style write.
- Only set `will-change: transform` while an element actively animates, and remove it in `onComplete` so layers do not consume permanent GPU memory or rasterize blurrily at zoomed scale.
- Pause offscreen loops with `autoplay: onScroll({ sync: 'play pause' })` so hidden sections stop ticking.
- Size Canvas / WebGL buffers to `renderedSize * Math.min(devicePixelRatio, 2)`, accounting for CSS scale transforms.

---

## 3. SVG Transform & Pivot Rules (Critical)
1. **Center pivot by default**: Add once to your stylesheet for animated SVG shapes:
   ```css
   svg :is(path, line, polyline, polygon, rect, circle, ellipse, text, image, use):not([transform]) {
     transform-box: fill-box;
     transform-origin: 50% 50%;
   }
   ```
2. **Baseline pivot for squash-and-stretch groups**: On a `<g class="letter">` whose child paths do not animate transforms, set `transform-box: fill-box; transform-origin: 50% 88%;`.
3. **Animated children inside a transformed `<g>`**: Do NOT use `transform-box: fill-box` on the parent `<g>` (its bounding box changes every frame, causing wobble). Use `transform-box: view-box; transform-origin: 400px 300px;` in viewBox units.
4. **Never animate CSS transforms on an SVG element that has a `transform="..."` attribute**: CSS `transform` replaces the SVG attribute. Wrap it in a parent `<g transform="...">` and animate the inner element.
5. **Always use `translateX` / `translateY` on SVG elements**: On `<rect>`, `<text>`, `<svg>`, `<image>`, `<use>`, writing `x` / `y` animates the SVG attribute rather than CSS `translateX` / `translateY`.
6. **Never set CSS `stroke-dasharray: none` on `svg.createDrawable()` targets**: CSS presentation rules override the SVG `stroke-dasharray` attribute set by `createDrawable()`.

---

## 4. Accessibility (`prefers-reduced-motion`)
Always honor reduced motion preferences:
- **With `createScope`**:
  ```js
  import { createScope, animate } from 'animejs';

  const scope = createScope({
    mediaQueries: { reduced: '(prefers-reduced-motion: reduce)' },
  }).add((self) => {
    if (self.matches.reduced) return;
    animate('.hero-card', { id: 'Hero card enter', y: { from: 20, to: 0 }, opacity: { from: 0, to: 1 } });
  });
  ```
- **Splash screens / overlays**: Check `window.matchMedia('(prefers-reduced-motion: reduce)').matches` synchronously in `<head>` to hide/skip the overlay before first paint, preventing flash-of-splash.
- Provide instant keyboard (`Escape` / `Enter` / `Space`) and pointer dismiss on any full-screen intro overlay.
