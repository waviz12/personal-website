Debug and fix the failing tests in my personal-website repository (step 4: debugging).

Context: AGENTS.md (conventions), docs/01-requirements.md (NFR-06 was just changed — read it), src/templates.mjs, src/build.mjs, src/assets/js/validation.js, tests/*.test.mjs. The failing run is saved in docs/test-evidence/01-first-run-4-failures.txt. Photos are now WebP (content/photos.json).

Failures and the decision I made for each:
1. build.test.mjs "meta description … unique": the root language chooser (dist/index.html) reuses the English home description. Decision: give the root page its own description built from content that already exists — the owner name plus ui.chooseLanguage in all three languages (e.g. "Sakenuly Daniyar — Тілді таңдаңыз · Выберите язык · Choose your language"). Do not add new text keys.
2. build.test.mjs "page weight": the requirement changed. Update the test to the NEW NFR-06 exactly: per page HTML+CSS+JS < 100 KB; every photo .webp and <= 80 KB; every <img> has width and height; all <img> are loading="lazy" except the Home portrait; total page weight incl. photos < 250 KB.
3. links.test.mjs "external links rel": the footer "Source code" link and the contact links (LinkedIn, GitHub, Telegram) have no rel. Decision: every external https link opens in a new tab with target="_blank" rel="noopener noreferrer" and the visually-hidden ui.external note, exactly like the project links (reuse one helper so the markup is not duplicated). mailto: links stay as they are.
4. validation.test.mjs "decoded subject contains no line breaks": buildMailto must remove CR/LF (and other control characters) from the subject and collapse whitespace, so the subject can never inject headers. Keep the body's line breaks (they are allowed and encoded).

Rules: find the root cause first and explain it in one or two sentences per failure; fix application code (not the tests) except for item 2, where the test must follow the changed requirement. Run `npm test` until everything passes, then show the final summary line (# pass / # fail). Do not commit.
