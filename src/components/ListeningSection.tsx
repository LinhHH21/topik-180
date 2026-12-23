"use client";

import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Headphones,
  Keyboard,
  Layers,
  Pause,
  Play,
  Repeat,
  Square,
  Volume2,
} from "lucide-react";
import type {
  DialogueLine,
  ListeningWordWarmup,
  PracticeScore,
  QuestionItem,
  VocabItem,
} from "@/types/curriculum";
import { playDialogueSequence, playKoreanAudio, prefetchKoreanAudio, stopKoreanAudio } from "@/lib/audio";
import { appendHangulJamo, backspaceHangul } from "@/lib/hangul-composer";
import { romanizeHangul, romanizeVocab } from "@/lib/romanize";
import { computeCharSimilarity } from "@/lib/utils";
import { VirtualKoreanKeyboard } from "@/components/VirtualKoreanKeyboard";
import { SeoulListening } from "@/components/SeoulListening";

import { useComprehension } from "./use-comprehension";
import { checkDictation, dictationMistake } from "@/lib/dictation";
import { answersMatch } from "@/lib/srs/answer";
import { useStore } from "@/lib/store";

interface Props {
  dayNumber: number;
  seoulTrack: number;
  textbookAudio?: boolean;
  wordWarmup?: ListeningWordWarmup[];
  dialogue: DialogueLine[];
  dictationSentences: { ko: string; vi: string }[];
  questions: QuestionItem[];
  vocab?: VocabItem[];
  phase?: 1 | 2 | 3;
  lastScore?: PracticeScore;
  onComplete?: (score?: PracticeScore) => void;
}

const SPEEDS = [0.75, 0.85, 1.0, 1.15];

function formatCleanRomaja(korean: string): string {
  return romanizeHangul(korean)
    .replace(/pnida/g, "mnida")
    .replace(/bnida/g, "mnida")
    .replace(/gseo/g, "kseo");
}

function gradeDictationInput(
  targetKo: string,
  userInput: string
): { score: number; mode: "hangul" | "romaja"; targetRomaja: string } {
  const rawRomaja = romanizeHangul(targetKo);
  const phoneticRomaja = formatCleanRomaja(targetKo);

  const hasHangul = /[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(userInput);
  const hasLatin = /[a-zA-Z]/.test(userInput);

  if (!hasHangul && hasLatin) {
    const s1 = computeCharSimilarity(rawRomaja, userInput);
    const s2 = computeCharSimilarity(phoneticRomaja, userInput);
    return {
      score: Math.max(s1, s2),
      mode: "romaja",
      targetRomaja: phoneticRomaja,
    };
  }

  return {
    score: computeCharSimilarity(targetKo, userInput),
    mode: "hangul",
    targetRomaja: phoneticRomaja,
  };
}

function getScrambledWords(sentence: string): string[] {
  const words = sentence.replace(/[.?!]/g, "").split(/\s+/).filter(Boolean);
  if (words.length <= 1) return words;
  return [...words.slice(1), words[0]].reverse();
}

function HighlightKeywords({ text, keywords }: { text: string; keywords: string[] }) {
  const valid = keywords.filter((k) => k.length >= 2);
  if (valid.length === 0) return <>{text}</>;
  const tokens = text.split(/(\s+)/);
  return (
    <>
      {tokens.map((tok, i) => {
        const hit = valid.some((k) => tok.includes(k));
        if (!hit) return <span key={i}>{tok}</span>;
        return (
          <span
            key={i}
            className="px-1 py-0.5 rounded bg-sky-500/20 text-sky-200 font-bold border border-sky-400/30"
          >
            {tok}
          </span>
        );
      })}
    </>
  );
}

function DictationNotes({ ko, given }: { ko: string; given: string }) {
  const wrong = checkDictation(ko, given).filter((word) => !word.ok);
  return (
    <div className="space-y-1 text-sm text-amber-100">
      <p className="font-semibold">Từ nghe sai (đã lưu vào Sổ lỗi sai):</p>
      <ul className="space-y-1">
        {wrong.map((word, i) => (
          <li key={i}>
            <strong lang="ko" className="korean-text">{word.word}</strong>
            {word.phonetic && (
              <>
                {" "}đọc là <span lang="ko" className="korean-text">[{word.phonetic}]</span> · {word.rules.join(", ")}
                {word.wroteSound && ". Bạn đã viết theo âm nghe được, hãy viết theo chính tả."}
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ListeningSection({
  dayNumber,
  seoulTrack,
  textbookAudio,
  wordWarmup = [],
  dialogue,
  dictationSentences,
  questions,
  vocab = [],
  phase = 1,
  lastScore,
  onComplete,
}: Props) {
  const { addMistakes } = useStore();
  // Checking the same text twice is not a second mistake.
  const savedDictation = useRef<Record<number, string>>({});
  const [beginnerMode, setBeginnerMode] = useState(phase === 1);
  const [rate, setRate] = useState(phase === 1 ? 0.75 : 0.85);
  const [guidedStep, setGuidedStep] = useState<1 | 2 | 3 | 4>(phase === 1 ? 2 : 1);
  const [playing, setPlaying] = useState(false);
  const [activeLine, setActiveLine] = useState<number | null>(null);
  const [loopingLineIdx, setLoopingLineIdx] = useState<number | null>(null);
  const [showScript, setShowScript] = useState(phase === 1);
  const [showScriptRomaja, setShowScriptRomaja] = useState(true);
  const [warmupAnswers, setWarmupAnswers] = useState<Record<string, string>>({});

  // Passive audio playlist state
  const [playlistRunning, setPlaylistRunning] = useState(false);
  const [playlistLoop, setPlaylistLoop] = useState(true);
  const [playlistIdx, setPlaylistIdx] = useState<number>(0);
  const [playlistPhase, setPlaylistPhase] = useState<"word" | "example">("word");

  const { answers: mcqAnswers, select: handleSelectMcq, retryMissed } = useComprehension(questions, lastScore, onComplete);
  const [dictationInputs, setDictationInputs] = useState<Record<number, string>>({});
  const [checkedDictation, setCheckedDictation] = useState<Record<number, boolean>>({});
  const [focusedDictationIdx, setFocusedDictationIdx] = useState<number>(0);
  const [showVirtualKeyboard, setShowVirtualKeyboard] = useState(false);
  const [showWordBank, setShowWordBank] = useState(phase === 1);

  const cancelDialogueRef = useRef<(() => void) | null>(null);
  const loopCancelledRef = useRef(false);
  const playlistCancelledRef = useRef(false);
  const playlistLoopRef = useRef(playlistLoop);
  playlistLoopRef.current = playlistLoop;

  const stopAllAudioModes = () => {
    cancelDialogueRef.current?.();
    cancelDialogueRef.current = null;
    loopCancelledRef.current = true;
    playlistCancelledRef.current = true;
    stopKoreanAudio();
    setPlaying(false);
    setActiveLine(null);
    setLoopingLineIdx(null);
    setPlaylistRunning(false);
  };

  useEffect(() => {
    prefetchKoreanAudio([
      ...wordWarmup.slice(0, 4).map((w) => w.korean),
      ...vocab.slice(0, 4).map((v) => v.korean),
      ...dialogue.slice(0, 4).map((d) => d.ko),
      ...questions.slice(0, 2).map((q) => q.audioText),
      ...dictationSentences.slice(0, 2).map((d) => d.ko),
    ]);
    return () => {
      cancelDialogueRef.current?.();
      loopCancelledRef.current = true;
      playlistCancelledRef.current = true;
      stopKoreanAudio();
    };
  }, [wordWarmup, vocab, dialogue, questions, dictationSentences]);

  const handleSwitchBeginnerMode = (isBeginner: boolean) => {
    setBeginnerMode(isBeginner);
    if (isBeginner) {
      setRate(0.75);
      setShowScript(true);
      setShowScriptRomaja(true);
      setShowWordBank(true);
      setGuidedStep(2);
    } else {
      setRate(1.0);
      setShowScript(false);
      setShowWordBank(false);
      setGuidedStep(4);
    }
  };

  const handleSelectGuidedStep = (step: 1 | 2 | 3 | 4) => {
    setGuidedStep(step);
    if (step === 1) {
      setRate(0.75);
      setShowScript(false);
    } else if (step === 2) {
      setRate(0.85);
      setShowScript(true);
      setShowScriptRomaja(true);
    } else if (step === 3) {
      setRate(0.75);
      setShowScript(true);
      setShowScriptRomaja(true);
    } else {
      setRate(1.0);
      setShowScript(false);
    }
  };

  const handlePlayDialogue = (repeatCount: number) => {
    if (playing) {
      stopAllAudioModes();
      return;
    }
    stopAllAudioModes();
    setPlaying(true);
    cancelDialogueRef.current = playDialogueSequence(dialogue, {
      rate,
      repeatCount,
      onLineStart: (idx) => setActiveLine(idx),
      onComplete: () => {
        setPlaying(false);
        setActiveLine(null);
      },
    });
  };

  const handleLoopSingleLine = async (idx: number, line: DialogueLine) => {
    if (loopingLineIdx === idx) {
      stopAllAudioModes();
      return;
    }
    stopAllAudioModes();
    loopCancelledRef.current = false;
    setLoopingLineIdx(idx);
    setActiveLine(idx);

    const loopRate = Math.min(rate, 0.85);
    for (let rep = 0; rep < 3; rep++) {
      if (loopCancelledRef.current) return;
      await new Promise<void>((resolve) => {
        playKoreanAudio(line.ko, {
          rate: loopRate,
          pitch: line.voice === "male" ? 0.85 : 1.1,
          onEnd: () => setTimeout(resolve, 1100),
        });
      });
    }
    if (!loopCancelledRef.current) {
      setLoopingLineIdx(null);
      setActiveLine(null);
    }
  };

  const handleTogglePlaylist = async () => {
    if (playlistRunning) {
      stopAllAudioModes();
      return;
    }
    if (vocab.length === 0) return;

    stopAllAudioModes();
    playlistCancelledRef.current = false;
    setPlaylistRunning(true);

    let idx = playlistIdx % vocab.length;
    while (!playlistCancelledRef.current) {
      const item = vocab[idx];
      setPlaylistIdx(idx);
      setPlaylistPhase("word");

      // Play vocabulary word slowly
      await new Promise<void>((resolve) => {
        playKoreanAudio(item.korean, {
          rate: Math.min(rate, 0.9),
          onEnd: () => setTimeout(resolve, 900),
        });
      });
      if (playlistCancelledRef.current) break;

      // Play example sentence
      setPlaylistPhase("example");
      await new Promise<void>((resolve) => {
        playKoreanAudio(item.exampleKo, {
          rate,
          onEnd: () => setTimeout(resolve, 1300),
        });
      });
      if (playlistCancelledRef.current) break;

      idx += 1;
      if (idx >= vocab.length) {
        if (!playlistLoopRef.current) break;
        idx = 0;
      }
    }

    if (!playlistCancelledRef.current) {
      setPlaylistRunning(false);
    }
  };


  const handleVirtualKey = (jamo: string) => {
    setDictationInputs((prev) => ({
      ...prev,
      [focusedDictationIdx]: appendHangulJamo(prev[focusedDictationIdx] ?? "", jamo),
    }));
  };

  const handleVirtualSpace = () => {
    setDictationInputs((prev) => ({
      ...prev,
      [focusedDictationIdx]: `${prev[focusedDictationIdx] ?? ""} `,
    }));
  };

  const handleVirtualBackspace = () => {
    setDictationInputs((prev) => ({
      ...prev,
      [focusedDictationIdx]: backspaceHangul(prev[focusedDictationIdx] ?? ""),
    }));
  };

  const keywords = vocab.map((v) => v.korean);
  const currentPlaylistItem = vocab[playlistIdx];

  return (
    <div className="space-y-6">
      <SeoulListening dayNumber={dayNumber} initialTrack={seoulTrack} textbookAudio={textbookAudio} onPlay={stopAllAudioModes} />

      {/* Beginner vs Challenge Mode Switcher */}
      <div className="rounded-2xl bg-sky-950/35 border border-sky-500/35 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs sm:text-sm font-bold text-sky-200 flex items-center gap-1.5">
            <Headphones className="w-4 h-4 text-sky-400" />
            Chế độ học Nghe (듣기)
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            {beginnerMode
              ? "Chế độ Người mới: bắt đầu từ nghe 1 từ đơn, mở sẵn Script + Romaja (0.75x) và bật sẵn Ghép từ ở Dictation."
              : "Chế độ Thử thách: ẩn Script & nghe tốc độ thật 1.0x như phòng thi TOPIK."}
          </p>
        </div>
        <div className="inline-flex rounded-xl bg-slate-950 border border-slate-800 p-1 text-xs">
          <button
            type="button"
            onClick={() => handleSwitchBeginnerMode(true)}
            className={`px-3 py-1.5 rounded-lg font-semibold transition ${
              beginnerMode ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white"
            }`}
          >
            Người mới (Dễ hiểu)
          </button>
          <button
            type="button"
            onClick={() => handleSwitchBeginnerMode(false)}
            className={`px-3 py-1.5 rounded-lg font-semibold transition ${
              !beginnerMode ? "bg-amber-600 text-white" : "text-slate-400 hover:text-white"
            }`}
          >
            Thử thách (Ẩn Script)
          </button>
        </div>
      </div>

      {/* Step 0: Single-Word Listening Warm-up (builds confidence immediately!) */}
      {wordWarmup.length > 0 && (
        <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white">
                0. Khởi động Tai — Nghe 1 từ đơn chọn nghĩa ({wordWarmup.length} từ dễ)
              </h2>
              <p className="text-xs text-slate-400">
                Làm quen tai với từng từ riêng lẻ trước khi nghe hội thoại dài! Bấm loa rồi chọn nghĩa đúng.
              </p>
            </div>
            <span className="text-xs font-semibold text-emerald-300">
              Đúng{" "}
              {wordWarmup.filter((w) => warmupAnswers[w.id] === w.vietnamese).length}/
              {wordWarmup.length}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {wordWarmup.map((w, idx) => {
              const chosen = warmupAnswers[w.id];
              return (
                <div
                  key={w.id}
                  className="rounded-xl bg-slate-950/70 border border-slate-800 p-3.5 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400">
                      Từ nghe #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => playKoreanAudio(w.korean, { rate: 0.8 })}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> Nghe từ #{idx + 1}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    {w.options.map((opt) => {
                      let cls =
                        "bg-slate-900 border-slate-700 text-slate-200 hover:border-indigo-500";
                      if (chosen) {
                        if (opt === w.vietnamese) {
                          cls = "bg-emerald-500/20 border-emerald-500 text-emerald-200";
                        } else if (chosen === opt) {
                          cls = "bg-rose-500/20 border-rose-500 text-rose-200";
                        }
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() =>
                            setWarmupAnswers((prev) => ({ ...prev, [w.id]: opt }))
                          }
                          className={`text-left px-2.5 py-2 rounded-lg border text-xs font-medium transition ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {chosen && (
                    <div className="text-xs bg-slate-900 rounded-lg px-2.5 py-2 flex flex-wrap items-center justify-between gap-1">
                      <span lang="ko" className="korean-text font-bold text-sky-200">
                        {w.korean}{" "}
                        <span className="font-normal text-amber-300">
                          [{w.pronunciation}]
                        </span>
                      </span>
                      <span className="text-sky-400/80 italic">
                        /{romanizeVocab(w.korean, w.pronunciation)}/
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Guided 4-Step Listening Trainer */}
      <div className="rounded-2xl bg-indigo-950/30 border border-indigo-500/35 p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="text-xs sm:text-sm font-bold text-indigo-200 flex items-center gap-2">
            <Headphones className="w-4 h-4 text-sky-400" />
            Lộ trình nghe 4 bước cho người mới (bấm từng bước để tự chỉnh tốc độ &amp; Script)
          </div>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          {[
            { step: 1 as const, title: "Bước 1 • Nghe mù", desc: "0.75x • Ẩn script • Bắt từ khóa" },
            { step: 2 as const, title: "Bước 2 • Mở Script", desc: "0.85x • Nhìn chữ + Romaja" },
            { step: 3 as const, title: "Bước 3 • Lặp 3×", desc: "Bấm lặp từng câu & đọc nhại" },
            { step: 4 as const, title: "Bước 4 • Nghe thật", desc: "1.0x • Tắt script kiểm chứng" },
          ].map((item) => (
            <button
              key={item.step}
              type="button"
              onClick={() => handleSelectGuidedStep(item.step)}
              className={`text-left rounded-xl border p-3 transition ${
                guidedStep === item.step
                  ? "bg-indigo-600/25 border-indigo-400 text-white"
                  : "bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-600"
              }`}
            >
              <div className="text-xs font-bold text-indigo-200">{item.title}</div>
              <div className="text-[11px] text-slate-400 mt-0.5">{item.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Dialogue Player */}
      <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-white">1. Hội thoại Nghe (듣기)</h2>
            <p className="text-xs text-slate-400">
              Chọn tốc độ nghe, hoặc mở Script để bấm <strong>Lặp 3×</strong> từng câu khó.
            </p>
          </div>
          <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
            {SPEEDS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setRate(s)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                  rate === s
                    ? "bg-indigo-600 text-white"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => handlePlayDialogue(1)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition"
          >
            {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {playing ? "Dừng phát" : `Nghe 1 lần (${rate}x)`}
          </button>
          <button
            type="button"
            onClick={() => handlePlayDialogue(2)}
            disabled={playing}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 text-sm font-medium transition"
          >
            <Repeat className="w-4 h-4" /> Nghe 2 lần (Chuẩn TOPIK)
          </button>
          <button
            type="button"
            onClick={() => setShowScript((s) => !s)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-600 text-slate-300 text-sm font-medium transition"
          >
            {showScript ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            {showScript ? "Ẩn Script" : "Hiện Script + Từ khóa"}
          </button>
          {showScript && (
            <button
              type="button"
              onClick={() => setShowScriptRomaja((r) => !r)}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-sky-300 hover:border-sky-500"
            >
              {showScriptRomaja ? "Ẩn Romaja" : "Hiện Romaja"}
            </button>
          )}
        </div>

        {showScript && (
          <div className="space-y-2.5 pt-2">
            {dialogue.map((line, i) => {
              const isLoopingThis = loopingLineIdx === i;
              return (
                <div
                  key={i}
                  className={`flex flex-col sm:flex-row sm:items-start justify-between gap-3 p-3.5 rounded-xl border transition ${
                    activeLine === i
                      ? "bg-indigo-500/15 border-indigo-500/50"
                      : "bg-slate-950/60 border-slate-800"
                  }`}
                >
                  <div className="space-y-1">
                    <span className="text-[11px] font-bold uppercase text-indigo-400">
                      {line.speaker === "A" ? "Nữ (A)" : "Nam (B)"}
                    </span>
                    <p lang="ko" className="korean-text text-sm sm:text-base text-white font-medium">
                      <HighlightKeywords text={line.ko} keywords={keywords} />
                    </p>
                    {showScriptRomaja && (
                      <p className="text-[11px] text-sky-400/80 italic">
                        /{formatCleanRomaja(line.ko)}/
                      </p>
                    )}
                    <p className="text-xs text-slate-400">{line.vi}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        playKoreanAudio(line.ko, {
                          rate,
                          pitch: line.voice === "male" ? 0.85 : 1.1,
                        })
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg bg-slate-800 hover:bg-indigo-600 text-slate-200 text-xs transition"
                      title="Nghe câu này 1 lần"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> 1×
                    </button>
                    <button
                      type="button"
                      onClick={() => handleLoopSingleLine(i, line)}
                      className={`inline-flex items-center gap-1 px-2.5 py-2 rounded-lg text-xs font-semibold transition ${
                        isLoopingThis
                          ? "bg-rose-600 text-white animate-pulse"
                          : "bg-emerald-600/20 hover:bg-emerald-700 text-emerald-200 hover:text-white border border-emerald-500/40"
                      }`}
                      title="Đọc chậm lặp lại 3 lần có khoảng nghỉ để đọc nhại"
                    >
                      {isLoopingThis ? (
                        <Square className="w-3 h-3" />
                      ) : (
                        <Repeat className="w-3.5 h-3.5" />
                      )}
                      {isLoopingThis ? "Dừng" : "Lặp 3×"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Passive Audio Immersion Playlist (Tắm ngôn ngữ) */}
      {vocab.length > 0 && (
        <div className="rounded-2xl bg-gradient-to-br from-emerald-950/35 to-slate-900 border border-emerald-500/30 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                <Headphones className="w-5 h-5 text-emerald-400" />
                Tắm ngôn ngữ — Playlist nghe tự động ({vocab.length} từ + ví dụ)
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Cắm tai nghe bấm Play: máy tự đọc lần lượt <strong>Từ vựng → nghỉ → Câu ví dụ</strong> để tai quen ngữ điệu Hàn Quốc.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <label className="inline-flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={playlistLoop}
                  onChange={(e) => setPlaylistLoop(e.target.checked)}
                  className="rounded accent-emerald-500"
                />
                Lặp vòng
              </label>
              <button
                type="button"
                onClick={handleTogglePlaylist}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${
                  playlistRunning
                    ? "bg-rose-600 hover:bg-rose-500 text-white"
                    : "bg-emerald-700 hover:bg-emerald-800 text-white"
                }`}
              >
                {playlistRunning ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {playlistRunning ? "Dừng Playlist" : "Bật nghe tự động"}
              </button>
            </div>
          </div>

          {currentPlaylistItem && (
            <div
              className={`rounded-xl border p-4 transition ${
                playlistRunning
                  ? "bg-slate-950/90 border-emerald-500/50"
                  : "bg-slate-950/60 border-slate-800"
              }`}
            >
              <div className="flex items-center justify-between text-[11px] text-slate-400 mb-2">
                <span>
                  Từ {playlistIdx + 1} / {vocab.length}{" "}
                  {playlistRunning &&
                    (playlistPhase === "word" ? "• Đang đọc từ vựng" : "• Đang đọc câu ví dụ")}
                </span>
                <span className="text-emerald-300 font-semibold">
                  {currentPlaylistItem.vietnamese}
                </span>
              </div>
              <div lang="ko" className="korean-text text-xl font-extrabold text-white">
                {currentPlaylistItem.korean}{" "}
                <span className="text-xs font-normal text-sky-300/85">
                  /{romanizeVocab(currentPlaylistItem.korean, currentPlaylistItem.pronunciation)}/
                </span>
              </div>
              <p lang="ko" className="korean-text text-sm text-sky-200 mt-1.5">
                {currentPlaylistItem.exampleKo}
              </p>
              <p className="text-xs text-slate-400 mt-0.5">{currentPlaylistItem.exampleVi || (currentPlaylistItem.definitionVi && "Giải thích nghĩa · " + currentPlaylistItem.definitionVi)}</p>
            </div>
          )}
        </div>
      )}

      {/* Listening MCQ */}
      <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-5 sm:p-6 space-y-4">
        <h2 className="text-lg font-bold text-white">2. Trắc nghiệm Nghe dạng TOPIK</h2>
        {lastScore && <div className="flex items-center gap-3 text-sm" role="status">
          <span>Lượt gần nhất: đúng {lastScore.correct}/{lastScore.total} câu</span>
          {lastScore.missedIds.length > 0 && <button onClick={retryMissed} className="text-sky-300 underline">Làm lại các câu sai</button>}
        </div>}
        {questions.map((q, idx) => {
          const chosen = mcqAnswers[q.id];
          return (
            <div
              key={q.id}
              className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-white">
                  Câu {idx + 1}: {q.prompt}
                </span>
                <button
                  type="button"
                  onClick={() => playKoreanAudio(q.audioText ?? "", { rate })}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shrink-0"
                >
                  <Volume2 className="w-3.5 h-3.5" /> Nghe câu {idx + 1}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {(q.options ?? []).map((opt) => {
                  let cls =
                    "bg-slate-900 border-slate-700 text-slate-200 hover:border-indigo-500";
                  if (chosen) {
                    if (opt === q.answer) {
                      cls = "bg-emerald-500/20 border-emerald-500 text-emerald-200";
                    } else if (chosen === opt) {
                      cls = "bg-rose-500/20 border-rose-500 text-rose-200";
                    }
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleSelectMcq(q.id, opt)}
                      className={`text-left px-3.5 py-2.5 rounded-lg border text-sm transition ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {chosen && (
                <p className="text-xs text-sky-300 bg-sky-500/10 rounded-lg p-2.5">
                  {q.explanationVi}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Dictation Mode */}
      <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-white">
              3. Dictation — Nghe &amp; Chép chính tả tiếng Hàn
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Hỗ trợ cả 3 cách cho người mới: gõ <strong>Hangul</strong>, gõ{" "}
              <strong>Romaja</strong> (tự chấm phiên âm), dùng <strong>Ghép từ</strong> hoặc{" "}
              <strong>Bàn phím ảo 2-bulsik</strong>. Đạt từ 70% ở một câu chính tả hoặc trả lời hết trắc nghiệm để hoàn thành phần Nghe.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setShowWordBank((w) => !w)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                showWordBank
                  ? "bg-emerald-500/20 border-emerald-500 text-emerald-200"
                  : "bg-slate-800 border-slate-700 text-slate-200 hover:border-slate-500"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              {showWordBank ? "Ẩn ghép từ" : "Chế độ Ghép từ"}
            </button>
            <button
              type="button"
              onClick={() => setShowVirtualKeyboard((k) => !k)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                showVirtualKeyboard
                  ? "bg-indigo-600 border-indigo-500 text-white"
                  : "bg-slate-800 border-slate-700 text-slate-200 hover:border-slate-500"
              }`}
            >
              <Keyboard className="w-3.5 h-3.5" />
              {showVirtualKeyboard ? "Ẩn bàn phím ảo" : "Bàn phím ảo tiếng Hàn"}
            </button>
          </div>
        </div>

        {dictationSentences.map((item, idx) => {
          const val = dictationInputs[idx] ?? "";
          const checked = checkedDictation[idx];
          const grade = checked ? gradeDictationInput(item.ko, val) : null;
          const scrambled = showWordBank ? getScrambledWords(item.ko) : [];
          const isFocused = focusedDictationIdx === idx;

          return (
            <div
              key={idx}
              className={`rounded-xl bg-slate-950/70 border p-4 space-y-3 transition ${
                isFocused && showVirtualKeyboard
                  ? "border-indigo-500/60"
                  : "border-slate-800"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-400">
                  Câu chép #{idx + 1} • Gợi ý nghĩa: {item.vi}
                </span>
                <button
                  type="button"
                  onClick={() => playKoreanAudio(item.ko, { rate })}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-indigo-600 text-slate-200 text-xs font-medium"
                >
                  <Volume2 className="w-3.5 h-3.5" /> Nghe
                </button>
              </div>

              {showWordBank && (
                <div className="flex flex-wrap gap-1.5">
                  {scrambled.map((word, wIdx) => (
                    <button lang="ko"
                      key={`${word}-${wIdx}`}
                      type="button"
                      onClick={() => {
                        setFocusedDictationIdx(idx);
                        setDictationInputs((prev) => {
                          const cur = (prev[idx] ?? "").trim();
                          return { ...prev, [idx]: cur ? `${cur} ${word}` : word };
                        });
                      }}
                      className="korean-text px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-emerald-700 text-slate-100 text-xs font-medium transition"
                    >
                      {word}
                    </button>
                  ))}
                  {val && (
                    <button
                      type="button"
                      onClick={() =>
                        setDictationInputs((prev) => ({ ...prev, [idx]: "" }))
                      }
                      className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-[11px] text-slate-400 hover:text-white"
                    >
                      Xóa
                    </button>
                  )}
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2">
                <input lang="ko"
                  value={val}
                  onFocus={() => setFocusedDictationIdx(idx)}
                  onChange={(e) =>
                    setDictationInputs((prev) => ({ ...prev, [idx]: e.target.value }))
                  }
                  placeholder="Gõ tiếng Hàn (Hangul) hoặc Romaja bạn nghe được..."
                  className="korean-text flex-1 rounded-xl bg-slate-900 border border-slate-700 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => {
                    setCheckedDictation((prev) => ({ ...prev, [idx]: true }));
                    const { score, mode } = gradeDictationInput(item.ko, val);
                    if (score >= 70) onComplete?.();
                    const mistake = mode === "romaja" && score >= 70 ? null : dictationMistake(item, val);
                    if (mistake && savedDictation.current[idx] !== val) {
                      savedDictation.current[idx] = val;
                      addMistakes([mistake]);
                    }
                  }}
                  disabled={!val.trim()}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold disabled:opacity-40"
                >
                  Kiểm tra
                </button>
              </div>

              {checked && grade && (
                <div className="rounded-lg bg-slate-900 border border-slate-800 p-3 text-xs space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`font-semibold flex items-center gap-1 ${
                        grade.score >= 70 ? "text-emerald-300" : "text-amber-300"
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Độ chính xác: {grade.score}%
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-800 text-[11px] text-sky-300">
                      {grade.mode === "romaja" ? "Chấm theo Romaja" : "Chấm theo Hangul"}
                    </span>
                  </div>
                  <div className="korean-text text-sky-200">
                    Đáp án Hangul: <strong lang="ko">{item.ko}</strong>
                  </div>
                  <div className="text-slate-400 italic">
                    Romaja chuẩn: {grade.targetRomaja}
                  </div>
                  {grade.mode === "hangul" && !answersMatch(val, item.ko) && (
                    <DictationNotes ko={item.ko} given={val} />
                  )}
                </div>
              )}
            </div>
          );
        })}

        {showVirtualKeyboard && (
          <VirtualKoreanKeyboard
            activeLabel={`Đang nhập vào Câu chép #${focusedDictationIdx + 1}`}
            onKey={handleVirtualKey}
            onSpace={handleVirtualSpace}
            onBackspace={handleVirtualBackspace}
          />
        )}
      </div>
    </div>
  );
}
