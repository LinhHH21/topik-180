"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Award,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  FileCheck2,
  Lock,
  Play,
} from "lucide-react";
import dynamic from "next/dynamic";
import type { DailyLesson } from "@/types/curriculum";

import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const TextbookSyllabusView = dynamic(() => import("./TextbookSyllabusView"), {
  loading: () => <p role="status" className="text-sm text-slate-400 p-4">Đang tải mục lục giáo trình…</p>,
});

type Props = {
  lessons: (Pick<DailyLesson, "dayNumber" | "phase" | "monthNumber" | "topicKo" | "topicVi" | "isMockExamDay" | "isReviewDay">
    & { vocabCount: number; grammarCount: number })[];
};

const PHASES = [
  { id: 0, label: "Tất cả (180 ngày)" },
  { id: 1, label: "Tháng 1–2 • TOPIK 1 (Ngày 1–60)" },
  { id: 2, label: "Tháng 3–4 • TOPIK 2 (Ngày 61–120)" },
  { id: 3, label: "Tháng 5–6 • TOPIK 3 (Ngày 121–180)" },
];

function RoadmapContent({ lessons }: Props) {
  const searchParams = useSearchParams();
  const viewParam = searchParams.get("view");
  const viewMode = viewParam === "syllabus" ? "syllabus" : "days";
  function setViewMode(view: "syllabus" | "days") {
    const url = new URL(window.location.href);
    if (view === "days") url.searchParams.delete("view");
    else url.searchParams.set("view", view);
    window.history.pushState(null, "", url);
  }
  const [phaseFilter, setPhaseFilter] = useState(0);
  const [unlockPreview, setUnlockPreview] = useState(true);
  const { state, completedDaysCount } = useStore();
  const [month, setMonth] = useState<number | null>(null);

  const months = [1, 2, 3, 4, 5, 6].filter(m => !phaseFilter || Math.ceil(m / 2) === phaseFilter);
  const current = Math.ceil(state.settings.currentDay / 30);
  const selected = month ?? (months.includes(current) ? current : months[0]);
  const filtered = lessons.filter(l => l.monthNumber === selected);

  const percent = Math.round((completedDaysCount / 180) * 100);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Lộ trình 180 ngày &amp; Giáo trình đồng hành
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Kết hợp học song song giáo trình giấy/PDF (Tiếng Hàn Tổng Hợp 1–3, Yonsei 1-1 → 3-2 hoặc Seoul 1A → 3B) cùng {lessons.reduce((count, lesson) => count + lesson.vocabCount, 0).toLocaleString("vi-VN")} thẻ SRS &amp; luyện 4 kỹ năng mỗi ngày.
          </p>
        </div>

        {/* Main View Mode Switcher */}
        <div className="inline-flex rounded-xl bg-slate-900 border border-slate-800 p-1 text-xs shrink-0">
          <button
            type="button"
            onClick={() => setViewMode("days")}
            className={cn(
              "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-semibold transition",
              viewMode === "days"
                ? "bg-indigo-600 text-white"
                : "text-slate-400 hover:text-white"
            )}
          >
            <CalendarDays className="w-3.5 h-3.5" /> Lưới 180 ngày
          </button>
          <button
            type="button"
            onClick={() => setViewMode("syllabus")}
            className={cn(
              "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-semibold transition",
              viewMode === "syllabus"
                ? "bg-sky-700 text-white"
                : "text-slate-400 hover:text-white"
            )}
          >
            <BookOpen className="w-3.5 h-3.5" /> Giáo trình theo Sách
          </button>
        </div>
      </div>

      {/* Overall progress */}
      <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-4">
        <div className="flex items-center justify-between text-sm mb-2">
          <span className="font-semibold text-slate-200">
            Tiến độ tổng thể: {completedDaysCount} / 180 ngày
          </span>
          <span className="text-indigo-400 font-bold">{percent}%</span>
        </div>
        <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      {/* Phase tabs + Preview toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {PHASES.map((p) => (
            <button
              key={p.id}
              onClick={() => { setPhaseFilter(p.id); setMonth(null); }}
              className={cn(
                "px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border transition",
                phaseFilter === p.id
                  ? "bg-indigo-600 text-white border-indigo-500"
                  : "bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-100"
              )}
            >
              {p.label}
            </button>
          ))}
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-slate-300 bg-slate-900 border border-slate-800 px-3 py-2 rounded-xl cursor-pointer select-none">
            <input
              type="checkbox"
              checked={unlockPreview}
              onChange={(e) => setUnlockPreview(e.target.checked)}
              className="rounded accent-indigo-500"
            />
            Cho phép xem trước mọi ngày
        </label>
      </div>

      {/* ==================== VIEW 1: TEXTBOOK SYLLABUS VIEW ==================== */}
      {viewMode === "syllabus" && <TextbookSyllabusView phaseFilter={phaseFilter} unlockPreview={unlockPreview} />}

      {viewMode === "days" && (
        <div role="group" aria-label="Chọn tháng học" className="flex flex-wrap gap-2">
          {months.map(m => (
            <button type="button" key={m} aria-pressed={selected === m} onClick={() => setMonth(m)}
              className={cn("rounded-xl px-3 py-2 text-sm", selected === m ? "bg-indigo-600 text-white" : "bg-slate-800 text-slate-200")}>
              Tháng {m}
            </button>
          ))}
        </div>
      )}
      {viewMode === "days" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filtered.map((lesson) => {
            const prog = state.progress[lesson.dayNumber];
            const isCompleted = Boolean(prog?.completedAt);
            const isCurrent = lesson.dayNumber === state.settings.currentDay;
            const isLocked = !unlockPreview && lesson.dayNumber > state.settings.currentDay;

            const cardContent = (
              <div
                className={cn(
                  "h-full rounded-2xl border p-4 transition flex flex-col justify-between",
                  isCompleted
                    ? "bg-emerald-950/25 border-emerald-500/30 hover:border-emerald-400/60"
                    : isCurrent
                      ? "bg-indigo-950/40 border-indigo-500/60 shadow-lg shadow-indigo-500/10"
                      : isLocked
                        ? "bg-slate-900/30 border-slate-800/60 opacity-60"
                        : "bg-slate-900/70 border-slate-800 hover:border-slate-600"
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                      Ngày {lesson.dayNumber} • T{lesson.monthNumber}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {lesson.isMockExamDay && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                          <FileCheck2 className="w-3 h-3" aria-hidden="true" /> Thi thử
                        </span>
                      )}
                      {lesson.isReviewDay && !lesson.isMockExamDay && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                          <Award className="w-3 h-3" /> Ôn tuần
                        </span>
                      )}
                      {isCompleted ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      ) : isLocked ? (
                        <Lock className="w-4 h-4 text-slate-600" />
                      ) : isCurrent ? (
                        <Play className="w-4 h-4 text-indigo-400" />
                      ) : null}
                    </div>
                  </div>

                  <h3 className="font-semibold text-sm text-white line-clamp-1">
                    {lesson.topicVi}
                  </h3>
                  <p lang="ko" className="korean-text text-xs text-sky-300/80 mt-0.5 line-clamp-1">
                    {lesson.topicKo}
                  </p>
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-800/70 flex items-center justify-between text-xs text-slate-400">
                  <span>
                    {lesson.vocabCount} từ • {lesson.grammarCount} ngữ pháp
                  </span>
                  {prog?.quizScore !== undefined ? (
                    <span className="font-semibold text-emerald-400">
                      Quiz: {prog.quizScore}%
                    </span>
                  ) : (
                    <span className="text-slate-400">
                      {isCurrent ? "Đang học" : isLocked ? "Khóa" : "Sẵn sàng"}
                    </span>
                  )}
                </div>
              </div>
            );

            if (isLocked) return <div key={lesson.dayNumber}>{cardContent}</div>;

            return (
              <Link prefetch={false} key={lesson.dayNumber} href={`/day/${lesson.dayNumber}`}>
                {cardContent}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function RoadmapPage(props: Props) {
  return (
    <Suspense fallback={<div className="text-sm text-slate-400">Đang tải lộ trình...</div>}>
      <RoadmapContent {...props} />
    </Suspense>
  );
}
