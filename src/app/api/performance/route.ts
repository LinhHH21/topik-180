import { z } from "zod";

const metric = z.object({
  name: z.enum(["LCP", "INP", "CLS"]),
  value: z.number().finite().nonnegative().max(3600000),
}).strict();

export async function POST(request: Request) {
  const result = metric.safeParse(await request.json().catch(() => null));
  if (!result.success) return new Response(null, { status: 400 });
  console.info("web-vital", result.data);
  return new Response(null, { status: 204 });
}
