// Korean Phonological Rules Engine + Word-by-Word Pronunciation Coach for Vietnamese Learners
// Handles: 연음 (liaison), 겹받침 (double patchim), 구개음화 (palatalization),
// 격음화 / ㅎ 탈락 (aspiration / h-deletion), 비음화 (nasalization),
// 유음화 (liquidization), 경음화 (tensification), 자음군 단순화 (coda reduction).

import { computeCharSimilarity } from "@/lib/utils";

const HANGUL_START = 0xac00;
const HANGUL_END = 0xd7a3;

interface Syllable {
  isHangul: boolean;
  raw: string;
  cho: number;
  jung: number;
  jong: number;
}

const SINGLE_JONG_TO_CHO: Record<number, number> = {
  1: 0, // ㄱ
  2: 1, // ㄲ
  4: 2, // ㄴ
  7: 3, // ㄷ
  8: 5, // ㄹ
  16: 6, // ㅁ
  17: 7, // ㅂ
  19: 9, // ㅅ
  20: 10, // ㅆ
  22: 12, // ㅈ
  23: 14, // ㅊ
  24: 15, // ㅋ
  25: 16, // ㅌ
  26: 17, // ㅍ
};

// Double coda split before vowel ㅇ: [remaining jong, moved cho]
const DOUBLE_JONG_SPLIT: Record<number, [number, number]> = {
  3: [1, 10], // ㄳ -> ㄱ + ㅆ
  5: [4, 12], // ㄵ -> ㄴ + ㅈ
  9: [8, 0], // ㄺ -> ㄹ + ㄱ (읽어요 -> 일거요)
  10: [8, 6], // ㄻ -> ㄹ + ㅁ (삶아요 -> 살마요)
  11: [8, 7], // ㄼ -> ㄹ + ㅂ (넓어요 -> 널버요)
  12: [8, 10], // ㄽ -> ㄹ + ㅆ
  13: [8, 16], // ㄾ -> ㄹ + ㅌ
  14: [8, 17], // ㄿ -> ㄹ + ㅍ
  18: [17, 10], // ㅄ -> ㅂ + ㅆ (없어요 -> 업써요)
};

// Double coda reduction before consonant or end of word
const DOUBLE_JONG_REDUCE: Record<number, number> = {
  3: 1, // ㄳ -> ㄱ
  5: 4, // ㄵ -> ㄴ
  6: 4, // ㄶ -> ㄴ
  9: 1, // ㄺ -> ㄱ (읽다 -> 익따)
  10: 16, // ㄻ -> ㅁ
  11: 8, // ㄼ -> ㄹ
  12: 8, // ㄽ -> ㄹ
  13: 8, // ㄾ -> ㄹ
  14: 17, // ㄿ -> ㅂ
  15: 8, // ㅀ -> ㄹ
  18: 17, // ㅄ -> ㅂ (없다 -> 업따)
};

// Single non-7-sound coda neutralization (음절의 끝소리 규칙: 27 patchim -> 7 sounds ㄱ,ㄴ,ㄷ,ㄹ,ㅁ,ㅂ,ㅇ)
const SINGLE_JONG_NEUTRALIZE: Record<number, number> = {
  2: 1, // ㄲ -> ㄱ (밖 -> 박)
  24: 1, // ㅋ -> ㄱ (부엌 -> 부억)
  19: 7, // ㅅ -> ㄷ (옷 -> 옫, 씻다 -> 씯따)
  20: 7, // ㅆ -> ㄷ (있다 -> 읻따)
  22: 7, // ㅈ -> ㄷ (낮 -> 낟, 찾다 -> 찯따)
  23: 7, // ㅊ -> ㄷ (꽃 -> 꼳)
  25: 7, // ㅌ -> ㄷ (밭 -> 받)
  27: 7, // ㅎ -> ㄷ
  26: 17, // ㅍ -> ㅂ (앞 -> 압, 높다 -> 놉따)
};

function reduceCodaTo7Sounds(jong: number): { jong: number; wasDouble: boolean; wasNeutralized: boolean } {
  if (DOUBLE_JONG_REDUCE[jong] !== undefined) {
    return { jong: DOUBLE_JONG_REDUCE[jong], wasDouble: true, wasNeutralized: false };
  }
  if (SINGLE_JONG_NEUTRALIZE[jong] !== undefined) {
    return { jong: SINGLE_JONG_NEUTRALIZE[jong], wasDouble: false, wasNeutralized: true };
  }
  return { jong, wasDouble: false, wasNeutralized: false };
}

const TENSIFY_CHO: Record<number, number> = {
  0: 1, // ㄱ -> ㄲ
  3: 4, // ㄷ -> ㄸ
  7: 8, // ㅂ -> ㅃ
  9: 10, // ㅅ -> ㅆ
  12: 13, // ㅈ -> ㅉ
};

const ASPIRATE_CHO: Record<number, number> = {
  0: 15, // ㄱ -> ㅋ
  3: 16, // ㄷ -> ㅌ
  7: 17, // ㅂ -> ㅍ
  12: 14, // ㅈ -> ㅊ
};

const K_CODAS = new Set([1, 2, 3, 9, 24]);
const T_CODAS = new Set([7, 19, 20, 22, 23, 25]);
const P_CODAS = new Set([14, 17, 18, 26]);
const OBSTRUENT_CODAS = new Set([...K_CODAS, ...T_CODAS, ...P_CODAS]);

function decomposeWord(word: string): Syllable[] {
  const out: Syllable[] = [];
  for (let i = 0; i < word.length; i++) {
    const code = word.charCodeAt(i);
    if (code >= HANGUL_START && code <= HANGUL_END) {
      const idx = code - HANGUL_START;
      out.push({
        isHangul: true,
        raw: word[i],
        cho: Math.floor(idx / 588),
        jung: Math.floor((idx % 588) / 28),
        jong: idx % 28,
      });
    } else {
      out.push({ isHangul: false, raw: word[i], cho: -1, jung: -1, jong: -1 });
    }
  }
  return out;
}

function composeWord(syllables: Syllable[]): string {
  return syllables
    .map((s) =>
      s.isHangul
        ? String.fromCharCode(HANGUL_START + s.cho * 588 + s.jung * 28 + s.jong)
        : s.raw
    )
    .join("");
}

export interface PhoneticWordAnalysis {
  original: string;
  phonetic: string;
  rules: string[];
}

export function analyzeKoreanWordPhonetics(word: string): PhoneticWordAnalysis {
  const syls = decomposeWord(word);
  const rules = new Set<string>();

  for (let i = 0; i < syls.length - 1; i++) {
    const a = syls[i];
    const b = syls[i + 1];
    if (!a.isHangul || !b.isHangul || a.jong === 0) continue;

    // 1. Palatalization (구개음화): ㄷ/ㅌ + 이 -> 지/치
    if (b.cho === 11 && b.jung === 20 && (a.jong === 7 || a.jong === 25)) {
      b.cho = a.jong === 7 ? 12 : 14;
      a.jong = 0;
      rules.add("Vòm hóa (구개음화)");
      continue;
    }

    // 2. ㅎ deletion & liaison before vowel ㅇ (많아요 -> 마나요, 좋아요 -> 조아요, 싫어요 -> 시러요)
    if (b.cho === 11 && (a.jong === 27 || a.jong === 6 || a.jong === 15)) {
      if (a.jong === 6) {
        a.jong = 0;
        b.cho = 2; // ㄴ
      } else if (a.jong === 15) {
        a.jong = 0;
        b.cho = 5; // ㄹ
      } else {
        a.jong = 0;
      }
      rules.add("ㅎ câm & nối âm (ㅎ 탈락)");
      continue;
    }

    // 3. Liaison before vowel ㅇ (연음: 책을 -> 채글, 읽어요 -> 일거요, 샀어요 -> 사써요)
    if (b.cho === 11 && a.jong !== 21) {
      if (DOUBLE_JONG_SPLIT[a.jong]) {
        const [remain, move] = DOUBLE_JONG_SPLIT[a.jong];
        a.jong = remain;
        b.cho = move;
        rules.add("Tách patchim đôi nối âm (겹받침)");
        continue;
      }
      if (SINGLE_JONG_TO_CHO[a.jong] !== undefined) {
        b.cho = SINGLE_JONG_TO_CHO[a.jong];
        a.jong = 0;
        rules.add("Nối âm (연음)");
        continue;
      }
    }

    // 4a. Aspiration: ㅎ/ㄶ/ㅀ + ㄱ/ㄷ/ㅂ/ㅈ -> ㅋ/ㅌ/ㅍ/ㅊ
    if ((a.jong === 27 || a.jong === 6 || a.jong === 15) && ASPIRATE_CHO[b.cho] !== undefined) {
      b.cho = ASPIRATE_CHO[b.cho];
      a.jong = a.jong === 6 ? 4 : a.jong === 15 ? 8 : 0;
      rules.add("Bật hơi hóa (격음화)");
      continue;
    }

    // 4a-2. ㅎ/ㄶ/ㅀ + ㅅ -> ㅆ (좋습니다 -> 조씀니다, 많습니다 -> 만씀니다, 싫습니다 -> 실씀니다)
    if ((a.jong === 27 || a.jong === 6 || a.jong === 15) && b.cho === 9) {
      b.cho = 10; // ㅆ
      a.jong = a.jong === 6 ? 4 : a.jong === 15 ? 8 : 0;
      rules.add("Căng hóa (경음화)");
      continue;
    }

    // 4b. Aspiration: ㄱ/ㄷ/ㅂ/ㅈ + ㅎ -> ㅋ/ㅌ/ㅍ/ㅊ
    if (b.cho === 18) {
      if (a.jong === 9) {
        a.jong = 8;
        b.cho = 15;
        rules.add("Bật hơi hóa (격음화)");
        continue;
      }
      if (K_CODAS.has(a.jong)) {
        a.jong = 0;
        b.cho = 15;
        rules.add("Bật hơi hóa (격음화)");
        continue;
      }
      if (a.jong === 22 || a.jong === 23) {
        a.jong = 0;
        b.cho = 14;
        rules.add("Bật hơi hóa (격음화)");
        continue;
      }
      if (T_CODAS.has(a.jong)) {
        a.jong = 0;
        b.cho = 16;
        rules.add("Bật hơi hóa (격음화)");
        continue;
      }
      if (P_CODAS.has(a.jong)) {
        a.jong = 0;
        b.cho = 17;
        rules.add("Bật hơi hóa (격음화)");
        continue;
      }
    }

    // 5a. Nasalization (비음화): obstruent before ㄴ(2) or ㅁ(6)
    if (b.cho === 2 || b.cho === 6) {
      if (P_CODAS.has(a.jong)) {
        a.jong = 16; // ㅁ
        rules.add("Mũi hóa (비음화)");
        continue;
      }
      if (K_CODAS.has(a.jong)) {
        a.jong = 21; // ㅇ
        rules.add("Mũi hóa (비음화)");
        continue;
      }
      if (T_CODAS.has(a.jong) || a.jong === 27) {
        a.jong = 4; // ㄴ
        rules.add("Mũi hóa (비음화)");
        continue;
      }
    }

    // 5b. Nasalization of ㄹ (비음화 — 표준발음법 제19항):
    // ㅁ/ㅇ + ㄹ -> ㅁ/ㅇ + ㄴ (심리 -> 심니, 정류장 -> 정뉴장, 정리 -> 정니, 동료 -> 동뇨)
    // ㄱ/ㅂ/ㄷ + ㄹ -> ㅇ/ㅁ/ㄴ + ㄴ (독립 -> 동닙, 협력 -> 혐녁, 합리적 -> 함니적)
    if (b.cho === 5) {
      if (a.jong === 16 || a.jong === 21) {
        b.cho = 2; // ㄴ
        rules.add("Mũi hóa (비음화)");
        continue;
      }
      if (K_CODAS.has(a.jong)) {
        a.jong = 21; // ㅇ
        b.cho = 2; // ㄴ
        rules.add("Mũi hóa (비음화)");
        continue;
      }
      if (P_CODAS.has(a.jong)) {
        a.jong = 16; // ㅁ
        b.cho = 2; // ㄴ
        rules.add("Mũi hóa (비음화)");
        continue;
      }
      if (T_CODAS.has(a.jong)) {
        a.jong = 4; // ㄴ
        b.cho = 2; // ㄴ
        rules.add("Mũi hóa (비음화)");
        continue;
      }
    }

    // 6. Liquidization (유음화): ㄴ+ㄹ or ㄹ+ㄴ -> ㄹ+ㄹ
    if (a.jong === 4 && b.cho === 5) {
      a.jong = 8;
      rules.add("Lưu âm hóa (유음화)");
      continue;
    }
    if (a.jong === 8 && b.cho === 2) {
      b.cho = 5;
      rules.add("Lưu âm hóa (유음화)");
      continue;
    }

    // 7. Special ㄺ before ㄱ (읽고 -> 일꼬)
    if (a.jong === 9 && b.cho === 0) {
      a.jong = 8;
      b.cho = 1;
      rules.add("Căng hóa (경음화)");
      continue;
    }

    // 8. Tensification (경음화): obstruent coda + lenis onset -> tense + neutralize coda to 7 sounds
    if (OBSTRUENT_CODAS.has(a.jong) && TENSIFY_CHO[b.cho] !== undefined) {
      const reduced = reduceCodaTo7Sounds(a.jong);
      a.jong = reduced.jong;
      b.cho = TENSIFY_CHO[b.cho];
      if (reduced.wasDouble) rules.add("Patchim đôi (겹받침)");
      if (reduced.wasNeutralized) rules.add("7 âm đại diện Patchim (끝소리 규칙)");
      rules.add("Căng hóa (경음화)");
      continue;
    }

    // 9. Coda neutralization before other consonants (double + single non-7 codas)
    const reducedMid = reduceCodaTo7Sounds(a.jong);
    if (reducedMid.wasDouble || reducedMid.wasNeutralized) {
      a.jong = reducedMid.jong;
      if (reducedMid.wasDouble) rules.add("Patchim đôi (겹받침)");
      if (reducedMid.wasNeutralized) rules.add("7 âm đại diện Patchim (끝소리 규칙)");
    }
  }

  // Final syllable coda neutralization (옷 -> 옫, 부엌 -> 부억, 앞 -> 압, 꽃 -> 꼳)
  const last = syls[syls.length - 1];
  if (last?.isHangul && last.jong !== 0) {
    const reducedEnd = reduceCodaTo7Sounds(last.jong);
    if (reducedEnd.wasDouble || reducedEnd.wasNeutralized) {
      last.jong = reducedEnd.jong;
      if (reducedEnd.wasDouble) rules.add("Patchim đôi (겹받침)");
      if (reducedEnd.wasNeutralized) rules.add("7 âm đại diện Patchim (끝소리 규칙)");
    }
  }

  return {
    original: word,
    phonetic: composeWord(syls),
    rules: Array.from(rules),
  };
}

export function toPhoneticHangul(sentence: string): string {
  return sentence
    .split(/(\s+)/)
    .map((token) => (token.trim() ? analyzeKoreanWordPhonetics(token).phonetic : token))
    .join("");
}

export interface WordChunkBreakdown {
  original: string;
  clean: string;
  phonetic: string;
  romaja: string;
  changed: boolean;
  rules: string[];
}

export function breakdownSentenceForSpeaking(
  sentence: string,
  romanizer: (korean: string) => string
): {
  phoneticSentence: string;
  romajaSentence: string;
  chunks: WordChunkBreakdown[];
  allRules: string[];
} {
  const rawTokens = sentence.trim().split(/\s+/).filter(Boolean);
  const allRules = new Set<string>();
  const chunks: WordChunkBreakdown[] = rawTokens.map((tok) => {
    const clean = tok.replace(/[.,?!'"()]/g, "");
    const analysis = analyzeKoreanWordPhonetics(clean);
    analysis.rules.forEach((r) => allRules.add(r));
    return {
      original: tok,
      clean,
      phonetic: analysis.phonetic,
      romaja: romanizer(analysis.phonetic),
      changed: analysis.phonetic !== clean,
      rules: analysis.rules,
    };
  });

  return {
    phoneticSentence: chunks.map((c) => c.phonetic).join(" "),
    romajaSentence: chunks.map((c) => c.romaja).join(" · "),
    chunks,
    allRules: Array.from(allRules),
  };
}

export interface WordDiffItem {
  target: string;
  phonetic: string;
  status: "correct" | "close" | "missed";
  similarity: number;
}

export interface SpeakingFeedback {
  score: number;
  wordDiffs: WordDiffItem[];
  coachingTips: string[];
}

function stripPunct(s: string): string {
  return s.replace(/[^\uac00-\ud7a3\s]/g, "").replace(/\s+/g, " ").trim();
}

function detectVietnameseMouthTips(missedChunks: WordChunkBreakdown[]): string[] {
  const tips: string[] = [];
  const seen = new Set<string>();
  const addTip = (key: string, msg: string) => {
    if (!seen.has(key) && tips.length < 3) {
      seen.add(key);
      tips.push(msg);
    }
  };

  for (const chunk of missedChunks) {
    const phonetic = chunk.phonetic;
    if (chunk.changed) {
      addTip(
        `link-${chunk.clean}`,
        `Từ "${chunk.clean}" đọc nối âm thành [${phonetic}] (${chunk.romaja}) — không đọc rời mặt chữ.`
      );
    }
    const syls = decomposeWord(phonetic);
    for (const s of syls) {
      if (!s.isHangul) continue;
      if ([14, 15, 16, 17].includes(s.cho)) {
        addTip(
          "aspirated",
          `Chú ý âm bật hơi (ㅊ/ㅋ/ㅌ/ㅍ) trong "${chunk.clean}": bật luồng gió mạnh ra khỏi miệng (đặt tờ giấy trước miệng sẽ rung).`
        );
      }
      if ([1, 4, 8, 10, 13].includes(s.cho)) {
        addTip(
          "tense",
          `Chú ý âm căng (ㄲ/ㄸ/ㅃ/ㅆ/ㅉ) trong [${phonetic}]: nén nhẹ cổ họng, đọc gọn dứt khoát không bật hơi.`
        );
      }
      if (s.jung === 4 || s.jung === 6) {
        addTip(
          "eo",
          `Nguyên âm ㅓ/ㅕ trong "${chunk.clean}": mở miệng theo chiều dọc giống "ơ/o mở", KHÔNG chu môi tròn như ㅗ.`
        );
      }
      if (s.jung === 18) {
        addTip(
          "eu",
          `Nguyên âm ㅡ trong "${chunk.clean}": kéo khóe miệng ngang như cười nhẹ rồi phát âm "ư", không chu môi.`
        );
      }
    }
  }

  return tips;
}

export function analyzeSpeakingAttempt(
  targetSentence: string,
  spokenText: string,
  romanizer: (korean: string) => string
): SpeakingFeedback {
  const breakdown = breakdownSentenceForSpeaking(targetSentence, romanizer);
  const cleanTargetRaw = stripPunct(targetSentence);
  const cleanTargetPhonetic = stripPunct(breakdown.phoneticSentence);
  const cleanSpoken = stripPunct(spokenText);
  const cleanSpokenPhonetic = stripPunct(toPhoneticHangul(spokenText));

  // Fair score: take the best match across raw & phonetic representations
  const score = Math.max(
    computeCharSimilarity(cleanTargetRaw, cleanSpoken),
    computeCharSimilarity(cleanTargetPhonetic, cleanSpokenPhonetic),
    computeCharSimilarity(cleanTargetPhonetic, cleanSpoken)
  );

  const spokenWords = cleanSpoken.split(" ").filter(Boolean);
  const spokenPhoneticWords = cleanSpokenPhonetic.split(" ").filter(Boolean);
  const spokenCompact = cleanSpoken.replace(/\s+/g, "");
  const spokenPhoneticCompact = cleanSpokenPhonetic.replace(/\s+/g, "");

  const wordDiffs: WordDiffItem[] = [];
  const missedChunks: WordChunkBreakdown[] = [];

  for (const chunk of breakdown.chunks) {
    if (!chunk.clean) continue;

    let bestWordSim = 0;
    // Direct substring check handles cases where speech recognition merges/splits spaces differently
    if (
      spokenCompact.includes(chunk.clean) ||
      spokenPhoneticCompact.includes(chunk.phonetic)
    ) {
      bestWordSim = 100;
    } else {
      for (let i = 0; i < spokenWords.length; i++) {
        const s1 = computeCharSimilarity(chunk.clean, spokenWords[i]);
        const s2 = computeCharSimilarity(chunk.phonetic, spokenPhoneticWords[i] ?? "");
        bestWordSim = Math.max(bestWordSim, s1, s2);
      }
      // Also check sliding window of same length on compact spoken string
      const winLen = chunk.clean.length;
      if (winLen > 0 && spokenCompact.length >= winLen) {
        for (let i = 0; i <= spokenCompact.length - winLen; i++) {
          const sub = spokenCompact.slice(i, i + winLen);
          bestWordSim = Math.max(bestWordSim, computeCharSimilarity(chunk.clean, sub));
        }
      }
    }

    const status: WordDiffItem["status"] =
      bestWordSim >= 85 ? "correct" : bestWordSim >= 55 ? "close" : "missed";
    wordDiffs.push({
      target: chunk.clean,
      phonetic: chunk.phonetic,
      status,
      similarity: bestWordSim,
    });
    if (status !== "correct") {
      missedChunks.push(chunk);
    }
  }

  const coachingTips = detectVietnameseMouthTips(missedChunks);
  if (score >= 85 && coachingTips.length === 0) {
    coachingTips.push("Phát âm rất rõ ràng và tự nhiên! Bạn có thể thử đọc ở tốc độ 1.0x để tăng độ trôi chảy.");
  } else if (spokenWords.length < breakdown.chunks.length && score < 70) {
    coachingTips.unshift(
      "Câu đọc có vẻ bị ngắn hơn câu mẫu — hãy bấm từng cụm từ bên trên nghe trước rồi đọc chậm hết câu trước khi bấm Dừng."
    );
  }

  return { score, wordDiffs, coachingTips };
}

export interface VietnameseSoundDrill {
  id: string;
  title: string;
  subtitle: string;
  mouthTipVi: string;
  pairs: { ko: string; romaja: string; hintVi: string }[];
}

export const VIETNAMESE_SOUND_DRILLS: VietnameseSoundDrill[] = [
  {
    id: "j-ch-jj",
    title: "ㅈ / ㅊ / ㅉ",
    subtitle: "Thường / Bật hơi / Căng (VD: 책을 → 채글)",
    mouthTipVi:
      "ㅈ đọc nhẹ giữa ch-gi; ㅊ bật luồng gió mạnh (đặt giấy trước miệng phải bay); ㅉ nén cổ họng đọc gọn không có hơi.",
    pairs: [
      { ko: "자요", romaja: "ja-yo", hintVi: "ngủ (nhẹ)" },
      { ko: "차요", romaja: "cha-yo", hintVi: "lạnh/đá (bật hơi mạnh!)" },
      { ko: "짜요", romaja: "jja-yo", hintVi: "mặn (căng, dứt khoát)" },
      { ko: "책을", romaja: "chae-geul", hintVi: "quyển sách (bật hơi ㅊ + nối âm)" },
    ],
  },
  {
    id: "g-k-kk",
    title: "ㄱ / ㅋ / ㄲ",
    subtitle: "Thường / Bật hơi / Căng",
    mouthTipVi:
      "ㄱ đầu câu đọc hơi mềm như k nhẹ/g; ㅋ bật hơi mạnh 'kh'; ㄲ phát âm giống chữ 'c' tiếng Việt nhưng chắc và không hơi.",
    pairs: [
      { ko: "가요", romaja: "ga-yo", hintVi: "đi (nhẹ)" },
      { ko: "커피", romaja: "keo-pi", hintVi: "cà phê (bật hơi ㅋ & ㅍ)" },
      { ko: "까요", romaja: "kka-yo", hintVi: "nhé/bóc (căng ㄲ)" },
      { ko: "학교", romaja: "hak-kkyo", hintVi: "trường học (căng hóa ㄲ)" },
    ],
  },
  {
    id: "s-ss",
    title: "ㅅ / ㅆ",
    subtitle: "Nhẹ có hơi / Căng dứt khoát (VD: 샀어요 → 사써요)",
    mouthTipVi:
      "ㅅ thả lỏng, có luồng gió nhẹ giống 'x' mềm; ㅆ căng lưỡi sát răng, không có hơi, rất gọn (đặc biệt hay gặp trong đuôi quá khứ -았/었어요).",
    pairs: [
      { ko: "사요", romaja: "sa-yo", hintVi: "mua (nhẹ)" },
      { ko: "싸요", romaja: "ssa-yo", hintVi: "rẻ (căng ㅆ)" },
      { ko: "샀어요", romaja: "sa-sseo-yo", hintVi: "đã mua (nối âm căng)" },
      { ko: "있어요", romaja: "i-sseo-yo", hintVi: "có (nối âm căng)" },
    ],
  },
  {
    id: "d-t-tt",
    title: "ㄷ / ㅌ / ㄸ",
    subtitle: "Thường / Bật hơi / Căng",
    mouthTipVi:
      "ㄷ đọc mềm như đ/t nhẹ; ㅌ bật hơi mạnh 'th' tiếng Việt; ㄸ giống chữ 't' tiếng Việt nhưng nén chắc hơn.",
    pairs: [
      { ko: "달", romaja: "dal", hintVi: "mặt trăng (nhẹ)" },
      { ko: "탈", romaja: "tal", hintVi: "mặt nạ (bật hơi ㅌ)" },
      { ko: "딸", romaja: "ttal", hintVi: "con gái (căng ㄸ)" },
      { ko: "도서관", romaja: "do-seo-gwan", hintVi: "thư viện (đầu câu ㄷ nhẹ)" },
    ],
  },
  {
    id: "eo-o-eu-u",
    title: "ㅓ vs ㅗ & ㅡ vs ㅜ",
    subtitle: "2 cặp nguyên âm người Việt hay nhầm nhất",
    mouthTipVi:
      "ㅓ (eo) mở miệng dọc, thả lỏng môi (KHÔNG chu môi); ㅗ (o) chu môi tròn nhỏ. ㅡ (eu) cười ngang kéo khóe miệng 'ư'; ㅜ (u) chu môi tròn ra trước.",
    pairs: [
      { ko: "어디", romaja: "eo-di", hintVi: "ở đâu (mở dọc ㅓ)" },
      { ko: "오후", romaja: "o-hu", hintVi: "buổi chiều (chu môi ㅗ/ㅜ)" },
      { ko: "그거", romaja: "geu-geo", hintVi: "cái đó (cười ngang ㅡ + mở ㅓ)" },
      { ko: "구두", romaja: "gu-du", hintVi: "giày da (chu môi ㅜ)" },
    ],
  },
];
