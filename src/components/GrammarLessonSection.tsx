"use client";

import { useState } from "react";
import { CheckCircle2, Eye, EyeOff, Volume2, XCircle } from "lucide-react";
import type { GrammarItem } from "@/types/curriculum";
import { playKoreanAudio } from "@/lib/audio";

interface Props {
  items: GrammarItem[];
  onComplete?: () => void;
}

export function GrammarLessonSection({ items, onComplete }: Props) {
  const [showTranslations, setShowTranslations] = useState(true);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});

  const allDrills = items.flatMap((g) => g.drills);
  const allCorrect =
    allDrills.length > 0 &&
    allDrills.every((d) => selectedAnswers[d.id] === d.answer);

  const handleSelect = (drillId: string, option: string) => {
    const next = { ...selectedAnswers, [drillId]: option };
    setSelectedAnswers(next);
    if (allDrills.every((d) => next[d.id] === d.answer)) {
      onComplete?.();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-white">
          Ngữ pháp trọng tâm ({items.length} mẫu câu)
        </h2>
        <button
          onClick={() => setShowTranslations((s) => !s)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300"
        >
          {showTranslations ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          {showTranslations ? "Ẩn dịch ví dụ" : "Hiện dịch ví dụ"}
        </button>
      </div>

      {items.map((g) => (
        <div
          key={g.id}
          className="rounded-2xl bg-slate-900/70 border border-slate-800 p-5 sm:p-6 space-y-5"
        >
          <div>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
              {g.level.replace("_", " ")}
            </span>
            <h3 className="korean-text text-xl font-extrabold text-white mt-2">
              {g.pattern}
            </h3>
            <p className="text-sm text-emerald-300 font-medium mt-1">{g.meaningVi}</p>
          </div>

          {/* Conjugation rules table */}
          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-950/80 text-slate-400">
                <tr>
                  <th className="px-4 py-2.5">Điều kiện</th>
                  <th className="px-4 py-2.5">Công thức</th>
                  <th className="px-4 py-2.5">Ví dụ chia</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {g.conjugationRules.map((rule, i) => (
                  <tr key={i} className="bg-slate-900/40">
                    <td className="px-4 py-2.5 text-slate-300">{rule.condition}</td>
                    <td className="px-4 py-2.5 korean-text font-semibold text-indigo-300">
                      {rule.form}
                    </td>
                    <td className="px-4 py-2.5 korean-text text-sky-200">{rule.example}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Usage notes */}
          <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 p-3.5 text-xs sm:text-sm text-amber-200/90">
            <strong>Lưu ý thi TOPIK:</strong> {g.usageNotesVi}
          </div>

          {/* Examples */}
          <div className="space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Câu ví dụ mẫu
            </div>
            {g.examples.map((ex, i) => (
              <div
                key={i}
                className="flex items-start justify-between gap-3 rounded-xl bg-slate-950/60 border border-slate-800/80 p-3"
              >
                <div>
                  <p className="korean-text text-sm font-medium text-white">{ex.ko}</p>
                  {showTranslations && (
                    <p className="text-xs text-slate-400 mt-0.5">{ex.vi}</p>
                  )}
                </div>
                <button
                  onClick={() => playKoreanAudio(ex.ko)}
                  className="p-2 rounded-lg bg-slate-800 hover:bg-indigo-600 text-slate-300 shrink-0 transition"
                  aria-label="Nghe ví dụ"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Mini drills */}
          <div className="space-y-3 pt-2 border-t border-slate-800">
            <div className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
              Bài tập thực hành nhanh
            </div>
            {g.drills.map((drill) => {
              const chosen = selectedAnswers[drill.id];
              const isCorrect = chosen === drill.answer;
              return (
                <div
                  key={drill.id}
                  className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 space-y-3"
                >
                  <p className="korean-text text-sm font-medium text-white">
                    {drill.prompt}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {drill.options.map((opt) => {
                      const active = chosen === opt;
                      let cls =
                        "bg-slate-900 border-slate-700 text-slate-200 hover:border-indigo-500";
                      if (chosen) {
                        if (opt === drill.answer) {
                          cls = "bg-emerald-500/20 border-emerald-500 text-emerald-200";
                        } else if (active) {
                          cls = "bg-rose-500/20 border-rose-500 text-rose-200";
                        }
                      }
                      return (
                        <button
                          key={opt}
                          onClick={() => handleSelect(drill.id, opt)}
                          className={`korean-text px-3 py-2 rounded-lg border text-sm font-medium transition ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {chosen && (
                    <div
                      className={`flex items-start gap-2 text-xs p-2.5 rounded-lg ${
                        isCorrect
                          ? "bg-emerald-500/10 text-emerald-300"
                          : "bg-rose-500/10 text-rose-300"
                      }`}
                    >
                      {isCorrect ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      )}
                      <span>{drill.explanationVi}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {allCorrect && (
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/30 p-4 text-sm text-emerald-300 flex items-center gap-2 font-medium">
          <CheckCircle2 className="w-5 h-5" /> Tuyệt vời! Bạn đã hoàn thành toàn bộ bài tập ngữ pháp hôm nay.
        </div>
      )}
    </div>
  );
}
