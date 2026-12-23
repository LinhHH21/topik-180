// Regression table for src/lib/korean-conjugator.ts (grammar sandbox in GrammarLessonSection).
//
// Run:  node scripts/test-conjugator.mjs
//
// Needs Node >= 22.18 / 23.6 (built-in TypeScript type stripping + module.registerHooks).
// Exits with code 1 when any case fails.
import { registerHooks } from "node:module";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(ROOT, "src");

// Resolve the "@/..." alias and extensionless .ts imports used by the app code.
registerHooks({
  resolve(specifier, context, nextResolve) {
    let target = null;
    if (specifier.startsWith("@/")) target = path.join(SRC, specifier.slice(2));
    else if (specifier.startsWith(".") && context.parentURL?.startsWith("file:")) {
      target = path.resolve(path.dirname(fileURLToPath(context.parentURL)), specifier);
    }
    if (target && !path.extname(target)) {
      for (const ext of [".ts", ".tsx", "/index.ts"]) {
        if (existsSync(target + ext)) return nextResolve(pathToFileURL(target + ext).href, context);
      }
    }
    if (target) return nextResolve(pathToFileURL(target).href, context);
    return nextResolve(specifier, context);
  },
});
// Silence "module type not specified" / type-stripping notices; they are not test output.
process.removeAllListeners("warning");

const { conjugateGrammarPattern } = await import("../src/lib/korean-conjugator.ts");
const grammarBank = await import("../src/data/grammar-bank.ts");

// [patternId, input word, expected resultKo]
const ISSUE_113 = [
  ["g-t1-02", "모르다", "몰라요"], ["g-t1-02", "부르다", "불러요"], ["g-t1-02", "빠르다", "빨라요"],
  ["g-t1-04", "모르다", "몰랐어요"],
  ["g-t1-02", "짓다", "지어요"], ["g-t1-02", "그렇다", "그래요"], ["g-t1-02", "빨갛다", "빨개요"],
  ["g-t1-02", "귀엽다", "귀여워요"],
  ["g-t1-02", "켜다", "켜요"],
  ["g-t1-05", "듣다", "들을 거예요"], ["g-t2-02", "듣다", "들으려면"], ["g-t1-05", "어렵다", "어려울 거예요"],
  ["g-t2-04", "춥다", "추울 것 같아요"], ["g-t2-03", "돕다", "도운 적이 있어요"],
  ["g-t2-01", "어렵다", "어려운데"], ["g-t2-01", "예쁘다", "예쁜데"],
  ["g-t3-05", "살다", "산다고 해요"], ["g-t3-02", "살다", "산 반면에"],
];

const IRREGULARS = [
  // -아/어요: 르
  ["g-t1-02", "다르다", "달라요"], ["g-t1-02", "고르다", "골라요"], ["g-t1-02", "서두르다", "서둘러요"],
  ["g-t1-02", "자르다", "잘라요"], ["g-t1-02", "흐르다", "흘러요"],
  ["g-t1-02", "따르다", "따라요"], ["g-t1-02", "들르다", "들러요"], ["g-t1-02", "치르다", "치러요"],
  // ㅡ
  ["g-t1-02", "쓰다", "써요"], ["g-t1-02", "아프다", "아파요"], ["g-t1-02", "크다", "커요"], ["g-t1-02", "예쁘다", "예뻐요"],
  // ㅅ
  ["g-t1-02", "낫다", "나아요"], ["g-t1-02", "붓다", "부어요"], ["g-t1-02", "잇다", "이어요"],
  ["g-t1-02", "웃다", "웃어요"], ["g-t1-02", "씻다", "씻어요"], ["g-t1-02", "벗다", "벗어요"],
  // ㅎ
  ["g-t1-02", "어떻다", "어때요"], ["g-t1-02", "이렇다", "이래요"], ["g-t1-02", "저렇다", "저래요"],
  ["g-t1-02", "노랗다", "노래요"], ["g-t1-02", "파랗다", "파래요"], ["g-t1-02", "하얗다", "하얘요"],
  ["g-t1-02", "좋다", "좋아요"], ["g-t1-02", "놓다", "놓아요"], ["g-t1-02", "넣다", "넣어요"], ["g-t1-02", "낳다", "낳아요"],
  // ㅂ
  ["g-t1-02", "춥다", "추워요"], ["g-t1-02", "덥다", "더워요"], ["g-t1-02", "돕다", "도와요"], ["g-t1-02", "곱다", "고와요"],
  ["g-t1-02", "무섭다", "무서워요"], ["g-t1-02", "즐겁다", "즐거워요"], ["g-t1-02", "눕다", "누워요"],
  ["g-t1-02", "자연스럽다", "자연스러워요"], ["g-t1-02", "외롭다", "외로워요"],
  ["g-t1-02", "입다", "입어요"], ["g-t1-02", "잡다", "잡아요"], ["g-t1-02", "좁다", "좁아요"],
  ["g-t1-02", "씹다", "씹어요"], ["g-t1-02", "뽑다", "뽑아요"],
  // ㄷ
  ["g-t1-02", "듣다", "들어요"], ["g-t1-02", "걷다", "걸어요"], ["g-t1-02", "묻다", "물어요"], ["g-t1-02", "깨닫다", "깨달아요"],
  ["g-t1-02", "받다", "받아요"], ["g-t1-02", "닫다", "닫아요"], ["g-t1-02", "믿다", "믿어요"], ["g-t1-02", "얻다", "얻어요"],
  // vowel contractions
  ["g-t1-02", "펴다", "펴요"], ["g-t1-02", "되다", "돼요"], ["g-t1-02", "주다", "줘요"], ["g-t1-02", "오다", "와요"],
  ["g-t1-02", "배우다", "배워요"], ["g-t1-02", "기다리다", "기다려요"], ["g-t1-02", "보내다", "보내요"],
  ["g-t1-02", "서다", "서요"], ["g-t1-02", "세다", "세요"], ["g-t1-02", "쉬다", "쉬어요"], ["g-t1-02", "푸다", "퍼요"],
  ["g-t1-02", "하다", "해요"], ["g-t1-02", "얇다", "얇아요"], ["g-t1-02", "살다", "살아요"], ["g-t1-02", "맛있다", "맛있어요"],
  // past
  ["g-t1-04", "듣다", "들었어요"], ["g-t1-04", "짓다", "지었어요"], ["g-t1-04", "그렇다", "그랬어요"],
  ["g-t1-04", "빨갛다", "빨갰어요"], ["g-t1-04", "켜다", "켰어요"], ["g-t1-04", "되다", "됐어요"],
  ["g-t1-04", "쉬다", "쉬었어요"], ["g-t1-04", "춥다", "추웠어요"], ["g-t1-04", "쓰다", "썼어요"],
  ["g-t1-04", "부르다", "불렀어요"], ["g-t1-04", "돕다", "도왔어요"],
  // -아서 / -아야 해요
  ["g-t1-06", "모르다", "몰라서"], ["g-t1-06", "춥다", "추워서"], ["g-t1-06", "빨갛다", "빨개서"], ["g-t1-06", "낫다", "나아서"],
  ["g-t1-08", "듣다", "들어야 해요"], ["g-t1-08", "부르다", "불러야 해요"], ["g-t1-08", "켜다", "켜야 해요"],
  // -(으)ㄹ
  ["g-t1-05", "짓다", "지을 거예요"], ["g-t1-05", "모르다", "모를 거예요"], ["g-t1-05", "걷다", "걸을 거예요"],
  ["g-t1-05", "받다", "받을 거예요"], ["g-t1-05", "입다", "입을 거예요"], ["g-t1-05", "그렇다", "그럴 거예요"],
  ["g-t1-05", "살다", "살 거예요"], ["g-t1-05", "돕다", "도울 거예요"],
  ["g-t1-07", "듣다", "들을 수 있어요"], ["g-t1-07", "돕다", "도울 수 있어요"], ["g-t1-07", "짓다", "지을 수 있어요"],
  ["g-t1-07", "놀다", "놀 수 있어요"],
  ["g-t2-04", "덥다", "더울 것 같아요"], ["g-t2-04", "그렇다", "그럴 것 같아요"], ["g-t2-04", "길다", "길 것 같아요"],
  ["g-t2-04", "맛있다", "맛있을 것 같아요"], ["g-t2-04", "빨갛다", "빨갈 것 같아요"],
  ["g-t3-04", "덥다", "더울 뿐만 아니라"], ["g-t3-04", "어렵다", "어려울 뿐만 아니라"], ["g-t3-04", "길다", "길 뿐만 아니라"],
  // -(으)ㄴ
  ["g-t2-03", "듣다", "들은 적이 있어요"], ["g-t2-03", "짓다", "지은 적이 있어요"], ["g-t2-03", "만들다", "만든 적이 있어요"],
  ["g-t2-03", "부르다", "부른 적이 있어요"], ["g-t2-03", "입다", "입은 적이 있어요"], ["g-t2-03", "걷다", "걸은 적이 있어요"],
  ["g-t3-02", "길다", "긴 반면에"], ["g-t3-02", "어렵다", "어려운 반면에"], ["g-t3-02", "맛있다", "맛있는 반면에"],
  ["g-t3-02", "그렇다", "그런 반면에"], ["g-t3-02", "줄다", "준 반면에"],
  // -(으)면서 / -(으)려면
  ["g-t2-06", "돕다", "도우면서"], ["g-t2-06", "살다", "살면서"], ["g-t2-06", "걷다", "걸으면서"],
  ["g-t2-06", "짓다", "지으면서"], ["g-t2-06", "웃다", "웃으면서"], ["g-t2-06", "놀다", "놀면서"],
  ["g-t2-02", "살다", "살려면"], ["g-t2-02", "짓다", "지으려면"], ["g-t2-02", "돕다", "도우려면"],
  ["g-t2-02", "걷다", "걸으려면"], ["g-t2-02", "받다", "받으려면"],
  // -(으)ㄴ/는데: adjectives (in and out of the known list), verbs, 있다/없다
  ["g-t2-01", "만들다", "만드는데"], ["g-t2-01", "살다", "사는데"], ["g-t2-01", "길다", "긴데"], ["g-t2-01", "멀다", "먼데"],
  ["g-t2-01", "그렇다", "그런데"], ["g-t2-01", "하얗다", "하얀데"], ["g-t2-01", "귀엽다", "귀여운데"], ["g-t2-01", "춥다", "추운데"],
  ["g-t2-01", "맛있다", "맛있는데"], ["g-t2-01", "재미없다", "재미없는데"], ["g-t2-01", "있다", "있는데"],
  ["g-t2-01", "먹다", "먹는데"], ["g-t2-01", "듣다", "듣는데"], ["g-t2-01", "돕다", "돕는데"], ["g-t2-01", "짓다", "짓는데"],
  ["g-t2-01", "피곤하다", "피곤한데"], ["g-t2-01", "깨끗하다", "깨끗한데"], ["g-t2-01", "빠르다", "빠른데"],
  ["g-t2-01", "아름답다", "아름다운데"], ["g-t2-01", "자연스럽다", "자연스러운데"], ["g-t2-01", "작다", "작은데"],
  ["g-t2-01", "넓다", "넓은데"], ["g-t2-01", "좁다", "좁은데"], ["g-t2-01", "아프다", "아픈데"],
  // -ㄴ/는다고 하다 (adjectives & 있다/없다: -다고)
  ["g-t3-05", "먹다", "먹는다고 해요"], ["g-t3-05", "만들다", "만든다고 해요"], ["g-t3-05", "놀다", "논다고 해요"],
  ["g-t3-05", "듣다", "듣는다고 해요"], ["g-t3-05", "짓다", "짓는다고 해요"], ["g-t3-05", "돕다", "돕는다고 해요"],
  ["g-t3-05", "모르다", "모른다고 해요"], ["g-t3-05", "좋다", "좋다고 해요"], ["g-t3-05", "예쁘다", "예쁘다고 해요"],
  ["g-t3-05", "어렵다", "어렵다고 해요"], ["g-t3-05", "맛있다", "맛있다고 해요"], ["g-t3-05", "피곤하다", "피곤하다고 해요"],
  // drill-instance ids map back to the base pattern
  ["g-t1-02-d5-1", "가다", "가요"],
];

// Every sandbox chip in src/data/grammar-bank.ts (94 at the time of writing).
const SAMPLE_CHIPS = [
  ["g-t1-01", "학생", "학생이에요"], ["g-t1-01", "친구", "친구예요"], ["g-t1-01", "선생님", "선생님이에요"],
  ["g-t1-01", "커피", "커피예요"], ["g-t1-01", "한국어", "한국어예요"], ["g-t1-01", "책", "책이에요"],
  ["g-t1-02", "가다", "가요"], ["g-t1-02", "먹다", "먹어요"], ["g-t1-02", "보다", "봐요"], ["g-t1-02", "마시다", "마셔요"],
  ["g-t1-02", "공부하다", "공부해요"], ["g-t1-02", "어렵다", "어려워요"],
  ["g-t1-03", "집", "집에 가요 / 있어요"], ["g-t1-03", "학교", "학교에 가요 / 있어요"],
  ["g-t1-03", "도서관", "도서관에서 공부해요 / 먹어요"], ["g-t1-03", "식당", "식당에서 공부해요 / 먹어요"],
  ["g-t1-03", "카페", "카페에서 공부해요 / 먹어요"], ["g-t1-03", "공항", "공항에 가요 / 있어요"],
  ["g-t1-04", "가다", "갔어요"], ["g-t1-04", "먹다", "먹었어요"], ["g-t1-04", "보다", "봤어요"], ["g-t1-04", "사다", "샀어요"],
  ["g-t1-04", "공부하다", "공부했어요"], ["g-t1-04", "마시다", "마셨어요"],
  ["g-t1-05", "가다", "갈 거예요"], ["g-t1-05", "먹다", "먹을 거예요"], ["g-t1-05", "읽다", "읽을 거예요"],
  ["g-t1-05", "공부하다", "공부할 거예요"], ["g-t1-05", "만들다", "만들 거예요"],
  ["g-t1-06", "늦다", "늦어서"], ["g-t1-06", "바쁘다", "바빠서"], ["g-t1-06", "좋다", "좋아서"],
  ["g-t1-06", "맛있다", "맛있어서"], ["g-t1-06", "피곤하다", "피곤해서"],
  ["g-t1-07", "하다", "할 수 있어요"], ["g-t1-07", "읽다", "읽을 수 있어요"], ["g-t1-07", "먹다", "먹을 수 있어요"],
  ["g-t1-07", "만들다", "만들 수 있어요"], ["g-t1-07", "환불하다", "환불할 수 있어요"],
  ["g-t1-08", "공부하다", "공부해야 해요"], ["g-t1-08", "먹다", "먹어야 해요"], ["g-t1-08", "가다", "가야 해요"],
  ["g-t1-08", "일어나다", "일어나야 해요"], ["g-t1-08", "준비하다", "준비해야 해요"],
  ["g-t2-01", "가다", "가는데"], ["g-t2-01", "공부하다", "공부하는데"], ["g-t2-01", "좋다", "좋은데"],
  ["g-t2-01", "바쁘다", "바쁜데"], ["g-t2-01", "비싸다", "비싼데"],
  ["g-t2-02", "가다", "가려면"], ["g-t2-02", "합격하다", "합격하려면"], ["g-t2-02", "먹다", "먹으려면"],
  ["g-t2-02", "읽다", "읽으려면"], ["g-t2-02", "만들다", "만들려면"],
  ["g-t2-03", "가다", "간 적이 있어요"], ["g-t2-03", "먹다", "먹은 적이 있어요"], ["g-t2-03", "살다", "산 적이 있어요"],
  ["g-t2-03", "여행하다", "여행한 적이 있어요"],
  ["g-t2-04", "오다", "올 것 같아요"], ["g-t2-04", "늦다", "늦을 것 같아요"], ["g-t2-04", "합격하다", "합격할 것 같아요"],
  ["g-t2-04", "좋다", "좋을 것 같아요"],
  ["g-t2-05", "알다", "알게 되었어요"], ["g-t2-05", "일하다", "일하게 되었어요"], ["g-t2-05", "살다", "살게 되었어요"],
  ["g-t2-05", "이해하다", "이해하게 되었어요"],
  ["g-t2-06", "마시다", "마시면서"], ["g-t2-06", "보다", "보면서"], ["g-t2-06", "먹다", "먹으면서"], ["g-t2-06", "듣다", "들으면서"],
  ["g-t3-01", "조사 결과", "조사 결과에 따르면"], ["g-t3-01", "최근 통계", "최근 통계에 따르면"],
  ["g-t3-01", "보고서", "보고서에 따르면"], ["g-t3-01", "설문 조사", "설문 조사에 따르면"],
  ["g-t3-02", "증가하다", "증가한 반면에"], ["g-t3-02", "감소하다", "감소한 반면에"], ["g-t3-02", "높다", "높은 반면에"],
  ["g-t3-02", "많다", "많은 반면에"],
  ["g-t3-03", "발달", "발달로 인해"], ["g-t3-03", "변화", "변화로 인해"], ["g-t3-03", "부족", "부족으로 인해"],
  ["g-t3-03", "증가", "증가로 인해"],
  ["g-t3-04", "편리하다", "편리할 뿐만 아니라"], ["g-t3-04", "저렴하다", "저렴할 뿐만 아니라"],
  ["g-t3-04", "좋다", "좋을 뿐만 아니라"], ["g-t3-04", "빠르다", "빠를 뿐만 아니라"],
  ["g-t3-05", "가다", "간다고 해요"], ["g-t3-05", "오다", "온다고 해요"], ["g-t3-05", "먹다", "먹는다고 해요"],
  ["g-t3-05", "공부하다", "공부한다고 해요"],
  ["g-t3-06", "늘다", "늘기 마련이다"], ["g-t3-06", "실수하다", "실수하기 마련이다"],
  ["g-t3-06", "긴장하다", "긴장하기 마련이다"], ["g-t3-06", "성공하다", "성공하기 마련이다"],
];

// Inputs that must NOT produce a conjugation (reliable: false, empty result) instead of garbage.
const UNRELIABLE = [
  ["g-t1-02", "학생"], // noun typed into a verb pattern
  ["g-t2-01", "먹"], // half-typed, no 다 yet
  ["g-t1-05", "hello"], // not Hangul
  ["g-t9-99", "먹다"], // pattern id the conjugator doesn't know
  ["g-t1-27", "가다"], // extended-bank pattern without conjugation rules
];

const groups = { "issue #113": ISSUE_113, irregulars: IRREGULARS, "sample chips": SAMPLE_CHIPS };
const failures = [];
const summary = [];

for (const [name, rows] of Object.entries(groups)) {
  let pass = 0;
  for (const [id, word, expected] of rows) {
    let got;
    try {
      const r = conjugateGrammarPattern(id, word);
      got = r.reliable ? r.resultKo : `<unreliable: ${r.noteVi}>`;
      if (r.reliable && r.endingHighlight && !r.resultKo.includes(r.endingHighlight)) {
        got += ` <highlight "${r.endingHighlight}" not in result>`;
      }
    } catch (e) {
      got = `<threw ${e?.message ?? e}>`;
    }
    if (got === expected) pass++;
    else failures.push(`[${name}] ${id} ${word}: expected ${expected}, got ${got}`);
  }
  summary.push(`${name}: ${pass}/${rows.length}`);
}

{
  let pass = 0;
  for (const [id, word] of UNRELIABLE) {
    try {
      const r = conjugateGrammarPattern(id, word);
      if (!r.reliable && r.resultKo === "" && r.noteVi) pass++;
      else failures.push(`[unreliable] ${id} ${word}: expected no result, got ${JSON.stringify(r.resultKo)}`);
    } catch (e) {
      failures.push(`[unreliable] ${id} ${word}: threw ${e?.message ?? e}`);
    }
  }
  summary.push(`unreliable inputs: ${pass}/${UNRELIABLE.length}`);
}

// Live data: every chip currently in the grammar banks must conjugate (or say "unsupported") without throwing,
// and every chip listed above must still exist in the data.
{
  const bank = Object.values(grammarBank).find(
    (v) => Array.isArray(v) && v.length > 0 && v.every((g) => g && typeof g.id === "string" && "sandboxSamples" in g)
  ) ?? [];
  const seen = new Set();
  let checked = 0;
  for (const g of bank) {
    for (const s of g.sandboxSamples ?? []) {
      checked++;
      seen.add(`${g.id}|${s.word}`);
      try {
        const r = conjugateGrammarPattern(g.id, s.word);
        if (r.reliable && !r.resultKo) failures.push(`[data] ${g.id} ${s.word}: empty result`);
      } catch (e) {
        failures.push(`[data] ${g.id} ${s.word}: threw ${e?.message ?? e}`);
      }
    }
    try {
      conjugateGrammarPattern(g.id, "먹다");
    } catch (e) {
      failures.push(`[data] ${g.id} 먹다: threw ${e?.message ?? e}`);
    }
  }
  for (const [id, word] of SAMPLE_CHIPS) {
    if (!seen.has(`${id}|${word}`)) failures.push(`[data] chip ${id} ${word} listed here but missing from grammar-bank`);
  }
  summary.push(`grammar-bank chips found: ${checked} (patterns: ${bank.length})`);
}

console.log(summary.join("\n"));
if (failures.length) {
  console.error(`\n${failures.length} FAILED:\n  ${failures.join("\n  ")}`);
  process.exit(1);
}
console.log("\nAll conjugator cases passed.");
