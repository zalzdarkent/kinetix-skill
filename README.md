<div align="center">

<img src="./docs/media/banner.png" alt="kinetix-skill — Open Agent Skills for Web Motion powered by Anime.js v5 & Anime.js Editor" width="100%" />

<br />
<br />

# kinetix-skill

**Unofficial community Agent Skills, verified API references, and zero-dependency CLI tools for web motion powered by [Anime.js v5](https://animejs.com) and [Anime.js Editor](https://animejs.com/editor) (`@animatorkit/editor`).**

<p>
  <a href="https://github.com/zalzdarkent/kinetix-skill/releases/tag/v0.1.0"><img src="https://img.shields.io/badge/release-v0.1.0-FF4B4B?style=flat-square&logo=github" alt="Release v0.1.0" /></a>
  <a href="https://animejs.com"><img src="https://img.shields.io/badge/Powered%20by-Anime.js%20v5.0%2B-F5B700?style=flat-square&logo=javascript&logoColor=0B1120" alt="Powered by Anime.js v5.0+" /></a>
  <a href="https://animejs.com/editor"><img src="https://img.shields.io/badge/Editor-%40animatorkit%2Feditor-38BDF8?style=flat-square" alt="Anime.js Editor" /></a>
  <a href="https://nodejs.org"><img src="https://img.shields.io/badge/Node-%3E%3D18-4ADE80?style=flat-square&logo=node.js&logoColor=0B1120" alt="Node >= 18" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-94A3B8?style=flat-square" alt="MIT License" /></a>
  <a href="https://github.com/zalzdarkent/kinetix-skill/stargazers"><img src="https://img.shields.io/github/stars/zalzdarkent/kinetix-skill?style=flat-square&color=F5B700" alt="GitHub Stars" /></a>
</p>

<p>
  <a href="https://www.buymeacoffee.com/zalzdarkent">
    <img src="https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?style=for-the-badge&logo=buy-me-a-coffee&logoColor=000000" alt="Buy Me a Coffee" />
  </a>
  <a href="https://saweria.co/zalzdarkent">
    <img src="https://img.shields.io/badge/Saweria-FAAD14?style=for-the-badge&logo=ko-fi&logoColor=000000" alt="Support on Saweria" />
  </a>
</p>

<p>
  <a href="#-live-motion-showcase">Showcase</a> &bull;
  <a href="#-quick-install">Quick Install</a> &bull;
  <a href="#-included-skills">Skills</a> &bull;
  <a href="#-cli-scripts-zero-dependencies">CLI Scripts</a> &bull;
  <a href="#-workflow-architecture">Workflow</a> &bull;
  <a href="#-support-this-project">Support</a>
</p>

</div>

---

## Why This Skill Exists

Most AI coding agents still hallucinate **legacy Anime.js v3** syntax (`anime({ targets: ... })`, `anime.timeline()`, `anime.stagger()`), forget `tl.init()`, animate layout-thrashing CSS properties, or write dynamic function values that break **Anime.js Editor's SAVE** button.

**`kinetix-skill`** fixes all of that out of the box—teaching your coding agent (**Antigravity**, **Claude Code**, **Cursor**, **Codex**, and any Open Agent Skills host) the complete **Anime.js v5** modular API plus executable scripts to **setup, scaffold, audit, and verify** animations automatically.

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

## 📦 Included Skills

| Skill | Entry | What Your Agent Learns |
| :--- | :--- | :--- |
| **`kinetix-motion`** | [`skills/kinetix-motion/SKILL.md`](./skills/kinetix-motion/SKILL.md) | Full **Anime.js v5** modular ESM API (`animate`, `createTimeline`, `createTimer`, `createAnimatable`, `createDraggable`, `createLayout`, `createScope`, `onScroll`, `waapi`, `svg`, `splitText`, `scrambleText`, `spring`, `stagger`, `Three.js` adapter), 60fps compositor discipline, SVG pivot rules, `prefers-reduced-motion`, and Vite `dist/` bundling for PHP/static servers. |
| **`kinetix-editor`** | [`skills/kinetix-editor/SKILL.md`](./skills/kinetix-editor/SKILL.md) | Authoring rules for **`@animatorkit/editor`** & **Editor Kit** (literal IDs, inline factories, `tl.init()`, `utils.set()` configs, reactive accessors, Three.js gizmo), dev-only Vite plugin vs PHP/custom server docked mode, `editor.config.json`, and `SAVE → build → reload` verification. |

---

## 🛠 CLI Scripts (Zero Dependencies)

All scripts run directly on **Node.js >= 18** with **zero npm dependencies**:

| Script | Description |
| :--- | :--- |
| [`setup-animejs.mjs`](./skills/kinetix-motion/scripts/setup-animejs.mjs) | Detects Vite / PHP / Next / Static projects, installs `animejs` (`--with-editor`, `--vite-dist`), writes `vite.config.mjs` & `editor.config.json`, and whitelists `dist/` in Apache `.htaccess`. |
| [`scaffold-animation.mjs`](./skills/kinetix-motion/scripts/scaffold-animation.mjs) | Generates 7 production-ready, Editor-compliant animation modules (`hero-reveal`, `logo-pop`, `splash-doors`, `svg-draw`, `scroll-parallax`, `layout-cards`, `three-mesh`). |
| [`audit-animejs.mjs`](./skills/kinetix-motion/scripts/audit-animejs.mjs) | Static auditor that catches legacy v3 APIs, missing `tl.init()`, missing/duplicate/dynamic `id`s, function property values, `duration: 0` adds, and layout-thrashing properties (`width`, `height`, `top`, `left`, CSS variables). |
| [`setup-editor.mjs`](./skills/kinetix-editor/scripts/setup-editor.mjs) | Configures `@animatorkit/editor` for Vite or non-Vite/PHP servers with narrow `editor.config.json` scan roots and dev-only docked boot snippets. |
| [`check-editor-ready.mjs`](./skills/kinetix-editor/scripts/check-editor-ready.mjs) | Pre-flight readiness gate checking installed versions, Free vs Editor Kit edition, `dist/` exclusion, save server wiring, and static source audit. |

<details>
<summary><strong>See CLI Usage & Real Output Examples</strong></summary>

```bash
# 1. Scaffold a "Final Result" squash-and-stretch logo timeline
node skills/kinetix-motion/scripts/scaffold-animation.mjs logo-pop --out src/logo-reveal.js

# 2. Audit your animation files strictly (JSON output supported via --json)
node skills/kinetix-motion/scripts/audit-animejs.mjs src/ --strict

# 3. Verify Anime.js Editor readiness on any project
node skills/kinetix-editor/scripts/check-editor-ready.mjs /path/to/your-project
```

Example output from `check-editor-ready.mjs`:
```text
Anime.js Editor Readiness Check — /path/to/your-project
  [PASS] animejs: animejs ^5.0.1
  [PASS] @animatorkit/editor: ^1.1.0 (Free edition)
  [PASS] scan.roots: 1 source file(s) matched (assets/js/splash.js)
  [PASS] dist-exclusion: Generated output folders excluded cleanly.
  [PASS] save-server: Configured via npm script "editor": "animejs-editor serve"
  [PASS] source-audit: 0 errors, 0 warnings across 2 unique top-level id(s).

Result: READY
```

</details>

---

## 🧭 Workflow Architecture

```mermaid
flowchart LR
    A["1. Setup & Scaffold<br/>setup-animejs.mjs / scaffold-animation.mjs"] --> B["2. Author v5 Motion<br/>Literal IDs · Explicit from/to · tl.init()"]
    B --> C["3. Audit & Pre-Flight<br/>audit-animejs.mjs --strict<br/>check-editor-ready.mjs"]
    C --> D["4. Visual Tune & SAVE<br/>Anime.js Editor (Dev Only)"]
    D -->|Writes clean source| B
    C --> E["5. Production Build<br/>vite build → dist/ (Zero Editor Code)"]
```

---

## 🎛 Free Editor vs. Editor Kit

| Capability | Free (`@animatorkit/editor`) | Editor Kit (`@animatorkit/editor-kit`) |
| :--- | :---: | :---: |
| Timeline scrubbing, retiming, keyframes, muting, undo/redo | ✅ | ✅ |
| Power eases (`out(3)`) & `cubicBezier()` curve editor | ✅ | ✅ |
| Docked mode & direct source **SAVE** | ✅ | ✅ |
| Plays, displays, retimes, copies & saves Kit values in code | ✅ | ✅ |
| Visual editors for `stagger()`, `random()`, `onScroll()`, `spring()`, `steps()`, `irregular()` | View / retime / save | ✅ Full visual editor |
| On-page 2D / SVG / Three.js transform gizmo | — | ✅ |

> Get Editor Kit at [animejs.com/animatorkit](https://animejs.com/animatorkit).

---

## 🧪 Self-Test Suite

Verify all skill frontmatter, relative links, all 7 scaffold templates, broken-code detection rules, and PHP setup/readiness flows:

```bash
npm test
```

---

## 💖 Support This Project

If **`kinetix-skill`** saves you time or helps your AI agent ship cleaner web animations, consider supporting its development:

<p>
  <a href="https://www.buymeacoffee.com/zalzdarkent">
    <img src="https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?style=for-the-badge&logo=buy-me-a-coffee&logoColor=000000" alt="Buy Me a Coffee" />
  </a>
  <a href="https://saweria.co/zalzdarkent">
    <img src="https://img.shields.io/badge/Saweria-FAAD14?style=for-the-badge&logo=ko-fi&logoColor=000000" alt="Support on Saweria" />
  </a>
</p>

- ⭐ **Star this repository** on GitHub so other developers & AI engineers can discover it.
- 🐛 **Open an issue or PR** — see [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines.

---

## 📄 Disclaimer & License

- **Unofficial Community Project**: `kinetix-skill` is an independent, community-built Agent Skills toolkit created for developers using **Anime.js v5** and **Anime.js Editor**. It is **not affiliated with, sponsored by, or endorsed by** Anime.js or Julian Garnier. All trademarks belong to their respective owners.
- **License**: This repository (skills, references, templates, and CLI scripts) is released under the **[MIT License](./LICENSE)**.
- **Third-Party Packages**: **Anime.js** is MIT licensed; **`@animatorkit/editor`** is governed by the official Anime.js Editor License (this repository never bundles, copies, or redistributes the editor package).
