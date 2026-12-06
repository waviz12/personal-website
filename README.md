# Personal website — Sakenuly Daniyar

Three-language (Қазақша / Русский / English) personal website built for
**Software Engineering — TSIS #01 (Vibe-Coded Personal Website)** at KBTU.

- Live site: see `04_Demo.txt` / the release notes (InfinityFree free subdomain, HTTPS)
- Vibe-coding tool: **Claude Code** (CLI), model `claude-opus-5-5`
- Requirements, design, tests and AI evidence: [`docs/`](docs/)

## How it works
All visible text lives in `content/{kk,ru,en}.json`. A dependency-free Node.js
script (`src/build.mjs`) renders the same 7 pages for every language into `dist/`,
plus a root language chooser and a 404 page. `dist/` is plain HTML/CSS/JS and is
uploaded to InfinityFree `htdocs/`.

```
content/   texts (kk, ru, en) — identical keys
src/       build.mjs, templates.mjs, assets/ (css, js), static/ (.htaccess, favicon)
tests/     node:test suites
docs/      requirements, privacy, design, diagrams, wireframes, testing, AI evidence
```

## Commands
| Command | What it does |
|---------|--------------|
| `npm run build` | Generate `dist/` |
| `npm test` | Build, then run every test with the Node.js test runner |
| `npm run serve` | Preview `dist/` at http://localhost:8080 |
| `npm run release` | Build + test + create `release/site.zip` for upload |

Requirements: Node.js 20+ (no npm packages are needed), Python 3 for `serve`.

## Deploy to InfinityFree
1. `npm run release`
2. InfinityFree client area → your account → **File Manager** → open `htdocs/`.
3. Delete the default `index2.html` (if present), upload `release/site.zip`, and extract it
   inside `htdocs/` (or upload the contents of `dist/`, including the hidden `.htaccess`).
4. Client area → **SSL Certificates** → request and install the free certificate for the subdomain.
5. Open `https://<your-subdomain>/` and run the launch checklist in `docs/06-testing.md`.

## Acceptance criteria
See `docs/01-requirements.md` (AC-01 … AC-16) and the traceability table in `docs/06-testing.md`.
Agent rules are in [`AGENTS.md`](AGENTS.md).

## Licence
Code: MIT (see `LICENSE`). Personal content in `content/`: © Sakenuly Daniyar, all rights reserved.
