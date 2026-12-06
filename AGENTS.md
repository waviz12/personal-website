# AGENTS.md — instructions for AI coding agents

This repository is the personal website of **Sakenuly Daniyar** (KBTU, Information Systems, 3rd year),
built for Software Engineering TSIS #01. Read this file before changing anything.

## Scope
- A static, multi-page website in three languages: Kazakh (`kk`), Russian (`ru`), English (`en`).
- Pages (same set in every language): `index`, `education`, `learning`, `projects`, `life`, `plans`, `contact`, plus a root language chooser and a `404` page.
- Hosting: InfinityFree free plan (Apache, static files, `.htaccess` allowed, no Node.js on the server, no PHP `mail()`).
- Out of scope: login, databases, analytics, cookies, third-party scripts or fonts, server-side e-mail.

## Repository map
```
content/{kk,ru,en}.json   ALL visible text. Same keys in every file. Written by the student.
src/build.mjs             Build script: reads content, renders pages, writes dist/
src/templates.mjs         HTML templates (pure functions returning strings, everything escaped)
src/assets/css/style.css  Styles (custom properties, mobile-first, dark mode, reduced motion)
src/assets/js/main.js     Mobile menu, remembered language, reveal animations
src/assets/js/validation.js   Pure contact-form validation (ES module shared by browser and tests)
src/assets/js/contact.js     Contact form wiring (DOM only)
content/photos.json       Photo file names and sizes (alt texts live in the language files)
src/static/               Files copied as-is to dist/ (.htaccess, favicon.svg, robots.txt)
tests/*.test.mjs          node:test suites (build output, links, i18n parity, a11y, validation)
docs/                     Requirements, design, diagrams, test evidence, AI evidence, report
dist/                     Build output — the folder uploaded to InfinityFree htdocs (git-ignored)
```

## Commands
- `npm run build` — generate `dist/`
- `npm test` — build, then run all tests with the Node.js built-in test runner
- `npm run serve` — serve `dist/` locally on http://localhost:8080 (Python http.server)
- `npm run release` — build, test and create `release/site.zip` for upload

Node.js ≥ 20. **No runtime or npm dependencies** — keep it that way unless the student approves.

## Conventions
- Never hard-code visible text in templates or JS: add a key to all three `content/*.json` files.
- Escape every content value with `esc()` before inserting it into HTML. User input is never inserted as HTML.
- Semantic HTML: one `<h1>` per page, `<header>`, `<nav>`, `<main id="main">`, `<footer>`; labels for every form field; `alt` on every image.
- Links between pages are relative (`education.html`, `../ru/education.html`) so the site works in any folder.
- File names are lowercase ASCII (the host is case-sensitive).
- No inline scripts or inline styles (the Content-Security-Policy forbids them).
- Do not invent facts about the student. If content is missing, ask instead of writing placeholder text.

## Acceptance criteria (summary — full list in docs/01-requirements.md)
- AC-03/AC-04: every page exists in kk/ru/en, `<html lang>` is correct, `<meta charset="utf-8">` is first in `<head>`, and the language switcher links to the same page in the other languages.
- AC-12/AC-13: the contact form shows errors in the page language and opens a `mailto:` link only when valid.
- AC-14/AC-15: no horizontal scroll at 320 px; skip link and visible focus.
- All tests in `npm test` pass before any commit.
