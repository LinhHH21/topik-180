import type { ScenarioQuestion } from "./lesson-scenarios";
import { READING_PASSAGES_P1 } from "./reading-passages-p1";
import { READING_PASSAGES_P2 } from "./reading-passages-p2";
import { READING_PASSAGES_P3 } from "./reading-passages-p3";

/** Authoring format: sentences are [ko, vi]; questions are [prompt, answer, wrong, wrong, wrong, explanationVi]. */
export interface PassageRow {
  titleKo: string;
  sentences: [string, string][];
  questions: [string, string, string, string, string, string][];
}

export interface ReadingPassage {
  titleKo: string;
  sentences: { ko: string; vi: string }[];
  questions: ScenarioQuestion[];
}

const ROWS: Record<string, PassageRow> = {
  ...READING_PASSAGES_P1,
  ...READING_PASSAGES_P2,
  ...READING_PASSAGES_P3,
};

/**
 * Each scenario returns on days 11–60 of its phase. Rounds 2 and 4 (days 21–30 and 41–50 of the
 * phase) read a second and third passage on the same topic instead of repeating the first;
 * the other return visits are reviews of the first passage. Weather days have their own passages.
 */
export function newReadingPassage(scenarioId: string, day: number): ReadingPassage | null {
  const round = Math.floor(((day - 1) % 60) / 10);
  const row = ROWS[`${scenarioId}:${round}`];
  if (!row) return null;
  return {
    titleKo: row.titleKo,
    sentences: row.sentences.map(([ko, vi]) => ({ ko, vi })),
    questions: row.questions.map(([prompt, answer, ...rest]) => ({
      prompt,
      answer,
      options: [answer, ...rest.slice(0, 3)],
      explanationVi: rest[3],
    })),
  };
}

export const NEW_READING_PASSAGE_COUNT = Object.keys(ROWS).length;
