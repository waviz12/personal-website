# T3 — Software design

## 1. Sitemap
```
/                      Language chooser (redirects to the remembered language)
├── /kk/  /ru/  /en/   One identical tree per language
│   ├── index.html       Home — introduction, highlights, links to every section
│   ├── education.html   KBTU (Information Systems, 3rd year), Gymnasium No. 130
│   ├── learning.html    Learning portfolio — subjects and what was done
│   ├── projects.html    Projects — evidence of skills
│   ├── life.html        Hobbies, extracurricular activities, achievements
│   ├── plans.html       Near-term and long-term plans
│   └── contact.html     Links, contact form (mailto), privacy statement
└── /404.html          Three-language "page not found"
```
Every page has the same header (name, menu, language switcher) and footer, so every page is one click away from every other page and from the same page in another language.

## 2. Architecture
A **static site generator** written for this project (one Node.js script, no dependencies):

```
content/kk.json ┐
content/ru.json ├─► src/build.mjs ──uses──► src/templates.mjs ──► dist/{kk,ru,en}/*.html
content/en.json ┘          │                                      dist/index.html, dist/404.html
                           └─ copies ─► src/assets/* , src/static/* ──► dist/assets, dist/.htaccess
dist/  ──(zip, InfinityFree File Manager)──► htdocs/  ──HTTPS──► visitor's browser
```
- **Content layer**: `content/*.json` — the only place with visible text (content separated from presentation).
- **Presentation layer**: `src/templates.mjs` (HTML structure) + `style.css` (look).
- **Behaviour layer**: small progressive-enhancement scripts; every page is fully readable with JavaScript off.
- **Hosting layer**: InfinityFree Apache with `.htaccess` (HTTPS redirect, 404 page, security headers, UTF-8).

## 3. Navigation and language switching
- The header contains the main menu (7 items, current page marked with `aria-current="page"`) and a language switcher with three links: `Қазақша`, `Русский`, `English`.
- Each language link points to the **same page** in the other folder (`../ru/<page>.html`), so the visitor never loses their place (FR-03).
- Clicking a language link stores the choice in `localStorage` (`lang` = `kk|ru|en`). The root `/` page reads it and redirects; without a stored value or without JavaScript it shows three buttons (FR-04).
- Each page declares `<html lang>`, `<link rel="alternate" hreflang>` for the other two languages and a canonical link.

## 4. Storage approach
- No database and no server-side storage. Content is stored in version-controlled JSON files and compiled to HTML at build time.
- The only client-side storage is the language preference in `localStorage` (no cookies).
- The contact form keeps nothing: on a valid submit it builds a `mailto:` URL and the visitor's own mail app sends the message.
- Source backup: git repository on GitHub + release zip.

## 5. Design decisions and trade-offs

**DD-1 — Pre-generated page per language instead of JavaScript translation at runtime.**
Chosen: a build script writes `/kk/`, `/ru/`, `/en/` folders.
- Pros: correct `lang` attribute and translated `<title>`/`<meta description>` in the HTML itself (good for accessibility, search engines and link previews); works with JavaScript disabled; fast first render; every language has its own URL that can be shared.
- Cons: a build step is needed after every content change, and the output is three times larger than one page with a dictionary. Accepted because the site is small (≈ 24 HTML files) and InfinityFree serves static files well.

**DD-2 — Own dependency-free generator and plain CSS instead of a framework (React/Next.js, Bootstrap/Tailwind).**
- Pros: InfinityFree cannot run Node.js, so the output must be plain files anyway; no `node_modules`, no supply-chain risk, nothing to update; whole codebase is small enough for the student to explain line by line.
- Cons: features like components or a CSS utility library must be written by hand; less "ready-made" styling. Accepted because the design is intentionally restrained (inspired by karpathy.ai and mihaileric.com).

**DD-3 — `mailto:` contact form instead of a PHP mail form.**
- Pros: no server code, no spam storage, no credentials or SMTP passwords in the repository, works on free hosting where PHP `mail()` is disabled.
- Cons: requires a mail app on the visitor's device; the visitor sees my address. Mitigated by also listing Telegram/LinkedIn and showing the address in the success message.

**DD-4 — Content-Security-Policy as a `<meta>` tag plus other security headers in `.htaccess`.**
- Pros: CSP travels with the pages, so it also works on the local preview and does not interfere with the hosting provider's own anti-bot check page; other headers (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`) are set by Apache, wrapped in `<IfModule>` so a missing module cannot break the site.
- Cons: `frame-ancestors` cannot be set in a meta CSP, so `X-Frame-Options: DENY` is used for clickjacking protection.

## 6. Reuse and licensing
| Reused item | Where | Licence |
|-------------|-------|---------|
| Node.js built-in modules (`fs`, `path`, `node:test`, `assert`) | build script, tests | MIT (Node.js) |
| System font stack (no font files shipped) | CSS | fonts belong to the visitor's OS; nothing redistributed |
| Icons | inline SVG drawn for this site (monogram, simple line icons) | original work, MIT with the repo |
| Python `http.server` | local preview only | PSF licence, not deployed |
No third-party code, images, fonts or icon packs are included in the deployed site. Repository code is released under the MIT licence (see `LICENSE`); the personal text content is © Sakenuly Daniyar, all rights reserved.

## 7. Multilingual plan
- Source of truth: facts provided by the student. `content/en.json` was written first, then `ru.json` and `kk.json`; the AI assistant drafted the wording and the student reviewed every sentence in all three languages before release (untranslated or misleading text counts as a defect).
- Rules: identical keys in all three files (enforced by a test); proper names (KBTU/КБТУ/ҚБТУ, Brickly, Databridge) are consistent; technical tool names stay in English.
- Kazakh-specific letters (ә ғ қ ң ө ұ ү һ і) are covered by UTF-8 and the system font stack; checked on the deployed site.
