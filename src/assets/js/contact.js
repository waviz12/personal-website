/**
 * Contact form wiring (DOM only; the rules live in validation.js).
 *
 * The form is rendered with the `hidden` attribute because it cannot work without
 * JavaScript (CSP form-action 'none', no server). This module reveals it, validates
 * on submit and, when valid, opens the visitor's own mail app with a mailto: link.
 * Nothing is sent to or stored on any server. User input is only ever placed in
 * .value / encodeURIComponent — never into innerHTML.
 */
import { buildMailto, validateContact } from './validation.js';

const FIELDS = ['name', 'email', 'message'];
const form = document.getElementById('contact-form');

/** Translated message for an error code, from data-error-* attributes. */
function errorText(code) {
  const key = `error${code.charAt(0).toUpperCase()}${code.slice(1)}`;
  return form.dataset[key] || code;
}

if (form) {
  const status = form.querySelector('.form-status');

  form.hidden = false;
  form.noValidate = true; // our own translated messages replace the browser's

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const values = {};
    for (const field of FIELDS) values[field] = form.elements.namedItem(field).value;

    const { valid, errors } = validateContact(values);
    let firstInvalid = null;

    for (const field of FIELDS) {
      const input = form.elements.namedItem(field);
      const error = document.getElementById(`cf-${field}-error`);
      if (errors[field]) {
        error.textContent = errorText(errors[field]);
        input.setAttribute('aria-invalid', 'true');
        input.setAttribute('aria-describedby', error.id);
        if (!firstInvalid) firstInvalid = input;
      } else {
        error.textContent = '';
        input.removeAttribute('aria-invalid');
        input.removeAttribute('aria-describedby');
      }
    }

    status.textContent = '';
    if (!valid) {
      firstInvalid.focus();
      return;
    }

    status.textContent = form.dataset.success;
    window.location.href = buildMailto({
      to: form.dataset.to,
      subject: form.dataset.subject,
      name: values.name,
      email: values.email,
      message: values.message,
    });
  });
}
