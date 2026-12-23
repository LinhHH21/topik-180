// Consistency checks for the grammar bank and its day schedule.
//   node --no-warnings scripts/check-grammar.mjs   # run checks
//   node --no-warnings scripts/check-grammar.mjs --print   # also print every rendered drill
// Exits 1 when any check fails.
import { register } from "node:module";

// Resolve the app's "@/..." alias, extensionless relative imports and JSON imports
// so the TypeScript data files load under Node's built-in type stripping.
const hooks = `
import { existsSync } from "node:fs";
import { pathToFileURL, fileURLToPath } from "node:url";
import path from "node:path";
const SRC = ${JSON.stringify(new URL("../src/", import.meta.url).href)};
export async function resolve(spec, ctx, next) {
  let s = spec.startsWith("@/") ? SRC + spec.slice(2) : spec;
  if ((s.startsWith(".") || s.startsWith("file:")) && ctx.parentURL) {
    const base = s.startsWith("file:") ? fileURLToPath(s) : path.resolve(path.dirname(fileURLToPath(ctx.parentURL)), s);
    for (const ext of ["", ".ts", ".tsx", "/index.ts"]) {
      if (ext === "" && !path.extname(base)) continue;
      if (existsSync(base + ext)) return next(pathToFileURL(base + ext).href, ctx);
    }
  }
  return next(s, ctx);
}
export async function load(url, ctx, next) {
  if (url.endsWith(".json")) return next(url, { ...ctx, importAttributes: { type: "json" } });
  return next(url, ctx);
}`;
register("data:text/javascript," + encodeURIComponent(hooks), import.meta.url);

const src = (p) => new URL("../src/data/" + p, import.meta.url).href;
const { GRAMMAR_BANK, GRAMMAR_SCHEDULE, GRAMMAR_DUPLICATE_OF } = await import(src("grammar-bank.ts"));
const { getAllLessons } = await import(src("curriculum.ts"));

const print = process.argv.includes("--print");
const errors = [];
const fail = (where, msg) => errors.push(`${where}: ${msg}`);

// ---------- Hangul helpers ----------
const JONG = ["", "ㄱ", "ㄲ", "ㄳ", "ㄴ", "ㄵ", "ㄶ", "ㄷ", "ㄹ", "ㄺ", "ㄻ", "ㄼ", "ㄽ", "ㄾ", "ㄿ", "ㅀ", "ㅁ", "ㅂ", "ㅄ", "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"];
const isSyllable = (ch) => ch >= "가" && ch <= "힣";
function parts(ch) {
  const c = ch.charCodeAt(0) - 0xac00;
  return { cho: Math.floor(c / 588), jung: Math.floor((c % 588) / 28), jong: c % 28 };
}
const withJong = (ch, jong) => String.fromCharCode(ch.charCodeAt(0) - parts(ch).jong + jong);
const JUNG_A = 0, JUNG_O = 8, JUNG_WA = 9; // ㅏ, ㅗ, ㅘ
const HA = "하";
const BLANK = /\(\s*\)|_{3,}/;

/** Put `answer` into `prompt`; returns { text, prev } where prev is the syllable the answer attaches to. */
function render(prompt, answer) {
  if (/[.?!]$/.test(answer)) return null; // whole-sentence option ("Tìm câu ĐÚNG/SAI")
  const dict = prompt.match(/\(([가-힣]+다)\)(\s*→\s*_{3,})?/);
  if (dict) return { text: prompt.replace(dict[0], answer), prev: null, dictForm: dict[1] };
  const m = prompt.match(BLANK);
  if (!m) return null;
  const before = prompt.slice(0, m.index);
  const after = prompt.slice(m.index + m[0].length);
  const prev = before.at(-1);
  if (!prev || !isSyllable(prev)) return { text: before + answer + after, prev: null };
  const head = answer[0];
  // Leading jamo (ㄴ/ㄹ/ㅂ/ㅁ/ㅆ) composes onto the previous syllable.
  const jamo = JONG.indexOf(head);
  if (jamo > 0) {
    const p = parts(prev).jong;
    let composed;
    if (p === 0) composed = withJong(prev, jamo);
    else if (p === 8 && head === "ㄹ") composed = prev; // 만들 + ㄹ까요 → 만들까요
    else if (p === 8 && (head === "ㄴ" || head === "ㅂ")) composed = withJong(prev, jamo); // ㄹ drops
    else return { text: before + answer + after, prev, error: `jamo '${head}' cannot attach to closed syllable '${prev}'` };
    return { text: before.slice(0, -1) + composed + answer.slice(1) + after, prev };
  }
  return { text: before + answer + after, prev };
}

/** Junction rules for an answer attached directly to `prev`. Returns an error string or "". */
function junction(prev, answer) {
  const { jung, jong } = parts(prev);
  const closed = jong !== 0;
  const rieul = jong === 8;
  const a = answer;
  // Particles whose form depends on the final consonant.
  const needsClosed = ["이", "을", "은", "과", "이에요", "이나", "으로", "이랑"];
  const needsOpen = ["가", "를", "와", "예요", "나", "랑"];
  if (needsClosed.includes(a) && !closed) return `'${a}' needs a final consonant but '${prev}' has none`;
  if (needsOpen.includes(a) && closed) return `'${a}' follows a vowel but '${prev}' ends in ${JONG[jong]}`;
  if (a.startsWith("로") && closed && !rieul) return `'${prev}' + '${a}' should be '으로'`;
  // 으-insertion endings.
  if (/^으/.test(a)) {
    if (!closed) return `'으' ending after open syllable '${prev}'`;
    if (rieul) return `'ㄹ' stem '${prev}' takes no '으' ('${a}')`;
  }
  if (/^[을은]./.test(a) && !closed) return `'${a}' needs a final consonant on '${prev}'`;
  if (/^[을은]./.test(a) && rieul) return `'ㄹ' stem '${prev}' takes no '으' ('${a}')`;
  if (/^(면|러|려|니까|세요|셨|시)/.test(a) && closed && !rieul) return `'${prev}' + '${a}' is missing '으'`;
  if (/^(니까|세요|셨|시)/.test(a) && rieul) return `'ㄹ' must drop before '${a}' ('${prev}')`;
  // 아/어 harmony and 하다 contraction.
  if (/^[아어았었]/.test(a)) {
    if (prev === HA) return `'하' + '${a}' should contract to '해…'`;
    if (!closed) return `open syllable '${prev}' should contract with '${a}'`;
    const bright = jung === JUNG_A || jung === JUNG_O || jung === JUNG_WA;
    if (bright && /^[어었]/.test(a)) return `'${prev}' (ㅏ/ㅗ) takes '아', not '${a}'`;
    if (!bright && /^[아았]/.test(a)) return `'${prev}' takes '어', not '${a}'`;
  }
  if (/^[해했]/.test(a) && prev === HA) return `'하' + '${a}' doubles 하/해`;
  if (/^여/.test(a) && prev !== HA) return `'${a}' only follows '하'`;
  return "";
}

const BAD_SEQUENCES = ["하해", "하아", "하어", "요요", "으으", "을을", "는는"];

// Self-test: the rules must reject the drill bugs reported in EXAM-01 and accept correct forms.
for (const [prompt, answer, ok] of [
  ["편리하(    )", "해졌어요", false], ["준비하(    )", "해 두었어요", false], ["넓(    )", "어졌어요", true],
  ["좋(    )", "어졌어요", false], ["좋(    )", "아졌어요", true], ["먹(    )", "러", false], ["먹(    )", "으러", true],
  ["놀(    )", "으러", false], ["놀(    )", "러", true], ["회사원(    )", "이에요", true], ["학교(    )", "이에요", false],
  ["버스(    )", "으로", false], ["지하철(    )", "로", true], ["책(    )", "를", false], ["가(    )", "아요", false],
  ["먹(    )", "ㄹ까요", false], ["확인하(    )", "ㄹ게요", true], ["만들(    )", "을 거예요", false], ["살(    )", "세요", false],
]) {
  const r = render(prompt, answer);
  const passed = !r.error && !junction(r.prev, answer) && !BAD_SEQUENCES.some((b) => r.text.includes(b));
  if (passed !== ok) fail("self-test", `${prompt} + ${answer} should be ${ok ? "accepted" : "rejected"}`);
}

// ---------- 1. Pattern completeness ----------
const ids = new Set();
const drillIds = new Set();
const levels = new Set(["TOPIK_1", "TOPIK_2", "TOPIK_3"]);
let drillCount = 0;
const printed = [];
for (const g of GRAMMAR_BANK) {
  const at = g.id ?? "(missing id)";
  if (ids.has(g.id)) fail(at, "duplicate grammar id");
  ids.add(g.id);
  for (const key of ["id", "pattern", "meaningVi", "quickSummaryVi", "usageNotesVi"]) {
    if (typeof g[key] !== "string" || !g[key].trim()) fail(at, `missing ${key}`);
  }
  if (!levels.has(g.level)) fail(at, `bad level ${g.level}`);
  const cm = g.commonMistake;
  if (!cm?.wrongKo?.trim() || !cm?.rightKo?.trim() || !cm?.whyVi?.trim()) fail(at, "incomplete commonMistake");
  else if (cm.wrongKo === cm.rightKo) fail(at, "wrongKo equals rightKo");
  if (!g.conjugationRules?.length || g.conjugationRules.some((r) => !r.condition || !r.form || !r.example)) fail(at, "incomplete conjugationRules");
  if ((g.examples?.length ?? 0) < 2) fail(at, "needs at least 2 examples");
  for (const [i, ex] of (g.examples ?? []).entries()) {
    if (!ex.ko?.trim() || !ex.vi?.trim()) fail(at, `example ${i + 1} missing ko/vi`);
    if (ex.highlight && !ex.ko.includes(ex.highlight)) fail(at, `example ${i + 1} highlight '${ex.highlight}' not in sentence`);
  }
  // Spaced grammar review needs two distinct cloze contexts (see GrammarReview.tsx).
  const cloze = new Set((g.examples ?? []).filter((e) => e.highlight && e.ko.includes(e.highlight)).map((e) => e.ko));
  if (cloze.size < 2) fail(at, `only ${cloze.size} distinct recall context(s)`);
  if (!g.drills?.length) fail(at, "no drills");

  // ---------- 2. Drills ----------
  for (const d of g.drills ?? []) {
    drillCount++;
    const where = `${at} ${d.id}`;
    if (drillIds.has(d.id)) fail(where, "duplicate drill id");
    drillIds.add(d.id);
    if (!d.prompt?.trim() || !d.explanationVi?.trim()) fail(where, "missing prompt/explanation");
    if (!Array.isArray(d.options) || d.options.length < 2) { fail(where, "needs options"); continue; }
    if (new Set(d.options).size !== d.options.length) fail(where, "duplicate options");
    if (!d.options.includes(d.answer)) fail(where, `answer '${d.answer}' not among options`);
    const r = render(d.prompt, d.answer);
    if (!r) {
      if (!/[.?!]$/.test(d.answer) && !BLANK.test(d.prompt)) fail(where, "prompt has no blank");
      printed.push(`${where}: [chọn câu] ${d.answer}`);
      continue;
    }
    if (r.error) fail(where, r.error);
    if (r.prev) {
      const problem = junction(r.prev, d.answer);
      if (problem) fail(where, problem);
    }
    if (r.dictForm) {
      const stem = r.dictForm.slice(0, -1);
      if (parts(stem[0]).cho !== parts(d.answer[0]).cho) fail(where, `answer '${d.answer}' does not conjugate '${r.dictForm}'`);
    }
    for (const bad of BAD_SEQUENCES) if (r.text.includes(bad)) fail(where, `rendered '${r.text}' contains '${bad}'`);
    // Every other option must render to something different from the answer.
    for (const o of d.options) {
      if (o === d.answer) continue;
      const other = render(d.prompt, o);
      if (other && !other.error && other.text === r.text) fail(where, `option '${o}' renders the same sentence as the answer`);
    }
    printed.push(`${where}: ${r.text}`);
  }
}

// ---------- 3. Schedule ----------
const scheduled = new Map();
for (const phase of [1, 2, 3]) {
  const order = GRAMMAR_SCHEDULE[phase] ?? [];
  if (!order.length) fail(`schedule phase ${phase}`, "empty");
  for (const id of order) {
    const seed = GRAMMAR_BANK.find((g) => g.id === id);
    if (!seed) fail(`schedule phase ${phase}`, `unknown id ${id}`);
    else if (seed.level !== `TOPIK_${phase}`) fail(`schedule phase ${phase}`, `${id} has level ${seed.level}`);
    if (scheduled.has(id)) fail(`schedule phase ${phase}`, `${id} scheduled twice`);
    scheduled.set(id, phase);
    if (GRAMMAR_DUPLICATE_OF[id]) fail(`schedule phase ${phase}`, `${id} is a retired duplicate of ${GRAMMAR_DUPLICATE_OF[id]}`);
  }
}
for (const [dup, canonical] of Object.entries(GRAMMAR_DUPLICATE_OF)) {
  if (!ids.has(dup)) fail(dup, "retired id missing from GRAMMAR_BANK (existing review cards would break)");
  if (!scheduled.has(canonical)) fail(dup, `canonical ${canonical} is not scheduled`);
}
for (const id of ids) {
  if (!scheduled.has(id) && !GRAMMAR_DUPLICATE_OF[id]) fail(id, "never scheduled and not marked as a duplicate");
}

const firstDay = new Map();
const taught = new Map();
const taughtPhase3 = new Map();
const MAX_PER_PHASE3 = 4; // issue #122: no pattern taught more than 4 times over days 121–180
const MAX_OVERALL = 6;
for (const lesson of getAllLessons()) {
  if (lesson.grammar.length !== 2) fail(`day ${lesson.dayNumber}`, `has ${lesson.grammar.length} grammar patterns`);
  if (lesson.grammar[0]?.baseId === lesson.grammar[1]?.baseId) fail(`day ${lesson.dayNumber}`, "same pattern twice");
  for (const g of lesson.grammar) {
    if (!ids.has(g.baseId)) fail(`day ${lesson.dayNumber}`, `unknown grammar ${g.baseId}`);
    if (GRAMMAR_DUPLICATE_OF[g.baseId]) fail(`day ${lesson.dayNumber}`, `teaches retired duplicate ${g.baseId}`);
    if (!firstDay.has(g.baseId)) firstDay.set(g.baseId, lesson.dayNumber);
    taught.set(g.baseId, (taught.get(g.baseId) ?? 0) + 1);
    if (lesson.dayNumber >= 121) taughtPhase3.set(g.baseId, (taughtPhase3.get(g.baseId) ?? 0) + 1);
  }
}
for (const [id, n] of taughtPhase3) if (n > MAX_PER_PHASE3) fail(id, `taught ${n} times in days 121–180 (max ${MAX_PER_PHASE3})`);
for (const [id, n] of taught) if (n > MAX_OVERALL) fail(id, `taught ${n} times over 180 days (max ${MAX_OVERALL})`);
for (const id of scheduled.keys()) if (!firstDay.has(id)) fail(id, "scheduled but never reached in 180 days");

// Ordering: particles on days 1–2 before verb endings; modifiers before patterns built on them.
for (const id of ["g-t1-27", "g-t1-28", "g-t1-09"]) {
  if (!(firstDay.get(id) <= 2)) fail(id, `particle first taught on day ${firstDay.get(id)}, expected day 1–2`);
  if (!(firstDay.get(id) < firstDay.get("g-t1-02"))) fail(id, "particle taught after the first verb ending");
}
const MODIFIER = "g-t1-38";
const USES_MODIFIER = ["g-t1-25", "g-t1-26", "g-t1-37", "g-t2-01", "g-t2-03", "g-t2-04", "g-t2-13", "g-t2-19", "g-t2-24", "g-t2-25", "g-t2-32", "g-t3-02", "g-t3-12"];
if (!(firstDay.get(MODIFIER) < 14)) fail(MODIFIER, `modifiers first taught on day ${firstDay.get(MODIFIER)}, expected before day 14`);
for (const id of USES_MODIFIER) {
  if (!(firstDay.get(MODIFIER) < firstDay.get(id))) fail(id, `uses noun modifiers but is taught on day ${firstDay.get(id)} (modifiers: day ${firstDay.get(MODIFIER)})`);
}

// ---------- Report ----------
if (print) console.log(printed.join("\n") + "\n");
const counts = [...taught.values()];
console.log(`Grammar patterns: ${GRAMMAR_BANK.length} (${scheduled.size} scheduled, ${Object.keys(GRAMMAR_DUPLICATE_OF).length} retired duplicates kept for review)`);
console.log(`Scheduled per phase: ${[1, 2, 3].map((p) => GRAMMAR_SCHEDULE[p].length).join(" / ")}; drills checked: ${drillCount}`);
console.log(`Times each pattern is taught over 180 days: min ${Math.min(...counts)}, max ${Math.max(...counts)}`);
const counts3 = [...taughtPhase3.values()];
console.log(`Days 121–180: ${taughtPhase3.size} patterns, each taught min ${Math.min(...counts3)}, max ${Math.max(...counts3)} times (limit ${MAX_PER_PHASE3})`);
console.log(`First day: 은/는 ${firstDay.get("g-t1-27")}, 이/가 ${firstDay.get("g-t1-28")}, 을/를 ${firstDay.get("g-t1-09")}, -아/어요 ${firstDay.get("g-t1-02")}, modifiers ${firstDay.get(MODIFIER)}`);
if (errors.length) {
  console.error(`\n${errors.length} problem(s):\n` + errors.map((e) => "  ✗ " + e).join("\n"));
  process.exit(1);
}
console.log("✓ All grammar checks passed.");
