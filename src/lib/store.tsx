"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type {
  DayProgressRecord,
  LocalStoreState,
  QuestionItem,
  SkillType,
  TestAttemptRecord,
  UserSettings,
  WritingGradeResult,
} from "@/types/curriculum";
import { isCardDue, reviewSrsCard, type ReviewRating } from "@/lib/srs/fsrs-engine";
import { daysBetween, getTodayHanoi } from "@/lib/utils";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

const STORAGE_KEY = "topik180_state_v1";

function createInitialState(): LocalStoreState {
  return {
    settings: {
      displayName: "Học viên TOPIK",
      targetLevel: "TOPIK_3",
      startDate: getTodayHanoi(),
      dailyNewVocab: 15,
      currentDay: 1,
      streakCount: 0,
      longestStreak: 0,
      reminderTime: "20:00",
    },
    srs: {},
    progress: {},
    attempts: [],
    mistakes: {},
    writingHistory: [],
    studyDates: {},
  };
}

interface StoreContextValue {
  state: LocalStoreState;
  hydrated: boolean;
  supabaseEnabled: boolean;
  userEmail: string | null;
  updateSettings: (partial: Partial<UserSettings>) => void;
  recordVocabReview: (vocabId: string, rating: ReviewRating) => void;
  markDayStep: (
    dayNumber: number,
    step: keyof Omit<DayProgressRecord, "dayNumber" | "quizScore" | "completedAt">
  ) => void;
  submitQuizAttempt: (params: {
    dayNumber?: number;
    examId?: string;
    questions: QuestionItem[];
    answers: Record<string, string>;
    durationSec: number;
  }) => TestAttemptRecord;
  resolveMistakeAnswer: (questionId: string, isCorrect: boolean) => void;
  saveWritingSubmission: (entry: {
    promptId: string;
    questionNumber: number;
    userText: string;
    result: WritingGradeResult;
  }) => void;
  dueSrsIds: string[];
  unresolvedMistakesCount: number;
  completedDaysCount: number;
  resetProgress: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<LocalStoreState>(createInitialState);
  const [hydrated, setHydrated] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const supabaseEnabled = isSupabaseConfigured();

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<LocalStoreState>;
        setState((prev) => ({
          ...prev,
          ...parsed,
          settings: { ...prev.settings, ...(parsed.settings ?? {}) },
        }));
      }
    } catch {
      // ignore corrupted local storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota
    }
  }, [state, hydrated]);

  useEffect(() => {
    if (!supabaseEnabled) return;
    const sb = createClient();
    if (!sb) return;
    sb.auth.getUser().then(({ data }) => {
      if (data.user?.email) setUserEmail(data.user.email);
    });
    const { data: sub } = sb.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user?.email ?? null);
    });
    return () => {
      sub.subscription.unsubscribe();
    };
  }, [supabaseEnabled]);

  const touchStudyActivity = (prev: LocalStoreState): Pick<LocalStoreState, "studyDates"> => {
    const today = getTodayHanoi();
    return {
      studyDates: {
        ...prev.studyDates,
        [today]: (prev.studyDates[today] ?? 0) + 1,
      },
    };
  };

  const updateSettings = useCallback((partial: Partial<UserSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...partial },
    }));
  }, []);

  const recordVocabReview = useCallback((vocabId: string, rating: ReviewRating) => {
    setState((prev) => {
      const updatedCard = reviewSrsCard(vocabId, prev.srs[vocabId], rating);
      return {
        ...prev,
        ...touchStudyActivity(prev),
        srs: {
          ...prev.srs,
          [vocabId]: updatedCard,
        },
      };
    });
  }, []);

  const markDayStep = useCallback(
    (
      dayNumber: number,
      step: keyof Omit<DayProgressRecord, "dayNumber" | "quizScore" | "completedAt">
    ) => {
      setState((prev) => {
        const existing: DayProgressRecord = prev.progress[dayNumber] ?? {
          dayNumber,
          vocabDone: false,
          grammarDone: false,
          readingDone: false,
          listeningDone: false,
          speakingDone: false,
          writingDone: false,
        };
        return {
          ...prev,
          ...touchStudyActivity(prev),
          progress: {
            ...prev.progress,
            [dayNumber]: {
              ...existing,
              [step]: true,
            },
          },
        };
      });
    },
    []
  );

  const submitQuizAttempt = useCallback(
    ({
      dayNumber,
      examId,
      questions,
      answers,
      durationSec,
    }: {
      dayNumber?: number;
      examId?: string;
      questions: QuestionItem[];
      answers: Record<string, string>;
      durationSec: number;
    }): TestAttemptRecord => {
      let correctCount = 0;
      const wrongQuestionIds: string[] = [];
      const wrongQuestions: QuestionItem[] = [];
      const skillAccuracy: Partial<Record<SkillType, { correct: number; total: number }>> = {};

      for (const q of questions) {
        const userAns = (answers[q.id] ?? "").trim();
        const isCorrect = userAns === q.answer.trim();
        const currentSkill = skillAccuracy[q.skill] ?? { correct: 0, total: 0 };
        currentSkill.total += 1;
        if (isCorrect) {
          correctCount += 1;
          currentSkill.correct += 1;
        } else {
          wrongQuestionIds.push(q.id);
          wrongQuestions.push(q);
        }
        skillAccuracy[q.skill] = currentSkill;
      }

      const totalQuestions = Math.max(1, questions.length);
      const percentage = Math.round((correctCount / totalQuestions) * 100);
      const attempt: TestAttemptRecord = {
        id: `att-${Date.now()}`,
        dayNumber,
        examId,
        score: correctCount,
        totalQuestions,
        percentage,
        wrongQuestionIds,
        skillAccuracy,
        durationSec,
        createdAt: new Date().toISOString(),
      };

      setState((prev) => {
        const today = getTodayHanoi();
        const nextMistakes = { ...prev.mistakes };
        for (const wq of wrongQuestions) {
          const old = nextMistakes[wq.id];
          nextMistakes[wq.id] = {
            questionId: wq.id,
            question: wq,
            wrongCount: (old?.wrongCount ?? 0) + 1,
            consecutiveCorrect: 0,
            resolved: false,
            lastWrongAt: new Date().toISOString(),
          };
        }

        let nextSettings = { ...prev.settings };
        const nextProgress = { ...prev.progress };

        if (dayNumber) {
          const existingDay: DayProgressRecord = nextProgress[dayNumber] ?? {
            dayNumber,
            vocabDone: false,
            grammarDone: false,
            readingDone: false,
            listeningDone: false,
            speakingDone: false,
            writingDone: false,
          };
          const passed = percentage >= 80;
          nextProgress[dayNumber] = {
            ...existingDay,
            quizScore: Math.max(existingDay.quizScore ?? 0, percentage),
            completedAt: passed ? existingDay.completedAt ?? new Date().toISOString() : existingDay.completedAt,
          };

          if (passed) {
            const unlockedDay = Math.min(180, Math.max(nextSettings.currentDay, dayNumber + 1));
            let streak = nextSettings.streakCount;
            if (!nextSettings.lastStudyDate) {
              streak = 1;
            } else {
              const diff = daysBetween(nextSettings.lastStudyDate, today);
              if (diff === 1) streak += 1;
              else if (diff > 1) streak = 1;
            }
            nextSettings = {
              ...nextSettings,
              currentDay: unlockedDay,
              streakCount: streak,
              longestStreak: Math.max(nextSettings.longestStreak, streak),
              lastStudyDate: today,
            };
          }
        }

        return {
          ...prev,
          ...touchStudyActivity(prev),
          settings: nextSettings,
          progress: nextProgress,
          mistakes: nextMistakes,
          attempts: [attempt, ...prev.attempts].slice(0, 100),
        };
      });

      return attempt;
    },
    []
  );

  const resolveMistakeAnswer = useCallback((questionId: string, isCorrect: boolean) => {
    setState((prev) => {
      const entry = prev.mistakes[questionId];
      if (!entry) return prev;
      const consecutive = isCorrect ? entry.consecutiveCorrect + 1 : 0;
      return {
        ...prev,
        ...touchStudyActivity(prev),
        mistakes: {
          ...prev.mistakes,
          [questionId]: {
            ...entry,
            consecutiveCorrect: consecutive,
            resolved: consecutive >= 2,
            wrongCount: isCorrect ? entry.wrongCount : entry.wrongCount + 1,
          },
        },
      };
    });
  }, []);

  const saveWritingSubmission = useCallback(
    (entry: {
      promptId: string;
      questionNumber: number;
      userText: string;
      result: WritingGradeResult;
    }) => {
      setState((prev) => ({
        ...prev,
        ...touchStudyActivity(prev),
        writingHistory: [
          {
            id: `wr-${Date.now()}`,
            ...entry,
            createdAt: new Date().toISOString(),
          },
          ...prev.writingHistory,
        ].slice(0, 50),
      }));
    },
    []
  );

  const resetProgress = useCallback(() => {
    setState(createInitialState());
  }, []);

  const dueSrsIds = useMemo(
    () =>
      Object.values(state.srs)
        .filter((card) => isCardDue(card))
        .map((c) => c.vocabId),
    [state.srs]
  );

  const unresolvedMistakesCount = useMemo(
    () => Object.values(state.mistakes).filter((m) => !m.resolved).length,
    [state.mistakes]
  );

  const completedDaysCount = useMemo(
    () => Object.values(state.progress).filter((p) => Boolean(p.completedAt)).length,
    [state.progress]
  );

  return (
    <StoreContext.Provider
      value={{
        state,
        hydrated,
        supabaseEnabled,
        userEmail,
        updateSettings,
        recordVocabReview,
        markDayStep,
        submitQuizAttempt,
        resolveMistakeAnswer,
        saveWritingSubmission,
        dueSrsIds,
        unresolvedMistakesCount,
        completedDaysCount,
        resetProgress,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
