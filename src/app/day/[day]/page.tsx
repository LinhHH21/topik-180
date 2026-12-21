import { Suspense } from "react";
import { getAllVocabLookup, getLessonByDay, getWeeklyReviewQuestions } from "@/data/curriculum";
import type { VocabItem } from "@/types/curriculum";
import DayStudyContent from "./DayStudyContent";

export function generateStaticParams() {
  return Array.from({ length: 180 }, (_, index) => ({ day: String(index + 1) }));
}

export default async function DayStudyPage({ params }: { params: Promise<{ day: string }> }) {
  const lesson = getLessonByDay(Number((await params).day) || 1);
  const lookup = getAllVocabLookup();
  const candidates = Array.from(lookup.values());
  const matches: Record<string, VocabItem> = {};
  const { sentences, passageKo } = lesson.reading;
  const passage = sentences?.length ? sentences.map(s => s.ko).join(" ") : passageKo;
  for (const token of new Set(passage.split(/\s+/))) {
    const clean = token.replace(/[.,?!'"()]/g, "");
    const word = lookup.get(clean) ?? candidates.find(
      item => item.korean.length >= 2 && clean.startsWith(item.korean)
    );
    if (word) matches[token] = word;
  }
  const paper = lesson.isReviewDay
    ? { ...lesson, dailyQuiz: getWeeklyReviewQuestions(lesson.dayNumber) }
    : lesson;
  return (
    <Suspense fallback={<p role="status">Đang tải bài học…</p>}>
      <DayStudyContent key={lesson.dayNumber} lesson={paper} matches={matches} />
    </Suspense>
  );
}
