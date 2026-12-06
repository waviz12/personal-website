/**
 * Privacy and truthful content (NFR-04, risks R1/R2, docs/02-content-privacy.md):
 * no phone numbers, no placeholder text, no GPA/grade claims, no third-party requests or URLs
 * other than the published contact/repository profiles.
 *
 * Scanned: every string in content/{kk,ru,en}.json and every text file in dist/.
 * The detectors are self-tested first, so a passing scan is not just a broken regex.
 */
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_PAGES,
  LANGS,
  assertNoProblems,
  cssUrls,
  findTags,
  isExternalUrl,
  jsonStrings,
  listDistFiles,
  readContent,
  readDist,
  readPage,
  readSiteConfig,
  relTokens,
  textContent,
} from './helpers.mjs';

const content = Object.fromEntries(LANGS.map((lang) => [lang, readContent(lang)]));
const contentStrings = LANGS.flatMap((lang) => jsonStrings(content[lang]).map((s) => ({ ...s, source: `content/${lang}.json` })));
const textFiles = listDistFiles().filter((file) => /\.(html|css|m?js|txt|svg|json|xml)$/.test(file) || file.endsWith('.htaccess'));

/* ------------------------------------------------------------------ */
/* Detectors                                                           */
/* ------------------------------------------------------------------ */

const PHONE_PATTERNS = [
  // +7 7xx … / 8 7xx … (Kazakhstan/Russia), with or without spaces, dashes, dots, brackets
  { name: 'phone number (+7 / 8 …)', re: /(?:\+\s*7|(?<!\d)8)[\s\-.()]*\d{3}[\s\-.()]*\d{3}[\s\-.]*\d{2}[\s\-.]*\d{2}(?!\d)/g },
  { name: 'international phone number', re: /\+\d[\d\s\-.()]{8,}\d/g },
  { name: '10+ consecutive digits', re: /(?<!\w)\d{10,}(?!\w)/g },
  { name: 'tel: link', re: /\btel:/gi },
];

function findPhoneNumbers(text) {
  return PHONE_PATTERNS.flatMap(({ name, re }) => [...text.matchAll(re)].map((m) => `${name}: "${m[0]}"`));
}

const PLACEHOLDER_PATTERNS = [/lorem/i, /\bTODO\b/, /\bFIXME\b/, /placeholder/i];
const EXAMPLE_DOMAIN = /example\.com/i;

const GRADE_WORD = String.raw`(?:\b[Gg]rades?\b|\b[Mm]arks?\b|[Оо]ценк[а-яё]*|[Бб]алл[а-яё]*|[Бб]аға[а-яёәғқңөұүһі]*)`;
const LETTER_GRADE = String.raw`(?<![A-Za-z])[A-F][+-]?(?![A-Za-z])`;
const GRADE_CLAIMS = [
  /\bGPA\b/i, // any GPA mention
  /средн[а-яё]*\s+балл/iu, // ru "средний балл" (GPA)
  /орташа\s+балл/iu, // kk "орташа балл" (GPA)
  new RegExp(`${GRADE_WORD}[^.!?\\n]{0,15}?(?:\\d|${LETTER_GRADE})`, 'u'), // "grade: A", "оценка 5"
  new RegExp(`\\d[\\d.,/]*\\s*${GRADE_WORD}`, 'u'), // "95 grade", "5 баллов"
  new RegExp(`${LETTER_GRADE}\\s+[Gg]rades?\\b`, 'u'), // "an A grade"
];

function findGradeClaims(text) {
  return GRADE_CLAIMS.flatMap((re) => {
    const m = re.exec(text);
    return m ? [`"${m[0]}"`] : [];
  });
}

const escapeHtml = (text) => text.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);

/** The e-mail validation message is the one place where example.com is allowed. */
const EMAIL_MESSAGE_PATH = 'pages.contact.form.errors.emailInvalid';
const emailMessages = LANGS.map((lang) => content[lang].pages.contact.form.errors.emailInvalid);

/* ------------------------------------------------------------------ */
/* Detector self-tests                                                 */
/* ------------------------------------------------------------------ */

describe('detector self-tests', () => {
  test('phone detector finds phone numbers and ignores ordinary numbers on the site', () => {
    const phones = ['+7 701 234 56 78', '+7 (727) 123-45-67', '8 707 123 45 67', '87071234567', '+77011234567',
      '8-701-234-56-78', '8 (701) 234-56-78', 'tel:+77011234567', '+1 415 555 0100'];
    const notPhones = ['TSIS #01', '3rd year', 'Gymnasium No. 130', '© 2026', 'autumn 2026', 'max 2000 characters',
      'https://www.linkedin.com/in/%D0%B4%D0%B0-8019093b7', 'M14.2 11.6C13.6 10.6 12.5 10 11 10h-1c-1.9 0-3.2 1.1-3.2 2.7',
      '-3.5 2.9h-1c-1.6 0-2.8-.7-3.4-1.8M18 10v12h2.6c3 0 5-2.4 5-6s-2-6-5-6z', 'width=device-width, initial-scale=1'];
    for (const p of phones) assert.notDeepEqual(findPhoneNumbers(p), [], `should detect: ${p}`);
    for (const n of notPhones) assert.deepEqual(findPhoneNumbers(n), [], `false positive: ${n}`);
  });

  test('grade detector finds GPA/grade claims and ignores the privacy disclaimers', () => {
    const claims = ['GPA 3.8', 'My GPA is 3.67 out of 4', 'Grade: A', 'Final grade 95', 'got an A grade in OOP',
      'средний балл 3,8', 'оценка 5 по ООП', 'орташа балл 3.5', 'бағам 90', '95 баллов'];
    const disclaimers = ['Grades are intentionally not published.', 'Оценки намеренно не публикуются.',
      'Бағалар әдейі жарияланбайды.', 'My phone number, address, grades and documents are intentionally not on this site.',
      'обучение и оценка моделей.', 'модельдерді оқыту және бағалау.', 'Upgrade to 3rd year', 'Бағдарламалық инженерия, 3-курс'];
    for (const c of claims) assert.notDeepEqual(findGradeClaims(c), [], `should detect: ${c}`);
    for (const d of disclaimers) assert.deepEqual(findGradeClaims(d), [], `false positive: ${d}`);
  });
});

/* ------------------------------------------------------------------ */
/* Personal data and truthful content                                  */
/* ------------------------------------------------------------------ */

describe('no private data or fabricated content (R1, R2)', () => {
  test('no phone-number-like patterns in content or in dist/', () => {
    const problems = [
      ...contentStrings.flatMap(({ source, path, value }) => findPhoneNumbers(value).map((hit) => `${source} "${path}": ${hit}`)),
      ...textFiles.flatMap((file) => findPhoneNumbers(readDist(file)).map((hit) => `dist/${file}: ${hit}`)),
    ];
    assertNoProblems(problems, 'phone numbers');
  });

  test('no "lorem", "TODO", "FIXME" or "placeholder" text in content or in dist/', () => {
    const problems = [];
    for (const { source, path, value } of contentStrings) {
      for (const re of PLACEHOLDER_PATTERNS) if (re.test(value)) problems.push(`${source} "${path}": matches ${re}`);
    }
    for (const file of textFiles) {
      const text = readDist(file);
      for (const re of PLACEHOLDER_PATTERNS) if (re.test(text)) problems.push(`dist/${file}: matches ${re}`);
    }
    assertNoProblems(problems, 'placeholder text');
  });

  test('"example.com" appears only inside the e-mail validation message', () => {
    const problems = contentStrings
      .filter(({ path, value }) => path !== EMAIL_MESSAGE_PATH && EXAMPLE_DOMAIN.test(value))
      .map(({ source, path }) => `${source} "${path}"`);
    for (const file of textFiles) {
      let text = readDist(file);
      for (const message of emailMessages) text = text.split(message).join('').split(escapeHtml(message)).join('');
      if (EXAMPLE_DOMAIN.test(text)) problems.push(`dist/${file}: example.com outside the e-mail validation message`);
    }
    assertNoProblems(problems, 'example.com');
  });

  test('no GPA or grade claims in content or on any page', () => {
    const problems = [
      ...contentStrings.flatMap(({ source, path, value }) => findGradeClaims(value).map((hit) => `${source} "${path}": ${hit}`)),
      ...ALL_PAGES.flatMap((file) => findGradeClaims(textContent(readPage(file))).map((hit) => `dist/${file}: ${hit}`)),
    ];
    assertNoProblems(problems, 'GPA/grade claims');
  });
});

/* ------------------------------------------------------------------ */
/* Third parties (NFR-04)                                              */
/* ------------------------------------------------------------------ */

describe('no third parties (NFR-04)', () => {
  const ALLOWED_HOSTS = ['linkedin.com', 'github.com', 't.me'];
  const siteUrl = (readSiteConfig().url ?? '').trim();
  const ownHost = siteUrl ? new URL(siteUrl).hostname : null;
  const URL_ATTRIBUTES = ['href', 'src', 'srcset', 'action', 'formaction', 'poster'];

  function isAllowed(url) {
    const value = url.trim();
    if (/^(mailto|data):/i.test(value)) return true;
    if (value.startsWith('//')) return false;
    let parsed;
    try {
      parsed = new URL(value);
    } catch {
      return false;
    }
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (ownHost && host === ownHost) return true;
    return ALLOWED_HOSTS.some((allowed) => host === allowed || host.endsWith(`.${allowed}`));
  }

  test('href/src URLs point only to linkedin.com, github.com, t.me or mailto:', () => {
    const problems = [];
    for (const file of ALL_PAGES) {
      for (const tag of findTags(readPage(file))) {
        for (const attr of URL_ATTRIBUTES.filter((a) => Object.hasOwn(tag.attrs, a))) {
          const urls = attr === 'srcset' ? tag.attrs.srcset.split(',').map((s) => s.trim().split(/\s+/)[0]) : [tag.attrs[attr]];
          for (const url of urls) {
            if (isExternalUrl(url) && !isAllowed(url)) problems.push(`${file}: <${tag.name} ${attr}="${url}">`);
          }
        }
      }
    }
    assertNoProblems(problems, 'third-party URLs');
  });

  test('scripts, styles, icons and images are loaded only from the site itself', () => {
    const problems = [];
    for (const file of ALL_PAGES) {
      for (const tag of findTags(readPage(file), 'script|img|iframe|source|audio|video|embed|object|link')) {
        if (tag.name === 'link' && relTokens(tag.attrs).some((r) => r === 'canonical' || r === 'alternate')) continue;
        const url = tag.name === 'link' ? tag.attrs.href : tag.name === 'object' ? tag.attrs.data : tag.attrs.src;
        if (url && isExternalUrl(url) && !/^data:/i.test(url)) problems.push(`${file}: <${tag.name}> loads ${url}`);
      }
    }
    for (const file of textFiles.filter((f) => f.endsWith('.css'))) {
      for (const url of cssUrls(readDist(file))) {
        if (isExternalUrl(url) && !/^data:/i.test(url)) problems.push(`dist/${file}: loads ${url}`);
      }
    }
    assertNoProblems(problems, 'third-party requests');
  });

  test('scripts send nothing to any server and set no cookies (AC-13)', () => {
    const NETWORK = /\b(fetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|document\.cookie)/;
    const problems = textFiles
      .filter((file) => /\.m?js$/.test(file))
      .flatMap((file) => {
        const m = NETWORK.exec(readDist(file));
        return m ? [`dist/${file}: uses ${m[1]}`] : [];
      });
    assertNoProblems(problems, 'network requests / cookies in JavaScript');
  });

  test('mailto: links go only to the published contact address', () => {
    const published = new Set(LANGS.flatMap((lang) => content[lang].pages.contact.links)
      .filter((link) => /^mailto:/i.test(link.href))
      .map((link) => decodeURIComponent(link.href.slice('mailto:'.length).split('?')[0]).toLowerCase()));
    assert.equal(published.size, 1, `expected one published e-mail address, found: ${[...published].join(', ')}`);
    const problems = [];
    for (const file of ALL_PAGES) {
      for (const a of findTags(readPage(file), 'a')) {
        const href = a.attrs.href ?? '';
        if (!/^mailto:/i.test(href)) continue;
        const address = decodeURIComponent(href.slice('mailto:'.length).split('?')[0]).toLowerCase();
        if (!published.has(address)) problems.push(`${file}: ${href}`);
      }
    }
    assertNoProblems(problems, 'unexpected e-mail addresses');
  });
});
