#!/usr/bin/env node
/**
 * audit-animejs.mjs
 * Zero-dependency static auditor for Anime.js v5 & Anime.js Editor compatibility.
 *
 * Usage:
 *   node audit-animejs.mjs <file-or-dir> [--strict] [--json]
 */

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative, resolve } from 'node:path';

const ALLOWED_EXTS = new Set(['.js', '.mjs', '.cjs', '.ts', '.jsx', '.tsx', '.html', '.php']);
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', 'vendor', '.next', '.nuxt', '.playwright-cli']);
const CALLBACK_KEYS = new Set([
  'onUpdate', 'onComplete', 'onBegin', 'onRender', 'onLoop', 'onPause',
  'onBeforeUpdate', 'onSyncComplete', 'onGrab', 'onDrag', 'onRelease',
  'onSettle', 'onSnap', 'onResize', 'onEnter', 'onLeave', 'callback', 'modifier',
]);
const NON_COMPOSITOR_PROPS = [
  'width', 'height', 'top', 'left', 'right', 'bottom',
  'margin', 'marginTop', 'marginLeft', 'marginRight', 'marginBottom',
  'padding', 'paddingTop', 'paddingLeft', 'paddingRight', 'paddingBottom',
  'borderWidth', 'fontSize',
];

function printHelp() {
  console.log(`Usage: node audit-animejs.mjs <file-or-dir> [options]

Options:
  --strict   Treat warnings as failures (exit code 1)
  --json     Output machine-readable JSON
  --help     Show this help message
`);
}

function stripCommentsPreserveLines(source) {
  let out = '';
  let i = 0;
  const n = source.length;
  let inSingle = false;
  let inDouble = false;
  let inTemplate = false;
  let inLineComment = false;
  let inBlockComment = false;

  while (i < n) {
    const ch = source[i];
    const next = source[i + 1];

    if (inLineComment) {
      if (ch === '\n') {
        inLineComment = false;
        out += '\n';
      } else {
        out += ' ';
      }
      i++;
      continue;
    }

    if (inBlockComment) {
      if (ch === '*' && next === '/') {
        inBlockComment = false;
        out += '  ';
        i += 2;
      } else {
        out += ch === '\n' ? '\n' : ' ';
        i++;
      }
      continue;
    }

    if (inSingle || inDouble || inTemplate) {
      out += ch;
      if (ch === '\\' && i + 1 < n) {
        out += next;
        i += 2;
        continue;
      }
      if (inSingle && ch === "'") inSingle = false;
      else if (inDouble && ch === '"') inDouble = false;
      else if (inTemplate && ch === '`') inTemplate = false;
      i++;
      continue;
    }

    if (ch === '/' && next === '/') {
      inLineComment = true;
      out += '  ';
      i += 2;
      continue;
    }
    if (ch === '/' && next === '*') {
      inBlockComment = true;
      out += '  ';
      i += 2;
      continue;
    }

    if (ch === "'") inSingle = true;
    else if (ch === '"') inDouble = true;
    else if (ch === '`') inTemplate = true;

    out += ch;
    i++;
  }
  return out;
}

function lineAt(source, index) {
  let line = 1;
  for (let i = 0; i < index && i < source.length; i++) {
    if (source[i] === '\n') line++;
  }
  return line;
}

function extractBalanced(source, openIndex, openChar, closeChar) {
  let depth = 0;
  let inSingle = false;
  let inDouble = false;
  let inTemplate = false;
  for (let i = openIndex; i < source.length; i++) {
    const ch = source[i];
    if (inSingle || inDouble || inTemplate) {
      if (ch === '\\') {
        i++;
        continue;
      }
      if (inSingle && ch === "'") inSingle = false;
      else if (inDouble && ch === '"') inDouble = false;
      else if (inTemplate && ch === '`') inTemplate = false;
      continue;
    }
    if (ch === "'") inSingle = true;
    else if (ch === '"') inDouble = true;
    else if (ch === '`') inTemplate = true;
    else if (ch === openChar) depth++;
    else if (ch === closeChar) {
      depth--;
      if (depth === 0) return { text: source.slice(openIndex, i + 1), end: i };
    }
  }
  return null;
}

function collectFiles(targetPath) {
  const abs = resolve(targetPath);
  if (!existsSync(abs)) {
    throw new Error(`Path not found: ${targetPath}`);
  }
  const st = statSync(abs);
  if (st.isFile()) return [abs];

  const files = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        if (SKIP_DIRS.has(entry.name)) continue;
        walk(join(dir, entry.name));
      } else if (entry.isFile() && ALLOWED_EXTS.has(extname(entry.name).toLowerCase())) {
        files.push(join(dir, entry.name));
      }
    }
  };
  walk(abs);
  return files;
}

export function auditFiles(files, baseDir = process.cwd()) {
  const findings = [];
  const globalIds = new Map(); // id -> [{ file, line }]
  const kitFeaturesUsed = new Set();

  const push = (severity, rule, file, line, message) => {
    findings.push({ severity, rule, file: relative(baseDir, file) || file, line, message });
  };

  for (const file of files) {
    const raw = readFileSync(file, 'utf8');
    // Skip files that do not reference animejs at all
    if (!/\b(animejs|anime\s*\(|anime\.|createTimeline|createLayout|createScope|onScroll|waapi\.animate|svg\.createDrawable)\b/.test(raw)) {
      continue;
    }
    const clean = stripCommentsPreserveLines(raw);

    // 1. Legacy v3 API checks
    const v3Patterns = [
      { re: /\banime\s*\(\s*\{/g, msg: 'Legacy Anime.js v3 `anime({...})` call found. Use v5 `animate(targets, { id, ... })`.' },
      { re: /\banime\.(timeline|stagger|setDashoffset|path|random|set|remove)\b/g, msg: 'Legacy Anime.js v3 `anime.*` static helper found. Import named v5 helpers from `animejs`.' },
    ];
    for (const { re, msg } of v3Patterns) {
      let m;
      while ((m = re.exec(clean)) !== null) {
        push('error', 'legacy-v3-api', file, lineAt(clean, m.index), msg);
      }
    }

    // 2. Check createTimeline variables for `.init()`
    const tlVarRe = /\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*createTimeline\s*\(/g;
    let tm;
    while ((tm = tlVarRe.exec(clean)) !== null) {
      const varName = tm[1];
      const line = lineAt(clean, tm.index);
      const hasInit = new RegExp(`\\b${varName}\\b[\\s\\S]*?\\.init\\s*\\(`).test(clean.slice(tm.index));
      const drivesOtherTimer = /\b(progress|currentTime)\s*:/.test(clean.slice(tm.index, tm.index + 1200));
      if (!hasInit && !drivesOtherTimer) {
        push('error', 'missing-tl-init', file, line, `Timeline \`${varName}\` is missing \`${varName}.init()\` at the end of construction.`);
      }
    }

    // 3. Check top-level registered calls: animate, createTimeline, utils.set, createLayout, layout.update
    const callRe = /\b(animate|createTimeline|utils\.set|createLayout)\s*\(/g;
    let cm;
    while ((cm = callRe.exec(clean)) !== null) {
      // Skip waapi.animate for editor-id check (waapi is not tracked by editor)
      const prefix = clean.slice(Math.max(0, cm.index - 8), cm.index);
      if (cm[1] === 'animate' && /\bwaapi\.\s*$/.test(prefix)) continue;

      const openParen = clean.indexOf('(', cm.index);
      const callBlock = extractBalanced(clean, openParen, '(', ')');
      if (!callBlock) continue;

      const callLine = lineAt(clean, cm.index);
      const argsText = callBlock.text;

      // Inspect id property
      const idMatch = /\bid\s*:\s*([^,\n}]+)/.exec(argsText);
      if (!idMatch) {
        push('warn', 'missing-id', file, callLine, `\`${cm[1]}()\` has no literal \`id\`; Anime.js Editor will not list it.`);
      } else {
        const val = idMatch[1].trim();
        const litMatch = /^(['"])([^'"`]+)\1$/.exec(val);
        if (!litMatch) {
          push('error', 'dynamic-id', file, callLine, `Non-literal \`id: ${val}\` in \`${cm[1]}()\`. Use a static string literal so Editor SAVE can locate it.`);
        } else {
          const idValue = litMatch[2];
          if (/[-_]/.test(idValue) || /[a-z][A-Z]/.test(idValue)) {
            push('warn', 'id-style', file, callLine, `Id \`'${idValue}'\` uses dashes/underscores/camelCase; prefer plain words with spaces (e.g. 'Hero intro').`);
          }
          if (!globalIds.has(idValue)) globalIds.set(idValue, []);
          globalIds.get(idValue).push({ file, line: callLine });
        }
      }

      // Inspect non-compositor animated properties inside animate()
      if (cm[1] === 'animate') {
        for (const prop of NON_COMPOSITOR_PROPS) {
          const propRe = new RegExp(`(?:^|[{,\\s])${prop}\\s*:`);
          if (propRe.test(argsText)) {
            push('warn', 'non-compositor-prop', file, callLine, `Animating layout property \`${prop}\` causes layout thrashing; prefer transforms (\`x\`, \`y\`, \`scale\`).`);
          }
        }
        if (/['"]--[A-Za-z0-9_-]+['"]\s*:/.test(argsText)) {
          push('warn', 'css-var-animation', file, callLine, 'Animating a CSS custom property (`--var`) restyles descendants on every frame; animate the element property directly.');
        }
      }

      // Inspect inline arrow/function values on non-callback properties
      const fnPropRe = /\b([A-Za-z_$][\w$]*)\s*:\s*(?:\([^)]*\)\s*=>|[A-Za-z_$][\w$]*\s*=>|function\s*\()/g;
      let fm;
      while ((fm = fnPropRe.exec(argsText)) !== null) {
        if (!CALLBACK_KEYS.has(fm[1])) {
          push('warn', 'function-value', file, callLine, `Property \`${fm[1]}\` uses a dynamic function value, which blocks Editor keyframe editing/saving. Prefer \`stagger()\` or literals.`);
        }
      }
    }

    // 4. Inspect timeline children `.add(...)` for `duration: 0`
    const tlAddRe = /\.add\s*\(/g;
    let am;
    while ((am = tlAddRe.exec(clean)) !== null) {
      const openParen = clean.indexOf('(', am.index);
      const block = extractBalanced(clean, openParen, '(', ')');
      if (!block) continue;
      if (/\bduration\s*:\s*0(?:\s*[,}])/.test(block.text)) {
        push('warn', 'zero-duration-add', file, lineAt(clean, am.index), 'Timeline `.add()` uses `duration: 0`. Use `tl.set(targets, { id, ... }, pos)` for instant changes.');
      }
    }

    // 5. Inspect Editor Kit features used
    const kitChecks = [
      ['stagger()', /\bstagger\s*\(/],
      ['spring()', /\bspring\s*\(/],
      ['onScroll()', /\bonScroll\s*\(/],
      ['utils.random()', /\b(?:utils\.)?random\s*\(/],
      ['steps()', /\bsteps\s*\(/],
      ['irregular()', /\birregular\s*\(/],
    ];
    for (const [label, re] of kitChecks) {
      if (re.test(clean)) kitFeaturesUsed.add(label);
    }

    // 6. Inspect non-object utils.random(min, max)
    const posRandRe = /\b(?:utils\.)?random\s*\(\s*-?\d/g;
    let rm;
    while ((rm = posRandRe.exec(clean)) !== null) {
      push('warn', 'positional-random', file, lineAt(clean, rm.index), 'Positional `random(min, max)` is not editable in Anime.js Editor; use object form `utils.random({ min, max, perTarget: true, seed })`.');
    }
  }

  // Duplicate top-level ID check across all scanned files
  for (const [idValue, locs] of globalIds.entries()) {
    if (locs.length > 1) {
      for (const loc of locs) {
        push('error', 'duplicate-id', loc.file, loc.line, `Duplicate top-level id \`'${idValue}'\` (${locs.length} occurrences). Editor SAVE will fail with "Several calls".`);
      }
    }
  }

  const errors = findings.filter((f) => f.severity === 'error');
  const warnings = findings.filter((f) => f.severity === 'warn');

  return {
    scannedFiles: files.length,
    uniqueTopLevelIds: globalIds.size,
    kitFeaturesUsed: [...kitFeaturesUsed],
    errors,
    warnings,
    findings,
  };
}

// CLI execution
if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    printHelp();
    process.exit(0);
  }

  const strict = args.includes('--strict');
  const jsonMode = args.includes('--json');
  const targetArg = args.find((a) => !a.startsWith('-'));

  if (!targetArg) {
    console.error('Error: Please provide a file or directory path.');
    process.exit(2);
  }

  try {
    const files = collectFiles(targetArg);
    const result = auditFiles(files, resolve(targetArg));

    if (jsonMode) {
      console.log(JSON.stringify(result, null, 2));
    } else {
      console.log(`Anime.js v5 Audit — scanned ${result.scannedFiles} file(s), found ${result.uniqueTopLevelIds} unique top-level id(s)`);
      if (result.findings.length === 0) {
        console.log('PASS: No issues found.');
      } else {
        for (const f of result.findings) {
          console.log(`  [${f.severity.toUpperCase()}] ${f.file}:${f.line} (${f.rule}) — ${f.message}`);
        }
      }
      if (result.kitFeaturesUsed.length > 0) {
        console.log(`Info: Editor Kit features detected (${result.kitFeaturesUsed.join(', ')}). Visual editors for these require Editor Kit (https://animejs.com/animatorkit).`);
      }
      console.log(`Summary: ${result.errors.length} error(s), ${result.warnings.length} warning(s).`);
    }

    const failed = result.errors.length > 0 || (strict && result.warnings.length > 0);
    process.exit(failed ? 1 : 0);
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(2);
  }
}
