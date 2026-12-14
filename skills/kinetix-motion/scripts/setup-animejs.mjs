#!/usr/bin/env node
/**
 * setup-animejs.mjs
 * Installs & configures Anime.js v5 (and optionally @animatorkit/editor + Vite dist/ build)
 * for Vite, React/Next, or PHP/static web projects.
 *
 * Usage:
 *   node setup-animejs.mjs [project-dir] [--with-editor] [--vite-dist] [--entry assets/js/splash.js] [--dry-run] [--no-install]
 */

import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

function printHelp() {
  console.log(`Usage: node setup-animejs.mjs [project-dir] [options]

Options:
  --with-editor     Also install @animatorkit/editor and create editor.config.json
  --vite-dist       Configure Vite to bundle into dist/ (ideal for PHP/static sites)
  --entry <path>    Animation entry file (default: src/animations.js or assets/js/splash.js for PHP)
  --dry-run         Preview actions without writing files or running npm
  --no-install      Skip npm install (only write/update config files)
  --help            Show this help message
`);
}

function detectProject(dir) {
  const hasViteConfig = ['vite.config.js', 'vite.config.mjs', 'vite.config.ts', 'vite.config.mts'].some((f) => existsSync(join(dir, f)));
  const hasPhp = existsSync(join(dir, 'index.php')) || existsSync(join(dir, 'composer.json'));
  const hasNext = ['next.config.js', 'next.config.mjs', 'next.config.ts'].some((f) => existsSync(join(dir, f)));
  if (hasViteConfig) return 'vite';
  if (hasNext) return 'next';
  if (hasPhp) return 'php';
  return 'static';
}

function runNpm(dir, args) {
  const res = spawnSync('npm', args, { cwd: dir, stdio: 'inherit', shell: process.platform === 'win32' });
  if (res.status !== 0) {
    throw new Error(`npm ${args.join(' ')} failed with exit code ${res.status}`);
  }
}

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) {
  printHelp();
  process.exit(0);
}

const withEditor = args.includes('--with-editor');
const viteDist = args.includes('--vite-dist');
const dryRun = args.includes('--dry-run');
const noInstall = args.includes('--no-install');
const entryIdx = args.indexOf('--entry');
const customEntry = entryIdx >= 0 ? args[entryIdx + 1] : null;
const posArg = args.find((a, idx) => !a.startsWith('-') && !(entryIdx >= 0 && idx === entryIdx + 1));
const projectDir = resolve(posArg || '.');

if (!existsSync(projectDir)) {
  console.error(`Error: Directory does not exist: ${projectDir}`);
  process.exit(2);
}

const projectType = detectProject(projectDir);
const entryPath = customEntry || (projectType === 'php' ? 'assets/js/splash.js' : 'src/animations.js');
const pkgPath = join(projectDir, 'package.json');

console.log(`Detected project type: ${projectType} (${projectDir})`);
console.log(`Animation entry:       ${entryPath}`);

const actions = [];

if (!existsSync(pkgPath)) {
  actions.push('Create package.json');
  if (!dryRun) {
    const pkg = { name: projectDir.split(/[/\\]/).pop() || 'web-app', version: '1.0.0', private: true, scripts: {} };
    writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n', 'utf8');
  }
}

if (!noInstall) {
  actions.push('npm install animejs');
  if (!dryRun) runNpm(projectDir, ['install', 'animejs']);

  const devDeps = [];
  if (withEditor) devDeps.push('@animatorkit/editor');
  if (viteDist) devDeps.push('vite');
  if (devDeps.length > 0) {
    actions.push(`npm install -D ${devDeps.join(' ')}`);
    if (!dryRun) runNpm(projectDir, ['install', '-D', ...devDeps]);
  }
}

// Update package.json scripts without clobbering existing scripts
if (existsSync(pkgPath)) {
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
  pkg.scripts = pkg.scripts || {};
  let changed = false;
  if (withEditor && !pkg.scripts.editor) {
    pkg.scripts.editor = 'animejs-editor serve';
    changed = true;
  }
  if (viteDist && !pkg.scripts.build) {
    pkg.scripts.build = 'vite build';
    changed = true;
  }
  if (viteDist && !pkg.scripts['build:watch']) {
    pkg.scripts['build:watch'] = 'vite build --watch';
    changed = true;
  }
  if (projectType === 'php' && !pkg.scripts.dev) {
    pkg.scripts.dev = 'php -S localhost:8787';
    changed = true;
  }
  if (changed) {
    actions.push('Update package.json scripts');
    if (!dryRun) writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n', 'utf8');
  }
}

// Write vite.config.mjs for PHP/static dist builds
if (viteDist) {
  const viteConfigPath = join(projectDir, 'vite.config.mjs');
  if (!existsSync(viteConfigPath)) {
    const entryName = entryPath.split('/').pop().replace(/\.[^.]+$/, '') || 'splash';
    const viteSrc = `import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
    rollupOptions: {
      input: {
        ${entryName}: resolve(import.meta.dirname, '${entryPath}'),
      },
      output: {
        format: 'es',
        entryFileNames: '[name].js',
        chunkFileNames: 'chunks/[name]-[hash].js',
      },
    },
  },
});
`;
    actions.push(`Create vite.config.mjs (entry: ${entryPath} -> dist/${entryName}.js)`);
    if (!dryRun) writeFileSync(viteConfigPath, viteSrc, 'utf8');
  }
}

// Write editor.config.json if --with-editor
if (withEditor) {
  const editorCfgPath = join(projectDir, 'editor.config.json');
  if (!existsSync(editorCfgPath)) {
    const cfg = {
      $schema: './node_modules/@animatorkit/editor/editor.config.schema.json',
      scan: {
        roots: [entryPath],
        exclude: ['dist', 'build', 'node_modules', 'assets/vendor'],
      },
    };
    actions.push(`Create editor.config.json (scan.roots: ["${entryPath}"])`);
    if (!dryRun) writeFileSync(editorCfgPath, JSON.stringify(cfg, null, 2) + '\n', 'utf8');
  }
}

// Ensure node_modules/ is in .gitignore
const gitignorePath = join(projectDir, '.gitignore');
const existingIgnore = existsSync(gitignorePath) ? readFileSync(gitignorePath, 'utf8') : '';
if (!/^node_modules\/?$/m.test(existingIgnore)) {
  actions.push('Add node_modules/ to .gitignore');
  if (!dryRun) {
    const sep = existingIgnore && !existingIgnore.endsWith('\n') ? '\n' : '';
    writeFileSync(gitignorePath, `${existingIgnore}${sep}node_modules/\n`, 'utf8');
  }
}

// Update Apache .htaccess if PHP project uses RewriteRule ^(assets|action)
const htaccessPath = join(projectDir, '.htaccess');
if (viteDist && existsSync(htaccessPath)) {
  const ht = readFileSync(htaccessPath, 'utf8');
  if (/RewriteRule \^\(assets\|action\)/.test(ht) && !/dist/.test(ht)) {
    actions.push('Allow dist/ direct access in .htaccess');
    if (!dryRun) {
      writeFileSync(htaccessPath, ht.replace('RewriteRule ^(assets|action)', 'RewriteRule ^(assets|action|dist)'), 'utf8');
    }
  }
}

console.log(dryRun ? '\nDry-run actions:' : '\nCompleted:');
for (const a of actions) console.log(`  - ${a}`);
if (actions.length === 0) console.log('  - Project already configured.');
