# T5 — Three-language experience

## 1. Coverage
| What | kk | ru | en | How it is guaranteed |
|------|----|----|----|----------------------|
| All essential content (7 pages) | ✔ | ✔ | ✔ | One JSON file per language; the build fails if the key structure differs |
| Navigation labels, menu button, skip link | ✔ | ✔ | ✔ | `ui` and `nav` keys |
| Buttons and form labels | ✔ | ✔ | ✔ | `pages.contact.form` |
| Validation and success messages | ✔ | ✔ | ✔ | `pages.contact.form.errors`, `success` — passed to the script through `data-` attributes |
| Page metadata: `<title>`, `<meta name="description">`, `lang`, `og:locale` | ✔ | ✔ | ✔ | Generated per language at build time |
| 404 page | ✔ | ✔ | ✔ | One page with three language blocks (`<span lang>` / `<p lang>`) |
| Root language chooser | ✔ | ✔ | ✔ | Three buttons, each labelled in its own language |

## 2. Switching without getting lost
- The header of **every** page contains the switcher **Қазақша · Русский · English**.
- Each link opens the **same page** in the other language (`/kk/projects.html` ⇄ `/ru/projects.html` ⇄ `/en/projects.html`); the current language is marked with `aria-current="true"`.
- Each link carries `lang` and `hreflang`, so a screen reader pronounces "Қазақша" in Kazakh.
- The choice is remembered in `localStorage`; the root `/` sends returning visitors to their language.

## 3. Declaring language and encoding
- `<html lang="kk|ru|en">` on every page; `<meta charset="utf-8">` is the first element of `<head>`.
- `.htaccess` sets `AddDefaultCharset UTF-8`, so the server header also says UTF-8.
- Kazakh-specific letters (ә ғ қ ң ө ұ ү һ і) are used in the Kazakh pages and are checked by a test; they are displayed with system fonts that include Cyrillic Extended.

## 4. Consistency rules used while translating
- Same structure and the same number of items in every language (checked by test).
- Consistent names: KBTU / КБТУ / ҚБТУ; "Information Systems" / «Информационные системы» / «Ақпараттық жүйелер»; product and tool names (Brickly, Databridge, Smart Campus, Next.js, Angular…) are not translated.
- Course titles that are officially taught in English keep the English name in brackets in kk/ru (e.g. «Бағдарламалық инженерия (Software Engineering)»).
- Tone: neutral and professional, first person, no exaggerated claims in any language.

## 5. Translation review
The wording in all three languages was drafted with the AI assistant **from facts provided by the student**,
then reviewed by the student. Automatic checks catch missing keys, empty strings and English text copied into
the kk/ru files; meaning and naturalness were checked by reading every page in each language on the
deployed site (see manual tests in §6).
