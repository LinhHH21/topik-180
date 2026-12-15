// Revised Romanization of Korean (Unicode Hangul syllable decomposition 0xAC00..0xD7A3)
// Automatically applies real Korean phonological rules (liaison, double patchim, nasalization,
// tensification, aspiration) so learners never misread raw orthography like 읽어요 -> il-geo-yo.

import { toPhoneticHangul } from "@/lib/korean-phonetics";

const CHOSEONG = [
  "g", "kk", "n", "d", "tt", "r", "m", "b", "pp",
  "s", "ss", "", "j", "jj", "ch", "k", "t", "p", "h",
];

const JUNGSEONG = [
  "a", "ae", "ya", "yae", "eo", "e", "yeo", "ye",
  "o", "wa", "wae", "oe", "yo", "u", "wo", "we",
  "wi", "yu", "eu", "ui", "i",
];

const JONGSEONG = [
  "", "k", "k", "k", "n", "n", "n", "t",
  "l", "k", "m", "p", "l", "l", "p", "l",
  "m", "p", "p", "t", "t", "ng", "t", "t",
  "k", "t", "p", "t",
];

function romanizeSyllable(code: number, prevJong: number): { text: string; jong: number } {
  const idx = code - 0xac00;
  const cho = Math.floor(idx / 588);
  const jung = Math.floor((idx % 588) / 28);
  const jong = idx % 28;
  // Revised Romanization rule: ㄹ(coda 8) + ㄹ(onset 5) is ALWAYS "l-l" (never "l-r")
  const onset = prevJong === 8 && cho === 5 ? "l" : CHOSEONG[cho];
  return {
    text: `${onset}${JUNGSEONG[jung]}${JONGSEONG[jong]}`,
    jong,
  };
}

export function extractPhoneticHangul(pronunciation?: string, fallbackKorean = ""): string {
  const source = (pronunciation || fallbackKorean).trim();
  // Strip parenthetical pronunciation rule notes like "(비음화)", "(경음화)", "(연음)"
  const cleaned = source.replace(/\s*\([^)]*\)/g, "").trim();
  return cleaned || fallbackKorean.trim();
}

export function romanizeHangul(
  text: string,
  options?: { hyphenate?: boolean; raw?: boolean }
): string {
  const hyphenate = options?.hyphenate ?? false;
  const source = options?.raw ? text : toPhoneticHangul(text);
  let result = "";
  let prevWasHangul = false;
  let prevJong = 0;

  for (let i = 0; i < source.length; i++) {
    const code = source.charCodeAt(i);
    if (code >= 0xac00 && code <= 0xd7a3) {
      const { text: syl, jong } = romanizeSyllable(code, prevWasHangul ? prevJong : 0);
      if (prevWasHangul && hyphenate) {
        result += "-";
      }
      result += syl;
      prevWasHangul = true;
      prevJong = jong;
    } else {
      result += source[i];
      prevWasHangul = false;
      prevJong = 0;
    }
  }

  return result.trim();
}

export function romanizeVocab(korean: string, pronunciation?: string): string {
  const phonetic = extractPhoneticHangul(pronunciation, korean);
  // Apply toPhoneticHangul once cleanly so even un-neutralized seeds romanize accurately
  return romanizeHangul(toPhoneticHangul(phonetic), { hyphenate: true, raw: true });
}
