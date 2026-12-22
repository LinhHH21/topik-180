"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, RotateCcw, Trophy, Volume2, XCircle } from "lucide-react";
import type { QuestionItem, TestAttemptRecord } from "@/types/curriculum";
import { playKoreanAudio, prefetchKoreanAudio } from "@/lib/audio";
import { pickQuizWords } from "@/lib/quiz-words";
import { useStore } from "@/lib/store";

interface Props {
  dayNumber: number;
  questions: QuestionItem[];
  quiz: QuestionItem[];
  isReviewDay?: boolean;
}

function paperSignature(paper: QuestionItem[]) {
  return JSON.stringify(paper.map(q => [q.id, q.prompt, q.options]));
}

export function DailyQuizSection({ dayNumber, questions: initial, quiz, isReviewDay }: Props) {
  const { submitQuizAttempt, state } = useStore();
  const draftKey = "topik180_quiz_v1_" + dayNumber;
  const rounds = state.attempts.filter(a => a.dayNumber === dayNumber).length;
  function makePaper() {
    if (isReviewDay || !rounds) return initial;
    const wrong = Object.values(state.mistakes).filter(m => !m.resolved).map(m => m.questionId);
    return [...pickQuizWords(quiz, dayNumber - 1 + rounds, wrong), ...initial.filter(q => q.skill !== "vocab")];
  }
  const [draft] = useState(() => {
    const answers: Record<string, string> = {};
    try {
      const saved = JSON.parse(sessionStorage.getItem(draftKey) ?? "null");
      if (saved && Number.isFinite(saved.startedAt)) {
        // Older drafts already include each question ID in their signature.
        const rows = JSON.parse(saved.signature) as [string, string, string[]][];
        const pool = new Map([...quiz, ...initial].map(q => [q.id, q]));
        const paper = rows.map(([id]) => pool.get(id)).filter((q): q is QuestionItem => !!q);
        if (paper.length === initial.length && paperSignature(paper) === saved.signature) {
          for (const q of paper) {
            const choice = saved.answers?.[q.id];
            if (typeof choice === "string" && q.options?.includes(choice)) answers[q.id] = choice;
          }
          return { paper, answers, startedAt: Math.min(Date.now(), saved.startedAt) };
        }
      }
    } catch { /* An unavailable or outdated draft starts a fresh paper. */ }
    return { paper: makePaper(), answers, startedAt: Date.now() };
  });
  const [questions, setQuestions] = useState(draft.paper);
  const signature = paperSignature(questions);
  const isPreview = dayNumber > state.settings.currentDay;
  const isReview = dayNumber < state.settings.currentDay;
  const [practiceOnly, setPracticeOnly] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const [answers, setAnswers] = useState(draft.answers);
  const [result, setResult] = useState<TestAttemptRecord | null>(null);
  const [startedAt, setStartedAt] = useState(draft.startedAt);

  useEffect(() => {
    try {
      if (result) sessionStorage.removeItem(draftKey);
      else sessionStorage.setItem(draftKey, JSON.stringify({ signature, answers, startedAt }));
    } catch { /* Keep the quiz usable without storage. */ }
  }, [answers, draftKey, result, signature, startedAt]);

  useEffect(() => {
    if (result) {
      resultRef.current?.focus({ preventScroll: true });
      resultRef.current?.scrollIntoView({ block: "center" });
    }
  }, [result]);

  useEffect(() => {
    prefetchKoreanAudio(questions.map((q) => q.audioText).filter(Boolean));
  }, [questions]);

  const answeredCount = Object.keys(answers).length;

  const handleSubmit = () => {
    setPracticeOnly(isPreview || isReview);
    const durationSec = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
    const attempt = submitQuizAttempt({
      dayNumber,
      questions,
      answers,
      durationSec,
    });
    setResult(attempt);
  };

  const handleRetry = () => {
    setQuestions(makePaper());
    setStartedAt(Date.now());
    setAnswers({});
    setResult(null);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" />
            {isReviewDay
              ? `Bài kiểm tra tổng hợp Tuần ${Math.ceil(dayNumber / 7)}`
              : `Kiểm tra cuối Ngày ${dayNumber}`}
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {isPreview
              ? "Bạn đang xem trước. Kết quả được lưu để luyện tập và không mở khóa ngày mới."
              : isReview
                ? "Bạn đang ôn lại bài đã học."
                : dayNumber === 180
                  ? "Đạt từ 80% để hoàn thành lộ trình 180 ngày."
                  : `Đạt từ 80% để hoàn thành ngày học và mở khóa Ngày ${dayNumber + 1}.`}
          </p>
        </div>
        <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
          Đã chọn {answeredCount} / {questions.length} câu
        </span>
      </div>

      {result && (
        <div
          ref={resultRef}
          tabIndex={-1}
          role="region"
          aria-label="Kết quả kiểm tra"
          className={`rounded-2xl border p-6 space-y-4 ${
            result.percentage >= 80
              ? "bg-emerald-950/40 border-emerald-500/40"
              : "bg-amber-950/30 border-amber-500/40"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Kết quả kiểm tra
              </div>
              <div className="text-3xl font-black text-white mt-1">
                {result.score}/{result.totalQuestions} câu ({result.percentage}%)
              </div>
              <p className="text-sm text-slate-300 mt-1">
                {result.percentage >= 80
                  ? practiceOnly
                    ? "Bạn đã hoàn thành lượt luyện tập. Lộ trình hiện tại được giữ nguyên."
                    : dayNumber === 180
                      ? "Chúc mừng bạn đã hoàn thành lộ trình 180 ngày!"
                      : `Xuất sắc! Bạn đã hoàn thành Ngày ${dayNumber} và mở khóa Ngày ${dayNumber + 1}.`
                  : "Chưa đạt mốc 80%. Các câu sai đã được tự động lưu vào Sổ lỗi sai — hãy xem giải thích rồi làm lại nhé!"}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleRetry}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium"
              >
                <RotateCcw className="w-4 h-4" /> Làm lại
              </button>
              {result.percentage >= 80 && !practiceOnly && dayNumber < 180 && (
                <Link
                  href={`/day/${dayNumber + 1}`}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold"
                >
                  Sang Ngày {dayNumber + 1} <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Question List */}
      <div className="space-y-4">
        {questions.map((q, idx) => {
          const chosen = answers[q.id];
          const isCorrect = result ? chosen === q.answer : undefined;
          return (
            <div
              key={q.id}
              className="rounded-2xl bg-slate-900/70 border border-slate-800 p-5 space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="text-[11px] uppercase font-bold text-indigo-400">
                    Câu {idx + 1} • {q.skill}
                  </span>
                  {q.contextKo && <p className="korean-text whitespace-pre-wrap rounded-xl bg-slate-950 p-3 text-sm text-sky-200">{q.contextKo}</p>}
                  <p className="korean-text text-sm sm:text-base font-medium text-white">
                    {q.prompt}
                  </p>
                </div>
                {q.audioText && (
                  <button
                    onClick={() => playKoreanAudio(q.audioText!)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shrink-0"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> Nghe
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {(q.options ?? []).map((opt) => {
                  let cls =
                    chosen === opt
                      ? "bg-indigo-500/20 border-indigo-500 text-indigo-200"
                      : "bg-slate-950 border-slate-800 text-slate-200 hover:border-slate-600";

                  if (result) {
                    if (opt === q.answer) {
                      cls = "bg-emerald-500/20 border-emerald-500 text-emerald-200";
                    } else if (chosen === opt && opt !== q.answer) {
                      cls = "bg-rose-500/20 border-rose-500 text-rose-200";
                    }
                  }

                  return (
                    <button
                      key={opt}
                      disabled={Boolean(result)}
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                      className={`korean-text text-left px-4 py-3 rounded-xl border text-sm transition ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {result && (
                <div
                  className={`flex items-start gap-2 rounded-xl p-3 text-xs ${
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
                  <span>{q.explanationVi}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {!result && (
        <div className="flex justify-end">
          <button
            onClick={handleSubmit}
            disabled={answeredCount < questions.length}
            className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-semibold shadow-lg shadow-indigo-600/20 transition"
          >
            Nộp bài kiểm tra ({answeredCount}/{questions.length})
          </button>
        </div>
      )}
    </div>
  );
}
