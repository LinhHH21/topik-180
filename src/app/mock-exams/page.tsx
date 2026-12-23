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
const TIME_MODE_KEY = "topik180_exam_time_mode_v1";
const TIME_MODES = [
  { value: "standard", label: "Chuẩn", hint: "đúng thời gian đề" },
  { value: "extended", label: "×1,5 thời gian", hint: "thêm 50% thời gian" },
  { value: "untimed", label: "Không giới hạn", hint: "không bấm giờ, không tự nộp" },
] as const;
type TimeMode = (typeof TIME_MODES)[number]["value"];
const timeModeSchema = z.enum(["standard", "extended", "untimed"]);
const draftSchema = z.object({
  examId: z.string(),
  // 0 means the attempt has no time limit.
  deadline: z.number().nonnegative(),
  answers: z.record(z.string(), z.string()),
  flagged: z.record(z.string(), z.boolean()),
  timeMode: timeModeSchema.optional(),
  startedAt: z.number().positive().optional(),
});

function examSeconds(exam: MockExam, mode: TimeMode) {
  return Math.round(exam.durationMinutes * 60 * (mode === "extended" ? 1.5 : 1));
}

/** Seconds left before the deadline; Infinity when the attempt is untimed. */
function timeLeft(deadline: number) {
  if (!deadline) return Infinity;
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
  const [startedAt, setStartedAt] = useState(0);
  const [timeMode, setTimeMode] = useState<TimeMode>("standard");
  const [attemptMode, setAttemptMode] = useState<TimeMode>("standard");
  const [timeAlert, setTimeAlert] = useState("");
  const announcedRef = useRef<Set<number>>(new Set());
  const submittedRef = useRef(false);

  useEffect(() => {
    try {
      const saved = timeModeSchema.safeParse(localStorage.getItem(TIME_MODE_KEY));
      if (saved.success) setTimeMode(saved.data);
    } catch {
      // Storage can be disabled; the standard time is used.
    }
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const draft = draftSchema.parse(JSON.parse(raw));
      const exam = papers.find((item) => item.id === draft.examId);
      if (!exam) return;
      const mode = draft.timeMode ?? (draft.deadline ? "standard" : "untimed");
      setActiveExam(exam);
      setAnswers(draft.answers);
      setFlagged(draft.flagged);
      setAttemptMode(mode);
      setDeadline(draft.deadline);
      setStartedAt(draft.startedAt ?? (draft.deadline ? draft.deadline - examSeconds(exam, mode) * 1000 : Date.now()));
      setSecondsLeft(timeLeft(draft.deadline));
    } catch {
      // The exam list remains available if the tab has no usable draft.
    }
  }, []);

  const chooseTimeMode = (mode: TimeMode) => {
    setTimeMode(mode);
    try {
      localStorage.setItem(TIME_MODE_KEY, mode);
    } catch {
      // Storage can be disabled; the choice still applies to this visit.
    }
  };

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
            timeMode: attemptMode,
            startedAt,
          }),
        );
    } catch {
      // Browsers with storage disabled can still run the timed exam.
    }
  }, [activeExam, answers, attemptMode, deadline, flagged, startedAt, submitted]);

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
      durationSec: Math.max(
        1,
        Number.isFinite(remaining)
          ? examSeconds(activeExam, attemptMode) - remaining
          : Math.round((Date.now() - startedAt) / 1000),
      ),
    });
    setSubmittedId(attempt.id);
    window.scrollTo({ top: 0 });
  }, [activeExam, answers, attemptMode, deadline, startedAt, submitQuizAttempt]);

  useEffect(() => {
    if (!activeExam || submitted || !deadline) return;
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

  // Tell screen reader users once when 5 minutes and 1 minute remain.
  useEffect(() => {
    if (!activeExam || submitted || !Number.isFinite(secondsLeft) || secondsLeft <= 0) return;
    const mark = secondsLeft <= 60 ? 60 : secondsLeft <= 300 ? 300 : 0;
    if (!mark || announcedRef.current.has(mark)) return;
    announcedRef.current.add(mark);
    if (mark === 60) announcedRef.current.add(300);
    setTimeAlert(mark === 60 ? "Còn 1 phút làm bài." : "Còn 5 phút làm bài.");
  }, [activeExam, secondsLeft, submitted]);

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
    const now = Date.now();
    const total = examSeconds(exam, timeMode);
    setActiveExam(exam);
    setAnswers({});
    setFlagged({});
    submittedRef.current = false;
    announcedRef.current = new Set();
    setTimeAlert("");
    setAttemptMode(timeMode);
    setStartedAt(now);
    setDeadline(timeMode === "untimed" ? 0 : now + total * 1000);
    setSecondsLeft(timeMode === "untimed" ? Infinity : total);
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

        <fieldset className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <legend className="px-1 text-sm font-semibold text-white">Thời gian làm bài</legend>
          <p className="text-xs text-slate-400">
            Chọn trước khi bắt đầu. Lựa chọn được ghi nhớ và lưu cùng bài đang làm.
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {TIME_MODES.map((m) => (
              <label
                key={m.value}
                className={`flex cursor-pointer items-start gap-2 rounded-lg border px-3 py-2 text-sm ${
                  timeMode === m.value ? "border-indigo-400 bg-indigo-500/15 text-white" : "border-slate-700 text-slate-300"
                }`}
              >
                <input
                  type="radio"
                  name="exam-time-mode"
                  value={m.value}
                  checked={timeMode === m.value}
                  onChange={() => chooseTimeMode(m.value)}
                  className="mt-1 accent-indigo-500"
                />
                <span>
                  <span className="block font-semibold">{m.label}</span>
                  <span className="block text-xs text-slate-400">{m.hint}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <SkippedExamReview attempts={state.attempts} />
        {lastWriting && lastAttempt && (
          <details className="rounded-xl bg-slate-900 p-4">
            <summary className="cursor-pointer text-sky-300">Xem lại bài viết gần nhất</summary>
            <ExamWritingReview attempt={lastAttempt} prompts={essays(fullPaper)} />
            {essays(fullPaper).map((p) => (
              <div key={p.id} className="space-y-2 mt-4">
                <h3>{p.title}</h3>
                <p lang="ko" className="korean-text whitespace-pre-wrap">{lastWriting[p.id] || "Bỏ trống"}</p>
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
                  <div>
                    • Thời gian làm bài: {exam.durationMinutes} phút
                    {timeMode === "extended" && ` · chọn ×1,5 = ${examSeconds(exam, "extended") / 60} phút`}
                    {timeMode === "untimed" && " · đang chọn không giới hạn"}
                  </div>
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
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm transition"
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
      {/* Sticky Exam Bar: one compact line under 640px so questions keep most of the screen */}
      <div className="sticky top-14 md:top-0 z-20 rounded-xl sm:rounded-2xl bg-slate-900/95 backdrop-blur border border-slate-700 px-2.5 py-1.5 sm:p-4 flex sm:flex-wrap items-center justify-between gap-2 sm:gap-3">
        <div className="min-w-0">
          <div className="hidden sm:block text-sm font-bold text-white">{activeExam.title}</div>
          <div className="text-xs text-slate-300 sm:text-slate-400 whitespace-nowrap">
            <span className="sr-only sm:not-sr-only">Đã trả lời </span>
            {Object.values(answers).filter((v) => v.trim()).length}/
            {activeExam.questions.length + essays(activeExam).length} câu
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          <div
            className={`inline-flex items-center gap-1 sm:gap-1.5 px-2 py-1 sm:px-3.5 sm:py-2 rounded-lg sm:rounded-xl font-mono text-sm font-bold border ${
              secondsLeft < 180
                ? "bg-rose-500/20 text-rose-300 border-rose-500/40"
                : "bg-slate-950 text-sky-300 border-slate-800"
            }`}
          >
            <Clock className="w-4 h-4" aria-hidden="true" />
            <span className="sr-only">Thời gian còn lại: </span>
            {Number.isFinite(secondsLeft) ? formatDuration(secondsLeft) : <span className="font-sans text-xs">Không giới hạn</span>}
          </div>

          {!submitted && (
            <button
              className="px-1.5 py-1 text-xs sm:text-sm text-slate-300"
              aria-label="Hủy lượt thi"
              onClick={cancelExam}
            >
              Hủy<span className="hidden sm:inline"> lượt thi</span>
            </button>
          )}
          {!submitted ? (
            <button
              onClick={handleSubmit}
              aria-label="Nộp bài thi"
              className="px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg sm:rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold whitespace-nowrap"
            >
              Nộp bài<span className="hidden sm:inline"> thi</span>
            </button>
          ) : (
            <button
              onClick={() => setActiveExam(null)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg sm:rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" /> Chọn đề khác
            </button>
          )}
        </div>
      </div>
      <p role="status" aria-live="polite" className="sr-only">
        {timeAlert}
      </p>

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
              <p lang="ko" className="whitespace-pre-wrap korean-text">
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
          // Answered = solid border, blank = dashed; a corner mark shows flag / right / wrong.
          let cls = isAns
            ? "bg-indigo-600 text-white border-indigo-500"
            : "bg-slate-900 text-slate-400 border-slate-600 border-dashed";
          if (isFlag && !submitted) cls = (isAns ? "border-solid " : "border-dashed ") + "bg-amber-500/20 text-amber-300 border-amber-500";
          if (submitted && isAns) {
            cls = isCorrect
              ? "bg-emerald-500/20 text-emerald-300 border-emerald-500"
              : "bg-rose-500/20 text-rose-300 border-rose-500";
          }
          const mark = submitted ? (isAns ? (isCorrect ? "✓" : "✗") : "") : isFlag ? "⚑" : "";
          const state = submitted
            ? isAns ? (isCorrect ? "đúng" : "sai") : ""
            : [isAns ? "đã trả lời" : "chưa trả lời", isFlag ? "đã đánh dấu" : ""].filter(Boolean).join(", ");
          return (
            <a
              key={q.id}
              href={`#q-${q.id}`}
              aria-label={submitted && !isAns ? "Câu bỏ trống " + (idx + 1) : `Câu ${idx + 1}, ${state}`}
              className={`relative w-9 h-9 rounded-lg border flex items-center justify-center text-xs font-bold ${cls}`}
            >
              {idx + 1}
              {mark && (
                <span aria-hidden="true" className="absolute -right-1 -top-1.5 text-[11px] leading-none">
                  {mark}
                </span>
              )}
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
                  <span className="text-[11px] font-bold uppercase text-indigo-300">
                    Câu {idx + 1} • {q.skill === "listening" ? "Nghe (듣기)" : "Đọc (읽기)"} • {q.points}
                    đ
                  </span>
                  <p className="text-sm font-semibold text-white mt-1">{q.prompt}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {q.audioText && (
                    <button
                      aria-label={"Nghe câu " + (idx + 1)}
                      onClick={() => playKoreanAudio(q.audioText!, { rate: 0.95 })}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> Nghe
                    </button>
                  )}
                  {!submitted && (
                    <button
                      onClick={() => setFlagged((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
                      aria-pressed={Boolean(flagged[q.id])}
                      className={`p-2 rounded-lg border text-xs ${
                        flagged[q.id]
                          ? "bg-amber-500/20 border-amber-500 text-amber-300"
                          : "bg-slate-950 border-slate-800 text-slate-400"
                      }`}
                      title="Đánh dấu câu phân vân"
                    >
                      <Flag className="w-3.5 h-3.5" aria-hidden="true" fill={flagged[q.id] ? "currentColor" : "none"} />
                    </button>
                  )}
                </div>
              </div>

              {q.contextKo && (
                <div lang="ko" className="korean-text rounded-xl bg-slate-950/80 border border-slate-800 p-4 text-sm text-slate-100 whitespace-pre-line">
                  {q.contextKo}
                </div>
              )}

              <div role="group" aria-label={"Đáp án câu " + (idx + 1)} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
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
                      aria-pressed={chosen === opt}
                      onClick={() => {
                        if (!timeLeft(deadline)) return handleSubmit();
                        setAnswers((prev) => ({ ...prev, [q.id]: opt }));
                      }}
                      className={`korean-text text-left px-4 py-3 rounded-xl border text-sm transition ${cls}`}
                    >
                      <span className="font-bold mr-2 opacity-60">{"①②③④"[optIdx]}</span>
                      <span lang="ko">{opt}</span>
                      {submitted && (opt === q.answer || chosen === opt) && (
                        <span className="mt-1 block font-sans text-xs font-semibold">
                          {opt === q.answer ? "✓ Đáp án đúng" : "✗ Bạn chọn"}
                          {opt === q.answer && chosen === opt && " · Bạn chọn"}
                        </span>
                      )}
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
                  <span>{!chosen ? "Bỏ trống · " : isCorrect ? "Đúng · " : "Sai · "}{q.explanationVi}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
