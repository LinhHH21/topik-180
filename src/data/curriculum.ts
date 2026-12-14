import type {
  DailyLesson,
  GrammarItem,
  QuestionItem,
  VocabItem,
  WritingPrompt,
} from "@/types/curriculum";
import { GRAMMAR_BANK } from "./grammar-bank";
import { LESSON_SCENARIOS } from "./lesson-scenarios";
import { VOCAB_BANK } from "./vocab-bank";
import { TOPIK2_WRITING_PROMPTS } from "./writing-prompts";

function getPhase(dayNumber: number): 1 | 2 | 3 {
  if (dayNumber <= 60) return 1;
  if (dayNumber <= 120) return 2;
  return 3;
}

function getMonth(dayNumber: number): 1 | 2 | 3 | 4 | 5 | 6 {
  return Math.min(6, Math.ceil(dayNumber / 30)) as 1 | 2 | 3 | 4 | 5 | 6;
}

function rotateOptions(options: string[], seed: number): string[] {
  if (options.length <= 1) return options;
  const shift = seed % options.length;
  return [...options.slice(shift), ...options.slice(0, shift)];
}

function buildLesson(dayNumber: number): DailyLesson {
  const phase = getPhase(dayNumber);
  const monthNumber = getMonth(dayNumber);
  const isReviewDay = dayNumber % 7 === 0;
  const isMockExamDay = dayNumber % 30 === 0;

  const scenarioPool = LESSON_SCENARIOS[phase];
  const scenario = scenarioPool[(dayNumber - 1) % scenarioPool.length];

  const topicVi = isMockExamDay
    ? `Thi thử tổng kết Tháng ${monthNumber} (${phase === 3 ? "TOPIK II" : "TOPIK I"})`
    : isReviewDay
      ? `Ôn tập tuần ${Math.ceil(dayNumber / 7)} • ${scenario.topicVi}`
      : scenario.topicVi;
  const topicKo = isMockExamDay
    ? `${monthNumber}개월 차 모의고사`
    : isReviewDay
      ? `${Math.ceil(dayNumber / 7)}주차 복습 • ${scenario.topicKo}`
      : scenario.topicKo;

  // Select 16 unique vocab items per day from the corresponding NIKL-expanded phase pool (~1,000+ words/phase)
  const levelKey = phase === 1 ? "TOPIK_1" : phase === 2 ? "TOPIK_2" : "TOPIK_3";
  const pool = VOCAB_BANK.filter((v) => v.level === levelKey);
  const phaseDayOffset = (dayNumber - 1) % 60;
  const startIdx = (phaseDayOffset * 16) % pool.length;
  const vocab: VocabItem[] = Array.from({ length: 16 }, (_, idx) => {
    const raw = pool[(startIdx + idx) % pool.length];
    return {
      id: `v-d${String(dayNumber).padStart(3, "0")}-${idx + 1}`,
      dayNumber,
      korean: raw.korean,
      pronunciation: raw.pronunciation,
      vietnamese: raw.vietnamese,
      pos: raw.pos,
      level: raw.level,
      exampleKo: raw.exampleKo,
      exampleVi: raw.exampleVi,
    };
  });

  // Select 2 grammar patterns for this day from the expanded 80-pattern bank
  const grammarPool = GRAMMAR_BANK.filter((g) => g.level === levelKey);
  const gIdx = (phaseDayOffset * 2) % grammarPool.length;
  const selectedGrammarSeeds = [
    grammarPool[gIdx],
    grammarPool[(gIdx + 1) % grammarPool.length],
  ];
  const grammar: GrammarItem[] = selectedGrammarSeeds.map((g, idx) => ({
    ...g,
    baseId: g.id,
    id: `${g.id}-d${dayNumber}-${idx}`,
    dayNumber,
  }));

  // Authentic story-driven Reading passage & comprehension questions
  const readingSentences = scenario.readingSentences;
  const readingPassageKo = readingSentences.map((s) => s.ko).join(" ");
  const readingTranslationVi = readingSentences.map((s) => s.vi).join(" ");

  const readingQuestions: QuestionItem[] = scenario.readingQuestions.map((q, idx) => ({
    id: `rq-d${dayNumber}-${idx + 1}`,
    dayNumber,
    skill: "reading",
    questionType: "mcq",
    prompt: q.prompt,
    options: rotateOptions(q.options, dayNumber + idx + 1),
    answer: q.answer,
    explanationVi: q.explanationVi,
  }));

  // Beginner-friendly single-word Listening Warm-up (4 words from today's 16 unique vocab items)
  const wordWarmup = vocab.slice(0, 4).map((item, idx) => {
    const distractors = vocab
      .filter((other) => other.id !== item.id)
      .slice(idx, idx + 3)
      .map((d) => d.vietnamese);
    while (distractors.length < 3) {
      distractors.push(vocab[(idx + distractors.length + 1) % vocab.length].vietnamese);
    }
    const opts = rotateOptions([item.vietnamese, ...distractors], dayNumber + idx);
    return {
      id: `lw-d${dayNumber}-${idx + 1}`,
      korean: item.korean,
      pronunciation: item.pronunciation,
      vietnamese: item.vietnamese,
      options: opts,
    };
  });

  // Authentic natural dialogue & TOPIK listening comprehension questions
  const dialogue = scenario.dialogue;
  const listeningQuestions: QuestionItem[] = scenario.listeningQuestions.map((q, idx) => ({
    id: `lq-d${dayNumber}-${idx + 1}`,
    dayNumber,
    skill: "listening",
    questionType: "mcq",
    prompt: q.prompt,
    audioText: q.audioText,
    options: rotateOptions(q.options, dayNumber + idx + 2),
    answer: q.answer,
    explanationVi: q.explanationVi,
  }));

  // Writing prompt: natural scenario sentence ordering in Phase 1-2, authentic TOPIK II Q51-53 in Phase 3
  const writing: WritingPrompt =
    phase === 3
      ? {
          ...TOPIK2_WRITING_PROMPTS[(dayNumber - 1) % TOPIK2_WRITING_PROMPTS.length],
          dayNumber,
        }
      : {
          id: `w-d${dayNumber}`,
          dayNumber,
          questionNumber: 0,
          title: `Luyện viết câu Ngày ${dayNumber} — ${scenario.topicVi}`,
          instructionVi: `Sắp xếp các cụm từ hoặc tự gõ câu tiếng Hàn có nghĩa: "${scenario.writingSentence.vi}"`,
          referenceKo: scenario.writingSentence.ko,
          sentenceTokens: scenario.writingSentence.ko.replace(/[.?!]/g, "").split(" "),
          maxScore: 10,
        };

  // Daily Quiz: mix today's unique Vocab + Grammar + authentic Listening + Reading (10 questions)
  const vocabQuiz: QuestionItem[] = vocab.slice(0, 4).map((item, idx) => {
    const distractors = vocab
      .filter((other) => other.id !== item.id)
      .slice(idx, idx + 3)
      .map((d) => d.vietnamese);
    while (distractors.length < 3) {
      distractors.push(vocab[(idx + distractors.length + 1) % vocab.length].vietnamese);
    }
    const opts = rotateOptions([item.vietnamese, ...distractors], dayNumber + idx);

    return {
      id: `vq-d${dayNumber}-${idx + 1}`,
      dayNumber,
      skill: "vocab",
      questionType: "mcq",
      prompt: `Từ "${item.korean}" [${item.pronunciation}] có nghĩa là gì?`,
      options: opts,
      answer: item.vietnamese,
      explanationVi: `"${item.korean}" (${item.pos}) = ${item.vietnamese}. Ví dụ: ${item.exampleKo}`,
    };
  });

  const grammarQuiz: QuestionItem[] = grammar.flatMap((g) =>
    g.drills.map((d) => ({
      id: `gq-d${dayNumber}-${d.id}`,
      dayNumber,
      skill: "grammar" as const,
      questionType: "mcq" as const,
      prompt: `[${g.pattern}] ${d.prompt}`,
      options: d.options,
      answer: d.answer,
      explanationVi: d.explanationVi,
    }))
  );

  const dailyQuiz: QuestionItem[] = [
    ...vocabQuiz,
    ...grammarQuiz.slice(0, 3),
    ...listeningQuestions,
    ...readingQuestions.slice(0, 1),
  ];

  return {
    dayNumber,
    phase,
    monthNumber,
    topicVi,
    topicKo,
    summaryVi: scenario.summaryVi,
    isReviewDay,
    isMockExamDay,
    vocab,
    grammar,
    reading: {
      titleKo: scenario.topicKo,
      passageKo: readingPassageKo,
      translationVi: readingTranslationVi,
      sentences: readingSentences,
      questions: readingQuestions,
    },
    listening: {
      wordWarmup,
      dialogue,
      dictationSentences: scenario.dictationSentences,
      questions: listeningQuestions,
    },
    speakingSentences: scenario.speakingSentences,
    writing,
    dailyQuiz,
  };
}

// Cache all 180 lessons once
let cachedLessons: DailyLesson[] | null = null;

export function getAllLessons(): DailyLesson[] {
  if (!cachedLessons) {
    cachedLessons = Array.from({ length: 180 }, (_, idx) => buildLesson(idx + 1));
  }
  return cachedLessons;
}

export function getLessonByDay(dayNumber: number): DailyLesson {
  const safeDay = Math.max(1, Math.min(180, Math.floor(dayNumber)));
  return getAllLessons()[safeDay - 1];
}

export function getAllVocabLookup(): Map<string, VocabItem> {
  const map = new Map<string, VocabItem>();
  for (const lesson of getAllLessons()) {
    for (const v of lesson.vocab) {
      if (!map.has(v.korean)) {
        map.set(v.korean, v);
      }
    }
  }
  return map;
}

export function getVocabById(vocabId: string): VocabItem | undefined {
  for (const lesson of getAllLessons()) {
    const found = lesson.vocab.find((v) => v.id === vocabId);
    if (found) return found;
  }
  return undefined;
}

export function getWeeklyReviewQuestions(reviewDay: number): QuestionItem[] {
  const startDay = Math.max(1, reviewDay - 6);
  const questions: QuestionItem[] = [];
  for (let d = startDay; d < reviewDay; d++) {
    const lesson = getLessonByDay(d);
    questions.push(...lesson.dailyQuiz.slice(0, 3));
  }
  return questions;
}
