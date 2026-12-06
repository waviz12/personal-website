/**
 * Links: local files with exact case (risk R5), language switcher (AC-03, FR-03),
 * main navigation (FR-13, NFR-02), external links, 404 and root pages (AC-16, FR-04).
 */
import { describe, test } from 'node:test';
import {
  ALL_PAGES,
  LANGS,
  LANGUAGE_PAGES,
  PAGES,
  assertNoProblems,
  cssUrls,
  existsWithExactCase,
  findElements,
  findTags,
  ids,
  isExternalUrl,
  links,
  listDistFiles,
  moduleImports,
  readDist,
  readPage,
  relTokens,
  resolveLocal,
} from './helpers.mjs';

/** The page's <nav> elements split into the language switcher (all links have hreflang) and the rest. */
function navigations(html) {
  const navs = findElements(html, 'nav').map((nav) => ({ ...nav, anchors: findTags(nav.inner, 'a') }));
  return {
    language: navs.filter((n) => n.anchors.length > 0 && n.anchors.every((a) => Object.hasOwn(a.attrs, 'hreflang'))),
    main: navs.filter((n) => n.anchors.length > 0 && n.anchors.every((a) => !Object.hasOwn(a.attrs, 'hreflang'))),
  };
}

/** Target of a local link as a dist-relative path, or null for external/broken URLs. */
function target(fromFile, href) {
  if (href === undefined || isExternalUrl(href)) return null;
  return resolveLocal(fromFile, href).file;
}

describe('local links and assets (R5: case-sensitive Linux host)', () => {
  test('every relative href/src in every page resolves to an existing dist/ file with exact case', () => {
    const problems = [];
    for (const file of ALL_PAGES) {
      for (const { tag, attr, url } of links(readPage(file))) {
        if (isExternalUrl(url)) continue;
        const resolved = resolveLocal(file, url).file;
        if (resolved === null) problems.push(`${file}: <${tag} ${attr}="${url}"> points outside dist/ or is malformed`);
        else if (!existsWithExactCase(resolved)) problems.push(`${file}: <${tag} ${attr}="${url}"> -> dist/${resolved} not found (exact case)`);
      }
    }
    assertNoProblems(problems, 'broken local links');
  });

  test('#fragment links point to an existing id in the target page', () => {
    const problems = [];
    for (const file of ALL_PAGES) {
      for (const { tag, attr, url } of links(readPage(file))) {
        if (isExternalUrl(url) || !url.includes('#')) continue;
        const { file: targetFile, fragment } = resolveLocal(file, url);
        if (!fragment || !targetFile?.endsWith('.html') || !existsWithExactCase(targetFile)) continue;
        if (!ids(readPage(targetFile)).includes(fragment)) {
          problems.push(`${file}: <${tag} ${attr}="${url}"> — no id="${fragment}" in ${targetFile}`);
        }
      }
    }
    assertNoProblems(problems, 'broken #fragment links');
  });

  test('module imports in dist JS and url()/@import in dist CSS resolve with exact case', () => {
    const problems = [];
    for (const file of listDistFiles()) {
      let references = [];
      if (/\.m?js$/.test(file)) references = moduleImports(readDist(file));
      else if (file.endsWith('.css')) references = cssUrls(readDist(file));
      for (const ref of references) {
        if (isExternalUrl(ref)) continue;
        const resolved = resolveLocal(file, ref).file;
        if (!resolved || !existsWithExactCase(resolved)) problems.push(`${file}: "${ref}" -> ${resolved ?? '(outside dist)'} not found`);
      }
    }
    assertNoProblems(problems, 'broken asset references');
  });
});

describe('language switcher (AC-03, FR-03)', () => {
  test('every language page links to the same page in the two other languages', () => {
    const problems = [];
    for (const { lang, page, file } of LANGUAGE_PAGES) {
      const { language } = navigations(readPage(file));
      if (language.length !== 1) {
        problems.push(`${file}: expected 1 language switcher <nav>, found ${language.length}`);
        continue;
      }
      const anchors = language[0].anchors;
      for (const other of LANGS.filter((l) => l !== lang)) {
        const expected = `${other}/${page}.html`;
        const hits = anchors.filter((a) => target(file, a.attrs.href) === expected);
        if (hits.length !== 1) {
          problems.push(`${file}: switcher must link once to ${expected}, found ${hits.length} `
            + `(hrefs: ${anchors.map((a) => a.attrs.href).join(', ')})`);
        } else if (hits[0].attrs.hreflang !== other) {
          problems.push(`${file}: link to ${expected} has hreflang="${hits[0].attrs.hreflang}"`);
        }
      }
      for (const a of anchors) {
        const resolved = target(file, a.attrs.href);
        if (!resolved || resolved.split('/').pop() !== `${page}.html`) {
          problems.push(`${file}: switcher link "${a.attrs.href}" does not keep the visitor on ${page}.html`);
        }
      }
    }
    assertNoProblems(problems, 'language switcher');
  });
});

describe('main navigation (FR-13, NFR-02)', () => {
  test('nav has 7 links, one to each page in the same language', () => {
    const problems = [];
    for (const { lang, file } of LANGUAGE_PAGES) {
      const { main } = navigations(readPage(file));
      if (main.length !== 1) {
        problems.push(`${file}: expected 1 main navigation <nav>, found ${main.length}`);
        continue;
      }
      const anchors = main[0].anchors;
      if (anchors.length !== PAGES.length) problems.push(`${file}: nav has ${anchors.length} links, expected ${PAGES.length}`);
      const targets = anchors.map((a) => target(file, a.attrs.href));
      for (const page of PAGES) {
        if (!targets.includes(`${lang}/${page}.html`)) problems.push(`${file}: nav does not link to ${lang}/${page}.html`);
      }
    }
    assertNoProblems(problems, 'main navigation');
  });

  test('exactly one nav link has aria-current="page" and it is the current page', () => {
    const problems = [];
    for (const { file } of LANGUAGE_PAGES) {
      const { main } = navigations(readPage(file));
      if (main.length !== 1) {
        problems.push(`${file}: expected 1 main navigation <nav>, found ${main.length}`);
        continue;
      }
      const current = main[0].anchors.filter((a) => a.attrs['aria-current'] === 'page');
      if (current.length !== 1) problems.push(`${file}: ${current.length} links with aria-current="page"`);
      else if (target(file, current[0].attrs.href) !== file) {
        problems.push(`${file}: aria-current="page" is on "${current[0].attrs.href}", not on the current page`);
      }
    }
    assertNoProblems(problems, 'aria-current in navigation');
  });
});

describe('external links', () => {
  const externalAnchors = () => ALL_PAGES.flatMap((file) => findTags(readPage(file), 'a|area')
    .filter((a) => /^\s*(https?:)?\/\//i.test(a.attrs.href ?? ''))
    .map((a) => ({ file, href: a.attrs.href, attrs: a.attrs })));

  test('external links use https', () => {
    const problems = externalAnchors()
      .filter(({ href }) => !/^https:\/\//i.test(href.trim()))
      .map(({ file, href }) => `${file}: ${href}`);
    assertNoProblems(problems, 'external links without https');
  });

  test('external links have rel="noopener noreferrer"', () => {
    const problems = externalAnchors()
      .filter(({ attrs }) => !['noopener', 'noreferrer'].every((token) => relTokens(attrs).includes(token)))
      .map(({ file, href, attrs }) => `${file}: ${href} (rel="${attrs.rel ?? ''}")`);
    assertNoProblems(problems, 'external links without rel="noopener noreferrer"');
  });
});

describe('special pages', () => {
  const homeTargets = (file) => findTags(readPage(file), 'a').map((a) => target(file, a.attrs.href));

  test('404 page links to the three home pages (AC-16)', () => {
    const targets = homeTargets('404.html');
    const problems = LANGS.filter((lang) => !targets.includes(`${lang}/index.html`)).map((lang) => `404.html: no link to ${lang}/index.html`);
    assertNoProblems(problems, '404 page');
  });

  test('root language chooser links to the three home pages (FR-04)', () => {
    const targets = homeTargets('index.html');
    const problems = LANGS.filter((lang) => !targets.includes(`${lang}/index.html`)).map((lang) => `index.html: no link to ${lang}/index.html`);
    assertNoProblems(problems, 'root language chooser');
  });
});
