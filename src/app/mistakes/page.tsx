"use client";

import { Suspense, useState } from "react";
import { AlertTriangle, CheckCircle2, RotateCcw, Volume2, XCircle } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useStore } from "@/lib/store";
import type { SkillType } from "@/types/curriculum";
import { playKoreanAudio } from "@/lib/audio";
import { koLang } from "@/lib/lang";

const SKILL_FILTERS: { id: "all" | SkillType; label: string }[] = [
  { id: "all", label: "Tất cả" },
  { id: "vocab", label: "Từ vựng" },
  { id: "grammar", label: "Ngữ pháp" },
  { id: "listening", label: "Nghe" },
  { id: "reading", label: "Đọc" },
];

export default function MistakesPage() {
  return <Suspense><MistakeList /></Suspense>;
}

function MistakeList() {
  const params = useSearchParams();
  const filter = SKILL_FILTERS.find((f) => f.id === params.get("skill"))?.id ?? "all";
  const setFilter = (skill: string) => {
    const url = new URL(window.location.href);
    url.searchParams.set("skill", skill);
    window.history.replaceState(null, "", url);
  };
  const { state, resolveMistakeAnswer } = useStore();
  const [picked, setPicked] = useState<Record<string, string>>({});

  const unresolved = Object.values(state.mistakes).filter(
    (m) => !m.resolved && (filter === "all" || m.question.skill === filter)
  );
  unresolved.sort((a, b) => b.wrongCount - a.wrongCount);
  const resolvedCount = Object.values(state.mistakes).filter((m) => m.resolved).length;

  const handlePracticeAnswer = (qId: string, opt: string, correctAnswer: string) => {
    if (picked[qId]) return;
    setPicked((prev) => ({ ...prev, [qId]: opt }));
    resolveMistakeAnswer(qId, opt === correctAnswer);
  };

  const handleRetryCard = (qId: string) => {
    setPicked((prev) => {
      const next = { ...prev };
      delete next[qId];
      return next;
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <AlertTriangle className="w-6 h-6 text-rose-400" /> Sổ tay lỗi sai thông minh
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Mọi câu sai trong bài kiểm tra cuối ngày hoặc Thi thử sẽ tự động lưu tại đây. Trả lời đúng <strong>2 lần liên tiếp</strong> để xóa lỗi!
          </p>
        </div>
        <div className="text-xs px-3.5 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-semibold">
          Đã khắc phục: {resolvedCount} câu
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {SKILL_FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
              filter === f.id
                ? "bg-indigo-600 text-white border-indigo-500"
                : "bg-slate-900 text-slate-400 border-slate-800 hover:text-white"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {unresolved.length === 0 ? (
        <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-10 text-center space-y-2">
          <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
          <h2 className="text-lg font-bold text-white">{filter === "all" ? "Sổ lỗi sai đang trống!" : "Đã xử lý hết lỗi của kỹ năng này!"}</h2>
          <p className="text-sm text-slate-400">
            {filter === "all" ? "Các câu sai từ quiz hoặc thi thử sẽ xuất hiện ở đây." : "Chọn Tất cả để kiểm tra các kỹ năng khác."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {unresolved.map((entry) => {
            const q = entry.question;
            const chosen = picked[q.id];
            return (
              <div
                key={q.id}
                className="rounded-2xl bg-slate-900/70 border border-slate-800 p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-300 font-semibold uppercase">
                      {q.skill}
                    </span>
                    <span className="text-slate-400">
                      Sai {entry.wrongCount} lần • Chuỗi đúng hiện tại: {entry.consecutiveCorrect}/2
                    </span>
                  </div>
                  {q.audioText && (
                    <button
                      onClick={() => playKoreanAudio(q.audioText!)}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-indigo-600 text-white text-xs font-medium"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> Nghe
                    </button>
                  )}
                </div>

                {q.contextKo && <p lang="ko" className="korean-text whitespace-pre-line text-sm text-slate-300">{q.contextKo}</p>}
                <p lang={koLang(q.prompt)} className="korean-text text-sm sm:text-base font-semibold text-white">
                  {q.prompt}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(q.options ?? []).map((opt) => {
                    let cls = "bg-slate-950 border-slate-800 text-slate-200 hover:border-indigo-500";
                    if (chosen) {
                      if (opt === q.answer) {
                        cls = "bg-emerald-500/20 border-emerald-500 text-emerald-200";
                      } else if (chosen === opt) {
                        cls = "bg-rose-500/20 border-rose-500 text-rose-200";
                      }
                    }
                    return (
                      <button lang="ko"
                        key={opt}
                        disabled={Boolean(chosen)}
                        onClick={() => handlePracticeAnswer(q.id, opt, q.answer)}
                        className={`korean-text text-left px-3.5 py-2.5 rounded-xl border text-sm transition ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {chosen && (
                  <div className="space-y-2">
                    <div
                      className={`flex items-start gap-2 rounded-xl p-3 text-xs ${
                        chosen === q.answer
                          ? "bg-emerald-500/10 text-emerald-300"
                          : "bg-rose-500/10 text-rose-300"
                      }`}
                    >
                      {chosen === q.answer ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      )}
                      <span>{q.explanationVi}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRetryCard(q.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      {chosen === q.answer
                        ? "Làm lại lần 2 để xóa lỗi này"
                        : "Thử làm lại câu này"}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
