#!/usr/bin/env node
/**
 * check-editor-ready.mjs
 * Pre-flight verification gate for Anime.js Editor (@animatorkit/editor) readiness.
 *
 * Usage:
 *   node check-editor-ready.mjs [project-dir] [--json]
 */

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { auditFiles } from '../../kinetix-motion/scripts/audit-animejs.mjs';

const VALID_SCAN_EXTS = new Set(['.js', '.ts', '.jsx', '.tsx', '.html', '.mjs']);

function printHelp() {
  console.log(`Usage: node check-editor-ready.mjs [project-dir] [--json]

Checks:
  1. package.json has animejs@^5 and @animatorkit/editor installed
  2. Edition detection (Free vs Editor Kit)
  3. editor.config.json validity, scan.roots resolution, and dist/build exclusion
  4. Vite plugin OR package.json "editor" save server script
  5. Static Anime.js v5 / Editor ID & tl.init() audit on scanned source files
`);
}

function collectFromRoot(projectDir, rootEntry, excludeSet) {
  const abs = resolve(projectDir, rootEntry);
  if (!existsSync(abs)) return [];
  const st = statSync(abs);
  if (st.isFile()) return [abs];
  const out = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        if (excludeSet.has(entry.name)) continue;
        walk(join(dir, entry.name));
      } else if (entry.isFile() && VALID_SCAN_EXTS.has(extname(entry.name).toLowerCase())) {
        out.push(join(dir, entry.name));
      }
    }
  };
  walk(abs);
  return out;
}

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) {
  printHelp();
  process.exit(0);
}

const jsonMode = args.includes('--json');
const posArg = args.find((a) => !a.startsWith('-'));
const projectDir = resolve(posArg || '.');

const checks = [];
const addCheck = (name, status, detail) => checks.push({ name, status, detail });

// 1. package.json & dependencies
const pkgPath = join(projectDir, 'package.json');
let pkg = null;
if (!existsSync(pkgPath)) {
  addCheck('package.json', 'fail', 'Missing package.json in project root.');
} else {
  pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
  const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}), ...(pkg.optionalDependencies || {}) };
  const animeVer = deps.animejs;
  const editorVer = deps['@animatorkit/editor'];
  const hasKit = existsSync(join(projectDir, 'node_modules/@animatorkit/editor-kit/package.json'));

  if (!animeVer) {
    addCheck('animejs', 'fail', 'animejs is not listed in package.json.');
  } else if (!/(\^|~|>=)?\s*5\./.test(animeVer)) {
    addCheck('animejs', 'warn', `animejs version "${animeVer}" may not match v5 required by @animatorkit/editor.`);
  } else {
    addCheck('animejs', 'pass', `animejs ${animeVer}`);
  }

  if (!editorVer) {
    addCheck('@animatorkit/editor', 'fail', '@animatorkit/editor is not listed in package.json.');
  } else {
    addCheck('@animatorkit/editor', 'pass', `${editorVer} (${hasKit ? 'Editor Kit installed' : 'Free edition'})`);
  }
}

// 2. editor.config.json
const cfgPath = join(projectDir, 'editor.config.json');
let scannedFiles = [];
if (!existsSync(cfgPath)) {
  addCheck('editor.config.json', 'fail', 'Missing editor.config.json. Run setup-editor.mjs or `npx @animatorkit/editor`.');
} else {
  try {
    const cfg = JSON.parse(readFileSync(cfgPath, 'utf8'));
    const roots = cfg?.scan?.roots || [];
    const exclude = cfg?.scan?.exclude || [];
    const excludeSet = new Set(['node_modules', '.git', '.claude', ...exclude]);

    if (roots.length === 0) {
      addCheck('scan.roots', 'warn', 'editor.config.json has no scan.roots; narrowing roots speeds up SAVE and prevents ambiguity.');
    } else {
      for (const r of roots) {
        if (!/[*?]/.test(r)) {
          scannedFiles.push(...collectFromRoot(projectDir, r, excludeSet));
        }
      }
      if (scannedFiles.length === 0) {
        addCheck('scan.roots', 'fail', `scan.roots (${JSON.stringify(roots)}) matched 0 source files.`);
      } else {
        addCheck('scan.roots', 'pass', `${scannedFiles.length} source file(s) matched (${roots.join(', ')})`);
      }
    }

    const hasDistDir = existsSync(join(projectDir, 'dist'));
    if (hasDistDir && !excludeSet.has('dist')) {
      addCheck('dist-exclusion', 'fail', 'dist/ exists but is NOT in editor.config.json scan.exclude (duplicate IDs will break SAVE).');
    } else {
      addCheck('dist-exclusion', 'pass', 'Generated output folders excluded cleanly.');
    }
  } catch (err) {
    addCheck('editor.config.json', 'fail', `Invalid JSON: ${err.message}`);
  }
}

// 3. Server wiring (Vite plugin OR package.json "editor" script)
const viteFile = ['vite.config.ts', 'vite.config.mts', 'vite.config.js', 'vite.config.mjs']
  .find((f) => existsSync(join(projectDir, f)));
const viteUsesPlugin = viteFile
  ? /@animatorkit\/editor\/vite/.test(readFileSync(join(projectDir, viteFile), 'utf8'))
  : false;
const hasEditorScript = Boolean(pkg?.scripts?.editor);

if (viteUsesPlugin) {
  addCheck('save-server', 'pass', `Configured via Vite plugin in ${viteFile}`);
} else if (hasEditorScript) {
  addCheck('save-server', 'pass', `Configured via npm script "editor": "${pkg.scripts.editor}"`);
} else {
  addCheck('save-server', 'fail', 'Neither @animatorkit/editor/vite plugin nor package.json "editor" script found.');
}

// 4. Audit scanned animation source files
let auditResult = null;
if (scannedFiles.length > 0) {
  auditResult = auditFiles(scannedFiles, projectDir);
  if (auditResult.errors.length > 0) {
    addCheck('source-audit', 'fail', `${auditResult.errors.length} error(s), ${auditResult.warnings.length} warning(s) in scanned files.`);
  } else if (auditResult.warnings.length > 0) {
    addCheck('source-audit', 'warn', `0 errors, ${auditResult.warnings.length} warning(s) across ${auditResult.uniqueTopLevelIds} id(s).`);
  } else {
    addCheck('source-audit', 'pass', `0 errors, 0 warnings across ${auditResult.uniqueTopLevelIds} unique top-level id(s).`);
  }
}

const failures = checks.filter((c) => c.status === 'fail');
const report = {
  projectDir,
  ready: failures.length === 0,
  checks,
  auditFindings: auditResult ? auditResult.findings : [],
  kitFeaturesUsed: auditResult ? auditResult.kitFeaturesUsed : [],
};

if (jsonMode) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log(`Anime.js Editor Readiness Check — ${projectDir}`);
  for (const c of checks) {
    const tag = c.status === 'pass' ? 'PASS' : c.status === 'warn' ? 'WARN' : 'FAIL';
    console.log(`  [${tag}] ${c.name}: ${c.detail}`);
  }
  if (report.auditFindings.length > 0) {
    console.log('\nSource findings:');
    for (const f of report.auditFindings) {
      console.log(`  [${f.severity.toUpperCase()}] ${f.file}:${f.line} (${f.rule}) — ${f.message}`);
    }
  }
  if (report.kitFeaturesUsed.length > 0) {
    console.log(`\nInfo: Editor Kit features used (${report.kitFeaturesUsed.join(', ')}). Visually tuning these needs Editor Kit: https://animejs.com/animatorkit`);
  }
  console.log(`\nResult: ${report.ready ? 'READY' : 'NOT READY'}`);
}

process.exit(report.ready ? 0 : 1);
