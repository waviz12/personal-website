/**
 * Build output: page set, document head, inline code, page weight
 * (AC-02, AC-03, AC-04, FR-12, NFR-05, NFR-06, AGENTS.md conventions).
 */
import { describe, test } from 'node:test';
import {
  ALL_PAGES,
  LANGS,
  LANGUAGE_PAGES,
  assertNoProblems,
  cssUrls,
  distSize,
  existsWithExactCase,
  findElements,
  findTags,
  headInner,
  isExternalUrl,
  listDistFiles,
  moduleImports,
  readContent,
  readDist,
  readPage,
  relTokens,
  resolveLocal,
  textContent,
} from './helpers.mjs';
const MAX_PAGE_CODE_WEIGHT  = 100 * 1024; // NFR-06: HTML + CSS + JS per page < 100 KB
const MAX_PHOTO_WEIGHT      =  80 * 1024; // NFR-06: each photo WebP ≤ 80 KB
const MAX_PAGE_TOTAL_WEIGHT = 250 * 1024; // NFR-06: page + all photos < 250 KB
const content = Object.fromEntries(LANGS.map((lang) => [lang, readContent(lang)]));

/** Folder language of a page ('en/contact.html' -> 'en'), or null for the root and 404 pages. */
const folderLang = (file) => LANGUAGE_PAGES.find((p) => p.file === file)?.lang ?? null;

function metaDescription(html) {
  return findTags(headInner(html) ?? '', 'meta').filter((m) => (m.attrs.name ?? '').toLowerCase() === 'description');
}

function duplicates(entries) {
  const byValue = new Map();
  for (const { file, value } of entries) byValue.set(value, [...(byValue.get(value) ?? []), file]);
  return [...byValue].filter(([, files]) => files.length > 1);
}

describe('generated pages (AC-03, FR-12)', () => {
  test('7 pages × 3 languages + dist/index.html + dist/404.html exist (exact file-name case)', () => {
    const problems = ALL_PAGES.filter((file) => !existsWithExactCase(file)).map((file) => `missing dist/${file}`);
    assertNoProblems(problems, 'expected pages are missing');
  });

  test('dist/ contains no other HTML pages', () => {
    const problems = listDistFiles()
      .filter((file) => file.endsWith('.html') && !ALL_PAGES.includes(file))
      .map((file) => `unexpected dist/${file}`);
    assertNoProblems(problems, 'unexpected pages');
  });
});

describe('document head (AC-02, AC-04)', () => {
  test('<meta charset="utf-8"> is the first element in <head> and within the first 1024 bytes', () => {
    const problems = [];
    for (const file of ALL_PAGES) {
      const html = readPage(file);
      const head = headInner(html);
      if (head === null) {
        problems.push(`${file}: no <head>`);
        continue;
      }
      const first = findTags(head)[0];
      if (!first || first.name !== 'meta' || (first.attrs.charset ?? '').toLowerCase() !== 'utf-8') {
        problems.push(`${file}: first element in <head> is ${first ? first.raw : 'nothing'}`);
      } else if (head.slice(0, first.index).trim() !== '') {
        problems.push(`${file}: text before <meta charset>: ${JSON.stringify(head.slice(0, first.index).trim())}`);
      }
      const at = html.search(/<meta\s+charset\s*=/i);
      if (at === -1 || Buffer.byteLength(html.slice(0, at), 'utf8') > 1024) {
        problems.push(`${file}: <meta charset> is not within the first 1024 bytes`);
      }
    }
    assertNoProblems(problems, 'charset declaration');
  });

  test('<html lang> matches the language folder (root and 404 pages: one of kk/ru/en)', () => {
    const problems = [];
    for (const file of ALL_PAGES) {
      const htmlTag = findTags(readPage(file), 'html')[0];
      const lang = htmlTag?.attrs.lang;
      const expected = folderLang(file);
      if (expected && lang !== expected) problems.push(`${file}: <html lang="${lang}">, expected "${expected}"`);
      if (!expected && !LANGS.includes(lang)) problems.push(`${file}: <html lang="${lang}"> is not kk/ru/en`);
    }
    assertNoProblems(problems, 'wrong <html lang>');
  });

  test('exactly one non-empty <h1> per page', () => {
    const problems = [];
    for (const file of ALL_PAGES) {
      const h1 = findElements(readPage(file), 'h1');
      if (h1.length !== 1) problems.push(`${file}: ${h1.length} <h1> elements`);
      else if (textContent(h1[0].inner) === '') problems.push(`${file}: <h1> is empty`);
    }
    assertNoProblems(problems, '<h1> count');
  });

  test('<title> is present, non-empty and unique across all pages', () => {
    const problems = [];
    const titles = [];
    for (const file of ALL_PAGES) {
      const found = findElements(headInner(readPage(file)) ?? '', 'title');
      if (found.length !== 1) {
        problems.push(`${file}: ${found.length} <title> elements in <head>`);
        continue;
      }
      const value = textContent(found[0].inner);
      if (value === '') problems.push(`${file}: <title> is empty`);
      else titles.push({ file, value });
    }
    for (const [value, files] of duplicates(titles)) problems.push(`same <title> "${value}" on ${files.join(', ')}`);
    assertNoProblems(problems, 'page titles');
  });

  test('<title> contains the owner name in the page language (AC-02)', () => {
    const problems = [];
    for (const file of ALL_PAGES) {
      const owner = content[folderLang(file) ?? 'en'].owner;
      const title = textContent(findElements(headInner(readPage(file)) ?? '', 'title')[0]?.inner ?? '');
      if (!title.includes(owner)) problems.push(`${file}: "${title}" does not contain "${owner}"`);
    }
    assertNoProblems(problems, 'titles without owner name');
  });

  test('meta description is present, non-empty and unique across all pages', () => {
    const problems = [];
    const descriptions = [];
    for (const file of ALL_PAGES) {
      const found = metaDescription(readPage(file));
      if (found.length !== 1) {
        problems.push(`${file}: ${found.length} <meta name="description"> tags`);
        continue;
      }
      const value = (found[0].attrs.content ?? '').trim();
      if (value === '') problems.push(`${file}: meta description is empty`);
      else descriptions.push({ file, value });
    }
    for (const [value, files] of duplicates(descriptions)) {
      problems.push(`same meta description on ${files.join(', ')}: "${value}"`);
    }
    assertNoProblems(problems, 'meta descriptions');
  });

  test('Content-Security-Policy <meta> is present in <head>, with default-src and without unsafe-*', () => {
    const problems = [];
    for (const file of ALL_PAGES) {
      const csp = findTags(headInner(readPage(file)) ?? '', 'meta')
        .filter((m) => (m.attrs['http-equiv'] ?? '').toLowerCase() === 'content-security-policy');
      if (csp.length !== 1) {
        problems.push(`${file}: ${csp.length} CSP <meta> tags`);
        continue;
      }
      const policy = csp[0].attrs.content ?? '';
      if (!/(^|;)\s*default-src\s/.test(policy)) problems.push(`${file}: CSP has no default-src: "${policy}"`);
      if (/'unsafe-(inline|eval)'/.test(policy)) problems.push(`${file}: CSP allows unsafe-inline/eval: "${policy}"`);
    }
    assertNoProblems(problems, 'Content-Security-Policy');
  });
});

describe('no inline code (CSP, AGENTS.md)', () => {
  test('every <script> has a src and no inline code', () => {
    const problems = [];
    for (const file of ALL_PAGES) {
      for (const script of findElements(readPage(file), 'script')) {
        if (!(script.attrs.src ?? '').trim()) problems.push(`${file}: <script> without src`);
        if (script.inner.trim() !== '') problems.push(`${file}: inline script code: ${script.inner.trim().slice(0, 60)}`);
      }
    }
    assertNoProblems(problems, 'inline scripts');
  });

  test('no style= attributes and no <style> elements', () => {
    const problems = [];
    for (const file of ALL_PAGES) {
      for (const tag of findTags(readPage(file))) {
        if (tag.name === 'style') problems.push(`${file}: <style> element`);
        if (Object.hasOwn(tag.attrs, 'style')) problems.push(`${file}: style attribute on ${tag.raw.slice(0, 80)}`);
      }
    }
    assertNoProblems(problems, 'inline styles');
  });

  test('no inline event handlers (on*=) and no javascript: URLs', () => {
    const problems = [];
    for (const file of ALL_PAGES) {
      for (const tag of findTags(readPage(file))) {
        for (const [name, value] of Object.entries(tag.attrs)) {
          if (/^on[a-z]+$/.test(name)) problems.push(`${file}: ${name}= on <${tag.name}>`);
          if (/^\s*javascript:/i.test(value)) problems.push(`${file}: javascript: URL in ${name}= on <${tag.name}>`);
        }
      }
    }
    assertNoProblems(problems, 'inline JavaScript');
  });
});

describe('page weight (NFR-06)', () => {
  /** Local files a browser downloads for the page: CSS, JS (incl. module imports), icons, images. */
  function pageResources(file, html) {
    const queue = [];
    for (const tag of findTags(html, 'link|script|img|source|iframe')) {
      const url = tag.name === 'link' ? tag.attrs.href : tag.attrs.src;
      if (!url || isExternalUrl(url)) continue;
      if (tag.name === 'link' && relTokens(tag.attrs).some((r) => r === 'canonical' || r === 'alternate')) continue;
      queue.push(resolveLocal(file, url).file);
    }
    const seen = new Set();
    while (queue.length > 0) {
      const resource = queue.shift();
      if (!resource || seen.has(resource)) continue;
      seen.add(resource);
      if (!existsWithExactCase(resource)) continue;
      if (/\.m?js$/.test(resource)) {
        for (const spec of moduleImports(readDist(resource))) if (!isExternalUrl(spec)) queue.push(resolveLocal(resource, spec).file);
      }
      if (resource.endsWith('.css')) {
        for (const url of cssUrls(readDist(resource))) if (!isExternalUrl(url)) queue.push(resolveLocal(resource, url).file);
      }
    }
    return [...seen];
  }

    test('each page: HTML + CSS + JS < 100 KB (NFR-06)', (t) => {
    const problems = [];
    let heaviest = { file: '', bytes: 0 };
    for (const file of ALL_PAGES) {
      const resources = pageResources(file, readPage(file));
      const code = resources.filter((r) => !/^assets\/img\/.+\.webp$/i.test(r));
      const missing = code.filter((r) => !existsWithExactCase(r));
      for (const r of missing) problems.push(`${file}: resource dist/${r} is missing`);
      const bytes = distSize(file) + code.filter((r) => !missing.includes(r)).reduce((sum, r) => sum + distSize(r), 0);
      if (bytes >= MAX_PAGE_CODE_WEIGHT) problems.push(`${file}: ${(bytes / 1024).toFixed(1)} KB (${code.join(', ')})`);
      if (bytes > heaviest.bytes) heaviest = { file, bytes };
    }
    t.diagnostic(`heaviest code page: ${heaviest.file} = ${(heaviest.bytes / 1024).toFixed(1)} KB of ${MAX_PAGE_CODE_WEIGHT / 1024} KB`);
    assertNoProblems(problems, 'page code weight');
  });

  test('photos: WebP ≤ 80 KB with width/height, lazy-loaded except Home portrait (NFR-06)', (t) => {
    const problems = [];
    for (const file of ALL_PAGES) {
      const html = readPage(file);
      for (const tag of findTags(html, 'img')) {
        const src = tag.attrs.src ?? '';
        if (!src || isExternalUrl(src)) continue;
        const local = resolveLocal(file, src).file;
        const filename = local.split('/').pop();
        if (!filename.toLowerCase().endsWith('.webp')) {
          problems.push(`${file}: ${filename} is not WebP`);
          continue;
        }
        if (!existsWithExactCase(local)) {
          problems.push(`${file}: dist/${local} is missing`);
          continue;
        }
        const bytes = distSize(local);
        if (bytes > MAX_PHOTO_WEIGHT) problems.push(`${local}: ${(bytes / 1024).toFixed(1)} KB > ${MAX_PHOTO_WEIGHT / 1024} KB`);
        const w = Number(tag.attrs.width);
        const h = Number(tag.attrs.height);
        if (!Number.isInteger(w) || w <= 0) problems.push(`${file}: ${filename} missing/invalid width`);
        if (!Number.isInteger(h) || h <= 0) problems.push(`${file}: ${filename} missing/invalid height`);
        if (!tag.attrs.alt) problems.push(`${file}: ${filename} missing alt`);
        const isHomePortrait = filename === 'portrait.webp' && /\/index\.html$/.test(file);
        const expectedLoading = isHomePortrait ? 'eager' : 'lazy';
        if (tag.attrs.loading !== expectedLoading) problems.push(`${file}: ${filename} loading="${tag.attrs.loading ?? '(none)'}", expected "${expectedLoading}"`);
      }
    }
    assertNoProblems(problems, 'photos');
  });

  test('each page including photos < 250 KB (NFR-06)', (t) => {
    const problems = [];
    let heaviest = { file: '', bytes: 0 };
    for (const file of ALL_PAGES) {
      const resources = pageResources(file, readPage(file));
      const missing = resources.filter((r) => !existsWithExactCase(r));
      for (const r of missing) problems.push(`${file}: resource dist/${r} is missing`);
      const bytes = distSize(file) + resources.filter((r) => !missing.includes(r)).reduce((sum, r) => sum + distSize(r), 0);
      if (bytes >= MAX_PAGE_TOTAL_WEIGHT) problems.push(`${file}: ${(bytes / 1024).toFixed(1)} KB (${resources.join(', ')})`);
      if (bytes > heaviest.bytes) heaviest = { file, bytes };
    }
    t.diagnostic(`heaviest page total: ${heaviest.file} = ${(heaviest.bytes / 1024).toFixed(1)} KB of ${MAX_PAGE_TOTAL_WEIGHT / 1024} KB`);
    assertNoProblems(problems, 'page total weight');
  });
});
