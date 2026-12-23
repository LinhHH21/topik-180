"use client";

import dynamic from "next/dynamic";
import { NaverLookup } from "./NaverDictionary";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Headphones,
  Keyboard,
  Layers,
  RotateCw,
  ScanSearch,
  Shuffle,
  Sparkles,
  Timer,
  Volume2,
  XCircle,
} from "lucide-react";
import type { RomanizationMode, VocabItem } from "@/types/curriculum";
import {
  decomposeKoreanWordToSyllables,
  explainPronunciationRulesVi,
} from "@/data/hangul-guide";
import { playKoreanAudio, prefetchKoreanAudio, stopKoreanAudio } from "@/lib/audio";
import { romanizeHangul, romanizeVocab } from "@/lib/romanize";
import { previewIntervals, type ReviewRating } from "@/lib/srs/fsrs-engine";
import { lessonModules } from "@/lib/lesson-modules";
import { useStore } from "@/lib/store";
import { isInteractiveTarget, isTextEntryTarget, useShortcutsEnabled } from "@/lib/shortcuts";
import { AudioSpeedToggle } from "./AudioSpeedToggle";

interface Props {
  items: VocabItem[];
  lessonDay?: number;
  title?: string;
}

type StudyMode = "flashcard" | "audio_quiz" | "matching" | "typing";

const VocabTyping = dynamic(() => lessonModules.VocabTyping().then((m) => m.VocabTyping), {
  loading: () => <p role="status" className="p-4 text-slate-400">Đang tải bài gõ từ…</p>,
});
type ChunkMode = "part1" | "part2" | "all";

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

const POS_VI: Record<string, string> = {
  noun: "danh từ",
  verb: "động từ",
  adj: "tính từ",
  adjective: "tính từ",
  adv: "trạng từ",
  adverb: "trạng từ",
  phrase: "cụm từ",
  expression: "biểu hiện",
  particle: "tiểu từ",
  pronoun: "đại từ",
  number: "số từ",
  counter: "từ chỉ đơn vị",
  interjection: "thán từ",
  custom: "từ tự thêm",
};

function deterministicShuffle<T>(arr: T[], seed: number): T[] {
  const copy = [...arr];
  let s = seed + 1;
  for (let i = copy.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) % 4294967296;
    const j = s % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function VocabFlashcardPlayer({ items, lessonDay, title }: Props) {
  const { state, recordVocabReview, updateSettings, markDayStep, rememberPosition } = useStore();
  const saved = lessonDay ? state.positions?.[lessonDay] : undefined;
  const [showOptions, setShowOptions] = useState(false);
  const [sessionCards, setSessionCards] = useState<Set<string>>(() => new Set());
  const reviewed = useMemo(() => lessonDay
    ? new Set(items.filter((item) => state.srs[item.id]?.reps > 0).map((item) => item.id))
    : sessionCards, [items, lessonDay, state.srs, sessionCards]);
  const vocabDone = lessonDay && state.progress[lessonDay]?.vocabDone;
  useEffect(() => {
    if (lessonDay && !vocabDone && items.length && reviewed.size === items.length) {
      markDayStep(lessonDay, "vocabDone");
    }
  }, [lessonDay, items.length, reviewed.size, vocabDone, markDayStep]);
  const [mode, setMode] = useState<StudyMode>("flashcard");

  // --- Newbie bite-sized chunk pacing (Hiệp 1: 8 từ / Hiệp 2: 8 từ / Cả 16 từ) ---
  const canSplitChunks = items.length > 8;
  const splitPoint = Math.ceil(items.length / 2);
  const [chunkMode, setChunkMode] = useState<ChunkMode>(canSplitChunks ? saved?.chunk ?? "part1" : "all");
  const completedChunks = {
    part1: items.slice(0, splitPoint).every((v) => reviewed.has(v.id)),
    part2: items.slice(splitPoint).every((v) => reviewed.has(v.id)),
  };

  const activeItems = useMemo(() => {
    if (!canSplitChunks || chunkMode === "all") return items;
    return chunkMode === "part1" ? items.slice(0, splitPoint) : items.slice(splitPoint);
  }, [canSplitChunks, chunkMode, items, splitPoint]);

  // --- Mode 1: Flashcard state ---
  const [index, setIndex] = useState(saved?.index ?? 0);
  const [flipped, setFlipped] = useState(false);
  const [done, setDone] = useState(false);
  const [showSyllableXRay, setShowSyllableXRay] = useState(false);
  const hasInteractedRef = useRef(false);

  // --- Mode 2: Audio-First Reflex Quiz state ---
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizSelected, setQuizSelected] = useState<string | null>(null);
  const [quizCorrectCount, setQuizCorrectCount] = useState(0);
  const [quizDone, setQuizDone] = useState(false);
  const [quizRate, setQuizRate] = useState(0.85);

  // --- Mode 3: Fast Matching Game state ---
  const [matchRoundSeed, setMatchRoundSeed] = useState(1);
  const [selectedKoId, setSelectedKoId] = useState<string | null>(null);
  const [selectedViId, setSelectedViId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<Set<string>>(() => new Set());
  const [wrongPair, setWrongPair] = useState<[string, string] | null>(null);
  const [matchMistakes, setMatchMistakes] = useState(0);
  const [matchStartMs, setMatchStartMs] = useState<number | null>(null);
  const [matchElapsedSec, setMatchElapsedSec] = useState(0);

  const romanizationMode: RomanizationMode = state.settings.romanizationMode ?? "back";
  const safeIndex = activeItems.length > 0 ? Math.min(index, activeItems.length - 1) : 0;
  const current = activeItems[safeIndex];
  const pendingIndex = done ? items.findIndex((item) => !reviewed.has(item.id)) : -1;
  useEffect(() => {
    if (!lessonDay) return;
    if (pendingIndex >= 0 && canSplitChunks) {
      rememberPosition(lessonDay, {
        tab: "vocab",
        chunk: pendingIndex < splitPoint ? "part1" : "part2",
        index: pendingIndex < splitPoint ? pendingIndex : pendingIndex - splitPoint,
      });
    } else {
      rememberPosition(lessonDay, { tab: "vocab", chunk: chunkMode, index: safeIndex });
    }
  }, [lessonDay, chunkMode, safeIndex, pendingIndex, canSplitChunks, splitPoint, rememberPosition]);
  const intervals = current ? previewIntervals(state.srs[current.id]) : null;
  const wordRomaja = current ? romanizeVocab(current.korean, current.pronunciation) : "";
  const exampleRomaja = current ? romanizeHangul(current.exampleKo) : "";
  const pronInfo = useMemo(
    () => (current ? explainPronunciationRulesVi(current.korean, current.pronunciation) : null),
    [current]
  );
  const syllableBreakdown = useMemo(
    () => (current ? decomposeKoreanWordToSyllables(current.korean) : []),
    [current]
  );

  const quizCurrent =
    activeItems.length > 0 ? activeItems[Math.min(quizIdx, activeItems.length - 1)] : undefined;
  const quizPronInfo = useMemo(
    () =>
      quizCurrent
        ? explainPronunciationRulesVi(quizCurrent.korean, quizCurrent.pronunciation)
        : null,
    [quizCurrent]
  );

  const switchChunk = (nextChunk: ChunkMode) => {
    stopKoreanAudio();
    setChunkMode(nextChunk);
    setIndex(0);
    setFlipped(false);
    setDone(false);
    setShowSyllableXRay(false);
    setQuizIdx(0);
    setQuizSelected(null);
    setQuizCorrectCount(0);
    setQuizDone(false);
    setSelectedKoId(null);
    setSelectedViId(null);
    setMatchedIds(new Set());
    setWrongPair(null);
    setMatchMistakes(0);
    setMatchStartMs(null);
    setMatchElapsedSec(0);
  };

  const quizOptions = useMemo(() => {
    if (!quizCurrent) return [];
    const distractors: string[] = [];
    for (const it of items) {
      if (it.vietnamese !== quizCurrent.vietnamese && !distractors.includes(it.vietnamese)) {
        distractors.push(it.vietnamese);
      }
    }
    for (const meaning of ["học sinh", "gia đình", "trường học", "bạn bè", "thư viện", "công việc", "nhà hàng"]) {
      if (distractors.length >= 6) break;
      if (meaning !== quizCurrent.vietnamese && !distractors.includes(meaning)) {
        distractors.push(meaning);
      }
    }
    const picked = deterministicShuffle(distractors, quizIdx * 17 + quizCurrent.korean.charCodeAt(0)).slice(0, 3);
    return deterministicShuffle([quizCurrent.vietnamese, ...picked], quizIdx * 31 + 7);
  }, [items, quizCurrent, quizIdx]);

  // Matching board slice (up to 6 pairs per round)
  const matchItems = useMemo(() => activeItems.slice(0, 6), [activeItems]);
  const shuffledKo = useMemo(
    () => deterministicShuffle(matchItems, matchRoundSeed * 13),
    [matchItems, matchRoundSeed]
  );
  const shuffledVi = useMemo(
    () => deterministicShuffle(matchItems, matchRoundSeed * 29 + 5),
    [matchItems, matchRoundSeed]
  );
  const matchFinished = matchItems.length > 0 && matchedIds.size >= matchItems.length;

  // Prefetch current + next 3 cards & examples so clicking "Nghe" plays in <10ms
  useEffect(() => {
    if (done || activeItems.length === 0) return;
    const upcoming = activeItems.slice(safeIndex, safeIndex + 2);
    prefetchKoreanAudio(upcoming.map((it) => it.korean));
  }, [done, activeItems, safeIndex]);

  // Prefetch matching board words
  useEffect(() => {
    if (mode === "matching") {
      prefetchKoreanAudio(matchItems.map((it) => it.korean));
    }
  }, [mode, matchItems]);

  // Live timer for Matching Game
  useEffect(() => {
    if (mode !== "matching" || matchStartMs === null || matchFinished) return;
    const id = setInterval(() => {
      setMatchElapsedSec(Math.floor((Date.now() - matchStartMs) / 1000));
    }, 250);
    return () => clearInterval(id);
  }, [mode, matchStartMs, matchFinished]);

  useEffect(() => {
    // Only auto-play after the user has interacted (avoids browser NotAllowedError on initial page load)
    if (mode === "flashcard" && current && !done && hasInteractedRef.current) {
      playKoreanAudio(current.korean, { audioUrl: current.audioUrl });
    }
    return () => {
      stopKoreanAudio();
    };
  }, [current, done, mode]);

  const handleGrade = useCallback(
    (rating: ReviewRating) => {
      if (!current) return;
      hasInteractedRef.current = true;
      recordVocabReview(current.id, rating);
      setFlipped(false);
      setShowSyllableXRay(false);
      if (!lessonDay) setSessionCards((prev) => new Set(prev).add(current.id));
      const pending = activeItems.findIndex((item) => item.id !== current.id && !reviewed.has(item.id));
      if (safeIndex + 1 < activeItems.length) setIndex(safeIndex + 1);
      else if (pending >= 0) setIndex(pending);
      else setDone(true);
    },
    [activeItems, current, safeIndex, lessonDay, reviewed, recordVocabReview]
  );

  const markSessionCard = useCallback((id: string) => setSessionCards((prev) => new Set(prev).add(id)), []);

  const handlePrevCard = useCallback(() => {
    if (safeIndex <= 0) return;
    hasInteractedRef.current = true;
    setFlipped(false);
    setShowSyllableXRay(false);
    setIndex(safeIndex - 1);
  }, [safeIndex]);

  const handleNextCard = useCallback(() => {
    if (safeIndex + 1 >= activeItems.length) return;
    hasInteractedRef.current = true;
    setFlipped(false);
    setShowSyllableXRay(false);
    setIndex(safeIndex + 1);
  }, [activeItems.length, safeIndex]);

  const shortcutsOn = useShortcutsEnabled();
  useEffect(() => {
    if (mode !== "flashcard" || !shortcutsOn) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (done || !current || document.querySelector("dialog[open]")) return;
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      // Typing always wins; Space on a focused button/link activates that control instead.
      if (isTextEntryTarget(e.target)) return;
      if (e.code === "Space" && isInteractiveTarget(e.target)) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlePrevCard();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handleNextCard();
      } else if (e.code === "Space") {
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
  }, [current, done, flipped, handleGrade, handleNextCard, handlePrevCard, mode, shortcutsOn]);

  // Swipe left/right on the card to move between cards. Mostly-vertical or short moves are ignored
  // so the page still scrolls normally.
  const swipeRef = useRef<{ x: number; y: number } | null>(null);
  const swipedAtRef = useRef(0);
  const onCardTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    swipeRef.current = e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
  };
  const onCardTouchEnd = (e: React.TouchEvent) => {
    const start = swipeRef.current;
    swipeRef.current = null;
    const t = e.changedTouches[0];
    if (!start || !t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    swipedAtRef.current = Date.now();
    if (dx < 0) handleNextCard();
    else handlePrevCard();
  };

  const handleSelectQuizOption = (option: string) => {
    if (!quizCurrent || quizSelected !== null) return;
    setQuizSelected(option);
    const isCorrect = option === quizCurrent.vietnamese;
    if (isCorrect) {
      setQuizCorrectCount((c) => c + 1);
      recordVocabReview(quizCurrent.id, "good");
    } else {
      recordVocabReview(quizCurrent.id, "again");
    }
  };

  const handleNextQuiz = () => {
    if (quizIdx + 1 >= activeItems.length) {
      setQuizDone(true);
    } else {
      const nextIdx = quizIdx + 1;
      setQuizIdx(nextIdx);
      setQuizSelected(null);
      const nextItem = activeItems[nextIdx];
      if (nextItem) {
        playKoreanAudio(nextItem.korean, { rate: quizRate });
      }
    }
  };

  const resetMatching = () => {
    setMatchRoundSeed((s) => s + 1);
    setSelectedKoId(null);
    setSelectedViId(null);
    setMatchedIds(new Set());
    setWrongPair(null);
    setMatchMistakes(0);
    setMatchStartMs(null);
    setMatchElapsedSec(0);
  };

  const checkMatchPair = (koId: string, viId: string) => {
    if (koId === viId) {
      const next = new Set(matchedIds);
      next.add(koId);
      setMatchedIds(next);
      setSelectedKoId(null);
      setSelectedViId(null);
      setWrongPair(null);
      recordVocabReview(koId, "good");

    } else {
      setWrongPair([koId, viId]);
      setMatchMistakes((m) => m + 1);
      setTimeout(() => {
        setSelectedKoId(null);
        setSelectedViId(null);
        setWrongPair(null);
      }, 480);
    }
  };

  const handlePickKo = (item: VocabItem) => {
    if (matchedIds.has(item.id) || wrongPair) return;
    if (matchStartMs === null) setMatchStartMs(Date.now());
    playKoreanAudio(item.korean, { rate: 0.9 });
    setSelectedKoId(item.id);
    if (selectedViId) {
      checkMatchPair(item.id, selectedViId);
    }
  };

  const handlePickVi = (item: VocabItem) => {
    if (matchedIds.has(item.id) || wrongPair) return;
    if (matchStartMs === null) setMatchStartMs(Date.now());
    setSelectedViId(item.id);
    if (selectedKoId) {
      checkMatchPair(selectedKoId, item.id);
    }
  };

  if (items.length === 0) {
    return (
      <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-8 text-center">
        <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto mb-3" />
        <h3 className="text-lg font-bold text-white">Không có thẻ nào đến hạn ôn!</h3>
        <p className="text-sm text-slate-400 mt-1">
          Bạn đã ôn hết thẻ SRS hôm nay. Hãy học thêm từ mới trong bài học ngày hiện tại hoặc thêm từ riêng ở mục Từ điển.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <button aria-expanded={showOptions} onClick={()=>setShowOptions(!showOptions)} className="w-full text-xs text-indigo-200 p-2 rounded-lg bg-indigo-950 sm:hidden">
          {mode === "flashcard" ? "Lật thẻ" : mode === "audio_quiz" ? "Phản xạ tai" : mode === "matching" ? "Ghép cặp" : "Tự gõ từ"} · Chế độ, Romaja và hiệp học
        </button>
        <div className={showOptions ? "space-y-2 mt-2" : "hidden sm:block space-y-2"}>
      <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            aria-pressed={mode === "flashcard"}
            onClick={() => {
              stopKoreanAudio();
              setMode("flashcard");
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
              mode === "flashcard"
                ? "bg-indigo-600 text-white"
                : "bg-slate-950/70 text-slate-300 hover:text-white hover:bg-slate-800"
            }`}
          >
            <Layers className="w-3.5 h-3.5" /> 1. Lật thẻ FSRS
          </button>
          <button
            type="button"
            aria-pressed={mode === "audio_quiz"}
            onClick={() => {
              stopKoreanAudio();
              setMode("audio_quiz");
              setQuizIdx(0);
              setQuizSelected(null);
              setQuizCorrectCount(0);
              setQuizDone(false);
              if (activeItems[0]) {
                playKoreanAudio(activeItems[0].korean, { rate: quizRate });
              }
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
              mode === "audio_quiz"
                ? "bg-sky-700 text-white"
                : "bg-slate-950/70 text-slate-300 hover:text-white hover:bg-slate-800"
            }`}
          >
            <Headphones className="w-3.5 h-3.5" /> 2. Phản xạ Tai (Nghe chọn nghĩa)
          </button>
          {activeItems.length >= 3 && (
            <button
              type="button"
              aria-pressed={mode === "matching"}
              onClick={() => {
                stopKoreanAudio();
                setMode("matching");
                resetMatching();
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                mode === "matching"
                  ? "bg-emerald-700 text-white"
                  : "bg-slate-950/70 text-slate-300 hover:text-white hover:bg-slate-800"
              }`}
            >
              <Shuffle className="w-3.5 h-3.5" /> 3. Ghép cặp nhanh (30s)
            </button>
          )}
          <button
            type="button"
            aria-pressed={mode === "typing"}
            onClick={() => {
              stopKoreanAudio();
              setMode("typing");
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
              mode === "typing"
                ? "bg-violet-700 text-white"
                : "bg-slate-950/70 text-slate-300 hover:text-white hover:bg-slate-800"
            }`}
          >
            <Keyboard className="w-3.5 h-3.5" /> {activeItems.length >= 3 ? 4 : 3}. Tự gõ từ (Việt → Hàn)
          </button>
        </div>

        <div className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
          <span aria-hidden="true">Tốc độ đọc:</span>
          <AudioSpeedToggle />
        </div>
        {mode === "flashcard" && (
          <div className="inline-flex items-center gap-1 rounded-xl bg-slate-950/80 border border-slate-800 p-1 text-[11px]">
            <span className="px-2 text-slate-400">Romaja:</span>
            {ROMAJA_MODES.map((m) => (
              <button
                key={m.value}
                type="button"
                aria-pressed={romanizationMode === m.value}
                onClick={() => updateSettings({ romanizationMode: m.value })}
                className={`px-2 py-1 rounded-lg font-medium transition ${
                  romanizationMode === m.value
                    ? "bg-indigo-600 text-white"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Newbie Bite-Sized Chunk Switcher (8 + 8 words so beginners aren't overwhelmed) */}
      {canSplitChunks && (
        <div className="rounded-2xl bg-slate-900/60 border border-slate-800 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="text-slate-300">
            <span className="font-bold text-sky-300">Nhịp học người mới:</span>{" "}
            Đã chấm {reviewed.size}/{items.length} thẻ
          </div>
          <div className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-slate-950 border border-slate-800 p-1 text-[11px]">
            <button
              type="button"
              aria-pressed={chunkMode === "part1"}
              onClick={() => switchChunk("part1")}
              className={`px-2.5 py-1 rounded-lg font-semibold transition inline-flex items-center gap-1 ${
                chunkMode === "part1"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Hiệp 1 (1–{splitPoint})
              {completedChunks.part1 && <CheckCircle2 className="w-3 h-3 text-emerald-300" />}
            </button>
            <button
              type="button"
              aria-pressed={chunkMode === "part2"}
              onClick={() => switchChunk("part2")}
              className={`px-2.5 py-1 rounded-lg font-semibold transition inline-flex items-center gap-1 ${
                chunkMode === "part2"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Hiệp 2 ({splitPoint + 1}–{items.length})
              {completedChunks.part2 && <CheckCircle2 className="w-3 h-3 text-emerald-300" />}
            </button>
            <button
              type="button"
              aria-pressed={chunkMode === "all"}
              onClick={() => switchChunk("all")}
              className={`px-2.5 py-1 rounded-lg font-semibold transition ${
                chunkMode === "all"
                  ? "bg-sky-700 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Cả {items.length} từ
            </button>
          </div>
        </div>
      )}

      {/* ==================== MODE 1: FLASHCARD FSRS ==================== */}
        </div>
      </div>
      {mode === "flashcard" && (
        <>
          {done || !current ? (
            <div className="rounded-2xl bg-emerald-950/30 border border-emerald-500/30 p-8 text-center space-y-4">
              <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
              <div>
                <h3 className="text-xl font-bold text-white">
                  Đã chấm {reviewed.size}/{items.length} thẻ
                </h3>
                <p className="text-sm text-emerald-200/80 mt-1">
                  {reviewed.size === items.length
                    ? "Bạn đã hoàn thành bộ thẻ. Lịch ôn tiếp theo đã được cập nhật."
                    : "Tiếp tục với những thẻ bạn chưa chấm."}
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                {canSplitChunks && reviewed.size < items.length && (
                  <button
                    type="button"
                    onClick={() => {
                      const pending = items.findIndex((item) => !reviewed.has(item.id));
                      switchChunk(pending < splitPoint ? "part1" : "part2");
                      setIndex(pending < splitPoint ? pending : pending - splitPoint);
                    }}
                    className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-sm text-white font-bold"
                  >
                    Tiếp tục Hiệp {completedChunks.part1 ? 2 : 1} ({items.length - reviewed.size} từ còn lại) →
                  </button>
                )}
                <button
                  onClick={() => {
                    setIndex(0);
                    setFlipped(false);
                    setDone(false);
                    setShowSyllableXRay(false);
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm text-slate-200 font-medium"
                >
                  Ôn lại lượt này
                </button>
                <button
                  onClick={() => {
                    setMode("audio_quiz");
                    setQuizIdx(0);
                    setQuizSelected(null);
                    setQuizCorrectCount(0);
                    setQuizDone(false);
                    if (activeItems[0]) playKoreanAudio(activeItems[0].korean, { rate: quizRate });
                  }}
                  className="px-4 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-sm text-white font-semibold inline-flex items-center gap-1.5"
                >
                  <Headphones className="w-4 h-4" /> Test Phản xạ Tai ngay
                </button>
                <button
                  onClick={() => setMode("typing")}
                  className="px-4 py-2 rounded-xl bg-violet-700 hover:bg-violet-800 text-sm text-white font-semibold inline-flex items-center gap-1.5"
                >
                  <Keyboard className="w-4 h-4" /> Tự gõ từ vừa học
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>
                  {title || "Flashcard từ vựng FSRS"}
                  {canSplitChunks && chunkMode !== "all" && (
                    <span className="ml-1.5 text-sky-300 font-semibold">
                      • {chunkMode === "part1" ? "Hiệp 1" : "Hiệp 2"}
                    </span>
                  )}
                </span>
                <span>
                  Thẻ <strong className="text-white">{safeIndex + 1}</strong> / {activeItems.length}
                </span>
              </div>

              <div className="flex justify-end">
                <NaverLookup word={current.korean} />
              </div>
              {/* Progress bar */}
              <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 to-sky-400 transition-all"
                  style={{ width: `${((safeIndex + (flipped ? 0.5 : 0)) / activeItems.length) * 100}%` }}
                />
              </div>

              {/* Card Body */}
              <div
                role="button"
                aria-label={flipped ? "Xem lại mặt trước" : "Xem nghĩa của " + current.korean}
                tabIndex={0}
                onClick={() => {
                  // A swipe ends with a synthetic click on some browsers; don't flip after one.
                  if (Date.now() - swipedAtRef.current < 400) return;
                  setFlipped((f) => !f);
                }}
                onKeyDown={(e) => {
                  if (e.target !== e.currentTarget) return;
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setFlipped((f) => !f);
                  }
                }}
                onTouchStart={onCardTouchStart}
                onTouchEnd={onCardTouchEnd}
                className="touch-pan-y min-h-[195px] sm:min-h-[290px] rounded-2xl bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 hover:border-indigo-500/40 p-3 sm:p-8 flex flex-col items-center justify-center text-center cursor-pointer transition shadow-xl"
              >
                <div className="flex items-center gap-2 mb-3">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                    {current.level.replace("_", " ")} • {POS_VI[current.pos] ?? current.pos}{current.supplemental ? " · Từ bổ trợ" : ""}
                  </span>
                </div>

                <div lang="ko" className="korean-text text-4xl sm:text-5xl font-black text-white tracking-tight">
                  {current.korean}
                </div>

                {romanizationMode === "both" && (
                  <div className="mt-2 text-sm font-medium text-sky-300/85 tracking-wide">
                    /{wordRomaja}/
                  </div>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      hasInteractedRef.current = true;
                      playKoreanAudio(current.korean, { audioUrl: current.audioUrl });
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-800 hover:bg-indigo-600 text-slate-200 text-xs font-medium transition"
                  >
                    <Volume2 className="w-4 h-4" /> Nghe phát âm
                  </button>
                  {syllableBreakdown.length > 0 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowSyllableXRay((s) => !s);
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                        showSyllableXRay
                          ? "bg-sky-500/20 border-sky-400/50 text-sky-200"
                          : "bg-slate-900/90 border-slate-700 text-slate-300 hover:border-sky-400/60 hover:text-sky-200"
                      }`}
                    >
                      <ScanSearch className="w-3.5 h-3.5" />
                      {showSyllableXRay ? "Ẩn soi ghép âm" : "Soi ghép âm"}
                    </button>
                  )}
                </div>

                {/* Syllable-by-syllable X-Ray for beginners who forget Hangul combining/patchim */}
                {showSyllableXRay && syllableBreakdown.length > 0 && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="mt-4 w-full max-w-lg rounded-xl bg-slate-900/95 border border-sky-500/35 p-3 text-left space-y-2 cursor-default"
                  >
                    <div className="text-[11px] font-bold text-sky-300 flex items-center justify-between">
                      <span>Mổ xẻ từng chữ (bấm từng ô để nghe âm tiết)</span>
                      <span className="text-[10px] text-slate-400 font-normal">Đầu + Nguyên âm + Đáy</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {syllableBreakdown.map((syl, sIdx) => (
                        <button
                          key={`${syl.char}-${sIdx}`}
                          type="button"
                          onClick={() => playKoreanAudio(syl.char, { rate: 0.8 })}
                          className="flex-1 min-w-[100px] rounded-lg bg-slate-950/90 hover:bg-slate-800 border border-slate-800 p-2 text-center transition"
                        >
                          <div lang="ko" className="korean-text text-xl font-black text-white">{syl.char}</div>
                          <div lang="ko" className="mt-1 flex items-center justify-center gap-1 text-xs font-bold korean-text">
                            <span className="px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-200">
                              {syl.initial}
                            </span>
                            <span className="text-slate-600">+</span>
                            <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-200">
                              {syl.vowel}
                            </span>
                            {syl.patchim && (
                              <>
                                <span className="text-slate-600">+</span>
                                <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-200">
                                  {syl.patchim}
                                </span>
                              </>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-400 mt-1">{syl.patchimSoundVi}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {!flipped ? (
                  <div className="mt-3 sm:mt-8 flex items-center gap-1.5 text-xs text-slate-400">
                    <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                    {shortcutsOn ? (
                      <span className="kbd-hint">
                        Bấm thẻ hoặc nhấn{" "}
                        <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">Space</kbd> để xem nghĩa
                      </span>
                    ) : (
                      <span className="kbd-hint">Bấm thẻ để xem nghĩa</span>
                    )}
                    <span className="touch-hint">Chạm thẻ để xem nghĩa · vuốt ngang để đổi thẻ</span>
                  </div>
                ) : (
                  <div className="mt-6 pt-6 border-t border-slate-800 w-full max-w-lg space-y-3">
                    <div className="text-xl font-bold text-emerald-300">{current.vietnamese}</div>
                    <div className="text-xs space-y-1.5">
                      <div className={pronInfo?.hasChange ? "text-amber-300" : "text-slate-300"}>
                        Cách đọc thực tế:{" "}
                        <span lang="ko" className="korean-text font-bold text-sm">
                          [{pronInfo?.cleanPhonetic ?? current.pronunciation}]
                        </span>
                        {!pronInfo?.hasChange && (
                          <span className="ml-1.5 text-[11px] text-emerald-400/90">
                            (đọc y hệt mặt chữ)
                          </span>
                        )}
                      </div>
                      {romanizationMode !== "off" && (
                        <div className="text-sky-300/90 font-medium">
                          Romaja: <span className="tracking-wide">{wordRomaja}</span>
                        </div>
                      )}
                      {pronInfo && pronInfo.ruleExplanations.length > 0 && (
                        <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-2.5 text-left space-y-1">
                          {pronInfo.ruleExplanations.map((r) => (
                            <div key={r.tag} className="text-[11px] text-amber-100 leading-relaxed">
                              <strong className="text-amber-300">⚡ {r.tag}:</strong> {r.detailVi}
                            </div>
                          ))}
                        </div>
                      )}
                      {pronInfo?.casualTipVi && (
                        <div className="rounded-xl bg-sky-500/10 border border-sky-500/30 p-2.5 text-left text-[11px] text-sky-100 leading-relaxed">
                          🎧 {pronInfo.casualTipVi}
                        </div>
                      )}
                    </div>
                    <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3.5 text-left space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <p lang="ko" className="korean-text text-sm text-sky-200 font-medium">{current.exampleKo}</p>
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
                      <p className="text-xs text-slate-400">{current.exampleVi || (current.definitionVi && "Giải thích nghĩa · " + current.definitionVi)}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Back / Next Navigation Bar (bound to ArrowLeft / ArrowRight) */}
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handlePrevCard}
                  disabled={safeIndex <= 0}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 hover:border-indigo-400/60 text-xs sm:text-sm font-semibold text-slate-200 disabled:opacity-35 disabled:cursor-not-allowed transition"
                  aria-label={shortcutsOn ? "Thẻ trước (Phím mũi tên trái)" : "Thẻ trước"}
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Thẻ trước</span>
                  {shortcutsOn && <kbd className="kbd-hint hidden sm:inline-block ml-1 px-1.5 py-0.5 rounded bg-slate-800 text-[10px] text-slate-400 border border-slate-700">
                    ←
                  </kbd>}
                </button>

                <button
                  type="button"
                  onClick={() => setFlipped((f) => !f)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-900/70 hover:bg-slate-800 border border-slate-800 text-xs font-medium text-slate-300 transition"
                >
                  <RotateCw className="w-3.5 h-3.5 text-sky-400" />
                  <span>{flipped ? "Úp thẻ" : "Lật thẻ"}</span>
                  {shortcutsOn && <kbd className="kbd-hint hidden sm:inline-block px-1.5 py-0.5 rounded bg-slate-800 text-[10px] text-slate-400 border border-slate-700">
                    Space
                  </kbd>}
                </button>

                <button
                  type="button"
                  onClick={handleNextCard}
                  disabled={safeIndex + 1 >= activeItems.length}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 hover:border-indigo-400/60 text-xs sm:text-sm font-semibold text-slate-200 disabled:opacity-35 disabled:cursor-not-allowed transition"
                  aria-label={shortcutsOn ? "Thẻ sau (Phím mũi tên phải)" : "Thẻ sau"}
                >
                  {shortcutsOn && <kbd className="kbd-hint hidden sm:inline-block mr-1 px-1.5 py-0.5 rounded bg-slate-800 text-[10px] text-slate-400 border border-slate-700">
                    →
                  </kbd>}
                  <span>Thẻ sau</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* FSRS Rating Buttons */}
              {flipped && intervals && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {RATING_BUTTONS.map((btn) => (
                    <button
                      key={btn.rating}
                      type="button"
                      onClick={() => handleGrade(btn.rating)}
                      className={`rounded-xl border px-3 py-3 text-center transition ${btn.cls}`}
                    >
                      <div className="text-sm font-bold">
                        {btn.label}{" "}
                        {shortcutsOn && <span className="kbd-hint text-xs opacity-70">({btn.keyHint})</span>}
                      </div>
                      <div className="text-[11px] opacity-80 mt-0.5">{intervals[btn.rating]}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* ==================== MODE 4: TYPE THE WORD (Vietnamese or audio prompt) ==================== */}
      {mode === "typing" && (
        <VocabTyping key={lessonDay + chunkMode} items={activeItems} onReviewed={lessonDay ? undefined : markSessionCard} />
      )}

      {/* ==================== MODE 2: AUDIO-FIRST REFLEX QUIZ ==================== */}
      {mode === "audio_quiz" && (
        <div className="rounded-2xl bg-slate-900/70 border border-sky-500/30 p-6 space-y-5">
          {quizDone || !quizCurrent ? (
            <div className="text-center py-6 space-y-4">
              <Sparkles className="w-12 h-12 text-sky-400 mx-auto" />
              <div>
                <h3 className="text-xl font-bold text-white">
                  Hoàn thành Phản xạ Tai: {quizCorrectCount}/{activeItems.length} câu đúng!
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Các từ bạn nghe đúng đã tự động cộng điểm FSRS; từ nghe nhầm đã được đưa vào diện ôn sớm hơn.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setQuizIdx(0);
                    setQuizSelected(null);
                    setQuizCorrectCount(0);
                    setQuizDone(false);
                    if (activeItems[0]) playKoreanAudio(activeItems[0].korean, { rate: quizRate });
                  }}
                  className="px-4 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-xs font-semibold"
                >
                  Chơi lại lượt này
                </button>
                {activeItems.length >= 3 && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode("matching");
                      resetMatching();
                    }}
                    className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold"
                  >
                    Chuyển sang Ghép cặp 30s →
                  </button>
                )}
              </div>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="text-sky-300 font-semibold flex items-center gap-1.5">
                  <Headphones className="w-4 h-4" />
                  Nghe tiếng Hàn (ẩn chữ) → Chọn nghĩa tiếng Việt đúng
                </div>
                <div className="flex items-center gap-2">
                  {[0.7, 0.85, 1.0].map((r) => (
                    <button
                      key={r}
                      type="button"
                      aria-pressed={quizRate === r}
                      onClick={() => setQuizRate(r)}
                      className={`px-2 py-0.5 rounded-md text-[11px] font-medium ${
                        quizRate === r
                          ? "bg-sky-700 text-white"
                          : "bg-slate-800 text-slate-400 hover:text-white"
                      }`}
                    >
                      {r}x
                    </button>
                  ))}
                  <span className="text-slate-400">
                    Câu <strong className="text-white">{quizIdx + 1}</strong>/{activeItems.length}
                  </span>
                </div>
              </div>

              {/* Big Audio Button */}
              <div className="rounded-2xl bg-slate-950/80 border border-slate-800 p-6 text-center space-y-3">
                <button
                  type="button"
                  onClick={() => playKoreanAudio(quizCurrent.korean, { rate: quizRate })}
                  className="w-20 h-20 rounded-full bg-gradient-to-br from-sky-500 to-indigo-600 hover:scale-105 active:scale-95 transition flex items-center justify-center mx-auto shadow-lg shadow-sky-500/25"
                  aria-label="Nghe lại từ tiếng Hàn"
                >
                  <Volume2 className="w-9 h-9 text-white" />
                </button>
                <div className="text-xs text-slate-400">
                  Bấm vào loa để nghe lại (tốc độ {quizRate}x)
                </div>

                {quizSelected !== null && (
                  <div className="pt-2 space-y-1">
                    <div lang="ko" className="korean-text text-2xl font-extrabold text-white">
                      {quizCurrent.korean}{" "}
                      <span className="text-sm font-semibold text-emerald-300">
                        [{quizPronInfo?.cleanPhonetic ?? quizCurrent.pronunciation}]
                      </span>
                    </div>
                    <div className="text-xs text-sky-300/85">
                      /{romanizeVocab(quizCurrent.korean, quizCurrent.pronunciation)}/
                    </div>
                    <div className="text-xs text-slate-300 pt-1">
                      <span lang="ko" className="korean-text text-sky-200">{quizCurrent.exampleKo}</span> —{" "}
                      {quizCurrent.exampleVi || (quizCurrent.definitionVi && "Giải thích nghĩa · " + quizCurrent.definitionVi)}
                    </div>
                  </div>
                )}
              </div>

              {/* 4 Vietnamese choices */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {quizOptions.map((opt) => {
                  const chosen = quizSelected === opt;
                  const isCorrect = opt === quizCurrent.vietnamese;
                  let cls =
                    "bg-slate-950/70 border-slate-800 hover:border-sky-500/60 text-slate-200";
                  if (quizSelected !== null) {
                    if (isCorrect) {
                      cls = "bg-emerald-500/15 border-emerald-400 text-emerald-200";
                    } else if (chosen) {
                      cls = "bg-rose-500/15 border-rose-400 text-rose-200";
                    } else {
                      cls = "bg-slate-950/40 border-slate-800/50 text-slate-400";
                    }
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={quizSelected !== null}
                      aria-pressed={chosen}
                      onClick={() => handleSelectQuizOption(opt)}
                      className={`rounded-xl border px-4 py-3.5 text-left text-sm font-medium transition flex items-center justify-between gap-2 ${cls}`}
                    >
                      <span>{opt}</span>
                      {quizSelected !== null && (isCorrect || chosen) && (
                        <span className="inline-flex items-center gap-1 shrink-0 text-xs font-semibold">
                          {isCorrect ? (
                            <><CheckCircle2 className="w-4 h-4 text-emerald-400" aria-hidden="true" /> Đáp án đúng</>
                          ) : (
                            <><XCircle className="w-4 h-4 text-rose-400" aria-hidden="true" /> Bạn chọn</>
                          )}
                          {isCorrect && chosen && " · Bạn chọn"}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {quizSelected !== null && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleNextQuiz}
                    className="px-5 py-2.5 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-xs font-bold transition"
                  >
                    {quizIdx + 1 >= activeItems.length ? "Xem tổng kết →" : "Từ tiếp theo →"}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* ==================== MODE 3: FAST MATCHING GAME (30s) ==================== */}
      {mode === "matching" && (
        <div className="rounded-2xl bg-slate-900/70 border border-emerald-500/30 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Shuffle className="w-4 h-4 text-emerald-400" />
                Ghép cặp nhanh tiếng Hàn ↔ Tiếng Việt (Chạm từ Hàn để tự phát âm!)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Ghép đúng {matchedIds.size}/{matchItems.length} cặp • Lỗi: {matchMistakes}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono text-emerald-300">
                <Timer className="w-3.5 h-3.5" /> {matchElapsedSec}s
              </span>
              <button
                type="button"
                onClick={resetMatching}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 font-medium"
              >
                Xáo lại
              </button>
            </div>
          </div>

          {matchFinished ? (
            <div className="rounded-xl bg-emerald-950/35 border border-emerald-500/40 p-6 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
              <div className="text-lg font-bold text-white">
                Xuất sắc! Hoàn thành trong {matchElapsedSec} giây ({matchMistakes} lần nhầm)
              </div>
              <p className="text-xs text-emerald-200/80">
                {matchElapsedSec <= 30
                  ? "Tốc độ phản xạ đạt chuẩn dưới 30 giây — ghi nhớ siêu chắc!"
                  : "Thử bấm chơi lại để rút xuống dưới 30 giây nhé!"}
              </p>
              <button
                type="button"
                onClick={resetMatching}
                className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold"
              >
                Chơi ván mới
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {/* Left column: Korean */}
              <div className="space-y-2">
                <div className="text-[11px] font-semibold text-sky-300 uppercase tracking-wider">
                  Tiếng Hàn (Bấm để nghe)
                </div>
                {shuffledKo.map((item) => {
                  const isMatched = matchedIds.has(item.id);
                  const isSelected = selectedKoId === item.id;
                  const isWrong = wrongPair?.[0] === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={isMatched}
                      onClick={() => handlePickKo(item)}
                      className={`w-full rounded-xl border px-3.5 py-3 text-left transition ${
                        isMatched
                          ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300/50 line-through opacity-50"
                          : isWrong
                            ? "bg-rose-500/20 border-rose-400 text-rose-200 animate-pulse"
                            : isSelected
                              ? "bg-indigo-600/30 border-indigo-400 text-white ring-1 ring-indigo-400"
                              : "bg-slate-950/80 border-slate-800 hover:border-sky-500/50 text-white"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span lang="ko" className="korean-text text-base font-bold">{item.korean}</span>
                        <Volume2 className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Right column: Vietnamese */}
              <div className="space-y-2">
                <div className="text-[11px] font-semibold text-emerald-300 uppercase tracking-wider">
                  Nghĩa tiếng Việt
                </div>
                {shuffledVi.map((item) => {
                  const isMatched = matchedIds.has(item.id);
                  const isSelected = selectedViId === item.id;
                  const isWrong = wrongPair?.[1] === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={isMatched}
                      onClick={() => handlePickVi(item)}
                      className={`w-full rounded-xl border px-3.5 py-3 text-left text-xs sm:text-sm font-medium transition ${
                        isMatched
                          ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300/50 line-through opacity-50"
                          : isWrong
                            ? "bg-rose-500/20 border-rose-400 text-rose-200 animate-pulse"
                            : isSelected
                              ? "bg-emerald-600/30 border-emerald-400 text-white ring-1 ring-emerald-400"
                              : "bg-slate-950/80 border-slate-800 hover:border-emerald-500/50 text-slate-200"
                      }`}
                    >
                      {item.vietnamese}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
