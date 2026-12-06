Refactor my personal-website code without changing what the visitor sees (step 5: refactoring).

Context: AGENTS.md, src/assets/css/style.css, src/templates.mjs, src/build.mjs, content/*.json, tests/.

Problems to fix:
1. style.css grew in two layers: the first version (design system v1) and an appended "Design system v2" block plus small patches at the end that override earlier rules. Merge them into ONE clean stylesheet: a single :root token block (light) and one dark-mode block, then base, layout, header/nav, hero, buttons, cards, sections/items, photos, contact, form, footer, root chooser, 404, utilities, reduced-motion, print. Delete every rule that is fully overridden later, keep the final computed result the same. Use the tokens (no raw hex outside the token blocks except where unavoidable).
2. content/{kk,ru,en}.json: meta.short and meta.locale are not used anywhere — remove them from all three files (the build checks key parity, so remove from all).
3. templates.mjs: look for duplicated markup patterns (e.g. external-link markup, section/page-head wrappers) and extract small helpers where it reduces duplication. Keep every function pure and every value escaped with esc().

Constraints: no new dependencies; no visible text in templates; do not change test expectations. The generated HTML may change only in whitespace/attribute order if unavoidable. Run `npm test` before and after — all tests must pass after. Report: what you merged/removed (with line counts before/after for style.css and templates.mjs), and anything you deliberately left as is. Do not commit.
