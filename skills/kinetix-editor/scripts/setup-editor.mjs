#!/usr/bin/env node
/**
 * setup-editor.mjs
 * Configures @animatorkit/editor for Vite or non-Vite (PHP/static) projects.
 *
 * Usage:
 *   node setup-editor.mjs [project-dir] [--scan-roots src/anim.js,src/hero.js] [--port 7348] [--dry-run] [--no-install]
 */

import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

function printHelp() {
  console.log(`Usage: node setup-editor.mjs [project-dir] [options]

Options:
  --scan-roots <csv>  Comma-separated files/dirs for editor.config.json scan.roots
  --port <num>        Save server port (default: 7348)
  --dry-run           Preview changes without modifying disk or running npm
  --no-install        Skip installing @animatorkit/editor
  --help              Show this help message
`);
}

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) {
  printHelp();
  process.exit(0);
}

const dryRun = args.includes('--dry-run');
const noInstall = args.includes('--no-install');
const rootsIdx = args.indexOf('--scan-roots');
const portIdx = args.indexOf('--port');
const customRoots = rootsIdx >= 0 ? args[rootsIdx + 1].split(',').map((s) => s.trim()).filter(Boolean) : null;
const port = portIdx >= 0 ? Number(args[portIdx + 1]) : 7348;

const skipIdxs = new Set();
if (rootsIdx >= 0) skipIdxs.add(rootsIdx + 1);
if (portIdx >= 0) skipIdxs.add(portIdx + 1);
const posArg = args.find((a, idx) => !a.startsWith('-') && !skipIdxs.has(idx));
const projectDir = resolve(posArg || '.');

if (!existsSync(projectDir)) {
  console.error(`Error: Directory does not exist: ${projectDir}`);
  process.exit(2);
}

const viteFile = ['vite.config.ts', 'vite.config.mts', 'vite.config.js', 'vite.config.mjs']
  .find((f) => existsSync(join(projectDir, f)));
const isPhp = existsSync(join(projectDir, 'index.php'));
const isViteDev = Boolean(viteFile) && !isPhp;
const hasEditorKit = existsSync(join(projectDir, 'node_modules/@animatorkit/editor-kit/package.json'));
const pkgPath = join(projectDir, 'package.json');

console.log(`Project:      ${projectDir}`);
console.log(`Mode:         ${isViteDev ? `Vite dev (${viteFile})` : isPhp ? 'PHP / custom server' : 'Non-Vite / static server'}`);
console.log(`Edition:      ${hasEditorKit ? 'Editor Kit (@animatorkit/editor-kit)' : 'Free (@animatorkit/editor)'}`);

if (!noInstall && !dryRun) {
  const pkg = existsSync(pkgPath) ? JSON.parse(readFileSync(pkgPath, 'utf8')) : {};
  const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
  if (!deps['@animatorkit/editor']) {
    const res = spawnSync('npm', ['install', '-D', '@animatorkit/editor'], {
      cwd: projectDir,
      stdio: 'inherit',
      shell: process.platform === 'win32',
    });
    if (res.status !== 0) process.exit(res.status || 1);
  }
}

// Create or update editor.config.json
const cfgPath = join(projectDir, 'editor.config.json');
const existingCfg = existsSync(cfgPath) ? JSON.parse(readFileSync(cfgPath, 'utf8')) : {};
const defaultRoots = customRoots || existingCfg?.scan?.roots || (isPhp ? ['assets/js'] : ['src']);
const defaultExclude = Array.from(new Set([...(existingCfg?.scan?.exclude || []), 'dist', 'build', 'node_modules', 'assets/vendor']));

const nextCfg = {
  ...existingCfg,
  $schema: './node_modules/@animatorkit/editor/editor.config.schema.json',
  ...(port !== 7348 ? { port } : {}),
  scan: {
    ...(existingCfg.scan || {}),
    roots: defaultRoots,
    exclude: defaultExclude,
  },
};

if (!dryRun) {
  writeFileSync(cfgPath, JSON.stringify(nextCfg, null, 2) + '\n', 'utf8');
}
console.log(`${dryRun ? '[dry-run] Would write' : 'Wrote'} editor.config.json (roots: ${JSON.stringify(defaultRoots)})`);

// Ensure "editor" script in package.json for non-Vite servers
if (!isViteDev && existsSync(pkgPath)) {
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
  pkg.scripts = pkg.scripts || {};
  const expectedScript = port === 7348 ? 'animejs-editor serve' : `animejs-editor serve ${port}`;
  if (!pkg.scripts.editor) {
    pkg.scripts.editor = expectedScript;
    if (!dryRun) writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n', 'utf8');
    console.log(`${dryRun ? '[dry-run] Would add' : 'Added'} package.json script "editor": "${expectedScript}"`);
  }
}

console.log('\nNext steps:');
if (isViteDev) {
  console.log(`  1. Add \`import editor from '@animatorkit/editor/vite'\` and \`plugins: [editor()]\` in ${viteFile}.`);
  console.log('  2. Start your Vite dev server (`npm run dev`). Do NOT start a separate `npm run editor` server.');
} else {
  const editorPkg = hasEditorKit ? '@animatorkit/editor-kit' : '@animatorkit/editor';
  console.log('  1. Start the save server alongside your app server: `npm run editor`');
  console.log('  2. In DEV-ONLY pages (e.g. APP_ENV=local & ?editor=1), add early in <head>:');
  console.log(`     <script src="http://localhost:${port}/__docked__/iframe.js"></script>`);
  console.log('     <script type="importmap">');
  console.log(`     { "imports": { "animejs": "/node_modules/animejs/dist/modules/index.js", "${editorPkg}": "/node_modules/${editorPkg}/editor.js" } }`);
  console.log('     </script>');
  console.log('  3. Import the editor BEFORE your animation module:');
  console.log(`     <script type="module">import '${editorPkg}'; import '/assets/js/splash.js';</script>`);
  console.log('  4. Ensure production pages load only built `dist/` files (never the editor or docked boot).');
}
