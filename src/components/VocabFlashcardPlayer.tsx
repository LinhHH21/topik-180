"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  Headphones,
  Layers,
  RotateCw,
  Shuffle,
  Sparkles,
  Timer,
  Volume2,
  XCircle,
} from "lucide-react";
import type { RomanizationMode, VocabItem } from "@/types/curriculum";
import { VOCAB_BANK } from "@/data/vocab-bank";
import { playKoreanAudio, prefetchKoreanAudio, stopKoreanAudio } from "@/lib/audio";
import { romanizeHangul, romanizeVocab } from "@/lib/romanize";
import { previewIntervals, type ReviewRating } from "@/lib/srs/fsrs-engine";
import { useStore } from "@/lib/store";

interface Props {
  items: VocabItem[];
  onComplete?: () => void;
  title?: string;
}

type StudyMode = "flashcard" | "audio_quiz" | "matching";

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

export function VocabFlashcardPlayer({ items, onComplete, title }: Props) {
  const { state, recordVocabReview, updateSettings } = useStore();
  const [mode, setMode] = useState<StudyMode>("flashcard");

  // --- Mode 1: Flashcard state ---
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [done, setDone] = useState(false);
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
  const safeIndex = items.length > 0 ? Math.min(index, items.length - 1) : 0;
  const current = items[safeIndex];
  const intervals = current ? previewIntervals(state.srs[current.id]) : null;
  const wordRomaja = current ? romanizeVocab(current.korean, current.pronunciation) : "";
  const exampleRomaja = current ? romanizeHangul(current.exampleKo) : "";

  const quizCurrent = items.length > 0 ? items[Math.min(quizIdx, items.length - 1)] : undefined;

  const quizOptions = useMemo(() => {
    if (!quizCurrent) return [];
    const distractors: string[] = [];
    for (const it of items) {
      if (it.vietnamese !== quizCurrent.vietnamese && !distractors.includes(it.vietnamese)) {
        distractors.push(it.vietnamese);
      }
    }
    for (const raw of VOCAB_BANK) {
      if (distractors.length >= 6) break;
      if (raw.vietnamese !== quizCurrent.vietnamese && !distractors.includes(raw.vietnamese)) {
        distractors.push(raw.vietnamese);
      }
    }
    const picked = deterministicShuffle(distractors, quizIdx * 17 + quizCurrent.korean.charCodeAt(0)).slice(0, 3);
    return deterministicShuffle([quizCurrent.vietnamese, ...picked], quizIdx * 31 + 7);
  }, [items, quizCurrent, quizIdx]);

  // Matching board slice (up to 6 pairs per round)
  const matchItems = useMemo(() => items.slice(0, 6), [items]);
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
    if (done || items.length === 0) return;
    const upcoming = items.slice(safeIndex, safeIndex + 4);
    prefetchKoreanAudio(upcoming.flatMap((it) => [it.korean, it.exampleKo]));
  }, [done, items, safeIndex]);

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
    if (mode !== "flashcard") return;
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
  }, [current, done, flipped, handleGrade, mode]);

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
    if (quizIdx + 1 >= items.length) {
      setQuizDone(true);
      onComplete?.();
    } else {
      const nextIdx = quizIdx + 1;
      setQuizIdx(nextIdx);
      setQuizSelected(null);
      const nextItem = items[nextIdx];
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
      if (next.size >= matchItems.length) {
        onComplete?.();
      }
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
      {/* Mode Switcher Bar */}
      <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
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
            onClick={() => {
              stopKoreanAudio();
              setMode("audio_quiz");
              setQuizIdx(0);
              setQuizSelected(null);
              setQuizCorrectCount(0);
              setQuizDone(false);
              if (items[0]) {
                playKoreanAudio(items[0].korean, { rate: quizRate });
              }
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
              mode === "audio_quiz"
                ? "bg-sky-600 text-white"
                : "bg-slate-950/70 text-slate-300 hover:text-white hover:bg-slate-800"
            }`}
          >
            <Headphones className="w-3.5 h-3.5" /> 2. Phản xạ Tai (Nghe chọn nghĩa)
          </button>
          {items.length >= 3 && (
            <button
              type="button"
              onClick={() => {
                stopKoreanAudio();
                setMode("matching");
                resetMatching();
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                mode === "matching"
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-950/70 text-slate-300 hover:text-white hover:bg-slate-800"
              }`}
            >
              <Shuffle className="w-3.5 h-3.5" /> 3. Ghép cặp nhanh (30s)
            </button>
          )}
        </div>

        {mode === "flashcard" && (
          <div className="inline-flex items-center gap-1 rounded-xl bg-slate-950/80 border border-slate-800 p-1 text-[11px]">
            <span className="px-2 text-slate-400">Romaja:</span>
            {ROMAJA_MODES.map((m) => (
              <button
                key={m.value}
                type="button"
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

      {/* ==================== MODE 1: FLASHCARD FSRS ==================== */}
      {mode === "flashcard" && (
        <>
          {done || !current ? (
            <div className="rounded-2xl bg-emerald-950/30 border border-emerald-500/30 p-8 text-center space-y-4">
              <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
              <div>
                <h3 className="text-xl font-bold text-white">Hoàn thành {items.length} thẻ từ vựng!</h3>
                <p className="text-sm text-emerald-200/80 mt-1">
                  Thuật toán FSRS đã tự động tính lịch ôn tập tối ưu. Thử chuyển sang <strong>Phản xạ Tai</strong> hoặc <strong>Ghép cặp nhanh</strong> để khắc sâu ngay!
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2">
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
                <button
                  onClick={() => {
                    setMode("audio_quiz");
                    setQuizIdx(0);
                    setQuizSelected(null);
                    setQuizCorrectCount(0);
                    setQuizDone(false);
                    if (items[0]) playKoreanAudio(items[0].korean, { rate: quizRate });
                  }}
                  className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-sm text-white font-semibold inline-flex items-center gap-1.5"
                >
                  <Headphones className="w-4 h-4" /> Test Phản xạ Tai ngay
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{title || "Flashcard từ vựng FSRS"}</span>
                <span>
                  Thẻ <strong className="text-white">{safeIndex + 1}</strong> / {items.length}
                </span>
              </div>

              {/* Progress bar */}
              <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 to-sky-400 transition-all"
                  style={{ width: `${((safeIndex + (flipped ? 0.5 : 0)) / items.length) * 100}%` }}
                />
              </div>

              {/* Card Body */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => setFlipped((f) => !f)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") setFlipped((f) => !f);
                }}
                className="min-h-[290px] rounded-2xl bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 hover:border-indigo-500/40 p-6 sm:p-8 flex flex-col items-center justify-center text-center cursor-pointer transition shadow-xl"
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
                    <RotateCw className="w-3.5 h-3.5" /> Chạm thẻ hoặc nhấn{" "}
                    <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">Space</kbd> để xem nghĩa
                  </div>
                ) : (
                  <div className="mt-6 pt-6 border-t border-slate-800 w-full max-w-lg space-y-3">
                    <div className="text-xl font-bold text-emerald-300">{current.vietnamese}</div>
                    <div className="text-xs text-amber-300/90 space-y-0.5">
                      <div>
                        Phát âm / Biến âm:{" "}
                        <span className="korean-text font-semibold">[{current.pronunciation}]</span>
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
                        {btn.label} <span className="text-xs opacity-70">({btn.keyHint})</span>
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

      {/* ==================== MODE 2: AUDIO-FIRST REFLEX QUIZ ==================== */}
      {mode === "audio_quiz" && (
        <div className="rounded-2xl bg-slate-900/70 border border-sky-500/30 p-6 space-y-5">
          {quizDone || !quizCurrent ? (
            <div className="text-center py-6 space-y-4">
              <Sparkles className="w-12 h-12 text-sky-400 mx-auto" />
              <div>
                <h3 className="text-xl font-bold text-white">
                  Hoàn thành Phản xạ Tai: {quizCorrectCount}/{items.length} câu đúng!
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
                    if (items[0]) playKoreanAudio(items[0].korean, { rate: quizRate });
                  }}
                  className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold"
                >
                  Chơi lại lượt này
                </button>
                {items.length >= 3 && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode("matching");
                      resetMatching();
                    }}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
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
                      onClick={() => setQuizRate(r)}
                      className={`px-2 py-0.5 rounded-md text-[11px] font-medium ${
                        quizRate === r
                          ? "bg-sky-600 text-white"
                          : "bg-slate-800 text-slate-400 hover:text-white"
                      }`}
                    >
                      {r}x
                    </button>
                  ))}
                  <span className="text-slate-400">
                    Câu <strong className="text-white">{quizIdx + 1}</strong>/{items.length}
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
                    <div className="korean-text text-2xl font-extrabold text-white">
                      {quizCurrent.korean}{" "}
                      <span className="text-sm font-semibold text-emerald-300">
                        [{quizCurrent.pronunciation}]
                      </span>
                    </div>
                    <div className="text-xs text-sky-300/85">
                      /{romanizeVocab(quizCurrent.korean, quizCurrent.pronunciation)}/
                    </div>
                    <div className="text-xs text-slate-300 pt-1">
                      <span className="korean-text text-sky-200">{quizCurrent.exampleKo}</span> —{" "}
                      {quizCurrent.exampleVi}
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
                      cls = "bg-slate-950/40 border-slate-800/50 text-slate-500";
                    }
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={quizSelected !== null}
                      onClick={() => handleSelectQuizOption(opt)}
                      className={`rounded-xl border px-4 py-3.5 text-left text-sm font-medium transition flex items-center justify-between gap-2 ${cls}`}
                    >
                      <span>{opt}</span>
                      {quizSelected !== null && isCorrect && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      )}
                      {quizSelected !== null && chosen && !isCorrect && (
                        <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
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
                    className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition"
                  >
                    {quizIdx + 1 >= items.length ? "Xem tổng kết →" : "Từ tiếp theo →"}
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
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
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
                        <span className="korean-text text-base font-bold">{item.korean}</span>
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
