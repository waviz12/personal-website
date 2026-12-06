<div class="cover">

# Software Engineering — TSIS #01: Vibe-Coded Personal Website

**Student:** Sakenuly Daniyar · KBTU, Information Systems, 3rd year
**Vibe-coding platform:** Claude Code (CLI, model `claude-opus-5-5`) · **Repository:** https://github.com/waviz12/personal-website
**Report built from commit:** `6897506` · **Date:** 6 December 2026

</div>

**Contents:** 1 Requirements and Agile plan · 2 Content, privacy and ethics · 3 Design and UML ·
4 Vibe-coded implementation · 5 Three-language experience · 6 Testing, security and quality ·
7 AI workflow and agentic review · 8 Deployment, launch and reflection


## T1 — Requirements baseline and Agile plan

Project: **Vibe-coded personal website of Sakenuly Daniyar** (KBTU, Information Systems, 3rd year)
Course: Software Engineering — TSIS #01. Baseline version: 1.0 (6 December 2026).

### 1. Context

#### 1.1 Target audience
| ID | Audience | What they need from the site |
|----|----------|------------------------------|
| AUD-1 | KBTU teachers and teaching assistants | Check education, completed work, and engineering evidence quickly |
| AUD-2 | Recruiters, internship and startup contacts | See skills, projects, plans and a safe way to make contact |
| AUD-3 | Classmates, teammates, friends and family | Read about me in Kazakh, Russian or English |

#### 1.2 User goals
- G1. Understand who Daniyar is in under 30 seconds (home page).
- G2. Find education (KBTU major, year, previous school) and the learning portfolio.
- G3. See evidence of skills (projects) without exposing private data.
- G4. Read the site in Kazakh, Russian or English and switch at any moment.
- G5. Contact Daniyar through a professional channel.

#### 1.3 Scope
In scope: a static, multi-page, three-language (kk / ru / en) personal website; responsive layout; a contact form that prepares an e-mail in the visitor's own mail app (no server storage); a privacy statement; custom 404 page; deployment to InfinityFree free hosting with HTTPS.

#### 1.4 Constraints
- C1. Free hosting only: InfinityFree + free subdomain. Nothing is bought (no domain, hosting or subscription).
- C2. InfinityFree free plan: static files + PHP, no SSH, no Node.js runtime, PHP `mail()` not available, an anti-bot JavaScript check in front of the site.
- C3. Individual work; truthful content only; deadline 6 December 2026, 23:59.
- C4. An AI coding assistant (Claude Code) generates the first version; the student is responsible for every line.

#### 1.5 Risks
| ID | Risk | Likelihood | Impact | Mitigation |
|----|------|-----------|--------|------------|
| R1 | Oversharing personal data (address, phone, grades, documents) | Medium | High | Content classification (T2); only professional contacts are public |
| R2 | AI generates false claims or placeholder text | High | High | Every sentence comes from `content/*.json`, written and reviewed by the student; automated check for placeholder words |
| R3 | Missing or wrong translations | Medium | High | One JSON file per language with identical keys; automated key-parity test |
| R4 | Hosting/SSL activation delay on InfinityFree | High | High | Register early; site is fully static so it can be re-uploaded in minutes |
| R5 | Broken links/assets after upload (case-sensitive paths on Linux host) | Medium | Medium | Automated link checker on the build; lowercase file names only |
| R6 | Deadline pressure | High | Medium | Two short iterations; P1 items first |

#### 1.6 Exclusions (out of scope)
- No login / authentication and no private area (optional in the brief; not implemented, so no private photos are published at all).
- No database, no CMS, no analytics, no cookies set by the site, no third-party trackers or fonts.
- No server-side e-mail sending; no storage of visitor messages.
- No grades, transcripts, ID numbers, phone number, home address or photos of other people.

### 2. Functional requirements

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

### 3. Non-functional requirements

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

### 4. User stories and acceptance criteria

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

### 5. Prioritized backlog and iterations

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

### 6. Checkpoint log

| Checkpoint | What was presented | What changed afterwards |
|------------|--------------------|-------------------------|
| #01 Requirements approval | Scope, audience, public/private classification, US-01…US-07, backlog | Login/private area moved to "Exclusions" (no private content needs protection, and a cosmetic login gets no credit). Contact form changed from "server sends e-mail" to "prepare e-mail in visitor's mail app" because InfinityFree free hosting has no PHP `mail()`. |
| #02 Design approval | Sitemap, wireframes, UML, architecture, multilingual plan | Chose static pre-generated pages per language (`/kk/`, `/ru/`, `/en/`) instead of JavaScript text replacement, so the `lang` attribute and metadata are correct without JavaScript. Added a "Learning" page separate from "Education" so the Education page stays short. |
| #03 Prototype review | First AI-generated version, repository structure, risks | _to be filled after the prototype review_ |
| #04 Quality review | Traceability, executed tests, defects, agentic review | _to be filled after the quality review_ |
| #05 Launch review | Public HTTPS URL, final evidence, reflection | _to be filled after launch_ |

Note: the checkpoints were run as self-review gates on the same day because the work was completed in one block before the deadline; no separate written teacher feedback was received before submission.


<div class="pb"></div>

## T2 — Content, privacy and ethics

### 1. Content inventory (all three languages)

Every visible text lives in `content/kk.json`, `content/ru.json`, `content/en.json` with identical keys
(checked by an automated test), so each row below exists in all three languages.

| # | Content item | Page | kk | ru | en | Source | Owner |
|---|--------------|------|----|----|----|--------|-------|
| C1 | Name, short introduction, highlights | Home | ✔ | ✔ | ✔ | Student | Sakenuly Daniyar |
| C2 | KBTU, major (Information Systems), year (3rd) | Home, Education | ✔ | ✔ | ✔ | Student | Sakenuly Daniyar |
| C3 | Previous school: Gymnasium No. 130, Almaty | Education | ✔ | ✔ | ✔ | Student | Sakenuly Daniyar |
| C4 | Subjects and descriptions (7 subjects) | Learning | ✔ | ✔ | ✔ | Student's own coursework repositories (README files, reports) | Sakenuly Daniyar |
| C5 | Projects (Brickly, Smart Campus, Databridge, Stroke-risk ML, this site) | Projects | ✔ | ✔ | ✔ | Student's own repositories | Sakenuly Daniyar (Databridge: team project, team members co-own it) |
| C6 | Hobbies, extracurricular, achievements | Life | ✔ | ✔ | ✔ | Student | Sakenuly Daniyar |
| C7 | Future plans | Plans | ✔ | ✔ | ✔ | Student | Sakenuly Daniyar |
| C8 | Contact links (LinkedIn, GitHub, Telegram, e-mail) | Contact | ✔ | ✔ | ✔ | Student's own public profiles | Sakenuly Daniyar |
| C9 | Privacy statement | Contact | ✔ | ✔ | ✔ | Written for this site | Sakenuly Daniyar |
| C10 | Menu labels, buttons, form labels, validation and success messages, 404 text, page titles and meta descriptions | All | ✔ | ✔ | ✔ | Written for this site | Sakenuly Daniyar |
| C11 | Monogram logo / favicon "SD" (SVG) | All | — | — | — | Drawn in SVG code for this site | Sakenuly Daniyar, MIT |
| C12 | Line icons (menu, external link) | All | — | — | — | Inline SVG written for this site | Sakenuly Daniyar, MIT |
| C13 | Fonts | All | — | — | — | Visitor's system fonts — no font files shipped | n/a |
| C14 | Photo `portrait.jpg` — selfie portrait | Home | alt ✔ | alt ✔ | alt ✔ | Student's own phone photo | Sakenuly Daniyar |
| C15 | Photo `grappling.jpg` — student alone in a gi at a grappling academy | Life | alt+caption ✔ | ✔ | ✔ | Student's photo (taken at training) | Sakenuly Daniyar |
| C16 | Photo `grappling-partner.jpg` — student with a training partner | Life | ✔ | ✔ | ✔ | Student's photo | Sakenuly Daniyar; shows another person (see §2) |
| C17 | Photo `gym.jpg` — mirror selfie in the gym with a friend | Life | ✔ | ✔ | ✔ | Photo taken by the friend shown in it | Sakenuly Daniyar / the friend; shows another person (see §2) |

**Photographs:** four photos chosen by the student are published (C14–C17). A fifth photo (a meetup with about ten
people) was **rejected**, because permission from everyone in it could not be obtained. All photos were resized to
720 px and re-encoded without metadata (no EXIF/GPS location; the originals had no EXIF either). Gym and academy
logos visible in the background are incidental and are not used as the site's branding.
**Certificates / documents:** none are published.
**External items:** only links to the student's own public profiles and the public source repository. No third-party images, logos or texts are copied.

### 2. Classification of personal details

| Detail | Class | Reason |
|--------|-------|--------|
| Full name (Sakenuly Daniyar) | Public | Needed to identify the owner of a personal website |
| University, major, year of study | Public | Required content; widely shared on LinkedIn |
| Previous school (Gymnasium No. 130, Almaty) | Public | Required content; school name only, no years or class |
| City (Almaty) | Public | City level only |
| Subjects and project descriptions | Public | Required content; no grades |
| Hobbies, sports routine, plans | Public | Chosen by the student to describe himself |
| LinkedIn, GitHub, Telegram username, e-mail | Public | Professional contact channels chosen by the student |
| Grades, GPA, transcript | Omitted | Explicitly forbidden by the brief |
| Student ID, IIN/national ID, date of birth | Omitted | Private identifiers |
| Phone number | Omitted | Forbidden by the brief; Telegram username is used instead |
| Home address | Omitted | Forbidden by the brief |
| Photos of the student (C14, C15) | Public | Chosen by the student |
| Photos that also show other people (C16 training partner, C17 friend) | Public, with consent | Published at the student's request; the student is responsible for the consent of the people shown (brief: "obtain permission before publishing … photographs about another person"). The people are not named. |
| Group photo from a meetup | Omitted | Too many other people; no permission |
| Names of teammates (Databridge) or teachers | Omitted | Other people's data — no permission requested, so not published |
| Brickly prototype URL and source code | Private | Product is in development; link shared on request only |
| Hosting, GitHub and e-mail account passwords | Private | Never stored in the repository or in submissions |

**Other people:** the site names no other person. Two photos show other people (C16, C17); they are published only with their consent, without names, and can be removed on request. The Databridge project is described as a *team project* without claiming the whole result.

### 3. Privacy and ethical risk assessment

| Risk | What could go wrong | Likelihood | Impact | Controls applied |
|------|--------------------|-----------|--------|------------------|
| Oversharing | Publishing phone, address, grades, ID or family details that can be misused (doxxing, social engineering); photo metadata revealing location; photos revealing a regular training place | Medium | High | Classification table above; no phone/address/grades; photo metadata stripped; no home or campus photos; automated test fails the build if a phone-number-like pattern appears in the output |
| Copyright | Using photos, icons, fonts or texts from the internet without licence | Low | Medium | Only the student's own photos; icons and favicon are original SVG; system fonts only; MIT licence for code, © for personal content |
| False claims | AI writing achievements or skills that are not true ("award-winning", invented certificates, inflated roles) | High | High | All facts given by the student; achievements are modest and verifiable; roles stated only where known; agentic review asked to flag unverifiable claims; placeholder/fabrication word check in tests |
| Bias in generated text | AI text that is boastful, gendered, culturally inappropriate, or weaker in Kazakh than in English | Medium | Medium | Student reviewed all three languages; same structure and terminology across languages; neutral professional tone; no comparisons with other people |
| Account security | Hosting, GitHub or e-mail account taken over → site defaced or used for phishing | Medium | High | Unique strong passwords + 2FA on GitHub and e-mail; no credentials in repository or in submission; no login on the site, so no user passwords to leak |
| Third-party tracking | Visitors tracked by analytics, fonts or CDNs | Low | Medium | No external requests at all; CSP `default-src 'self'` |
| Spam / data collection via contact form | Stored messages leaking, spam bots | Low | Low | Form stores and sends nothing; it only opens the visitor's own mail app |

### 4. Contact method
The Contact page offers LinkedIn, GitHub, Telegram (`@Daniyar1w`) and a contact e-mail. The form prepares a
`mailto:` message and does not collect or store visitor data. No phone number or address is exposed.


<div class="pb"></div>

## T3 — Software design

### 1. Sitemap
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

### 2. Architecture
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

### 3. Navigation and language switching
- The header contains the main menu (7 items, current page marked with `aria-current="page"`) and a language switcher with three links: `Қазақша`, `Русский`, `English`.
- Each language link points to the **same page** in the other folder (`../ru/<page>.html`), so the visitor never loses their place (FR-03).
- Clicking a language link stores the choice in `localStorage` (`lang` = `kk|ru|en`). The root `/` page reads it and redirects; without a stored value or without JavaScript it shows three buttons (FR-04).
- Each page declares `<html lang>`, `<link rel="alternate" hreflang>` for the other two languages and a canonical link.

### 4. Storage approach
- No database and no server-side storage. Content is stored in version-controlled JSON files and compiled to HTML at build time.
- The only client-side storage is the language preference in `localStorage` (no cookies).
- The contact form keeps nothing: on a valid submit it builds a `mailto:` URL and the visitor's own mail app sends the message.
- Source backup: git repository on GitHub + release zip.

### 5. Design decisions and trade-offs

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

### 6. Reuse and licensing
| Reused item | Where | Licence |
|-------------|-------|---------|
| Node.js built-in modules (`fs`, `path`, `node:test`, `assert`) | build script, tests | MIT (Node.js) |
| System font stack (no font files shipped) | CSS | fonts belong to the visitor's OS; nothing redistributed |
| Icons | inline SVG drawn for this site (monogram, simple line icons) | original work, MIT with the repo |
| Python `http.server` | local preview only | PSF licence, not deployed |
No third-party code, images, fonts or icon packs are included in the deployed site. Repository code is released under the MIT licence (see `LICENSE`); the personal text content is © Sakenuly Daniyar, all rights reserved.

### 7. Multilingual plan
- Source of truth: facts provided by the student. `content/en.json` was written first, then `ru.json` and `kk.json`; the AI assistant drafted the wording and the student reviewed every sentence in all three languages before release (untranslated or misleading text counts as a defect).
- Rules: identical keys in all three files (enforced by a test); proper names (KBTU/КБТУ/ҚБТУ, Brickly, Databridge) are consistent; technical tool names stay in English.
- Kazakh-specific letters (ә ғ қ ң ө ұ ү һ і) are covered by UTF-8 and the system font stack; checked on the deployed site.

### 8. Wireframes (low fidelity)

<div class="grid2"><figure><img src="../wireframes/desktop-home.svg" alt="Desktop home wireframe"><figcaption>Desktop — Home</figcaption></figure><figure><img src="../wireframes/desktop-section.svg" alt="Desktop section page wireframe"><figcaption>Desktop — section page (Projects)</figcaption></figure></div>

<div class="grid2"><figure><img src="../wireframes/mobile-home.svg" alt="Mobile home wireframe" style="max-width:70%"><figcaption>Mobile — Home</figcaption></figure><figure><img src="../wireframes/mobile-contact-menu.svg" alt="Mobile contact wireframe" style="max-width:70%"><figcaption>Mobile — menu open, Contact form</figcaption></figure></div>

### 9. UML and architecture diagrams

**Sequence diagram — language selection, switching and contact form** (editable source: `docs/diagrams/sequence-language-and-contact.mmd`)

```mermaid
sequenceDiagram
    autonumber
    actor V as Visitor
    participant B as Browser
    participant H as InfinityFree (Apache)
    participant LS as localStorage
    participant M as Visitor's mail app

    V->>B: open https://<subdomain>/
    B->>H: GET /
    H-->>B: index.html (language chooser) + root.js
    B->>LS: read "lang"
    alt language stored
        LS-->>B: "ru"
        B->>H: GET /ru/
    else nothing stored
        B-->>V: show Қазақша / Русский / English
        V->>B: click "Қазақша"
        B->>LS: save lang = "kk"
        B->>H: GET /kk/
    end
    H-->>B: kk/index.html (lang="kk", UTF-8)
    V->>B: open Contact, click "English" in switcher
    B->>LS: save lang = "en"
    B->>H: GET /en/contact.html (same page, other language)
    H-->>B: en/contact.html
    V->>B: fill form and press "Prepare e-mail"
    B->>B: validateContact(name, email, message)
    alt invalid
        B-->>V: messages in English next to fields, focus first invalid field
    else valid
        B-->>V: success message
        B->>M: open mailto:… with subject and body
        Note over B,H: nothing is sent to or stored on the server
    end
```

**Component diagram — build pipeline, hosting and browser** (editable source: `docs/diagrams/component-diagram.mmd`)

```mermaid
flowchart LR
    subgraph Repo["Git repository (GitHub)"]
        direction TB
        C["«data» content/kk.json · ru.json · en.json"]
        CFG["«config» site.config.json"]
        T["«module» src/templates.mjs<br/>esc() · safeUrl() · layout() · page renderers"]
        BLD["«script» src/build.mjs<br/>load → check key parity → render → copy"]
        A["«assets» css/style.css · js/main.js · js/root.js<br/>js/validation.js · js/contact.js"]
        S["«static» .htaccess · favicon.svg · robots.txt"]
        TST["«tests» tests/*.test.mjs (node:test)"]
    end
    subgraph Dist["dist/ (release zip)"]
        P["kk/ ru/ en/ × 7 pages<br/>index.html · 404.html"]
    end
    subgraph Host["InfinityFree hosting (HTTPS)"]
        HT["htdocs/ + Apache .htaccess"]
    end
    subgraph Browser["Visitor's browser"]
        UI["HTML + CSS"]
        JS["main.js · contact.js → validation.js"]
        LS[("localStorage: lang")]
    end
    C --> BLD
    CFG --> BLD
    T --> BLD
    A --> BLD
    S --> BLD
    BLD --> P
    TST -. verifies .-> P
    TST -. unit tests .-> A
    P -->|upload via File Manager| HT
    HT -->|HTTPS| UI
    UI --> JS
    JS --> LS
```

**Class diagram — content model and modules** (editable source: `docs/diagrams/class-diagram.mmd`)

```mermaid
classDiagram
    class ContentFile {
      +meta: Meta
      +owner: string
      +ui: UiStrings
      +nav: Map~PageId,string~
      +pages: Pages
    }
    class Page {
      +title: string
      +description: string
      +h1: string
      +lead: string
    }
    class SectionPage {
      +sections: Section[]
    }
    class Section {
      +heading: string
      +items: Item[]
    }
    class Item {
      +title: string
      +meta?: string
      +text: string
      +tags?: string[]
      +link?: Link
    }
    class ContactPage {
      +links: Link[]
      +form: FormStrings
      +privacy: string[]
    }
    class Templates {
      +esc(value) string
      +safeUrl(href) string
      +layout(lang, pageId, body) string
      +renderHome(t) string
      +renderSections(t, pageId) string
      +renderContact(t) string
      +renderRoot(all) string
      +render404(all) string
    }
    class Build {
      +loadContent() ContentFile[]
      +assertSameKeys(a, b)
      +writePages()
      +copyAssets()
    }
    class Validation {
      +validateContact(values) Result
      +buildMailto(parts) string
    }
    class ContactController {
      +init(form)
      -showErrors(errors)
      -onSubmit(event)
    }
    Page <|-- SectionPage
    Page <|-- ContactPage
    SectionPage "1" *-- "many" Section
    Section "1" *-- "many" Item
    ContentFile "1" *-- "many" Page
    Build ..> ContentFile : reads 3
    Build ..> Templates : uses
    ContactController ..> Validation : uses
```

**Sitemap** (editable source: `docs/diagrams/sitemap.mmd`)

```mermaid
flowchart TD
    R["/ (language chooser)"] --> KK["/kk/"]
    R --> RU["/ru/"]
    R --> EN["/en/"]
    EN --> H["index.html — Home"]
    EN --> E["education.html"]
    EN --> L["learning.html"]
    EN --> P["projects.html"]
    EN --> LI["life.html"]
    EN --> PL["plans.html"]
    EN --> C["contact.html"]
    KK -.same 7 pages.-> H
    RU -.same 7 pages.-> H
    X["/404.html (kk + ru + en)"]
```

**Use-case diagram** (PlantUML source `docs/diagrams/use-case.puml`):

```
@startuml
left to right direction
actor Visitor
actor "Student (owner)" as Owner
rectangle "Personal website" {
  usecase "Read introduction" as UC1
  usecase "Switch language (kk/ru/en)" as UC2
  usecase "View education & learning" as UC3
  usecase "View projects" as UC4
  usecase "View life & plans" as UC5
  usecase "Contact via links" as UC6
  usecase "Prepare e-mail with form" as UC7
  usecase "Validate form input" as UC8
  usecase "Update content & rebuild" as UC9
  usecase "Deploy release" as UC10
}
Visitor --> UC1
Visitor --> UC2
Visitor --> UC3
Visitor --> UC4
Visitor --> UC5
Visitor --> UC6
Visitor --> UC7
UC7 .> UC8 : <<include>>
Owner --> UC9
Owner --> UC10
@enduml
```


<div class="pb"></div>

## T4 — Vibe-coded implementation

### 1. Tool and workflow
- **Vibe-coding platform:** Claude Code (Anthropic) — CLI, run headless with `claude -p`, model `claude-opus-5-5`. No paid subscription was bought for this work.
- **Workflow:** requirements → design → *planning prompt* → *initial implementation prompt* → inspection → photos and design iteration → *testing prompt* → *debugging prompt* → *refactoring prompt* → *agentic review* → fixes → release.
- Every prompt is saved verbatim in `docs/ai-evidence/prompts/`, and the complete responses are in `03_AI_Evidence.pdf`.

### 2. Initial prompt and first usable output
- **Exact initial prompt:** `docs/ai-evidence/prompts/02-implementation.md` (reproduced in full in `03_AI_Evidence.pdf`, exchange #2).
  It gave the agent context instead of a vague request: the requirements file, design file, `AGENTS.md`, the three content files, file-by-file responsibilities, security rules (escaping, CSP, URL allow-list) and the hosting constraints.
- **First usable output:** git commit `abb89d2`, tag `first-ai-output` — 11 files (build script, templates, CSS, four JS files, `.htaccess`, favicon, robots.txt). Generated in 14.7 minutes, 43 agent turns; `npm run build` produced 23 pages (148 KB).

### 3. Code structure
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

### 4. Inspection of generated files (what I checked and removed)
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

### 5. Iteration after the first version (my changes)
- **Photos** (student request): portrait on Home, three-photo gallery on Life; file names and sizes in `content/photos.json`, alt text and captions in each language; images resized to 720 px and metadata stripped.
- **Design system v2** using the *ui-ux-pro-max* design skill (query: personal portfolio, minimal, professional): Minimalism & Swiss style, monochrome palette with one blue accent (#2563EB light / #6EA8FF dark), sticky translucent header, hero badge and call-to-action buttons, original line icons, cards with 200 ms hover states, chip tags, reduced-motion overrides. The skill also suggested Google Fonts (Archivo / Space Grotesk); I **rejected** this, because loading fonts from Google contradicts NFR-04 (no third-party requests) and NFR-06 (page weight). System fonts already include all Kazakh letters.


<div class="pb"></div>

## T5 — Three-language experience

### 1. Coverage
| What | kk | ru | en | How it is guaranteed |
|------|----|----|----|----------------------|
| All essential content (7 pages) | ✔ | ✔ | ✔ | One JSON file per language; the build fails if the key structure differs |
| Navigation labels, menu button, skip link | ✔ | ✔ | ✔ | `ui` and `nav` keys |
| Buttons and form labels | ✔ | ✔ | ✔ | `pages.contact.form` |
| Validation and success messages | ✔ | ✔ | ✔ | `pages.contact.form.errors`, `success` — passed to the script through `data-` attributes |
| Page metadata: `<title>`, `<meta name="description">`, `lang`, `og:locale` | ✔ | ✔ | ✔ | Generated per language at build time |
| 404 page | ✔ | ✔ | ✔ | One page with three language blocks (`<span lang>` / `<p lang>`) |
| Root language chooser | ✔ | ✔ | ✔ | Three buttons, each labelled in its own language |

### 2. Switching without getting lost
- The header of **every** page contains the switcher **Қазақша · Русский · English**.
- Each link opens the **same page** in the other language (`/kk/projects.html` ⇄ `/ru/projects.html` ⇄ `/en/projects.html`); the current language is marked with `aria-current="true"`.
- Each link carries `lang` and `hreflang`, so a screen reader pronounces "Қазақша" in Kazakh.
- The choice is remembered in `localStorage`; the root `/` sends returning visitors to their language.

### 3. Declaring language and encoding
- `<html lang="kk|ru|en">` on every page; `<meta charset="utf-8">` is the first element of `<head>`.
- `.htaccess` sets `AddDefaultCharset UTF-8`, so the server header also says UTF-8.
- Kazakh-specific letters (ә ғ қ ң ө ұ ү һ і) are used in the Kazakh pages and are checked by a test; they are displayed with system fonts that include Cyrillic Extended.

### 4. Consistency rules used while translating
- Same structure and the same number of items in every language (checked by test).
- Consistent names: KBTU / КБТУ / ҚБТУ; "Information Systems" / «Информационные системы» / «Ақпараттық жүйелер»; product and tool names (Brickly, Databridge, Smart Campus, Next.js, Angular…) are not translated.
- Course titles that are officially taught in English keep the English name in brackets in kk/ru (e.g. «Бағдарламалық инженерия (Software Engineering)»).
- Tone: neutral and professional, first person, no exaggerated claims in any language.

### 5. Translation review
The wording in all three languages was drafted with the AI assistant **from facts provided by the student**,
then reviewed by the student. Automatic checks catch missing keys, empty strings and English text copied into
the kk/ru files; meaning and naturalness were checked by reading every page in each language on the
deployed site (see manual tests in §6).
