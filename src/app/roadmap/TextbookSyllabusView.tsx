"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { getBooksForTrack, TEXTBOOK_TRACKS } from "@/data/textbook-syllabus";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import type { TextbookTrack } from "@/types/curriculum";

function SyllabusDetails({ title, className, children }: { title: ReactNode; className: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return <details className={className} onToggle={event => setOpen(event.currentTarget.open)}>
    <summary className="cursor-pointer font-semibold text-sky-300">{title}</summary>
    {open && children}
  </details>;
}

export default function TextbookSyllabusView({ phaseFilter, unlockPreview }: { phaseFilter: number; unlockPreview: boolean }) {
  const { state, updateSettings } = useStore();
  const activeTrack: TextbookTrack = state.settings.textbookTrack ?? "thth";
  const trackMeta = TEXTBOOK_TRACKS[activeTrack];
  const books = getBooksForTrack(activeTrack);
  const filteredBooks =
    phaseFilter === 0 ? books : books.filter((b) => b.phase === phaseFilter);

  return (
    <div className="space-y-6">
      {/* Textbook Track Selector */}
      <div className="rounded-2xl bg-slate-900/70 border border-sky-500/30 p-5 space-y-4">
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-3">
          {(["thth", "yonsei", "seoul"] as TextbookTrack[]).map((tr) => {
            const meta = TEXTBOOK_TRACKS[tr];
            const selected = activeTrack === tr;
            return (
              <button
                key={tr}
                type="button"
                aria-pressed={selected}
                onClick={() => updateSettings({ textbookTrack: tr })}
                className={cn(
                  "rounded-xl border p-4 text-left transition space-y-1.5",
                  selected
                    ? "bg-sky-950/40 border-sky-400 ring-1 ring-sky-400/50"
                    : "bg-slate-950/70 border-slate-800 hover:border-slate-600"
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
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
              <SyllabusDetails className="rounded-xl border border-sky-500/25 bg-slate-950/70 p-3 text-xs" title={<>Xem bảng Scope &amp; Sequence đầy đủ của {book.bookTitle} ({book.units.length} bài/chương)</>}>
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full min-w-[760px] text-left text-[11px] border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400">
                        <th className="py-2 pr-3">Bài / Chương</th>
                        <th className="py-2 pr-3">Nội dung (Contents)</th>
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
                            <div lang="ko" className="korean-text text-sky-300">{u.titleKo}</div>
                            <div className="text-slate-400">Ngày {u.startDay}–{u.endDay}</div>
                          </td>
                          <td className="py-2.5 pr-3">
                            <ul lang="ko" className="space-y-0.5 korean-text">
                              {u.scope?.subUnits.map((s) => (
                                <li key={s}>• {s}</li>
                              ))}
                            </ul>
                          </td>
                          <td className="py-2.5 pr-3">{u.scope?.functionsVi}</td>
                          <td className="py-2.5 pr-3 space-y-1">
                            <div>
                              <strong className="text-amber-300">NP:</strong>{" "}
                              <span lang="ko" className="korean-text">{u.grammarFocus}</span>
                            </div>
                            <div>
                              <strong className="text-sky-300">TV:</strong>{" "}
                              <span lang="ko" className="korean-text">{u.scope?.vocabFocus}</span>
                            </div>
                          </td>
                          <td className="py-2.5 space-y-1">
                            <div>
                              <strong className="text-amber-200">Phát âm:</strong>{" "}
                              <span lang="ko" className="korean-text">{u.scope?.pronunciationNote}</span>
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
              </SyllabusDetails>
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
                      <div lang="ko" className="korean-text text-xs text-slate-400">{u.titleKo}</div>
                      <div className="text-[11px] text-amber-300/90 pt-1">
                        Trọng tâm: {u.grammarFocus}
                      </div>
                      {u.scope && (
                        <SyllabusDetails className="pt-2 text-[11px] text-slate-300" title={<>Scope &amp; Sequence ({u.scope.subUnits.length} phần · Văn hóa)</>}>
                          <div className="mt-2 space-y-2 rounded-lg bg-slate-900/80 border border-slate-800 p-2.5 leading-relaxed">
                            <div>
                              <div className="font-semibold text-slate-200">Nội dung bài học:</div>
                              <ul className="list-disc pl-4 space-y-0.5 text-slate-300 mt-0.5">
                                {u.scope.subUnits.map((s) => (
                                  <li lang="ko" key={s} className="korean-text">{s}</li>
                                ))}
                              </ul>
                            </div>
                            <div>
                              <span className="font-semibold text-emerald-300">Chức năng:</span>{" "}
                              {u.scope.functionsVi}
                            </div>
                            <div>
                              <span className="font-semibold text-sky-300">Từ vựng:</span>{" "}
                              <span lang="ko" className="korean-text">{u.scope.vocabFocus}</span>
                            </div>
                            <div>
                              <span className="font-semibold text-amber-300">Phát âm:</span>{" "}
                              <span lang="ko" className="korean-text">{u.scope.pronunciationNote}</span>
                            </div>
                            <div>
                              <span className="font-semibold text-purple-300">Văn hóa (문화):</span>{" "}
                              {u.scope.cultureVi}
                            </div>
                          </div>
                        </SyllabusDetails>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-800/80">
                      {unitDays.map((d) => {
                        const done = Boolean(state.progress[d]?.completedAt);
                        const isToday = d === state.settings.currentDay;
                        if (!unlockPreview && d > state.settings.currentDay) return <span key={d} className="px-2.5 py-1 text-xs text-slate-400">N{d} · Khóa</span>;
                        return (
                          <Link
                            key={d}
                            prefetch={false} href={`/day/${d}`}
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
  );
}
