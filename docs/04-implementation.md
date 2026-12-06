# T4 — Vibe-coded implementation

## 1. Tool and workflow
- **Vibe-coding platform:** Claude Code (Anthropic) — CLI, run headless with `claude -p`, model `claude-opus-5-5`. No paid subscription was bought for this work.
- **Workflow:** requirements → design → *planning prompt* → *initial implementation prompt* → inspection → photos and design iteration → *testing prompt* → *debugging prompt* → *refactoring prompt* → *agentic review* → fixes → release.
- Every prompt is saved verbatim in `docs/ai-evidence/prompts/`, and the complete responses are in `03_AI_Evidence.pdf`.

## 2. Initial prompt and first usable output
- **Exact initial prompt:** `docs/ai-evidence/prompts/02-implementation.md` (reproduced in full in `03_AI_Evidence.pdf`, exchange #2).
  It gave the agent context instead of a vague request: the requirements file, design file, `AGENTS.md`, the three content files, file-by-file responsibilities, security rules (escaping, CSP, URL allow-list) and the hosting constraints.
- **First usable output:** git commit `abb89d2`, tag `first-ai-output` — 11 files (build script, templates, CSS, four JS files, `.htaccess`, favicon, robots.txt). Generated in 14.7 minutes, 43 agent turns; `npm run build` produced 23 pages (148 KB).

## 3. Code structure
| File | Responsibility |
|------|----------------|
| `content/{kk,ru,en}.json` | All visible text (content) |
| `content/photos.json` | Photo file names and dimensions (language-independent) |
| `src/templates.mjs` | Pure functions that return HTML strings; `esc()` escaping, `safeUrl()` allow-list, layout, header with menu and language switcher, page bodies |
| `src/build.mjs` | Loads and validates content (identical keys, no empty strings), renders 7 × 3 pages + root + 404, copies assets |
| `src/assets/css/style.css` | Design tokens (light/dark), layout, components, reduced-motion and print rules |
| `src/assets/js/main.js` | Mobile menu, remembered language, reveal animation (progressive enhancement) |
| `src/assets/js/root.js` | Root page: redirect to the remembered language |
| `src/assets/js/validation.js` | Pure validation + `mailto:` builder (shared by browser and unit tests) |
| `src/assets/js/contact.js` | Form wiring: shows translated errors, focus management, opens `mailto:` |
| `src/static/.htaccess` | HTTPS redirect, 404 page, UTF-8, security headers, no directory listing |

Semantic HTML: `<header>`, `<nav aria-label>`, `<main id="main">`, `<section aria-labelledby>`, `<article>`, `<figure>/<figcaption>`, `<footer>`; one `<h1>` per page.
Content is separated from presentation: templates contain no visible text, and the CSS contains no content.

## 4. Inspection of generated files (what I checked and removed)
| Check | Result | Action |
|-------|--------|--------|
| Unused code / content | `meta.short` and `meta.locale` were present in the content but used nowhere (reported by the agent itself) | Removed from all three content files |
| Placeholder text | None in the generated code; tests check for "lorem", "TODO", "placeholder" | — |
| Fabricated claims | Generated code contains no text; all text comes from the student's content files | — |
| Exposed secrets | No keys, tokens or passwords anywhere (`git grep -i -E "password|token|secret|api[_-]?key"` returns only documentation) | — |
| Dependencies | `package.json` has **zero** dependencies and devDependencies | — |
| Outdated instruction file | `AGENTS.md` still mentioned `validation.mjs` / `contact.mjs`; the agent created `.js` files | Updated `AGENTS.md` |
| `test` script | The agent changed `node --test tests/` to `node --test tests/*.test.mjs`, because Node 24 treats a directory argument as a file | Accepted, verified on Node 24 |
| Risky `.htaccess` lines | 301 HTTPS redirect is cached by browsers; `Options -Indexes` can cause HTTP 500 on some hosts | Deployment order documented: install SSL first, then upload `.htaccess` |

## 5. Iteration after the first version (my changes)
- **Photos** (student request): portrait on Home, three-photo gallery on Life; file names and sizes in `content/photos.json`, alt text and captions in each language; images resized to 720 px and metadata stripped.
- **Design system v2** using the *ui-ux-pro-max* design skill (query: personal portfolio, minimal, professional): Minimalism & Swiss style, monochrome palette with one blue accent (#2563EB light / #6EA8FF dark), sticky translucent header, hero badge and call-to-action buttons, original line icons, cards with 200 ms hover states, chip tags, reduced-motion overrides. The skill also suggested Google Fonts (Archivo / Space Grotesk); I **rejected** this, because loading fonts from Google contradicts NFR-04 (no third-party requests) and NFR-06 (page weight). System fonts already include all Kazakh letters.
