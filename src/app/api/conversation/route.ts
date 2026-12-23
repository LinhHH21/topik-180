import { z } from "zod";
import { scenes } from "@/lib/conversation";
import { guardApiRequest, readJsonBody } from "@/lib/server/request-guard";

const requestSchema = z.object({
  scene: z
    .int()
    .min(0)
    .max(scenes.length - 1),
  turns: z
    .array(z.string().trim().min(1).max(500))
    .min(2)
    .max(12)
    .refine((turns) => turns.length % 2 === 0),
});
const replySchema = z.object({ ko: z.string().min(1).max(500), vi: z.string().min(1).max(500) });

export async function POST(req: Request) {
  const blocked = guardApiRequest(req, {
    name: "conversation",
    windows: [
      { limit: 20, windowMs: 60_000 },
      { limit: 200, windowMs: 3_600_000 },
    ],
  });
  if (blocked) return blocked;
  const raw = await readJsonBody(req, 32 * 1024);
  if (!raw.ok) return raw.response;
  const parsed = requestSchema.safeParse(raw.data);
  if (!parsed.success) return Response.json({ error: "Lượt thoại không hợp lệ" }, { status: 400 });
  const { scene, turns } = parsed.data;
  const key = process.env.GEMINI_API_KEY;
  if (key) {
    try {
      const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
      const response = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent",
        {
          method: "POST",
          signal: AbortSignal.timeout(12000),
          headers: { "Content-Type": "application/json", "x-goog-api-key": key },
          body: JSON.stringify({
            systemInstruction: {
              parts: [
                {
                  text:
                    "Luyện tiếng Hàn. Đóng vai " +
                    scenes[scene].role +
                    ". Chỉ luyện ngôn ngữ, không tư vấn chuyên môn hay xin thông tin thật. Trả JSON gồm ko là lời đáp ngắn tiếng Hàn có câu hỏi tiếp nối, vi là một gợi ý hoặc sửa lỗi bằng tiếng Việt.",
                },
              ],
            },
            contents: [
              { role: "user", parts: [{ text: "Bắt đầu hội thoại theo tình huống đã chọn." }] },
              ...turns.map((text, i) => ({ role: i % 2 ? "user" : "model", parts: [{ text }] })),
            ],
            generationConfig: { responseMimeType: "application/json", maxOutputTokens: 1000 },
          }),
        },
      );
      if (response.ok) {
        const data = await response.json();
        const reply = replySchema.parse(JSON.parse(data.candidates[0].content.parts[0].text));
        return Response.json(reply);
      }
    } catch {
      /* The client can continue offline. */
    }
  }
  return Response.json({ unavailable: true });
}
