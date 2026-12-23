import type { WritingGradeResult } from "@/types/curriculum";

/** Longest answer accepted for grading (TOPIK Q54 asks for 600–700 characters). */
export const MAX_WRITING_CHARS = 1500;
const TOO_LONG = "Bài viết quá dài (tối đa 1.500 ký tự).";

/** Prefix-function (KMP) period test: true when `s` is some unit repeated `minRepeats`+ times. O(n). */
export function isWholeRepetition(s: string, minRepeats = 3): boolean {
  const chars = Array.from(s);
  const n = chars.length;
  if (n < minRepeats) return false;
  const pi = new Array<number>(n).fill(0);
  for (let i = 1; i < n; i++) {
    let k = pi[i - 1];
    while (k > 0 && chars[i] !== chars[k]) k = pi[k - 1];
    if (chars[i] === chars[k]) k++;
    pi[i] = k;
  }
  const period = n - pi[n - 1];
  return n % period === 0 && n / period >= minRepeats;
}

export function invalidWriting(input: string) {
  // Cheap length check first, before any normalisation or pattern matching.
  if (input.length > MAX_WRITING_CHARS * 2) return TOO_LONG;
  const text = input.normalize("NFC").trim();
  if (text.length > MAX_WRITING_CHARS) return TOO_LONG;
  if (!/[가-힣]/.test(text)) return "Hãy viết câu trả lời bằng tiếng Hàn.";
  const content = text.replace(/[.!?。\s]+/gu, "");
  if (isWholeRepetition(content)) return "Bài có nội dung lặp. Hãy sửa trước khi gửi lại.";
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
    // Bounded backtracking regex: only scan a capped prefix so huge pastes stay fast.
    /(.{5,80})\1{2}/u.test(text.slice(0, MAX_WRITING_CHARS * 2))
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
    // -요 and -ㅂ니다 only: words such as 아니다 also end in 니다 but are plain style.
    if (sentences.some((s) => s.endsWith("요") || /\u11b8\u1102\u1175\u1103\u1161$/.test(s.normalize("NFD"))))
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
