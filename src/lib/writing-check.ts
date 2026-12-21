import type { WritingGradeResult } from "@/types/curriculum";

export function invalidWriting(input: string) {
  const text = input.normalize("NFC").trim();
  if (!/[가-힣]/.test(text)) return "Hãy viết câu trả lời bằng tiếng Hàn.";
  const content = text.replace(/[.!?。\s]+/gu, "");
  if (/^(.+?)\1{2,}$/u.test(content))
    return "Bài có nội dung lặp. Hãy sửa trước khi gửi lại.";
  return null;
}

export function localRubricGrade(body: {
  questionNumber: number;
  userText: string;
  referenceKo: string;
  maxScore: number;
}): WritingGradeResult {
  const text = body.userText.trim();
  const corrections: WritingGradeResult["corrections"] = [];
  const warn = (original: string, corrected: string, reasonVi: string) =>
    corrections.push({ original, corrected, reasonVi });
  const sentences = text
    .split(/[.!?。\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (
    (sentences.length > 1 && new Set(sentences).size < sentences.length) ||
    /(.{5,80})\1{2}/u.test(text)
  ) {
    warn(
      "Lặp nội dung",
      "Mỗi câu nên phát triển một ý riêng.",
      "Hãy thay phần lặp bằng dữ kiện hoặc ví dụ cụ thể.",
    );
  }
  const q = body.questionNumber;
  if (!/[가-힣]/.test(text))
    warn("Thiếu tiếng Hàn", "Viết bằng Hangul", "Hãy thử tự viết trước khi xem mẫu.");
  if (q === 53 || q === 54) {
    const [min, max] = q === 53 ? [200, 300] : [600, 700];
    if (text.length < min || text.length > max)
      warn(text.length + " ký tự", min + "–" + max + " ký tự", "Kiểm tra độ dài theo đề.");
    if (/(요|니다)[.?!]?(\s|$)/.test(text))
      warn("Đuôi lịch sự", "Dùng văn viết dạng -다", "Kiểm tra tính nhất quán của văn phong.");
    if (q === 53 && !/\d/.test(text))
      warn(
        "Thiếu số liệu dạng số",
        "Dẫn số liệu từ biểu đồ",
        "Đối chiếu mốc thời gian và chiều biến động với đề.",
      );
  } else if (q && text.split(/[/\n]/).filter((s) => s.trim()).length < 2) {
    warn("Chưa tách hai ý", "Ngăn cách bằng /", "Kiểm tra cả ㉠ và ㉡.");
  }
  return {
    estimatedScore: 0,
    maxScore: body.maxScore,
    corrections,
    gradedBy: "rubric-local",
    levelAssessment: "Chưa đánh giá nội dung",
    improvedVersionKo: body.referenceKo,
    overallFeedbackVi:
      "Bài có " +
      text.length +
      " ký tự. Kiểm tra cục bộ chỉ xem hình thức. Hãy đối chiếu ý nghĩa, số liệu và cách diễn đạt với đề và bài tham khảo.",
  };
}
