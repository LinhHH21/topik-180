"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { z } from "zod";
import {
  CheckCircle2,
  Clock,
  FileCheck2,
  Flag,
  Play,
  RotateCcw,
  Trophy,
  Volume2,
  XCircle,
} from "lucide-react";
import { ExamWritingReview } from "@/components/ExamWritingReview";
import { fullPaper, papers } from "@/data/mock-exams";
import { questionKind } from "@/data/long-papers";
import type { MockExam, TestAttemptRecord } from "@/types/curriculum";
import { playKoreanAudio, prefetchKoreanAudio, stopKoreanAudio } from "@/lib/audio";
import { examPoints } from "@/lib/exam-score";
import { formatDuration } from "@/lib/utils";
import { useStore } from "@/lib/store";

const essays = (exam: MockExam) => (exam.id === fullPaper.id ? (exam.writingPrompts ?? []) : []);
const DRAFT_KEY = "topik180_exam_v1";
const draftSchema = z.object({
  examId: z.string(),
  deadline: z.number().positive(),
  answers: z.record(z.string(), z.string()),
  flagged: z.record(z.string(), z.boolean()),
});

function timeLeft(deadline: number) {
  return Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
}

function SkippedExamReview({ attempts }: { attempts: TestAttemptRecord[] }) {
  const [opened, setOpened] = useState(false);
  const [selectedId, setSelectedId] = useState("");
  const history = attempts.filter(a => a.skippedQuestionIds?.length);
  const attempt = history.find(a => a.id === selectedId) ?? history[0];
  if (!attempt) return null;
  const paper = papers.find(p => p.id === attempt.examId);
  const skipped = new Set(attempt.skippedQuestionIds);
  return (
    <details className="rounded-xl bg-slate-900 p-4" onToggle={e => setOpened(e.currentTarget.open)}>
      <summary className="cursor-pointer text-sky-300">Ôn câu bỏ trống</summary>
      {opened && <>
        <label className="mt-3 block">Chọn lượt thi
          <select className="ml-2 max-w-full rounded bg-slate-800 p-2" value={attempt.id} onChange={e => setSelectedId(e.target.value)}>
            {history.map(a => <option key={a.id} value={a.id}>
              {papers.find(p => p.id === a.examId)?.title ?? a.examId} · {new Date(a.createdAt).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })} · {a.skippedQuestionIds?.length} câu
            </option>)}
          </select>
        </label>
        {!paper && <p>Không tìm thấy nội dung của đề này.</p>}
        {paper?.questions.map((q, i) => skipped.has(q.id) && <details key={attempt.id + q.id} className="mt-3 rounded-lg border border-slate-700 p-3">
          <summary className="cursor-pointer">Câu {i + 1} · {q.prompt}</summary>
          {q.audioText && <button onClick={() => playKoreanAudio(q.audioText!)} className="text-sky-300">Nghe lại</button>}
          {q.contextKo && <p className="whitespace-pre-wrap">{q.contextKo}</p>}
          <ol className="ml-6 list-decimal">{q.options?.map(opt => <li key={opt}>{opt}</li>)}</ol>
          <details><summary className="cursor-pointer">Xem đáp án</summary><p>{q.answer} · {q.explanationVi}</p></details>
        </details>)}
      </>}
    </details>
  );
}

export default function MockExamsPage() {
  const { submitQuizAttempt, state } = useStore();
  const lastAttempt = state.attempts.find((a) => a.writingAnswers);
  const lastWriting = lastAttempt?.writingAnswers;
  const [submittedId, setSubmittedId] = useState("");
  const submittedAttempt = state.attempts.find(a=>a.id===submittedId);
  const [activeExam, setActiveExam] = useState<MockExam | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  const [deadline, setDeadline] = useState(0);
  const submittedRef = useRef(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const draft = draftSchema.parse(JSON.parse(raw));
      const exam = papers.find((item) => item.id === draft.examId);
      if (!exam) return;
      setActiveExam(exam);
      setAnswers(draft.answers);
      setFlagged(draft.flagged);
      setDeadline(draft.deadline);
      setSecondsLeft(timeLeft(draft.deadline));
    } catch {
      // The exam list remains available if the tab has no usable draft.
    }
  }, []);

  useEffect(() => {
    if (!activeExam) return;
    try {
      if (submitted) sessionStorage.removeItem(DRAFT_KEY);
      else
        sessionStorage.setItem(
          DRAFT_KEY,
          JSON.stringify({
            examId: activeExam.id,
            deadline,
            answers,
            flagged,
          }),
        );
    } catch {
      // Browsers with storage disabled can still run the timed exam.
    }
  }, [activeExam, answers, deadline, flagged, submitted]);

  const handleSubmit = useCallback(() => {
    if (!activeExam || submittedRef.current) return;
    const remaining = timeLeft(deadline);
    const missing = [...activeExam.questions, ...essays(activeExam)].filter(
      (q) => !answers[q.id]?.trim(),
    ).length;
    if (
      remaining > 0 &&
      missing &&
      !window.confirm("Còn " + missing + " câu chưa trả lời. Bạn vẫn muốn nộp bài?")
    )
      return;
    submittedRef.current = true;
    setSecondsLeft(remaining);
    setSubmitted(true);
    stopKoreanAudio();
    const attempt=submitQuizAttempt({
      examId: activeExam.id,
      examPoints: examPoints(activeExam, q => answers[q.id] === q.answer),
      questions: activeExam.questions,
      answers,
      durationSec: Math.max(1, activeExam.durationMinutes * 60 - remaining),
    });
    setSubmittedId(attempt.id);
    window.scrollTo({ top: 0 });
  }, [activeExam, answers, deadline, submitQuizAttempt]);

  useEffect(() => {
    if (!activeExam || submitted) return;
    const tick = () => setSecondsLeft(timeLeft(deadline));
    const timer = setInterval(tick, 1000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [activeExam, deadline, submitted]);

  useEffect(() => {
    if (activeExam && !submitted && secondsLeft === 0) handleSubmit();
  }, [activeExam, handleSubmit, secondsLeft, submitted]);

  useEffect(() => {
    return () => stopKoreanAudio();
  }, []);

  const cancelExam = () => {
    if (!window.confirm("Hủy lượt thi và bỏ các câu trả lời của lượt này?")) return;
    submittedRef.current = true;
    try { sessionStorage.removeItem(DRAFT_KEY); } catch { /* Storage can be disabled. */ }
    stopKoreanAudio();
    setActiveExam(null);
  };

  const startExam = (exam: MockExam) => {
    setActiveExam(exam);
    setAnswers({});
    setFlagged({});
    submittedRef.current = false;
    setDeadline(Date.now() + exam.durationMinutes * 60_000);
    setSecondsLeft(exam.durationMinutes * 60);
    setSubmitted(false);
    prefetchKoreanAudio(exam.questions.map((q) => q.audioText).filter(Boolean));
  };

  if (!activeExam) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <FileCheck2 className="w-6 h-6 text-emerald-400" /> Phòng Thi Thử TOPIK (Bấm giờ)
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Nghe và Đọc tính trên thang 200 điểm. Đề ba kỹ năng có thêm bốn câu viết tự đối chiếu. Bài
            đang làm được lưu trong tab này, thời gian vẫn chạy khi tải lại.
          </p>
          <a
            href="#long-papers"
            className="inline-block mt-3 text-sm font-semibold text-sky-300 hover:underline"
          >
            Chuyển tới đề dài 70 hoặc 100 câu ↓
          </a>
        </div>

        <SkippedExamReview attempts={state.attempts} />
        {lastWriting && lastAttempt && (
          <details className="rounded-xl bg-slate-900 p-4">
            <summary className="cursor-pointer text-sky-300">Xem lại bài viết gần nhất</summary>
            <ExamWritingReview attempt={lastAttempt} prompts={essays(fullPaper)} />
            {essays(fullPaper).map((p) => (
              <div key={p.id} className="space-y-2 mt-4">
                <h3>{p.title}</h3>
                <p className="korean-text whitespace-pre-wrap">{lastWriting[p.id] || "Bỏ trống"}</p>
                <p className="text-sm text-emerald-200 whitespace-pre-wrap">
                  Bài tham khảo · {p.referenceKo}
                </p>
              </div>
            ))}
          </details>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {papers.map((exam) => (
            <div
              key={exam.id}
              id={exam.id === "topik-1-long-1" ? "long-papers" : exam.id}
              className="scroll-mt-20 rounded-2xl target:border-indigo-400 bg-slate-900/70 border border-slate-800 p-6 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  {exam.examType.replace("_", " ")} •{" "}
                  {essays(exam).length
                    ? "200 trắc nghiệm + 100 viết"
                    : "Thang " + exam.totalScore + " điểm"}
                </span>
                <h2 className="text-lg font-bold text-white">{exam.title}</h2>
                {exam.id.startsWith("assessment-") && <p className="text-xs text-sky-300">Ngữ liệu riêng cho đề đánh giá · Đã nộp {state.attempts.filter(a => a.examId === exam.id).length} lần</p>}
                {exam.questions.length >= 70 && !exam.id.startsWith("assessment-") && (
                  <p className="text-xs text-sky-300">
                    Đề luyện theo số câu PBT, gồm câu mới và câu ôn từ bài học, đề ngắn. Các phần dùng
                    chung đồng hồ.
                  </p>
                )}
                <div className="text-xs text-slate-400 space-y-1">
                  <div>• Thời gian làm bài: {exam.durationMinutes} phút</div>
                  {!!essays(exam).length && <div>• Viết câu 51–54 · Chưa tự động tính điểm viết</div>}
                  <div>• Số câu trắc nghiệm Nghe + Đọc: {exam.questions.length} câu</div>
                  <div>
                    {exam.examType === "TOPIK_II"
                      ? "• Mốc tham khảo khi tính cả Viết (300đ) "
                      : "• Mốc đạt "}
                    {exam.passThresholds.map((t) => `${t.label} (≥ ${t.minScore}đ)`).join(" • ")}
                  </div>
                </div>
              </div>

              <button
                onClick={() => startExam(exam)}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition"
              >
                <Play className="w-4 h-4" />{" "}
                {essays(exam).length ? "Thi đủ ba kỹ năng" : "Bắt đầu thi thử"}
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Compute score on official scale
  const { listening: listeningScore, reading: readingScore } = examPoints(activeExam, q => answers[q.id] === q.answer);
  const earnedScore = listeningScore + readingScore;

  const achievedThreshold = [...activeExam.passThresholds]
    .reverse()
    .find((t) => earnedScore >= t.minScore);

  const breakdown = new Map<string, { correct: number; total: number; missed: number[] }>();
  if (submitted) {
    activeExam.questions.forEach((q, index) => {
      const kind = questionKind(q);
      const group = breakdown.get(kind) ?? { correct: 0, total: 0, missed: [] };
      group.total++;
      if (answers[q.id] === q.answer) group.correct++;
      else group.missed.push(index);
      breakdown.set(kind, group);
    });
  }

  return (
    <div className="space-y-6">
      {/* Sticky Exam Bar */}
      <div className="sticky top-14 md:top-0 z-20 rounded-2xl bg-slate-900/95 backdrop-blur border border-slate-700 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-sm font-bold text-white">{activeExam.title}</div>
          <div className="text-xs text-slate-400">
            Đã trả lời {Object.values(answers).filter((v) => v.trim()).length}/
            {activeExam.questions.length + essays(activeExam).length} câu
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-mono text-sm font-bold border ${
              secondsLeft < 180
                ? "bg-rose-500/20 text-rose-300 border-rose-500/40"
                : "bg-slate-950 text-sky-300 border-slate-800"
            }`}
          >
            <Clock className="w-4 h-4" /> {formatDuration(secondsLeft)}
          </div>

          {!submitted && <button className="text-sm text-slate-300" onClick={cancelExam}>Hủy lượt thi</button>}
          {!submitted ? (
            <button
              onClick={handleSubmit}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold"
            >
              Nộp bài thi
            </button>
          ) : (
            <button
              onClick={() => setActiveExam(null)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium"
            >
              <RotateCcw className="w-4 h-4" /> Chọn đề khác
            </button>
          )}
        </div>
      </div>

      {/* Result Banner */}
      {submitted && (
        <div className="rounded-2xl bg-gradient-to-br from-emerald-950/60 to-slate-900 border border-emerald-500/40 p-6 space-y-3">
          <div className="flex items-center gap-2 text-emerald-300 text-sm font-bold">
            <Trophy className="w-5 h-5" /> Kết quả mô phỏng phòng thi
          </div>
          <div className="text-3xl font-black text-white">
            {earnedScore} / {activeExam.totalScore} điểm{" "}
            <span className="text-lg font-bold text-emerald-300">
              {activeExam.examType === "TOPIK_II"
                ? "— Nghe + Đọc"
                : achievedThreshold
                  ? "— ĐẠT " + achievedThreshold.label
                  : "— Chưa đạt cấp"}
            </span>
          </div>
          <div className="flex flex-wrap gap-4 text-xs text-slate-300">
            <span>
              Nghe (듣기): <strong>{listeningScore}/100</strong>
            </span>
            <span>
              Đọc (읽기): <strong>{readingScore}/100</strong>
            </span>
            {activeExam.examType === "TOPIK_II" && !essays(activeExam).length && (
              <span className="text-purple-300">
                Chưa tính phần Viết (100 điểm). Cần đủ ba kỹ năng để đánh giá cấp độ TOPIK II trên thang
                300 điểm.
              </span>
            )}
          </div>
          {activeExam.id.startsWith("assessment-") && <p>Đã nộp đề này {state.attempts.filter(a => a.examId === activeExam.id).length} lần</p>}
          {submittedAttempt?.writingAnswers && <ExamWritingReview attempt={submittedAttempt} prompts={essays(activeExam)} />}
          {!!submittedAttempt?.skippedQuestionIds?.length && <p>Bỏ trống {submittedAttempt.skippedQuestionIds.length} câu trắc nghiệm · Sai {submittedAttempt.wrongQuestionIds.length} câu đã chọn.</p>}
          <h2 className="pt-2 text-white font-semibold">Kết quả theo dạng bài</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {[...breakdown]
              .sort(([, a], [, b]) => a.correct / a.total - b.correct / b.total)
              .map(([kind, group]) => (
                <div key={kind} className="rounded-xl bg-slate-950/50 p-3 text-xs text-slate-300">
                  <div className="flex justify-between gap-3">
                    <span>{kind}</span>
                    <strong className="text-white">
                      {group.correct}/{group.total}
                    </strong>
                  </div>
                  {!!group.missed.length && (
                    <div className="flex flex-wrap gap-2 items-center mt-2 text-amber-300">
                      Xem lại câu sai hoặc bỏ trống
                      {group.missed.map((i) => (
                        <a
                          key={i}
                          href={`#q-${activeExam.questions[i].id}`}
                          className="px-2 py-1 rounded-md bg-amber-500/10 hover:underline"
                        >
                          Câu {i + 1}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              ))}
          </div>
        </div>
      )}

      {!!essays(activeExam).length && (
        <section className="space-y-3">
          <h2 className="font-bold text-sky-300">
            Viết · 100 điểm · {submitted ? "Đối chiếu bài mẫu" : "Bốn câu tự luận"}
          </h2>
          {essays(activeExam).map((p) => (
            <details key={p.id} className="rounded-xl border border-slate-700 p-4 space-y-3">
              <summary className="cursor-pointer">
                {p.title} · {p.maxScore}đ · {answers[p.id]?.length ?? 0} ký tự
              </summary>
              <p className="text-sm">{p.instructionVi}</p>
              <p className="whitespace-pre-wrap korean-text">
                {p.contextKo ?? p.chartSummary?.join("\n")}
              </p>
              <textarea
                rows={p.questionNumber >= 53 ? 8 : 3}
                maxLength={3000}
                className="practice-choice korean-text"
                value={answers[p.id] ?? ""}
                aria-label={"Viết câu " + p.questionNumber}
                readOnly={submitted}
                onChange={(e) => {
                  if (!timeLeft(deadline)) return handleSubmit();
                  const value = e.target.value;
                  setAnswers((prev) => ({ ...prev, [p.id]: value }));
                }}
              />
              {submitted && (
                <p className="text-emerald-200 whitespace-pre-wrap">Bài tham khảo · {p.referenceKo}</p>
              )}
            </details>
          ))}
        </section>
      )}
      {/* Question Navigator */}
      <div className="flex flex-wrap gap-2">
        {activeExam.questions.map((q, idx) => {
          const isAns = Boolean(answers[q.id]);
          const isFlag = Boolean(flagged[q.id]);
          const isCorrect = submitted ? answers[q.id] === q.answer : undefined;
          let cls = isAns
            ? "bg-indigo-600 text-white border-indigo-500"
            : "bg-slate-900 text-slate-400 border-slate-800";
          if (isFlag && !submitted) cls = "bg-amber-500/20 text-amber-300 border-amber-500";
          if (submitted && isAns) {
            cls = isCorrect
              ? "bg-emerald-500/20 text-emerald-300 border-emerald-500"
              : "bg-rose-500/20 text-rose-300 border-rose-500";
          }
          return (
            <a
              key={q.id}
              href={`#q-${q.id}`}
              aria-label={submitted && !isAns ? "Câu bỏ trống " + (idx + 1) : undefined}
              className={`w-9 h-9 rounded-lg border flex items-center justify-center text-xs font-bold ${cls}`}
            >
              {idx + 1}
            </a>
          );
        })}
      </div>

      {/* Exam Questions */}
      <div className="space-y-4">
        {activeExam.questions.map((q, idx) => {
          const chosen = answers[q.id];
          const isCorrect = submitted ? chosen === q.answer : undefined;
          return (
            <div
              id={`q-${q.id}`}
              key={q.id}
              className="rounded-2xl bg-slate-900/70 border border-slate-800 p-5 space-y-3 scroll-mt-64 md:scroll-mt-40"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase text-indigo-400">
                    Câu {idx + 1} • {q.skill === "listening" ? "Nghe (듣기)" : "Đọc (읽기)"} • {q.points}
                    đ
                  </span>
                  <p className="text-sm font-semibold text-white mt-1">{q.prompt}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {q.audioText && (
                    <button
                      onClick={() => playKoreanAudio(q.audioText!, { rate: 0.95 })}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> Nghe
                    </button>
                  )}
                  {!submitted && (
                    <button
                      onClick={() => setFlagged((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
                      className={`p-2 rounded-lg border text-xs ${
                        flagged[q.id]
                          ? "bg-amber-500/20 border-amber-500 text-amber-300"
                          : "bg-slate-950 border-slate-800 text-slate-400"
                      }`}
                      title="Đánh dấu câu phân vân"
                    >
                      <Flag className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {q.contextKo && (
                <div className="korean-text rounded-xl bg-slate-950/80 border border-slate-800 p-4 text-sm text-slate-100 whitespace-pre-line">
                  {q.contextKo}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {(q.options ?? []).map((opt, optIdx) => {
                  let cls =
                    chosen === opt
                      ? "bg-indigo-500/20 border-indigo-500 text-indigo-200"
                      : "bg-slate-950 border-slate-800 text-slate-200 hover:border-slate-600";
                  if (submitted) {
                    if (opt === q.answer) {
                      cls = "bg-emerald-500/20 border-emerald-500 text-emerald-200";
                    } else if (chosen === opt) {
                      cls = "bg-rose-500/20 border-rose-500 text-rose-200";
                    }
                  }
                  return (
                    <button
                      key={opt}
                      disabled={submitted}
                      onClick={() => {
                        if (!timeLeft(deadline)) return handleSubmit();
                        setAnswers((prev) => ({ ...prev, [q.id]: opt }));
                      }}
                      className={`korean-text text-left px-4 py-3 rounded-xl border text-sm transition ${cls}`}
                    >
                      <span className="font-bold mr-2 opacity-60">{"①②③④"[optIdx]}</span>
                      {opt}
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div
                  className={`flex items-start gap-2 rounded-xl p-3 text-xs ${
                    !chosen ? "bg-slate-800 text-slate-300" : isCorrect ? "bg-emerald-500/10 text-emerald-300" : "bg-rose-500/10 text-rose-300"
                  }`}
                >
                  {chosen && (isCorrect ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  ))}
                  <span>{!chosen && "Bỏ trống · "}{q.explanationVi}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
