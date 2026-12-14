<div align="center">

<img src="./docs/media/banner.png" alt="kinetix-skill — Open Agent Skills for Web Motion powered by Anime.js v5 & Anime.js Editor" width="100%" />

<br />
<br />

# kinetix-skill

**Unofficial community Agent Skills, verified API references, and zero-dependency CLI tools for web motion powered by [Anime.js v5](https://animejs.com) and [Anime.js Editor](https://animejs.com/editor) (`@animatorkit/editor`).**

<p>
  <a href="https://github.com/zalzdarkent/kinetix-skill/releases/tag/v0.2.0"><img src="https://img.shields.io/badge/release-v0.2.0-FF4B4B?style=flat-square&logo=github" alt="Release v0.2.0" /></a>
  <a href="https://animejs.com"><img src="https://img.shields.io/badge/Powered%20by-Anime.js%20v5.0%2B-F5B700?style=flat-square&logo=javascript&logoColor=0B1120" alt="Powered by Anime.js v5.0+" /></a>
  <a href="https://animejs.com/editor"><img src="https://img.shields.io/badge/Editor-%40animatorkit%2Feditor-38BDF8?style=flat-square" alt="Anime.js Editor" /></a>
  <a href="https://nodejs.org"><img src="https://img.shields.io/badge/Node-%3E%3D18-4ADE80?style=flat-square&logo=node.js&logoColor=0B1120" alt="Node >= 18" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-94A3B8?style=flat-square" alt="MIT License" /></a>
  <a href="https://github.com/zalzdarkent/kinetix-skill/stargazers"><img src="https://img.shields.io/github/stars/zalzdarkent/kinetix-skill?style=flat-square&color=F5B700" alt="GitHub Stars" /></a>
</p>

<p>
  <a href="https://zalzdarkent.github.io/kinetix-skill/">
    <img src="https://img.shields.io/badge/Live%20Demo-KINETIX%20Showcase-FF4B4B?style=for-the-badge&logo=vite&logoColor=FFFFFF" alt="Live Demo" />
  </a>
  <a href="https://saweria.co/zalzdarkent">
    <img src="https://img.shields.io/badge/Saweria-FAAD14?style=for-the-badge&logo=ko-fi&logoColor=000000" alt="Support on Saweria" />
  </a>
</p>

<p>
  <a href="https://zalzdarkent.github.io/kinetix-skill/">Live Demo</a> &bull;
  <a href="#-live-motion-showcase">Showcase</a> &bull;
  <a href="#-quick-install">Quick Install</a>
</p>

</div>

---

## ✨ Live Motion Showcase

### 1. Spatial Landing Page Motion Showcase (`FORMWORK®`)
Scroll choreography, aperture reveal, editorial typography, and interactive Three.js monolith motion captured from a real React + Vite landing page:

<div align="center">
  <img src="./docs/media/demo-showcase.gif" alt="FORMWORK Landing Page Motion Showcase" width="820" />
</div>

### 2. Docked Anime.js Editor Integration (`@animatorkit/editor`)
Every scaffolded and authored animation uses stable plain-English literal `id`s, explicit `{ from, to }` endpoints, and `tl.init()`—ready to scrub, retime, and **SAVE** straight back to source code in Vite, React, PHP, or static web projects:

<div align="center">
  <img src="./docs/media/editor-docked.png" alt="Anime.js Editor Docked Timeline on FORMWORK Landing Page" width="820" />
</div>

---

## 🚀 Quick Install

### Recommended — `skills` CLI
```bash
npx skills add zalzdarkent/kinetix-skill
```

### Project / Workspace Install (Antigravity, Claude Code, Cursor, Codex)
```bash
git clone https://github.com/zalzdarkent/kinetix-skill.git /tmp/kinetix-skill
mkdir -p .agents/skills
cp -r /tmp/kinetix-skill/skills/kinetix-motion .agents/skills/
cp -r /tmp/kinetix-skill/skills/kinetix-editor .agents/skills/
```

### Global User Install
```bash
mkdir -p ~/.agents/skills
cp -r /tmp/kinetix-skill/skills/kinetix-motion ~/.agents/skills/
cp -r /tmp/kinetix-skill/skills/kinetix-editor ~/.agents/skills/
```

---

<details>
<summary><strong>📦 Included Skills &amp; CLI Scripts</strong></summary>

<br />

### Included Skills

| Skill | Entry | What Your Agent Learns |
| :--- | :--- | :--- |
| **`kinetix-motion`** | [`skills/kinetix-motion/SKILL.md`](./skills/kinetix-motion/SKILL.md) | Full **Anime.js v5** modular ESM API (`animate`, `createTimeline`, `createTimer`, `createAnimatable`, `createDraggable`, `createLayout`, `createScope`, `onScroll`, `waapi`, `svg`, `splitText`, `scrambleText`, `spring`, `stagger`, `Three.js` adapter), 60fps compositor discipline, SVG pivot rules, `prefers-reduced-motion`, and Vite `dist/` bundling for PHP/static servers. |
| **`kinetix-editor`** | [`skills/kinetix-editor/SKILL.md`](./skills/kinetix-editor/SKILL.md) | Authoring rules for **`@animatorkit/editor`** & **Editor Kit** (literal IDs, inline factories, `tl.init()`, `utils.set()` configs, reactive accessors, Three.js gizmo), dev-only Vite plugin vs PHP/custom server docked mode, `editor.config.json`, and `SAVE → build → reload` verification. |

### CLI Scripts (Zero Dependencies, Node >= 18)

| Script | Description |
| :--- | :--- |
| [`setup-animejs.mjs`](./skills/kinetix-motion/scripts/setup-animejs.mjs) | Detects Vite / PHP / Next / Static projects, installs `animejs` (`--with-editor`, `--vite-dist`), writes `vite.config.mjs` & `editor.config.json`, and whitelists `dist/` in Apache `.htaccess`. |
| [`scaffold-animation.mjs`](./skills/kinetix-motion/scripts/scaffold-animation.mjs) | Generates 7 production-ready, Editor-compliant animation modules (`hero-reveal`, `logo-pop`, `splash-doors`, `svg-draw`, `scroll-parallax`, `layout-cards`, `three-mesh`). |
| [`audit-animejs.mjs`](./skills/kinetix-motion/scripts/audit-animejs.mjs) | Static auditor that catches legacy v3 APIs, missing `tl.init()`, missing/duplicate/dynamic `id`s, function property values, `duration: 0` adds, and layout-thrashing properties (`width`, `height`, `top`, `left`, CSS variables). |
| [`setup-editor.mjs`](./skills/kinetix-editor/scripts/setup-editor.mjs) | Configures `@animatorkit/editor` for Vite or non-Vite/PHP servers with narrow `editor.config.json` scan roots and dev-only docked boot snippets. |
| [`check-editor-ready.mjs`](./skills/kinetix-editor/scripts/check-editor-ready.mjs) | Pre-flight readiness gate checking installed versions, Free vs Editor Kit edition, `dist/` exclusion, save server wiring, and static source audit. |

```bash
# Scaffold a "Final Result" squash-and-stretch logo timeline
node skills/kinetix-motion/scripts/scaffold-animation.mjs logo-pop --out src/logo-reveal.js

# Audit your animation files strictly (JSON output supported via --json)
node skills/kinetix-motion/scripts/audit-animejs.mjs src/ --strict

# Verify Anime.js Editor readiness on any project
node skills/kinetix-editor/scripts/check-editor-ready.mjs /path/to/your-project

# Run the built-in self-test suite
npm test
```

</details>

<details>
<summary><strong>🧭 Workflow Architecture &amp; Free vs. Editor Kit</strong></summary>

<br />

```mermaid
flowchart LR
    A["1. Setup & Scaffold<br/>setup-animejs.mjs / scaffold-animation.mjs"] --> B["2. Author v5 Motion<br/>Literal IDs · Explicit from/to · tl.init()"]
    B --> C["3. Audit & Pre-Flight<br/>audit-animejs.mjs --strict<br/>check-editor-ready.mjs"]
    C --> D["4. Visual Tune & SAVE<br/>Anime.js Editor (Dev Only)"]
    D -->|Writes clean source| B
    C --> E["5. Production Build<br/>vite build → dist/ (Zero Editor Code)"]
```

| Capability | Free (`@animatorkit/editor`) | Editor Kit (`@animatorkit/editor-kit`) |
| :--- | :---: | :---: |
| Timeline scrubbing, retiming, keyframes, muting, undo/redo | ✅ | ✅ |
| Power eases (`out(3)`) & `cubicBezier()` curve editor | ✅ | ✅ |
| Docked mode & direct source **SAVE** | ✅ | ✅ |
| Plays, displays, retimes, copies & saves Kit values in code | ✅ | ✅ |
| Visual editors for `stagger()`, `random()`, `onScroll()`, `spring()`, `steps()`, `irregular()` | View / retime / save | ✅ Full visual editor |
| On-page 2D / SVG / Three.js transform gizmo | — | ✅ |

> Get Editor Kit at [animejs.com/animatorkit](https://animejs.com/animatorkit).

</details>

---

## 📄 Disclaimer & License

- **Unofficial Community Project**: `kinetix-skill` is an independent, community-built Agent Skills toolkit created for developers using **Anime.js v5** and **Anime.js Editor**. It is **not affiliated with, sponsored by, or endorsed by** Anime.js or Julian Garnier. All trademarks belong to their respective owners.
- **License**: Released under the **[MIT License](./LICENSE)**. See [CONTRIBUTING.md](./CONTRIBUTING.md) to contribute.
- **Support**: <a href="https://saweria.co/zalzdarkent">Saweria</a> &bull; ⭐ Star this repo if it helps you!
