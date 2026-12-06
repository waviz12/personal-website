/**
 * Static site build: content/{kk,ru,en}.json + src/templates.mjs -> dist/
 *
 *   node src/build.mjs        (or: npm run build)
 *
 * Steps: load and check content -> clean dist/ -> render 7 pages × 3 languages,
 * the root language chooser and 404.html -> copy src/assets and src/static -> summary.
 * Uses only Node.js built-in modules (no npm dependencies).
 */
import { copyFile, mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LANGUAGES, PAGES, renderNotFound, renderPage, renderRoot } from './templates.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const REFERENCE_LANG = 'en'; // content/en.json was written first; the others must match its structure
const IGNORED_FILES = new Set(['.DS_Store', 'Thumbs.db']);

const rel = (file) => path.relative(ROOT, file) || '.';

async function readJson(file) {
  let text;
  try {
    text = await readFile(file, 'utf8');
  } catch (error) {
    throw new Error(`Cannot read ${rel(file)}: ${error.message}`);
  }
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error(`${rel(file)} is not valid JSON: ${error.message}`);
  }
}

/* ------------------------------------------------------------------ */
/* Content checks                                                      */
/* ------------------------------------------------------------------ */

const typeOf = (value) => (Array.isArray(value) ? 'array' : value === null ? 'null' : typeof value);

/**
 * Flattens a JSON value into Map<path, type>, e.g.
 * "pages.index.highlights[2]" -> "string". Array lengths are part of the structure,
 * so a missing list item in one language is reported too.
 */
export function collectShape(value, prefix = '', out = new Map()) {
  out.set(prefix || '(root)', typeOf(value));
  if (Array.isArray(value)) {
    value.forEach((item, i) => collectShape(item, `${prefix}[${i}]`, out));
  } else if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      collectShape(child, prefix ? `${prefix}.${key}` : key, out);
    }
  }
  return out;
}

/**
 * Compares the key structure of two content objects.
 * @returns {string[]} human-readable differences (empty when identical)
 */
export function compareStructure(reference, other, referenceName = 'reference', otherName = 'other') {
  const a = collectShape(reference);
  const b = collectShape(other);
  const problems = [];
  for (const [key, type] of a) {
    if (!b.has(key)) problems.push(`${otherName}: missing "${key}" (present in ${referenceName})`);
    else if (b.get(key) !== type) problems.push(`${otherName}: "${key}" is ${b.get(key)}, but ${type} in ${referenceName}`);
  }
  for (const key of b.keys()) {
    if (!a.has(key)) problems.push(`${otherName}: unexpected "${key}" (not in ${referenceName})`);
  }
  return problems;
}

/** Paths of empty strings — an empty text would render as a silent gap on the page. */
function findEmptyStrings(value, prefix = '') {
  if (typeof value === 'string') return value.trim() === '' ? [prefix] : [];
  if (Array.isArray(value)) return value.flatMap((item, i) => findEmptyStrings(item, `${prefix}[${i}]`));
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, child]) => findEmptyStrings(child, prefix ? `${prefix}.${key}` : key));
  }
  return [];
}

function checkContent(contents) {
  const problems = [];
  for (const lang of LANGUAGES) {
    const file = `content/${lang}.json`;
    if (contents[lang]?.meta?.lang !== lang) {
      problems.push(`${file}: "meta.lang" must be "${lang}"`);
    }
    for (const key of findEmptyStrings(contents[lang])) {
      problems.push(`${file}: "${key}" is empty`);
    }
    if (lang !== REFERENCE_LANG) {
      problems.push(...compareStructure(contents[REFERENCE_LANG], contents[lang], `content/${REFERENCE_LANG}.json`, file));
    }
  }
  if (problems.length > 0) {
    const shown = problems.slice(0, 40).map((p) => `  - ${p}`).join('\n');
    const more = problems.length > 40 ? `\n  … and ${problems.length - 40} more` : '';
    throw new Error(`Content check failed (${problems.length} problem${problems.length === 1 ? '' : 's'}). `
      + `All content files must have identical keys:\n${shown}${more}`);
  }
}

/* ------------------------------------------------------------------ */
/* File helpers                                                        */
/* ------------------------------------------------------------------ */

async function write(file, text) {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, text, 'utf8');
}

/** Recursive copy that keeps dotfiles such as .htaccess but skips OS junk files. */
async function copyDir(from, to) {
  await mkdir(to, { recursive: true });
  for (const entry of await readdir(from, { withFileTypes: true })) {
    if (IGNORED_FILES.has(entry.name)) continue;
    const source = path.join(from, entry.name);
    const target = path.join(to, entry.name);
    if (entry.isDirectory()) await copyDir(source, target);
    else if (entry.isFile()) await copyFile(source, target);
  }
}

async function listFiles(dir) {
  const files = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...await listFiles(full));
    else files.push({ file: full, size: (await stat(full)).size });
  }
  return files;
}

/* ------------------------------------------------------------------ */
/* Build                                                               */
/* ------------------------------------------------------------------ */

export async function build({ year = new Date().getFullYear() } = {}) {
  const contents = {};
  for (const lang of LANGUAGES) {
    contents[lang] = await readJson(path.join(ROOT, 'content', `${lang}.json`));
  }
  checkContent(contents);
  const site = await readJson(path.join(ROOT, 'site.config.json'));
  const photos = await readJson(path.join(ROOT, 'content', 'photos.json'));

  const languages = LANGUAGES.map((code) => ({ code, label: contents[code].meta.label }));

  // Render everything first, so a template error never leaves a half-written dist/.
  const outputs = new Map();
  for (const lang of LANGUAGES) {
    for (const page of PAGES) {
      outputs.set(path.join(DIST, lang, `${page}.html`),
        renderPage({ lang, page, content: contents[lang], languages, site, year, photos }));
    }
  }
  outputs.set(path.join(DIST, 'index.html'), renderRoot({ contents, languages, site }));
  outputs.set(path.join(DIST, '404.html'), renderNotFound({ contents }));

  await rm(DIST, { recursive: true, force: true });
  await copyDir(path.join(ROOT, 'src', 'static'), DIST);
  await copyDir(path.join(ROOT, 'src', 'assets'), path.join(DIST, 'assets'));
  for (const [file, html] of outputs) await write(file, html);

  const files = await listFiles(DIST);
  const bytes = files.reduce((sum, f) => sum + f.size, 0);
  return { pages: outputs.size, files: files.length, bytes };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const started = performance.now();
  build().then(
    ({ pages, files, bytes }) => {
      const ms = Math.round(performance.now() - started);
      console.log(`Build OK in ${ms} ms: ${pages} HTML pages, ${files} files, ${bytes.toLocaleString('en-US')} bytes `
        + `(${(bytes / 1024).toFixed(1)} KB) -> ${rel(DIST)}/`);
    },
    (error) => {
      console.error(`Build failed: ${error.message}`);
      process.exitCode = 1;
    },
  );
}
