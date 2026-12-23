"use client";

import Link from "next/link";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { TOPIK2_WRITING_PROMPTS } from "@/data/writing-prompts";
import { isScored, scoredAttempts, writingMistakes } from "@/lib/writing-review";

const PAGE = 8;

export function WritingHistory({ onRewrite }: { onRewrite: (promptId: string, text: string) => void }) {
  const { state, addMistakes } = useStore();
  const [shown, setShown] = useState(PAGE);
  const [saved, setSaved] = useState<Record<string, boolean>>({});
  const history = state.writingHistory;
  const openErrors = Object.values(state.mistakes).filter((m) => !m.resolved && m.question.skill === "writing").length;
  if (!history.length) return null;

  return (
    <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-bold text-white text-base">Lịch sử bài viết đã chấm ({history.length})</h2>
        {openErrors > 0 && (
          <Link href="/mistakes?skill=writing" className="rounded-xl bg-purple-700 hover:bg-purple-800 px-4 py-2 text-sm font-semibold text-white">
            Luyện sửa {openErrors} lỗi viết →
          </Link>
        )}
      </div>
      <div className="space-y-2.5">
        {history.slice(0, shown).map((item) => {
          const prompt = TOPIK2_WRITING_PROMPTS.find((p) => p.id === item.promptId);
          const attempts = scoredAttempts(history, item.promptId);
          const drills = writingMistakes(item.result);
          const missing = drills.filter((q) => !state.mistakes[q.id]);
          return (
            <details key={item.id} className="rounded-xl bg-slate-950/70 border border-slate-800 p-3.5 text-sm">
              <summary className="cursor-pointer">
                <span className="inline-flex flex-wrap items-center gap-2 align-middle">
                  <span className="font-bold text-purple-300">
                    {prompt?.title ?? (item.questionNumber ? `Câu ${item.questionNumber}` : "Viết câu trong bài học")}
                  </span>
                  <span className="text-xs text-slate-400">
                    {new Date(item.createdAt).toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-xs font-bold">
                    {isScored(item) ? `${item.result.estimatedScore}/${item.result.maxScore}đ` : "Kiểm tra hình thức"}
                  </span>
                  {item.result.corrections.length > 0 && (
                    <span className="text-xs text-amber-200">{item.result.corrections.length} điểm cần sửa</span>
                  )}
                </span>
              </summary>
              <div className="mt-3 space-y-3">
                {attempts.length > 1 && isScored(item) && (
                  <p className="text-slate-200">
                    Điểm qua các lần viết: <strong>{attempts.map((a) => a.result.estimatedScore).join(" → ")}</strong> / {item.result.maxScore}
                  </p>
                )}
                <p lang="ko" className="korean-text whitespace-pre-line text-slate-200">{item.userText}</p>
                <p className="text-slate-300">{item.result.overallFeedbackVi}</p>
                {item.result.corrections.map((c, i) => (
                  <div key={i} className="border-l-2 border-amber-500/60 pl-3 space-y-0.5">
                    <p lang="ko" className="korean-text text-rose-300 line-through">{c.original}</p>
                    <p lang="ko" className="korean-text text-emerald-300 font-semibold">{c.corrected}</p>
                    <p className="text-slate-400">{c.reasonVi}</p>
                  </div>
                ))}
                {isScored(item) && (
                  <details>
                    <summary className="cursor-pointer text-indigo-300">Bản cải thiện</summary>
                    <p lang="ko" className="korean-text whitespace-pre-line text-slate-100 mt-2">{item.result.improvedVersionKo}</p>
                  </details>
                )}
                <div className="flex flex-wrap gap-2">
                  {prompt && (
                    <button
                      type="button"
                      onClick={() => onRewrite(prompt.id, item.userText)}
                      className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold"
                    >
                      Viết lại từ bài này
                    </button>
                  )}
                  {(missing.length > 0 || saved[item.id]) && (
                    <button
                      type="button"
                      disabled={saved[item.id]}
                      onClick={() => {
                        addMistakes(missing);
                        setSaved((prev) => ({ ...prev, [item.id]: true }));
                      }}
                      className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-60 text-slate-100"
                    >
                      {saved[item.id] ? "Đã đưa vào Sổ lỗi sai" : `Đưa ${missing.length} lỗi vào Sổ lỗi sai`}
                    </button>
                  )}
                </div>
              </div>
            </details>
          );
        })}
      </div>
      {history.length > shown && (
        <button type="button" onClick={() => setShown((n) => n + PAGE)} className="text-sm text-indigo-200 underline">
          Xem thêm bài cũ
        </button>
      )}
    </div>
  );
}
