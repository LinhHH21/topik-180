"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Eye, EyeOff, Pause, Play, Repeat, Volume2 } from "lucide-react";
import type { DialogueLine, QuestionItem } from "@/types/curriculum";
import { playDialogueSequence, playKoreanAudio, stopKoreanAudio } from "@/lib/audio";
import { computeCharSimilarity } from "@/lib/utils";

interface Props {
  dialogue: DialogueLine[];
  dictationSentences: { ko: string; vi: string }[];
  questions: QuestionItem[];
  onComplete?: () => void;
}

const SPEEDS = [0.75, 0.85, 1.0, 1.15];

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
                  let cls = "bg-slate-900 border-slate-700 text-slate-200 hover:border-indigo-500";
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
        <div>
          <h2 className="text-lg font-bold text-white">
            3. Dictation — Nghe & Chép chính tả tiếng Hàn
          </h2>
          <p className="text-xs text-slate-400">
            Nghe câu ngắn và gõ lại bằng tiếng Hàn để rèn phản xạ nối âm & chính tả.
          </p>
        </div>

        {dictationSentences.map((item, idx) => {
          const val = dictationInputs[idx] ?? "";
          const checked = checkedDictation[idx];
          const sim = checked ? computeCharSimilarity(item.ko, val) : null;
          return (
            <div
              key={idx}
              className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-400">
                  Câu chép #{idx + 1} • Gợi ý nghĩa: {item.vi}
                </span>
                <button
                  onClick={() => playKoreanAudio(item.ko, { rate })}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-indigo-600 text-slate-200 text-xs font-medium"
                >
                  <Volume2 className="w-3.5 h-3.5" /> Nghe
                </button>
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  value={val}
                  onChange={(e) =>
                    setDictationInputs((prev) => ({ ...prev, [idx]: e.target.value }))
                  }
                  placeholder="Gõ câu tiếng Hàn bạn nghe được..."
                  className="korean-text flex-1 rounded-xl bg-slate-900 border border-slate-700 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
                <button
                  onClick={() => {
                    setCheckedDictation((prev) => ({ ...prev, [idx]: true }));
                    onComplete?.();
                  }}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
                >
                  Kiểm tra
                </button>
              </div>

              {checked && sim !== null && (
                <div className="rounded-lg bg-slate-900 border border-slate-800 p-3 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-emerald-300 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Độ chính xác: {sim}%
                    </span>
                  </div>
                  <div className="korean-text text-sky-200">
                    Đáp án gốc: <strong>{item.ko}</strong>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
