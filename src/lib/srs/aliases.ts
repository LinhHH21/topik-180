import { SRS_ALIASES } from "@/data/srs-aliases";
import type { SrsCardRecord } from "@/types/curriculum";

type SrsMap = Record<string, SrsCardRecord>;

/** The id whose schedule a card id shares (itself unless it repeats an earlier word). */
export function canonicalSrsId(id: string): string {
  return SRS_ALIASES[id] ?? id;
}

function reviewedAt(card: SrsCardRecord): number {
  const time = card.lastReviewAt ? Date.parse(card.lastReviewAt) : NaN;
  return Number.isFinite(time) ? time : 0;
}

/** Keeps the most recently reviewed card, then the one with more reviews. */
function moreAdvanced(a: SrsCardRecord, b: SrsCardRecord): SrsCardRecord {
  const byTime = reviewedAt(a) - reviewedAt(b);
  if (byTime) return byTime > 0 ? a : b;
  return (b.reps ?? 0) > (a.reps ?? 0) ? b : a;
}

/**
 * Moves records stored under a duplicate id onto the shared id. Returns the same object
 * when nothing needed to move so callers can keep reference equality.
 */
export function migrateSrsAliases(srs: SrsMap): SrsMap {
  let next: SrsMap | null = null;
  for (const id of Object.keys(srs)) {
    const canonical = SRS_ALIASES[id];
    if (!canonical) continue;
    next ??= { ...srs };
    const moved = next[id];
    delete next[id];
    const existing = next[canonical];
    const kept = existing ? moreAdvanced(existing, moved) : moved;
    const firstReviewedOn = [existing?.firstReviewedOn, moved.firstReviewedOn]
      .filter((day): day is string => !!day)
      .sort()[0];
    next[canonical] = {
      ...kept,
      vocabId: canonical,
      ...(firstReviewedOn ? { firstReviewedOn } : {}),
    };
  }
  return next ?? srs;
}

/**
 * Read-only view for components: `srs[laterDuplicateId]` returns the shared card, while
 * Object.keys/values/entries, spreads and JSON only see each card once.
 */
export function withSrsAliasView(srs: SrsMap): SrsMap {
  const view: SrsMap = { ...srs };
  for (const [alias, canonical] of Object.entries(SRS_ALIASES)) {
    if (!(alias in view) && srs[canonical]) {
      Object.defineProperty(view, alias, { value: srs[canonical], enumerable: false });
    }
  }
  return view;
}
