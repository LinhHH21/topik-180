import { getAllLessons } from "@/data/curriculum";
import HomeDashboard from "./HomeDashboard";

export default function HomePage() {
  // The current day lives in local storage. Send only the fields the dashboard needs.
  const lessons = getAllLessons().map((lesson) => ({
    dayNumber: lesson.dayNumber,
    phase: lesson.phase,
    monthNumber: lesson.monthNumber,
    topicVi: lesson.topicVi,
    topicKo: lesson.topicKo,
    summaryVi: lesson.summaryVi,
    vocabIds: lesson.vocab.map((word) => word.id),
    grammarCount: lesson.grammar.length,
  }));
  return <HomeDashboard lessons={lessons} />;
}
