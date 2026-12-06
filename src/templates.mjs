/**
 * HTML templates for the personal website (Software Engineering, TSIS #01).
 *
 * Every exported render function is pure: data in, HTML string out.
 * No file system, no clock, no global state.
 *
 * Rules (see AGENTS.md):
 *  - all visible text comes from content/{kk,ru,en}.json;
 *  - every content value is escaped with esc();
 *  - every URL taken from content or config goes through safeUrl();
 *  - links between pages are relative (except in 404.html, see renderNotFound).
 */

export const LANGUAGES = Object.freeze(['kk', 'ru', 'en']);
export const PAGES = Object.freeze(['index', 'education', 'learning', 'projects', 'life', 'plans', 'contact']);
export const SECTION_PAGES = Object.freeze(['education', 'learning', 'projects', 'life', 'plans']);
export const FORM_FIELDS = Object.freeze(['name', 'email', 'message']);
export const ERROR_CODES = Object.freeze([
  'nameRequired',
  'emailRequired',
  'emailInvalid',
  'messageRequired',
  'messageShort',
  'tooLong',
]);

/** Content-Security-Policy, delivered as a <meta> tag on every page (design decision DD-4). */
export const CSP = [
  "default-src 'self'",
  "img-src 'self' data:",
  "style-src 'self'",
  "script-src 'self'",
  "form-action 'none'",
  "base-uri 'self'",
  "object-src 'none'",
].join('; ');

/* ------------------------------------------------------------------ */
/* Safety helpers                                                      */
/* ------------------------------------------------------------------ */

const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/**
 * Escapes a value for HTML text and for double-quoted attribute values.
 * Throws on null/undefined so that a missing content key fails the build
 * instead of silently rendering an empty string.
 * @param {unknown} value
 * @returns {string}
 */
export function esc(value) {
  if (value === undefined || value === null) {
    throw new TypeError('esc(): value is missing — check that the content key exists in all three JSON files');
  }
  return String(value).replace(/[&<>"']/g, (ch) => HTML_ESCAPES[ch]);
}

/**
 * Allows only https:, mailto: and relative URLs. Throws for anything else
 * (javascript:, data:, http:, protocol-relative //host, …).
 * The result still has to be passed through esc() before it goes into HTML.
 * @param {string} url
 * @returns {string}
 */
export function safeUrl(url) {
  if (typeof url !== 'string' || url.trim() === '') {
    throw new Error(`safeUrl(): empty or non-string URL: ${JSON.stringify(url)}`);
  }
  const value = url.trim();
  if (/[\s\u0000-\u001f\u007f\\]/.test(value)) {
    throw new Error(`safeUrl(): URL contains whitespace, control characters or a backslash: ${JSON.stringify(url)}`);
  }
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(value);
  if (scheme) {
    const name = scheme[1].toLowerCase();
    if (name === 'mailto') return value;
    if (name === 'https') {
      try {
        new URL(value);
      } catch {
        throw new Error(`safeUrl(): invalid https URL: ${value}`);
      }
      return value;
    }
    throw new Error(`safeUrl(): URL scheme "${name}:" is not allowed (only https:, mailto: and relative URLs): ${value}`);
  }
  if (value.startsWith('//')) {
    throw new Error(`safeUrl(): protocol-relative URLs are not allowed: ${value}`);
  }
  return value;
}

/** Normalised https base URL from site.config.json, or '' when it is not set yet. */
function siteBase(site) {
  const url = typeof site?.url === 'string' ? site.url.trim() : '';
  if (!url) return '';
  const safe = safeUrl(url);
  if (!/^https:\/\//i.test(safe)) {
    throw new Error(`site.config.json "url" must be an absolute https:// URL, got: ${safe}`);
  }
  return safe.replace(/\/+$/, '');
}

/** Short, human-readable form of a link target, e.g. "github.com/waviz12". */
function displayUrl(href) {
  if (/^mailto:/i.test(href)) return href.slice('mailto:'.length).split('?')[0];
  try {
    const url = new URL(href);
    const text = `${url.host.replace(/^www\./, '')}${url.pathname}`.replace(/\/$/, '');
    try {
      return decodeURIComponent(text);
    } catch {
      return text;
    }
  } catch {
    return href;
  }
}

/** "messageShort" -> "data-error-message-short" (read in JS as dataset.errorMessageShort). */
export function errorDataAttribute(code) {
  return `data-error-${code.replace(/[A-Z]/g, (ch) => `-${ch.toLowerCase()}`)}`;
}

/* ------------------------------------------------------------------ */
/* Icons (inline SVG drawn for this site, decorative only)             */
/* ------------------------------------------------------------------ */

/**
 * "SD" monogram. Presentation attributes give sensible colours even without CSS;
 * the stylesheet overrides them to follow the light/dark theme.
 */
export function monogram(className = 'monogram') {
  return `<svg class="${className}" viewBox="0 0 32 32" width="32" height="32" aria-hidden="true">`
    + '<rect class="monogram-bg" width="32" height="32" rx="8" fill="#1d4ed8"/>'
    + '<path class="monogram-mark" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" '
    + 'd="M14.2 11.6C13.6 10.6 12.5 10 11 10h-1c-1.9 0-3.2 1.1-3.2 2.7 0 1.6 1.2 2.4 3.2 2.9l1 .3c2.1.5 3.4 1.4 3.4 3.2 0 1.7-1.4 2.9-3.5 2.9h-1c-1.6 0-2.8-.7-3.4-1.8'
    + 'M18 10v12h2.6c3 0 5-2.4 5-6s-2-6-5-6z"/>'
    + '</svg>';
}

const MENU_ICON = '<svg class="icon" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" '
  + 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">'
  + '<path class="icon-open" d="M3 5.5h14M3 10h14M3 14.5h14"/>'
  + '<path class="icon-close" d="M5 5l10 10M15 5L5 15"/>'
  + '</svg>';

const EXTERNAL_ICON = '<svg class="icon icon-external" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" '
  + 'fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'
  + '<path d="M9.5 2.5h4v4M13.5 2.5 7.5 8.5M11.5 9.5v4h-9v-9h4"/>'
  + '</svg>';

/* ------------------------------------------------------------------ */
/* Document shell                                                      */
/* ------------------------------------------------------------------ */

/**
 * Common <!doctype html> … </html> wrapper.
 * `assets` is the prefix for favicon/CSS: '../' (language pages), '' (root) or '/' (404).
 */
function htmlDocument({ lang, title, description, assets, headLinks = '', scripts = '', bodyClass, body }) {
  return `<!doctype html>
<html lang="${esc(lang)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="color-scheme" content="light dark">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${headLinks}<link rel="icon" href="${assets}favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${assets}assets/css/style.css">
${scripts}</head>
<body class="${esc(bodyClass)}">
${body}
</body>
</html>
`;
}

/** Canonical + hreflang alternates — only when site.config.json has a public URL. */
function alternateLinks({ site, lang, page, languages }) {
  const base = siteBase(site);
  if (!base) return '';
  const pageUrl = (code) => (page === 'index' ? `${base}/${code}/` : `${base}/${code}/${page}.html`);
  const lines = [
    `<link rel="canonical" href="${esc(pageUrl(lang))}">`,
    ...languages.map((l) => `<link rel="alternate" hreflang="${esc(l.code)}" href="${esc(pageUrl(l.code))}">`),
    `<link rel="alternate" hreflang="x-default" href="${esc(`${base}/`)}">`,
  ];
  return `${lines.join('\n')}\n`;
}

function siteHeader({ t, lang, page, languages }) {
  const navItems = PAGES.map((p) => {
    const current = p === page ? ' aria-current="page"' : '';
    return `        <li><a href="${p}.html"${current}>${esc(t.nav[p])}</a></li>`;
  }).join('\n');

  const langItems = languages.map((l) => {
    const current = l.code === lang ? ' aria-current="true"' : '';
    return `        <li><a href="../${esc(l.code)}/${page}.html" lang="${esc(l.code)}" hreflang="${esc(l.code)}"${current}>${esc(l.label)}</a></li>`;
  }).join('\n');

  return `<header class="site-header">
  <a class="skip-link" href="#main">${esc(t.ui.skip)}</a>
  <div class="container header-inner">
    <a class="brand" href="index.html">${monogram()}<span class="brand-name">${esc(t.owner)}</span></a>
    <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-nav" data-label-open="${esc(t.ui.menu)}" data-label-close="${esc(t.ui.close)}">${MENU_ICON}<span class="menu-toggle-label">${esc(t.ui.menu)}</span></button>
    <nav id="site-nav" class="site-nav" aria-label="${esc(t.ui.navLabel)}">
      <ul>
${navItems}
      </ul>
    </nav>
    <nav class="lang-switch" aria-label="${esc(t.ui.languageLabel)}">
      <ul>
${langItems}
      </ul>
    </nav>
  </div>
</header>`;
}

function siteFooter({ t, site, year }) {
  const repo = typeof site?.repo === 'string' && site.repo.trim()
  ? `<a href="${esc(safeUrl(site.repo))}" target="_blank" rel="noopener noreferrer">${esc(t.ui.repo)}</a> · `
  : '';
  return `<footer class="site-footer">
  <div class="container">
    <p>${esc(t.ui.footer)}</p>
    <p>${repo}© ${esc(year)} ${esc(t.owner)}</p>
  </div>
</footer>`;
}

/* ------------------------------------------------------------------ */
/* Page bodies                                                         */
/* ------------------------------------------------------------------ */


/* Simple line icons drawn for this site (original, MIT with the repo). Decorative: aria-hidden. */
const ICON_PATHS = {
  education: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>',
  learning: '<path d="M4 4h11a3 3 0 0 1 3 3v13H7a3 3 0 0 1-3-3z"/><path d="M8 8h6M8 12h6"/>',
  projects: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  life: '<path d="M3 12h4l3-7 4 14 3-7h4"/>',
  plans: '<path d="M5 21V4"/><path d="M5 4h12l-2 4 2 4H5"/>',
  contact: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  person: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
  code: '<path d="M9 8l-4 4 4 4M15 8l4 4-4 4"/>',
  send: '<path d="M21 3L3 11l7 2 2 7z"/><path d="M10 13L21 3"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
};
export function icon(name, className = 'icon') {
  return `<svg class="${className}" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false" `
    + `fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICON_PATHS[name]}</svg>`;
}
const LINK_ICONS = { 'linkedin.com': 'person', 'github.com': 'code', 't.me': 'send' };
function linkIcon(href) {
  if (/^mailto:/i.test(href)) return icon('contact');
  const host = Object.keys(LINK_ICONS).find((h) => href.includes(h));
  return icon(host ? LINK_ICONS[host] : 'arrow');
}

/** <img> for a photo from content/photos.json; alt text comes from the language file. */
function photoImg(photos, id, alt, { eager = false } = {}) {
  const photo = photos?.[id];
  if (!photo) throw new Error(`photo "${id}" is missing from content/photos.json`);
  return `<img src="../assets/img/${esc(photo.file)}" alt="${esc(alt)}" width="${Number(photo.width)}" `
    + `height="${Number(photo.height)}" loading="${eager ? 'eager' : 'lazy'}" decoding="async">`;
}

function homeBody({ t, photos }) {
  const p = t.pages.index;
  const [eyebrow, ...rest] = p.highlights;
  const highlights = rest.map((h) => `    <li>${esc(h)}</li>`).join('\n');
  const cards = PAGES.filter((page) => page !== 'index').map((page) => `    <li class="card reveal">
      <span class="card-icon">${icon(page)}</span>
      <h3><a href="${page}.html">${esc(t.nav[page])}</a></h3>
      <p>${esc(p.cards[page])}</p>
      ${icon('arrow', 'icon card-arrow')}
    </li>`).join('\n');

  const photo = p.photo
    ? `\n    <figure class="hero-photo">${photoImg(photos, 'portrait', p.photo.alt, { eager: true })}</figure>`
    : '';
  return `  <div class="hero">
    <div class="hero-text">
  <p class="eyebrow"><span class="status-dot" aria-hidden="true"></span>${esc(eyebrow)}</p>
  <h1>${esc(p.h1)}</h1>
  <p class="lead">${esc(p.lead)}</p>
  <ul class="highlights">
${highlights}
  </ul>
  <p class="hero-actions">
    <a class="button" href="projects.html">${esc(t.nav.projects)}${icon('arrow')}</a>
    <a class="button button-ghost" href="contact.html">${esc(t.nav.contact)}</a>
  </p>
    </div>${photo}
  </div>
  <section class="section" aria-labelledby="explore-heading">
    <h2 id="explore-heading">${esc(t.ui.explore)}</h2>
    <ul class="cards">
${cards}
    </ul>
  </section>`;
}

function itemHtml(item, t) {
  const parts = [`        <h3>${esc(item.title)}</h3>`];
  if (item.meta) parts.push(`        <p class="item-meta">${esc(item.meta)}</p>`);
  parts.push(`        <p>${esc(item.text)}</p>`);
  if (Array.isArray(item.tags) && item.tags.length > 0) {
    parts.push(`        <ul class="tags">${item.tags.map((tag) => `<li>${esc(tag)}</li>`).join('')}</ul>`);
  }
  if (item.link) {
    parts.push(`        <p class="item-link"><a href="${esc(safeUrl(item.link.href))}" target="_blank" rel="noopener noreferrer">`
      + `${esc(item.link.label)}${EXTERNAL_ICON}<span class="visually-hidden"> (${esc(t.ui.external)})</span></a></p>`);
  }
  return `      <article class="item reveal">
${parts.join('\n')}
      </article>`;
}

function galleryHtml(gallery, photos) {
  const figures = Object.entries(gallery.photos).map(([id, ph]) => `      <figure class="photo reveal">
        ${photoImg(photos, id, ph.alt)}
        <figcaption>${esc(ph.caption)}</figcaption>
      </figure>`).join('\n');
  return `\n  <section class="section" aria-labelledby="gallery-heading">
    <h2 id="gallery-heading">${esc(gallery.heading)}</h2>
    <div class="photos">
${figures}
    </div>
  </section>`;
}

function sectionPageBody({ t, page, photos }) {
  const p = t.pages[page];
  const sections = p.sections.map((section, i) => {
    const id = `section-${i + 1}`;
    return `  <section class="section" aria-labelledby="${id}">
    <h2 id="${id}">${esc(section.heading)}</h2>
    <div class="items">
${section.items.map((item) => itemHtml(item, t)).join('\n')}
    </div>
  </section>`;
  }).join('\n');

  const gallery = p.gallery ? galleryHtml(p.gallery, photos) : '';
  return `  <div class="page-head">
    <span class="page-icon">${icon(page)}</span>
    <h1>${esc(p.h1)}</h1>
    <p class="lead">${esc(p.lead)}</p>
  </div>
${sections}${gallery}`;
}

function contactBody({ t }) {
  const p = t.pages.contact;
  const f = p.form;

  const mail = p.links.find((link) => /^mailto:/i.test(link.href));
  if (!mail) {
    throw new Error('pages.contact.links must contain a mailto: link — it is used as the contact form recipient');
  }
  const recipient = safeUrl(mail.href).slice('mailto:'.length).split('?')[0];

    const links = p.links.map((link) => {
    const href = safeUrl(link.href);
    const external = /^https?:/i.test(href) ? ' target="_blank" rel="noopener noreferrer"' : '';
    return `      <li><span class="link-icon">${linkIcon(href)}</span><a href="${esc(href)}"${external}>${esc(link.label)}</a> <span class="link-detail">${esc(displayUrl(href))}</span></li>`;
  }).join('\n');

  const privacy = p.privacy.map((line) => `      <li>${esc(line)}</li>`).join('\n');

  const errorAttributes = ERROR_CODES.map((code) => `${errorDataAttribute(code)}="${esc(f.errors[code])}"`).join('\n        ');

  const field = (name, control) => `    <div class="field">
      <label for="cf-${name}">${esc(f[name])}</label>
      ${control}
      <p id="cf-${name}-error" class="field-error" aria-live="polite"></p>
    </div>`;

  return `  <div class="page-head">
    <span class="page-icon">${icon('contact')}</span>
    <h1>${esc(p.h1)}</h1>
    <p class="lead">${esc(p.lead)}</p>
  </div>
  <section class="section" aria-labelledby="links-heading">
    <h2 id="links-heading">${esc(p.linksHeading)}</h2>
    <ul class="contact-links">
${links}
    </ul>
  </section>
  <section class="section" aria-labelledby="privacy-heading">
    <h2 id="privacy-heading">${esc(p.privacyHeading)}</h2>
    <ul class="privacy">
${privacy}
    </ul>
  </section>
  <form id="contact-form" class="contact-form section" aria-labelledby="form-heading" hidden
        data-to="${esc(recipient)}"
        data-subject="${esc(f.subject)}"
        data-success="${esc(f.success)}"
        ${errorAttributes}>
    <h2 id="form-heading">${esc(p.formHeading)}</h2>
    <p>${esc(p.formIntro)}</p>
${field('name', '<input id="cf-name" name="name" type="text" autocomplete="name" required>')}
${field('email', '<input id="cf-email" name="email" type="email" autocomplete="email" spellcheck="false" required>')}
${field('message', '<textarea id="cf-message" name="message" rows="6" required></textarea>')}
    <div class="form-actions">
      <button class="button" type="submit">${esc(f.submit)}</button>
    </div>
    <p id="cf-status" class="form-status" role="status" aria-live="polite"></p>
  </form>`;
}

/* ------------------------------------------------------------------ */
/* Public render functions                                             */
/* ------------------------------------------------------------------ */

/**
 * One language page, e.g. dist/en/education.html.
 * @param {object} args
 * @param {string} args.lang       'kk' | 'ru' | 'en'
 * @param {string} args.page       one of PAGES
 * @param {object} args.content    parsed content/{lang}.json
 * @param {{code:string,label:string}[]} args.languages  all languages, in switcher order
 * @param {{url?:string, repo?:string}} args.site  site.config.json
 * @param {number} args.year       year shown in the footer
 */
export function renderPage({ lang, page, content, languages, site = {}, year, photos = {} }) {
  if (!PAGES.includes(page)) throw new Error(`renderPage(): unknown page "${page}"`);
  const t = content;
  const p = t.pages[page];

  let main;
  if (page === 'index') main = homeBody({ t, photos });
  else if (page === 'contact') main = contactBody({ t });
  else main = sectionPageBody({ t, page, photos });

  const scripts = '<script src="../assets/js/main.js" defer></script>\n'
    + (page === 'contact' ? '<script src="../assets/js/contact.js" type="module"></script>\n' : '');

  const body = `${siteHeader({ t, lang, page, languages })}
<main id="main" class="container">
${main}
</main>
${siteFooter({ t, site, year })}`;

  return htmlDocument({
    lang,
    title: `${p.title} — ${t.owner}`,
    description: p.description,
    assets: '../',
    headLinks: alternateLinks({ site, lang, page, languages }),
    scripts,
    bodyClass: `page-${page}`,
    body,
  });
}

/**
 * dist/index.html — language chooser. root.js redirects to the remembered
 * language; without JavaScript (or without a stored choice) the three buttons are shown.
 * @param {{contents: Record<string, object>, languages: {code:string,label:string}[], site?: object}} args
 */
export function renderRoot({ contents, languages, site = {} }) {
  const base = siteBase(site);
  const heading = LANGUAGES.map((code) => `      <span lang="${code}">${esc(contents[code].ui.chooseLanguage)}</span>`).join('\n');
  const buttons = languages.map((l) => `      <li><a class="chooser-button" href="${esc(l.code)}/index.html" lang="${esc(l.code)}" hreflang="${esc(l.code)}">${esc(l.label)}</a></li>`).join('\n');

  const body = `<main id="main" class="chooser">
  <div class="chooser-inner">
    ${monogram('monogram monogram-large')}
    <h1 class="stacked-title">
${heading}
    </h1>
    <ul class="chooser-list">
${buttons}
    </ul>
  </div>
</main>`;

  return htmlDocument({
    lang: 'en',
    title: `${LANGUAGES.map((code) => contents[code].ui.chooseLanguage).join(' · ')} — ${contents.en.owner}`,
    description: 'Choose Kazakh, Russian or English to explore Sakenuly Daniyar’s personal website.',
    assets: '',
    headLinks: base ? `<link rel="canonical" href="${esc(`${base}/`)}">\n` : '',
    scripts: '<script src="assets/js/root.js"></script>\n',
    bodyClass: 'page-root',
    body,
  });
}

/**
 * dist/404.html — Apache serves it for any missing URL at any depth,
 * so this page (and only this page) uses root-absolute paths.
 * @param {{contents: Record<string, object>}} args
 */
export function renderNotFound({ contents }) {
  const heading = LANGUAGES.map((code) => `      <span lang="${code}">${esc(contents[code].pages.notFound.h1)}</span>`).join('\n');
  const blocks = LANGUAGES.map((code) => {
    const nf = contents[code].pages.notFound;
    return `      <li class="not-found-block" lang="${code}">
        <p>${esc(nf.lead)}</p>
        <p><a href="/${code}/" hreflang="${code}">${esc(nf.back)}</a></p>
      </li>`;
  }).join('\n');

  const body = `<main id="main" class="not-found">
  <div class="not-found-inner">
    ${monogram('monogram monogram-large')}
    <h1 class="stacked-title">
${heading}
    </h1>
    <ul class="not-found-blocks">
${blocks}
    </ul>
  </div>
</main>`;

  return htmlDocument({
    lang: 'en',
    title: `${LANGUAGES.map((code) => contents[code].pages.notFound.title).join(' · ')} — ${contents.en.owner}`,
    description: LANGUAGES.map((code) => contents[code].pages.notFound.description).join(' '),
    assets: '/',
    bodyClass: 'page-404',
    body,
  });
}
