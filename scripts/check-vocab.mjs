// Usage: node scripts/check-vocab.mjs
// Fails (exit 1) when a vocab card in getAllLessons() has an empty exampleVi,
// an exampleVi cut off with "..." / "…", or an exampleKo that is only the word itself.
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

const { getAllLessons } = await import(new URL("../src/data/curriculum.ts", import.meta.url).href);

const problems = { emptyVi: [], truncatedVi: [], wordOnlyKo: [] };
let cards = 0;
for (const lesson of getAllLessons()) {
  for (const v of lesson.vocab) {
    cards++;
    const where = `day ${lesson.dayNumber} ${v.id} ${v.korean}`;
    const vi = (v.exampleVi ?? "").trim();
    const ko = (v.exampleKo ?? "").trim().replace(/[.?!。]+$/, "");
    if (!vi) problems.emptyVi.push(where);
    else if (/(\.\.\.|…)$/.test(vi)) problems.truncatedVi.push(`${where}: ${vi}`);
    if (!ko || ko === v.korean) problems.wordOnlyKo.push(`${where}: ${v.exampleKo}`);
  }
}

const labels = {
  emptyVi: "exampleVi rỗng",
  truncatedVi: "exampleVi kết thúc bằng ...",
  wordOnlyKo: "exampleKo chỉ là chính từ đó",
};
let failed = 0;
for (const [key, list] of Object.entries(problems)) {
  if (!list.length) continue;
  failed += list.length;
  console.error(`✗ ${labels[key]}: ${list.length}`);
  for (const line of list.slice(0, 20)) console.error("  " + line);
  if (list.length > 20) console.error(`  … và ${list.length - 20} thẻ khác`);
}
if (failed) {
  console.error(`check-vocab: ${failed} lỗi trên ${cards} thẻ.`);
  process.exit(1);
}
console.log(`check-vocab: ${cards} thẻ đều có ví dụ và bản dịch hợp lệ.`);
