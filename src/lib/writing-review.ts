import type { LocalStoreState, QuestionItem, WritingGradeResult } from "@/types/curriculum";

type Submission = LocalStoreState["writingHistory"][number];

/** Longer rewrites cannot be graded by exact typing, so they stay in the history only. */
const MAX_DRILL_CHARS = 90;
const hangul = /[가-힣]/;

/** Turns the AI grader's corrections into "fix this sentence" items for the mistake notebook. */
export function writingMistakes(result: WritingGradeResult): QuestionItem[] {
  if (result.gradedBy !== "gemini") return [];
  return result.corrections
    .map((c) => ({ ...c, original: c.original.trim(), corrected: c.corrected.trim() }))
    .filter((c) =>
      hangul.test(c.original) && hangul.test(c.corrected) &&
      c.original !== c.corrected && c.corrected.length <= MAX_DRILL_CHARS)
    .slice(0, 10)
    .map((c) => ({
      id: `wr:${c.original}→${c.corrected}`.slice(0, 200),
      skill: "writing",
      questionType: "fill_blank",
      prompt: "Sửa lại cho đúng rồi gõ cả câu.",
      contextKo: c.original,
      answer: c.corrected,
      explanationVi: c.reasonVi,
    }));
}

export function isScored(entry: Submission): boolean {
  return entry.result.gradedBy === "gemini";
}

/** Scored attempts at one prompt, oldest first. */
export function scoredAttempts(history: Submission[], promptId: string): Submission[] {
  return history
    .filter((entry) => entry.promptId === promptId && isScored(entry))
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}
