"use client";

import { Suspense, use, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Headphones,
  Layers,
  Mic,
  PenTool,
  Trophy,
} from "lucide-react";
import { getLessonByDay, getWeeklyReviewQuestions } from "@/data/curriculum";
import { useStore } from "@/lib/store";
import { VocabFlashcardPlayer } from "@/components/VocabFlashcardPlayer";
import { GrammarLessonSection } from "@/components/GrammarLessonSection";
import { ListeningSection } from "@/components/ListeningSection";
import { ReadingSection } from "@/components/ReadingSection";
import { SpeakingSection } from "@/components/SpeakingSection";
import { WritingSection } from "@/components/WritingSection";
import { DailyQuizSection } from "@/components/DailyQuizSection";

type TabId = "vocab" | "grammar" | "listening" | "reading" | "speaking" | "writing" | "quiz";

function DayStudyContent({ dayNumber }: { dayNumber: number }) {
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab") as TabId | null;
  const [activeTab, setActiveTab] = useState<TabId>(tabParam || "vocab");

  useEffect(() => {
    if (tabParam) {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  const lesson = useMemo(() => getLessonByDay(dayNumber), [dayNumber]);
  const quizQuestions = useMemo(
    () =>
      lesson.isReviewDay
        ? getWeeklyReviewQuestions(dayNumber)
        : lesson.dailyQuiz,
    [dayNumber, lesson]
  );

  const { state, markDayStep } = useStore();
  const prog = state.progress[dayNumber];

  const tabs: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }>; done?: boolean }[] = [
    { id: "vocab", label: "Từ vựng SRS", icon: Layers, done: prog?.vocabDone },
    { id: "grammar", label: "Ngữ pháp", icon: BookOpen, done: prog?.grammarDone },
    { id: "listening", label: "Nghe (듣기)", icon: Headphones, done: prog?.listeningDone },
    { id: "reading", label: "Đọc (읽기)", icon: BookOpen, done: prog?.readingDone },
    { id: "speaking", label: "Nói (말하기)", icon: Mic, done: prog?.speakingDone },
    { id: "writing", label: "Viết (쓰기)", icon: PenTool, done: prog?.writingDone },
    { id: "quiz", label: lesson.isReviewDay ? "Thi tuần" : "Quiz ngày", icon: Trophy, done: Boolean(prog?.completedAt) },
  ];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-indigo-300 font-semibold">
            <Link href="/roadmap" className="hover:underline inline-flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" /> Lộ trình 180 ngày
            </Link>
            <span>•</span>
            <span>Tháng {lesson.monthNumber} • Chặng {lesson.phase}</span>
          </div>
          <h1 className="text-2xl font-extrabold text-white mt-1">
            Ngày {lesson.dayNumber}: {lesson.topicVi}
          </h1>
          <p className="korean-text text-sm text-sky-300">{lesson.topicKo}</p>
        </div>

        <div className="flex items-center gap-2">
          {dayNumber > 1 && (
            <Link
              href={`/day/${dayNumber - 1}`}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-600 text-xs text-slate-300"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Ngày {dayNumber - 1}
            </Link>
          )}
          {dayNumber < 180 && (
            <Link
              href={`/day/${dayNumber + 1}`}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-600 text-xs text-slate-300"
            >
              Ngày {dayNumber + 1} <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>

      {/* Horizontal Skill Tabs */}
      <div className="flex overflow-x-auto gap-2 pb-1">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap border transition ${
                active
                  ? "bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-600/20"
                  : "bg-slate-900/70 text-slate-300 border-slate-800 hover:border-slate-600"
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
              {t.done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === "vocab" && (
          <VocabFlashcardPlayer
            items={lesson.vocab}
            title={`Từ vựng Ngày ${dayNumber} (${lesson.vocab.length} từ)`}
            onComplete={() => markDayStep(dayNumber, "vocabDone")}
          />
        )}

        {activeTab === "grammar" && (
          <GrammarLessonSection
            items={lesson.grammar}
            onComplete={() => markDayStep(dayNumber, "grammarDone")}
          />
        )}

        {activeTab === "listening" && (
          <ListeningSection
            wordWarmup={lesson.listening.wordWarmup}
            dialogue={lesson.listening.dialogue}
            dictationSentences={lesson.listening.dictationSentences}
            questions={lesson.listening.questions}
            vocab={lesson.vocab}
            phase={lesson.phase}
            onComplete={() => markDayStep(dayNumber, "listeningDone")}
          />
        )}

        {activeTab === "reading" && (
          <ReadingSection
            titleKo={lesson.reading.titleKo}
            passageKo={lesson.reading.passageKo}
            translationVi={lesson.reading.translationVi}
            sentences={lesson.reading.sentences}
            vocab={lesson.vocab}
            phase={lesson.phase}
            questions={lesson.reading.questions}
            onComplete={() => markDayStep(dayNumber, "readingDone")}
          />
        )}

        {activeTab === "speaking" && (
          <SpeakingSection
            sentences={lesson.speakingSentences}
            onComplete={() => markDayStep(dayNumber, "speakingDone")}
          />
        )}

        {activeTab === "writing" && (
          <WritingSection
            prompt={lesson.writing}
            onComplete={() => markDayStep(dayNumber, "writingDone")}
          />
        )}

        {activeTab === "quiz" && (
          <DailyQuizSection
            dayNumber={dayNumber}
            questions={quizQuestions}
            isReviewDay={lesson.isReviewDay}
          />
        )}
      </div>
    </div>
  );
}

export default function DayStudyPage({
  params,
}: {
  params: Promise<{ day: string }>;
}) {
  const resolved = use(params);
  const dayNumber = Math.max(1, Math.min(180, Number(resolved.day) || 1));
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-sm text-slate-400">
          Đang tải bài học Ngày {dayNumber}...
        </div>
      }
    >
      <DayStudyContent key={dayNumber} dayNumber={dayNumber} />
    </Suspense>
  );
}
