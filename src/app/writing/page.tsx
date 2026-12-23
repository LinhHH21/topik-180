"use client";

import { useState } from "react";
import { PenTool } from "lucide-react";
import { TOPIK2_WRITING_PROMPTS } from "@/data/writing-prompts";
import { WritingSection } from "@/components/WritingSection";
import { useStore } from "@/lib/store";

export default function WritingStudioPage() {
  const [selectedId, setSelectedId] = useState(TOPIK2_WRITING_PROMPTS[0].id);
  const { state } = useStore();
  const activePrompt =
    TOPIK2_WRITING_PROMPTS.find((p) => p.id === selectedId) ?? TOPIK2_WRITING_PROMPTS[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
          <PenTool className="w-6 h-6 text-purple-400" /> Phòng luyện Viết TOPIK II (Câu 51 • 52 • 53 • 54)
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Luyện điền câu, mô tả biểu đồ và viết bài nghị luận 600–700 ký tự.
        </p>
      </div>

      {/* Prompt selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {TOPIK2_WRITING_PROMPTS.map((p) => (
          <button
            key={p.id}
            onClick={() => setSelectedId(p.id)}
            className={`text-left rounded-xl border p-3.5 transition ${
              selectedId === p.id
                ? "bg-purple-500/15 border-purple-500 text-white"
                : "bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-600"
            }`}
          >
            <div className="text-[11px] font-bold uppercase text-purple-300">
              Câu {p.questionNumber} • Tối đa {p.maxScore}đ
            </div>
            <div className="text-sm font-semibold mt-1 line-clamp-2">{p.title}</div>
          </button>
        ))}
      </div>

      <WritingSection key={activePrompt.id} prompt={activePrompt} />

      {/* Submission history */}
      {state.writingHistory.length > 0 && (
        <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-5 space-y-3">
          <h2 className="font-bold text-white text-base">
            Lịch sử bài viết đã chấm ({state.writingHistory.length})
          </h2>
          <div className="space-y-2.5">
            {state.writingHistory.slice(0, 6).map((item) => (
              <div
                key={item.id}
                className="rounded-xl bg-slate-950/70 border border-slate-800 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0">
                  <span className="font-bold text-purple-300">
                    Câu {item.questionNumber}
                  </span>
                  <p lang="ko" className="korean-text text-slate-200 truncate mt-0.5">
                    {item.userText}
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 font-bold shrink-0">
                  {item.result.gradedBy === "rubric-local" ? "Kiểm tra hình thức" : item.result.estimatedScore + "/" + item.result.maxScore + "đ"}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
