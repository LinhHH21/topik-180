"use client";

import { useMemo, useState } from "react";
import { BookOpen, CheckCircle2, Eye, EyeOff, Volume2 } from "lucide-react";
import type { QuestionItem, VocabItem } from "@/types/curriculum";
import { getAllVocabLookup } from "@/data/curriculum";
import { playKoreanAudio } from "@/lib/audio";
import { useStore } from "@/lib/store";

interface Props {
  titleKo: string;
  passageKo: string;
  translationVi: string;
  questions: QuestionItem[];
  onComplete?: () => void;
}

export function ReadingSection({
  titleKo,
  passageKo,
  translationVi,
  questions,
  onComplete,
}: Props) {
  const { recordVocabReview } = useStore();
  const [showTranslation, setShowTranslation] = useState(false);
  const [selectedVocab, setSelectedVocab] = useState<VocabItem | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [addedMsg, setAddedMsg] = useState("");

  const vocabMap = useMemo(() => getAllVocabLookup(), []);
  const tokens = useMemo(() => passageKo.split(/(\s+)/), [passageKo]);

  const matchVocab = (rawToken: string): VocabItem | undefined => {
    const clean = rawToken.replace(/[.,?!'"()]/g, "");
    if (!clean) return undefined;
    if (vocabMap.has(clean)) return vocabMap.get(clean);
    for (const [key, item] of vocabMap.entries()) {
      if (key.length >= 2 && clean.startsWith(key)) {
        return item;
      }
    }
    return undefined;
  };

  const handleAnswer = (qId: string, opt: string) => {
    const next = { ...answers, [qId]: opt };
    setAnswers(next);
    if (questions.every((q) => Boolean(next[q.id]))) {
      onComplete?.();
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-sky-400" /> Bài đọc hiểu (읽기)
            </h2>
            <p className="text-xs text-slate-400">
              Click vào các từ được gạch chân màu xanh trong đoạn văn để tra nghĩa nhanh & thêm vào SRS.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => playKoreanAudio(passageKo, { rate: 0.95 })}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-indigo-600 text-xs text-slate-200 transition"
            >
              <Volume2 className="w-3.5 h-3.5" /> Nghe bài đọc
            </button>
            <button
              onClick={() => setShowTranslation((s) => !s)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 transition"
            >
              {showTranslation ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {showTranslation ? "Ẩn bản dịch" : "Hiện bản dịch"}
            </button>
          </div>
        </div>

        <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-5 space-y-3">
          <div className="korean-text text-base font-bold text-indigo-300">{titleKo}</div>
          <p className="korean-text text-base sm:text-lg text-slate-100 leading-relaxed">
            {tokens.map((tok, i) => {
              const matched = matchVocab(tok);
              if (!matched) return <span key={i}>{tok}</span>;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setSelectedVocab(matched);
                    setAddedMsg("");
                    playKoreanAudio(matched.korean);
                  }}
                  className="underline decoration-sky-400/70 decoration-dotted underline-offset-4 hover:bg-sky-500/20 rounded px-0.5 text-sky-200 transition"
                >
                  {tok}
                </button>
              );
            })}
          </p>

          {showTranslation && (
            <div className="pt-3 border-t border-slate-800 text-sm text-slate-300 leading-relaxed">
              {translationVi}
            </div>
          )}
        </div>

        {/* Click-to-lookup Popover Card */}
        {selectedVocab && (
          <div className="rounded-xl bg-sky-950/40 border border-sky-500/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="korean-text text-lg font-bold text-white">
                  {selectedVocab.korean}
                </span>
                <span className="text-xs text-amber-300">
                  [{selectedVocab.pronunciation}]
                </span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                  {selectedVocab.pos}
                </span>
              </div>
              <div className="text-sm font-semibold text-emerald-300">
                {selectedVocab.vietnamese}
              </div>
              <div className="text-xs text-slate-400">
                Ví dụ: <span className="korean-text text-slate-200">{selectedVocab.exampleKo}</span> —{" "}
                {selectedVocab.exampleVi}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => {
                  recordVocabReview(selectedVocab.id, "again");
                  setAddedMsg("Đã thêm vào hàng đợi SRS!");
                }}
                className="px-3 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold"
              >
                + Thêm vào SRS
              </button>
              <button
                onClick={() => setSelectedVocab(null)}
                className="px-2.5 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs"
              >
                Đóng
              </button>
            </div>
          </div>
        )}
        {addedMsg && (
          <p className="text-xs text-emerald-300 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> {addedMsg}
          </p>
        )}
      </div>

      {/* Comprehension Questions */}
      <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-5 sm:p-6 space-y-4">
        <h3 className="font-bold text-white">Câu hỏi đọc hiểu</h3>
        {questions.map((q, idx) => {
          const chosen = answers[q.id];
          return (
            <div
              key={q.id}
              className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 space-y-3"
            >
              <p className="text-sm font-medium text-white">
                Câu {idx + 1}: {q.prompt}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {(q.options ?? []).map((opt) => {
                  let cls = "bg-slate-900 border-slate-700 text-slate-200 hover:border-indigo-500";
                  if (chosen) {
                    if (opt === q.answer) {
                      cls = "bg-emerald-500/20 border-emerald-500 text-emerald-200";
                    } else if (chosen === opt) {
                      cls = "bg-rose-500/20 border-rose-500 text-rose-200";
                    }
                  }
                  return (
                    <button
                      key={opt}
                      onClick={() => handleAnswer(q.id, opt)}
                      className={`text-left px-3.5 py-2.5 rounded-lg border text-sm transition ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {chosen && (
                <p className="text-xs text-sky-300 bg-sky-500/10 rounded-lg p-2.5">
                  {q.explanationVi}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
