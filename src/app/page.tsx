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
import { studyPlan } from "@/lib/study-plan";
import { useStore } from "@/lib/store";
import { getLessonByDay } from "@/data/curriculum";

export default function HomePage() {
  const {
    state,
    hydrated,
    supabaseEnabled,
    userEmail,
    dueSrsIds,
    unresolvedMistakesCount,
    completedDaysCount,
    currentStreak,
    today,
  } = useStore();

  const currentDay = state.settings.currentDay;
  const lesson = getLessonByDay(currentDay);
  const dayProg = state.progress[currentDay];
  const position = state.positions?.[currentDay];
  const studied = lesson.vocab.filter((item) => state.srs[item.id]?.reps > 0).length;
  const skills = [
    ["listening", dayProg?.listeningDone],
    ["reading", dayProg?.readingDone],
    ["speaking", dayProg?.speakingDone],
    ["writing", dayProg?.writingDone],
  ] as const;
  const nextSkill = skills.find(([, done]) => !done)?.[0];
  const sections = [
    ["vocab", studied === lesson.vocab.length],
    ["grammar", dayProg?.grammarDone],
    ...skills,
    ["quiz", dayProg?.completedAt],
  ] as const;
  const resume = sections.find(([tab, done]) => tab === position?.tab && !done)
    ?? sections.find(([, done]) => !done);
  const cards = Object.values(state.srs);
  const learnedVocabCount = cards.filter((card) => card.reps > 0).length;
  const newWordsToday = cards.filter((card) => card.firstReviewedOn === today).length;
  const plan = studyPlan(state.settings.startDate, today, completedDaysCount);

  const phaseLabel =
    lesson.phase === 1
      ? "Chặng 1 • Nền tảng & TOPIK 1"
      : lesson.phase === 2
        ? "Chặng 2 • Sơ cấp 2 & Chắc suất TOPIK 2"
        : "Chặng 3 • Trung cấp & Bứt phá TOPIK 3";

  const steps = [
    {
      key: "vocab",
      label: `1. Từ vựng SRS (${studied}/${lesson.vocab.length} thẻ)`,
      done: studied === lesson.vocab.length,
      href: `/day/${currentDay}?tab=vocab`,
      icon: Layers,
    },
    {
      key: "grammar",
      label: `2. Ngữ pháp & Bài tập chia đuôi (${lesson.grammar.length} mẫu câu)`,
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
      label: currentDay === 180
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

      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-indigo-950/80 via-slate-900 to-slate-900 p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              <Sparkles className="w-3.5 h-3.5" />
              {phaseLabel} • Tháng {lesson.monthNumber}/6
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Ngày {lesson.dayNumber} / 180:{" "}
              <span className="text-indigo-300">{lesson.topicVi}</span>
            </h1>
            <p className="korean-text text-base text-sky-300/90 font-medium">
              {lesson.topicKo}
            </p>
            <p className="text-sm text-slate-300">{lesson.summaryVi}</p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
            <Link
              href={`/day/${currentDay}?tab=${resume?.[0] ?? "vocab"}`}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-lg shadow-indigo-600/25 transition"
            >
              {position || studied || completedStepsCount ? "Tiếp tục bài hôm nay" : "Bắt đầu học Ngày " + currentDay}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/roadmap"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-200 text-sm font-medium border border-slate-700 transition"
            >
              Xem lộ trình 180 ngày
            </Link>
            <Link
              href="/hangul"
              className="inline-flex items-center justify-center gap-2 px-5 py-2 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 text-sky-200 text-xs font-semibold border border-sky-500/35 transition"
            >
              <BookMarked className="w-3.5 h-3.5" /> Cẩm nang Hangul &amp; 7 Quy tắc
            </Link>
          </div>
        </div>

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
                  href={step.href}
                  className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950/60 hover:bg-slate-900 border border-slate-800 hover:border-indigo-500/40 transition group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {step.done ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-600 group-hover:text-indigo-400 shrink-0" />
                    )}
                    <div className="truncate">
                      <div
                        className={`text-sm font-medium truncate ${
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

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-4">
          <div className="flex items-center gap-2 text-xs text-amber-400 font-medium">
            <Flame className="w-4 h-4" /> Chuỗi học liên tiếp
          </div>
          <div className="mt-2 text-2xl font-bold text-white">
            {currentStreak}{" "}
            <span className="text-sm font-normal text-slate-400">ngày</span>
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Kỷ lục: {state.settings.longestStreak} ngày
          </div>
        </div>

        <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-4">
          <div className="flex items-center gap-2 text-xs text-sky-400 font-medium">
            <RotateCcw className="w-4 h-4" /> Thẻ SRS đến hạn ôn
          </div>
          <div className="mt-2 text-2xl font-bold text-white">{dueSrsIds.length}</div>
          <p className="mt-1 text-xs text-slate-300">
            Từ mới hôm nay {newWordsToday}/{state.settings.dailyNewVocab}
          </p>
          <Link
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
            <span className="text-sm font-normal text-slate-400">ngày · {180 - completedDaysCount} bài còn lại</span>
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {plan ? `Đích ${plan.deadline} · ${state.settings.targetLevel.replace("_", " ")}` : "Kiểm tra ngày bắt đầu trong Cài đặt."}
          </div>
          <p className="mt-2 text-xs text-slate-300">{plan?.guidance}</p>
        </div>

        <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-4">
          <div className="flex items-center gap-2 text-xs text-rose-400 font-medium">
            <Trophy className="w-4 h-4" /> Lỗi sai cần xử lý
          </div>
          <div className="mt-2 text-2xl font-bold text-white">
            {unresolvedMistakesCount}
          </div>
          <Link
            href="/mistakes"
            className="text-xs text-rose-300 hover:text-rose-200 mt-1 inline-block"
          >
            Mở Sổ tay lỗi sai →
          </Link>
        </div>
      </div>

      {/* Quick Access Modules */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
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
            Luyện Viết TOPIK II (Câu 51–53)
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Luyện điền câu 51–52 và viết biểu đồ 200–300 chữ câu 53 có AI chấm điểm & sửa văn phong.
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
