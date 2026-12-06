# T2 — Content, privacy and ethics

## 1. Content inventory (all three languages)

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

**Photographs:** none are published (decision: no private photos means no need for an authenticated area).
**Certificates / documents:** none are published.
**External items:** only links to the student's own public profiles and the public source repository. No third-party images, logos or texts are copied.

## 2. Classification of personal details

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
| Photos of the student or of other people | Omitted | Not needed; avoids consent and copyright questions |
| Names of teammates (Databridge) or teachers | Omitted | Other people's data — no permission requested, so not published |
| Brickly prototype URL and source code | Private | Product is in development; link shared on request only |
| Hosting, GitHub and e-mail account passwords | Private | Never stored in the repository or in submissions |

**Other people:** the site mentions no other person by name and shows no photos of other people, so no permission was needed. The Databridge project is described as a *team project* without claiming the whole result.

## 3. Privacy and ethical risk assessment

| Risk | What could go wrong | Likelihood | Impact | Controls applied |
|------|--------------------|-----------|--------|------------------|
| Oversharing | Publishing phone, address, grades, ID or family details that can be misused (doxxing, social engineering) | Medium | High | Classification table above; no phone/address/grades/photos; automated test fails the build if a phone-number-like pattern appears in the output |
| Copyright | Using photos, icons, fonts or texts from the internet without licence | Low | Medium | No third-party assets; icons and favicon are original SVG; system fonts only; MIT licence for code, © for personal content |
| False claims | AI writing achievements or skills that are not true ("award-winning", invented certificates, inflated roles) | High | High | All facts given by the student; achievements are modest and verifiable; roles stated only where known; agentic review asked to flag unverifiable claims; placeholder/fabrication word check in tests |
| Bias in generated text | AI text that is boastful, gendered, culturally inappropriate, or weaker in Kazakh than in English | Medium | Medium | Student reviewed all three languages; same structure and terminology across languages; neutral professional tone; no comparisons with other people |
| Account security | Hosting, GitHub or e-mail account taken over → site defaced or used for phishing | Medium | High | Unique strong passwords + 2FA on GitHub and e-mail; no credentials in repository or in submission; no login on the site, so no user passwords to leak |
| Third-party tracking | Visitors tracked by analytics, fonts or CDNs | Low | Medium | No external requests at all; CSP `default-src 'self'` |
| Spam / data collection via contact form | Stored messages leaking, spam bots | Low | Low | Form stores and sends nothing; it only opens the visitor's own mail app |

## 4. Contact method
The Contact page offers LinkedIn, GitHub, Telegram (`@Daniyar1w`) and a contact e-mail. The form prepares a
`mailto:` message and does not collect or store visitor data. No phone number or address is exposed.
