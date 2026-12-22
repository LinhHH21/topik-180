import { useState } from "react";
import type { QuestionItem, PracticeScore } from "@/types/curriculum";

export function useComprehension(questions: QuestionItem[], previous: PracticeScore | undefined, onScore?: (result: PracticeScore) => void) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  function select(id: string, answer: string) {
    const next = { ...answers, [id]: answer };
    setAnswers(next);
    if (questions.every(q => next[q.id])) {
      const missedIds = questions.filter(q => next[q.id] !== q.answer).map(q => q.id);
      onScore?.({ correct: questions.length - missedIds.length, total: questions.length, missedIds });
    }
  }
  function retryMissed() {
    const missed = new Set(previous?.missedIds);
    setAnswers(Object.fromEntries(questions.filter(q => !missed.has(q.id)).map(q => [q.id, q.answer])));
  }
  return { answers, select, retryMissed };
}
