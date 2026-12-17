"use client";

import { useEffect, useMemo, useState } from "react";
import { RotateCcw, Sparkles } from "lucide-react";
import { useStore } from "@/lib/store";
import { getLessonByDay, getVocabById } from "@/data/curriculum";
import type { VocabItem } from "@/types/curriculum";
import { VocabFlashcardPlayer } from "@/components/VocabFlashcardPlayer";

export default function ReviewPage() {
  const { state, hydrated, dueSrsIds } = useStore();
  const [practiceStarterDeck, setPracticeStarterDeck] = useState(false);
  // Snapshot the active review session so grading cards does not shrink `items` mid-session
  const [sessionQueue, setSessionQueue] = useState<VocabItem[] | null>(null);

  const dueItems = useMemo(() => {
    const customMap = new Map((state.customVocab ?? []).map((v) => [v.id, v]));
    const items: VocabItem[] = [];
    for (const id of dueSrsIds) {
      const v = customMap.get(id) ?? getVocabById(id);
      if (v) items.push(v);
    }
    return items;
  }, [dueSrsIds, state.customVocab]);

  useEffect(() => {
    if (!hydrated) return;
    if (sessionQueue === null && dueItems.length > 0) {
      setSessionQueue(dueItems);
    }
  }, [hydrated, dueItems, sessionQueue]);

  const starterItems = useMemo(
    () => getLessonByDay(state.settings.currentDay).vocab,
    [state.settings.currentDay]
  );

  const totalLearned = Object.values(state.srs).filter((card) => card.reps > 0).length;
  const matureCount = Object.values(state.srs).filter(
    (c) => Number.isFinite(c.scheduledDays) && c.scheduledDays >= 7
  ).length;

  const activeDueDeck = sessionQueue && sessionQueue.length > 0 ? sessionQueue : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <RotateCcw className="w-6 h-6 text-sky-400" /> Ôn tập từ vựng SRS (FSRS)
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Ôn đúng lúc sắp quên giúp ghi nhớ hàng nghìn từ vựng TOPIK trong 6 tháng với thời gian ngắn nhất.
          </p>
        </div>

        <div className="flex gap-3 text-xs">
          <div className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800">
            <span className="text-slate-400">Đến hạn: </span>
            <strong className="text-rose-300">{dueItems.length}</strong>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800">
            <span className="text-slate-400">Tổng đã học: </span>
            <strong className="text-sky-300">{totalLearned}</strong>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800">
            <span className="text-slate-400">Nhớ sâu (≥7 ngày): </span>
            <strong className="text-emerald-300">{matureCount}</strong>
          </div>
        </div>
      </div>

      {activeDueDeck ? (
        <VocabFlashcardPlayer
          items={activeDueDeck}
          title={`Hàng đợi ôn tập SRS hôm nay (${activeDueDeck.length} thẻ)`}
          onComplete={() => {
            // Allow reloading any newly due cards if user wants another round
          }}
        />
      ) : practiceStarterDeck ? (
        <VocabFlashcardPlayer
          items={starterItems}
          title={`Luyện nhanh từ vựng Ngày ${state.settings.currentDay}`}
        />
      ) : (
        <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-8 text-center space-y-4">
          <Sparkles className="w-10 h-10 text-indigo-400 mx-auto" />
          <div>
            <h2 className="text-lg font-bold text-white">
              Hiện chưa có thẻ SRS nào đến hạn ôn!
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
    </div>
  );
}
