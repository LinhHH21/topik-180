"use client";

import Link from "next/link";
import { NaverLookup } from "./NaverDictionary";

import { useEffect, useMemo, useState } from "react";
import { BookOpen, CheckCircle2, Eye, EyeOff, Sparkles, Volume2 } from "lucide-react";
import type { PracticeScore, QuestionItem, VocabItem } from "@/types/curriculum";
import { playKoreanAudio, prefetchKoreanAudio, stopKoreanAudio } from "@/lib/audio";
import { romanizeHangul, romanizeVocab } from "@/lib/romanize";
import { useStore } from "@/lib/store";

import { useComprehension } from "./use-comprehension";
import { koLang } from "@/lib/lang";

interface Props {
  matches: Record<string, VocabItem>;
  titleKo: string;
  passageKo: string;
  translationVi: string;
  sentences?: { ko: string; vi: string }[];
  vocab?: VocabItem[];
  phase?: 1 | 2 | 3;
  /** Day the passage was first taught, when today reads it again with new tasks. */
  reviewOfDay?: number;
  questions: QuestionItem[];
  lastScore?: PracticeScore;
  onComplete?: (score?: PracticeScore) => void;
}

function cleanRomaja(ko: string): string {
  return romanizeHangul(ko)
    .replace(/pnida/g, "mnida")
    .replace(/bnida/g, "mnida")
    .replace(/gseo/g, "kseo");
}

export function ReadingSection({
  matches,
  titleKo,
  passageKo,
  translationVi,
  sentences,
  vocab = [],
  phase = 1,
  reviewOfDay,
  questions,
  lastScore,
  onComplete,
}: Props) {
  const { queueVocabForSrs } = useStore();
  // Default Beginner Mode ON for Phase 1 so newcomers immediately understand each sentence
  const [beginnerMode, setBeginnerMode] = useState(phase === 1);
  const [showTranslation, setShowTranslation] = useState(phase === 1);
  const [showRomaja, setShowRomaja] = useState(phase === 1);
  const [selection, setSelection] = useState<{ sentence: number; word: VocabItem } | null>(null);
  const { answers, select: handleAnswer, retryMissed } = useComprehension(questions, lastScore, onComplete);
  const [addedMsg, setAddedMsg] = useState("");
  const [activeSentenceIdx, setActiveSentenceIdx] = useState<number | null>(null);

  useEffect(() => {
    return () => stopKoreanAudio();
  }, []);

  const sentenceList = useMemo(
    () =>
      sentences && sentences.length > 0
        ? sentences
        : [{ ko: passageKo, vi: translationVi }],
    [sentences, passageKo, translationVi]
  );

  const handleSwitchMode = (isBeginner: boolean) => {
    setBeginnerMode(isBeginner);
    setShowRomaja(isBeginner);
    setShowTranslation(isBeginner);
  };

  const matchVocab = (token: string) => matches[token];


  const warmupVocab = useMemo(() => {
    const picked: VocabItem[] = [];
    const seen = new Set<string>();
    const add = (v: VocabItem) => {
      if (picked.length >= 4 || seen.has(v.korean)) return;
      seen.add(v.korean);
      picked.push(v);
    };
    for (const v of vocab) {
      if (v.korean.length > 1 && passageKo.includes(v.korean)) add(v);
    }
    for (const v of Object.values(matches)) add(v);
    for (const v of vocab) add(v);
    return picked;
  }, [vocab, passageKo, matches]);

  useEffect(() => {
    prefetchKoreanAudio([
      ...vocab.slice(0, 4).map((v) => v.korean),
      ...sentenceList.slice(0, 5).map((s) => s.ko),
    ]);
  }, [vocab, sentenceList]);

  return (
    <div className="space-y-6">
      {/* Beginner vs Exam Mode Switcher */}
      <div className="rounded-2xl bg-indigo-950/35 border border-indigo-500/35 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs sm:text-sm font-bold text-indigo-200 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-sky-400" />
            Chế độ học Đọc (읽기)
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            {beginnerMode
              ? "Đang bật Chế độ Người mới: hiện sẵn từ khóa khởi động, Romaja và dịch ngay dưới từng câu ngắn."
              : "Đang bật Chế độ Thi thật: ẩn Romaja & bản dịch để bạn tự đọc hiểu hoàn toàn."}
          </p>
        </div>
        <div className="inline-flex rounded-xl bg-slate-950 border border-slate-800 p-1 text-xs">
          <button
            type="button"
            onClick={() => handleSwitchMode(true)}
            className={`px-3 py-1.5 rounded-lg font-semibold transition ${
              beginnerMode ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white"
            }`}
          >
            Người mới (Dễ hiểu)
          </button>
          <button
            type="button"
            onClick={() => handleSwitchMode(false)}
            className={`px-3 py-1.5 rounded-lg font-semibold transition ${
              !beginnerMode ? "bg-amber-600 text-white" : "text-slate-400 hover:text-white"
            }`}
          >
            Thi thật (Ẩn gợi ý)
          </button>
        </div>
      </div>

      {/* Step 1: Keyword Warm-up before reading */}
      {warmupVocab.length > 0 && (
        <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-5 space-y-3">
          <div>
            <h2 className="text-base font-bold text-white">
              Bước 1 • Khởi động 4 từ khóa sẽ gặp trong bài đọc
            </h2>
            <p className="text-xs text-slate-400">
              Bấm nghe lướt 4 từ này trước — hiểu từ rồi đọc câu bên dưới sẽ thấy rất dễ!
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {warmupVocab.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => playKoreanAudio(v.korean, { rate: 0.85 })}
                className="flex items-center justify-between gap-3 rounded-xl bg-slate-950/70 hover:bg-slate-900 border border-slate-800 hover:border-sky-500/40 p-3 text-left transition"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span lang="ko" className="korean-text text-base font-extrabold text-white">
                      {v.korean}
                    </span>
                    <span className="text-[11px] text-sky-300/85 italic">
                      /{romanizeVocab(v.korean, v.pronunciation)}/
                    </span>
                  </div>
                  <div className="text-xs text-emerald-300 font-medium mt-0.5">
                    {v.vietnamese}
                  </div>
                </div>
                <Volume2 className="w-4 h-4 text-sky-400 shrink-0" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 2: Sentence-by-Sentence Interactive Reader */}
      <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-sky-400" /> Bước 2 • Đọc từng câu ngắn ({sentenceList.length} câu)
            </h2>
            <p className="text-xs text-slate-400">
              Nghe từng câu chậm <strong className="text-slate-200">0.75x</strong> rồi đọc nhẩm theo. Bấm vào bất kỳ từ gạch chân xanh nào để tra nghĩa!
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => playKoreanAudio(passageKo, { rate: 0.85 })}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs text-white font-semibold transition"
            >
              <Volume2 className="w-3.5 h-3.5" /> Nghe cả bài
            </button>
            <button
              type="button"
              onClick={() => setShowRomaja((r) => !r)}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-sky-300 transition"
            >
              {showRomaja ? "Ẩn Romaja" : "Hiện Romaja"}
            </button>
            <button
              type="button"
              onClick={() => setShowTranslation((s) => !s)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 transition"
            >
              {showTranslation ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {showTranslation ? "Ẩn dịch" : "Hiện dịch"}
            </button>
          </div>
        </div>

        <div className="korean-text text-sm font-bold text-indigo-300">
          Chủ đề: <span lang="ko">{titleKo}</span>
        </div>
        {reviewOfDay && (
          <p className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-100">
            <strong>Ôn lại đoạn đọc ngày {reviewOfDay}</strong> — đoạn văn giữ nguyên, nhưng câu hỏi ở Bước 3 là
            nhiệm vụ mới. Hãy đọc lại từng câu trước khi trả lời.{" "}
            <Link href={`/day/${reviewOfDay}?tab=reading`} className="underline text-amber-200 hover:text-white">
              Mở bài ngày {reviewOfDay}
            </Link>
          </p>
        )}

        {/* Individual Sentence Cards */}
        <div className="space-y-3">
          {sentenceList.map((sent, sIdx) => {
            const selectedVocab = selection?.sentence === sIdx ? selection.word : null;
            const tokens = sent.ko.split(/(\s+)/);
            const isPlayingThis = activeSentenceIdx === sIdx;
            return (
              <div
                key={sIdx}
                className={`rounded-xl border p-4 space-y-2 transition ${
                  isPlayingThis
                    ? "bg-indigo-950/35 border-indigo-500/50"
                    : "bg-slate-950/80 border-slate-800"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1 flex-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Câu {sIdx + 1}
                    </span>
                    <p lang="ko" className="korean-text text-lg sm:text-xl text-white font-medium leading-relaxed">
                      {tokens.map((tok, i) => {
                        const matched = matchVocab(tok);
                        if (!matched) {
                          return /[가-힣]/.test(tok)
                            ? <NaverLookup key={i} word={tok} inline />
                            : <span key={i}>{tok}</span>;
                        }
                        return (
                          <button
                            key={i}
                            type="button"
                            onClick={() => {
                              setSelection({ sentence: sIdx, word: matched });
                              setAddedMsg("");
                              playKoreanAudio(matched.korean, { rate: 0.85 });
                            }}
                            className="underline decoration-sky-400/70 decoration-dotted underline-offset-4 hover:bg-sky-500/20 rounded px-0.5 text-sky-200 transition"
                          >
                            {tok}
                          </button>
                        );
                      })}
                    </p>
                    {showRomaja && (
                      <p className="text-xs text-sky-400/80 italic">
                        /{cleanRomaja(sent.ko)}/
                      </p>
                    )}
                    {showTranslation && (
                      <p className="text-sm text-emerald-200/90 pt-0.5">→ {sent.vi}</p>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveSentenceIdx(sIdx);
                        playKoreanAudio(sent.ko, {
                          rate: 0.75,
                          onEnd: () => setActiveSentenceIdx(null),
                        });
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-indigo-600 text-xs text-slate-200 transition"
                      title="Nghe chậm 0.75x"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> 0.75x
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveSentenceIdx(sIdx);
                        playKoreanAudio(sent.ko, {
                          rate: 1.0,
                          onEnd: () => setActiveSentenceIdx(null),
                        });
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-indigo-500 text-xs text-slate-300 transition"
                      title="Nghe chuẩn 1.0x"
                    >
                      1.0x
                    </button>
                  </div>
                </div>
                {/* Click-to-lookup Popover Card */}
                {selectedVocab && (
                  <div role="region" aria-label="Từ đang tra" className="rounded-xl bg-sky-950/40 border border-sky-500/40 p-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3 [overflow-wrap:anywhere]">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span lang="ko" className="korean-text text-lg font-bold text-white">
                          {selectedVocab.korean}
                        </span>
                        <NaverLookup word={selectedVocab.korean} />
                        <span className="text-xs text-amber-300">
                          [{selectedVocab.pronunciation}]
                        </span>
                        <span className="text-xs text-sky-300 italic">
                          /{romanizeVocab(selectedVocab.korean, selectedVocab.pronunciation)}/
                        </span>
                      </div>
                      <div className="text-sm font-semibold text-emerald-300">
                        {selectedVocab.vietnamese}
                      </div>
                      <div className="text-xs text-slate-400">
                        Ví dụ: <span lang="ko" className="korean-text text-slate-200">{selectedVocab.exampleKo}</span> —{" "}
                        {selectedVocab.exampleVi || (selectedVocab.definitionVi && "Giải thích nghĩa · " + selectedVocab.definitionVi)}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          queueVocabForSrs(selectedVocab.id);
                          setAddedMsg("Đã thêm vào hàng đợi SRS!");
                        }}
                        className="px-3 py-2 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-xs font-semibold"
                      >
                        + Thêm vào SRS
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelection(null)}
                        className="px-2.5 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs"
                      >
                        Đóng
                      </button>
                    </div>
                  </div>
                )}
                {selectedVocab && addedMsg && (
                  <p role="status" className="text-xs text-emerald-300 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> {addedMsg}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Step 3: Comprehension Questions */}
      <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-5 sm:p-6 space-y-4">
        <h3 className="font-bold text-white">Bước 3 • Kiểm tra đọc hiểu nhanh</h3>
        {lastScore && <div className="flex items-center gap-3 text-sm" role="status">
          <span>Lượt gần nhất: đúng {lastScore.correct}/{lastScore.total} câu</span>
          {lastScore.missedIds.length > 0 && <button onClick={retryMissed} className="text-sky-300 underline">Làm lại các câu sai</button>}
        </div>}
        {questions.map((q, idx) => {
          const chosen = answers[q.id];
          return (
            <div
              key={q.id}
              className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 space-y-3"
            >
              <p className="korean-text text-sm font-medium text-white">
                Câu {idx + 1}: <span lang={koLang(q.prompt)}>{q.prompt}</span>
              </p>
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
                      onClick={() => handleAnswer(q.id, opt)}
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
    </div>
  );
}
