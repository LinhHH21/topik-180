# TOPIK 180 — 6-Month Korean Self-Study Web App (TOPIK 2–3)

Personal web application designed to guide a **180-day (6-month)** self-study roadmap from basic Hangul reading to passing **TOPIK Level 2** (guaranteed target) and **TOPIK Level 3** (stretch target).

## Quick Start (Runs Immediately Out-of-the-Box)

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000 in your browser. All progress, FSRS flashcards, mistake bank, and exam history persist automatically in Local-First mode — no external API keys required to start Day 1!

### Personalized study

The [Vietnamese guide to issues #62–81](docs/tickets-62-81.md) walks through each feature. The home screen offers 15, 30 and 60 minute plans, based on recent answers, unresolved mistakes and due cards. The optional placement check at `/placement` suggests a starting lesson. Applying a suggestion preserves recorded progress. The weekly goal counts separate study days in Vietnam from Monday onward.

Use the vocabulary tab for context exercises, grammar for comparisons, writing for translation, and speaking for short role plays. Role plays use scripted lines by default. Enabling AI sends the current conversation to Gemini through the server if configured.

### NAVER Dictionary

On [Dictionary](http://localhost:3000/dictionary), typing filters the local TOPIK index. Press Enter or **Tra NAVER Hàn–Việt** to look up a Korean or Vietnamese term. The same lookup is available on vocabulary cards, grammar patterns, personal words and reading passages. **Mở riêng** opens the search on NAVER in a new tab if the embedded page is unavailable.

The search opens NAVER's Korean–Vietnamese website only on request. It requires an internet connection. TOPIK 180 does not import NAVER definitions or sync a NAVER account. The local study bank and review history stay separate. The automated NAVER tests substitute a local fixture for the remote page.

### Seoul reading room

Open **Thư viện Seoul** at `/library`, then choose Student's Book (`/seoul/1a/read`) or Workbook (`/seoul-workbook/1a/read`). Both textbooks open automatically from the bundled files in `public/books/`; no upload or file selection is needed. These PDF assets are served to visitors with the website. PDF.js requests byte ranges to load the required pages rather than downloading the entire book first. You can still select another PDF from your device; IndexedDB retains that personal replacement without uploading it. localStorage stores the page, bookmarks and notes by PDF fingerprint. Browser storage limits or clearing site data can remove these local records. The original copies in the repository root remain ignored; the served copies in `public/books/` must be included when deploying.

| Book | Supplied source | Bundled asset | PDF pages |
| --- | --- | --- | --- |
| Student's Book | `Seoul sơ cấp 1A.pdf` | `/books/seoul-1a.pdf` | 261 |
| Workbook | `SNU_Korean_1A_Workbook.pdf` | `/books/seoul-1a-workbook.pdf` | 250 |

The reader E2E checks verify both served files against the SHA-256 fingerprints of the supplied originals, and verify that notes, bookmarks and resume positions stay separate between books.

Use the toolbar to zoom, bookmark, or hide the study panel. Enter a PDF page number and press Enter, use the arrow buttons, or share a `#page-27` link. These are PDF page numbers, which can differ from printed numbering. The side panel includes all 88 existing **Student's Book** tracks, playback speed and repeat, plus per-page notes and NAVER lookup. Workbook recordings are not included. On narrow screens the study panel sits below the page.

`pnpm dev` and `pnpm build` prepare the matching local PDF.js worker, fonts, CMaps and WASM assets automatically. No CDN is needed for rendering. Run `pnpm exec playwright test e2e/reader.spec.ts` after a production build to check PDF opening, persistence, navigation, invalid files, audio selection and narrow layouts.

Run `pnpm exec playwright test --config playwright.reader.config.ts` to check the reading room on Chromium, Firefox and WebKit. Personal PDF replacements are stored as bytes and metadata in IndexedDB to support WebKit environments that cannot persist `File` objects directly.

### Seoul 1A listening

Open [Day 1 → Nghe](http://localhost:3000/day/1?tab=listening) or the listening tab of any day. Select a chapter and track, or use **Nghe 1** and **Nghe 2** for the two listening exercises in each numbered chapter. The app remembers the track for each day and counts each correctly answered recording once across the course. These extra questions leave the daily completion rules unchanged.

The player streams the Student’s Book tracks from `public/audio/seoul-1a/02.mp3` through `89.mp3`. The questions and page references are in `src/data/seoul-1a.ts`. The supplied Student’s Book PDF has one extra page before the printed numbering. Workbook references point to related practice because the Workbook uses its own recordings. Both PDFs are available in the Seoul reading room. The chapter panel includes vocabulary, a grammar note and a drill. On HTTPS or localhost, select a recording and use **Tải bài và audio đang chọn** to save a lesson and that recording for offline use. Reopen the saved day URL on the same browser. AI features and online speech synthesis require a connection.

### End-to-end checks

Run the Chromium tests against a fresh production build.

```bash
pnpm exec playwright install chromium
pnpm build
pnpm test:e2e
```

Playwright starts a local server on port 35180. Tests use isolated browser profiles and block external HTTPS requests and TTS. The offline test allows the service worker and verifies audio range requests, playback and flashcard progress after disconnecting. They cover local progress, resuming flashcards, daily quizzes, weekly reviews, Vietnam calendar boundaries, recommendations, timed exams, backups and narrow layouts.

The Study E2E GitHub Actions workflow (`.github/workflows/e2e.yml`) is disabled in the repository settings, so nothing runs automatically on pull requests or pushes. Run the suite locally before merging: Chromium runs the full suite, while Firefox and WebKit also check for uncaught errors and horizontal overflow at 320 px. Install the two extra browsers with `pnpm exec playwright install firefox webkit`, then run `pnpm exec playwright test e2e/regression.spec.ts --grep "mobile hydration" --browser=firefox` after building. Repeat with `--browser=webkit` in place of `--browser=firefox`. To turn the workflow back on, run `gh workflow enable "Study E2E"`. Pushes to `main` still deploy through Vercel.

### Long practice papers

The two long papers use the listening and reading question counts from the [NIIED TOPIK PBT format](https://www.niied.go.kr/web/niied/contents/niied_topik). TOPIK I has 30 listening and 40 reading questions over 100 minutes. TOPIK II practice has 50 listening and 50 reading questions over 130 minutes. Each paper uses one shared timer and awards up to 100 points per skill. These practice sets mix new exercises with review material. The two listening and reading papers do not predict an official exam grade. A separate **Thi đủ ba kỹ năng** mode pairs the long TOPIK II paper with four writing tasks (51–54) under one 180-minute timer. Listening and reading are scored out of 200. Learners can enter teacher or self-assessed marks for each writing task after submission. A practice total out of 300 is shown only once all answered tasks have marks. These marks do not influence readiness. The most recent complete-paper writing submission is accessible from the exam list while the attempt remains in history.

### Optional Cloud Sync & Gemini AI Writing Grader
Copy `.env.example` to `.env.local` and optionally fill in:
- `NEXT_PUBLIC_SUPABASE_URL` & `NEXT_PUBLIC_SUPABASE_ANON_KEY` (run `supabase/migrations/001_initial_schema.sql` in Supabase SQL Editor for cross-device sync + Auth)
- `GEMINI_API_KEY` (enables Gemini feedback for TOPIK II Writing Q51–54 and optional AI role play. The local writing checker only checks form and does not assign proficiency levels)

## Implemented Features (All 5 Milestones)
- **M1 — Foundation & Roadmap:** Next.js 15 App Router + Tailwind CSS + Supabase PostgreSQL schema/RLS + Study Settings + 180-Day Roadmap Dashboard (`/`, `/roadmap`, `/settings`).
- **M2 — Daily Learning Loop:** FSRS Spaced Repetition Flashcards (`ts-fsrs`) with Korean audio + keyboard shortcuts (`Space`, `1–4`), Grammar Lessons with conjugation tables & drills, Daily Quiz (80% pass gate), consecutive study days tracked in Hanoi time, Python `edge-tts` & KRDict pipeline scripts (`scripts/`).
- **M3 — 4-Skill Engine:** Listening player (`0.75x`–`1.15x`, 2× TOPIK play, Dictation checker), Interactive Reading with Click-to-Lookup vocabulary popup, Speaking Shadowing (`Web Speech API ko-KR`), Weekly Review Tests (Day 7, 14, ...) & Mistake Bank (`/mistakes`).
- **M4 — TOPIK 3 & Exam Mastery:** Korean Writing drills with 2-bulsik keyboard guide, TOPIK II Writing Studio for Q51–54 with 원고지 character counter and AI feedback or local form checks (`/writing`, `/api/ai/grade-writing`), Full Timed TOPIK I & TOPIK II Mock Exam Simulator (`/mock-exams`).
- **M5 — Analytics & PWA:** Learning Analytics Dashboard (`/analytics`) with 90-day Activity Heatmap, 5-Skill Accuracy Breakdown, 7-day SRS Forecast, TOPIK 2/3 Readiness Predictor, PWA manifest (`public/manifest.json`), and Browser Study Reminders.

## Documentation & Project Board
- [Performance checks and opt-in metrics](docs/performance.md)
- [GitHub Project Kanban Board](https://github.com/users/LinhHH21/projects/2)
- [180-Day Curriculum & Engineering Roadmap](docs/ROADMAP.md)
- [Database Schema & Data Pipeline Spec](docs/DATA_SCHEMA.md)
