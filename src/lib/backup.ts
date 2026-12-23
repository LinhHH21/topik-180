import { z } from "zod";
import type { LocalStoreState } from "@/types/curriculum";

/** Backup files above this size are rejected before parsing. */
export const MAX_BACKUP_BYTES = 5 * 1024 * 1024;

const count = z.int().nonnegative();
const day = z.int().min(1).max(180);
const seoulTrack = z.int().min(2).max(89);
const id = z.string().min(1).max(200);
// Generous caps: they only bound hostile files, real values are far shorter.
const short = z.string().max(500);
const medium = z.string().max(5000);
const long = z.string().max(20000);
/** Audio may only point at the app's own static files or its TTS route (it is later fetched/played). */
const audioUrl = z
  .string()
  .max(2000)
  .regex(/^\/(audio\/[A-Za-z0-9._~%!$&'()*+,;=:@/-]+|api\/tts\?[^\s#\\]*)$/);
const timestamp = z.iso.datetime({ offset: true });
const skill = z.enum(["vocab", "grammar", "listening", "reading", "writing"]);
const practiceResult = z.object({ correct: count, total: z.int().positive(), missedIds: z.array(id), updatedAt: count });
const question = z.object({
  id, dayNumber: day.optional(), examId: id.optional(), skill,
  questionType: z.enum(["mcq", "fill_blank", "order", "dictation", "essay"]),
  grammarId: id.optional(), grammarHint: medium.optional(),
  prompt: long, contextKo: long.optional(), options: z.array(medium).max(20).optional(),
  answer: medium, explanationVi: long, audioText: long.optional(),
  audioUrl: audioUrl.optional(), points: count.optional(),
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
    displayName: short, targetLevel: z.enum(["TOPIK_2", "TOPIK_3"]),
    startDate: z.iso.date(), dailyNewVocab: z.int().min(8).max(30),
    currentDay: day, streakCount: count, longestStreak: count,
    lastStudyDate: z.iso.date().optional(), reminderTime: z.iso.time({ precision: -1 }),
    romanizationMode: z.enum(["off", "back", "both"]).optional(),
    textbookTrack: z.enum(["thth", "yonsei", "seoul"]).optional(),
    updatedAt: count.optional(),
  }),
  resetAt: count.optional(),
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
    durationSec: count, createdAt: timestamp, writingAnswers: z.record(id,long).optional(),
  })),
  mistakes: z.record(id, z.object({
    questionId: id, question, wrongCount: count, consecutiveCorrect: count,
    resolved: z.boolean(), updatedAt: count.optional(), lastWrongAt: timestamp,
  })),
  writingHistory: z.array(z.object({
    id, promptId: id, questionNumber: count, userText: long, createdAt: timestamp,
    result: z.object({
      estimatedScore: z.number(), maxScore: z.number().positive(), levelAssessment: short,
      corrections: z.array(z.object({ original: medium, corrected: medium, reasonVi: medium })).max(100),
      improvedVersionKo: long, overallFeedbackVi: long,
      gradedBy: z.enum(["gemini", "rubric-local"]),
    }),
  })),
  studyDates: z.record(z.iso.date(), count),
  deletedVocab: z.record(id, count).optional(),
  speaking: z.record(id, z.object({
    ko: short, vi: medium, last: count.max(100).optional(), best: count.max(100).optional(),
    passed: z.boolean(), tries: count, step: count, dueAt: timestamp.optional(), updatedAt: count,
  })).optional(),
  readingSpeed: z.array(z.object({
    dayNumber: day, chars: z.int().positive(), seconds: z.number().positive(), at: count,
  })).max(1000).optional(),
  customVocab: z.array(z.object({
    id, dayNumber: count.max(180), korean: short, pronunciation: short,
    vietnamese: medium, pos: short, level: z.enum(["TOPIK_1", "TOPIK_2", "TOPIK_3"]),
    exampleKo: medium, exampleVi: medium, audioUrl: audioUrl.optional(),
  })).optional(),
});

/** Size-checks, parses and validates a backup file. Throws on any problem (callers keep current data). */
export async function readBackupFile(file: Blob): Promise<LocalStoreState> {
  if (file.size > MAX_BACKUP_BYTES) throw new Error("Backup file is larger than 5 MB");
  return backupSchema.parse(JSON.parse(await file.text()));
}
