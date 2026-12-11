// Pure TypeScript Korean 2-bulsik Hangul syllable composer & step-by-step backspace

const CHO = [
  "ㄱ", "ㄲ", "ㄴ", "ㄷ", "ㄸ", "ㄹ", "ㅁ", "ㅂ", "ㅃ",
  "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅉ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ",
];

const JUNG = [
  "ㅏ", "ㅐ", "ㅑ", "ㅒ", "ㅓ", "ㅔ", "ㅕ", "ㅖ",
  "ㅗ", "ㅘ", "ㅙ", "ㅚ", "ㅛ", "ㅜ", "ㅝ", "ㅞ", "ㅟ",
  "ㅠ", "ㅡ", "ㅢ", "ㅣ",
];

const JONG = [
  "", "ㄱ", "ㄲ", "ㄳ", "ㄴ", "ㄵ", "ㄶ", "ㄷ",
  "ㄹ", "ㄺ", "ㄻ", "ㄼ", "ㄽ", "ㄾ", "ㄿ", "ㅀ",
  "ㅁ", "ㅂ", "ㅄ", "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅊ",
  "ㅋ", "ㅌ", "ㅍ", "ㅎ",
];

const COMPOUND_VOWELS: Record<string, string> = {
  "ㅗㅏ": "ㅘ",
  "ㅗㅐ": "ㅙ",
  "ㅗㅣ": "ㅚ",
  "ㅜㅓ": "ㅝ",
  "ㅜㅔ": "ㅞ",
  "ㅜㅣ": "ㅟ",
  "ㅡㅣ": "ㅢ",
};

const SPLIT_VOWELS: Record<string, [string, string]> = {
  "ㅘ": ["ㅗ", "ㅏ"],
  "ㅙ": ["ㅗ", "ㅐ"],
  "ㅚ": ["ㅗ", "ㅣ"],
  "ㅝ": ["ㅜ", "ㅓ"],
  "ㅞ": ["ㅜ", "ㅔ"],
  "ㅟ": ["ㅜ", "ㅣ"],
  "ㅢ": ["ㅡ", "ㅣ"],
};

const COMPOUND_JONG: Record<string, string> = {
  "ㄱㅅ": "ㄳ",
  "ㄴㅈ": "ㄵ",
  "ㄴㅎ": "ㄶ",
  "ㄹㄱ": "ㄺ",
  "ㄹㅁ": "ㄻ",
  "ㄹㅂ": "ㄼ",
  "ㄹㅅ": "ㄽ",
  "ㄹㅌ": "ㄾ",
  "ㄹㅍ": "ㄿ",
  "ㄹㅎ": "ㅀ",
  "ㅂㅅ": "ㅄ",
};

const SPLIT_JONG: Record<string, [string, string]> = {
  "ㄳ": ["ㄱ", "ㅅ"],
  "ㄵ": ["ㄴ", "ㅈ"],
  "ㄶ": ["ㄴ", "ㅎ"],
  "ㄺ": ["ㄹ", "ㄱ"],
  "ㄻ": ["ㄹ", "ㅁ"],
  "ㄼ": ["ㄹ", "ㅂ"],
  "ㄽ": ["ㄹ", "ㅅ"],
  "ㄾ": ["ㄹ", "ㅌ"],
  "ㄿ": ["ㄹ", "ㅍ"],
  "ㅀ": ["ㄹ", "ㅎ"],
  "ㅄ": ["ㅂ", "ㅅ"],
};

function isVowel(ch: string): boolean {
  return JUNG.includes(ch);
}

function isConsonant(ch: string): boolean {
  return CHO.includes(ch);
}

function isSyllable(ch: string): boolean {
  const code = ch.charCodeAt(0);
  return code >= 0xac00 && code <= 0xd7a3;
}

function composeSyllable(choIdx: number, jungIdx: number, jongIdx = 0): string {
  return String.fromCharCode(0xac00 + choIdx * 588 + jungIdx * 28 + jongIdx);
}

function decomposeSyllable(ch: string): { cho: number; jung: number; jong: number } {
  const idx = ch.charCodeAt(0) - 0xac00;
  return {
    cho: Math.floor(idx / 588),
    jung: Math.floor((idx % 588) / 28),
    jong: idx % 28,
  };
}

export function appendHangulJamo(currentText: string, jamo: string): string {
  if (!currentText) return jamo;
  const last = currentText[currentText.length - 1];
  const prefix = currentText.slice(0, -1);

  if (isVowel(jamo)) {
    // 1. Bare consonant + vowel -> new syllable
    if (isConsonant(last)) {
      const choIdx = CHO.indexOf(last);
      const jungIdx = JUNG.indexOf(jamo);
      return prefix + composeSyllable(choIdx, jungIdx, 0);
    }

    // 2. Existing syllable + vowel
    if (isSyllable(last)) {
      const { cho, jung, jong } = decomposeSyllable(last);
      if (jong === 0) {
        // Combine compound vowel if possible (e.g. 고 + ㅏ -> 과)
        const combined = COMPOUND_VOWELS[JUNG[jung] + jamo];
        if (combined) {
          return prefix + composeSyllable(cho, JUNG.indexOf(combined), 0);
        }
        return currentText + jamo;
      }

      // Syllable has jongseong -> split jongseong to become next syllable's initial consonant
      const jongChar = JONG[jong];
      const split = SPLIT_JONG[jongChar];
      if (split) {
        const [firstJong, secondConsonant] = split;
        const nextCho = CHO.indexOf(secondConsonant);
        const nextJung = JUNG.indexOf(jamo);
        return (
          prefix +
          composeSyllable(cho, jung, JONG.indexOf(firstJong)) +
          composeSyllable(nextCho, nextJung, 0)
        );
      }

      const nextCho = CHO.indexOf(jongChar);
      if (nextCho !== -1) {
        const nextJung = JUNG.indexOf(jamo);
        return prefix + composeSyllable(cho, jung, 0) + composeSyllable(nextCho, nextJung, 0);
      }
    }

    return currentText + jamo;
  }

  if (isConsonant(jamo)) {
    // Existing syllable + consonant -> attach as jongseong if valid
    if (isSyllable(last)) {
      const { cho, jung, jong } = decomposeSyllable(last);
      if (jong === 0) {
        const jongIdx = JONG.indexOf(jamo);
        if (jongIdx > 0) {
          return prefix + composeSyllable(cho, jung, jongIdx);
        }
      } else {
        const combinedJong = COMPOUND_JONG[JONG[jong] + jamo];
        if (combinedJong) {
          return prefix + composeSyllable(cho, jung, JONG.indexOf(combinedJong));
        }
      }
    }
    return currentText + jamo;
  }

  return currentText + jamo;
}

export function backspaceHangul(currentText: string): string {
  if (!currentText) return "";
  const last = currentText[currentText.length - 1];
  const prefix = currentText.slice(0, -1);

  if (!isSyllable(last)) {
    return prefix;
  }

  const { cho, jung, jong } = decomposeSyllable(last);
  if (jong > 0) {
    const split = SPLIT_JONG[JONG[jong]];
    if (split) {
      return prefix + composeSyllable(cho, jung, JONG.indexOf(split[0]));
    }
    return prefix + composeSyllable(cho, jung, 0);
  }

  const splitVowel = SPLIT_VOWELS[JUNG[jung]];
  if (splitVowel) {
    return prefix + composeSyllable(cho, JUNG.indexOf(splitVowel[0]), 0);
  }

  return prefix + CHO[cho];
}
