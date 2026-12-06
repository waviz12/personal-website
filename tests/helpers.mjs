/**
 * Shared helpers for the node:test suites (Node.js built-ins only — no npm packages, no DOM library).
 *
 * Build once: importing this module guarantees an up-to-date dist/. It rebuilds only when a
 * generated page is missing or older than content/, src/ or site.config.json. `npm test` builds
 * first, so normally nothing is rebuilt here. `node --test` runs every test file in its own
 * process (in parallel), so a rebuild is guarded by a cross-process lock directory.
 *
 * HTML helpers: small regex-based functions written for the generated markup (well-formed,
 * quoted attributes). findElements() assumes the element is never nested inside an element of
 * the same name — true for the elements the tests query (title, h1–h6, a, nav, label, script…).
 * They are not a general-purpose HTML parser.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const DIST = path.join(ROOT, 'dist');

/* ------------------------------------------------------------------ */
/* Expected site structure (from the requirements — deliberately not   */
/* imported from src/, so the tests check the spec, not the code)      */
/* ------------------------------------------------------------------ */

export const LANGS = Object.freeze(['kk', 'ru', 'en']);
export const PAGES = Object.freeze(['index', 'education', 'learning', 'projects', 'life', 'plans', 'contact']);

/** The 21 language pages: { lang, page, file: 'en/education.html' }. */
export const LANGUAGE_PAGES = Object.freeze(
  LANGS.flatMap((lang) => PAGES.map((page) => Object.freeze({ lang, page, file: `${lang}/${page}.html` }))),
);
/** Root language chooser and the 404 page. */
export const SPECIAL_PAGES = Object.freeze(['index.html', '404.html']);
/** All 23 generated HTML pages, as paths relative to dist/. */
export const ALL_PAGES = Object.freeze([...LANGUAGE_PAGES.map((p) => p.file), ...SPECIAL_PAGES]);

/** Kazakh-specific Cyrillic letters (lower + upper case): ә ғ қ ң ө ұ ү һ і. */
export const KAZAKH_LETTERS = /[әғқңөұүһіӘҒҚҢӨҰҮҺІ]/u;

/* ------------------------------------------------------------------ */
/* Build once                                                          */
/* ------------------------------------------------------------------ */

const BUILD_INPUTS = ['content', 'src', 'site.config.json'];
const LOCK_DIR = path.join(
  os.tmpdir(),
  `personal-website-build-${createHash('sha1').update(ROOT).digest('hex').slice(0, 10)}.lock`,
);
const STALE_LOCK_MS = 30_000;

function newestMtime(target) {
  const info = statSync(target);
  if (!info.isDirectory()) return info.mtimeMs;
  return readdirSync(target).reduce((max, name) => Math.max(max, newestMtime(path.join(target, name))), info.mtimeMs);
}

function distIsFresh() {
  const outputs = ALL_PAGES.map((file) => path.join(DIST, file));
  if (!outputs.every((file) => existsSync(file))) return false;
  const oldestOutput = Math.min(...outputs.map((file) => statSync(file).mtimeMs));
  const newestInput = Math.max(...BUILD_INPUTS.map((input) => newestMtime(path.join(ROOT, input))));
  return newestInput <= oldestOutput;
}

async function ensureBuilt() {
  const deadline = Date.now() + 2 * STALE_LOCK_MS;
  while (!distIsFresh()) {
    try {
      mkdirSync(LOCK_DIR); // atomic: only one process gets the lock
    } catch (error) {
      if (error.code !== 'EEXIST') throw error;
      // Another test process is building: wait for it, and remove a lock left behind by a crash.
      const lockTime = statSync(LOCK_DIR, { throwIfNoEntry: false })?.mtimeMs ?? Date.now();
      if (Date.now() - lockTime > STALE_LOCK_MS) rmSync(LOCK_DIR, { recursive: true, force: true });
      if (Date.now() > deadline) throw new Error(`Timed out waiting for the build lock ${LOCK_DIR}`);
      await sleep(50);
      continue;
    }
    try {
      if (!distIsFresh()) {
        const { build } = await import('../src/build.mjs');
        await build();
      }
    } finally {
      rmSync(LOCK_DIR, { recursive: true, force: true });
    }
  }
}

await ensureBuilt();

/* ------------------------------------------------------------------ */
/* Files                                                               */
/* ------------------------------------------------------------------ */

const toDistPath = (file) => path.join(DIST, ...file.split('/'));

/** Every file in dist/ (dotfiles included) as a sorted list of POSIX paths relative to dist/. */
export function listDistFiles(dir = DIST) {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...listDistFiles(full));
    else files.push(path.relative(DIST, full).split(path.sep).join('/'));
  }
  return files.sort();
}

/** Text of a file in dist/, e.g. readDist('assets/css/style.css'). */
export function readDist(file) {
  return readFileSync(toDistPath(file), 'utf8');
}

/** Size in bytes of a file in dist/. */
export function distSize(file) {
  return statSync(toDistPath(file)).size;
}

const pageCache = new Map();
/** HTML of a generated page (cached), e.g. readPage('kk/contact.html'). */
export function readPage(file) {
  if (!pageCache.has(file)) pageCache.set(file, readDist(file));
  return pageCache.get(file);
}

/** Parsed content/{lang}.json. */
export function readContent(lang) {
  return JSON.parse(readFileSync(path.join(ROOT, 'content', `${lang}.json`), 'utf8'));
}

/** Parsed site.config.json. */
export function readSiteConfig() {
  return JSON.parse(readFileSync(path.join(ROOT, 'site.config.json'), 'utf8'));
}

/**
 * True when the dist-relative path exists with EXACTLY this letter case.
 * existsSync() is not enough: macOS file systems are case-insensitive, the Linux host is not.
 */
export function existsWithExactCase(file) {
  let dir = DIST;
  for (const segment of file.split('/').filter(Boolean)) {
    let names;
    try {
      names = readdirSync(dir);
    } catch {
      return false;
    }
    if (!names.includes(segment)) return false;
    dir = path.join(dir, segment);
  }
  return true;
}

function isDistDirectory(file) {
  return statSync(toDistPath(file), { throwIfNoEntry: false })?.isDirectory() ?? false;
}

/** Every string in a JSON value as [{ path: 'pages.index.highlights[0]', value }]. */
export function jsonStrings(value, prefix = '') {
  if (typeof value === 'string') return [{ path: prefix, value }];
  if (Array.isArray(value)) return value.flatMap((item, i) => jsonStrings(item, `${prefix}[${i}]`));
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, child]) => jsonStrings(child, prefix ? `${prefix}.${key}` : key));
  }
  return [];
}

/* ------------------------------------------------------------------ */
/* HTML helpers (regex-based, DOM-free)                                */
/* ------------------------------------------------------------------ */

const NAMED_ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

export function decodeEntities(text) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code) => {
    if (code[0] === '#') {
      const n = code[1].toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return String.fromCodePoint(n);
    }
    return NAMED_ENTITIES[code.toLowerCase()] ?? match;
  });
}

export function stripComments(html) {
  return html.replace(/<!--[\s\S]*?-->/g, '');
}

const ATTRIBUTE = /([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;

/** 'href="a.html" hidden' -> { href: 'a.html', hidden: '' } (names lower-cased, values entity-decoded). */
export function parseAttributes(source) {
  const attrs = {};
  for (const m of source.matchAll(ATTRIBUTE)) {
    const name = m[1].toLowerCase();
    if (Object.hasOwn(attrs, name)) continue; // browsers keep the first duplicate
    const value = m[2] ?? m[3] ?? m[4];
    attrs[name] = value === undefined ? '' : decodeEntities(value);
  }
  return attrs;
}

const ATTRIBUTES_SOURCE = String.raw`((?:[^>"']|"[^"]*"|'[^']*')*)`;

/**
 * Start tags in document order: [{ name, attrs, index, raw }].
 * `name` is a regex alternative, e.g. 'a' or 'input|textarea|select'; default = any element.
 */
export function findTags(html, name = '[a-z][a-z0-9-]*') {
  const pattern = new RegExp(`<(${name})(?=[\\s/>])${ATTRIBUTES_SOURCE}>`, 'gi');
  return [...stripComments(html).matchAll(pattern)].map((m) => ({
    name: m[1].toLowerCase(),
    attrs: parseAttributes(m[2]),
    index: m.index,
    raw: m[0],
  }));
}

/** Elements with their inner HTML: [{ name, attrs, inner, index, outer }]. See the nesting note at the top. */
export function findElements(html, name) {
  const pattern = new RegExp(`<(${name})(?=[\\s/>])${ATTRIBUTES_SOURCE}>([\\s\\S]*?)</\\1\\s*>`, 'gi');
  return [...stripComments(html).matchAll(pattern)].map((m) => ({
    name: m[1].toLowerCase(),
    attrs: parseAttributes(m[2]),
    inner: m[3],
    index: m.index,
    outer: m[0],
  }));
}

/** Visible text: tags removed, scripts/styles dropped, entities decoded, whitespace collapsed. */
export function textContent(html) {
  return decodeEntities(
    stripComments(html)
      .replace(/<(script|style)\b[\s\S]*?<\/\1\s*>/gi, ' ')
      .replace(/<[^>]*>/g, ' '),
  )
    .replace(/\s+/g, ' ')
    .trim();
}

/** Inner HTML of <head> (comments removed), or null. */
export function headInner(html) {
  const m = /<head(?:\s[^>]*)?>([\s\S]*?)<\/head\s*>/i.exec(stripComments(html));
  return m ? m[1] : null;
}

/** Inner HTML of <body> (comments removed), or null. */
export function bodyInner(html) {
  const m = /<body(?:\s[^>]*)?>([\s\S]*?)<\/body\s*>/i.exec(stripComments(html));
  return m ? m[1] : null;
}

/** [{ level: 1..6, text, attrs }] in document order. */
export function headings(html) {
  return findElements(html, 'h[1-6]').map((h) => ({ level: Number(h.name[1]), text: textContent(h.inner), attrs: h.attrs }));
}

/** Every href/src attribute in document order: [{ tag, attr, url, attrs }]. */
export function links(html) {
  return findTags(html).flatMap((tag) => ['href', 'src']
    .filter((attr) => Object.hasOwn(tag.attrs, attr))
    .map((attr) => ({ tag: tag.name, attr, url: tag.attrs[attr], attrs: tag.attrs })));
}

/** All id attribute values on the page (duplicates kept). */
export function ids(html) {
  return findTags(html).map((tag) => tag.attrs.id).filter((id) => id !== undefined);
}

export function classList(attrs) {
  return (attrs.class ?? '').split(/\s+/).filter(Boolean);
}

export function relTokens(attrs) {
  return (attrs.rel ?? '').toLowerCase().split(/\s+/).filter(Boolean);
}

/** Whether a start tag is in the sequential (Tab) focus order. Hidden ancestors are not considered. */
export function isFocusable(tag) {
  const a = tag.attrs;
  if (Object.hasOwn(a, 'disabled')) return false;
  if (a.tabindex !== undefined && a.tabindex.trim() !== '') return Number(a.tabindex) >= 0;
  switch (tag.name) {
    case 'a':
    case 'area':
      return Object.hasOwn(a, 'href');
    case 'input':
      return (a.type ?? 'text').toLowerCase() !== 'hidden';
    case 'button':
    case 'select':
    case 'textarea':
    case 'iframe':
    case 'summary':
      return true;
    default:
      return Object.hasOwn(a, 'contenteditable') && a.contenteditable !== 'false';
  }
}

/** Focusable start tags inside <body>, in document (= default Tab) order. */
export function focusableElements(html) {
  return findTags(bodyInner(html) ?? html).filter(isFocusable);
}

/* ------------------------------------------------------------------ */
/* URLs                                                                */
/* ------------------------------------------------------------------ */

/** True for URLs with a scheme (https:, mailto:, data:, javascript: …) and protocol-relative //host URLs. */
export function isExternalUrl(url) {
  const value = url.trim();
  return /^[a-z][a-z0-9+.-]*:/i.test(value) || value.startsWith('//');
}

/**
 * Resolves a local href/src found in `fromFile` (dist-relative) the way a browser + Apache would:
 * relative to the page folder, root-absolute ('/kk/') from dist/, directories -> index.html.
 * @returns {{ file: string | null, fragment: string }}  file is null when the URL leaves dist/ or is malformed
 */
export function resolveLocal(fromFile, url) {
  const hashAt = url.indexOf('#');
  const rawFragment = hashAt === -1 ? '' : url.slice(hashAt + 1);
  const pathPart = (hashAt === -1 ? url : url.slice(0, hashAt)).split('?')[0];
  let fragment;
  let decoded;
  try {
    fragment = decodeURIComponent(rawFragment);
    decoded = decodeURIComponent(pathPart);
  } catch {
    return { file: null, fragment: rawFragment };
  }
  if (decoded === '') return { file: fromFile, fragment };
  const joined = decoded.startsWith('/') ? decoded : path.posix.join(path.posix.dirname(fromFile), decoded);
  let target = path.posix.normalize(joined).replace(/^\/+/, '');
  if (target === '..' || target.startsWith('../')) return { file: null, fragment };
  if (target === '' || target === '.' || target.endsWith('/') || isDistDirectory(target)) {
    target = path.posix.join(target, 'index.html');
  }
  return { file: target, fragment };
}

/** Module specifiers of static `import … from '…'`, `export … from '…'` and dynamic `import('…')`. */
export function moduleImports(js) {
  const specifiers = [];
  for (const m of js.matchAll(/\bimport\s*(?:[\w*{}\s,$]+?\s*from\s*)?['"]([^'"]+)['"]/g)) specifiers.push(m[1]);
  for (const m of js.matchAll(/\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g)) specifiers.push(m[1]);
  for (const m of js.matchAll(/\bexport\s*[\w*{}\s,$]*?\s*from\s*['"]([^'"]+)['"]/g)) specifiers.push(m[1]);
  return [...new Set(specifiers)];
}

/** URLs referenced by url(…) and @import in a stylesheet. */
export function cssUrls(css) {
  const urls = [];
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of withoutComments.matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)/gi)) urls.push(m[2].trim());
  for (const m of withoutComments.matchAll(/@import\s+(['"])([^'"]+)\1/gi)) urls.push(m[2].trim());
  return urls;
}

/* ------------------------------------------------------------------ */
/* Assertions                                                          */
/* ------------------------------------------------------------------ */

/**
 * Fails with one readable line per problem. The tests collect every violation on every page
 * first, so a single failure shows the full extent of a defect instead of stopping at the first page.
 */
export function assertNoProblems(problems, summary) {
  if (problems.length === 0) return;
  assert.fail(`${summary} — ${problems.length} problem(s):\n${problems.map((p) => `  - ${p}`).join('\n')}`);
}
