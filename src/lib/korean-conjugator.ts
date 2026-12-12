// Pure TypeScript Korean Hangul morphological analyzer & step-by-step live grammar conjugator
import { romanizeHangul } from "@/lib/romanize";

const CHO_CHARS = [
  "ㄱ", "ㄲ", "ㄴ", "ㄷ", "ㄸ", "ㄹ", "ㅁ", "ㅂ", "ㅃ",
  "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅉ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ",
];

const HORIZONTAL_VOWELS = new Set(["ㅗ", "ㅛ", "ㅜ", "ㅠ", "ㅡ"]);

const JUNG_CHARS = [
  "ㅏ", "ㅐ", "ㅑ", "ㅒ", "ㅓ", "ㅔ", "ㅕ", "ㅖ",
  "ㅗ", "ㅘ", "ㅙ", "ㅚ", "ㅛ", "ㅜ", "ㅝ", "ㅞ", "ㅟ",
  "ㅠ", "ㅡ", "ㅢ", "ㅣ",
];

const JONG_CHARS = [
  "", "ㄱ", "ㄲ", "ㄳ", "ㄴ", "ㄵ", "ㄶ", "ㄷ",
  "ㄹ", "ㄺ", "ㄻ", "ㄼ", "ㄽ", "ㄾ", "ㄿ", "ㅀ",
  "ㅁ", "ㅂ", "ㅄ", "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅊ",
  "ㅋ", "ㅌ", "ㅍ", "ㅎ",
];

const B_IRREGULAR_STEMS = new Set([
  "어렵", "쉽", "가깝", "춥", "덥", "맵", "무겁", "가볍", "고맙", "반갑", "아름답", "돕",
]);

const D_IRREGULAR_STEMS = new Set(["듣", "걷", "묻"]);

export interface SyllableInfo {
  char: string;
  cho: number;
  jung: number;
  jong: number;
  initialChar: string;
  vowelChar: string;
  patchimChar: string;
  hasPatchim: boolean;
  isRieul: boolean;
  isBrightVowel: boolean;
  isHorizontalVowel: boolean;
}

export interface ConjugationResult {
  inputWord: string;
  stem: string;
  analysisBadge: string;
  step1: string;
  step2: string;
  resultKo: string;
  endingHighlight: string;
  resultRomaja: string;
}

function isHangulSyllable(ch: string): boolean {
  if (!ch) return false;
  const code = ch.charCodeAt(0);
  return code >= 0xac00 && code <= 0xd7a3;
}

function makeSyllable(cho: number, jung: number, jong = 0): string {
  return String.fromCharCode(0xac00 + cho * 588 + jung * 28 + jong);
}

export function inspectLastSyllable(word: string): SyllableInfo | null {
  const clean = word.trim();
  if (!clean) return null;
  const ch = clean[clean.length - 1];
  if (!isHangulSyllable(ch)) return null;
  const idx = ch.charCodeAt(0) - 0xac00;
  const cho = Math.floor(idx / 588);
  const jung = Math.floor((idx % 588) / 28);
  const jong = idx % 28;
  const initialChar = CHO_CHARS[cho];
  const vowelChar = JUNG_CHARS[jung];
  const patchimChar = JONG_CHARS[jong];
  return {
    char: ch,
    cho,
    jung,
    jong,
    initialChar,
    vowelChar,
    patchimChar,
    hasPatchim: jong > 0,
    isRieul: patchimChar === "ㄹ",
    isBrightVowel: vowelChar === "ㅏ" || vowelChar === "ㅗ",
    isHorizontalVowel: HORIZONTAL_VOWELS.has(vowelChar),
  };
}

function stripDa(word: string): string {
  const w = word.trim();
  return w.endsWith("다") && w.length >= 2 ? w.slice(0, -1) : w;
}

/**
 * Conjugate a verb/adjective stem into its -아/어 base (e.g., 가다 -> 가, 먹다 -> 먹어, 공부하다 -> 공부해, 어렵다 -> 어려워, 바쁘다 -> 바빠)
 */
function conjugateAeoBase(word: string): {
  stem: string;
  base: string;
  analysisBadge: string;
  ruleExplain: string;
} {
  const stem = stripDa(word);
  if (stem.endsWith("하")) {
    const prefix = stem.slice(0, -1);
    return {
      stem,
      base: `${prefix}해`,
      analysisBadge: "Động/Tính từ đuôi 하다",
      ruleExplain: "Mọi từ kết thúc bằng '하다' đều đổi thẳng '하' → '해'",
    };
  }

  const info = inspectLastSyllable(stem);
  if (!info) {
    return {
      stem,
      base: `${stem}어`,
      analysisBadge: "Gốc cơ bản",
      ruleExplain: "Gắn đuôi -어",
    };
  }
  const prefix = stem.slice(0, -1);

  // ㅂ irregular (어렵다 -> 어려워, 쉽다 -> 쉬워)
  if (B_IRREGULAR_STEMS.has(stem)) {
    const noBatchim = makeSyllable(info.cho, info.jung, 0);
    const tail = stem === "돕" ? "와" : "워";
    return {
      stem,
      base: `${prefix}${noBatchim}${tail}`,
      analysisBadge: "Bất quy tắc 'ㅂ'",
      ruleExplain: `Bỏ patchim 'ㅂ' ở chữ '${info.char}' + thêm '${tail}'`,
    };
  }

  // ㄷ irregular (듣다 -> 들어)
  if (D_IRREGULAR_STEMS.has(stem)) {
    const rieulChar = makeSyllable(info.cho, info.jung, JONG_CHARS.indexOf("ㄹ"));
    return {
      stem,
      base: `${prefix}${rieulChar}어`,
      analysisBadge: "Bất quy tắc 'ㄷ'",
      ruleExplain: `Đổi patchim 'ㄷ' thành 'ㄹ' ('${info.char}' → '${rieulChar}') + thêm '어'`,
    };
  }

  // ㅡ irregular (바쁘다 -> 바빠, 쓰다 -> 써)
  if (!info.hasPatchim && info.vowelChar === "ㅡ") {
    const prevInfo = prefix ? inspectLastSyllable(prefix) : null;
    const useBright = prevInfo ? prevInfo.isBrightVowel : false;
    const newJung = JUNG_CHARS.indexOf(useBright ? "ㅏ" : "ㅓ");
    return {
      stem,
      base: `${prefix}${makeSyllable(info.cho, newJung, 0)}`,
      analysisBadge: "Bất quy tắc 'ㅡ'",
      ruleExplain: `Bỏ nguyên âm 'ㅡ' ở '${info.char}' rồi ghép '${useBright ? "ㅏ" : "ㅓ"}'`,
    };
  }

  // No patchim contractions
  if (!info.hasPatchim) {
    if (info.vowelChar === "ㅏ" || info.vowelChar === "ㅓ" || info.vowelChar === "ㅐ" || info.vowelChar === "ㅔ") {
      return {
        stem,
        base: stem,
        analysisBadge: `Không patchim, nguyên âm '${info.vowelChar}'`,
        ruleExplain: `Gốc kết thúc bằng '${info.vowelChar}' nên rút gọn, không thêm chữ`,
      };
    }
    if (info.vowelChar === "ㅗ") {
      return {
        stem,
        base: `${prefix}${makeSyllable(info.cho, JUNG_CHARS.indexOf("ㅘ"), 0)}`,
        analysisBadge: "Không patchim, nguyên âm 'ㅗ'",
        ruleExplain: `'ㅗ' + 'ㅏ' rút gọn thành 'ㅘ' ('${info.char}' → '${makeSyllable(info.cho, JUNG_CHARS.indexOf("ㅘ"), 0)}')`,
      };
    }
    if (info.vowelChar === "ㅜ") {
      return {
        stem,
        base: `${prefix}${makeSyllable(info.cho, JUNG_CHARS.indexOf("ㅝ"), 0)}`,
        analysisBadge: "Không patchim, nguyên âm 'ㅜ'",
        ruleExplain: `'ㅜ' + 'ㅓ' rút gọn thành 'ㅝ'`,
      };
    }
    if (info.vowelChar === "ㅣ") {
      return {
        stem,
        base: `${prefix}${makeSyllable(info.cho, JUNG_CHARS.indexOf("ㅕ"), 0)}`,
        analysisBadge: "Không patchim, nguyên âm 'ㅣ'",
        ruleExplain: `'ㅣ' + 'ㅓ' rút gọn thành 'ㅕ' ('${info.char}' → '${makeSyllable(info.cho, JUNG_CHARS.indexOf("ㅕ"), 0)}')`,
      };
    }
  }

  // Regular with patchim
  const suffix = info.isBrightVowel ? "아" : "어";
  return {
    stem,
    base: `${stem}${suffix}`,
    analysisBadge: info.isBrightVowel
      ? `Nguyên âm sáng '${info.vowelChar}' (ㅏ/ㅗ)`
      : `Nguyên âm '${info.vowelChar}' (không phải ㅏ/ㅗ)`,
    ruleExplain: `Gắn trực tiếp '${suffix}' sau '${info.char}'`,
  };
}

function attachBatchimToLast(word: string, jongChar: string): string {
  const info = inspectLastSyllable(word);
  if (!info) return word;
  const jongIdx = JONG_CHARS.indexOf(jongChar);
  if (jongIdx <= 0) return word;
  return `${word.slice(0, -1)}${makeSyllable(info.cho, info.jung, jongIdx)}`;
}

export function conjugateGrammarPattern(baseGrammarId: string, rawWord: string): ConjugationResult {
  const word = rawWord.trim() || "한국어";
  const baseId = baseGrammarId.replace(/-d\d+-\d+$/, "");
  const stem = stripDa(word);
  const info = inspectLastSyllable(stem);
  const nounInfo = inspectLastSyllable(word);

  const finalize = (
    usedStem: string,
    analysisBadge: string,
    step1: string,
    step2: string,
    resultKo: string,
    endingHighlight: string
  ): ConjugationResult => ({
    inputWord: word,
    stem: usedStem,
    analysisBadge,
    step1,
    step2,
    resultKo,
    endingHighlight,
    resultRomaja: romanizeHangul(resultKo),
  });

  switch (baseId) {
    // 1. N + 이에요 / 예요
    case "g-t1-01": {
      const hasP = nounInfo?.hasPatchim ?? false;
      const ending = hasP ? "이에요" : "예요";
      return finalize(
        word,
        hasP
          ? `Chữ cuối '${nounInfo?.char}' CÓ patchim '${nounInfo?.patchimChar}'`
          : `Chữ cuối '${nounInfo?.char ?? word}' KHÔNG có patchim`,
        `Kiểm tra chữ cuối của '${word}' → ${hasP ? `có phụ âm dưới '${nounInfo?.patchimChar}'` : "không có phụ âm dưới"}`,
        `Ghép đuôi '${ending}' ngay sau danh từ`,
        `${word}${ending}`,
        ending
      );
    }

    // 2. V/A + 아요 / 어요 / 해요
    case "g-t1-02": {
      const c = conjugateAeoBase(word);
      return finalize(
        c.stem,
        c.analysisBadge,
        `Bỏ '다' ở '${word}' → còn gốc '${c.stem}'`,
        `${c.ruleExplain}, rồi thêm '요'`,
        `${c.base}요`,
        "요"
      );
    }

    // 3. N + 에 vs N + 에서
    case "g-t1-03": {
      const staticPlaces = new Set(["집", "학교", "공항", "책상 위", "병원"]);
      const isStatic = staticPlaces.has(word);
      const ending = isStatic ? "에 가요 / 있어요" : "에서 공부해요 / 먹어요";
      return finalize(
        word,
        isStatic ? "Đứng yên / Hướng di chuyển → dùng 에" : "Hành động diễn ra tại đó → dùng 에서",
        `Danh từ địa điểm '${word}' (không phụ thuộc patchim!)`,
        isStatic
          ? "Với 가다/오다/있다/없다 → gắn '에'"
          : "Với hành động cụ thể (공부하다, 먹다, 만나다...) → gắn '에서'",
        `${word}${ending}`,
        isStatic ? "에" : "에서"
      );
    }

    // 4. Past tense -았어요/었어요/했어요
    case "g-t1-04": {
      const c = conjugateAeoBase(word);
      const lastBaseInfo = inspectLastSyllable(c.base);
      const withSs =
        lastBaseInfo && !lastBaseInfo.hasPatchim
          ? `${attachBatchimToLast(c.base, "ㅆ")}어요`
          : `${c.base}ㅆ어요`;
      return finalize(
        c.stem,
        c.analysisBadge,
        `Bỏ '다' → chia dạng -아/어 thành '${c.base}'`,
        `Gắn patchim quá khứ 'ㅆ' dưới chữ cuối + '어요'`,
        withSs,
        "어요"
      );
    }

    // 5. Future -(으)ㄹ 거예요
    case "g-t1-05": {
      const hasP = info?.hasPatchim ?? false;
      const isR = info?.isRieul ?? false;
      let result: string;
      let rule: string;
      if (isR) {
        result = `${stem} 거예요`;
        rule = "Gốc đã có sẵn patchim 'ㄹ' → chỉ thêm ' 거예요'";
      } else if (hasP) {
        result = `${stem}을 거예요`;
        rule = `Có patchim '${info?.patchimChar}' → gắn '을 거예요'`;
      } else {
        result = `${attachBatchimToLast(stem, "ㄹ")} 거예요`;
        rule = `Không patchim → đặt 'ㄹ' làm patchim dưới '${info?.char}' + ' 거예요'`;
      }
      return finalize(
        stem,
        isR ? "Patchim đặc biệt 'ㄹ'" : hasP ? `Có patchim '${info?.patchimChar}'` : "Không có patchim",
        `Bỏ '다' ở '${word}' → còn gốc '${stem}'`,
        rule,
        result,
        "거예요"
      );
    }

    // 6. V/A + 아서 / 어서
    case "g-t1-06": {
      const c = conjugateAeoBase(word);
      return finalize(
        c.stem,
        c.analysisBadge,
        `Bỏ '다' → chia dạng -아/어 thành '${c.base}' (KHÔNG chia quá khứ!)`,
        `${c.ruleExplain}, rồi gắn trực tiếp '서'`,
        `${c.base}서`,
        "서"
      );
    }

    // 7. V + (으)ㄹ 수 있다
    case "g-t1-07": {
      const hasP = info?.hasPatchim ?? false;
      const isR = info?.isRieul ?? false;
      const result = isR
        ? `${stem} 수 있어요`
        : hasP
          ? `${stem}을 수 있어요`
          : `${attachBatchimToLast(stem, "ㄹ")} 수 있어요`;
      return finalize(
        stem,
        isR ? "Patchim 'ㄹ'" : hasP ? `Có patchim '${info?.patchimChar}'` : "Không có patchim",
        `Bỏ '다' ở '${word}' → gốc '${stem}'`,
        isR
          ? "Giữ nguyên patchim 'ㄹ' + ' 수 있어요'"
          : hasP
            ? "Gắn '을 수 있어요'"
            : "Thêm patchim 'ㄹ' + ' 수 있어요'",
        result,
        "수 있어요"
      );
    }

    // 8. V + 아/어야 해요
    case "g-t1-08": {
      const c = conjugateAeoBase(word);
      return finalize(
        c.stem,
        c.analysisBadge,
        `Bỏ '다' → chia dạng -아/어 thành '${c.base}'`,
        `Gắn '야 해요' để tạo nghĩa "phải làm gì"`,
        `${c.base}야 해요`,
        "야 해요"
      );
    }

    // 9. V/A + (으)ㄴ/는데
    case "g-t2-01": {
      const adjWords = new Set(["좋다", "바쁘다", "많다", "크다", "작다", "어렵다", "편하다", "비싸다"]);
      const isAdj = adjWords.has(word);
      if (!isAdj) {
        const cleanStem = info?.isRieul ? stem.slice(0, -1) + makeSyllable(info.cho, info.jung, 0) : stem;
        return finalize(
          stem,
          "Động từ (hiện tại) → luôn gắn '는데'",
          `Bỏ '다' ở '${word}' → gốc '${stem}'`,
          "Với động từ, gắn thẳng '-는데' (nếu có ㄹ thì bỏ ㄹ)",
          `${cleanStem}는데`,
          "는데"
        );
      }
      const hasP = info?.hasPatchim ?? false;
      const result = hasP ? `${stem}은데` : `${attachBatchimToLast(stem, "ㄴ")}데`;
      return finalize(
        stem,
        hasP ? `Tính từ có patchim '${info?.patchimChar}'` : "Tính từ không patchim",
        `Bỏ '다' ở tính từ '${word}' → gốc '${stem}'`,
        hasP ? "Tính từ có patchim → gắn '-은데'" : "Tính từ không patchim → thêm patchim 'ㄴ' + '데'",
        result,
        hasP ? "은데" : "데"
      );
    }

    // 10. V + (으)려면
    case "g-t2-02": {
      const hasP = info?.hasPatchim ?? false;
      const isR = info?.isRieul ?? false;
      const ending = hasP && !isR ? "으려면" : "려면";
      return finalize(
        stem,
        hasP && !isR ? `Có patchim '${info?.patchimChar}'` : "Không patchim / patchim ㄹ",
        `Bỏ '다' ở '${word}' → gốc '${stem}'`,
        `Gắn '${ending}' (nghĩa: "nếu muốn...")`,
        `${stem}${ending}`,
        ending
      );
    }

    // 11. V + (으)ㄴ 적이 있다
    case "g-t2-03": {
      const hasP = info?.hasPatchim ?? false;
      const isR = info?.isRieul ?? false;
      let result: string;
      if (isR && info) {
        result = `${stem.slice(0, -1)}${makeSyllable(info.cho, info.jung, JONG_CHARS.indexOf("ㄴ"))} 적이 있어요`;
      } else if (hasP) {
        result = `${stem}은 적이 있어요`;
      } else {
        result = `${attachBatchimToLast(stem, "ㄴ")} 적이 있어요`;
      }
      return finalize(
        stem,
        isR ? "Bỏ ㄹ + gắn ㄴ" : hasP ? `Có patchim '${info?.patchimChar}'` : "Không có patchim",
        `Bỏ '다' ở '${word}' → gốc '${stem}'`,
        hasP && !isR ? "Gắn '은 적이 있어요'" : "Gắn patchim 'ㄴ' + ' 적이 있어요'",
        result,
        "적이 있어요"
      );
    }

    // 12. V/A + (으)ㄹ 것 같다
    case "g-t2-04": {
      const hasP = info?.hasPatchim ?? false;
      const isR = info?.isRieul ?? false;
      const result = isR
        ? `${stem} 것 같아요`
        : hasP
          ? `${stem}을 것 같아요`
          : `${attachBatchimToLast(stem, "ㄹ")} 것 같아요`;
      return finalize(
        stem,
        hasP && !isR ? `Có patchim '${info?.patchimChar}'` : "Không patchim / patchim ㄹ",
        `Bỏ '다' ở '${word}' → gốc '${stem}'`,
        "Phỏng đoán tương lai/khả năng: gắn '-(으)ㄹ 것 같아요'",
        result,
        "것 같아요"
      );
    }

    // 13. V + 게 되다
    case "g-t2-05": {
      return finalize(
        stem,
        "Không phân biệt patchim — siêu dễ!",
        `Bỏ '다' ở '${word}' → gốc '${stem}'`,
        "Gắn thẳng '게 되었어요' (hoặc rút gọn '게 됐어요')",
        `${stem}게 되었어요`,
        "게 되었어요"
      );
    }

    // 14. V + (으)면서
    case "g-t2-06": {
      if (D_IRREGULAR_STEMS.has(stem) && info) {
        const changed = `${stem.slice(0, -1)}${makeSyllable(info.cho, info.jung, JONG_CHARS.indexOf("ㄹ"))}`;
        return finalize(
          stem,
          "Bất quy tắc 'ㄷ' → đổi thành 'ㄹ'",
          `Bỏ '다' → '${stem}' đổi 'ㄷ' thành 'ㄹ' → '${changed}'`,
          "Gắn '으면서' (vừa ... vừa ...)",
          `${changed}으면서`,
          "으면서"
        );
      }
      const hasP = info?.hasPatchim ?? false;
      const isR = info?.isRieul ?? false;
      const ending = hasP && !isR ? "으면서" : "면서";
      return finalize(
        stem,
        hasP && !isR ? `Có patchim '${info?.patchimChar}'` : "Không patchim / patchim ㄹ",
        `Bỏ '다' ở '${word}' → gốc '${stem}'`,
        `Gắn '${ending}' ngay sau gốc động từ`,
        `${stem}${ending}`,
        ending
      );
    }

    // 15. N + 에 따르면
    case "g-t3-01": {
      return finalize(
        word,
        "Không phụ thuộc patchim (văn viết Câu 53)",
        `Lấy danh từ nguồn khảo sát '${word}'`,
        "Gắn thẳng '에 따르면,' ở ngay đầu câu mở bài Câu 53",
        `${word}에 따르면`,
        "에 따르면"
      );
    }

    // 16. V/A + (으)ㄴ/는 반면
    case "g-t3-02": {
      const hasP = info?.hasPatchim ?? false;
      const result = hasP ? `${stem}은 반면에` : `${attachBatchimToLast(stem, "ㄴ")} 반면에`;
      return finalize(
        stem,
        hasP ? `Có patchim '${info?.patchimChar}'` : "Không có patchim",
        `Bỏ '다' ở '${word}' → gốc '${stem}'`,
        "Dạng quá khứ/so sánh biểu đồ: gắn '-(으)ㄴ 반면에'",
        result,
        "반면에"
      );
    }

    // 17. N + (으)로 인해
    case "g-t3-03": {
      const hasP = nounInfo?.hasPatchim ?? false;
      const isR = nounInfo?.isRieul ?? false;
      const ending = hasP && !isR ? "으로 인해" : "로 인해";
      return finalize(
        word,
        isR ? "Patchim 'ㄹ' → KHÔNG thêm '으'" : hasP ? `Có patchim '${nounInfo?.patchimChar}'` : "Không patchim",
        `Danh từ nguyên nhân '${word}'`,
        `Gắn '${ending}' (trang trọng hơn '때문에')`,
        `${word}${ending}`,
        ending
      );
    }

    // 18. V/A + (으)ㄹ 뿐만 아니라
    case "g-t3-04": {
      const hasP = info?.hasPatchim ?? false;
      const isR = info?.isRieul ?? false;
      const result = isR
        ? `${stem} 뿐만 아니라`
        : hasP
          ? `${stem}을 뿐만 아니라`
          : `${attachBatchimToLast(stem, "ㄹ")} 뿐만 아니라`;
      return finalize(
        stem,
        hasP && !isR ? `Có patchim '${info?.patchimChar}'` : "Không patchim / patchim ㄹ",
        `Bỏ '다' ở '${word}' → gốc '${stem}'`,
        "Gắn '-(으)ㄹ 뿐만 아니라' (không những... mà còn...)",
        result,
        "뿐만 아니라"
      );
    }

    // 19. Gián tiếp -ㄴ/는다고 하다
    case "g-t3-05": {
      const hasP = info?.hasPatchim ?? false;
      const result = hasP ? `${stem}는다고 해요` : `${attachBatchimToLast(stem, "ㄴ")}다고 해요`;
      return finalize(
        stem,
        hasP ? `Động từ có patchim '${info?.patchimChar}'` : "Động từ không patchim",
        `Bỏ '다' ở '${word}' → gốc '${stem}'`,
        hasP ? "Gắn '는다고 해요'" : "Thêm patchim 'ㄴ' + '다고 해요'",
        result,
        "다고 해요"
      );
    }

    // 20. V + 기 마련이다
    case "g-t3-06":
    default: {
      return finalize(
        stem,
        "Không phân biệt patchim — gắn thẳng '-기 마련이다'",
        `Bỏ '다' ở '${word}' → gốc '${stem}'`,
        "Gắn '기 마련이다' để nhấn mạnh quy luật tất yếu",
        `${stem}기 마련이다`,
        "기 마련이다"
      );
    }
  }
}
