import { answersMatch, normalizeAnswer } from "@/lib/srs/answer";

/** Accepted spellings of a card: "A / B" lists alternatives and "(맛)" is only a note. */
export function koreanVariants(korean: string): string[] {
  return korean
    .split("/")
    .map((part) => part.replace(/\([^)]*\)/g, "").replace(/~/g, "").trim())
    .filter(Boolean);
}

export function typedAnswerCorrect(given: string, korean: string): boolean {
  return koreanVariants(korean).some((variant) => answersMatch(given, variant));
}

export interface SyllableMark {
  text: string;
  ok: boolean;
}

/** Marks which characters of the expected answer the learner produced, in order (LCS). */
export function markSyllables(expected: string, given: string): SyllableMark[] {
  const target = Array.from(expected.normalize("NFC"));
  const typed = Array.from(normalizeAnswer(given));
  const n = target.length;
  const m = typed.length;
  const table = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  const same = (i: number, j: number) => target[i].toLowerCase() === typed[j];
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      table[i][j] = same(i, j) ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
  const marks: SyllableMark[] = [];
  let j = 0;
  for (let i = 0; i < n; i++) {
    if (!normalizeAnswer(target[i])) {
      marks.push({ text: target[i], ok: true });
      continue;
    }
    while (j < m && !same(i, j) && table[i][j + 1] >= table[i + 1][j]) j++;
    const ok = j < m && same(i, j);
    if (ok) j++;
    marks.push({ text: target[i], ok });
  }
  return marks;
}

const PARTS = ["phụ âm đầu", "nguyên âm", "patchim (phụ âm cuối)"];

/** Names the wrong part when the answer is the right length but one syllable is misspelled. */
export function explainSpelling(expected: string, given: string): string {
  const target = Array.from(normalizeAnswer(expected));
  const typed = Array.from(normalizeAnswer(given));
  if (target.length !== typed.length) {
    return typed.length < target.length
      ? `Bạn gõ thiếu ${target.length - typed.length} âm tiết.`
      : `Bạn gõ thừa ${typed.length - target.length} âm tiết.`;
  }
  const wrong = target.flatMap((char, i) => (char === typed[i] ? [] : [i]));
  if (wrong.length !== 1) return "";
  const [a, b] = [target[wrong[0]], typed[wrong[0]]].map((char) => Array.from(char.normalize("NFD")));
  const parts = PARTS.filter((_, i) => (a[i] ?? "") !== (b[i] ?? ""));
  return parts.length === 1 ? `Âm tiết ${wrong[0] + 1} sai ${parts[0]}: ${target[wrong[0]]}, không phải ${typed[wrong[0]]}.` : "";
}
