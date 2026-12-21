import { getAllLessons } from "@/data/curriculum";
import Roadmap from "./Roadmap";

export default function RoadmapPage() {
  const lessons = getAllLessons().map(({ dayNumber, phase, monthNumber, topicVi, topicKo, isMockExamDay, isReviewDay, vocab, grammar }) => ({
    dayNumber, phase, monthNumber, topicVi, topicKo, isMockExamDay, isReviewDay,
    vocabCount: vocab.length, grammarCount: grammar.length,
  }));
  return <Roadmap lessons={lessons} />;
}
