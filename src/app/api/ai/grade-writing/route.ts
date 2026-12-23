import { z } from "zod";
import { NextResponse } from "next/server";
import type { WritingGradeResult, WritingPrompt } from "@/types/curriculum";
import { TOPIK2_WRITING_PROMPTS } from "@/data/writing-prompts";
import { invalidWriting, localRubricGrade, MAX_WRITING_CHARS } from "@/lib/writing-check";
import { guardApiRequest, readJsonBody } from "@/lib/server/request-guard";

const MAX_BODY_BYTES = 64 * 1024;
const MAX_SCORE: Record<number, number> = { 0: 10, 51: 10, 52: 10, 53: 30, 54: 50 };

const requestSchema = z
  .object({
    promptId: z.string().max(40).optional(),
    questionNumber: z.union([z.literal(0), z.literal(51), z.literal(52), z.literal(53), z.literal(54)]),
    promptTitle: z.string().max(200).optional(),
    contextKo: z.string().max(1000).optional(),
    chartSummary: z.array(z.string().max(300)).max(8).optional(),
    referenceKo: z.string().max(1000).optional(),
    userText: z.string().max(MAX_WRITING_CHARS * 2),
    maxScore: z.number(),
  })
  .refine((b) => b.maxScore === MAX_SCORE[b.questionNumber]);

type GradeInput = {
  questionNumber: number;
  promptTitle: string;
  contextKo?: string;
  chartSummary?: string[];
  referenceKo: string;
  userText: string;
  maxScore: number;
};

const promptsById = new Map(TOPIK2_WRITING_PROMPTS.map((p) => [p.id, p]));
const promptsByTitle = new Map(TOPIK2_WRITING_PROMPTS.map((p) => [p.title, p]));

/** TOPIK II prompts (51–54) are graded against the server's own copy, never client-supplied context. */
function findServerPrompt(promptId?: string, title?: string): WritingPrompt | undefined {
  return (promptId && promptsById.get(promptId)) || (title ? promptsByTitle.get(title) : undefined);
}

export async function POST(req: Request) {
  const blocked = guardApiRequest(req, {
    name: "grade-writing",
    windows: [
      { limit: 6, windowMs: 60_000 },
      { limit: 40, windowMs: 3_600_000 },
    ],
  });
  if (blocked) return blocked;

  const raw = await readJsonBody(req, MAX_BODY_BYTES);
  if (!raw.ok) return raw.response;
  const userText = (raw.data as { userText?: unknown } | null)?.userText;
  if (typeof userText !== "string" || !userText.trim()) {
    return NextResponse.json({ error: "Vui lòng nhập bài viết tiếng Hàn." }, { status: 400 });
  }
  const reason = invalidWriting(userText);
  if (reason) return NextResponse.json({ error: reason }, { status: 400 });

  const parsed = requestSchema.safeParse(raw.data);
  if (!parsed.success) {
    return NextResponse.json({ error: "Dữ liệu chấm bài không hợp lệ." }, { status: 400 });
  }
  const input = parsed.data;
  const serverPrompt =
    input.questionNumber === 0 ? undefined : findServerPrompt(input.promptId, input.promptTitle);
  const body: GradeInput = serverPrompt
    ? {
        questionNumber: serverPrompt.questionNumber,
        promptTitle: serverPrompt.title,
        contextKo: serverPrompt.contextKo,
        chartSummary: serverPrompt.chartSummary,
        referenceKo: serverPrompt.referenceKo,
        userText: input.userText,
        maxScore: serverPrompt.maxScore,
      }
    : {
        // Beginner (0) prompts only need title + reference; extra client context is never forwarded.
        questionNumber: input.questionNumber,
        promptTitle: input.promptTitle ?? "",
        referenceKo: input.referenceKo ?? "",
        userText: input.userText,
        maxScore: input.maxScore,
      };

  const local = localRubricGrade(body);
  if (local.corrections.some((c) => c.original === "Lặp nội dung")) return NextResponse.json(local);
  const apiKey = process.env.GEMINI_API_KEY;
  // Unknown TOPIK II prompt: grade locally instead of sending client-controlled context to Gemini.
  if (!apiKey || (input.questionNumber !== 0 && !serverPrompt)) return NextResponse.json(local);

  try {
    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
    const systemPrompt = `You are a strict, encouraging TOPIK II Korean Writing examiner for Vietnamese learners.
Grade the learner's Korean answer for TOPIK II Question ${body.questionNumber} (max score: ${body.maxScore}).
Return ONLY valid JSON matching this exact schema:
{
  "estimatedScore": number,
  "maxScore": ${body.maxScore},
  "levelAssessment": "short Vietnamese label",
  "corrections": [{"original": "...", "corrected": "...", "reasonVi": "..."}],
  "improvedVersionKo": "natural polished Korean version",
  "overallFeedbackVi": "clear actionable Vietnamese feedback"
}`;

    const userPrompt = `Prompt: ${body.promptTitle}
Context: ${body.contextKo ?? ""}
Chart Data: ${(body.chartSummary ?? []).join(" | ")}
Reference Answer: ${body.referenceKo}
Learner Answer (${body.userText.length} chars): ${body.userText}`;

    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        signal: AbortSignal.timeout(25000),
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.2,
            maxOutputTokens: 6000,
          },
        }),
      },
    );
    if (!resp.ok) return NextResponse.json(local);

    const data = await resp.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (typeof rawText !== "string" || !rawText) return NextResponse.json(local);
    const graded = z
      .object({
        estimatedScore: z.number().min(0).max(body.maxScore),
        maxScore: z.literal(body.maxScore),
        levelAssessment: z.string().max(200),
        corrections: z
          .array(
            z.object({
              original: z.string().max(2000),
              corrected: z.string().max(2000),
              reasonVi: z.string().max(2000),
            }),
          )
          .max(30),
        improvedVersionKo: z.string().max(5000),
        overallFeedbackVi: z.string().max(5000),
      })
      .parse(JSON.parse(rawText));
    return NextResponse.json({ ...graded, gradedBy: "gemini" } satisfies WritingGradeResult);
  } catch {
    return NextResponse.json(local);
  }
}
