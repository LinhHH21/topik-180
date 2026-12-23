"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Lightbulb,
  Sparkles,
  Volume2,
  XCircle,
} from "lucide-react";
import type { GrammarItem } from "@/types/curriculum";
import { playKoreanAudio, prefetchKoreanAudio } from "@/lib/audio";
import { conjugateGrammarPattern } from "@/lib/korean-conjugator";
import { romanizeHangul } from "@/lib/romanize";
import { useStore } from "@/lib/store";
import { PatchimQuickTrainer, PatchimXRay } from "@/components/PatchimXRay";
import { koLang } from "@/lib/lang";

interface Props {
  items: GrammarItem[];
  onComplete?: () => void;
}

function HighlightedKorean({ text, highlight }: { text: string; highlight?: string }) {
  if (!highlight) return <>{text}</>;
  const idx = text.indexOf(highlight);
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <span className="px-1 py-0.5 rounded bg-indigo-500/25 text-indigo-200 border border-indigo-400/40 font-bold">
        {highlight}
      </span>
      {text.slice(idx + highlight.length)}
    </>
  );
}

function GrammarSandbox({ item }: { item: GrammarItem }) {
  const samples = item.sandboxSamples ?? [];
  const [word, setWord] = useState(samples[0]?.word ?? "한국어");
  const result = conjugateGrammarPattern(item.baseId ?? item.id, word);

  return (
    <div className="rounded-2xl bg-indigo-950/30 border border-indigo-500/35 p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-indigo-200">
          <Sparkles className="w-4 h-4 text-sky-400" />
          Phòng thử ghép ngữ pháp trực tiếp (Bấm từ mẫu để xem cách chia!)
        </div>
        <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/30 font-medium">
          {result.analysisBadge}
        </span>
      </div>

      {item.sandboxHintVi && (
        <p className="text-xs text-slate-300">{item.sandboxHintVi}</p>
      )}

      {/* Sample word chips */}
      {samples.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {samples.map((s) => {
            const active = word === s.word;
            return (
              <button
                key={s.word}
                type="button"
                onClick={() => setWord(s.word)}
                className={`px-3 py-1.5 rounded-xl border text-xs transition flex items-center gap-1.5 ${
                  active
                    ? "bg-indigo-600 border-indigo-400 text-white shadow-md shadow-indigo-600/20"
                    : "bg-slate-900/90 border-slate-700 text-slate-200 hover:border-indigo-400"
                }`}
              >
                <span lang="ko" className="korean-text font-bold text-sm">{s.word}</span>
                <span className="opacity-75 text-[11px]">({s.meaningVi})</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Custom input */}
      <div className="flex items-center gap-2">
        <input lang="ko"
          value={word}
          onChange={(e) => setWord(e.target.value)}
          placeholder="Hoặc tự gõ 1 từ tiếng Hàn bất kỳ (vd: 학생, 먹다)..."
          className="korean-text min-w-0 flex-1 rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
        />
      </div>

      {/* Visual 3-Part Patchim X-Ray of the final syllable */}
      <PatchimXRay word={result.stem} />

      {/* Live 3-step visual breakdown */}
      <div className="rounded-xl bg-slate-950/90 border border-slate-800 p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          <div className="rounded-lg bg-slate-900/80 border border-slate-800 p-3">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Bước 1 • Kiểm tra gốc từ
            </div>
            <div className="text-slate-200 mt-1">{result.step1}</div>
          </div>
          <div className="rounded-lg bg-slate-900/80 border border-slate-800 p-3">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Bước 2 • Áp dụng quy tắc
            </div>
            <div className="text-sky-200 mt-1">{result.step2}</div>
          </div>
        </div>

        {result.reliable ? (
        <div className="rounded-xl bg-emerald-950/35 border border-emerald-500/35 p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
              Kết quả hoàn chỉnh
            </div>
            <div lang="ko" className="korean-text text-xl sm:text-2xl font-extrabold text-white mt-0.5">
              <HighlightedKorean
                text={result.resultKo}
                highlight={result.endingHighlight}
              />
            </div>
            <div className="text-xs text-sky-300/85 italic mt-0.5">
              /{result.resultRomaja}/
            </div>
          </div>
          <button
            type="button"
            onClick={() => playKoreanAudio(result.resultKo)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition"
          >
            <Volume2 className="w-4 h-4" /> Nghe phát âm
          </button>
        </div>
        ) : (
          <p role="status" className="rounded-xl bg-amber-950/35 border border-amber-500/40 p-3.5 text-xs text-amber-200">
            {result.noteVi}
          </p>
        )}
      </div>
    </div>
  );
}

export function GrammarLessonSection({ items, onComplete }: Props) {
  const { state, recordVocabReview } = useStore();
  const [showTranslations, setShowTranslations] = useState(true);
  const [showChunks, setShowChunks] = useState(true);
  const [showPatchimTrainer, setShowPatchimTrainer] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});

  const showRomaja = (state.settings.romanizationMode ?? "back") !== "off";
  const allDrills = items.flatMap((g) => g.drills);
  const correctCount = allDrills.filter((d) => selectedAnswers[d.id] === d.answer).length;
  const allCorrect = allDrills.length > 0 && correctCount === allDrills.length;

  const handleSelect = (drillId: string, option: string) => {
    const item = items.find(g => g.drills.some(d => d.id === drillId));
    if (item?.baseId && !selectedAnswers[drillId] && item.drills.find(d => d.id === drillId)?.answer !== option) {
      recordVocabReview("grammar:" + item.baseId, "again");
    }
    const next = { ...selectedAnswers, [drillId]: option };
    setSelectedAnswers(next);
    if (allDrills.every((d) => next[d.id] === d.answer)) {
      onComplete?.();
    }
  };

  useEffect(() => {
    prefetchKoreanAudio(items.flatMap((g) => g.examples.slice(0, 3).map((e) => e.ko)));
  }, [items]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-white">
            Ngữ pháp trọng tâm ({items.length} mẫu câu)
          </h2>
          <p className="text-xs text-slate-400">
            Đọc khung 10 giây → bấm thử ghép từ trong Sandbox → làm bài tập nhanh để nhớ sâu.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowPatchimTrainer((p) => !p)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
              showPatchimTrainer
                ? "bg-amber-500/20 border-amber-400 text-amber-200"
                : "bg-slate-800 border-slate-700 hover:border-amber-400 text-amber-300"
            }`}
          >
            {showPatchimTrainer ? "Ẩn luyện mắt Patchim" : "Luyện mắt 30s: Patchim là gì?"}
          </button>
          <button
            type="button"
            onClick={() => setShowChunks((c) => !c)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200"
          >
            {showChunks ? "Ẩn tách cụm" : "Hiện tách cụm từ"}
          </button>
          <button
            type="button"
            onClick={() => setShowTranslations((s) => !s)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300"
          >
            {showTranslations ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {showTranslations ? "Ẩn dịch ví dụ" : "Hiện dịch ví dụ"}
          </button>
        </div>
      </div>

      {showPatchimTrainer && <PatchimQuickTrainer />}

      {items.map((g) => (
        <div
          key={g.id}
          className="rounded-2xl bg-slate-900/70 border border-slate-800 p-5 sm:p-6 space-y-5"
        >
          {/* Header */}
          <div>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
              {g.level.replace("_", " ")}
            </span>
            <h3 lang="ko" className="korean-text text-xl sm:text-2xl font-extrabold text-white mt-2">
              {g.pattern}
            </h3>
            <p className="text-sm text-emerald-300 font-semibold mt-1">{g.meaningVi}</p>
          </div>

          {/* 1. Hiểu nhanh trong 10 giây */}
          {g.quickSummaryVi && (
            <div className="rounded-xl bg-sky-950/40 border border-sky-500/35 p-4 flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-sky-500/20 text-sky-300 flex items-center justify-center shrink-0 mt-0.5">
                <Lightbulb className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <div className="text-xs font-bold uppercase tracking-wider text-sky-300">
                  Hiểu nhanh trong 10 giây
                </div>
                <p className="text-sm text-slate-100 leading-relaxed">{g.quickSummaryVi}</p>
              </div>
            </div>
          )}

          {/* 2. So sánh Sai ❌ vs Đúng ✅ */}
          {g.commonMistake && (
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
                Tránh lỗi người Việt hay sai
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
                <div className="rounded-lg bg-rose-950/35 border border-rose-500/30 p-3">
                  <div className="text-[11px] font-bold text-rose-300 mb-1">❌ Hay viết sai</div>
                  <div lang="ko" className="korean-text text-rose-200 line-through">
                    {g.commonMistake.wrongKo}
                  </div>
                </div>
                <div className="rounded-lg bg-emerald-950/35 border border-emerald-500/30 p-3">
                  <div className="text-[11px] font-bold text-emerald-300 mb-1">✅ Viết đúng chuẩn</div>
                  <div lang="ko" className="korean-text text-emerald-200 font-semibold">
                    {g.commonMistake.rightKo}
                  </div>
                </div>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                <strong>Vì sao:</strong> {g.commonMistake.whyVi}
              </p>
            </div>
          )}

          {/* 3. Interactive Live Conjugation Sandbox (when configured for this pattern) */}
          {g.sandboxSamples && g.sandboxSamples.length > 0 && (
            <GrammarSandbox item={g} />
          )}

          {/* 4. Conjugation rules table */}
          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-950/80 text-slate-400">
                <tr>
                  <th className="px-4 py-2.5">Điều kiện</th>
                  <th className="px-4 py-2.5">Công thức</th>
                  <th className="px-4 py-2.5">Ví dụ chia</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {g.conjugationRules.map((rule, i) => (
                  <tr key={i} className="bg-slate-900/40">
                    <td className="px-4 py-2.5 text-slate-300">{rule.condition}</td>
                    <td lang="ko" className="px-4 py-2.5 korean-text font-semibold text-indigo-300">
                      {rule.form}
                    </td>
                    <td lang="ko" className="px-4 py-2.5 korean-text text-sky-200">{rule.example}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Usage notes */}
          <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 p-3.5 text-xs sm:text-sm text-amber-200/90">
            <strong>Mẹo thi TOPIK:</strong> {g.usageNotesVi}
          </div>

          {/* 5. Examples with Color Highlight + Word-by-Word Gloss */}
          <div className="space-y-2.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Câu ví dụ phân tách từng cụm
            </div>
            {g.examples.map((ex, i) => (
              <div
                key={i}
                className="rounded-xl bg-slate-950/70 border border-slate-800/80 p-3.5 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-0.5">
                    <p lang="ko" className="korean-text text-sm sm:text-base font-medium text-white">
                      <HighlightedKorean text={ex.ko} highlight={ex.highlight} />
                    </p>
                    {showRomaja && (
                      <p className="text-[11px] text-sky-400/75 italic">
                        {romanizeHangul(ex.ko)}
                      </p>
                    )}
                    {showTranslations && (
                      <p className="text-xs text-slate-300">{ex.vi}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => playKoreanAudio(ex.ko)}
                    className="p-2 rounded-lg bg-slate-800 hover:bg-indigo-600 text-slate-300 shrink-0 transition"
                    aria-label="Nghe ví dụ"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>

                {showChunks && ex.chunks && ex.chunks.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-800/80">
                    {ex.chunks.map((c, cIdx) => (
                      <div
                        key={cIdx}
                        className={`px-2.5 py-1 rounded-lg border text-xs ${
                          c.isGrammar
                            ? "bg-indigo-500/15 border-indigo-500/40"
                            : "bg-slate-900 border-slate-800"
                        }`}
                      >
                        <div lang="ko"
                          className={`korean-text font-bold ${
                            c.isGrammar ? "text-indigo-200" : "text-slate-100"
                          }`}
                        >
                          {c.ko}
                        </div>
                        <div className="text-[10px] text-slate-400">{c.vi}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* 6. Interactive Drills */}
          <div className="space-y-3 pt-2 border-t border-slate-800">
            <div className="flex items-center justify-between">
              <div className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
                Bài tập thực hành nhanh
              </div>
              <span className="text-xs text-slate-400">
                Đúng {g.drills.filter((d) => selectedAnswers[d.id] === d.answer).length}/
                {g.drills.length}
              </span>
            </div>
            {g.drills.map((drill) => {
              const chosen = selectedAnswers[drill.id];
              const isCorrect = chosen === drill.answer;
              return (
                <div
                  key={drill.id}
                  className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 space-y-3"
                >
                  <p lang={koLang(drill.prompt)} className="korean-text text-sm font-medium text-white">
                    {drill.prompt}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {drill.options.map((opt) => {
                      const active = chosen === opt;
                      let cls =
                        "bg-slate-900 border-slate-700 text-slate-200 hover:border-indigo-500";
                      if (chosen) {
                        if (opt === drill.answer) {
                          cls = "bg-emerald-500/20 border-emerald-500 text-emerald-200";
                        } else if (active) {
                          cls = "bg-rose-500/20 border-rose-500 text-rose-200";
                        }
                      }
                      return (
                        <button lang="ko"
                          key={opt}
                          type="button"
                          onClick={() => handleSelect(drill.id, opt)}
                          className={`korean-text text-left px-3.5 py-2.5 rounded-lg border text-sm font-medium transition ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {chosen && (
                    <div
                      className={`flex items-start gap-2 text-xs p-2.5 rounded-lg ${
                        isCorrect
                          ? "bg-emerald-500/10 text-emerald-300"
                          : "bg-rose-500/10 text-rose-300"
                      }`}
                    >
                      {isCorrect ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      )}
                      <span>{drill.explanationVi}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {allCorrect && (
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/30 p-4 text-sm text-emerald-300 flex items-center gap-2 font-medium">
          <CheckCircle2 className="w-5 h-5" /> Tuyệt vời! Bạn đã hoàn thành toàn bộ bài tập ngữ pháp hôm nay ({correctCount}/{allDrills.length}).
        </div>
      )}
    </div>
  );
}
