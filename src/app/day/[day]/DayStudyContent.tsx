"use client";

import { useEffect, useMemo, useRef, useState } from "react";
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
import dynamic from "next/dynamic";
import { lessonModules } from "@/lib/lesson-modules";
import type { DailyLesson, VocabItem } from "@/types/curriculum";
import { getTextbookMappingForDay } from "@/data/textbook-syllabus";
import { useStore } from "@/lib/store";
import type { TextbookTrack, StudyTab as TabId } from "@/types/curriculum";
import { VocabFlashcardPlayer } from "@/components/VocabFlashcardPlayer";
import { GrammarSkills, Translate, ContextPractice } from "@/components/ExtraPractice";


const loading = () => <p role="status" className="p-4 text-slate-400">Đang tải bài tập…</p>;
const Conversation = dynamic(() => lessonModules.Conversation().then(m => m.Conversation), { loading });
const CompareGrammar = dynamic(() => lessonModules.CompareGrammar().then(m => m.CompareGrammar), { loading });
const TimedReading = dynamic(() => lessonModules.TimedReading().then(m => m.TimedReading), { loading });
const GrammarLessonSection = dynamic(() => lessonModules.GrammarLessonSection().then(m => m.GrammarLessonSection), { loading });
const ReadingSection = dynamic(() => lessonModules.ReadingSection().then(m => m.ReadingSection), { loading });
const ListeningSection = dynamic(() => lessonModules.ListeningSection().then(m => m.ListeningSection), { loading });
const SpeakingSection = dynamic(() => lessonModules.SpeakingSection().then(m => m.SpeakingSection), { loading });
const WritingSection = dynamic(() => lessonModules.WritingSection().then(m => m.WritingSection), { loading });
const DailyQuizSection = dynamic(() => lessonModules.DailyQuizSection().then(m => m.DailyQuizSection), { loading });

export default function DayStudyContent({ lesson, matches }: { lesson: DailyLesson; matches: Record<string, VocabItem> }) {
  const searchParams = useSearchParams();
  const selectTab = (tab: TabId) => {
    const url = new URL(window.location.href);
    url.searchParams.set("tab", tab);
    window.history.replaceState(null, "", url);
  };

  const { dayNumber } = lesson;

  const { state, hydrated, rememberPosition, markDayStep, setTextbookPart, updateSettings } = useStore();
  const prog = state.progress[dayNumber];
  const activeTrack: TextbookTrack = state.settings.textbookTrack ?? "thth";
  const textbookPlan = useMemo(
    () => getTextbookMappingForDay(dayNumber, activeTrack),
    [dayNumber, activeTrack]
  );

  const tabs: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }>; done?: boolean }[] = [
    { id: "vocab", label: "Từ vựng SRS", icon: Layers, done: lesson.vocab.every((v) => state.srs[v.id]?.reps > 0) },
    { id: "grammar", label: "Ngữ pháp", icon: BookOpen, done: prog?.grammarDone },
    { id: "listening", label: "Nghe (듣기)", icon: Headphones, done: prog?.listeningDone },
    { id: "reading", label: "Đọc (읽기)", icon: BookOpen, done: prog?.readingDone },
    { id: "speaking", label: "Nói (말하기)", icon: Mic, done: prog?.speakingDone },
    { id: "writing", label: "Viết (쓰기)", icon: PenTool, done: prog?.writingDone },
    { id: "quiz", label: lesson.isReviewDay ? "Thi tuần" : "Quiz ngày", icon: Trophy, done: Boolean(prog?.completedAt) },
  ];

  const activeTab = tabs.find((tab) => tab.id === searchParams.get("tab"))?.id ?? "vocab";
  const doneTabs = tabs.filter((t) => t.done).length;

  // Show a fade on the right edge while more skill tabs are hidden off-screen.
  const tabStripRef = useRef<HTMLDivElement>(null);
  const [moreTabsRight, setMoreTabsRight] = useState(false);
  useEffect(() => {
    const strip = tabStripRef.current;
    if (!strip) return;
    const update = () => setMoreTabsRight(strip.scrollLeft + strip.clientWidth < strip.scrollWidth - 4);
    update();
    strip.addEventListener("scroll", update, { passive: true });
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
    observer?.observe(strip);
    return () => {
      strip.removeEventListener("scroll", update);
      observer?.disconnect();
    };
  }, []);
  useEffect(() => {
    tabStripRef.current
      ?.querySelector<HTMLElement>('[aria-pressed="true"]')
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [activeTab]);

  useEffect(() => {
    if (hydrated && activeTab !== "vocab") rememberPosition(dayNumber, { tab: activeTab });
  }, [activeTab, dayNumber, hydrated, rememberPosition]);

  return (
    <div className="space-y-3 sm:space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-indigo-300 font-semibold">
            <Link prefetch={false} href="/roadmap" className="hover:underline inline-flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" /> Lộ trình 180 ngày
            </Link>
            <span>•</span>
            <span>Tháng {lesson.monthNumber} • Chặng {lesson.phase}</span>
          </div>
          <h1 className="text-lg sm:text-2xl font-extrabold text-white mt-1">
            Ngày {lesson.dayNumber}: {lesson.topicVi}
          </h1>
          <p lang="ko" className="hidden sm:block korean-text text-sm text-sky-300">{lesson.topicKo}</p>
        </div>

        <div className="flex items-center gap-2">
          {dayNumber > 1 && (
            <Link
              prefetch={false} href={`/day/${dayNumber - 1}`}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-600 text-xs text-slate-300"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Ngày {dayNumber - 1}
            </Link>
          )}
          {dayNumber < 180 && (
            <Link
              prefetch={false} href={`/day/${dayNumber + 1}`}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-600 text-xs text-slate-300"
            >
              Ngày {dayNumber + 1} <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>

      {lesson.isMockExamDay && <Link href={lesson.phase === 3 ? "/mock-exams#topik-2-long-1" : "/mock-exams#long-papers"}
        className="block rounded-xl bg-emerald-950 px-4 py-3 text-sm font-semibold text-emerald-200">
        Vào đề thi tháng {lesson.monthNumber} · {lesson.phase === 3 ? "TOPIK II · 100 câu · 130 phút" : "TOPIK I · 70 câu · 100 phút"} · Nghe và Đọc →
      </Link>}
      <details className="rounded-xl border border-sky-500/20 bg-sky-950/20 text-sm text-sky-200">
        <summary className="p-2.5 cursor-pointer font-semibold">
          Giáo trình đồng hành · {textbookPlan.unit.unitLabel}
          {textbookPlan.todayFocusLabel ? ` · ${textbookPlan.todayFocusLabel}` : ""}
        </summary>
      <div className="rounded-2xl bg-slate-900/70 border border-sky-500/25 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/30">
              <BookOpen className="w-3 h-3" /> Giáo trình đồng hành
            </span>
            <span className="text-xs font-bold text-white">
              {textbookPlan.unit.bookTitle} • {textbookPlan.unit.unitLabel}: {textbookPlan.unit.titleVi}
            </span>
            <span lang="ko" className="korean-text text-xs text-sky-300/90">
              ({textbookPlan.unit.titleKo})
            </span>
            <span className="text-[11px] px-2 py-0.5 rounded-md bg-indigo-500/15 text-indigo-300 font-semibold">
              Ngày {textbookPlan.dayInUnit}/{textbookPlan.totalDaysInUnit} của bài
            </span>
          </div>

          <div className="inline-flex items-center gap-1 rounded-lg bg-slate-950 border border-slate-800 p-0.5 text-[11px]">
            {(["thth", "yonsei", "seoul"] as TextbookTrack[]).map((tr) => (
              <button
                key={tr}
                type="button"
                aria-pressed={activeTrack === tr}
                onClick={() => updateSettings({ textbookTrack: tr })}
                className={`px-2.5 py-1 rounded-md font-semibold transition ${
                  activeTrack === tr
                    ? "bg-sky-700 text-white"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {tr === "thth" ? "Tổng Hợp 1–3" : tr === "yonsei" ? "Yonsei 1–3" : "Seoul 1A–3B"}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
          <div className="rounded-xl bg-slate-950/70 border border-slate-800/80 px-3 py-2 text-slate-300">
            <strong className="text-amber-300">📖 Trong sách (15p):</strong> {textbookPlan.bookStepVi}
          </div>
          <div className="rounded-xl bg-slate-950/70 border border-slate-800/80 px-3 py-2 text-slate-300">
            <strong className="text-emerald-300">💻 Trên TOPIK 180 (30p):</strong> {textbookPlan.webStepVi}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
          <span>
            Trọng tâm bài sách: <span className="text-sky-200 font-medium">{textbookPlan.unit.grammarFocus}</span>
          </span>
          <Link href="/roadmap?view=syllabus" className="text-sky-400 hover:underline font-medium">
            Xem toàn bộ mục lục giáo trình →
          </Link>
        </div>

        {!textbookPlan.unit.scope && (
          <label className="block text-xs">
            <input type="checkbox" className="mr-2"
              checked={Boolean(state.textbookParts?.[`${textbookPlan.unit.id}-day-${dayNumber}`]?.done)}
              onChange={event => setTextbookPart(`${textbookPlan.unit.id}-day-${dayNumber}`, event.target.checked)}
            />Đã học phần sách hôm nay
          </label>
        )}
        {textbookPlan.audioRange && (
          <button type="button" className="text-sky-300 underline" onClick={() => {
            rememberPosition(dayNumber, { tab: "listening", seoulTrack: textbookPlan.audioRange![0], textbookAudio: true });
            selectTab("listening");
          }}>Nghe audio giáo án hôm nay</button>
        )}
        {textbookPlan.unit.scope && (
          <div className="rounded-xl bg-slate-950/80 border border-slate-800/90 p-3 space-y-2 text-[11px] text-slate-300">
            <div className="font-bold text-sky-300">
              Scope &amp; Sequence · {textbookPlan.unit.titleKo} ({textbookPlan.unit.scope.subUnits.length} tiết)
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 list-disc pl-4 text-slate-200">
              {textbookPlan.unit.scope.subUnits.map((s, index) => (
                <li
                  key={s}
                  className={`korean-text ${
                    textbookPlan.todaySubUnits.includes(s) ? "text-amber-300 font-bold" : ""
                  }`}
                >
                  <label><input type="checkbox" className="mr-2"
                    checked={Boolean(state.textbookParts?.[`${textbookPlan.unit.id}-${index}`]?.done)}
                    onChange={event => setTextbookPart(`${textbookPlan.unit.id}-${index}`, event.target.checked)}
                  /><span lang="ko">{s}</span>{textbookPlan.todaySubUnits.includes(s) ? " ← Hôm nay" : ""}</label>
                </li>
              ))}
            </ul>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5 pt-1 border-t border-slate-800/80">
              <div><strong className="text-emerald-300">Chức năng:</strong> {textbookPlan.unit.scope.functionsVi}</div>
              <div><strong className="text-sky-300">Từ vựng:</strong> <span lang="ko" className="korean-text">{textbookPlan.unit.scope.vocabFocus}</span></div>
              <div><strong className="text-amber-300">Phát âm:</strong> <span lang="ko" className="korean-text">{textbookPlan.unit.scope.pronunciationNote}</span></div>
              <div><strong className="text-purple-300">Văn hóa (문화):</strong> {textbookPlan.unit.scope.cultureVi}</div>
            </div>
          </div>
        )}
      </div>

      </details>
      {/* Horizontal Skill Tabs */}
      <div className="flex items-center gap-2">
        <div className="relative min-w-0 flex-1">
          <div ref={tabStripRef} role="group" aria-label="Phần học trong ngày" className="flex overflow-x-auto gap-2 pb-1">
            {tabs.map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  aria-pressed={active}
                  onClick={() => selectTab(t.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap border transition ${
                    active
                      ? "bg-indigo-600 text-white border-indigo-300 border-b-4 shadow-lg shadow-indigo-600/20"
                      : "bg-slate-900/70 text-slate-300 border-slate-800 hover:border-slate-600"
                  }`}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                  {t.label}
                  {t.done && (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
                      <span className="sr-only">, đã xong</span>
                    </>
                  )}
                </button>
              );
            })}
          </div>
          {moreTabsRight && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-slate-950 via-slate-950/80 to-transparent"
            />
          )}
        </div>
        <span
          className="shrink-0 rounded-full border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-slate-300 whitespace-nowrap"
          title={`Đã xong ${doneTabs} trong ${tabs.length} phần`}
        >
          {doneTabs}/{tabs.length} phần
        </span>
      </div>

      {activeTab === "grammar" && <><GrammarSkills key={dayNumber} lesson={lesson} /><CompareGrammar key={lesson.grammar[0].id} phase={lesson.phase} patterns={lesson.grammar.map(g => g.pattern).join(" ")} /></>}
      {activeTab === "writing" && <Translate lesson={lesson} />}
      {activeTab === "speaking" && <Conversation key={dayNumber} topicVi={lesson.topicVi} />}
      {activeTab === "reading" && <TimedReading key={dayNumber} dayNumber={dayNumber} titleKo={lesson.reading.titleKo} passageKo={lesson.reading.passageKo} />}
      {/* Tab Content */}
      <div>
        {activeTab === "vocab" && hydrated && (
          <VocabFlashcardPlayer
            items={lesson.vocab}
            title={`Từ vựng Ngày ${dayNumber} (${lesson.vocab.length} từ)`}
            lessonDay={dayNumber}
          />
        )}

        {activeTab === "vocab" && <div className="mt-4"><ContextPractice lesson={lesson}/></div>}

        {activeTab === "grammar" && (
          <GrammarLessonSection
            items={lesson.grammar}
            onComplete={() => markDayStep(dayNumber, "grammarDone")}
          />
        )}

        {activeTab === "listening" && (
          <ListeningSection
            key={dayNumber}
            dayNumber={dayNumber}
            seoulTrack={textbookPlan.audioRange?.[0] ?? lesson.listening.seoulTrack}
            textbookAudio={Boolean(textbookPlan.audioRange)}
            wordWarmup={lesson.listening.wordWarmup}
            dialogue={lesson.listening.dialogue}
            dictationSentences={lesson.listening.dictationSentences}
            questions={lesson.listening.questions}
            vocab={lesson.vocab}
            phase={lesson.phase}
            lastScore={prog?.listeningResult}
            onComplete={(score) => markDayStep(dayNumber, "listeningDone", score)}
          />
        )}

        {activeTab === "reading" && (
          <ReadingSection
            matches={matches}
            titleKo={lesson.reading.titleKo}
            passageKo={lesson.reading.passageKo}
            translationVi={lesson.reading.translationVi}
            sentences={lesson.reading.sentences}
            vocab={lesson.vocab}
            phase={lesson.phase}
            reviewOfDay={lesson.reading.reviewOfDay}
            questions={lesson.reading.questions}
            lastScore={prog?.readingResult}
            onComplete={(score) => markDayStep(dayNumber, "readingDone", score)}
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

        {activeTab === "quiz" && hydrated && (
          <DailyQuizSection key={dayNumber}
            dayNumber={dayNumber}
            questions={lesson.dailyQuiz}
            quiz={lesson.vocabQuiz}
            isReviewDay={lesson.isReviewDay}
          />
        )}
      </div>
    </div>
  );
}
