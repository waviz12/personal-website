# T1 — Requirements baseline and Agile plan

Project: **Vibe-coded personal website of Sakenuly Daniyar** (KBTU, Information Systems, 3rd year)
Course: Software Engineering — TSIS #01. Baseline version: 1.0 (6 December 2026).

## 1. Context

### 1.1 Target audience
| ID | Audience | What they need from the site |
|----|----------|------------------------------|
| AUD-1 | KBTU teachers and teaching assistants | Check education, completed work, and engineering evidence quickly |
| AUD-2 | Recruiters, internship and startup contacts | See skills, projects, plans and a safe way to make contact |
| AUD-3 | Classmates, teammates, friends and family | Read about me in Kazakh, Russian or English |

### 1.2 User goals
- G1. Understand who Daniyar is in under 30 seconds (home page).
- G2. Find education (KBTU major, year, previous school) and the learning portfolio.
- G3. See evidence of skills (projects) without exposing private data.
- G4. Read the site in Kazakh, Russian or English and switch at any moment.
- G5. Contact Daniyar through a professional channel.

### 1.3 Scope
In scope: a static, multi-page, three-language (kk / ru / en) personal website; responsive layout; a contact form that prepares an e-mail in the visitor's own mail app (no server storage); a privacy statement; custom 404 page; deployment to InfinityFree free hosting with HTTPS.

### 1.4 Constraints
- C1. Free hosting only: InfinityFree + free subdomain. Nothing is bought (no domain, hosting or subscription).
- C2. InfinityFree free plan: static files + PHP, no SSH, no Node.js runtime, PHP `mail()` not available, an anti-bot JavaScript check in front of the site.
- C3. Individual work; truthful content only; deadline 6 December 2026, 23:59.
- C4. An AI coding assistant (Claude Code) generates the first version; the student is responsible for every line.

### 1.5 Risks
| ID | Risk | Likelihood | Impact | Mitigation |
|----|------|-----------|--------|------------|
| R1 | Oversharing personal data (address, phone, grades, documents) | Medium | High | Content classification (T2); only professional contacts are public |
| R2 | AI generates false claims or placeholder text | High | High | Every sentence comes from `content/*.json`, written and reviewed by the student; automated check for placeholder words |
| R3 | Missing or wrong translations | Medium | High | One JSON file per language with identical keys; automated key-parity test |
| R4 | Hosting/SSL activation delay on InfinityFree | High | High | Register early; site is fully static so it can be re-uploaded in minutes |
| R5 | Broken links/assets after upload (case-sensitive paths on Linux host) | Medium | Medium | Automated link checker on the build; lowercase file names only |
| R6 | Deadline pressure | High | Medium | Two short iterations; P1 items first |

### 1.6 Exclusions (out of scope)
- No login / authentication and no private area (optional in the brief; not implemented, so no private photos are published at all).
- No database, no CMS, no analytics, no cookies set by the site, no third-party trackers or fonts.
- No server-side e-mail sending; no storage of visitor messages.
- No grades, transcripts, ID numbers, phone number, home address or photos of other people.

## 2. Functional requirements

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-01 | The home page shows a short introduction (name, KBTU, major, year) and a clearly visible language selector. | Must |
| FR-02 | The site provides Kazakh, Russian and English versions of every page, menu, button, form message and page metadata. | Must |
| FR-03 | From every main page the visitor can switch language and stays on the **same** page in the new language. | Must |
| FR-04 | The chosen language is remembered (localStorage) and used by the root address `/`; if nothing is stored the root page lets the visitor choose. | Should |
| FR-05 | The Education page shows KBTU, the major (Information Systems), year of study and the previous school (Gymnasium No. 130, Almaty). | Must |
| FR-06 | The Learning page lists completed / current subjects with short, accurate descriptions. | Must |
| FR-07 | The Projects page shows projects as evidence of skills; external links appear only when they are safe to publish. | Must |
| FR-08 | The Life page shows hobbies, achievements and extracurricular activities. | Must |
| FR-09 | The Plans page shows future study and career plans. | Must |
| FR-10 | The Contact page lists professional links (LinkedIn, GitHub, Telegram, e-mail) and a short privacy statement. | Must |
| FR-11 | The Contact page has a form (name, e-mail, message) with client-side validation messages in the active language; a valid form opens the visitor's mail app with a prepared message. | Should |
| FR-12 | A custom 404 page in all three languages links back to the home pages. | Should |
| FR-13 | Every page has a navigation menu with the current page marked, and a skip-to-content link. | Must |

## 3. Non-functional requirements

| ID | Category | Requirement | Measure |
|----|----------|-------------|---------|
| NFR-01 | Responsiveness | Layout works from 320 px to 1920 px wide without horizontal scrolling; navigation collapses into a menu button below 760 px. | Screenshots at 375 px and 1440 px; no horizontal overflow |
| NFR-02 | Usability | Any page is reachable in at most 2 clicks from any other page; language switch in 1 click. | Navigation test |
| NFR-03 | Accessibility | WCAG 2.1 AA basics: correct `lang`, one `h1` per page, alt text for images, labels for form fields, visible focus, contrast ≥ 4.5:1, keyboard-only use, animations disabled under `prefers-reduced-motion`. | Automated a11y checks + keyboard test |
| NFR-04 | Privacy | No private identifiers, address, phone, grades or documents; the site sets no cookies and makes no third-party requests (the host's own anti-bot cookie is disclosed in the privacy statement). | Content review + network check |
| NFR-05 | Security | HTTPS only (HTTP→HTTPS redirect), security headers (CSP, X-Content-Type-Options, Referrer-Policy, frame protection), no secrets in the repository, user input never inserted as HTML. | Header check on deployed site, secret scan |
| NFR-06 | Performance | Per page: HTML + CSS + JS < 100 KB; every photo is WebP ≤ 80 KB with width/height set and lazy-loaded except the Home portrait; total page weight including photos < 250 KB; no external fonts/frameworks; first render without waiting for JavaScript. *(Changed in iteration 2: the original "< 150 KB total" was written before photos were added — see checkpoint #03.)* | Automated page-weight test |
| NFR-07 | Maintainability | Content separated from presentation: texts live only in `content/{kk,ru,en}.json`; pages are generated by one template build script with zero runtime dependencies; README and AGENTS.md describe commands and conventions. | Code review |
| NFR-08 | Compatibility | Works in current Chrome, Safari, Firefox and on mobile Safari/Chrome; UTF-8 everywhere so Kazakh letters (ә, ғ, қ, ң, ө, ұ, ү, һ, і) render correctly. | Cross-browser and encoding tests |

## 4. User stories and acceptance criteria

**US-01 — Quick introduction.** As a teacher, I want to understand who the student is from the home page so that I can check the work quickly.
- AC-01 Given I open `/en/`, When the page loads, Then I see the name, KBTU, "Information Systems", "3rd year" and links to all sections.
- AC-02 Given any page, When I read the browser tab, Then its title is unique and meaningful (page name + owner name).

**US-02 — Language choice.** As a Kazakh- or Russian-speaking visitor, I want to read the site in my language so that I understand everything.
- AC-03 Given I am on any main page, When I select "Қазақша", "Русский" or "English", Then the same page opens in that language.
- AC-04 Given a language page, When I inspect it, Then `<html lang>` equals `kk`, `ru` or `en` and the encoding is UTF-8.
- AC-05 Given I chose a language earlier, When I open the root address `/`, Then I am redirected to that language.

**US-03 — Education and learning.** As a recruiter, I want to see education and studied subjects so that I can judge the background.
- AC-06 Given the Education page, When it loads, Then KBTU, the major, year of study and Gymnasium No. 130 (Almaty) are shown.
- AC-07 Given the Learning page, When it loads, Then subjects are grouped by status (current semester / earlier semesters) and each has a name and a short description of what was done.

**US-04 — Evidence of skills.** As a recruiter, I want to see projects so that I can judge real skills.
- AC-08 Given the Projects page, When it loads, Then each project shows its context (course or own product), technologies and, where it applies, my role; only safe public links are present.

**US-05 — Personality.** As a teammate, I want to know hobbies, activities and plans so that I know the person behind the CV.
- AC-09 Given the Life page, When it loads, Then hobbies, achievements and extracurricular activities are listed.
- AC-10 Given the Plans page, When it loads, Then short-term and long-term plans are listed.

**US-06 — Safe contact.** As a visitor, I want to contact Daniyar without signing up anywhere so that I can propose an internship or project.
- AC-11 Given the Contact page, When it loads, Then LinkedIn, GitHub, Telegram and e-mail links and a privacy statement are visible.
- AC-12 Given the contact form, When I submit with an empty field or an invalid e-mail, Then an error message in the current language appears next to the field and focus moves to the first invalid field.
- AC-13 Given the contact form is valid, When I submit, Then my mail app opens with the recipient, subject and message filled in, and nothing is sent to any server.

**US-07 — Mobile and accessibility.** As a mobile or keyboard user, I want the site to work on my device so that I can use it comfortably.
- AC-14 Given a 375 px wide screen, When I open any page, Then there is no horizontal scrolling and the menu opens with a button.
- AC-15 Given keyboard-only use, When I press Tab, Then a skip link appears first and focus is always visible.
- AC-16 Given a wrong address, When I open it, Then a 404 page with links to the three home pages appears.

## 5. Prioritized backlog and iterations

| Rank | Item | Linked IDs | Est. | Iteration |
|------|------|------------|------|-----------|
| 1 | Content inventory + privacy classification (kk/ru/en) | FR-02, NFR-04 | 1 h | 1 |
| 2 | Design: sitemap, wireframes, UML, architecture | FR-03, NFR-07 | 1 h | 1 |
| 3 | Build script + templates generating 3 × 7 pages | FR-01–FR-10, FR-13 | 1 h | 1 |
| 4 | Responsive CSS + mobile menu | NFR-01, NFR-02 | 0.5 h | 1 |
| 5 | Language switcher on every page + remembered choice | FR-03, FR-04 | 0.5 h | 1 |
| 6 | Contact form with three-language validation | FR-11 | 0.5 h | 2 |
| 7 | Automated tests (build, links, i18n parity, a11y, validation) | NFR-03, NFR-07 | 1 h | 2 |
| 8 | Security headers, HTTPS redirect, 404 page | NFR-05, FR-12 | 0.5 h | 2 |
| 9 | Agentic code review + corrections | NFR-03, NFR-05, NFR-07 | 0.5 h | 2 |
| 10 | Deployment to InfinityFree, launch checks, release tag | NFR-05, NFR-08 | 0.5 h | 2 |
| 11 | (Later) Additional language (Turkish), optional private area with real auth | — | — | Backlog |

**Iteration 1 (requirements → design → first version):** items 1–5. Goal: a local three-language site that builds and passes the link check.
**Iteration 2 (quality → launch):** items 6–10. Goal: tested, reviewed, deployed site with evidence.

## 6. Checkpoint log

| Checkpoint | What was presented | What changed afterwards |
|------------|--------------------|-------------------------|
| #01 Requirements approval | Scope, audience, public/private classification, US-01…US-07, backlog | Login/private area moved to "Exclusions" (no private content needs protection, and a cosmetic login gets no credit). Contact form changed from "server sends e-mail" to "prepare e-mail in visitor's mail app" because InfinityFree free hosting has no PHP `mail()`. |
| #02 Design approval | Sitemap, wireframes, UML, architecture, multilingual plan | Chose static pre-generated pages per language (`/kk/`, `/ru/`, `/en/`) instead of JavaScript text replacement, so the `lang` attribute and metadata are correct without JavaScript. Added a "Learning" page separate from "Education" so the Education page stays short. |
| #03 Prototype review | First AI-generated version, repository structure, risks | _to be filled after the prototype review_ |
| #04 Quality review | Traceability, executed tests, defects, agentic review | _to be filled after the quality review_ |
| #05 Launch review | Public HTTPS URL, final evidence, reflection | _to be filled after launch_ |

Note: the checkpoints were run as self-review gates on the same day because the work was completed in one block before the deadline; no separate written teacher feedback was received before submission.
