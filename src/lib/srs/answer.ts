/** Canonical form for typed answers: NFC, no punctuation, no whitespace. */
export function normalizeAnswer(value: string): string {
  return value.normalize("NFC").replace(/[\p{P}\p{S}\s]+/gu, "").toLowerCase();
}

/** `이에요.` and ` 이에요 ` both match `이에요`; an empty answer never matches. */
export function answersMatch(given: string | undefined, expected: string): boolean {
  const answer = normalizeAnswer(given ?? "");
  const target = normalizeAnswer(expected);
  // An answer made only of punctuation (e.g. "?") must still be compared literally.
  if (!target) return !!given?.trim() && given.trim().normalize("NFC") === expected.trim().normalize("NFC");
  return answer === target;
}
