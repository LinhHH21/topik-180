import { getAllLessons, getLessonByDay } from "@/data/curriculum";
import type { VocabItem } from "@/types/curriculum";
import { z } from "zod";

const selection = z.union([
  z.object({ day: z.number().int().min(1).max(180) }),
  z.object({ ids: z.array(z.string().regex(/^v-d\d{3}-\d+$/)).max(3000) }),
]);

let index: Map<string, VocabItem> | undefined;

export async function POST(request: Request) {
  const input = selection.safeParse(await request.json().catch(() => null));
  if (!input.success) return new Response(null, { status: 400 });
  if ("day" in input.data) return Response.json(getLessonByDay(input.data.day).vocab);
  const words = index ??= new Map(getAllLessons().flatMap(l => l.vocab.map(v => [v.id, v] as const)));
  return Response.json(input.data.ids.map(id => words.get(id)).filter(Boolean));
}
