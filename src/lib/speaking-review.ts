import type { SpeakingRecord } from "@/types/curriculum";

/** Match percentage a full sentence needs before it counts as spoken correctly. */
export const SPEAKING_PASS = 75;
/** Days until a once-weak sentence comes back after each successful review. */
const REVIEW_DAYS = [1, 3, 7, 21];
const DAY_MS = 86_400_000;

export interface SpeakingAttempt {
  ko: string;
  vi: string;
  /** Speech-recognition match (0–100); absent when the learner judged their own recording. */
  score?: number;
  passed: boolean;
}

export function speakingKey(ko: string): string {
  return ko.normalize("NFC").trim().slice(0, 200);
}

/**
 * Applies one attempt. Only sentences that failed at least once are scheduled; they leave the
 * schedule after passing every interval in REVIEW_DAYS.
 */
export function nextSpeakingRecord(
  previous: SpeakingRecord | undefined,
  attempt: SpeakingAttempt,
  now = Date.now(),
): SpeakingRecord {
  const { ko, vi, score, passed } = attempt;
  const base = {
    ko,
    vi,
    ...(score !== undefined ? { last: score } : {}),
    ...(score !== undefined || previous?.best !== undefined
      ? { best: Math.max(score ?? 0, previous?.best ?? 0) }
      : {}),
    passed: passed || !!previous?.passed,
    tries: (previous?.tries ?? 0) + 1,
    updatedAt: now,
  };
  const after = (days: number) => new Date(now + days * DAY_MS).toISOString();
  if (!passed) return { ...base, step: 0, dueAt: after(REVIEW_DAYS[0]) };
  if (!previous?.dueAt) return { ...base, step: previous?.step ?? 0 };
  // Repeating the sentence right after failing it does not prove it was remembered.
  if (Date.parse(previous.dueAt) > now) return { ...base, step: previous.step, dueAt: previous.dueAt };
  const step = previous.step + 1;
  return step < REVIEW_DAYS.length ? { ...base, step, dueAt: after(REVIEW_DAYS[step]) } : { ...base, step };
}

export function dueSpeaking(records: Record<string, SpeakingRecord> | undefined, now = Date.now()): SpeakingRecord[] {
  return Object.values(records ?? {})
    .filter((record) => record.dueAt && Date.parse(record.dueAt) <= now)
    .sort((a, b) => Date.parse(a.dueAt!) - Date.parse(b.dueAt!));
}
