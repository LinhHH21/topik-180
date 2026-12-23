// Pure TypeScript Korean Hangul morphological analyzer & step-by-step live grammar conjugator.
//
// Every predicate pattern goes through one shared stem analysis (`analyzeStem`) that detects the
// irregular class (하다, 르, ㅡ, ㅂ, ㄷ, ㅅ, ㅎ, ㄹ) and then one of four attach helpers:
//   - aeoForm        : -아/어 (아요, 았어요, 아서, 아야 해요)
//   - euForm         : -(으) + syllable ending (으면서, 으려면)
//   - adnominalForm  : -(으)ㄴ / -(으)ㄹ (은 적이 있다, 을 거예요, 을 것 같다, 은데 ...)
//   - neun / plain   : -는 (는데) and -ㄴ/는다 (ㄴ/는다고 하다)
// Regression table: `node scripts/test-conjugator.mjs`.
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

/** Vowels that take -아 (ㅏ/ㅗ, plus ㅑ as in 얇아요). */
const BRIGHT_VOWELS = new Set(["ㅏ", "ㅑ", "ㅗ"]);

/** Last syllables of stems ending in ㅂ that stay REGULAR (입어요, 잡아요, 좁아요...). */
const B_REGULAR_SYLLABLES = new Set(["입", "잡", "좁", "씹", "뽑", "업", "접", "집", "꼽"]);
const B_REGULAR_STEMS = new Set(["수줍"]);
/** ㅂ-irregular stems whose ㅂ becomes 오 → 와 (도와요, 고와요). */
const B_TO_WA_SYLLABLES = new Set(["돕", "곱"]);
/** ㅂ-irregular VERBS (all other ㅂ-irregular words are adjectives). */
const B_IRREGULAR_VERB_SYLLABLES = new Set(["돕", "굽", "눕", "줍", "깁"]);

/** Last syllables of ㄷ-IRREGULAR stems (듣다 → 들어요). Other ㄷ stems stay regular (받다, 닫다, 믿다, 얻다). */
const D_IRREGULAR_SYLLABLES = new Set(["듣", "걷", "묻", "싣", "긷", "붇"]);
const D_IRREGULAR_STEMS = new Set(["깨닫"]);

/** Last syllables of ㅅ-IRREGULAR stems (짓다 → 지어요). Others stay regular (웃다, 씻다, 벗다). */
const S_IRREGULAR_SYLLABLES = new Set(["짓", "낫", "붓", "잇", "젓", "긋"]);

/** ㅎ stems that stay REGULAR (좋아요, 놓아요, 넣어요). Every other ㅎ stem is an ㅎ-irregular adjective. */
const H_REGULAR_SYLLABLES = new Set(["좋", "놓", "넣", "낳", "쌓", "닿", "땋", "찧"]);

/** 르 stems that follow the ㅡ rule instead of the 르 rule (따라요, 치러요, 들러요). */
const REU_AS_EU_STEMS = new Set(["따르", "치르", "다다르", "우러르", "들르"]);

/** Non-하다 adjective stems (without 다). Used to choose -(으)ㄴ데 / -다고 instead of -는데 / -ㄴ/는다고. */
const ADJECTIVE_STEMS = new Set([
  "좋", "많", "적", "크", "작", "길", "짧", "높", "낮", "넓", "좁", "멀", "빠르", "느리",
  "같", "똑같", "다르", "비싸", "싸", "바쁘", "아프", "기쁘", "슬프", "나쁘", "예쁘", "고프", "배고프",
  "달", "짜", "시", "밝", "맑", "흐리", "굵", "가늘", "얇", "깊", "얕", "젊", "괜찮", "싫", "귀찮",
  "차", "짙", "옳", "그르", "바르", "게으르", "드물", "수많", "어리", "크나크", "희", "검", "붉",
]);

/** Prefixes X of adjectives "X하다" (편하다, 피곤하다...). Any other 하다 word is treated as a verb. */
const HADA_ADJECTIVE_PREFIXES = new Set([
  "편", "불편", "피곤", "깨끗", "조용", "따뜻", "시원", "친절", "필요", "중요", "유명", "행복", "불행",
  "건강", "편리", "저렴", "다양", "복잡", "심각", "간단", "비슷", "똑똑", "착", "급", "궁금", "불안",
  "심심", "미안", "죄송", "우울", "위험", "안전", "정확", "확실", "충분", "부족", "가능", "불가능",
  "적당", "솔직", "성실", "활발", "소중", "특별", "이상", "익숙", "날씬", "뚱뚱", "상쾌", "쾌적",
  "한가", "화려", "단순", "유리", "불리", "풍부", "강", "약", "진", "연", "독특", "친", "흔", "귀",
  "순", "엄격", "공평", "평범", "따분", "지루", "답답", "섭섭", "서운", "든든", "차분", "포근",
  "훌륭", "무사", "건조", "습", "쌀쌀", "선선", "깔끔", "거대", "다정", "친근", "겸손", "부지런",
  "유창", "능숙", "신선", "따끔", "피로", "곤란", "편안", "튼튼", "대단", "당연", "분명", "가득",
  "환", "어색",
]);

/** Adjective suffixes that are always ㅂ-irregular adjectives (자연스럽다, 외롭다, 아름답다). */
const ADJECTIVE_B_SUFFIXES = ["스럽", "롭", "답"];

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
  /** false when the input or the pattern can't be conjugated reliably; resultKo is then "". */
  reliable: boolean;
  /** Vietnamese note to show the learner (why the result is missing, or a caveat). */
  noteVi?: string;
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

/** Replace the final consonant of a syllable ("" removes it). */
function withJong(info: SyllableInfo, jongChar: string): string {
  return makeSyllable(info.cho, info.jung, Math.max(0, JONG_CHARS.indexOf(jongChar)));
}

/** Replace the vowel of a syllable, dropping its final consonant. */
function withJung(info: SyllableInfo, jungChar: string): string {
  return makeSyllable(info.cho, JUNG_CHARS.indexOf(jungChar), 0);
}

function attachBatchimToLast(word: string, jongChar: string): string {
  const info = inspectLastSyllable(word);
  if (!info) return word;
  const jongIdx = JONG_CHARS.indexOf(jongChar);
  if (jongIdx <= 0) return word;
  return `${word.slice(0, -1)}${makeSyllable(info.cho, info.jung, jongIdx)}`;
}

// ---------------------------------------------------------------------------
// Shared stem analysis
// ---------------------------------------------------------------------------

type StemKind = "hada" | "reu" | "eu" | "b" | "d" | "s" | "h" | "l" | "vowel" | "consonant" | "unknown";

interface StemAnalysis {
  word: string;
  stem: string;
  /** stem minus its last syllable */
  head: string;
  last: SyllableInfo | null;
  kind: StemKind;
  endsWithDa: boolean;
}

function analyzeStem(word: string): StemAnalysis {
  const clean = word.trim();
  const stem = stripDa(clean);
  const endsWithDa = clean.endsWith("다") && clean.length >= 2;
  const last = inspectLastSyllable(stem);
  const head = stem.slice(0, -1);
  const base = { word: clean, stem, head, last, endsWithDa };
  if (!last) return { ...base, kind: "unknown" };
  const prev = inspectLastSyllable(head);

  let kind: StemKind;
  if (last.char === "하") kind = "hada";
  else if (!last.hasPatchim && last.char === "르" && prev && !prev.hasPatchim && !REU_AS_EU_STEMS.has(stem)) kind = "reu";
  else if (!last.hasPatchim && last.vowelChar === "ㅡ") kind = "eu";
  else if (!last.hasPatchim) kind = "vowel";
  else if (last.patchimChar === "ㄹ") kind = "l";
  else if (last.patchimChar === "ㅂ" && !B_REGULAR_SYLLABLES.has(last.char) && !B_REGULAR_STEMS.has(stem)) kind = "b";
  else if (last.patchimChar === "ㄷ" && (D_IRREGULAR_SYLLABLES.has(last.char) || D_IRREGULAR_STEMS.has(stem))) kind = "d";
  else if (last.patchimChar === "ㅅ" && S_IRREGULAR_SYLLABLES.has(last.char)) kind = "s";
  else if (last.patchimChar === "ㅎ" && !H_REGULAR_SYLLABLES.has(last.char)) kind = "h";
  else kind = "consonant";
  return { ...base, kind };
}

function kindBadge(a: StemAnalysis): string {
  switch (a.kind) {
    case "hada": return "Động/Tính từ đuôi 하다";
    case "reu": return "Bất quy tắc '르'";
    case "eu": return "Bất quy tắc 'ㅡ'";
    case "b": return "Bất quy tắc 'ㅂ'";
    case "d": return "Bất quy tắc 'ㄷ'";
    case "s": return "Bất quy tắc 'ㅅ'";
    case "h": return "Bất quy tắc 'ㅎ'";
    case "l": return "Patchim đặc biệt 'ㄹ'";
    case "vowel": return "Không có patchim";
    case "consonant": return `Có patchim '${a.last?.patchimChar}'`;
    default: return "Không nhận diện được";
  }
}

type PredicateType = "verb" | "adj" | "exist";

/** Verb vs adjective vs 있다/없다 — decides 는데/ㄴ데, ㄴ/는다고/다고. */
function predicateType(a: StemAnalysis): PredicateType {
  const last = a.last;
  if (!last) return "verb";
  if (last.char === "있" || last.char === "없") return "exist";
  if (a.kind === "h") return "adj";
  if (ADJECTIVE_STEMS.has(a.stem)) return "adj";
  if (a.kind === "hada") return HADA_ADJECTIVE_PREFIXES.has(a.head.trim()) ? "adj" : "verb";
  if (a.kind === "b") {
    if (ADJECTIVE_B_SUFFIXES.some((s) => a.stem.endsWith(s))) return "adj";
    return B_IRREGULAR_VERB_SYLLABLES.has(last.char) ? "verb" : "adj";
  }
  return "verb";
}

function predicateLabel(t: PredicateType): string {
  return t === "adj" ? "tính từ" : t === "exist" ? "từ đuôi 있다/없다" : "động từ";
}

interface Form {
  text: string;
  explain: string;
}

/** -아/어 base: 가 / 먹어 / 해 / 몰라 / 지어 / 그래 / 들어 / 도와 / 켜 / 돼 */
function aeoForm(a: StemAnalysis): Form & { badge: string } {
  const { stem, head, last } = a;
  const badge = kindBadge(a);
  if (!last) return { text: `${stem}어`, explain: "Gắn đuôi -어", badge };
  const brightSuffix = BRIGHT_VOWELS.has(last.vowelChar) ? "아" : "어";

  switch (a.kind) {
    case "hada":
      return { text: `${head}해`, explain: "Mọi từ kết thúc bằng '하다' đều đổi thẳng '하' → '해'", badge };
    case "reu": {
      const prev = inspectLastSyllable(head)!;
      const v = BRIGHT_VOWELS.has(prev.vowelChar) ? "라" : "러";
      const withL = withJong(prev, "ㄹ");
      return {
        text: `${head.slice(0, -1)}${withL}${v}`,
        explain: `Bỏ 'ㅡ' của '르', thêm 'ㄹ' vào chữ trước ('${prev.char}' → '${withL}') rồi thành '${v}'`,
        badge,
      };
    }
    case "eu": {
      const prev = inspectLastSyllable(head);
      const v = prev && BRIGHT_VOWELS.has(prev.vowelChar) ? "ㅏ" : "ㅓ";
      return {
        text: `${head}${withJung(last, v)}`,
        explain: `Bỏ nguyên âm 'ㅡ' ở '${last.char}' rồi ghép '${v}'`,
        badge,
      };
    }
    case "b": {
      const tail = B_TO_WA_SYLLABLES.has(last.char) ? "와" : "워";
      return {
        text: `${head}${withJong(last, "")}${tail}`,
        explain: `Bỏ patchim 'ㅂ' ở chữ '${last.char}' + thêm '${tail}'`,
        badge,
      };
    }
    case "d": {
      const changed = withJong(last, "ㄹ");
      return {
        text: `${head}${changed}${brightSuffix}`,
        explain: `Đổi patchim 'ㄷ' thành 'ㄹ' ('${last.char}' → '${changed}') + thêm '${brightSuffix}'`,
        badge,
      };
    }
    case "s":
      return {
        text: `${head}${withJong(last, "")}${brightSuffix}`,
        explain: `Bỏ patchim 'ㅅ' ở '${last.char}' rồi thêm '${brightSuffix}' (không rút gọn)`,
        badge,
      };
    case "h": {
      const v = last.vowelChar === "ㅑ" ? "ㅒ" : last.vowelChar === "ㅕ" ? "ㅖ" : "ㅐ";
      const changed = withJung(last, v);
      return {
        text: `${head}${changed}`,
        explain: `Bỏ 'ㅎ', nguyên âm '${last.vowelChar}' + '아/어' gộp thành '${v}' ('${last.char}' → '${changed}')`,
        badge,
      };
    }
    case "vowel": {
      const v = last.vowelChar;
      const contracted = (to: string) => withJung(last, to);
      if (["ㅏ", "ㅓ", "ㅐ", "ㅔ", "ㅕ", "ㅒ", "ㅖ"].includes(v)) {
        return {
          text: stem,
          explain: `Gốc kết thúc bằng '${v}' nên '아/어' rút gọn, không thêm chữ`,
          badge: `Không patchim, nguyên âm '${v}'`,
        };
      }
      const map: Record<string, string> = { "ㅗ": "ㅘ", "ㅜ": "ㅝ", "ㅣ": "ㅕ", "ㅚ": "ㅙ" };
      if (last.char === "푸") {
        return { text: `${head}퍼`, explain: "Ngoại lệ 'ㅜ': '푸' + '어' → '퍼'", badge: "Bất quy tắc 'ㅜ'" };
      }
      if (map[v]) {
        const added = v === "ㅗ" ? "ㅏ" : "ㅓ";
        const changed = contracted(map[v]);
        return {
          text: `${head}${changed}`,
          explain: `'${v}' + '${added}' rút gọn thành '${map[v]}' ('${last.char}' → '${changed}')`,
          badge: `Không patchim, nguyên âm '${v}'`,
        };
      }
      return {
        text: `${stem}어`,
        explain: `Nguyên âm '${v}' không rút gọn → gắn '어'`,
        badge: `Không patchim, nguyên âm '${v}'`,
      };
    }
    default:
      break;
  }
  // consonant & ㄹ stems: regular
  return {
    text: `${stem}${brightSuffix}`,
    explain: `Gắn trực tiếp '${brightSuffix}' sau '${last.char}'`,
    badge: BRIGHT_VOWELS.has(last.vowelChar)
      ? `Nguyên âm sáng '${last.vowelChar}' (ㅏ/ㅗ)`
      : `Nguyên âm '${last.vowelChar}' (không phải ㅏ/ㅗ)`,
  };
}

/** -(으) + ending syllable(s), e.g. ending "면서" → 먹으면서 / 가면서 / 들으면서 / 추우면서 / 살면서 / 사니까. */
function euForm(a: StemAnalysis, ending: string): Form & { highlight: string } {
  const { stem, head, last } = a;
  if (!last) return { text: `${stem}${ending}`, explain: `Gắn '${ending}'`, highlight: ending };
  const first = inspectLastSyllable(ending[0]);
  switch (a.kind) {
    case "hada":
    case "reu":
    case "eu":
    case "vowel":
      return { text: `${stem}${ending}`, explain: `Không patchim → gắn thẳng '${ending}'`, highlight: ending };
    case "l": {
      const drops = first !== null && (["ㄴ", "ㅂ", "ㅅ"].includes(first.initialChar) || first.char === "오");
      if (drops) {
        return {
          text: `${head}${withJong(last, "")}${ending}`,
          explain: `Patchim 'ㄹ' rơi trước ㄴ/ㅂ/ㅅ → '${withJong(last, "")}' + '${ending}'`,
          highlight: ending,
        };
      }
      return { text: `${stem}${ending}`, explain: `Patchim 'ㄹ' → KHÔNG thêm '으', gắn thẳng '${ending}'`, highlight: ending };
    }
    case "b": {
      const changed = `${head}${withJong(last, "")}우`;
      return {
        text: `${changed}${ending}`,
        explain: `Bất quy tắc 'ㅂ': 'ㅂ' → '우' ('${stem}' → '${changed}') + '${ending}'`,
        highlight: ending,
      };
    }
    case "d": {
      const changed = `${head}${withJong(last, "ㄹ")}`;
      return {
        text: `${changed}으${ending}`,
        explain: `Bất quy tắc 'ㄷ': '${stem}' → '${changed}' + '으${ending}'`,
        highlight: `으${ending}`,
      };
    }
    case "s": {
      const changed = `${head}${withJong(last, "")}`;
      return {
        text: `${changed}으${ending}`,
        explain: `Bất quy tắc 'ㅅ': bỏ 'ㅅ' ('${stem}' → '${changed}') + '으${ending}'`,
        highlight: `으${ending}`,
      };
    }
    case "h": {
      const changed = `${head}${withJong(last, "")}`;
      return {
        text: `${changed}${ending}`,
        explain: `Bất quy tắc 'ㅎ': bỏ 'ㅎ' ('${stem}' → '${changed}'), không thêm '으' + '${ending}'`,
        highlight: ending,
      };
    }
    default:
      return {
        text: `${stem}으${ending}`,
        explain: `Có patchim '${last.patchimChar}' → gắn '으${ending}'`,
        highlight: `으${ending}`,
      };
  }
}

/** -(으)ㄴ / -(으)ㄹ modifier: 간 / 먹은 / 산 / 도운 / 들은 / 지은 / 그런 ; 갈 / 먹을 / 살 / 추울 / 들을 */
function adnominalForm(a: StemAnalysis, jong: "ㄴ" | "ㄹ"): Form {
  const { stem, head, last } = a;
  const eu = jong === "ㄴ" ? "은" : "을";
  const woo = makeSyllable(CHO_CHARS.indexOf("ㅇ"), JUNG_CHARS.indexOf("ㅜ"), JONG_CHARS.indexOf(jong));
  if (!last) return { text: `${stem}${eu}`, explain: `Gắn '${eu}'` };
  switch (a.kind) {
    case "hada":
    case "reu":
    case "eu":
    case "vowel": {
      const changed = withJong(last, jong);
      return { text: `${head}${changed}`, explain: `Không patchim → đặt '${jong}' làm patchim dưới '${last.char}' ('${changed}')` };
    }
    case "l":
      return jong === "ㄹ"
        ? { text: stem, explain: "Gốc đã có sẵn patchim 'ㄹ' → giữ nguyên, không thêm '을'" }
        : { text: `${head}${withJong(last, "ㄴ")}`, explain: `Patchim 'ㄹ' rơi, thay bằng 'ㄴ' ('${last.char}' → '${withJong(last, "ㄴ")}')` };
    case "b":
      return {
        text: `${head}${withJong(last, "")}${woo}`,
        explain: `Bất quy tắc 'ㅂ': bỏ 'ㅂ' + '${woo}'`,
      };
    case "d":
      return {
        text: `${head}${withJong(last, "ㄹ")}${eu}`,
        explain: `Bất quy tắc 'ㄷ': 'ㄷ' → 'ㄹ' ('${withJong(last, "ㄹ")}') + '${eu}'`,
      };
    case "s":
      return {
        text: `${head}${withJong(last, "")}${eu}`,
        explain: `Bất quy tắc 'ㅅ': bỏ 'ㅅ' ('${withJong(last, "")}') + '${eu}'`,
      };
    case "h": {
      const changed = withJong(last, jong);
      return { text: `${head}${changed}`, explain: `Bất quy tắc 'ㅎ': bỏ 'ㅎ', đặt '${jong}' làm patchim ('${last.char}' → '${changed}')` };
    }
    default:
      return { text: `${stem}${eu}`, explain: `Có patchim '${last.patchimChar}' → gắn '${eu}'` };
  }
}

/** -는 (verbs / 있다·없다): 가는 / 먹는 / 만드는 (ㄹ rơi) */
function neunForm(a: StemAnalysis): Form {
  if (a.kind === "l" && a.last) {
    return { text: `${a.head}${withJong(a.last, "")}는`, explain: "Patchim 'ㄹ' rơi trước 'ㄴ' rồi gắn '는'" };
  }
  return { text: `${a.stem}는`, explain: "Gắn thẳng '는' (không phụ thuộc patchim)" };
}

/** Plain present -ㄴ/는다 (verbs): 간다 / 먹는다 / 산다 */
function plainPresentForm(a: StemAnalysis): Form {
  const { stem, head, last } = a;
  if (!last) return { text: `${stem}는다`, explain: "Gắn '는다'" };
  if (["hada", "reu", "eu", "vowel"].includes(a.kind)) {
    return { text: `${head}${withJong(last, "ㄴ")}다`, explain: `Không patchim → thêm patchim 'ㄴ' + '다'` };
  }
  if (a.kind === "l") {
    return { text: `${head}${withJong(last, "ㄴ")}다`, explain: "Patchim 'ㄹ' rơi, thay bằng 'ㄴ' + '다'" };
  }
  return { text: `${stem}는다`, explain: `Có patchim '${last.patchimChar}' → gắn '는다'` };
}

// ---------------------------------------------------------------------------
// Pattern dispatcher
// ---------------------------------------------------------------------------

/** Pattern ids whose sandbox input must be a verb/adjective in dictionary form (…다). */
const PREDICATE_PATTERNS = new Set([
  "g-t1-02", "g-t1-04", "g-t1-05", "g-t1-06", "g-t1-07", "g-t1-08",
  "g-t2-01", "g-t2-02", "g-t2-03", "g-t2-04", "g-t2-05", "g-t2-06",
  "g-t3-02", "g-t3-04", "g-t3-05", "g-t3-06",
]);
const NOUN_PATTERNS = new Set(["g-t1-01", "g-t1-03", "g-t3-01", "g-t3-03"]);

export function isConjugationSupported(baseGrammarId: string): boolean {
  const baseId = baseGrammarId.replace(/-d\d+-\d+$/, "");
  return PREDICATE_PATTERNS.has(baseId) || NOUN_PATTERNS.has(baseId);
}

export function conjugateGrammarPattern(baseGrammarId: string, rawWord: string): ConjugationResult {
  const word = rawWord.trim() || "한국어";
  const baseId = baseGrammarId.replace(/-d\d+-\d+$/, "");
  const a = analyzeStem(word);
  const stem = a.stem;
  const nounInfo = inspectLastSyllable(word);
  const dropDa = `Bỏ '다' ở '${word}' → còn gốc '${stem}'`;

  const finalize = (
    usedStem: string,
    analysisBadge: string,
    step1: string,
    step2: string,
    resultKo: string,
    endingHighlight: string,
    noteVi?: string
  ): ConjugationResult => ({
    inputWord: word,
    stem: usedStem,
    analysisBadge,
    step1,
    step2,
    resultKo,
    endingHighlight,
    resultRomaja: romanizeHangul(resultKo),
    reliable: true,
    ...(noteVi ? { noteVi } : {}),
  });

  const unreliable = (badge: string, noteVi: string): ConjugationResult => ({
    inputWord: word,
    stem,
    analysisBadge: badge,
    step1: `Từ đã nhập: '${word}'`,
    step2: "—",
    resultKo: "",
    endingHighlight: "",
    resultRomaja: "",
    reliable: false,
    noteVi,
  });

  if (!isConjugationSupported(baseId)) {
    return unreliable(
      "Chưa hỗ trợ chia tự động",
      "Mẫu ngữ pháp này chưa hỗ trợ chia tự động trong phòng thử — hãy xem bảng quy tắc và ví dụ bên dưới."
    );
  }
  if (PREDICATE_PATTERNS.has(baseId)) {
    if (!a.last) {
      return unreliable("Không nhận diện được", `Chưa chia được '${word}' — hãy gõ một động từ/tính từ tiếng Hàn (vd: 먹다).`);
    }
    if (!a.endsWithDa) {
      return unreliable(
        "Cần dạng nguyên mẫu …다",
        `'${word}' chưa có đuôi '다' — mẫu này cần động từ/tính từ ở dạng nguyên mẫu (vd: 먹다, 예쁘다) để chia chính xác.`
      );
    }
  }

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
      const c = aeoForm(a);
      return finalize(stem, c.badge, dropDa, `${c.explain}, rồi thêm '요'`, `${c.text}요`, "요");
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
      const c = aeoForm(a);
      const past = attachBatchimToLast(c.text, "ㅆ");
      return finalize(
        stem,
        c.badge,
        `Bỏ '다' → chia dạng -아/어 thành '${c.text}' (${c.explain})`,
        `Gắn patchim quá khứ 'ㅆ' dưới chữ cuối + '어요'`,
        past === c.text ? `${c.text}ㅆ어요` : `${past}어요`,
        "어요"
      );
    }

    // 5. Future -(으)ㄹ 거예요
    case "g-t1-05": {
      const f = adnominalForm(a, "ㄹ");
      return finalize(stem, kindBadge(a), dropDa, `${f.explain} + ' 거예요'`, `${f.text} 거예요`, "거예요");
    }

    // 6. V/A + 아서 / 어서
    case "g-t1-06": {
      const c = aeoForm(a);
      return finalize(
        stem,
        c.badge,
        `Bỏ '다' → chia dạng -아/어 thành '${c.text}' (KHÔNG chia quá khứ!)`,
        `${c.explain}, rồi gắn trực tiếp '서'`,
        `${c.text}서`,
        "서"
      );
    }

    // 7. V + (으)ㄹ 수 있다
    case "g-t1-07": {
      const f = adnominalForm(a, "ㄹ");
      return finalize(stem, kindBadge(a), dropDa, `${f.explain} + ' 수 있어요'`, `${f.text} 수 있어요`, "수 있어요");
    }

    // 8. V + 아/어야 해요
    case "g-t1-08": {
      const c = aeoForm(a);
      return finalize(
        stem,
        c.badge,
        `Bỏ '다' → chia dạng -아/어 thành '${c.text}' (${c.explain})`,
        `Gắn '야 해요' để tạo nghĩa "phải làm gì"`,
        `${c.text}야 해요`,
        "야 해요"
      );
    }

    // 9. V/A + (으)ㄴ/는데
    case "g-t2-01": {
      const type = predicateType(a);
      if (type !== "adj") {
        const f = neunForm(a);
        return finalize(
          stem,
          type === "exist" ? "Đuôi 있다/없다 → gắn '는데'" : "Động từ (hiện tại) → luôn gắn '는데'",
          `${dropDa} (nhận diện: ${predicateLabel(type)})`,
          `${f.explain} + '데'`,
          `${f.text}데`,
          "는데"
        );
      }
      const f = adnominalForm(a, "ㄴ");
      const suffixed = `${f.text}데`;
      const highlight = suffixed.endsWith("은데") ? "은데" : "데";
      return finalize(
        stem,
        `Tính từ · ${kindBadge(a)}`,
        `${dropDa} (nhận diện: tính từ)`,
        `Tính từ → -(으)ㄴ데: ${f.explain} + '데'`,
        suffixed,
        highlight
      );
    }

    // 10. V + (으)려면
    case "g-t2-02": {
      const f = euForm(a, "려면");
      return finalize(stem, kindBadge(a), dropDa, `${f.explain} (nghĩa: "nếu muốn...")`, f.text, f.highlight);
    }

    // 11. V + (으)ㄴ 적이 있다
    case "g-t2-03": {
      const f = adnominalForm(a, "ㄴ");
      return finalize(stem, kindBadge(a), dropDa, `${f.explain} + ' 적이 있어요'`, `${f.text} 적이 있어요`, "적이 있어요");
    }

    // 12. V/A + (으)ㄹ 것 같다
    case "g-t2-04": {
      const f = adnominalForm(a, "ㄹ");
      return finalize(
        stem,
        kindBadge(a),
        dropDa,
        `Phỏng đoán: ${f.explain} + ' 것 같아요'`,
        `${f.text} 것 같아요`,
        "것 같아요"
      );
    }

    // 13. V + 게 되다
    case "g-t2-05": {
      return finalize(
        stem,
        "Không phân biệt patchim — siêu dễ!",
        dropDa,
        "Gắn thẳng '게 되었어요' (hoặc rút gọn '게 됐어요')",
        `${stem}게 되었어요`,
        "게 되었어요"
      );
    }

    // 14. V + (으)면서
    case "g-t2-06": {
      const f = euForm(a, "면서");
      return finalize(stem, kindBadge(a), dropDa, `${f.explain} (vừa ... vừa ...)`, f.text, f.highlight);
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
      const type = predicateType(a);
      if (type === "exist") {
        const f = neunForm(a);
        return finalize(stem, "Đuôi 있다/없다 → '는 반면에'", dropDa, `${f.explain} + ' 반면에'`, `${f.text} 반면에`, "반면에");
      }
      const f = adnominalForm(a, "ㄴ");
      return finalize(
        stem,
        kindBadge(a),
        `${dropDa} (nhận diện: ${predicateLabel(type)})`,
        `Dạng quá khứ/so sánh biểu đồ -(으)ㄴ 반면에: ${f.explain}`,
        `${f.text} 반면에`,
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
      const f = adnominalForm(a, "ㄹ");
      return finalize(
        stem,
        kindBadge(a),
        dropDa,
        `${f.explain} + ' 뿐만 아니라' (không những... mà còn...)`,
        `${f.text} 뿐만 아니라`,
        "뿐만 아니라"
      );
    }

    // 19. Gián tiếp -ㄴ/는다고 하다 (tính từ: -다고 하다)
    case "g-t3-05": {
      const type = predicateType(a);
      if (type !== "verb") {
        return finalize(
          stem,
          type === "adj" ? "Tính từ → '다고 해요'" : "Đuôi 있다/없다 → '다고 해요'",
          `${dropDa} (nhận diện: ${predicateLabel(type)})`,
          "Tính từ và 있다/없다 gắn thẳng '다고 해요' (không thêm ㄴ/는)",
          `${stem}다고 해요`,
          "다고 해요"
        );
      }
      const f = plainPresentForm(a);
      return finalize(
        stem,
        `Động từ · ${kindBadge(a)}`,
        `${dropDa} (nhận diện: động từ)`,
        `${f.explain} + '고 해요'`,
        `${f.text}고 해요`,
        "다고 해요"
      );
    }

    // 20. V + 기 마련이다
    case "g-t3-06":
    default: {
      return finalize(
        stem,
        "Không phân biệt patchim — gắn thẳng '-기 마련이다'",
        dropDa,
        "Gắn '기 마련이다' để nhấn mạnh quy luật tất yếu",
        `${stem}기 마련이다`,
        "기 마련이다"
      );
    }
  }
}
