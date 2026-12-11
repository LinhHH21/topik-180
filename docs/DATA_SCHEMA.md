# Database Schema & Data Pipeline Specification

## 1. Core PostgreSQL Tables (Supabase)

```sql
-- User profile & study configuration
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  target_level text check (target_level in ('TOPIK_2', 'TOPIK_3')) default 'TOPIK_2',
  start_date date default current_date,
  current_day int default 1,
  streak_count int default 0,
  last_study_date date,
  created_at timestamptz default now()
);

-- 180-day curriculum manifest
create table daily_lessons (
  day_number int primary key check (day_number between 1 and 180),
  phase int check (phase in (1, 2, 3)) not null,
  topic_vi text not null,
  topic_ko text not null,
  is_review_day boolean default false,
  reading_passage_ko text,
  reading_translation_vi text,
  listening_script_json jsonb, -- [{ speaker: "A"|"B", ko: "...", vi: "..." }]
  listening_audio_url text,
  writing_prompt_json jsonb    -- { type, instruction_vi, reference_ko, rubric }
);

-- Normalized vocabulary bank
create table vocab (
  id uuid primary key default gen_random_uuid(),
  day_number int references daily_lessons(day_number),
  korean text not null,
  pronunciation text,
  vietnamese text not null,
  pos text, -- noun, verb, adj, adv, etc.
  level text check (level in ('TOPIK_1', 'TOPIK_2', 'TOPIK_3')) not null,
  example_ko text,
  example_vi text,
  audio_url text
);

-- Normalized grammar bank
create table grammar (
  id uuid primary key default gen_random_uuid(),
  day_number int references daily_lessons(day_number),
  pattern text not null,
  meaning_vi text not null,
  conjugation_rules_json jsonb,
  usage_notes_vi text,
  examples_json jsonb, -- [{ ko: "...", vi: "..." }]
  level text check (level in ('TOPIK_1', 'TOPIK_2', 'TOPIK_3')) not null
);

-- Mock exams metadata
create table mock_exams (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  exam_type text check (exam_type in ('TOPIK_I', 'TOPIK_II')) not null,
  duration_minutes int not null,
  unlock_day int
);

-- Question bank (daily quizzes, weekly reviews, mock exams)
create table questions (
  id uuid primary key default gen_random_uuid(),
  day_number int references daily_lessons(day_number),
  exam_id uuid references mock_exams(id),
  skill text check (skill in ('vocab', 'grammar', 'listening', 'reading', 'writing')) not null,
  question_type text check (question_type in ('mcq', 'fill_blank', 'order', 'dictation', 'essay')) not null,
  prompt text not null,
  options_json jsonb,
  answer text not null,
  explanation_vi text,
  audio_url text
);

-- Per-user SRS card state (FSRS compatible)
create table user_srs (
  user_id uuid references profiles(id) on delete cascade,
  vocab_id uuid references vocab(id) on delete cascade,
  state smallint default 0,
  stability double precision default 0,
  difficulty double precision default 0,
  reps int default 0,
  lapses int default 0,
  due_at timestamptz default now(),
  last_review_at timestamptz,
  primary key (user_id, vocab_id)
);

-- Daily completion checklist
create table daily_progress (
  user_id uuid references profiles(id) on delete cascade,
  day_number int references daily_lessons(day_number),
  vocab_done boolean default false,
  grammar_done boolean default false,
  skills_done boolean default false,
  quiz_score int,
  completed_at timestamptz,
  primary key (user_id, day_number)
);

-- Quiz & mock exam attempt logs
create table test_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  day_number int references daily_lessons(day_number),
  exam_id uuid references mock_exams(id),
  score int not null,
  total_questions int not null,
  wrong_question_ids jsonb default '[]'::jsonb,
  duration_sec int,
  created_at timestamptz default now()
);
```

## 2. Data Ingestion Pipeline Flow

```text
[Raw CSV: NIKL / KRDict Vocab + Syllabus Grammar]
        │
        ▼ (scripts/enrich_lessons.py)
[Structured JSON per Day (day_001.json ... day_180.json)]
        │
        ▼ (scripts/generate_audio.py using edge-tts)
[MP3 Audio Files: vocab/*.mp3 & dialogues/*.mp3]
        │
        ▼ (scripts/seed_supabase.py)
[Supabase PostgreSQL + Supabase Storage]
```
