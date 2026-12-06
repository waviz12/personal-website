/**
 * Unit tests for the contact-form rules in src/assets/js/validation.js (FR-11, AC-12, AC-13).
 * Pure functions — no build or DOM needed.
 */
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildMailto, validateContact } from '../src/assets/js/validation.js';

const TO = 'sakenulydaniar0@gmail.com';
const VALID = Object.freeze({ name: 'Daniyar', email: 'name@example.com', message: 'Hello, I have a question.' });

const errorsFor = (input) => validateContact(input).errors;

/** Splits a mailto: URL without decoding it: { to, params: [[key, rawValue]], keys }. */
function parseMailto(url) {
  assert.ok(url.startsWith('mailto:'), `not a mailto: URL: ${url}`);
  const rest = url.slice('mailto:'.length);
  const q = rest.indexOf('?');
  const query = q === -1 ? '' : rest.slice(q + 1);
  const params = query === '' ? [] : query.split('&').map((pair) => {
    const eq = pair.indexOf('=');
    return eq === -1 ? [pair, ''] : [pair.slice(0, eq), pair.slice(eq + 1)];
  });
  return {
    to: q === -1 ? rest : rest.slice(0, q),
    params,
    keys: params.map(([key]) => key.toLowerCase()),
    raw: (key) => params.find(([k]) => k.toLowerCase() === key)?.[1],
    decoded: (key) => decodeURIComponent(params.find(([k]) => k.toLowerCase() === key)?.[1] ?? ''),
  };
}

const mail = (parts) => buildMailto({ to: TO, subject: 'Message from your website', ...VALID, ...parts });

/* ------------------------------------------------------------------ */
/* validateContact                                                     */
/* ------------------------------------------------------------------ */

describe('validateContact: required fields', () => {
  test('all fields empty -> three "required" errors', () => {
    assert.deepEqual(validateContact({ name: '', email: '', message: '' }), {
      valid: false,
      errors: { name: 'nameRequired', email: 'emailRequired', message: 'messageRequired' },
    });
  });

  test('missing input (undefined, null, {}) -> three "required" errors', () => {
    for (const input of [undefined, null, {}]) {
      assert.deepEqual(errorsFor(input), { name: 'nameRequired', email: 'emailRequired', message: 'messageRequired' }, String(input));
    }
  });

  test('whitespace-only fields (spaces, tabs, newlines, no-break space) count as empty', () => {
    const blank = ' \t\n\r  ';
    assert.deepEqual(errorsFor({ name: blank, email: blank, message: blank }), {
      name: 'nameRequired', email: 'emailRequired', message: 'messageRequired',
    });
  });

  test('a fully valid form -> valid: true and no errors', () => {
    assert.deepEqual(validateContact(VALID), { valid: true, errors: {} });
  });
});

describe('validateContact: e-mail format', () => {
  const invalid = {
    'no @': 'name.example.com',
    'nothing after @ (no domain)': 'name@',
    'no top-level domain': 'name@example',
    'empty local part': '@example.com',
    'empty domain label': 'name@.example.com',
    'double dot in domain': 'name@example..com',
    'trailing dot': 'name@example.com.',
    'space in local part': 'na me@example.com',
    'space in domain': 'name@exa mple.com',
    'two @': 'name@@example.com',
    'second @ in domain': 'a@b@example.com',
  };
  for (const [label, email] of Object.entries(invalid)) {
    test(`invalid (${label}): ${JSON.stringify(email)} -> emailInvalid`, () => {
      assert.equal(errorsFor({ ...VALID, email }).email, 'emailInvalid');
    });
  }

  const valid = ['name@example.com', 'first.last+tag@mail.example.kz', 'USER@EXAMPLE.COM', '  padded@example.com  '];
  for (const email of valid) {
    test(`valid: ${JSON.stringify(email)}`, () => {
      assert.equal(errorsFor({ ...VALID, email }).email, undefined);
    });
  }
});

describe('validateContact: lengths', () => {
  test('message shorter than 10 characters -> messageShort', () => {
    assert.equal(errorsFor({ ...VALID, message: 'Hi there' }).message, 'messageShort'); // 8
    assert.equal(errorsFor({ ...VALID, message: '123456789' }).message, 'messageShort'); // 9
  });

  test('message length is measured after trimming', () => {
    assert.equal(errorsFor({ ...VALID, message: '    123456789    ' }).message, 'messageShort');
  });

  test('message of exactly 10 characters is accepted', () => {
    assert.equal(errorsFor({ ...VALID, message: '1234567890' }).message, undefined);
  });

  test('name: 100 characters accepted, 101 -> tooLong', () => {
    assert.equal(errorsFor({ ...VALID, name: 'a'.repeat(100) }).name, undefined);
    assert.equal(errorsFor({ ...VALID, name: 'a'.repeat(101) }).name, 'tooLong');
  });

  test('e-mail: 254 characters accepted, 255 -> tooLong', () => {
    const domain = '@example.com'; // 12 characters
    assert.equal(errorsFor({ ...VALID, email: `${'a'.repeat(254 - domain.length)}${domain}` }).email, undefined);
    assert.equal(errorsFor({ ...VALID, email: `${'a'.repeat(255 - domain.length)}${domain}` }).email, 'tooLong');
  });

  test('message: 2000 characters accepted, 2001 -> tooLong', () => {
    assert.equal(errorsFor({ ...VALID, message: 'a'.repeat(2000) }).message, undefined);
    assert.equal(errorsFor({ ...VALID, message: 'a'.repeat(2001) }).message, 'tooLong');
  });

  test('emoji and other astral symbols count as one character each', () => {
    assert.equal(errorsFor({ ...VALID, message: '😀'.repeat(9) }).message, 'messageShort');
    assert.equal(errorsFor({ ...VALID, message: '😀'.repeat(2000) }).message, undefined);
  });
});

describe('validateContact: Kazakh and Cyrillic input', () => {
  test('Kazakh name and message are accepted', () => {
    assert.deepEqual(validateContact({
      name: 'Әлихан Қасымұлы',
      email: 'alikhan@mail.kz',
      message: 'Сәлеметсіз бе! Жобаңыз маған қатты ұнады.',
    }), { valid: true, errors: {} });
  });

  test('Russian name and message are accepted', () => {
    assert.deepEqual(validateContact({
      name: 'Иван Петров',
      email: 'ivan@mail.ru',
      message: 'Здравствуйте! Хочу предложить стажировку.',
    }), { valid: true, errors: {} });
  });

  test('ten Kazakh letters are a long-enough message', () => {
    assert.equal(errorsFor({ ...VALID, message: 'әғқңөұүһіә' }).message, undefined);
  });
});

describe('validateContact: translated messages (AC-12)', () => {
  test('every error code has a non-empty message in kk, ru and en', () => {
    const codes = new Set([
      ...Object.values(errorsFor({})),
      ...Object.values(errorsFor({ ...VALID, email: 'bad' })),
      ...Object.values(errorsFor({ ...VALID, message: 'short' })),
      ...Object.values(errorsFor({ ...VALID, name: 'a'.repeat(101) })),
    ]);
    assert.deepEqual([...codes].sort(), ['emailInvalid', 'emailRequired', 'messageRequired', 'messageShort', 'nameRequired', 'tooLong']);
    const missing = [];
    for (const lang of ['kk', 'ru', 'en']) {
      const errors = JSON.parse(readFileSync(new URL(`../content/${lang}.json`, import.meta.url), 'utf8')).pages.contact.form.errors;
      for (const code of codes) if (typeof errors[code] !== 'string' || errors[code].trim() === '') missing.push(`${lang}: ${code}`);
    }
    assert.deepEqual(missing, []);
  });
});

/* ------------------------------------------------------------------ */
/* buildMailto                                                         */
/* ------------------------------------------------------------------ */

describe('buildMailto: structure', () => {
  test('recipient is kept readable and followed by exactly subject and body', () => {
    const url = mail({});
    assert.ok(url.startsWith(`mailto:${TO}?`), url);
    assert.deepEqual(parseMailto(url).keys, ['subject', 'body']);
  });

  test('body = message, blank line, name, e-mail (CRLF line breaks)', () => {
    const m = parseMailto(mail({ message: 'Hello there!', name: 'Aliya', email: 'aliya@mail.kz' }));
    assert.equal(m.decoded('body'), 'Hello there!\r\n\r\nAliya\r\naliya@mail.kz');
    assert.equal(m.decoded('subject'), 'Message from your website');
  });

  test('line breaks in the message become %0D%0A (RFC 6068)', () => {
    const m = parseMailto(mail({ message: 'one\ntwo\rthree\r\nfour' }));
    assert.ok(m.raw('body').startsWith('one%0D%0Atwo%0D%0Athree%0D%0Afour%0D%0A'), m.raw('body'));
  });

  test('spaces are %20 (not "+") and "+" is %2B', () => {
    const m = parseMailto(mail({ subject: 'a b+c' }));
    assert.equal(m.raw('subject'), 'a%20b%2Bc');
  });

  test('invalid recipient throws', () => {
    for (const to of ['', 'not-an-email', 'a@b', 'a b@example.com', 'a@example.com?cc=spy@evil.test']) {
      assert.throws(() => buildMailto({ to, subject: 's', ...VALID }), /recipient/, JSON.stringify(to));
    }
  });
});

describe('buildMailto: Kazakh/Cyrillic encoding', () => {
  test('Kazakh letters are percent-encoded as UTF-8', () => {
    const m = parseMailto(mail({ subject: 'Сәлем', message: 'әғқңөұүһі ӘҒҚҢӨҰҮҺІ' }));
    assert.equal(m.raw('subject'), '%D0%A1%D3%99%D0%BB%D0%B5%D0%BC');
    assert.ok(m.raw('body').startsWith(
      '%D3%99%D2%93%D2%9B%D2%A3%D3%A9%D2%B1%D2%AF%D2%BB%D1%96%20%D3%98%D2%92%D2%9A%D2%A2%D3%A8%D2%B0%D2%AE%D2%BA%D0%86',
    ), m.raw('body'));
  });

  test('the URL is pure printable ASCII without spaces', () => {
    const url = mail({ subject: 'Сайтыңыздан хабарлама', name: 'Әлия Қасымова', message: 'Сәлеметсіз бе, Данияр! Жобаңыз ұнады.' });
    assert.match(url, /^[\x21-\x7e]+$/);
  });

  test('Cyrillic subject, name and message decode back to the original text', () => {
    const parts = { subject: 'Сообщение с вашего сайта', name: 'Әлия Қасымова', email: 'aliya@mail.kz', message: 'Сәлеметсіз бе!\nЖобаңыз ұнады.' };
    const m = parseMailto(mail(parts));
    assert.equal(m.decoded('subject'), parts.subject);
    assert.equal(m.decoded('body'), 'Сәлеметсіз бе!\r\nЖобаңыз ұнады.\r\n\r\nӘлия Қасымова\r\naliya@mail.kz');
  });
});

describe('buildMailto: header injection', () => {
  test('newlines in the subject cannot add header fields', () => {
    const url = mail({ subject: 'Hello\r\nBcc: spy@evil.test\nCc: spy2@evil.test' });
    assert.doesNotMatch(url, /[\r\n]/, 'raw line break in URL');
    assert.deepEqual(parseMailto(url).keys, ['subject', 'body']);
  });

  test('the decoded subject contains no line breaks', () => {
    const m = parseMailto(mail({ subject: 'Hello\r\nBcc: spy@evil.test' }));
    assert.doesNotMatch(m.decoded('subject'), /[\r\n]/, `decoded subject: ${JSON.stringify(m.decoded('subject'))}`);
  });

  test('"&bcc=" in the subject stays inside the subject', () => {
    const subject = 'Hi&bcc=spy@evil.test&cc=spy2@evil.test';
    const m = parseMailto(mail({ subject }));
    assert.deepEqual(m.keys, ['subject', 'body']);
    assert.equal(m.decoded('subject'), subject);
  });

  test('visitor input (name, e-mail, message) cannot add header fields', () => {
    const url = mail({
      name: 'Eve\r\nBcc: spy@evil.test',
      email: 'eve@example.com&bcc=spy@evil.test',
      message: 'Text?cc=spy@evil.test&bcc=spy@evil.test#frag 100%',
    });
    assert.doesNotMatch(url, /[\r\n#]/, 'raw line break or # in URL');
    const m = parseMailto(url);
    assert.deepEqual(m.keys, ['subject', 'body']);
    assert.equal(m.decoded('body'),
      'Text?cc=spy@evil.test&bcc=spy@evil.test#frag 100%\r\n\r\nEve\r\nBcc: spy@evil.test\r\neve@example.com&bcc=spy@evil.test');
  });
});
