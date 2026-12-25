"use client";

import Link from "next/link";
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  FileCheck2,
  Flame,
  Headphones,
  Layers,
  PenTool,
  RotateCcw,
  Sparkles,
  Trophy,
} from "lucide-react";
import { sessionPlan, weeklyDays, recommendation } from "@/lib/session-plan";
import { studyPlan } from "@/lib/study-plan";
import { useStore } from "@/lib/store";
import type { DailyLesson } from "@/types/curriculum";

type LessonSummary = Pick<DailyLesson,
  "dayNumber" | "phase" | "monthNumber" | "topicVi" | "topicKo" | "summaryVi"
> & { vocabIds: string[]; grammarCount: number };

export default function HomeDashboard({ lessons }: { lessons: LessonSummary[] }) {
  const {
    state,
    hydrated,
    updateSettings,
    supabaseEnabled,
    userEmail,
    dueSrsIds,
    unresolvedMistakesCount,
    completedDaysCount,
    currentStreak,
    today,
  } = useStore();

  const currentDay = state.settings.currentDay;
  const lesson = lessons[Math.max(1, Math.min(lessons.length, Math.floor(currentDay))) - 1];
  const dayProg = state.progress[currentDay];
  const position = state.positions?.[currentDay];
  const studied = lesson.vocabIds.filter((id) => state.srs[id]?.reps > 0).length;
  const skills = [
    ["listening", dayProg?.listeningDone],
    ["reading", dayProg?.readingDone],
    ["speaking", dayProg?.speakingDone],
    ["writing", dayProg?.writingDone],
  ] as const;
  const nextSkill = skills.find(([, done]) => !done)?.[0];
  const sections = [
    ["vocab", studied === lesson.vocabIds.length],
    ["grammar", dayProg?.grammarDone],
    ...skills,
    ["quiz", dayProg?.completedAt],
  ] as const;
  const resume =
    sections.find(([tab, done]) => tab === position?.tab && !done) ?? sections.find(([, done]) => !done);
  const resumeTabLabel: Record<string, string> = {
    vocab: "Từ vựng",
    grammar: "Ngữ pháp",
    listening: "Nghe",
    reading: "Đọc",
    speaking: "Nói",
    writing: "Viết",
    quiz: "Kiểm tra cuối ngày",
  };
  // The flashcard deck remembers its chunk and card; show which card "Học tiếp" reopens.
  const vocabCount = lesson.vocabIds.length;
  const resumeCard =
    resume?.[0] === "vocab" && position?.tab === "vocab" && typeof position.index === "number"
      ? position.index + (position.chunk === "part2" && vocabCount > 8 ? Math.ceil(vocabCount / 2) : 0) + 1
      : null;
  const resumeDetail = resume
    ? resumeTabLabel[resume[0]] + (resumeCard ? ` · thẻ ${Math.min(resumeCard, vocabCount)}/${vocabCount}` : "")
    : "";
  const cards = Object.values(state.srs).filter(card => !card.vocabId.startsWith("grammar:"));
  const learnedVocabCount = cards.filter((card) => card.reps > 0).length;
  const newWordsToday = cards.filter((card) => card.firstReviewedOn === today).length;
  const plan = hydrated ? studyPlan(state.settings.startDate, today, completedDaysCount) : null;

  const budget = state.settings.sessionMinutes ?? 30;
  const tasks = sessionPlan(state, dueSrsIds.length, lesson.vocabIds.length - studied, budget);
  const tip = recommendation(state);
  const week = hydrated ? weeklyDays(state, today) : 0;
  const progress = Math.round((completedDaysCount / 180) * 100);
  const badges = [
    [Object.keys(state.studyDates).length > 0, "Bước đầu"],
    [state.settings.longestStreak >= 7, "7 ngày liên tiếp"],
    [learnedVocabCount >= 100, "100 thẻ"],
    [completedDaysCount >= 30, "30 bài"],
    [week >= 5, "Chăm chỉ tuần này"],
  ] as const;
  const phaseLabel =
    lesson.phase === 1
      ? "Chặng 1 • Nền tảng & TOPIK 1"
      : lesson.phase === 2
        ? "Chặng 2 • Sơ cấp 2 & Luyện TOPIK 2"
        : "Chặng 3 • Trung cấp & Bứt phá TOPIK 3";

  const steps = [
    {
      key: "vocab",
      label: `1. Từ vựng SRS (${studied}/${lesson.vocabIds.length} thẻ)`,
      done: studied === lesson.vocabIds.length,
      href: `/day/${currentDay}?tab=vocab`,
      icon: Layers,
    },
    {
      key: "grammar",
      label: `2. Ngữ pháp & Bài tập chia đuôi (${lesson.grammarCount} mẫu câu)`,
      done: Boolean(dayProg?.grammarDone),
      href: `/day/${currentDay}?tab=grammar`,
      icon: BookOpen,
    },
    {
      key: "skills",
      label: "3. Luyện 4 kỹ năng (Nghe • Đọc • Nói • Viết)",
      done: !nextSkill,
      href: `/day/${currentDay}?tab=${nextSkill ?? "listening"}`,
      icon: Headphones,
    },
    {
      key: "quiz",
      label:
        currentDay === 180
          ? "4. Kiểm tra cuối lộ trình (Đạt ≥ 80%)"
          : `4. Kiểm tra cuối ngày (Đạt ≥ 80% để mở Ngày ${currentDay + 1})`,
      done: Boolean(dayProg?.completedAt),
      href: `/day/${currentDay}?tab=quiz`,
      icon: Trophy,
    },
  ];

  const completedStepsCount = steps.filter((s) => s.done).length;

  return (
    <div className="space-y-6">
      <Link href="/library" className="flex items-center justify-between gap-4 rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-4 transition hover:bg-emerald-500/10">
        <span className="flex items-center gap-3"><BookOpen className="size-6 shrink-0 text-emerald-400" /><span><strong className="block text-sm text-emerald-200">Phòng đọc Seoul 1A</strong><span className="mt-1 block text-xs text-slate-400">Mở giáo trình, nghe audio và ghi chú cạnh trang sách.</span></span></span><ArrowRight className="size-5 shrink-0 text-emerald-400" />
      </Link>
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xl font-bold text-white break-words min-w-0">
            {state.settings.displayName && state.settings.displayName !== "Học viên TOPIK"
              ? "Chào " + state.settings.displayName + "!"
              : "Chào bạn!"}
          </p>
          <span className="inline-flex items-center gap-1 shrink-0 text-amber-300 text-sm font-bold">
            <Flame className="size-4" />
            {currentStreak} ngày
          </span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-slate-300">Hôm nay bạn có bao nhiêu thời gian?</p>
          <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-900 p-1 w-full sm:w-auto">
            {([15, 30, 60] as const).map((value) => (
              <button
                key={value}
                aria-pressed={value === budget}
                disabled={!hydrated}
                onClick={() => updateSettings({ sessionMinutes: value })}
                className={
                  "px-4 py-2 rounded-lg text-sm font-semibold " +
                  (value === budget ? "bg-indigo-600 text-white" : "text-slate-300 hover:bg-slate-800")
                }
              >
                {value} phút
              </button>
            ))}
          </div>
        </div>
      </section>
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-indigo-950/80 via-slate-900 to-slate-900 p-4 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-2xl flex-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              <Sparkles className="w-3.5 h-3.5" />
              {phaseLabel} • Tháng {lesson.monthNumber}/6
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Ngày {lesson.dayNumber} / 180: <span className="text-indigo-300">{lesson.topicVi}</span>
            </h1>
            <Link href="/roadmap?view=syllabus" className="text-sm text-sky-300">Giáo trình đồng hành · {{ thth: "Tổng Hợp 1–3", yonsei: "Yonsei 1–3", seoul: "Seoul 1A–3B" }[state.settings.textbookTrack ?? "thth"]}</Link>
            <p lang="ko" className="korean-text text-base text-sky-300/90 font-medium">{lesson.topicKo}</p>
            <p className="text-sm text-slate-300">{lesson.summaryVi}</p>
            <div className="flex justify-between text-xs text-slate-300 pt-1">
              <span>Đã qua {completedDaysCount}/180 bài</span>
              <span>{progress}%</span>
            </div>
            <div
              role="progressbar"
              aria-label="Tiến độ lộ trình"
              aria-valuenow={completedDaysCount}
              aria-valuemax={180}
              className="h-2 rounded-full bg-slate-800 overflow-hidden"
            >
              <div
                className="h-full bg-gradient-to-r from-indigo-400 to-cyan-300"
                style={{ width: (completedDaysCount / 180) * 100 + "%" }}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2 shrink-0">
            <Link
              prefetch={false}
              href={resume ? `/day/${currentDay}?tab=${resume[0]}` : "/analytics"}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-lg shadow-indigo-600/25 transition"
            >
              {!resume
                ? "Xem kết quả học tập"
                : position || studied || completedStepsCount
                  ? "Học tiếp: " + resumeDetail
                  : "Bắt đầu học Ngày " + currentDay}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              prefetch={false}
              href="/roadmap"
              className="hidden sm:inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-200 text-sm font-medium border border-slate-700 transition"
            >
              Xem lộ trình 180 ngày
            </Link>
            <Link
              href="/hangul"
              className="hidden sm:inline-flex items-center justify-center gap-2 px-5 py-2 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 text-sky-200 text-xs font-semibold border border-sky-500/35 transition"
            >
              <BookMarked className="w-3.5 h-3.5" /> Cẩm nang Hangul &amp; 7 Quy tắc
            </Link>
          </div>
        </div>

        <div className="mt-5 space-y-2 border-t border-white/10 pt-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-bold text-white">Phiên học hôm nay</h2>
            <span className="text-xs text-sky-200">
              Khoảng {tasks.reduce((n, t) => n + t.minutes, 0)} phút
            </span>
          </div>
          {tasks.map((task, i) => (
            <Link
              key={task.href}
              prefetch={false}
              href={task.href}
              className="flex items-center justify-between gap-2 p-3 rounded-xl bg-slate-950/60 text-sm hover:bg-indigo-950"
            >
              <span>
                <span className="text-sky-300 mr-2">{i + 1}.</span>
                {task.label}
              </span>
              <span className="text-slate-300 shrink-0 text-xs">{task.minutes} phút →</span>
            </Link>
          ))}
          {!tasks.length && (
            <Link href="/mock-exams" className="text-emerald-300">
              Đã xong các phần hôm nay. Thử sức với đề thi →
            </Link>
          )}
          {tip && (
            <Link prefetch={false} href={tip.href} className="block text-sm text-amber-200 pt-2">
              Nên ôn · {tip.label} · Luyện ngay →
            </Link>
          )}
          {!state.attempts.length && (
            <Link href="/placement" className="block text-sm text-sky-300 pt-2">
              Đã học tiếng Hàn? Kiểm tra đầu vào →
            </Link>
          )}
        </div>
        <nav className="flex gap-4 text-xs text-sky-300 mt-4 sm:hidden">
          <Link prefetch={false} href="/roadmap">Lộ trình 180 ngày →</Link>
          <Link href="/hangul">Cẩm nang Hangul →</Link>
        </nav>
        {/* Today's Checklist */}
        <div className="mt-6 pt-6 border-t border-slate-800/80">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-3">
            <span className="font-semibold uppercase tracking-wider text-slate-300">
              Checklist hoàn thành Ngày {currentDay}
            </span>
            <span>{completedStepsCount}/4 hạng mục</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {steps.map((step) => {
              const Icon = step.icon;
              return (
                <Link
                  key={step.key}
                  prefetch={false}
                  href={step.href}
                  className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950/60 hover:bg-slate-900 border border-slate-800 hover:border-indigo-500/40 transition group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {step.done ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-600 group-hover:text-indigo-400 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <div
                        className={`text-sm font-medium ${
                          step.done ? "text-emerald-300 line-through" : "text-slate-100"
                        }`}
                      >
                        {step.label}
                      </div>
                    </div>
                  </div>
                  <Icon className="w-4 h-4 text-slate-500 group-hover:text-indigo-400 shrink-0 ml-2" />
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      <section className="rounded-2xl border border-slate-800 p-4 bg-slate-900/70 space-y-3">
        <div className="flex justify-between items-center gap-2">
          <h2 className="font-semibold text-white">Nhiệm vụ tuần này</h2>
          <span className="text-sm text-emerald-300">
            {week >= 5 ? "Đã đạt · " : ""}
            {Math.min(week, 5)}/5 ngày học
          </span>
        </div>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <div
              key={n}
              className={"h-1.5 flex-1 rounded " + (week >= n ? "bg-emerald-400" : "bg-slate-700")}
            />
          ))}
        </div>
        <div className="flex gap-2 flex-wrap">
          {badges.map(([earned, name]) => (
            <span
              key={name}
              className={
                "inline-flex gap-1 items-center rounded-lg px-2 py-1.5 text-xs " +
                (earned ? "bg-amber-400/10 text-amber-200" : "bg-slate-800 text-slate-400")
              }
            >
              <Trophy className="size-3" />
              {earned ? "✓ " : ""}
              {name}
            </span>
          ))}
        </div>
        <Link href="/placement" className="inline-block text-xs text-sky-300">
          Kiểm tra lại trình độ →
        </Link>
      </section>
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-4">
          <div className="flex items-center gap-2 text-xs text-amber-400 font-medium">
            <Flame className="w-4 h-4" /> Chuỗi học liên tiếp
          </div>
          <div className="mt-2 text-2xl font-bold text-white">
            {currentStreak} <span className="text-sm font-normal text-slate-400">ngày</span>
          </div>
          <div className="text-xs text-slate-400 mt-1">Kỷ lục: {state.settings.longestStreak} ngày</div>
        </div>

        <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-4">
          <div className="flex items-center gap-2 text-xs text-sky-400 font-medium">
            <RotateCcw className="w-4 h-4" /> Thẻ SRS đến hạn ôn
          </div>
          <div className="mt-2 text-2xl font-bold text-white">{dueSrsIds.length}</div>
          <p className="mt-1 text-xs text-slate-300">
            Từ mới hôm nay {newWordsToday}/{state.settings.dailyNewVocab} · Mục tiêu cá nhân
          </p>
          <Link
            prefetch={false}
            href="/review"
            className="text-xs text-indigo-400 hover:text-indigo-300 mt-1 inline-block"
          >
            Đã học tổng {learnedVocabCount} từ →
          </Link>
        </div>

        <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-4">
          <div className="flex items-center gap-2 text-xs text-emerald-400 font-medium">
            <Clock className="w-4 h-4" /> Lịch 180 ngày
          </div>
          <div className="mt-2 text-2xl font-bold text-white">
            {plan?.days ?? "—"}{" "}
            <span className="text-sm font-normal text-slate-400">
              ngày · {180 - completedDaysCount} bài còn lại
            </span>
          </div>
          <div className="text-xs text-slate-400 mt-1">
            {plan
              ? `Đích ${plan.deadline} · ${state.settings.targetLevel.replace("_", " ")}`
              : hydrated
                ? "Kiểm tra ngày bắt đầu trong Cài đặt."
                : "Đang tải lịch học…"}
          </div>
          <p className="mt-2 text-xs text-slate-300">{plan?.guidance}</p>
        </div>

        <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-4">
          <div className="flex items-center gap-2 text-xs text-rose-400 font-medium">
            <Trophy className="w-4 h-4" /> Lỗi sai cần xử lý
          </div>
          <div className="mt-2 text-2xl font-bold text-white">{unresolvedMistakesCount}</div>
          <Link href="/mistakes" className="text-xs text-rose-300 hover:text-rose-200 mt-1 inline-block">
            Mở Sổ tay lỗi sai →
          </Link>
        </div>
      </div>

      {/* Quick Cloud Login prompt when signed out */}
      {hydrated && supabaseEnabled && !userEmail && (
        <Link
          href="/settings#cloud-sync"
          className="flex items-center justify-between gap-3 rounded-2xl bg-sky-950/50 hover:bg-sky-950/70 border border-sky-500/40 px-4 py-3 text-xs sm:text-sm transition"
        >
          <span className="text-sky-200 font-medium">
            Đăng nhập tài khoản để đồng bộ tiến độ giữa Điện thoại &amp; Máy tính
          </span>
          <span className="px-3 py-1 rounded-lg bg-indigo-600 text-white font-semibold shrink-0">
            Đăng nhập →
          </span>
        </Link>
      )}

      {/* Quick Access Modules */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          prefetch={false}
          href="/review"
          className="rounded-2xl bg-slate-900/70 hover:bg-slate-900 border border-slate-800 hover:border-sky-500/40 p-5 transition group"
        >
          <div className="w-10 h-10 rounded-xl bg-sky-500/15 text-sky-400 flex items-center justify-center mb-3">
            <RotateCcw className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-white group-hover:text-sky-300 transition">
            Ôn từ vựng SRS (FSRS)
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Lặp lại ngắt quãng khoa học giống Anki kèm giọng đọc tiếng Hàn và phím tắt 1–4.
          </p>
        </Link>

        <Link
          href="/writing"
          className="rounded-2xl bg-slate-900/70 hover:bg-slate-900 border border-slate-800 hover:border-purple-500/40 p-5 transition group"
        >
          <div className="w-10 h-10 rounded-xl bg-purple-500/15 text-purple-400 flex items-center justify-center mb-3">
            <PenTool className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-white group-hover:text-purple-300 transition">
            Luyện Viết TOPIK II (Câu 51–54)
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Luyện điền câu, mô tả biểu đồ và viết bài nghị luận theo đề.
          </p>
        </Link>

        <Link
          href="/mock-exams"
          className="rounded-2xl bg-slate-900/70 hover:bg-slate-900 border border-slate-800 hover:border-emerald-500/40 p-5 transition group"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center mb-3">
            <FileCheck2 className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-white group-hover:text-emerald-300 transition">
            Phòng Thi Thử Bấm Giờ
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Luyện Nghe và Đọc TOPIK I & II có bấm giờ, tự động chấm trên thang 200 điểm.
          </p>
        </Link>
      </div>
    </div>
  );
}
