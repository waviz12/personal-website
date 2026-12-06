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
| Photos of the student (C14, C15) | Public | Chosen by the student |
| Photos that also show other people (C16 training partner, C17 friend) | Public, with consent | Published at the student's request; the student is responsible for the consent of the people shown (brief: "obtain permission before publishing … photographs about another person"). The people are not named. |
| Group photo from a meetup | Omitted | Too many other people; no permission |
| Names of teammates (Databridge) or teachers | Omitted | Other people's data — no permission requested, so not published |
| Brickly prototype URL and source code | Private | Product is in development; link shared on request only |
| Hosting, GitHub and e-mail account passwords | Private | Never stored in the repository or in submissions |

**Other people:** the site names no other person. Two photos show other people (C16, C17); they are published only with their consent, without names, and can be removed on request. The Databridge project is described as a *team project* without claiming the whole result.

## 3. Privacy and ethical risk assessment

| Risk | What could go wrong | Likelihood | Impact | Controls applied |
|------|--------------------|-----------|--------|------------------|
| Oversharing | Publishing phone, address, grades, ID or family details that can be misused (doxxing, social engineering); photo metadata revealing location; photos revealing a regular training place | Medium | High | Classification table above; no phone/address/grades; photo metadata stripped; no home or campus photos; automated test fails the build if a phone-number-like pattern appears in the output |
| Copyright | Using photos, icons, fonts or texts from the internet without licence | Low | Medium | Only the student's own photos; icons and favicon are original SVG; system fonts only; MIT licence for code, © for personal content |
| False claims | AI writing achievements or skills that are not true ("award-winning", invented certificates, inflated roles) | High | High | All facts given by the student; achievements are modest and verifiable; roles stated only where known; agentic review asked to flag unverifiable claims; placeholder/fabrication word check in tests |
| Bias in generated text | AI text that is boastful, gendered, culturally inappropriate, or weaker in Kazakh than in English | Medium | Medium | Student reviewed all three languages; same structure and terminology across languages; neutral professional tone; no comparisons with other people |
| Account security | Hosting, GitHub or e-mail account taken over → site defaced or used for phishing | Medium | High | Unique strong passwords + 2FA on GitHub and e-mail; no credentials in repository or in submission; no login on the site, so no user passwords to leak |
| Third-party tracking | Visitors tracked by analytics, fonts or CDNs | Low | Medium | No external requests at all; CSP `default-src 'self'` |
| Spam / data collection via contact form | Stored messages leaking, spam bots | Low | Low | Form stores and sends nothing; it only opens the visitor's own mail app |

## 4. Contact method
The Contact page offers LinkedIn, GitHub, Telegram (`@Daniyar1w`) and a contact e-mail. The form prepares a
`mailto:` message and does not collect or store visitor data. No phone number or address is exposed.
