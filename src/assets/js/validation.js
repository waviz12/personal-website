/**
 * Contact-form validation — pure functions, no DOM access.
 * Shared by the browser (contact.js) and the Node.js tests.
 *
 * validateContact() returns error CODES, not text: the page shows the translated
 * message for each code (data-error-* attributes on the form, from content/*.json).
 */

/** Maximum lengths (in characters) and the minimum message length. */
export const LIMITS = Object.freeze({
  name: 100,
  email: 254,
  message: 2000,
  messageMin: 10,
});

// Pragmatic check: something@domain.tld, no spaces, no empty domain labels.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/;

/** Converts any input to a trimmed string (null/undefined -> ''). */
function clean(value) {
  if (value === undefined || value === null) return '';
  return String(value).trim();
}

/** Length in characters (code points), so emoji and other astral symbols count once. */
function length(text) {
  return Array.from(text).length;
}

/**
 * @param {{name?: string, email?: string, message?: string}} input
 * @returns {{valid: boolean, errors: {name?: string, email?: string, message?: string}}}
 *   error codes: nameRequired, emailRequired, emailInvalid, messageRequired, messageShort, tooLong
 */
export function validateContact(input) {
  const source = input || {};
  const name = clean(source.name);
  const email = clean(source.email);
  const message = clean(source.message);
  const errors = {};

  if (!name) errors.name = 'nameRequired';
  else if (length(name) > LIMITS.name) errors.name = 'tooLong';

  if (!email) errors.email = 'emailRequired';
  else if (length(email) > LIMITS.email) errors.email = 'tooLong';
  else if (!EMAIL_PATTERN.test(email)) errors.email = 'emailInvalid';

  if (!message) errors.message = 'messageRequired';
  else if (length(message) > LIMITS.message) errors.message = 'tooLong';
  else if (length(message) < LIMITS.messageMin) errors.message = 'messageShort';

  return { valid: Object.keys(errors).length === 0, errors };
}

/**
 * Builds a mailto: URL. Every part is percent-encoded with encodeURIComponent, so
 * visitor input cannot add extra headers (cc, bcc, …) or break the URL.
 * Line breaks become CRLF (%0D%0A) as RFC 6068 recommends.
 * @param {{to: string, subject?: string, name?: string, email?: string, message?: string}} parts
 * @returns {string}
 */
export function buildMailto({ to, subject, name, email, message }) {
  const recipient = clean(to);
  if (!EMAIL_PATTERN.test(recipient)) {
    throw new Error('buildMailto(): invalid recipient address');
  }
  const crlf = (text) => clean(text).replace(/\r\n|\r|\n/g, '\r\n');
  const body = [crlf(message), '', clean(name), clean(email)].join('\r\n');
  // "@" is kept readable in the address; everything else is encoded.
  const address = encodeURIComponent(recipient).replace(/%40/g, '@');
    const safeSubject = clean(subject).replace(/[\r\n]+/g, ' ');
  return `mailto:${address}?subject=${encodeURIComponent(safeSubject)}&body=${encodeURIComponent(body)}`;

}
