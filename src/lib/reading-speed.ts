import type { ReadingSpeedRecord } from "@/types/curriculum";

/** Faster than fluent native silent reading, so the button was pressed without reading. */
export const MAX_PLAUSIBLE_SPEED = 1200;

/** Characters read, not counting spaces and punctuation. */
export function readingChars(text: string): number {
  return Array.from(text.normalize("NFC").replace(/[\p{P}\p{S}\s]+/gu, "")).length;
}

export function speedOf({ chars, seconds }: Pick<ReadingSpeedRecord, "chars" | "seconds">): number {
  return Math.round((chars * 60) / seconds);
}

/** Average speed per week (Monday start, Hanoi time) for the last `weeks` weeks that have data. */
export function weeklySpeeds(records: ReadingSpeedRecord[], weeks = 8): { week: string; speed: number; count: number }[] {
  const totals = new Map<number, { chars: number; seconds: number; count: number }>();
  for (const record of records) {
    const day = Math.floor((record.at + 7 * 3_600_000) / 86_400_000);
    // 1970-01-01 was a Thursday, so day + 3 aligns weeks to Monday.
    const monday = day - ((day + 3) % 7);
    const total = totals.get(monday) ?? { chars: 0, seconds: 0, count: 0 };
    totals.set(monday, { chars: total.chars + record.chars, seconds: total.seconds + record.seconds, count: total.count + 1 });
  }
  return Array.from(totals)
    .sort(([a], [b]) => a - b)
    .slice(-weeks)
    .map(([monday, total]) => ({
      week: new Date(monday * 86_400_000).toISOString().slice(5, 10).split("-").reverse().join("/"),
      speed: speedOf(total),
      count: total.count,
    }));
}
