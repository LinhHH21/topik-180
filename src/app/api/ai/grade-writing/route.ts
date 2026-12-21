import { z } from "zod";
import { NextResponse } from "next/server";
import type { WritingGradeResult } from "@/types/curriculum";
import { invalidWriting, localRubricGrade } from "@/lib/writing-check";

interface GradeRequestBody {
  questionNumber: number;
  promptTitle: string;
  contextKo?: string;
  chartSummary?: string[];
  referenceKo: string;
  userText: string;
  maxScore: number;
}

export async function POST(req: Request) {
  let fallback: WritingGradeResult | undefined;
  try {
    const body = (await req.json()) as GradeRequestBody;
    if (typeof body?.userText !== "string" || !body.userText.trim()) {
      return NextResponse.json({ error: "Vui lòng nhập bài viết tiếng Hàn." }, { status: 400 });
    }

    const reason = invalidWriting(body.userText);
    if (reason) return NextResponse.json({ error: reason }, { status: 400 });
    const local = localRubricGrade(body);
    fallback = local;
    if (local.corrections.some((c) => c.original === "Lặp nội dung")) return NextResponse.json(local);
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(localRubricGrade(body));
    }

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
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        signal: AbortSignal.timeout(25000),
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }] }],
          generationConfig: { responseMimeType: "application/json", temperature: 0.2 },
        }),
      },
    );

    if (!resp.ok) {
      return NextResponse.json(localRubricGrade(body));
    }

    const data = await resp.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return NextResponse.json(localRubricGrade(body));
    }
    const parsed = z
      .object({
        estimatedScore: z.number().min(0).max(body.maxScore),
        maxScore: z.literal(body.maxScore),
        levelAssessment: z.string(),
        corrections: z.array(
          z.object({ original: z.string(), corrected: z.string(), reasonVi: z.string() }),
        ),
        improvedVersionKo: z.string(),
        overallFeedbackVi: z.string(),
      })
      .parse(JSON.parse(rawText));
    return NextResponse.json({ ...parsed, gradedBy: "gemini" } satisfies WritingGradeResult);
  } catch {
    if (fallback) return NextResponse.json(fallback);
    return NextResponse.json({ error: "Không thể chấm bài lúc này." }, { status: 500 });
  }
}
