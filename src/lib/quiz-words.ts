import type { QuestionItem } from "@/types/curriculum";

export function pickQuizWords(pool: QuestionItem[], round: number, mistakes: string[] = []) {
  return Array.from({length: 4}, (_, group) => {
    const choices = pool.slice(group * 4, group * 4 + 4);
    const slot = (round + group) % 4;
    const weak = choices.filter(q => mistakes.includes(q.id));
    return weak.length && round % 2 ? weak[slot % weak.length] : choices[slot];
  });
}
