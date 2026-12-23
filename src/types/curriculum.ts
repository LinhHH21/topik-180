export type TopikLevel = "TOPIK_1" | "TOPIK_2" | "TOPIK_3";
export type TargetLevel = "TOPIK_2" | "TOPIK_3";
export type SkillType = "vocab" | "grammar" | "listening" | "reading" | "writing";
export type QuestionType = "mcq" | "fill_blank" | "order" | "dictation" | "essay";

export interface VocabItem {
  id: string;
  dayNumber: number;
  korean: string;
  pronunciation: string;
  vietnamese: string;
  pos: string;
  level: TopikLevel;
  exampleKo: string;
  exampleVi: string;
  definitionVi?: string;
  supplemental?: boolean;
  audioUrl?: string;
}

export interface GrammarConjugationRule {
  condition: string;
  form: string;
  example: string;
}

export interface GrammarExampleChunk {
  ko: string;
  vi: string;
  isGrammar?: boolean;
}

export interface GrammarExample {
  ko: string;
  vi: string;
  highlight?: string;
  chunks?: GrammarExampleChunk[];
}

export interface GrammarCommonMistake {
  wrongKo: string;
  rightKo: string;
  whyVi: string;
}

export interface GrammarDrill {
  id: string;
  prompt: string;
  options: string[];
  answer: string;
  explanationVi: string;
}

export interface GrammarItem {
  id: string;
  baseId?: string;
  dayNumber: number;
  pattern: string;
  meaningVi: string;
  quickSummaryVi?: string;
  commonMistake?: GrammarCommonMistake;
  sandboxSamples?: { word: string; meaningVi: string }[];
  sandboxHintVi?: string;
  level: TopikLevel;
  conjugationRules: GrammarConjugationRule[];
  usageNotesVi: string;
  examples: GrammarExample[];
  drills: GrammarDrill[];
}

export interface DialogueLine {
  speaker: "A" | "B";
  voice: "female" | "male";
  ko: string;
  vi: string;
}

export interface WritingPrompt {
  id: string;
  dayNumber?: number;
  questionNumber: 51 | 52 | 53 | 54 | 0; // 0 = beginner translation/sentence order
  title: string;
  instructionVi: string;
  contextKo?: string;
  chartSummary?: string[];
  referenceKo: string;
  targetChars?: [number, number];
  sentenceTokens?: string[];
  /** Essay plan for question 54: what each part covers and expressions that carry it. */
  outline?: { partVi: string; ideaVi: string; phrasesKo: string[] }[];
  maxScore: number;
}

export interface QuestionItem {
  grammarId?: string;
  grammarHint?: string;
  id: string;
  dayNumber?: number;
  examId?: string;
  skill: SkillType;
  questionType: QuestionType;
  prompt: string;
  contextKo?: string;
  options?: string[];
  answer: string;
  explanationVi: string;
  audioText?: string;
  audioUrl?: string;
  points?: number;
}

export interface ListeningWordWarmup {
  id: string;
  korean: string;
  pronunciation: string;
  vietnamese: string;
  options: string[];
}

export interface DailyLesson {
  dayNumber: number;
  phase: 1 | 2 | 3;
  monthNumber: 1 | 2 | 3 | 4 | 5 | 6;
  topicVi: string;
  topicKo: string;
  summaryVi: string;
  isReviewDay: boolean;
  isMockExamDay: boolean;
  vocab: VocabItem[];
  grammar: GrammarItem[];
  reading: {
    titleKo: string;
    passageKo: string;
    translationVi: string;
    sentences: { ko: string; vi: string }[];
    questions: QuestionItem[];
    /** Set when the passage was first taught on an earlier day and is read again with new tasks. */
    reviewOfDay?: number;
  };
  listening: {
    seoulTrack: number;
    wordWarmup: ListeningWordWarmup[];
    dialogue: DialogueLine[];
    dictationSentences: { ko: string; vi: string }[];
    questions: QuestionItem[];
  };
  speakingSentences: { ko: string; vi: string; tipVi?: string }[];
  writing: WritingPrompt;
  dailyQuiz: QuestionItem[];
  vocabQuiz: QuestionItem[];
}

export interface MockExam {
  id: string;
  title: string;
  examType: "TOPIK_I" | "TOPIK_II";
  durationMinutes: number;
  unlockDay: number;
  totalScore: number;
  passThresholds: { label: string; minScore: number }[];
  questions: QuestionItem[];
  writingPrompts?: WritingPrompt[];
}

export interface SrsCardRecord {
  vocabId: string;
  state: number;
  stability: number;
  difficulty: number;
  learningSteps?: number;
  elapsedDays: number;
  scheduledDays: number;
  reps: number;
  lapses: number;
  dueAt: string;
  lastReviewAt?: string;
  firstReviewedOn?: string;
  grammarReview?: { example: number; delayed: number; recalled: number };
}

export interface PracticeScore {
  correct: number;
  total: number;
  missedIds: string[];
}

export interface PracticeResult extends PracticeScore {
  updatedAt: number;
}

/** Latest result of saying one sentence aloud, keyed by the sentence itself. */
export interface SpeakingRecord {
  ko: string;
  vi: string;
  last?: number;
  best?: number;
  passed: boolean;
  tries: number;
  step: number;
  /** Only sentences that were failed once come back for review. */
  dueAt?: string;
  updatedAt: number;
}

export interface ReadingSpeedRecord {
  dayNumber: number;
  chars: number;
  seconds: number;
  /** Epoch ms when the passage was finished. */
  at: number;
}

export interface DayProgressRecord {
  dayNumber: number;
  vocabDone: boolean;
  grammarDone: boolean;
  readingDone: boolean;
  listeningDone: boolean;
  speakingDone: boolean;
  writingDone: boolean;
  readingResult?: PracticeResult;
  listeningResult?: PracticeResult;
  quizScore?: number;
  completedAt?: string;
}

export interface TestAttemptRecord {
  id: string;
  dayNumber?: number;
  examId?: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  skippedQuestionIds?: string[];
  wrongQuestionIds: string[];
  examPoints?: { listening: number; reading: number };
  writingAnswers?: Record<string,string>;
  writingMarks?: Record<string,number>;
  writingMarkedAt?: number;
  skillAccuracy: Partial<Record<SkillType, { correct: number; total: number }>>;
  durationSec: number;
  createdAt: string;
}

export interface WritingGradeResult {
  estimatedScore: number;
  maxScore: number;
  levelAssessment: string;
  corrections: { original: string; corrected: string; reasonVi: string }[];
  improvedVersionKo: string;
  overallFeedbackVi: string;
  gradedBy: "gemini" | "rubric-local";
}

export type RomanizationMode = "off" | "back" | "both";
export type TextbookTrack = "thth" | "yonsei" | "seoul";

export interface UserSettings {
  sessionMinutes?: 15 | 30 | 60;
  displayName: string;
  targetLevel: TargetLevel;
  startDate: string;
  dailyNewVocab: number;
  currentDay: number;
  streakCount: number;
  longestStreak: number;
  lastStudyDate?: string;
  reminderTime: string;
  romanizationMode?: RomanizationMode;
  textbookTrack?: TextbookTrack;
  /** Epoch ms of the last preference edit; cloud merges keep the newer settings. */
  updatedAt?: number;
}

export interface MistakeEntry {
  questionId: string;
  question: QuestionItem;
  wrongCount: number;
  consecutiveCorrect: number;
  resolved: boolean;
  updatedAt?: number;
  lastWrongAt: string;
}

export type StudyTab = "vocab" | "grammar" | "listening" | "reading" | "speaking" | "writing" | "quiz";

export interface StudyPosition {
  tab: StudyTab;
  seoulTrack?: number;
  textbookAudio?: boolean;
  chunk?: "part1" | "part2" | "all";
  index?: number;
  updatedAt: number;
}

export interface LocalStoreState {
  textbookParts?: Record<string, { done: boolean; updatedAt: number }>;
  seoulCorrect?: number[];
  positions?: Record<number, StudyPosition>;
  settings: UserSettings;
  srs: Record<string, SrsCardRecord>;
  progress: Record<number, DayProgressRecord>;
  attempts: TestAttemptRecord[];
  mistakes: Record<string, MistakeEntry>;
  writingHistory: {
    id: string;
    promptId: string;
    questionNumber: number;
    userText: string;
    result: WritingGradeResult;
    createdAt: string;
  }[];
  studyDates: Record<string, number>; // YYYY-MM-DD -> minutes/actions count
  deletedVocab?: Record<string, number>;
  customVocab?: VocabItem[]; // User-added personal SRS vocabulary
  speaking?: Record<string, SpeakingRecord>;
  readingSpeed?: ReadingSpeedRecord[];
  /** Epoch ms of the last reset or backup restore; older synced data is discarded. */
  resetAt?: number;
}
