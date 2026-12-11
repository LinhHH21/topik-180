import { NextResponse } from "next/server";
import type { WritingGradeResult } from "@/types/curriculum";
import { computeCharSimilarity } from "@/lib/utils";

interface GradeRequestBody {
  questionNumber: number;
  promptTitle: string;
  contextKo?: string;
  chartSummary?: string[];
  referenceKo: string;
  userText: string;
  maxScore: number;
}

function localRubricGrade(body: GradeRequestBody): WritingGradeResult {
  const text = body.userText.trim();
  const charCount = text.length;
  const maxScore = body.maxScore || (body.questionNumber === 53 ? 30 : 10);
  const corrections: WritingGradeResult["corrections"] = [];

  if (body.questionNumber === 53) {
    let score = 8;
    // Check character range 200-300
    if (charCount >= 180 && charCount <= 330) {
      score += 6;
    } else if (charCount < 180) {
      corrections.push({
        original: `Độ dài hiện tại: ${charCount} ký tự`,
        corrected: "Mục tiêu 200–300 ký tự",
        reasonVi: "Bài câu 53 cần đạt 200–300 ký tự (tính cả khoảng trắng) để không bị trừ điểm độ dài.",
      });
    }

    // Check style (-요 is penalized in Q53)
    if (/요[.?!]?(\s|$)/.test(text)) {
      corrections.push({
        original: "Sử dụng đuôi '-아/어요'",
        corrected: "Đổi sang văn viết trung lập '-ㄴ/는다, -았다/었다'",
        reasonVi: "Câu 53 TOPIK II bắt buộc dùng văn viết trung lập (-다), tuyệt đối tránh '-요' hoặc '-습니다'.",
      });
    } else if (/다[.?!]?(\s|$)/.test(text)) {
      score += 5;
    }

    // Check key chart markers
    const markers = [
      { rx: /에 따르면|조사 결과/, label: "mở bài '에 따르면 / 조사 결과'" },
      { rx: /증가|늘어|감소|줄어|차지/, label: "động từ mô tả số liệu (증가/감소/차지)" },
      { rx: /원인|때문|로 인해/, label: "biểu hiện nêu nguyên nhân (원인/때문/로 인해)" },
      { rx: /전망|예상|보인다|것이다/, label: "câu kết triển vọng (전망된다/보인다)" },
    ];
    let matched = 0;
    for (const m of markers) {
      if (m.rx.test(text)) {
        matched += 1;
      } else {
        corrections.push({
          original: "Thiếu cấu trúc ăn điểm",
          corrected: `Nên bổ sung ${m.label}`,
          reasonVi: "Giám khảo TOPIK II chấm điểm bố cục dựa vào đầy đủ mở bài, biến động số liệu, nguyên nhân và triển vọng.",
        });
      }
    }
    score += Math.round((matched / markers.length) * 11);
    score = Math.min(maxScore, Math.max(2, score));

    return {
      estimatedScore: score,
      maxScore,
      levelAssessment:
        score >= 22
          ? "Đạt chuẩn TOPIK 4–5 (Rất tốt)"
          : score >= 15
            ? "Đạt mục tiêu TOPIK 3"
            : "Cần củng cố bố cục câu 53",
      corrections,
      improvedVersionKo: body.referenceKo,
      overallFeedbackVi: `Bài viết dài ${charCount} ký tự, sử dụng ${matched}/4 nhóm cấu trúc chuẩn câu 53. ${
        corrections.length === 0
          ? "Văn phong trung lập và bố cục rất chuẩn xác!"
          : "Hãy xem các gợi ý chỉnh sửa bên dưới và đối chiếu với bài mẫu để đạt trên 20/30 điểm."
      } (Ghi chú: thêm GEMINI_API_KEY vào .env.local để bật chấm chữa từng câu bằng Gemini AI.)`,
      gradedBy: "rubric-local",
    };
  }

  // Questions 51, 52, or beginner sentence writing
  const sim = computeCharSimilarity(body.referenceKo, text);
  let score = Math.max(1, Math.round((sim / 100) * maxScore));

  if (body.questionNumber === 52 && /요|습니다|ㅂ니다/.test(text)) {
    score = Math.max(1, score - 2);
    corrections.push({
      original: "Đuôi câu kính ngữ (-요 / -습니다)",
      corrected: "Chuyển sang thể văn viết (-ㄴ/는다, -다)",
      reasonVi: "Câu 52 là đoạn văn giải thích khách quan, bắt buộc dùng thể '-다' (해라체).",
    });
  }
  if (body.questionNumber === 51 && !/습니다|ㅂ니다|아요|어요|세요|바랍니다/.test(text)) {
    corrections.push({
      original: text,
      corrected: body.referenceKo,
      reasonVi: "Câu 51 (email/thông báo) nên dùng đuôi lịch sự '-습니다/ㅂ니다' hoặc '-아/어요' khớp với ngữ cảnh bài.",
    });
  }
  if (sim < 75) {
    corrections.push({
      original: text,
      corrected: body.referenceKo,
      reasonVi: "So sánh cấu trúc ngữ pháp và từ vựng với đáp án tham khảo để diễn đạt tự nhiên hơn.",
    });
  }

  return {
    estimatedScore: Math.min(maxScore, score),
    maxScore,
    levelAssessment:
      score >= Math.round(maxScore * 0.8)
        ? "Rất tốt (Đạt chuẩn TOPIK 3+)"
        : score >= Math.round(maxScore * 0.5)
          ? "Khá — cần chỉnh sắc thái/ngữ pháp"
          : "Cần luyện thêm mẫu câu gốc",
    corrections,
    improvedVersionKo: body.referenceKo,
    overallFeedbackVi: `Độ khớp ý & cấu trúc đạt ${sim}%. Hãy đối chiếu trực tiếp với câu mẫu bên dưới để nhớ cụm từ ăn điểm.`,
    gradedBy: "rubric-local",
  };
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as GradeRequestBody;
    if (!body.userText || !body.userText.trim()) {
      return NextResponse.json({ error: "Vui lòng nhập bài viết tiếng Hàn." }, { status: 400 });
    }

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
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }] }],
          generationConfig: { responseMimeType: "application/json", temperature: 0.2 },
        }),
      }
    );

    if (!resp.ok) {
      return NextResponse.json(localRubricGrade(body));
    }

    const data = await resp.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return NextResponse.json(localRubricGrade(body));
    }
    const parsed = JSON.parse(rawText) as Omit<WritingGradeResult, "gradedBy">;
    return NextResponse.json({ ...parsed, gradedBy: "gemini" } satisfies WritingGradeResult);
  } catch {
    return NextResponse.json({ error: "Không thể chấm bài lúc này." }, { status: 500 });
  }
}
