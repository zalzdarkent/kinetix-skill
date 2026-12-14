#!/usr/bin/env node
/**
 * self-test.mjs
 * Automated test suite verifying all skills, frontmatter, references, and CLI scripts.
 */

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const AUDIT = join(ROOT, 'skills/kinetix-motion/scripts/audit-animejs.mjs');
const SCAFFOLD = join(ROOT, 'skills/kinetix-motion/scripts/scaffold-animation.mjs');
const SETUP_ANIME = join(ROOT, 'skills/kinetix-motion/scripts/setup-animejs.mjs');
const SETUP_EDITOR = join(ROOT, 'skills/kinetix-editor/scripts/setup-editor.mjs');
const CHECK_EDITOR = join(ROOT, 'skills/kinetix-editor/scripts/check-editor-ready.mjs');

function runNode(script, args = []) {
  return spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });
}

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log(`  [PASS] ${name}`);
}

console.log('Running kinetix-skill self-test suite...\n');

// 1. Validate SKILL.md frontmatter & relative links
for (const skill of ['kinetix-motion', 'kinetix-editor']) {
  test(`SKILL.md valid frontmatter & links (${skill})`, () => {
    const skillDir = join(ROOT, 'skills', skill);
    const md = readFileSync(join(skillDir, 'SKILL.md'), 'utf8');
    assert.match(md, /^---\nname:\s+[a-z0-9-]+\ndescription:/, 'Missing YAML frontmatter');
    const links = [...md.matchAll(/\]\(\.\/([^)]+)\)/g)].map((m) => m[1]);
    assert.ok(links.length > 0, 'Expected relative links to references/scripts');
    for (const rel of links) {
      assert.ok(existsSync(join(skillDir, rel)), `Broken link in ${skill}/SKILL.md: ./${rel}`);
    }
  });
}

// 2. Test scaffold-animation.mjs across every pattern and audit every generated file with --strict
const workDir = mkdtempSync(join(tmpdir(), 'animejs-skill-test-'));
try {
  const patterns = [
    'hero-reveal', 'logo-pop', 'splash-doors', 'svg-draw', 'scroll-parallax',
    'layout-cards', 'three-mesh', 'three-instanced-wave', 'canvas-particles',
    'scroll-cinema', 'easing-visualizer',
  ];
  for (const pat of patterns) {
    test(`scaffold + strict audit (${pat})`, () => {
      const outFile = join(workDir, `${pat}.js`);
      const sc = runNode(SCAFFOLD, [pat, '--out', outFile]);
      assert.equal(sc.status, 0, `scaffold failed: ${sc.stderr}`);
      const au = runNode(AUDIT, [outFile, '--strict', '--json']);
      assert.equal(au.status, 0, `strict audit failed for ${pat}:\n${au.stdout}\n${au.stderr}`);
      const data = JSON.parse(au.stdout);
      assert.equal(data.errors.length, 0);
      assert.equal(data.warnings.length, 0);
    });
  }

  // 3. Test audit-animejs.mjs catches intentionally broken code
  test('audit-animejs catches v3 API, duplicate ids, missing tl.init(), dynamic id, layout props', () => {
    const badFile = join(workDir, 'bad.js');
    writeFileSync(badFile, `
import { animate, createTimeline } from 'animejs';
anime({ targets: '.legacy', translateX: 100 });
const badTl = createTimeline({ id: \`dyn-\${1}\` });
badTl.add('.x', { id: 'Zero step', duration: 0, opacity: 1 }, 0);
animate('.dup', { id: 'Same id', width: 200, x: (_, i) => i * 10 });
animate('.dup2', { id: 'Same id', '--glow': 1 });
`, 'utf8');
    const res = runNode(AUDIT, [badFile, '--json']);
    assert.equal(res.status, 1, 'Expected audit to fail on broken file');
    const data = JSON.parse(res.stdout);
    const rules = new Set(data.findings.map((f) => f.rule));
    for (const expected of ['legacy-v3-api', 'missing-tl-init', 'dynamic-id', 'duplicate-id', 'non-compositor-prop', 'function-value', 'css-var-animation', 'zero-duration-add']) {
      assert.ok(rules.has(expected), `Expected rule "${expected}" to trigger. Got: ${[...rules].join(', ')}`);
    }
  });

  // 4. Test setup-animejs.mjs + setup-editor.mjs + check-editor-ready.mjs on synthetic PHP project
  test('setup-animejs + setup-editor + check-editor-ready on synthetic PHP project', () => {
    const phpProj = join(workDir, 'php-app');
    mkdirSync(join(phpProj, 'assets/js'), { recursive: true });
    writeFileSync(join(phpProj, 'index.php'), '<?php echo "ok";', 'utf8');
    writeFileSync(join(phpProj, '.htaccess'), 'RewriteRule ^(assets|action)(/|$) - [L,NC]\n', 'utf8');
    writeFileSync(join(phpProj, 'package.json'), JSON.stringify({
      name: 'php-app',
      dependencies: { animejs: '^5.0.1' },
      devDependencies: { '@animatorkit/editor': '^1.1.0' },
    }, null, 2), 'utf8');

    const sc = runNode(SCAFFOLD, ['splash-doors', '--out', join(phpProj, 'assets/js/splash.js')]);
    assert.equal(sc.status, 0);

    const setupA = runNode(SETUP_ANIME, [phpProj, '--with-editor', '--vite-dist', '--no-install']);
    assert.equal(setupA.status, 0, setupA.stderr);
    assert.ok(existsSync(join(phpProj, 'vite.config.mjs')));
    assert.ok(existsSync(join(phpProj, 'editor.config.json')));
    assert.match(readFileSync(join(phpProj, '.htaccess'), 'utf8'), /dist/);

    const setupE = runNode(SETUP_EDITOR, [phpProj, '--scan-roots', 'assets/js/splash.js', '--no-install']);
    assert.equal(setupE.status, 0, setupE.stderr);

    const check = runNode(CHECK_EDITOR, [phpProj, '--json']);
    assert.equal(check.status, 0, `check-editor-ready failed:\n${check.stdout}\n${check.stderr}`);
    const report = JSON.parse(check.stdout);
    assert.equal(report.ready, true);
  });
} finally {
  rmSync(workDir, { recursive: true, force: true });
}

console.log(`\nAll ${passed} tests passed!`);
