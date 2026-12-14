---
name: kinetix-editor
description: >-
  Set up, author, validate, and visually tune Anime.js v5 animations using Anime.js Editor
  (@animatorkit/editor) and Editor Kit (@animatorkit/editor-kit). Use when integrating the
  in-browser visual timeline editor into Vite, PHP, or static web projects, fixing SAVE or
  docked-mode issues, configuring editor.config.json, or ensuring animations can be selected,
  scrubbed, edited, saved back to source, and reloaded cleanly.
---

# Kinetix Editor (for Anime.js Editor)

Make every Anime.js v5 animation **selectable, scrubbable, editable, saveable to source, and cleanly reloadable** in **Anime.js Editor (`@animatorkit/editor`)**—while keeping the editor strictly **dev-only**.

---

## Workflow

1. **Detect Editor Edition & Environment**
   - Check whether `node_modules/@animatorkit/editor-kit/package.json` exists alongside `@animatorkit/editor`.
     - **Free (`@animatorkit/editor`)**: Timeline editing, keyframes, power & `cubicBezier` eases, muting, undo/redo, docked mode, and direct source **SAVE**. Plays, retimes, copies, and saves Editor Kit values written in code.
     - **Editor Kit (`@animatorkit/editor-kit`)**: Unlocks visual editors for `stagger()`, `utils.random()`, `onScroll()`, `spring()`, `steps()`, `irregular()`, and the 2D/SVG/Three.js transform gizmo.
   - **Rule**: Whenever your code or the user's request uses an Editor Kit feature in a Free-only project, inform the user in one sentence that visually tuning it requires Editor Kit (`https://animejs.com/animatorkit`).
   - **License Rule**: Never modify, copy, bypass, or stub `@animatorkit/editor` or `@animatorkit/editor-kit`.

2. **Install & Configure the Editor**
   - Run the automated setup script (or `npx @animatorkit/editor` directly):
     ```bash
     node ./scripts/setup-editor.mjs <project-dir> [--scan-roots src]
     ```
   - For **Vite dev server**, **PHP / custom server + docked mode + importmap**, and **production `dist/` builds**, follow [references/server-integration.md](./references/server-integration.md).

3. **Author Save-Compatible Animation Code**
   - Follow every contract in [references/editor-rules.md](./references/editor-rules.md):
     - Load `@animatorkit/editor` **before** any animation module; app and editor MUST resolve the **exact same `animejs` module instance**.
     - Put a unique plain-English literal `id` (spaces, no dashes or camelCase, e.g. `'Hero intro'`, `'Title rise'`) on every `animate()`, `utils.set()`, `createTimeline()`, `tl.add()`, `tl.set()`, `tl.call()`, `tl.sync()`, `createLayout()`, `layout.animate()`, and `layout.update()`.
     - Keep editable values, eases, and factory calls (`stagger(...)`, `cubicBezier(...)`, `spring(...)`, `utils.random({ ... })`, `onScroll({ ... })`) **inline as literals** inside the call—never hoisted into variables or wrapped in custom functions.
     - Always call **`tl.init()`** at the end of every timeline construction.
     - Expose non-animated scene parameters via `utils.set(settingsObj, { id: 'Scene settings', ... })`.

4. **Run the Pre-Flight Verification Gate**
   - Before opening the browser, run:
     ```bash
     node ./scripts/check-editor-ready.mjs <project-dir>
     ```
   - Fix every reported error (duplicate IDs, missing `tl.init()`, unexcluded `dist/` in `editor.config.json`, or missing dev-only guard).

5. **Verify Live in Browser (End-to-End)**
   - Open the real dev URL (e.g., `http://localhost:5173/` or `http://localhost:8787/?editor=1` with `npm run editor` running on `7348`).
   - Confirm zero import errors and that the save server indicator is connected (green).
   - Select a timeline/animation, scrub forward & backward, edit one value and one timing position, click **SAVE**, inspect the source `git diff`, rebuild if using `dist/`, reload, and confirm the new value comes from the updated source.
   - Verify the **production URL** loads zero editor code and zero docked boot scripts.
