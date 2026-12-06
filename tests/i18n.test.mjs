/**
 * Translation completeness (FR-02, NFR-08, risk R3).
 * content/en.json is the reference structure; kk and ru must match it exactly.
 */
import { describe, test } from 'node:test';
import {
  KAZAKH_LETTERS,
  LANGS,
  LANGUAGE_PAGES,
  assertNoProblems,
  findElements,
  jsonStrings,
  readContent,
  readPage,
  textContent,
} from './helpers.mjs';

const REFERENCE = 'en';
const content = Object.fromEntries(LANGS.map((lang) => [lang, readContent(lang)]));

/**
 * kk/ru strings that may be identical to the English one: proper names and technical names only.
 * Everything else that is identical counts as untranslated copy. Keep this list short and explicit.
 */
const ALLOWED_IDENTICAL = new Set([
  // Proper names: own product and platforms
  'Brickly',
  'LinkedIn',
  'GitHub',
  'Telegram',
  // Official course names / assignment code, kept in English in every language
  'AI-Driven Software Engineering',
  'Software Engineering · TSIS #01',
  // Technology names
  'Next.js',
  'React',
  'Tailwind CSS',
  'SQLite',
  'Three.js',
  'JavaScript',
  'Node test runner',
  'Angular',
  'TypeScript',
  'Django REST Framework',
  'JWT',
  'Python',
  'pandas',
  'scikit-learn',
  'imbalanced-learn',
  'HTML',
  'CSS',
  'Node.js',
  // Technical term used untranslated in Russian UI ("Ваш e-mail"); the kk file translates it
  'E-mail',
]);

/** URLs are addresses, not copy — identical values are expected. */
const isUrl = (value) => /^(https:|mailto:)/i.test(value);

/** Map<path, type> where arrays carry their length, e.g. 'pages.index.highlights' -> 'array(3)'. */
function shape(value, prefix = '(root)', out = new Map()) {
  if (Array.isArray(value)) {
    out.set(prefix, `array(${value.length})`);
    value.forEach((item, i) => shape(item, `${prefix}[${i}]`, out));
  } else if (value && typeof value === 'object') {
    out.set(prefix, 'object');
    for (const [key, child] of Object.entries(value)) shape(child, prefix === '(root)' ? key : `${prefix}.${key}`, out);
  } else {
    out.set(prefix, value === null ? 'null' : typeof value);
  }
  return out;
}

describe('content/{kk,ru,en}.json parity (R3)', () => {
  test('kk.json and ru.json have the same key paths, value types and array lengths as en.json', () => {
    const reference = shape(content[REFERENCE]);
    const problems = [];
    for (const lang of LANGS.filter((l) => l !== REFERENCE)) {
      const other = shape(content[lang]);
      for (const [key, type] of reference) {
        if (!other.has(key)) problems.push(`${lang}.json: missing "${key}"`);
        else if (other.get(key) !== type) problems.push(`${lang}.json: "${key}" is ${other.get(key)}, en.json has ${type}`);
      }
      for (const key of other.keys()) {
        if (!reference.has(key)) problems.push(`${lang}.json: unexpected "${key}" (not in en.json)`);
      }
    }
    assertNoProblems(problems, 'content files differ in structure');
  });

  test('meta.lang of each file matches its file name', () => {
    const problems = LANGS
      .filter((lang) => content[lang].meta?.lang !== lang)
      .map((lang) => `${lang}.json: meta.lang is ${JSON.stringify(content[lang].meta?.lang)}`);
    assertNoProblems(problems, 'wrong meta.lang');
  });

  test('no empty or whitespace-only strings', () => {
    const problems = LANGS.flatMap((lang) => jsonStrings(content[lang])
      .filter(({ value }) => value.trim() === '')
      .map(({ path }) => `${lang}.json: "${path}" is empty`));
    assertNoProblems(problems, 'empty strings');
  });

  test('kk/ru strings identical to en are only allow-listed proper names or technical names', () => {
    const english = new Map(jsonStrings(content[REFERENCE]).map(({ path, value }) => [path, value]));
    const problems = [];
    for (const lang of LANGS.filter((l) => l !== REFERENCE)) {
      for (const { path, value } of jsonStrings(content[lang])) {
        if (english.get(path) !== value) continue;
        if (isUrl(value) || ALLOWED_IDENTICAL.has(value)) continue;
        problems.push(`${lang}.json: "${path}" is identical to English: ${JSON.stringify(value)}`);
      }
    }
    assertNoProblems(problems, 'untranslated copy');
  });
});

describe('Kazakh text (NFR-08)', () => {
  test('every Kazakh page contains Kazakh-specific letters (ә ғ қ ң ө ұ ү һ і) in <main>', () => {
    const problems = [];
    for (const { file } of LANGUAGE_PAGES.filter((p) => p.lang === 'kk')) {
      const main = findElements(readPage(file), 'main')[0];
      if (!main) {
        problems.push(`${file}: no <main> element`);
        continue;
      }
      if (!KAZAKH_LETTERS.test(textContent(main.inner))) {
        problems.push(`${file}: <main> has no Kazakh-specific letter — is it really Kazakh text?`);
      }
    }
    assertNoProblems(problems, 'Kazakh pages without Kazakh letters');
  });
});
