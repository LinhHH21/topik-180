// Usage: node scripts/check-vocab-days.mjs
// Guards the card-id invariant behind learners' spaced-repetition schedules (see the header of
// src/data/vocab-days.ts for the four layers: DAY_WORDS, VOCAB_SWAPS, VOCAB_RETIRED, NEW_DAY_WORDS).
// Fails (exit 1) unless:
//   1. DAY_WORDS is byte-for-byte the frozen allocation (hash below) — all 2,880 original ids
//      v-dDDD-1..16 keep the word they had when learners first studied them;
//   2. every original id still resolves to that same word — either on a day (lesson.vocab) or, when
//      retired, through getRetiredVocab() — and an id is never both on a day and retired;
//   3. every VOCAB_SWAPS / VOCAB_RETIRED entry names the word its id was frozen with;
//   4. new ids are only v-dDDD-17.. , contiguous, each used once, and carry only brand-new words
//      (a word that is on DAY_WORDS can never come back under a new id: its learners hold the old id);
//   5. every day teaches exactly 16 cards with no repeated word.
// Also prints how many cards sit on another day than their id says, and the off-topic counts.
// Needs Node 22.18+ (built-in TypeScript type stripping); no build or dev server required.
import { createHash } from "node:crypto";
import { register } from "node:module";

const hooks = `
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const SRC = ${JSON.stringify(new URL("../src/", import.meta.url).href)};
export async function resolve(specifier, context, next) {
  let spec = specifier.startsWith("@/") ? SRC + specifier.slice(2) : specifier;
  if ((spec.startsWith(".") || spec.startsWith("file:")) && context.parentURL?.startsWith("file:")) {
    const base = spec.startsWith("file:") ? fileURLToPath(spec) : path.resolve(path.dirname(fileURLToPath(context.parentURL)), spec);
    for (const ext of [".ts", ".tsx", "/index.ts", ""]) {
      if (existsSync(base + ext) && (ext || path.extname(base))) {
        const attrs = base.endsWith(".json") ? { importAttributes: { type: "json" } } : {};
        return next(pathToFileURL(base + ext).href, { ...context, ...attrs });
      }
    }
  }
  return next(spec, context);
}
export async function load(url, context, next) {
  if (url.endsWith(".json")) return next(url, { ...context, importAttributes: { type: "json" } });
  return next(url, context);
}
`;
register("data:text/javascript," + encodeURIComponent(hooks), import.meta.url);

// sha256 of DAY_WORDS.join("\n"), taken from commit bfb7f1a. Change it only if learners' ids change.
const FROZEN_DAY_WORDS_SHA256 = "015cbccf1f4600249b1408475aa29cc35e9b510f77b964fc4da4cddbccf2a992";

const data = new URL("../src/data/", import.meta.url).href;
const { getAllLessons, getRetiredVocab } = await import(data + "curriculum.ts");
const { DAY_WORDS, VOCAB_SWAPS, VOCAB_RETIRED, NEW_DAY_WORDS } = await import(data + "vocab-days.ts");
const { VOCAB_BANK } = await import(data + "vocab-bank.ts");
const bankWord = new Map(VOCAB_BANK.map((v) => [v.korean, v]));
const topicalBanks = [
  ...(await import(data + "vocab-bank-topical.ts")).TOPICAL_VOCAB_BANK,
  ...(await import(data + "vocab-bank-topical-p2.ts")).TOPICAL_VOCAB_BANK_P2,
  ...(await import(data + "vocab-bank-topical-p3.ts")).TOPICAL_VOCAB_BANK_P3,
];

const errors = [];
const fail = (message) => errors.push(message);
const phaseOf = (day) => (day <= 60 ? 1 : day <= 120 ? 2 : 3);
const cardId = (day, k) => `v-d${String(day).padStart(3, "0")}-${k}`;

// 1. the frozen allocation
const hash = createHash("sha256").update(DAY_WORDS.join("\n")).digest("hex");
if (hash !== FROZEN_DAY_WORDS_SHA256) fail("DAY_WORDS differs from the frozen allocation (hash " + hash.slice(0, 12) + "…): an edit gives a learner's old card a different word");
if (DAY_WORDS.length !== 180) fail(`DAY_WORDS has ${DAY_WORDS.length} days, expected 180`);

const frozen = new Map(); // original id -> "word|TOPIK_n"
DAY_WORDS.forEach((line, d) => line.split(" ").forEach((entry, k) => {
  const [word, level = String(phaseOf(d + 1))] = entry.split(":");
  frozen.set(cardId(d + 1, k + 1), { word, key: word + "|TOPIK_" + level });
}));
if (frozen.size !== 2880) fail(`DAY_WORDS holds ${frozen.size} cards, expected 2880`);

// 2. where every card is now
const lessons = getAllLessons();
const live = new Map(); // id -> { card, day }
for (const lesson of lessons) {
  const words = new Set();
  if (lesson.vocab.length !== 16) fail(`day ${lesson.dayNumber} teaches ${lesson.vocab.length} cards, expected 16`);
  for (const card of lesson.vocab) {
    if (live.has(card.id)) fail(`${card.id} appears on two days`);
    live.set(card.id, { card, day: lesson.dayNumber });
    if (words.has(card.korean)) fail(`day ${lesson.dayNumber} repeats ${card.korean}`);
    words.add(card.korean);
  }
}
const retired = new Map(getRetiredVocab().map((card) => [card.id, card]));
let onOtherDay = 0;
for (const [id, { key }] of frozen) {
  const now = live.get(id)?.card ?? retired.get(id);
  if (!now) { fail(`${id} (${key}) is neither on a day nor retired: learners' reviews of it would vanish`); continue; }
  if (now.korean + "|" + now.level !== key) fail(`${id} was ${key} and now teaches ${now.korean}|${now.level}`);
  if (live.has(id) && retired.has(id)) fail(`${id} is both on a day and retired`);
  if (live.has(id) && live.get(id).day !== Number(id.slice(3, 6))) onOtherDay++;
}

// 3. swaps and retirements name the frozen word
const checkNamed = (list, label) => {
  for (const card of list) {
    const [id, word] = card.split(" ");
    if (frozen.get(id)?.word !== word) fail(`${label}: ${card} — id ${id} was frozen with ${frozen.get(id)?.word ?? "no word"}`);
  }
};
for (const pair of VOCAB_SWAPS) {
  if (pair.length !== 2) fail("VOCAB_SWAPS entry is not a pair: " + pair.join(" / "));
  checkNamed(pair, "VOCAB_SWAPS");
}
checkNamed(VOCAB_RETIRED, "VOCAB_RETIRED");
if (new Set(VOCAB_RETIRED.map((card) => card.split(" ")[0])).size !== VOCAB_RETIRED.length) fail("VOCAB_RETIRED lists an id twice");
for (const card of VOCAB_RETIRED) if (live.has(card.split(" ")[0])) fail(`retired ${card} is still taught on day ${live.get(card.split(" ")[0]).day}`);

// 4. new ids carry new words only
const frozenWords = new Set([...frozen.values()].map((c) => c.word));
const newIds = new Set();
let newCards = 0;
for (const [dayText, line] of Object.entries(NEW_DAY_WORDS)) {
  const day = Number(dayText);
  line.split(" ").forEach((entry, k) => {
    const [word] = entry.split(":");
    const id = cardId(day, 17 + k);
    newCards++;
    if (frozen.has(id)) fail(`${id} reuses an original id`);
    if (newIds.has(id)) fail(`${id} is listed twice`);
    newIds.add(id);
    if (frozenWords.has(word)) fail(`new card ${id} teaches ${word}, which already has an original id`);
    if (live.get(id)?.card.korean !== word) fail(`new card ${id} (${word}) is missing from day ${day} (not in the vocabulary bank?)`);
  });
}
for (const [id] of live) if (!frozen.has(id) && !newIds.has(id)) fail(`${id} is on a day but is neither an original nor a listed new card`);
if (new Set([...newIds].map((id) => live.get(id)?.card.korean)).size !== newIds.size) fail("two new cards teach the same word");
if (newCards !== VOCAB_RETIRED.length) console.warn(`note: ${newCards} new cards vs ${VOCAB_RETIRED.length} retired (days must still total 16 cards)`);

// every topical-bank entry must be a new card, and must not shadow a word that has an original id
const newWords = new Set([...newIds].map((id) => live.get(id)?.card.korean));
for (const seed of topicalBanks) {
  if (frozenWords.has(seed.korean)) fail(`vocab-bank-topical*: ${seed.korean} already has an original id and would replace its text`);
  else if (bankWord.get(seed.korean)?.exampleKo !== seed.exampleKo) fail(`vocab-bank-topical*: ${seed.korean} is shadowed by an earlier entry of the same word in the bank`);
  else if (!newWords.has(seed.korean)) fail(`vocab-bank-topical*: ${seed.korean} is not taught by any new card`);
}

let offTopic = 0;
let heavyDays = 0;
for (const lesson of lessons) {
  const off = lesson.vocab.filter((card) => card.supplemental).length;
  offTopic += off;
  if (off >= 8) heavyDays++;
}

if (errors.length) {
  console.error(`check-vocab-days: ${errors.length} lỗi`);
  for (const line of errors.slice(0, 40)) console.error("  ✗ " + line);
  if (errors.length > 40) console.error(`  … và ${errors.length - 40} lỗi khác`);
  process.exit(1);
}
console.log(
  `check-vocab-days: cả ${frozen.size} mã thẻ gốc vẫn trỏ đúng từ cũ ` +
    `(${live.size - newIds.size} đang học, ${retired.size} đã rút khỏi lịch ngày nhưng vẫn tra được; ` +
    `${VOCAB_SWAPS.length} cặp đổi ngày, ${onOtherDay} thẻ học ở ngày khác mã; ${newIds.size} thẻ mới).`,
);
console.log(`  mỗi ngày 16 thẻ; thẻ lệch chủ đề: ${offTopic}; số ngày có từ 8/16 thẻ lệch chủ đề trở lên: ${heavyDays}.`);
