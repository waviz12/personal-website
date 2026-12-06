Act as a strict senior reviewer for my personal-website repository (agentic code review, step 6).

Context to read: AGENTS.md, docs/01-requirements.md (FR/NFR/AC IDs), docs/02-content-privacy.md, docs/03-design.md, all files in src/, tests/, content/, package.json, src/static/.htaccess. You may run `npm test` and `npm run build` and inspect dist/.

Review the code against:
1. Requirements — is every FR/AC actually implemented? Cite the ID.
2. Security — XSS/escaping, URL handling, CSP, .htaccess headers/redirect, secrets, mailto header injection, dependency risk.
3. Accessibility — WCAG 2.1 AA basics: lang, headings, labels, focus, contrast, keyboard, reduced motion, screen-reader text.
4. Maintainability — duplication, dead code, unclear names, content/presentation separation, test quality.
5. Truthfulness — any text that claims something not supported by content/*.json (fabricated claims, placeholders).

Do NOT edit any files. Output a numbered list of findings, most severe first. For each: severity (high/medium/low), file:line, what is wrong, evidence (quote or command output), and a concrete suggested fix. Mark anything you are not sure about as "unverified". Maximum 12 findings.
