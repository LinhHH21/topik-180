"use client";

import { Suspense, useEffect, useState } from "react";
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
import type { DailyLesson } from "@/types/curriculum";

import { getBooksForTrack, TEXTBOOK_TRACKS } from "@/data/textbook-syllabus";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import type { TextbookTrack } from "@/types/curriculum";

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
  const [viewMode, setViewMode] = useState<"days" | "syllabus">(
    viewParam === "syllabus" ? "syllabus" : "days"
  );
  const [phaseFilter, setPhaseFilter] = useState(0);
  const [unlockPreview, setUnlockPreview] = useState(true);
  const { state, completedDaysCount, updateSettings } = useStore();
  const [month, setMonth] = useState<number | null>(null);

  useEffect(() => {
    if (viewParam === "syllabus") {
      setViewMode("syllabus");
    }
  }, [viewParam]);

  const activeTrack: TextbookTrack = state.settings.textbookTrack ?? "thth";
  const trackMeta = TEXTBOOK_TRACKS[activeTrack];
  const books = getBooksForTrack(activeTrack);
  const filteredBooks =
    phaseFilter === 0 ? books : books.filter((b) => b.phase === phaseFilter);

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
            Kết hợp học song song giáo trình giấy/PDF (Tiếng Hàn Tổng Hợp 1–3 hoặc Yonsei 1-1 → 3-2) cùng 3.600 từ SRS &amp; luyện 4 kỹ năng mỗi ngày.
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
                ? "bg-sky-600 text-white"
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
            style={{ width: `${Math.max(2, percent)}%` }}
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

        {viewMode === "days" && (
          <label className="inline-flex items-center gap-2 text-xs text-slate-300 bg-slate-900 border border-slate-800 px-3 py-2 rounded-xl cursor-pointer select-none">
            <input
              type="checkbox"
              checked={unlockPreview}
              onChange={(e) => setUnlockPreview(e.target.checked)}
              className="rounded accent-indigo-500"
            />
            Cho phép xem trước mọi ngày
          </label>
        )}
      </div>

      {/* ==================== VIEW 1: TEXTBOOK SYLLABUS VIEW ==================== */}
      {viewMode === "syllabus" && (
        <div className="space-y-6">
          {/* Textbook Track Selector */}
          <div className="rounded-2xl bg-slate-900/70 border border-sky-500/30 p-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(["thth", "yonsei"] as TextbookTrack[]).map((tr) => {
                const meta = TEXTBOOK_TRACKS[tr];
                const selected = activeTrack === tr;
                return (
                  <button
                    key={tr}
                    type="button"
                    onClick={() => updateSettings({ textbookTrack: tr })}
                    className={cn(
                      "rounded-xl border p-4 text-left transition space-y-1.5",
                      selected
                        ? "bg-sky-950/40 border-sky-400 ring-1 ring-sky-400/50"
                        : "bg-slate-950/70 border-slate-800 hover:border-slate-600"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-sm text-white">{meta.fullName}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-semibold shrink-0">
                        {meta.languageNote}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">{meta.subtitle}</p>
                    <div className="text-[11px] text-sky-300 font-medium pt-0.5">
                      {meta.totalBooks} • {meta.totalUnits} bài/chương ({meta.daysPerUnit} ngày/bài)
                    </div>
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-slate-400">
              💡 <strong>Cách học ghép sách chuẩn 45 phút/ngày ({trackMeta.shortName}):</strong> Đọc trước phần từ vựng/ngữ pháp trong sách giấy hoặc PDF của chương tương ứng (15 phút) → Mở đúng Ngày trên TOPIK 180 để cày Flashcard SRS 16 từ + Nghe 4 bước + Nói Shadowing + Quiz (30 phút).
            </p>
          </div>

          {/* Books & Chapters */}
          {filteredBooks.map((book) => {
            const totalBookDays = book.endDay - book.startDay + 1;
            let doneBookDays = 0;
            for (let d = book.startDay; d <= book.endDay; d++) {
              if (state.progress[d]?.completedAt) doneBookDays++;
            }
            const bookPct = Math.round((doneBookDays / totalBookDays) * 100);

            return (
              <div
                key={book.bookId}
                className="rounded-2xl bg-slate-900/70 border border-slate-800 p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                        {book.bookBadge}
                      </span>
                      <span className="text-xs text-slate-400">
                        Ngày {book.startDay} – {book.endDay} ({book.units.length} bài/chương)
                      </span>
                    </div>
                    <h2 className="text-lg font-extrabold text-white mt-1">{book.bookTitle}</h2>
                  </div>
                  <div className="text-xs font-semibold text-sky-300">
                    Hoàn thành {doneBookDays}/{totalBookDays} ngày ({bookPct}%)
                  </div>
                </div>

                <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-sky-500 to-emerald-400 transition-all"
                    style={{ width: `${Math.max(bookPct > 0 ? 3 : 0, bookPct)}%` }}
                  />
                </div>

                {book.units.some((u) => u.scope) && (
                  <details className="rounded-xl border border-sky-500/25 bg-slate-950/70 p-3 text-xs">
                    <summary className="cursor-pointer font-bold text-sky-300 hover:text-sky-200">
                      Xem bảng Scope &amp; Sequence đầy đủ của {book.bookTitle} ({book.units.length} chương)
                    </summary>
                    <div className="mt-3 overflow-x-auto">
                      <table className="w-full min-w-[760px] text-left text-[11px] border-collapse">
                        <thead>
                          <tr className="border-b border-slate-800 text-slate-400">
                            <th className="py-2 pr-3">Chương</th>
                            <th className="py-2 pr-3">4 Tiết học (Contents)</th>
                            <th className="py-2 pr-3">Chức năng giao tiếp</th>
                            <th className="py-2 pr-3">Từ vựng &amp; Ngữ pháp</th>
                            <th className="py-2">Phát âm &amp; Văn hóa (문화)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/80 text-slate-300 align-top">
                          {book.units.map((u) => (
                            <tr key={`ss-${u.id}`}>
                              <td className="py-2.5 pr-3 whitespace-nowrap">
                                <div className="font-bold text-white">{u.unitLabel}</div>
                                <div className="korean-text text-sky-300">{u.titleKo}</div>
                                <div className="text-slate-400">Ngày {u.startDay}–{u.endDay}</div>
                              </td>
                              <td className="py-2.5 pr-3">
                                <ul className="space-y-0.5 korean-text">
                                  {u.scope?.subUnits.map((s) => (
                                    <li key={s}>• {s}</li>
                                  ))}
                                </ul>
                              </td>
                              <td className="py-2.5 pr-3">{u.scope?.functionsVi}</td>
                              <td className="py-2.5 pr-3 space-y-1">
                                <div>
                                  <strong className="text-amber-300">NP:</strong>{" "}
                                  <span className="korean-text">{u.grammarFocus}</span>
                                </div>
                                <div>
                                  <strong className="text-sky-300">TV:</strong>{" "}
                                  <span className="korean-text">{u.scope?.vocabFocus}</span>
                                </div>
                              </td>
                              <td className="py-2.5 space-y-1">
                                <div>
                                  <strong className="text-amber-200">Phát âm:</strong>{" "}
                                  <span className="korean-text">{u.scope?.pronunciationNote}</span>
                                </div>
                                <div>
                                  <strong className="text-purple-300">Văn hóa:</strong>{" "}
                                  {u.scope?.cultureVi}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </details>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {book.units.map((u) => {
                    const unitDays = Array.from(
                      { length: u.endDay - u.startDay + 1 },
                      (_, i) => u.startDay + i
                    );
                    const doneCount = unitDays.filter((d) =>
                      Boolean(state.progress[d]?.completedAt)
                    ).length;
                    const isCurrentUnit =
                      state.settings.currentDay >= u.startDay &&
                      state.settings.currentDay <= u.endDay;

                    return (
                      <div
                        key={u.id}
                        className={cn(
                          "rounded-xl border p-4 flex flex-col justify-between space-y-3",
                          doneCount === unitDays.length
                            ? "bg-emerald-950/25 border-emerald-500/35"
                            : isCurrentUnit
                              ? "bg-indigo-950/40 border-indigo-500/60"
                              : "bg-slate-950/60 border-slate-800"
                        )}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-bold text-sky-300">
                              {u.unitLabel} • Ngày {u.startDay}–{u.endDay}
                            </span>
                            <span className="text-[11px] text-slate-400">
                              {doneCount}/{unitDays.length} ngày
                            </span>
                          </div>
                          <div className="font-bold text-sm text-white">{u.titleVi}</div>
                          <div className="korean-text text-xs text-slate-400">{u.titleKo}</div>
                          <div className="text-[11px] text-amber-300/90 pt-1">
                            Trọng tâm: {u.grammarFocus}
                          </div>
                          {u.scope && (
                            <details className="pt-2 text-[11px] text-slate-300">
                              <summary className="cursor-pointer font-semibold text-sky-300 hover:text-sky-200">
                                Scope &amp; Sequence ({u.scope.subUnits.length} tiết · Văn hóa)
                              </summary>
                              <div className="mt-2 space-y-2 rounded-lg bg-slate-900/80 border border-slate-800 p-2.5 leading-relaxed">
                                <div>
                                  <div className="font-semibold text-slate-200">Nội dung tiết học:</div>
                                  <ul className="list-disc pl-4 space-y-0.5 text-slate-300 mt-0.5">
                                    {u.scope.subUnits.map((s) => (
                                      <li key={s} className="korean-text">{s}</li>
                                    ))}
                                  </ul>
                                </div>
                                <div>
                                  <span className="font-semibold text-emerald-300">Chức năng:</span>{" "}
                                  {u.scope.functionsVi}
                                </div>
                                <div>
                                  <span className="font-semibold text-sky-300">Từ vựng:</span>{" "}
                                  <span className="korean-text">{u.scope.vocabFocus}</span>
                                </div>
                                <div>
                                  <span className="font-semibold text-amber-300">Phát âm:</span>{" "}
                                  <span className="korean-text">{u.scope.pronunciationNote}</span>
                                </div>
                                <div>
                                  <span className="font-semibold text-purple-300">Văn hóa (문화):</span>{" "}
                                  {u.scope.cultureVi}
                                </div>
                              </div>
                            </details>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-800/80">
                          {unitDays.map((d) => {
                            const done = Boolean(state.progress[d]?.completedAt);
                            const isToday = d === state.settings.currentDay;
                            return (
                              <Link
                                key={d}
                                href={`/day/${d}`}
                                className={cn(
                                  "px-2.5 py-1 rounded-lg text-[11px] font-semibold transition",
                                  done
                                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                                    : isToday
                                      ? "bg-indigo-600 text-white"
                                      : "bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800"
                                )}
                              >
                                N{d}
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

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
                          <FileCheck2 className="w-3 h-3" /> Mock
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
                  <p className="korean-text text-xs text-sky-300/80 mt-0.5 line-clamp-1">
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
                    <span className="text-slate-500">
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
