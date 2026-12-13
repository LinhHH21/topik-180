"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2, RotateCw, Volume2 } from "lucide-react";
import type { RomanizationMode, VocabItem } from "@/types/curriculum";
import { playKoreanAudio, prefetchKoreanAudio, stopKoreanAudio } from "@/lib/audio";
import { romanizeHangul, romanizeVocab } from "@/lib/romanize";
import { previewIntervals, type ReviewRating } from "@/lib/srs/fsrs-engine";
import { useStore } from "@/lib/store";

interface Props {
  items: VocabItem[];
  onComplete?: () => void;
  title?: string;
}

const RATING_BUTTONS: {
  rating: ReviewRating;
  keyHint: string;
  label: string;
  cls: string;
}[] = [
  { rating: "again", keyHint: "1", label: "Quên", cls: "bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border-rose-500/30" },
  { rating: "hard", keyHint: "2", label: "Khó", cls: "bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border-amber-500/30" },
  { rating: "good", keyHint: "3", label: "Tốt", cls: "bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border-emerald-500/30" },
  { rating: "easy", keyHint: "4", label: "Dễ", cls: "bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border-sky-500/30" },
];

const ROMAJA_MODES: { value: RomanizationMode; label: string }[] = [
  { value: "off", label: "Tắt" },
  { value: "back", label: "Mặt sau" },
  { value: "both", label: "2 mặt" },
];

export function VocabFlashcardPlayer({ items, onComplete, title }: Props) {
  const { state, recordVocabReview, updateSettings } = useStore();
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [done, setDone] = useState(false);
  const hasInteractedRef = useRef(false);

  const romanizationMode: RomanizationMode = state.settings.romanizationMode ?? "back";
  const safeIndex = items.length > 0 ? Math.min(index, items.length - 1) : 0;
  const current = items[safeIndex];
  const intervals = current ? previewIntervals(state.srs[current.id]) : null;
  const wordRomaja = current ? romanizeVocab(current.korean, current.pronunciation) : "";
  const exampleRomaja = current ? romanizeHangul(current.exampleKo) : "";

  // Prefetch current + next 3 cards & examples so clicking "Nghe" plays in <10ms
  useEffect(() => {
    if (done || items.length === 0) return;
    const upcoming = items.slice(safeIndex, safeIndex + 4);
    prefetchKoreanAudio(upcoming.flatMap((it) => [it.korean, it.exampleKo]));
  }, [done, items, safeIndex]);

  useEffect(() => {
    // Only auto-play after the user has interacted (avoids browser NotAllowedError on initial page load)
    if (current && !done && hasInteractedRef.current) {
      playKoreanAudio(current.korean, { audioUrl: current.audioUrl });
    }
    return () => {
      stopKoreanAudio();
    };
  }, [current, done]);

  const handleGrade = useCallback(
    (rating: ReviewRating) => {
      if (!current) return;
      hasInteractedRef.current = true;
      recordVocabReview(current.id, rating);
      setFlipped(false);
      if (index + 1 >= items.length) {
        setDone(true);
        onComplete?.();
      } else {
        setIndex((i) => i + 1);
      }
    },
    [current, index, items.length, onComplete, recordVocabReview]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (done || !current) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === "Space") {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (flipped) {
        if (e.key === "1") handleGrade("again");
        if (e.key === "2") handleGrade("hard");
        if (e.key === "3") handleGrade("good");
        if (e.key === "4") handleGrade("easy");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [current, done, flipped, handleGrade]);

  if (items.length === 0) {
    return (
      <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-8 text-center">
        <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto mb-3" />
        <h3 className="text-lg font-bold text-white">Không có thẻ nào đến hạn ôn!</h3>
        <p className="text-sm text-slate-400 mt-1">
          Bạn đã ôn hết thẻ SRS hôm nay. Hãy học thêm từ mới trong bài học ngày hiện tại.
        </p>
      </div>
    );
  }

  if (done || !current) {
    return (
      <div className="rounded-2xl bg-emerald-950/30 border border-emerald-500/30 p-8 text-center space-y-4">
        <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
        <div>
          <h3 className="text-xl font-bold text-white">Hoàn thành {items.length} thẻ từ vựng!</h3>
          <p className="text-sm text-emerald-200/80 mt-1">
            Thuật toán FSRS đã tự động tính lịch ôn tập tối ưu cho từng từ.
          </p>
        </div>
        <button
          onClick={() => {
            setIndex(0);
            setFlipped(false);
            setDone(false);
          }}
          className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm text-slate-200 font-medium"
        >
          Ôn lại lượt này
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
        <span>{title ?? "Flashcard SRS (FSRS)"}</span>
        <div className="flex items-center gap-3">
          <div className="inline-flex items-center gap-1 rounded-lg bg-slate-900 border border-slate-800 p-0.5">
            <span className="px-1.5 text-[11px] text-slate-400">Romaja:</span>
            {ROMAJA_MODES.map((m) => (
              <button
                key={m.value}
                type="button"
                onClick={() => updateSettings({ romanizationMode: m.value })}
                className={`px-2 py-0.5 rounded-md text-[11px] font-semibold transition ${
                  romanizationMode === m.value
                    ? "bg-indigo-600 text-white"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
          <span className="font-semibold text-indigo-300">
            Thẻ {safeIndex + 1} / {items.length}
          </span>
        </div>
      </div>

      <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
        <div
          className="h-full bg-indigo-500 transition-all"
          style={{ width: `${((safeIndex + 1) / items.length) * 100}%` }}
        />
      </div>

      {/* Card Surface */}
      <div
        onClick={() => setFlipped((f) => !f)}
        className="cursor-pointer rounded-3xl border border-slate-700/80 bg-gradient-to-b from-slate-900 to-slate-950 p-8 sm:p-10 min-h-[290px] flex flex-col items-center justify-center text-center shadow-xl hover:border-indigo-500/50 transition select-none"
      >
        <div className="flex items-center gap-2 mb-3">
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
            {current.level.replace("_", " ")} • {current.pos}
          </span>
        </div>

        <div className="korean-text text-4xl sm:text-5xl font-black text-white tracking-tight">
          {current.korean}
        </div>

        {romanizationMode === "both" && (
          <div className="mt-2 text-sm font-medium text-sky-300/85 tracking-wide">
            /{wordRomaja}/
          </div>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            hasInteractedRef.current = true;
            playKoreanAudio(current.korean, { audioUrl: current.audioUrl });
          }}
          className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-800 hover:bg-indigo-600 text-slate-200 text-xs font-medium transition"
        >
          <Volume2 className="w-4 h-4" /> Nghe phát âm
        </button>

        {!flipped ? (
          <div className="mt-8 flex items-center gap-1.5 text-xs text-slate-500">
            <RotateCw className="w-3.5 h-3.5" /> Chạm thẻ hoặc nhấn <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">Space</kbd> để xem nghĩa
          </div>
        ) : (
          <div className="mt-6 pt-6 border-t border-slate-800 w-full max-w-lg space-y-3">
            <div className="text-xl font-bold text-emerald-300">{current.vietnamese}</div>
            <div className="text-xs text-amber-300/90 space-y-0.5">
              <div>
                Phát âm / Biến âm: <span className="korean-text font-semibold">[{current.pronunciation}]</span>
              </div>
              {romanizationMode !== "off" && (
                <div className="text-sky-300/90 font-medium">
                  Romaja: <span className="tracking-wide">{wordRomaja}</span>
                </div>
              )}
            </div>
            <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3.5 text-left space-y-1">
              <div className="flex items-center justify-between gap-2">
                <p className="korean-text text-sm text-sky-200 font-medium">{current.exampleKo}</p>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    hasInteractedRef.current = true;
                    playKoreanAudio(current.exampleKo);
                  }}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-indigo-600 text-slate-300 shrink-0"
                  aria-label="Nghe câu ví dụ"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                </button>
              </div>
              {romanizationMode !== "off" && (
                <p className="text-[11px] text-sky-400/75 italic">{exampleRomaja}</p>
              )}
              <p className="text-xs text-slate-400">{current.exampleVi}</p>
            </div>
          </div>
        )}
      </div>

      {/* SRS Rating Controls */}
      {flipped && intervals && (
        <div className="grid grid-cols-4 gap-2.5">
          {RATING_BUTTONS.map((btn) => (
            <button
              key={btn.rating}
              onClick={() => handleGrade(btn.rating)}
              className={`rounded-xl border px-3 py-3 text-center transition ${btn.cls}`}
            >
              <div className="text-sm font-bold">
                {btn.label}{" "}
                <span className="text-[11px] opacity-60">[{btn.keyHint}]</span>
              </div>
              <div className="text-[11px] opacity-80 mt-0.5">{intervals[btn.rating]}</div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
