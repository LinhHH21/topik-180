-- TOPIK 180 Initial Database Schema (Supabase PostgreSQL)
-- Covers: Profiles, 180-Day Curriculum, Vocab, Grammar, Mock Exams, Questions, SRS, Progress & Test Attempts

create extension if not exists "pgcrypto";

-- 1. User profiles & study settings
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  target_level text not null default 'TOPIK_2' check (target_level in ('TOPIK_2', 'TOPIK_3')),
  start_date date not null default current_date,
  daily_new_vocab int not null default 15 check (daily_new_vocab between 5 and 40),
  current_day int not null default 1 check (current_day between 1 and 180),
  streak_count int not null default 0,
  longest_streak int not null default 0,
  last_study_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. 180-day curriculum manifest
create table if not exists public.daily_lessons (
  day_number int primary key check (day_number between 1 and 180),
  phase int not null check (phase in (1, 2, 3)),
  month_number int not null check (month_number between 1 and 6),
  topic_vi text not null,
  topic_ko text not null,
  summary_vi text,
  is_review_day boolean not null default false,
  reading_passage_ko text,
  reading_translation_vi text,
  listening_script_json jsonb default '[]'::jsonb,
  listening_audio_url text,
  writing_prompt_json jsonb
);

-- 3. Vocabulary bank
create table if not exists public.vocab (
  id text primary key,
  day_number int not null references public.daily_lessons(day_number) on delete cascade,
  korean text not null,
  pronunciation text,
  vietnamese text not null,
  pos text not null default 'noun',
  level text not null check (level in ('TOPIK_1', 'TOPIK_2', 'TOPIK_3')),
  example_ko text,
  example_vi text,
  audio_url text
);

-- 4. Grammar bank
create table if not exists public.grammar (
  id text primary key,
  day_number int not null references public.daily_lessons(day_number) on delete cascade,
  pattern text not null,
  meaning_vi text not null,
  conjugation_rules_json jsonb default '[]'::jsonb,
  usage_notes_vi text,
  examples_json jsonb default '[]'::jsonb,
  level text not null check (level in ('TOPIK_1', 'TOPIK_2', 'TOPIK_3'))
);

-- 5. Mock exams metadata
create table if not exists public.mock_exams (
  id text primary key,
  title text not null,
  exam_type text not null check (exam_type in ('TOPIK_I', 'TOPIK_II')),
  duration_minutes int not null,
  unlock_day int not null default 30,
  total_score int not null default 200
);

-- 6. Question bank (daily quiz, weekly review, mock exams)
create table if not exists public.questions (
  id text primary key,
  day_number int references public.daily_lessons(day_number) on delete cascade,
  exam_id text references public.mock_exams(id) on delete cascade,
  skill text not null check (skill in ('vocab', 'grammar', 'listening', 'reading', 'writing')),
  question_type text not null check (question_type in ('mcq', 'fill_blank', 'order', 'dictation', 'essay')),
  prompt text not null,
  options_json jsonb default '[]'::jsonb,
  answer text not null,
  explanation_vi text,
  audio_url text
);

-- 7. Per-user FSRS card state
create table if not exists public.user_srs (
  user_id uuid not null references public.profiles(id) on delete cascade,
  vocab_id text not null references public.vocab(id) on delete cascade,
  state smallint not null default 0,
  stability double precision not null default 0,
  difficulty double precision not null default 0,
  elapsed_days int not null default 0,
  scheduled_days int not null default 0,
  reps int not null default 0,
  lapses int not null default 0,
  due_at timestamptz not null default now(),
  last_review_at timestamptz,
  primary key (user_id, vocab_id)
);

-- 8. Daily checklist progress
create table if not exists public.daily_progress (
  user_id uuid not null references public.profiles(id) on delete cascade,
  day_number int not null references public.daily_lessons(day_number) on delete cascade,
  vocab_done boolean not null default false,
  grammar_done boolean not null default false,
  reading_done boolean not null default false,
  listening_done boolean not null default false,
  speaking_done boolean not null default false,
  writing_done boolean not null default false,
  quiz_score int,
  completed_at timestamptz,
  primary key (user_id, day_number)
);

-- 9. Quiz & mock exam attempts
create table if not exists public.test_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  day_number int references public.daily_lessons(day_number) on delete set null,
  exam_id text references public.mock_exams(id) on delete set null,
  skill_breakdown_json jsonb default '{}'::jsonb,
  score int not null,
  total_questions int not null,
  wrong_question_ids jsonb not null default '[]'::jsonb,
  duration_sec int not null default 0,
  created_at timestamptz not null default now()
);

-- 10. Writing submissions (TOPIK II Q51-53 AI feedback history)
create table if not exists public.writing_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  prompt_id text not null,
  question_number int not null check (question_number in (51, 52, 53)),
  user_text text not null,
  estimated_score int,
  max_score int,
  feedback_json jsonb,
  created_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_vocab_day on public.vocab(day_number);
create index if not exists idx_grammar_day on public.grammar(day_number);
create index if not exists idx_questions_day on public.questions(day_number);
create index if not exists idx_questions_exam on public.questions(exam_id);
create index if not exists idx_user_srs_due on public.user_srs(user_id, due_at);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Row Level Security
alter table public.profiles enable row level security;
alter table public.daily_lessons enable row level security;
alter table public.vocab enable row level security;
alter table public.grammar enable row level security;
alter table public.mock_exams enable row level security;
alter table public.questions enable row level security;
alter table public.user_srs enable row level security;
alter table public.daily_progress enable row level security;
alter table public.test_attempts enable row level security;
alter table public.writing_submissions enable row level security;

-- Public read policies for curriculum content
create policy "Public read daily_lessons" on public.daily_lessons for select using (true);
create policy "Public read vocab" on public.vocab for select using (true);
create policy "Public read grammar" on public.grammar for select using (true);
create policy "Public read mock_exams" on public.mock_exams for select using (true);
create policy "Public read questions" on public.questions for select using (true);

-- User-owned policies
create policy "Own profile read" on public.profiles for select using (auth.uid() = id);
create policy "Own profile update" on public.profiles for update using (auth.uid() = id);

create policy "Own srs all" on public.user_srs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Own progress all" on public.daily_progress for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Own attempts all" on public.test_attempts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Own writing all" on public.writing_submissions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
