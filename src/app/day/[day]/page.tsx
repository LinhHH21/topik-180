import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getAllVocabLookup, getLessonByDay, getWeeklyReviewQuestions } from "@/data/curriculum";
import type { VocabItem } from "@/types/curriculum";
import DayStudyContent from "./DayStudyContent";

export const dynamicParams = false;

export function generateStaticParams() {
  return Array.from({ length: 180 }, (_, index) => ({ day: String(index + 1) }));
}

export default async function DayStudyPage({ params }: { params: Promise<{ day: string }> }) {
  const { day } = await params;
  if (!/^[1-9]\d{0,2}$/.test(day) || Number(day) > 180) notFound();
  const lesson = getLessonByDay(Number(day));
  const lookup = getAllVocabLookup();
  const matches: Record<string, VocabItem> = {};
  const { sentences, passageKo } = lesson.reading;
  const passage = sentences?.length ? sentences.map(s => s.ko).join(" ") : passageKo;
  const validSuffix =
    /^(?:은|는|이|가|을|를|에|에서|에게|한테|께|께서|으로|로|와|과|하고|도|만|까지|부터|처럼|보다|마다|이나|나|의|들|들이|들은|들을|들의|들도|들에|들과|들에게|이에요|예요|입니다|입니까|이었어요|였어요|이라서|이라고|라고|이시고|뿐만|에도|에는|에서는|에서도|에서부터|으로도|으로는|으로의|까지도|부터는|만은|만을|만이|만큼|밖에|뿐|에만|님|님이|분께서|해요|했어요|하는|하기|하면|해서|하게|하고|해야|하지|했다|한다|하러|하기로|하기가|하니까|합니다|했는데|했는데도|했기|한다|된다|되는|되면서|되어|되었다|됐어요|해졌어요|해지기|이다)$/;
  for (const token of new Set(passage.split(/\s+/))) {
    const clean = token.replace(/[.,?!'"()]/g, "");
    if (clean === "마련이다") continue;
    // Prefer the full compound before a shorter stem (기차표에 → 기차표, not 기차),
    // and only accept prefix matches when the remaining suffix is a valid particle/ending.
    let word = lookup.get(clean);
    for (let end = clean.length - 1; end >= 2 && !word; end--) {
      if (!validSuffix.test(clean.slice(end))) continue;
      word = lookup.get(clean.slice(0, end));
    }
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
