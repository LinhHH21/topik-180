"use client";

import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Keyboard,
  Layers,
  Pause,
  Play,
  Repeat,
  Volume2,
} from "lucide-react";
import type { DialogueLine, QuestionItem } from "@/types/curriculum";
import { playDialogueSequence, playKoreanAudio, stopKoreanAudio } from "@/lib/audio";
import { appendHangulJamo, backspaceHangul } from "@/lib/hangul-composer";
import { romanizeHangul } from "@/lib/romanize";
import { computeCharSimilarity } from "@/lib/utils";
import { VirtualKoreanKeyboard } from "@/components/VirtualKoreanKeyboard";

interface Props {
  dialogue: DialogueLine[];
  dictationSentences: { ko: string; vi: string }[];
  questions: QuestionItem[];
  onComplete?: () => void;
}

const SPEEDS = [0.75, 0.85, 1.0, 1.15];

function gradeDictationInput(
  targetKo: string,
  userInput: string
): { score: number; mode: "hangul" | "romaja"; targetRomaja: string } {
  const rawRomaja = romanizeHangul(targetKo);
  // Also normalize common nasalization in formal endings (-ㅂ니다 -> -mnida)
  const phoneticRomaja = rawRomaja
    .replace(/pnida/g, "mnida")
    .replace(/bnida/g, "mnida")
    .replace(/gseo/g, "kseo");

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
  // Deterministic scramble so SSR & client match cleanly
  return [...words.slice(1), words[0]].reverse();
}

export function ListeningSection({
  dialogue,
  dictationSentences,
  questions,
  onComplete,
}: Props) {
  const [rate, setRate] = useState(1.0);
  const [playing, setPlaying] = useState(false);
  const [activeLine, setActiveLine] = useState<number | null>(null);
  const [showScript, setShowScript] = useState(false);
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, string>>({});
  const [dictationInputs, setDictationInputs] = useState<Record<number, string>>({});
  const [checkedDictation, setCheckedDictation] = useState<Record<number, boolean>>({});
  const [focusedDictationIdx, setFocusedDictationIdx] = useState<number>(0);
  const [showVirtualKeyboard, setShowVirtualKeyboard] = useState(false);
  const [showWordBank, setShowWordBank] = useState(false);
  const cancelRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      cancelRef.current?.();
      stopKoreanAudio();
    };
  }, []);

  const handlePlayDialogue = (repeatCount: number) => {
    if (playing) {
      cancelRef.current?.();
      stopKoreanAudio();
      setPlaying(false);
      setActiveLine(null);
      return;
    }
    setPlaying(true);
    cancelRef.current = playDialogueSequence(dialogue, {
      rate,
      repeatCount,
      onLineStart: (idx) => setActiveLine(idx),
      onComplete: () => {
        setPlaying(false);
        setActiveLine(null);
      },
    });
  };

  const handleSelectMcq = (qId: string, opt: string) => {
    const next = { ...mcqAnswers, [qId]: opt };
    setMcqAnswers(next);
    if (questions.every((q) => Boolean(next[q.id]))) {
      onComplete?.();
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

  return (
    <div className="space-y-6">
      {/* Dialogue Player */}
      <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-white">1. Hội thoại Nghe (듣기)</h2>
            <p className="text-xs text-slate-400">
              Chọn tốc độ nghe và thử nghe 2 lần giống phòng thi TOPIK trước khi mở script.
            </p>
          </div>
          <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
            {SPEEDS.map((s) => (
              <button
                key={s}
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
            onClick={() => handlePlayDialogue(1)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition"
          >
            {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {playing ? "Dừng phát" : "Nghe 1 lần"}
          </button>
          <button
            onClick={() => handlePlayDialogue(2)}
            disabled={playing}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 text-sm font-medium transition"
          >
            <Repeat className="w-4 h-4" /> Nghe 2 lần (Chuẩn TOPIK)
          </button>
          <button
            onClick={() => setShowScript((s) => !s)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-600 text-slate-300 text-sm font-medium transition"
          >
            {showScript ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            {showScript ? "Ẩn Script" : "Hiện Script song ngữ"}
          </button>
        </div>

        {showScript && (
          <div className="space-y-2.5 pt-2">
            {dialogue.map((line, i) => (
              <div
                key={i}
                className={`flex items-start justify-between gap-3 p-3.5 rounded-xl border transition ${
                  activeLine === i
                    ? "bg-indigo-500/15 border-indigo-500/50"
                    : "bg-slate-950/60 border-slate-800"
                }`}
              >
                <div>
                  <span className="text-[11px] font-bold uppercase text-indigo-400">
                    {line.speaker === "A" ? "Nữ (A)" : "Nam (B)"}
                  </span>
                  <p className="korean-text text-sm text-white font-medium mt-0.5">
                    {line.ko}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">{line.vi}</p>
                </div>
                <button
                  onClick={() =>
                    playKoreanAudio(line.ko, {
                      rate,
                      pitch: line.voice === "male" ? 0.85 : 1.1,
                    })
                  }
                  className="p-2 rounded-lg bg-slate-800 hover:bg-indigo-600 text-slate-300 shrink-0"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Listening MCQ */}
      <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-5 sm:p-6 space-y-4">
        <h2 className="text-lg font-bold text-white">2. Trắc nghiệm Nghe dạng TOPIK</h2>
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
              <strong>Bàn phím ảo 2-bulsik</strong>.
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
                    <button
                      key={`${word}-${wIdx}`}
                      type="button"
                      onClick={() => {
                        setFocusedDictationIdx(idx);
                        setDictationInputs((prev) => {
                          const cur = (prev[idx] ?? "").trim();
                          return { ...prev, [idx]: cur ? `${cur} ${word}` : word };
                        });
                      }}
                      className="korean-text px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-emerald-600 text-slate-100 text-xs font-medium transition"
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
                <input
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
                    onComplete?.();
                  }}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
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
                    Đáp án Hangul: <strong>{item.ko}</strong>
                  </div>
                  <div className="text-slate-400 italic">
                    Romaja chuẩn: {grade.targetRomaja}
                  </div>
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
