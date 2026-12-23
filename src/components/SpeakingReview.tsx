"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { dueSpeaking } from "@/lib/speaking-review";

const SpeakingSection = dynamic(() => import("./SpeakingSection").then((m) => m.SpeakingSection), {
  loading: () => <p role="status">Đang tải câu nói…</p>,
});

const ROUND = 5;

export function SpeakingReview() {
  const { state } = useStore();
  // Snapshot the round so scored sentences stay on screen with their feedback.
  const [round, setRound] = useState<{ ko: string; vi: string }[] | null>(null);
  const due = dueSpeaking(state.speaking);
  if (!due.length && !round) return null;
  return (
    <section id="speaking" className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-3">
      <h2 className="text-lg font-bold">Câu nói đến hạn ({due.length})</h2>
      {round && <SpeakingSection sentences={round} />}
      {due.length > 0 ? (
        <button
          type="button"
          onClick={() => setRound(due.slice(0, ROUND).map(({ ko, vi }) => ({ ko, vi })))}
          className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold"
        >
          {round ? "Luyện các câu còn lại" : `Đọc lại ${Math.min(ROUND, due.length)} câu chưa đạt`}
        </button>
      ) : (
        <p role="status" className="text-sm text-emerald-200">Đã ôn hết câu nói đến hạn.</p>
      )}
    </section>
  );
}
