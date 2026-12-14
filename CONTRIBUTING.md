# Contributing to `kinetix-skill`

Contributions are welcome! Whether it's a new Anime.js v5 choreography pattern, an additional auditor rule, or a framework setup guide, here's how to contribute cleanly:

## Guidelines

1. **Stay 100% Anime.js v5**: Never add legacy v3 syntax (`anime({ targets })`, `anime.timeline()`).
2. **Keep Skills Concise**: Put procedural checklists in `SKILL.md` and detailed API docs/recipes in `references/` (progressive disclosure).
3. **Zero Dependencies for Scripts**: Keep all `.mjs` CLI tools under `skills/*/scripts/` dependency-free (Node.js >= 18 built-ins only).
4. **Editor Compatibility**: Every scaffolded template must pass `audit-animejs.mjs --strict` with `0` errors and `0` warnings.
5. **Respect Licenses**: Never copy, modify, or commit `@animatorkit/editor` or `@animatorkit/editor-kit` package source files.

## Running Tests

Before opening a pull request, run:

```bash
npm test
```

All tests must pass with exit code `0`.
