// Usage: node scripts/check-reading.mjs
// Checks the reading tab of all 180 lessons (getAllLessons()). Exits 1 on any problem.
//   - at least 90 distinct "core" passages (days without a review label); no core passage repeats
//   - every review label points to an earlier core day that holds exactly the same passage,
//     and its tasks (cloze / next sentence / absent sentence) can be checked against the passage
//   - every core passage: a Korean title, sentences with a Vietnamese translation that join back
//     into the passage, two questions with 4 distinct options, the answer among them, an
//     explanation, and an answer that can be checked in the text (Korean quoted in the answer or
//     explanation must occur in the passage; Korean in a wrong option must not)
//   - level: phase 1 sentences stay short and polite-style, phase 3 uses written -다 style
//   - the click-to-lookup tokens (same matching as src/app/day/[day]/page.tsx) still resolve words,
//     and the passages used by e2e/naver.spec.ts (days 5 and 69) are unchanged
// Needs Node 22.18+ (built-in TypeScript type stripping); no build or dev server required.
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

const curriculum = await import(new URL("../src/data/curriculum.ts", import.meta.url).href);
const scenarios = await import(new URL("../src/data/lesson-scenarios.ts", import.meta.url).href);
const passages = await import(new URL("../src/data/reading-passages.ts", import.meta.url).href);

const MIN_DISTINCT = 90;
const lessons = curriculum.getAllLessons();
const lookup = curriculum.getAllVocabLookup();
const errors = [];
const warnings = [];
const err = (day, msg) => errors.push(`day ${day}: ${msg}`);
const squash = (s) => s.normalize("NFC").replace(/[\s.,?!'"“”‘’()·~…-]/g, "");
const hangul = (s) => s.match(/[가-힣0-9]+(?:\s[가-힣0-9]+)*/g) ?? [];

// ---- core passages and review labels ---------------------------------------------------------
const core = lessons.filter((d) => !d.reading.reviewOfDay);
const firstByText = new Map();
for (const d of core) {
  if (firstByText.has(d.reading.passageKo)) err(d.dayNumber, `same passage as core day ${firstByText.get(d.reading.passageKo)}`);
  else firstByText.set(d.reading.passageKo, d.dayNumber);
}
const distinct = firstByText.size;
if (distinct < MIN_DISTINCT) errors.push(`only ${distinct} distinct core passages (need ${MIN_DISTINCT})`);
const titles = new Map();
for (const d of core) {
  const prev = titles.get(d.reading.titleKo);
  if (prev && !d.reading.titleKo.startsWith("날씨와 계절") && d.reading.passageKo !== lessons[prev - 1].reading.passageKo) warnings.push(`title “${d.reading.titleKo}” used on days ${prev} and ${d.dayNumber}`);
  titles.set(d.reading.titleKo, prev ?? d.dayNumber);
}

// Scenario base passages, used to recognise the tasks of a review visit.
const baseScenarios = [1, 2, 3].flatMap((p) => scenarios.LESSON_SCENARIOS[p]);
const byText = new Map(baseScenarios.map((s) => [s.readingSentences.map((x) => x.ko).join(" "), s]));

const kinds = { cloze: 0, next: 0, absent: 0, detail: 0, own: 0 };
let reviews = 0;
for (const d of lessons) {
  const r = d.reading;
  if (!r.reviewOfDay) continue;
  reviews++;
  const src = lessons[r.reviewOfDay - 1];
  if (!src || r.reviewOfDay >= d.dayNumber) { err(d.dayNumber, `reviewOfDay ${r.reviewOfDay} is not an earlier day`); continue; }
  if (src.reading.reviewOfDay) err(d.dayNumber, `reviewOfDay ${r.reviewOfDay} is itself a review`);
  if (src.reading.passageKo !== r.passageKo) err(d.dayNumber, `reviewOfDay ${r.reviewOfDay} holds a different passage`);
  if (src.reading.titleKo !== r.titleKo) err(d.dayNumber, `title differs from day ${r.reviewOfDay}`);
  if (r.questions.length < 2) err(d.dayNumber, "review has fewer than 2 questions");
  for (const q of r.questions) {
    if (!q.options.includes(q.answer) || new Set(q.options).size !== q.options.length || !q.explanationVi) err(d.dayNumber, `bad options: ${q.prompt}`);
    if (q.prompt.startsWith("Điền từ")) {
      kinds.cloze++;
      const blank = q.prompt.slice(q.prompt.indexOf("“") + 1, q.prompt.lastIndexOf("”"));
      if (!r.sentences.some((s) => s.ko === blank.split("(     )").join(q.answer))) err(d.dayNumber, `cloze does not rebuild a sentence: ${blank}`);
      for (const o of q.options) if (o !== q.answer && r.sentences.some((s) => s.ko.includes(o))) err(d.dayNumber, `cloze distractor occurs in passage: ${o}`);
    } else if (q.prompt.startsWith("Trong đoạn đọc, câu nào đứng ngay sau")) {
      kinds.next++;
      const k = +q.prompt.match(/câu (\d+) “/)[1] - 1;
      if (r.sentences[k + 1]?.ko !== q.answer) err(d.dayNumber, "wrong next sentence");
      if (!q.options.every((o) => r.sentences.some((s) => s.ko === o))) err(d.dayNumber, "next-sentence option not in passage");
    } else if (q.prompt.startsWith("Câu nào KHÔNG")) {
      kinds.absent++;
      if (r.passageKo.includes(q.answer)) err(d.dayNumber, "absent answer is in passage");
      if (!q.options.filter((o) => o !== q.answer).every((o) => r.sentences.some((s) => s.ko === o))) err(d.dayNumber, "absent distractor not in passage");
    } else kinds[q === r.questions[0] ? "detail" : "own"]++;
  }
  // Authored/generated tasks must differ from earlier visits of the same passage (the passage's
  // own two questions are reused by design, one per visit).
  const sig = r.questions.slice(0, 2).map((q) => q.prompt + "|" + q.answer);
  for (const o of lessons.filter((x) => x.dayNumber < d.dayNumber && x.reading.reviewOfDay && x.reading.passageKo === r.passageKo)) {
    for (const q of o.reading.questions.slice(0, 2)) if (sig.includes(q.prompt + "|" + q.answer)) err(d.dayNumber, `repeats a task of day ${o.dayNumber}: ${q.prompt.slice(0, 50)}`);
  }
}

// ---- core passage quality --------------------------------------------------------------------
const koStyleEnd = { 1: /(요|니다|요\?|까\?)[.?!]?$/, 3: /다\.$/ };
const sentenceLen = { 1: 60, 2: 90, 3: 110 };
for (const d of core) {
  const r = d.reading;
  const day = d.dayNumber;
  const fresh = !byText.has(r.passageKo);
  // Weather days (weather-practice.ts) have their own short passages; report, do not fail.
  const weather = r.titleKo.startsWith("날씨와 계절");
  const note = (msg) => (weather ? warnings.push(`day ${day} (weather): ${msg}`) : err(day, msg));
  if (!r.titleKo?.trim()) err(day, "empty title");
  if (r.sentences.map((s) => s.ko).join(" ") !== r.passageKo) err(day, "sentences do not join into passageKo");
  if (r.sentences.map((s) => s.vi).join(" ") !== r.translationVi) err(day, "translation does not match sentences");
  if (r.sentences.length < 4 || r.sentences.length > 6) note(`${r.sentences.length} sentences`);
  for (const [i, s] of r.sentences.entries()) {
    if (!s.vi.trim() || s.vi.trim() === s.ko) err(day, `sentence ${i + 1} has no translation`);
    if (!/[.?!]$/.test(s.ko)) err(day, `sentence ${i + 1} has no end mark`);
    if (/(.)\1{3,}|\s{2,}| [.,?!]/.test(s.ko)) err(day, `sentence ${i + 1} has odd spacing`);
    if (s.ko.length > sentenceLen[d.phase]) warnings.push(`day ${day} sentence ${i + 1} is ${s.ko.length} characters long`);
    if (fresh && koStyleEnd[d.phase] && !koStyleEnd[d.phase].test(s.ko)) err(day, `sentence ${i + 1} is not in the phase ${d.phase} style: ${s.ko}`);
  }
  const qs = r.questions;
  if (qs.length !== 2) note(`${qs.length} questions instead of 2`);
  const text = squash(r.passageKo);
  for (const q of qs) {
    const where = `“${q.prompt.slice(0, 40)}”`;
    if (new Set(q.options).size !== 4 || !q.options.includes(q.answer)) err(day, `options of ${where}`);
    if (!q.explanationVi?.trim()) err(day, `no explanation for ${where}`);
    if (!fresh) continue;
    // Korean quoted in the answer's parentheses must be in the passage; wrong options must not quote the passage.
    const quoted = (s) => [...s.matchAll(/\(([^)]*[가-힣][^)]*)\)/g)].flatMap((m) => hangul(m[1]));
    for (const k of quoted(q.answer)) if (!text.includes(squash(k))) err(day, `answer of ${where} quotes “${k}” which is not in the passage`);
    for (const o of q.options.filter((x) => x !== q.answer)) for (const k of quoted(o)) if (text.includes(squash(k))) err(day, `wrong option of ${where} quotes passage text “${k}”`);
    // Fragments quoted in the explanation ('...') must be in the passage.
    for (const m of q.explanationVi.matchAll(/'([^']*[가-힣][^']*)'/g)) {
      for (const piece of m[1].split(/\s*(?:\.\.\.|…)\s*/).filter((p) => /[가-힣]/.test(p))) {
        if (!text.includes(squash(piece))) err(day, `explanation of ${where} quotes “${piece}” which is not in the passage`);
      }
    }
    if (!/[가-힣]/.test(q.explanationVi) && !/\d/.test(q.answer) && !d.reading.titleKo.startsWith("날씨와 계절")) warnings.push(`day ${day}: explanation of ${where} quotes nothing from the passage`);
    if (q.options.some((o) => o.trim() === "")) err(day, `empty option in ${where}`);
  }
  if (qs[0] && qs[1] && qs[0].prompt === qs[1].prompt) err(day, "two identical questions");
}
// No leftover generated filler sentence anywhere.
for (const d of lessons) {
  if (/기존 연구는|에 대한 발표는 다음 주로|에 대해 이야기해요\.$/.test(d.reading.passageKo)) err(d.dayNumber, "generated filler sentence in passage");
}

// ---- new passages must match the day's scenario ------------------------------------------------
for (const d of lessons) {
  const scenario = baseScenarios[(d.phase - 1) * 10 + ((d.dayNumber - 1) % 10)];
  const fresh = passages.newReadingPassage(scenario.id, d.dayNumber);
  if (fresh && d.reading.passageKo !== fresh.sentences.map((s) => s.ko).join(" ")) err(d.dayNumber, "new passage not used");
  if (fresh && d.reading.reviewOfDay) err(d.dayNumber, "new passage is labelled as a review");
}

// ---- click-to-lookup (same rules as src/app/day/[day]/page.tsx) ---------------------------------
const validSuffix =
  /^(?:은|는|이|가|을|를|에|에서|에게|한테|께|께서|으로|로|와|과|하고|도|만|까지|부터|처럼|보다|마다|이나|나|의|들|들이|들은|들을|들의|들도|들에|들과|들에게|이에요|예요|입니다|입니까|이었어요|였어요|이라서|이라고|라고|이시고|뿐만|에도|에는|에서는|에서도|에서부터|으로도|으로는|으로의|까지도|부터는|만은|만을|만이|만큼|밖에|뿐|에만|님|님이|분께서|해요|했어요|하는|하기|하면|해서|하게|하고|해야|하지|했다|한다|하러|하기로|하기가|하니까|합니다|했는데|했는데도|했기|한다|된다|되는|되면서|되어|되었다|됐어요|해졌어요|해지기|이다)$/;
function lookupTokens(passage) {
  const matched = new Map();
  for (const token of new Set(passage.split(/\s+/))) {
    const clean = token.replace(/[.,?!'"()]/g, "");
    if (clean === "마련이다") continue;
    let word = lookup.get(clean);
    for (let end = clean.length - 1; end >= 2 && !word; end--) {
      if (!validSuffix.test(clean.slice(end))) continue;
      word = lookup.get(clean.slice(0, end));
    }
    if (word) matched.set(token, word.korean);
  }
  return matched;
}
let coverageSum = 0, coverageMin = 1, coverageDay = 0;
const lowCoverage = [];
for (const d of core) {
  const tokens = [...new Set(d.reading.passageKo.split(/\s+/))].filter((t) => /[가-힣]/.test(t));
  const matched = lookupTokens(d.reading.passageKo);
  const ratio = matched.size / tokens.length;
  coverageSum += ratio;
  if (ratio < coverageMin) { coverageMin = ratio; coverageDay = d.dayNumber; }
  if (matched.size < 3) lowCoverage.push(`day ${d.dayNumber} (${matched.size}/${tokens.length})`);
}
if (lowCoverage.length) errors.push(`fewer than 3 lookup words in the passage of: ${lowCoverage.join(", ")}`);

// e2e/naver.spec.ts looks words up on these days; keep their passages as authored.
for (const [day, token] of [[5, "점심시간에"], [69, "지하철역에서"], [69, "이웃집에"]]) {
  const r = lessons[day - 1].reading;
  if (r.reviewOfDay || !r.passageKo.split(/\s+/).includes(token)) err(day, `naver spec token ${token} missing`);
  if (!lookupTokens(r.passageKo).has(token)) err(day, `naver spec token ${token} no longer maps to a word`);
}

// ---- report ------------------------------------------------------------------------------------
const byPhase = [1, 2, 3].map((p) => core.filter((d) => d.phase === p).length);
console.log(`distinct core passages: ${distinct} (phase 1/2/3: ${byPhase.join("/")}); review days: ${reviews}; new passages authored: ${passages.NEW_READING_PASSAGE_COUNT}`);
console.log(`review tasks: ${JSON.stringify(kinds)}`);
console.log(`lookup coverage of core passages: avg ${(coverageSum / core.length * 100).toFixed(0)}% of words, min ${(coverageMin * 100).toFixed(0)}% (day ${coverageDay})`);
for (const w of warnings.slice(0, 20)) console.warn("! " + w);
if (errors.length) {
  console.error(`✗ ${errors.length} problem(s)`);
  for (const e of errors.slice(0, 40)) console.error("  " + e);
  if (errors.length > 40) console.error(`  … and ${errors.length - 40} more`);
  process.exit(1);
}
console.log("✓ reading checks passed");
