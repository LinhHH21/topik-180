"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, Keyboard, Loader2, Sparkles, Volume2 } from "lucide-react";
import type { WritingGradeResult, WritingPrompt } from "@/types/curriculum";
import { playKoreanAudio } from "@/lib/audio";
import { useStore } from "@/lib/store";

interface Props {
  prompt: WritingPrompt;
  onComplete?: () => void;
}

const KEYBOARD_ROWS = [
  ["ㅂ(Q)", "ㅈ(W)", "ㄷ(E)", "ㄱ(R)", "ㅅ(T)", "ㅛ(Y)", "ㅕ(U)", "ㅑ(I)", "ㅐ(O)", "ㅔ(P)"],
  ["ㅁ(A)", "ㄴ(S)", "ㅇ(D)", "ㄹ(F)", "ㅎ(G)", "ㅗ(H)", "ㅓ(J)", "ㅏ(K)", "ㅣ(L)"],
  ["ㅋ(Z)", "ㅌ(X)", "ㅊ(C)", "ㅍ(V)", "ㅠ(B)", "ㅜ(N)", "ㅡ(M)"],
];

export function WritingSection({ prompt, onComplete }: Props) {
  const { saveWritingSubmission } = useStore();
  const [text, setText] = useState("");
  const [showKeyboard, setShowKeyboard] = useState(false);
  const [showReference, setShowReference] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<WritingGradeResult | null>(null);
  const [error, setError] = useState("");

  // Deterministic scrambled tokens for beginner sentence-ordering drills
  const shuffledTokens = useMemo(() => {
    if (!prompt.sentenceTokens) return [];
    const arr = [...prompt.sentenceTokens];
    return arr.reverse();
  }, [prompt.sentenceTokens]);

  const charCount = text.length;
  const isQ53 = prompt.questionNumber === 53;

  const handleGrade = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setError("");
    try {
      const resp = await fetch("/api/ai/grade-writing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionNumber: prompt.questionNumber,
          promptTitle: prompt.title,
          contextKo: prompt.contextKo,
          chartSummary: prompt.chartSummary,
          referenceKo: prompt.referenceKo,
          userText: text,
          maxScore: prompt.maxScore,
        }),
      });
      if (!resp.ok) throw new Error("Grade failed");
      const data = (await resp.json()) as WritingGradeResult;
      setResult(data);
      saveWritingSubmission({
        promptId: prompt.id,
        questionNumber: prompt.questionNumber,
        userText: text,
        result: data,
      });
      onComplete?.();
    } catch {
      setError("Không thể chấm bài lúc này. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
              {prompt.questionNumber === 0
                ? "Luyện viết câu cơ bản"
                : `TOPIK II • Câu ${prompt.questionNumber} (${prompt.maxScore} điểm)`}
            </span>
            <h2 className="text-lg font-bold text-white mt-2">{prompt.title}</h2>
            <p className="text-sm text-slate-300 mt-1">{prompt.instructionVi}</p>
          </div>
          <button
            type="button"
            onClick={() => setShowKeyboard((k) => !k)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-200"
          >
            <Keyboard className="w-3.5 h-3.5" />
            {showKeyboard ? "Ẩn bàn phím 2-bulsik" : "Gợi ý phím 2-bulsik"}
          </button>
        </div>

        {/* Context passage for Q51 / Q52 */}
        {prompt.contextKo && (
          <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-4 korean-text text-sm sm:text-base text-slate-100 whitespace-pre-line">
            {prompt.contextKo}
          </div>
        )}

        {/* Chart data card for Q53 */}
        {prompt.chartSummary && (
          <div className="rounded-xl bg-indigo-950/30 border border-indigo-500/30 p-4 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-indigo-300">
              Dữ liệu biểu đồ khảo sát (Câu 53)
            </div>
            <ul className="space-y-1.5 text-xs sm:text-sm text-slate-200 list-disc pl-5">
              {prompt.chartSummary.map((line, i) => (
                <li key={i} className="korean-text">
                  {line}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Clickable token chips for Beginner Sentence Ordering */}
        {shuffledTokens.length > 0 && (
          <div className="space-y-2">
            <div className="text-xs text-slate-400">
              Click nhanh từng cụm từ để ghép câu (hoặc tự gõ vào ô dưới):
            </div>
            <div className="flex flex-wrap gap-2">
              {shuffledTokens.map((tok, idx) => (
                <button
                  key={`${tok}-${idx}`}
                  type="button"
                  onClick={() =>
                    setText((prev) => (prev.trim() ? `${prev.trim()} ${tok}` : tok))
                  }
                  className="korean-text px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-indigo-600 text-slate-100 text-sm transition"
                >
                  {tok}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 2-bulsik keyboard hint */}
        {showKeyboard && (
          <div className="rounded-xl bg-slate-950 border border-slate-800 p-3 space-y-1.5">
            <div className="text-[11px] text-slate-400">
              Sơ đồ bộ gõ tiếng Hàn chuẩn 2-bulsik (Shift cho phụ âm căng ㅃ ㅉ ㄸ ㄲ ㅆ):
            </div>
            {KEYBOARD_ROWS.map((row, idx) => (
              <div key={idx} className="flex flex-wrap gap-1">
                {row.map((k) => (
                  <span
                    key={k}
                    className="korean-text px-2 py-1 rounded bg-slate-900 border border-slate-700 text-[11px] text-sky-200"
                  >
                    {k}
                  </span>
                ))}
              </div>
            ))}
          </div>
        )}

        {/* Writing textarea */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400">Bài viết của bạn (Tiếng Hàn):</span>
            <span
              className={`font-semibold ${
                isQ53
                  ? charCount >= 200 && charCount <= 300
                    ? "text-emerald-400"
                    : "text-amber-300"
                  : "text-slate-400"
              }`}
            >
              {charCount} ký tự{isQ53 ? " (Mục tiêu: 200–300)" : ""}
            </span>
          </div>
          <textarea
            rows={isQ53 ? 7 : 3}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={
              isQ53
                ? "한국언어교육연구소의 조사 결과에 따르면..."
                : "Nhập câu tiếng Hàn của bạn vào đây..."
            }
            className={`korean-text w-full rounded-xl bg-slate-950 border border-slate-700 p-4 text-base text-white focus:outline-none focus:border-indigo-500 ${
              isQ53 ? "wongoji-grid" : ""
            }`}
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleGrade}
            disabled={loading || !text.trim()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-sm font-semibold transition"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            {loading ? "Đang chấm bài..." : "Chấm bài & Sửa lỗi (AI / Rubric)"}
          </button>

          <button
            type="button"
            onClick={() => setShowReference((r) => !r)}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium"
          >
            {showReference ? "Ẩn bài mẫu" : "Xem đáp án mẫu"}
          </button>

          <button
            type="button"
            onClick={() => setText("")}
            className="px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 hover:text-white text-xs"
          >
            Xóa nhập lại
          </button>
        </div>

        {error && <p className="text-xs text-rose-400">{error}</p>}

        {showReference && (
          <div className="rounded-xl bg-emerald-950/30 border border-emerald-500/30 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-300">Đáp án tham khảo</span>
              <button
                onClick={() => playKoreanAudio(prompt.referenceKo)}
                className="inline-flex items-center gap-1 text-xs text-emerald-200 hover:text-white"
              >
                <Volume2 className="w-3.5 h-3.5" /> Nghe
              </button>
            </div>
            <p className="korean-text text-sm text-emerald-100">{prompt.referenceKo}</p>
          </div>
        )}
      </div>

      {/* Grading Feedback */}
      {result && (
        <div className="rounded-2xl bg-slate-900 border border-indigo-500/40 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
                Kết quả chấm ({result.gradedBy === "gemini" ? "Gemini AI" : "TOPIK Rubric"})
              </div>
              <div className="text-2xl font-black text-white mt-0.5">
                {result.estimatedScore} / {result.maxScore} điểm{" "}
                <span className="text-sm font-semibold text-emerald-300">
                  — {result.levelAssessment}
                </span>
              </div>
            </div>
            <CheckCircle2 className="w-8 h-8 text-emerald-400" />
          </div>

          <p className="text-sm text-slate-300 leading-relaxed">{result.overallFeedbackVi}</p>

          {result.corrections.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-bold uppercase text-amber-300">
                Điểm cần chỉnh sửa
              </div>
              {result.corrections.map((c, idx) => (
                <div
                  key={idx}
                  className="rounded-xl bg-slate-950/80 border border-slate-800 p-3 text-xs space-y-1"
                >
                  <div className="text-rose-300 line-through korean-text">{c.original}</div>
                  <div className="text-emerald-300 font-semibold korean-text">
                    → {c.corrected}
                  </div>
                  <div className="text-slate-400">{c.reasonVi}</div>
                </div>
              ))}
            </div>
          )}

          <div className="rounded-xl bg-indigo-950/40 border border-indigo-500/30 p-4 space-y-1.5">
            <div className="text-xs font-bold text-indigo-300">
              Phiên bản nâng cấp tự nhiên chuẩn TOPIK:
            </div>
            <p className="korean-text text-sm text-white">{result.improvedVersionKo}</p>
          </div>
        </div>
      )}
    </div>
  );
}
