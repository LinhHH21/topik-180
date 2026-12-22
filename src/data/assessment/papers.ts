import type { MockExam, QuestionItem } from "@/types/curriculum";
import { beginnerListening } from "./beginnerListening";
import { beginnerReading } from "./beginnerReading";
import { intermediateListening } from "./intermediateListening";
import { intermediateReading } from "./intermediateReading";
import type { AssessmentPassage } from "./types";

export function assessmentPaper(reference: MockExam): MockExam {
  const advanced = reference.examType === "TOPIK_II";
  const id = advanced ? "assessment-ii-1" : "assessment-i-1";
  function section(skill: "reading" | "listening", passages: AssessmentPassage[]): QuestionItem[] {
    const count = passages.length * 2;
    return passages.flatMap(([material, first, second], passageIndex) =>
      [first, second].map(([prompt, answer, a, b, c, explanationVi], offset) => {
        const index = passageIndex * 2 + offset;
        const options = [a, b, c];
        options.splice((index + Math.floor(index / 4) + (skill === "listening" ? 1 : 0)) % 4, 0, answer);
        return {
          id: id + "-" + skill + "-" + (index + 1), examId: id, skill, questionType: "mcq" as const,
          prompt, answer, options, explanationVi,
          points: Math.round(100 * (index + 1) / count) - Math.round(100 * index / count),
          ...(skill === "listening" ? { audioText: material } : { contextKo: material }),
        };
      }),
    );
  }
  return {
    id, examType: reference.examType, title: "Đề đánh giá TOPIK " + (advanced ? "II" : "I") + " · Nghe và Đọc",
    durationMinutes: advanced ? 130 : 100, totalScore: 200,
    unlockDay: reference.unlockDay, passThresholds: reference.passThresholds,
    questions: [...section("listening", advanced ? intermediateListening : beginnerListening),
      ...section("reading", advanced ? intermediateReading : beginnerReading)],
  };
}
