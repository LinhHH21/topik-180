import { cpSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const source = dirname(require.resolve("pdfjs-dist/package.json"));
mkdirSync("public/pdfjs", { recursive: true });
for (const name of ["cmaps", "standard_fonts", "wasm"]) cpSync(join(source, name), `public/pdfjs/${name}`, { recursive: true });
cpSync(join(source, "build/pdf.worker.min.mjs"), "public/pdfjs/pdf.worker.min.mjs");
