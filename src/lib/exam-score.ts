import type { MockExam, QuestionItem, TestAttemptRecord } from "@/types/curriculum";

export function examPoints(exam: MockExam, correct: (question: QuestionItem) => boolean) {
  const points = { listening: 0, reading: 0 };
  for (const q of exam.questions) {
    if ((q.skill === "listening" || q.skill === "reading") && correct(q)) {
      points[q.skill] += q.points ?? Math.round(exam.totalScore / exam.questions.length);
    }
  }
  return points;
}

export function historicalPoints(attempt: TestAttemptRecord, exam?: MockExam) {
  if (attempt.examPoints) return attempt.examPoints;
  if (!exam || exam.questions.length !== attempt.totalQuestions || !Array.isArray(attempt.wrongQuestionIds)) return;
  const missed = new Set([...attempt.wrongQuestionIds, ...(attempt.skippedQuestionIds ?? [])]);
  if (missed.size !== attempt.totalQuestions - attempt.score ||
      exam.questions.filter(q => missed.has(q.id)).length !== missed.size) return;
  return examPoints(exam, q => !missed.has(q.id));
}
