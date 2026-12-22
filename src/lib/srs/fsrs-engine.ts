import { createEmptyCard, fsrs, generatorParameters, Rating, State, type Card, type Grade } from "ts-fsrs";
import type { SrsCardRecord } from "@/types/curriculum";

const scheduler = fsrs(
  generatorParameters({
    enable_fuzz: true,
    maximum_interval: 180,
  })
);

export type ReviewRating = "again" | "hard" | "good" | "easy";

const RATING_MAP: Record<ReviewRating, Grade> = {
  again: Rating.Again,
  hard: Rating.Hard,
  good: Rating.Good,
  easy: Rating.Easy,
};

function safeDate(val: string | undefined, fallback: Date): Date {
  if (!val) return fallback;
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? fallback : d;
}

function safeNum(val: unknown, fallback = 0): number {
  return typeof val === "number" && Number.isFinite(val) ? val : fallback;
}

function toFsrsCard(record?: SrsCardRecord, now = new Date()): Card {
  if (!record) return createEmptyCard(now);
  const stateNum = safeNum(record.state, 0);
  const validState = stateNum >= 0 && stateNum <= 3 ? (stateNum as State) : State.New;
  return {
    due: safeDate(record.dueAt, now),
    stability: safeNum(record.stability, 0),
    difficulty: safeNum(record.difficulty, 0),
    elapsed_days: safeNum(record.elapsedDays, 0),
    scheduled_days: safeNum(record.scheduledDays, 0),
    learning_steps: Math.max(0, Math.trunc(safeNum(record.learningSteps))),
    reps: safeNum(record.reps, 0),
    lapses: safeNum(record.lapses, 0),
    state: validState,
    last_review: record.lastReviewAt ? safeDate(record.lastReviewAt, now) : undefined,
  };
}

export function reviewSrsCard(
  vocabId: string,
  existing: SrsCardRecord | undefined,
  rating: ReviewRating,
  now = new Date()
): SrsCardRecord {
  try {
    const card = toFsrsCard(existing, now);
    const result = scheduler.next(card, now, RATING_MAP[rating]);
    const next = result.card;

    return {
      vocabId,
      state: Number(next.state),
      learningSteps: safeNum(next.learning_steps),
      stability: safeNum(next.stability, 0),
      difficulty: safeNum(next.difficulty, 0),
      elapsedDays: safeNum(next.elapsed_days, 0),
      scheduledDays: safeNum(next.scheduled_days, 0),
      reps: safeNum(next.reps, 1),
      lapses: safeNum(next.lapses, 0),
      dueAt: safeDate(next.due?.toISOString(), new Date(now.getTime() + 86400000)).toISOString(),
      lastReviewAt: now.toISOString(),
    };
  } catch {
    const fallbackCard = createEmptyCard(now);
    const next = scheduler.next(fallbackCard, now, RATING_MAP[rating]).card;
    return {
      vocabId,
      state: Number(next.state),
      learningSteps: safeNum(next.learning_steps),
      stability: next.stability,
      difficulty: next.difficulty,
      elapsedDays: next.elapsed_days,
      scheduledDays: next.scheduled_days,
      reps: next.reps,
      lapses: next.lapses,
      dueAt: next.due.toISOString(),
      lastReviewAt: now.toISOString(),
    };
  }
}

export function previewIntervals(
  existing: SrsCardRecord | undefined,
  now = new Date()
): Record<ReviewRating, string> {
  const out: Record<ReviewRating, string> = {
    again: "1 phút",
    hard: "10 phút",
    good: "1 ngày",
    easy: "4 ngày",
  };
  try {
    const card = toFsrsCard(existing, now);
    (Object.keys(RATING_MAP) as ReviewRating[]).forEach((key) => {
      const next = scheduler.next(card, now, RATING_MAP[key]).card;
      const diffMs = Math.max(0, next.due.getTime() - now.getTime());
      const diffMins = Math.round(diffMs / 60000);
      if (diffMins < 60) {
        out[key] = `${Math.max(1, diffMins)} phút`;
      } else if (diffMins < 60 * 24) {
        out[key] = `${Math.round(diffMins / 60)} giờ`;
      } else {
        out[key] = `${Math.max(1, Math.round(diffMins / (60 * 24)))} ngày`;
      }
    });
  } catch {
    // keep safe default previews
  }
  return out;
}

export function isCardDue(record: SrsCardRecord, now = new Date()): boolean {
  const due = new Date(record.dueAt).getTime();
  if (Number.isNaN(due)) return false;
  return due <= now.getTime();
}
