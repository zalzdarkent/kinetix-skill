# Server Integration, Docked Mode & Production Builds

---

## 1. Vite Dev Server (Simplest)

Add `@animatorkit/editor/vite` to your existing `vite.config.js` / `vite.config.mjs`:
```js
import { defineConfig } from 'vite';
import editor from '@animatorkit/editor/vite';

export default defineConfig({
  plugins: [editor()],
});
```
- The Vite plugin automatically injects `@animatorkit/editor` (or `@animatorkit/editor-kit` when installed) before page modules and serves saving + docked mode on the Vite dev origin.
- Do **not** start a separate `npm run editor` server or add a manual `__docked__/iframe.js` script tag.
- `vite build` and `vite preview` automatically exclude the editor.
- On HMR, call `scope.revert()` / `tl.revert()` before recreating timelines so rows do not register twice.

---

## 2. Non-Vite Servers (PHP, Laravel, Express, Static HTML) + `dist/` Production Builds

Use this architecture when your app is served by PHP/Apache/Nginx or a custom server and ships a compiled `dist/` bundle in production:

### Step A — `package.json` Scripts
```json
{
  "scripts": {
    "dev": "php -S localhost:8787",
    "build": "vite build",
    "build:watch": "vite build --watch",
    "editor": "animejs-editor serve"
  }
}
```

### Step B — `editor.config.json` (Narrow Scan Roots + Exclude `dist/`)
```json
{
  "$schema": "./node_modules/@animatorkit/editor/editor.config.schema.json",
  "scan": {
    "roots": ["assets/js/splash.js"],
    "exclude": ["dist", "build", "assets/vendor", "node_modules"]
  }
}
```
> Always exclude `dist/` and `build/`—duplicate IDs in generated bundles make **SAVE** fail with `"Several calls"`. Restart `npm run editor` after changing `editor.config.json`.

### Step C — Dev-Only Editor Mode vs. Production `dist/` in PHP
1. **Allow docked iframe ONLY in local dev editor mode**:
   If your backend sends `X-Frame-Options: SAMEORIGIN`, skip that header **only** when `APP_ENV === 'local'` and `?editor=1` is active (because docked mode hosts the page inside `http://localhost:7348`).
2. **In `<head>`**:
   - **Production / normal visits**: Load NO docked script and NO `node_modules/` paths.
   - **Local `?editor=1` dev visits**:
     ```html
     <script src="http://localhost:7348/__docked__/iframe.js"></script>
     <script type="importmap">
     {
       "imports": {
         "animejs": "/node_modules/animejs/dist/modules/index.js",
         "@animatorkit/editor": "/node_modules/@animatorkit/editor/editor.js"
       }
     }
     </script>
     ```
     *(If Editor Kit is installed without Vite, map `"@animatorkit/editor-kit": "/node_modules/@animatorkit/editor-kit/editor.js"` and `"@animatorkit/editor/": "/node_modules/@animatorkit/editor/"`, and import `'@animatorkit/editor-kit'`.)*
3. **Before `</body>`**:
   - **Local `?editor=1` dev visits** (editor MUST load before animation module, sharing the exact same `animejs` instance):
     ```html
     <script type="module">
       import '@animatorkit/editor';
       import '/assets/js/splash.js';
     </script>
     ```
   - **Production / normal visits** (self-contained tree-shaken Vite bundle—zero `node_modules/` required on server!):
     ```html
     <script type="module" src="/dist/splash.js?v=<?= filemtime('dist/splash.js') ?>"></script>
     ```
4. **Apache `.htaccess`**:
   If your PHP router rewrites unknown paths to `index.php`, whitelist `dist`:
   ```apache
   RewriteRule ^(assets|action|dist)(/|$) - [L,NC]
   ```

### Step D — Splash Screen Tip for Editor Mode
When editing a splash/intro overlay in `?editor=1` mode:
- Bypass `sessionStorage` skip so reloads keep the splash visible.
- Do not remove the splash DOM node or auto-dismiss on click while `data-splash-editor="1"` is set on `<html>`.

---

## 3. Save → Build → Reload Loop
- **SAVE writes source files only** (`assets/js/splash.js`). It does not run `vite build` or reload the page.
- In `?editor=1` mode (loading source ESM directly), reloading immediately reflects the saved source.
- Before verifying or deploying the production `dist/` page, run `npm run build` (or keep `npm run build:watch` running alongside `npm run dev` and `npm run editor`).

---

## 4. Troubleshooting Matrix

| Symptom | Root Cause & Fix |
| :--- | :--- |
| Editor panel does not appear | Dev entry not loaded before animation module, or `APP_ENV`/`?editor=1` guard inactive, or Vite plugin missing. |
| Docked mode shows blank frame / refused to connect | Backend sent `X-Frame-Options: SAMEORIGIN` or strict CSP `frame-ancestors` on the dev `?editor=1` route. |
| Animation missing from Objects list | Missing literal `id`, unsupported API, or app and editor loaded two different `animejs` module URLs. |
| SAVE button offline | `npm run editor` not running from project root, or port mismatch (`7348`). |
| `"Not found"` on SAVE | Source file is outside `scan.roots`, extension not in `.js/.ts/.jsx/.tsx/.html`, or `id` is not a literal string. |
| `"Several calls"` on SAVE | Duplicate `id` across files, or `dist/` / backup files were not excluded from `editor.config.json`. |
| `"Batch refused"` on SAVE | Fix the first reported issue (e.g. a non-inline variable or spread written after an editable field); batch saves are atomic. |
| Old animation after reload | Unsaved edits persist in `sessionStorage`, or `dist/` was not rebuilt after SAVE, or stale cache-buster query. |
