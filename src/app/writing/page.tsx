"use client";

import { useRef, useState } from "react";
import { PenTool } from "lucide-react";
import { TOPIK2_WRITING_PROMPTS } from "@/data/writing-prompts";
import { WritingSection } from "@/components/WritingSection";
import { WritingHistory } from "@/components/WritingHistory";

export default function WritingStudioPage() {
  const [selectedId, setSelectedId] = useState(TOPIK2_WRITING_PROMPTS[0].id);
  const [rewrite, setRewrite] = useState({ text: "", n: 0 });
  const editorRef = useRef<HTMLDivElement>(null);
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
            onClick={() => {
              setSelectedId(p.id);
              setRewrite({ text: "", n: rewrite.n });
            }}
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

      <div ref={editorRef} className="scroll-mt-20">
        <WritingSection key={activePrompt.id + rewrite.n} prompt={activePrompt} initialText={rewrite.text} />
      </div>

      <WritingHistory
        onRewrite={(promptId, text) => {
          setSelectedId(promptId);
          setRewrite({ text, n: rewrite.n + 1 });
          editorRef.current?.scrollIntoView({ block: "start" });
        }}
      />
    </div>
  );
}
