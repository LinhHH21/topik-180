# TOPIK 180 — 6-Month Korean Self-Study Web App (TOPIK 2–3)

Personal web application designed to guide a **180-day (6-month)** self-study roadmap from basic Hangul reading to passing **TOPIK Level 2** (guaranteed target) and **TOPIK Level 3** (stretch target).

## Core Features
- **180-Day Structured Roadmap:** Daily checklist combining Vocabulary, Grammar, 4-Skill Practice, and Daily Tests.
- **Spaced Repetition (SRS):** FSRS/SM-2 flashcard engine with native-sounding Korean TTS audio (`edge-tts`) and pronunciation/batchim notes.
- **4-Skill Practice Engine:**
  - **Listening (듣기):** Speed control (`0.8x` / `1.0x`), TOPIK-style MCQ, and Dictation mode.
  - **Reading (읽기):** Interactive passages with click-to-lookup vocabulary popup and comprehension quizzes.
  - **Writing (쓰기):** Sentence building, VI → KO translation, and **AI-graded TOPIK II Writing (Questions 51, 52, 53)**.
  - **Speaking (말하기):** Shadowing practice with `Web Speech API` (`ko-KR`) check.
- **Daily & Periodic Testing:**
  - Daily Quiz (≥ 80% pass gate to maintain streak and unlock next day).
  - Weekly Review Tests (every 7th day) & Mistake Review Bank.
  - Full Timed Mock Exam Simulator (TOPIK I & TOPIK II official formats).

## Tech Stack
- **Frontend:** Next.js 15 (App Router), TypeScript, Tailwind CSS, shadcn/ui
- **Backend & Database:** Supabase (PostgreSQL, Auth, Storage)
- **SRS Algorithm:** `ts-fsrs`
- **Data & Audio Pipeline:** Python (`edge-tts`, `pandas`, KRDict Open API / NIKL wordlists)
- **AI Writing Grader:** Gemini API
- **Deployment:** Vercel

## Documentation
- [180-Day Curriculum & Engineering Roadmap](docs/ROADMAP.md)
- [Database Schema & Data Pipeline Spec](docs/DATA_SCHEMA.md)
- [Project Milestones](../../milestones) & [Task Tickets (Issues)](../../issues)

## Development Strategy (Anti-Procrastination Rule)
Build **M1 + M2 (MVP + Month 1 Data)** first and immediately begin studying **Day 1** while iteratively shipping **M3–M5**.
