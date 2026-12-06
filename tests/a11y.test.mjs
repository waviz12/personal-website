/**
 * Accessibility basics that can be checked statically (NFR-03, AC-12, AC-14, AC-15, FR-13).
 * Contrast, visible focus and real keyboard use need a browser and are tested manually.
 *
 * Scope: the skip-link and menu-button checks apply to the 21 language pages (the pages with the
 * site header and navigation). The root language chooser and the 404 page have no header — their
 * first focusable elements are already inside <main> — so they are checked by the other tests only.
 */
import { describe, test } from 'node:test';
import {
  ALL_PAGES,
  LANGUAGE_PAGES,
  assertNoProblems,
  findElements,
  findTags,
  focusableElements,
  headings,
  ids,
  readPage,
  textContent,
} from './helpers.mjs';

const LABEL_EXEMPT_INPUT_TYPES = new Set(['hidden', 'submit', 'button', 'reset', 'image']);

/** Form controls that need a <label>. */
const formControls = (html) => findTags(html, 'input|textarea|select')
  .filter((c) => c.name !== 'input' || !LABEL_EXEMPT_INPUT_TYPES.has((c.attrs.type ?? 'text').toLowerCase()));

const hasAccessibleName = (element) => textContent(element.inner) !== ''
  || (element.attrs['aria-label'] ?? '').trim() !== ''
  || (element.attrs['aria-labelledby'] ?? '').trim() !== '';

describe('keyboard access (AC-15, FR-13)', () => {
  test('language pages: the first focusable element is a skip link to #main', () => {
    const problems = [];
    for (const { file } of LANGUAGE_PAGES) {
      const html = readPage(file);
      const first = focusableElements(html)[0];
      if (!first) {
        problems.push(`${file}: no focusable element`);
        continue;
      }
      if (first.name !== 'a' || first.attrs.href !== '#main') {
        problems.push(`${file}: first focusable element is ${first.raw.slice(0, 100)}`);
        continue;
      }
      const skip = findElements(html, 'a').find((a) => a.attrs.href === '#main');
      if (!skip || textContent(skip.inner) === '') problems.push(`${file}: skip link has no text`);
      const targets = findTags(html).filter((tag) => tag.attrs.id === 'main');
      if (targets.length !== 1 || targets[0].name !== 'main') {
        problems.push(`${file}: #main must be exactly one <main> element, found ${targets.map((t) => `<${t.name}>`).join(', ') || 'none'}`);
      }
    }
    assertNoProblems(problems, 'skip link');
  });

  test('every page has exactly one <main id="main"> landmark', () => {
    const problems = [];
    for (const file of ALL_PAGES) {
      const mains = findTags(readPage(file), 'main');
      if (mains.length !== 1) problems.push(`${file}: ${mains.length} <main> elements`);
      else if (mains[0].attrs.id !== 'main') problems.push(`${file}: <main> has id="${mains[0].attrs.id ?? ''}"`);
    }
    assertNoProblems(problems, '<main> landmark');
  });

  test('language pages: menu button has aria-expanded and aria-controls pointing to an existing id (AC-14)', () => {
    const problems = [];
    for (const { file } of LANGUAGE_PAGES) {
      const html = readPage(file);
      const buttons = findTags(html, 'button')
        .filter((b) => Object.hasOwn(b.attrs, 'aria-expanded') || Object.hasOwn(b.attrs, 'aria-controls'));
      if (buttons.length !== 1) {
        problems.push(`${file}: expected 1 menu button with aria-expanded/aria-controls, found ${buttons.length}`);
        continue;
      }
      const { attrs } = buttons[0];
      if (!['true', 'false'].includes(attrs['aria-expanded'])) problems.push(`${file}: aria-expanded="${attrs['aria-expanded']}"`);
      const controls = (attrs['aria-controls'] ?? '').trim();
      if (!controls) problems.push(`${file}: menu button has no aria-controls`);
      else if (!ids(html).includes(controls)) problems.push(`${file}: aria-controls="${controls}" — no element with that id`);
    }
    assertNoProblems(problems, 'menu button');
  });
});

describe('text alternatives (NFR-03)', () => {
  test('every <img> has an alt attribute', (t) => {
    const problems = [];
    let count = 0;
    for (const file of ALL_PAGES) {
      for (const img of findTags(readPage(file), 'img')) {
        count += 1;
        if (!Object.hasOwn(img.attrs, 'alt')) problems.push(`${file}: ${img.raw}`);
      }
    }
    t.diagnostic(`${count} <img> elements checked`);
    assertNoProblems(problems, '<img> without alt');
  });

  test('inline <svg> graphics are hidden from assistive technology or labelled', () => {
    const problems = [];
    for (const file of ALL_PAGES) {
      for (const svg of findElements(readPage(file), 'svg')) {
        const hidden = svg.attrs['aria-hidden'] === 'true';
        const labelled = (svg.attrs['aria-label'] ?? '').trim() !== '' || /<title[\s>]/i.test(svg.inner);
        if (!hidden && !labelled) problems.push(`${file}: <svg class="${svg.attrs.class ?? ''}"> neither aria-hidden nor labelled`);
      }
    }
    assertNoProblems(problems, 'unlabelled <svg>');
  });

  test('every link and button has an accessible name', () => {
    const problems = [];
    for (const file of ALL_PAGES) {
      for (const element of findElements(readPage(file), 'a|button')) {
        if (!hasAccessibleName(element)) problems.push(`${file}: <${element.name}> without text: ${element.outer.slice(0, 100)}`);
      }
    }
    assertNoProblems(problems, 'links/buttons without a name');
  });
});

describe('forms (AC-12)', () => {
  test('every input/textarea/select has a <label for> with text', () => {
    const problems = [];
    for (const file of ALL_PAGES) {
      const html = readPage(file);
      const labels = findElements(html, 'label');
      for (const control of formControls(html)) {
        const id = control.attrs.id;
        if (!id) {
          problems.push(`${file}: <${control.name} name="${control.attrs.name ?? ''}"> has no id, so no <label for> can point to it`);
          continue;
        }
        const matching = labels.filter((label) => label.attrs.for === id);
        if (matching.length === 0) problems.push(`${file}: no <label for="${id}">`);
        else if (matching.every((label) => textContent(label.inner) === '')) problems.push(`${file}: <label for="${id}"> is empty`);
      }
    }
    assertNoProblems(problems, 'form labels');
  });

  test('every form field has an error message container with aria-live', (t) => {
    const problems = [];
    let count = 0;
    for (const file of ALL_PAGES) {
      const html = readPage(file);
      for (const form of findElements(html, 'form')) {
        for (const control of formControls(form.inner)) {
          count += 1;
          // contact.js writes the translated error into #<control id>-error
          const errorId = `${control.attrs.id}-error`;
          const container = findTags(html).find((tag) => tag.attrs.id === errorId);
          if (!container) problems.push(`${file}: no #${errorId} for <${control.name} id="${control.attrs.id}">`);
          else if (!['polite', 'assertive'].includes(container.attrs['aria-live'])) {
            problems.push(`${file}: #${errorId} has aria-live="${container.attrs['aria-live'] ?? ''}"`);
          }
        }
      }
    }
    t.diagnostic(`${count} form fields checked`);
    assertNoProblems(problems, 'form error messages');
  });
});

describe('document structure', () => {
  test('id attributes are unique on every page', () => {
    const problems = [];
    for (const file of ALL_PAGES) {
      const seen = new Set();
      for (const id of ids(readPage(file))) {
        if (seen.has(id)) problems.push(`${file}: duplicate id="${id}"`);
        seen.add(id);
      }
    }
    assertNoProblems(problems, 'duplicate ids');
  });

  test('heading levels start at h1 and never skip a level', () => {
    const problems = [];
    for (const file of ALL_PAGES) {
      const levels = headings(readPage(file)).map((h) => h.level);
      if (levels[0] !== 1) problems.push(`${file}: first heading is h${levels[0]}`);
      for (let i = 1; i < levels.length; i += 1) {
        if (levels[i] > levels[i - 1] + 1) problems.push(`${file}: h${levels[i - 1]} followed by h${levels[i]}`);
      }
    }
    assertNoProblems(problems, 'heading order');
  });
});
