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

function toFsrsCard(record?: SrsCardRecord): Card {
  if (!record) return createEmptyCard(new Date());
  return {
    due: new Date(record.dueAt),
    stability: record.stability,
    difficulty: record.difficulty,
    elapsed_days: record.elapsedDays,
    scheduled_days: record.scheduledDays,
    learning_steps: 0,
    reps: record.reps,
    lapses: record.lapses,
    state: record.state as State,
    last_review: record.lastReviewAt ? new Date(record.lastReviewAt) : undefined,
  };
}

export function reviewSrsCard(
  vocabId: string,
  existing: SrsCardRecord | undefined,
  rating: ReviewRating,
  now = new Date()
): SrsCardRecord {
  const card = toFsrsCard(existing);
  const result = scheduler.next(card, now, RATING_MAP[rating]);
  const next = result.card;

  return {
    vocabId,
    state: Number(next.state),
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

export function previewIntervals(
  existing: SrsCardRecord | undefined,
  now = new Date()
): Record<ReviewRating, string> {
  const card = toFsrsCard(existing);
  const out = {} as Record<ReviewRating, string>;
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
  return out;
}

export function isCardDue(record: SrsCardRecord, now = new Date()): boolean {
  return new Date(record.dueAt).getTime() <= now.getTime();
}
