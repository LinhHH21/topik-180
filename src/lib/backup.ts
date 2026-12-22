import { z } from "zod";
import type { LocalStoreState } from "@/types/curriculum";

const count = z.int().nonnegative();
const day = z.int().min(1).max(180);
const seoulTrack = z.int().min(2).max(89);
const id = z.string().min(1);
const timestamp = z.iso.datetime({ offset: true });
const skill = z.enum(["vocab", "grammar", "listening", "reading", "writing"]);
const practiceResult = z.object({ correct: count, total: z.int().positive(), missedIds: z.array(id), updatedAt: count });
const question = z.object({
  id, dayNumber: day.optional(), examId: id.optional(), skill,
  questionType: z.enum(["mcq", "fill_blank", "order", "dictation", "essay"]),
  grammarId: id.optional(), grammarHint: z.string().optional(),
  prompt: z.string(), contextKo: z.string().optional(), options: z.array(z.string()).optional(),
  answer: z.string(), explanationVi: z.string(), audioText: z.string().optional(),
  audioUrl: z.string().optional(), points: count.optional(),
});

// Validate the entire export before replacing any local or synced progress.
export const backupSchema: z.ZodType<LocalStoreState> = z.object({
  textbookParts: z.record(z.string(), z.object({ done: z.boolean(), updatedAt: count })).optional(),
  seoulCorrect: z.array(seoulTrack).optional(),
  positions: z.record(z.string(), z.object({
    seoulTrack: seoulTrack.optional(),
    textbookAudio: z.boolean().optional(),
    tab: z.enum(["vocab", "grammar", "listening", "reading", "speaking", "writing", "quiz"]),
    chunk: z.enum(["part1", "part2", "all"]).optional(),
    index: count.optional(),
    updatedAt: count,
  })).optional(),
  settings: z.object({
    sessionMinutes: z.union([z.literal(15),z.literal(30),z.literal(60)]).optional(),
    displayName: z.string(), targetLevel: z.enum(["TOPIK_2", "TOPIK_3"]),
    startDate: z.iso.date(), dailyNewVocab: z.int().min(8).max(30),
    currentDay: day, streakCount: count, longestStreak: count,
    lastStudyDate: z.iso.date().optional(), reminderTime: z.iso.time({ precision: -1 }),
    romanizationMode: z.enum(["off", "back", "both"]).optional(),
    textbookTrack: z.enum(["thth", "yonsei", "seoul"]).optional(),
  }),
  srs: z.record(id, z.object({
    vocabId: id, state: count.max(3), stability: z.number(), difficulty: z.number(),
    learningSteps: count.optional(), elapsedDays: z.number(), scheduledDays: z.number(), reps: count, lapses: count,
    grammarReview: z.object({ example: count, delayed: count, recalled: count }).optional(),
    dueAt: timestamp, lastReviewAt: timestamp.optional(), firstReviewedOn: z.iso.date().optional(),
  })).refine((cards) => Object.entries(cards).every(([key, card]) => key === card.vocabId)),
  progress: z.record(z.string(), z.object({
    dayNumber: day, vocabDone: z.boolean(), grammarDone: z.boolean(), readingDone: z.boolean(),
    listeningDone: z.boolean(), speakingDone: z.boolean(), writingDone: z.boolean(),
    readingResult: practiceResult.optional(), listeningResult: practiceResult.optional(),
    quizScore: count.max(100).optional(), completedAt: timestamp.optional(),
  })).refine((days) => Object.entries(days).every(([key, item]) => key === String(item.dayNumber))),
  attempts: z.array(z.object({
    id, dayNumber: day.optional(), examId: id.optional(), score: count,
    totalQuestions: z.int().positive(), percentage: count.max(100), wrongQuestionIds: z.array(id), skippedQuestionIds: z.array(id).optional(),
    examPoints: z.object({ listening: count.max(100), reading: count.max(100) }).optional(),
    skillAccuracy: z.partialRecord(skill, z.object({ correct: count, total: count })),
    writingMarks: z.record(id,count.max(50)).optional(), writingMarkedAt: count.optional(),
    durationSec: count, createdAt: timestamp, writingAnswers: z.record(id,z.string()).optional(),
  })),
  mistakes: z.record(id, z.object({
    questionId: id, question, wrongCount: count, consecutiveCorrect: count,
    resolved: z.boolean(), updatedAt: count.optional(), lastWrongAt: timestamp,
  })),
  writingHistory: z.array(z.object({
    id, promptId: id, questionNumber: count, userText: z.string(), createdAt: timestamp,
    result: z.object({
      estimatedScore: z.number(), maxScore: z.number().positive(), levelAssessment: z.string(),
      corrections: z.array(z.object({ original: z.string(), corrected: z.string(), reasonVi: z.string() })),
      improvedVersionKo: z.string(), overallFeedbackVi: z.string(),
      gradedBy: z.enum(["gemini", "rubric-local"]),
    }),
  })),
  studyDates: z.record(z.iso.date(), count),
  deletedVocab: z.record(id, count).optional(),
  customVocab: z.array(z.object({
    id, dayNumber: count.max(180), korean: z.string(), pronunciation: z.string(),
    vietnamese: z.string(), pos: z.string(), level: z.enum(["TOPIK_1", "TOPIK_2", "TOPIK_3"]),
    exampleKo: z.string(), exampleVi: z.string(), audioUrl: z.string().optional(),
  })).optional(),
});
