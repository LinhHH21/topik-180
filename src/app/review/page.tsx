"use client";

import { useEffect, useMemo, useState } from "react";
import GrammarReview from "@/components/GrammarReview";
import { SpeakingReview } from "@/components/SpeakingReview";
import { RotateCcw, Sparkles } from "lucide-react";
import { useStore } from "@/lib/store";
import type { VocabItem } from "@/types/curriculum";
import dynamic from "next/dynamic";

const VocabFlashcardPlayer = dynamic(() => import("@/components/VocabFlashcardPlayer").then(m => m.VocabFlashcardPlayer), {
  loading: () => <p role="status">Đang tải thẻ…</p>,
});

const CompareGrammar = dynamic(() => import("@/components/CompareGrammar").then(m => m.CompareGrammar));

export default function ReviewPage() {
  const { state, hydrated, dueSrsIds } = useStore();
  const [practiceStarterDeck, setPracticeStarterDeck] = useState(false);
  // Snapshot the active review session so grading cards does not shrink `items` mid-session
  const [sessionQueue, setSessionQueue] = useState<VocabItem[] | null>(null);

  const [starterItems, setStarterItems] = useState<VocabItem[]>([]);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const day = state.settings.currentDay;
  const custom = useMemo(() => new Map(state.customVocab?.map(v => [v.id, v])), [state.customVocab]);
  const due = useMemo(() => dueSrsIds.filter(id => custom.has(id) || /^v-d\d{3}-\d+$/.test(id)), [dueSrsIds, custom]);
  const starter = !due.length && practiceStarterDeck;

  useEffect(() => {
    if (!hydrated || sessionQueue || (!due.length && !starter)) return;
    const controller = new AbortController();
    async function load() {
      setFailed(false);
      const ids = due.filter(id => !custom.has(id));
      let cards: VocabItem[] = [];
      if (starter || ids.length) {
        const response = await fetch("/api/review", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify(starter ? { day } : { ids }),
        });
        if (!response.ok) throw Error();
        cards = await response.json();
      }
      if (controller.signal.aborted) return;
      if (starter) return setStarterItems(cards);
      const lookup = new Map(cards.map(v => [v.id, v]));
      const deck = due.map(id => custom.get(id) ?? lookup.get(id)).filter((v): v is VocabItem => !!v);
      if (!deck.length) throw Error();
      setSessionQueue(deck);
    }
    load().catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [custom, day, due, hydrated, retry, sessionQueue, starter]);

  const vocabCards = Object.values(state.srs).filter(card => !card.vocabId.startsWith("grammar:"));
  const totalLearned = vocabCards.filter((card) => card.reps > 0).length;
  const matureCount = vocabCards.filter(
    (c) => Number.isFinite(c.scheduledDays) && c.scheduledDays >= 7
  ).length;

  const activeDueDeck = sessionQueue && sessionQueue.length > 0 ? sessionQueue : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <RotateCcw className="w-6 h-6 text-sky-400" /> Ôn tập từ vựng, ngữ pháp và câu nói
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Ôn mẫu ngữ pháp bằng cách tự điền vào câu. Phần thẻ từ vựng bên dưới có lịch ôn riêng.
          </p>
        </div>

        <div className="flex gap-3 text-xs">
          <div className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800">
            <span className="text-slate-400">Từ đến hạn: </span>
            <strong className="text-rose-300">{due.length}</strong>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800">
            <span className="text-slate-400">Từ đã học: </span>
            <strong className="text-sky-300">{totalLearned}</strong>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800">
            <span className="text-slate-400">Nhớ sâu (≥7 ngày): </span>
            <strong className="text-emerald-300">{matureCount}</strong>
          </div>
        </div>
      </div>

      <GrammarReview />
      {hydrated && <SpeakingReview />}

      {activeDueDeck ? (
        <VocabFlashcardPlayer
          items={activeDueDeck}
          title={`Hàng đợi ôn tập SRS hôm nay (${activeDueDeck.length} thẻ)`}
        />
      ) : failed ? (
        <button onClick={() => setRetry(n => n + 1)}>Không tải được thẻ · Thử lại</button>
      ) : due.length || (starter && !starterItems.length) ? (
        <p role="status">Đang tải thẻ…</p>
      ) : starter ? (
        <VocabFlashcardPlayer
          items={starterItems}
          title={`Luyện nhanh từ vựng Ngày ${state.settings.currentDay}`}
        />
      ) : (
        <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-8 text-center space-y-4">
          <Sparkles className="w-10 h-10 text-indigo-400 mx-auto" />
          <div>
            <h2 className="text-lg font-bold text-white">
              Hiện chưa có thẻ từ vựng nào đến hạn ôn!
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Mỗi từ bạn học trong bài ngày hoặc bấm &quot;+ Thêm vào SRS&quot; ở bài đọc sẽ tự động lên lịch tại đây.
            </p>
          </div>
          <button
            onClick={() => setPracticeStarterDeck(true)}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold"
          >
            Học ngay bộ thẻ Ngày {state.settings.currentDay}
          </button>
        </div>
      )}
      {hydrated && <CompareGrammar phase={day > 120 ? 3 : day > 60 ? 2 : 1} />}
    </div>
  );
}
