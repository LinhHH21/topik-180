import { getLessonByDay, getVocabIndex } from "@/data/curriculum";
import type { VocabItem } from "@/types/curriculum";
import { GRAMMAR_BANK } from "@/data/grammar-bank";
import { z } from "zod";

const selection = z.union([
  z.object({ grammarId: z.string().max(60) }),
  z.object({ day: z.number().int().min(1).max(180) }),
  z.object({ ids: z.array(z.string().regex(/^v-d\d{3}-\d+$/)).max(3000) }),
]);

let index: Map<string, VocabItem> | undefined;

export async function POST(request: Request) {
  const input = selection.safeParse(await request.json().catch(() => null));
  if (!input.success) return new Response(null, { status: 400 });
  if ("grammarId" in input.data) {
    const { grammarId } = input.data;
    const seed = GRAMMAR_BANK.find(g => g.id === grammarId);
    if (!seed) return new Response(null, { status: 404 });
    return Response.json({ pattern: seed.pattern, meaningVi: seed.meaningVi,
      examples: seed.examples.map(({ ko, vi, highlight }) => ({ ko, vi, highlight })), drills: seed.drills.slice(0, 1) });
  }
  if ("day" in input.data) return Response.json(getLessonByDay(input.data.day).vocab);
  // Includes retired cards: a learner may still hold a schedule on an id no day teaches any more.
  const words = index ??= getVocabIndex();
  return Response.json(input.data.ids.map(id => words.get(id)).filter(Boolean));
}
