# TOPIK 180 — 6-Month Korean Self-Study Web App (TOPIK 2–3)

Personal web application designed to guide a **180-day (6-month)** self-study roadmap from basic Hangul reading to passing **TOPIK Level 2** (guaranteed target) and **TOPIK Level 3** (stretch target).

## Quick Start (Runs Immediately Out-of-the-Box)

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000 in your browser. All progress, FSRS flashcards, mistake bank, and exam history persist automatically in Local-First mode — no external API keys required to start Day 1!

### End-to-end checks

Run the Chromium tests against a fresh production build.

```bash
pnpm exec playwright install chromium
pnpm build
pnpm test:e2e
```

Playwright starts a local server on port 35180. Tests use isolated browser profiles and block external HTTPS requests and TTS. They cover local progress, daily quizzes, weekly reviews, timed exams, backups and narrow layouts.

### Optional Cloud Sync & Gemini AI Writing Grader
Copy `.env.example` to `.env.local` and optionally fill in:
- `NEXT_PUBLIC_SUPABASE_URL` & `NEXT_PUBLIC_SUPABASE_ANON_KEY` (run `supabase/migrations/001_initial_schema.sql` in Supabase SQL Editor for cross-device sync + Auth)
- `GEMINI_API_KEY` (enables Gemini AI grading for TOPIK II Writing Q51–53; automatically falls back to the built-in TOPIK II rubric grader when unset)

## Implemented Features (All 5 Milestones)
- **M1 — Foundation & Roadmap:** Next.js 15 App Router + Tailwind CSS + Supabase PostgreSQL schema/RLS + Study Settings + 180-Day Roadmap Dashboard (`/`, `/roadmap`, `/settings`).
- **M2 — Daily Learning Loop:** FSRS Spaced Repetition Flashcards (`ts-fsrs`) with Korean audio + keyboard shortcuts (`Space`, `1–4`), Grammar Lessons with conjugation tables & drills, Daily Quiz (80% pass gate + Hanoi streak), Python `edge-tts` & KRDict pipeline scripts (`scripts/`).
- **M3 — 4-Skill Engine:** Listening player (`0.75x`–`1.15x`, 2× TOPIK play, Dictation checker), Interactive Reading with Click-to-Lookup vocabulary popup, Speaking Shadowing (`Web Speech API ko-KR`), Weekly Review Tests (Day 7, 14, ...) & Mistake Bank (`/mistakes`).
- **M4 — TOPIK 3 & Exam Mastery:** Korean Writing drills with 2-bulsik keyboard guide, TOPIK II Writing Studio for Q51–53 with 원고지 character counter & AI/Rubric Grader (`/writing`, `/api/ai/grade-writing`), Full Timed TOPIK I & TOPIK II Mock Exam Simulator (`/mock-exams`).
- **M5 — Analytics & PWA:** Learning Analytics Dashboard (`/analytics`) with 90-day Activity Heatmap, 5-Skill Accuracy Breakdown, 7-day SRS Forecast, TOPIK 2/3 Readiness Predictor, PWA manifest (`public/manifest.json`), and Browser Study Reminders.

## Documentation & Project Board
- [GitHub Project Kanban Board](https://github.com/users/LinhHH21/projects/2)
- [180-Day Curriculum & Engineering Roadmap](docs/ROADMAP.md)
- [Database Schema & Data Pipeline Spec](docs/DATA_SCHEMA.md)
