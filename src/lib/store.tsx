"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type {
  DayProgressRecord,
  PracticeScore,
  LocalStoreState,
  QuestionItem,
  ReadingSpeedRecord,
  SkillType,
  StudyPosition,
  TestAttemptRecord,
  TopikLevel,
  UserSettings,
  VocabItem,
  WritingGradeResult,
} from "@/types/curriculum";
import { toPhoneticHangul } from "@/lib/korean-phonetics";
import { isCardDue, reviewSrsCard, type ReviewRating } from "@/lib/srs/fsrs-engine";
import { canonicalSrsId, withSrsAliasView } from "@/lib/srs/aliases";
import { answersMatch } from "@/lib/srs/answer";
import { nextSpeakingRecord, speakingKey, type SpeakingAttempt } from "@/lib/speaking-review";
import { getTodayHanoi } from "@/lib/utils";
import { activeStreak } from "@/lib/study-plan";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import {
  MAX_READING_SPEEDS,
  STORAGE_KEY,
  applySettingsUpdate,
  asRestoredBackup,
  createInitialState,
  createResetState,
  hasSyncableChanges,
  hydrateState,
  mergeStates,
  parsePersisted,
  rescueCorruptState,
  withStudyStreak,
} from "@/lib/store-state";

/** Cloud pushes wait this long after the first unsynced change, then send one snapshot. */
const PUSH_DELAY_MS = 20_000;

export { mergeStates };

export type SyncStatus = "local" | "syncing" | "synced" | "error";

interface StoreContextValue {
  today: string;
  currentStreak: number;
  state: LocalStoreState;
  hydrated: boolean;
  supabaseEnabled: boolean;
  userId: string | null;
  userEmail: string | null;
  syncStatus: SyncStatus;
  lastSyncedAt: string | null;
  syncNow: () => Promise<void>;
  updateSettings: (partial: Partial<UserSettings>) => void;
  rememberPosition: (day: number, position: Omit<StudyPosition, "updatedAt">) => void;
  setTextbookPart: (key: string, done: boolean) => void;
  markSeoulCorrect: (track: number) => void;
  recordVocabReview: (vocabId: string, rating: ReviewRating, example?: number) => void;
  markDayStep: (
    dayNumber: number,
    step: keyof Pick<DayProgressRecord, "vocabDone" | "grammarDone" | "readingDone" | "listeningDone" | "speakingDone" | "writingDone">,
    result?: PracticeScore
  ) => void;
  setWritingMark: (attemptId:string,promptId:string,mark:number|undefined)=>void;
  submitQuizAttempt: (params: {
    dayNumber?: number;
    examId?: string;
    examPoints?: TestAttemptRecord["examPoints"];
    questions: QuestionItem[];
    answers: Record<string, string>;
    durationSec: number;
  }) => TestAttemptRecord;
  resolveMistakeAnswer: (questionId: string, isCorrect: boolean) => void;
  /** Adds typed or multiple-choice items to the mistake notebook outside a scored quiz. */
  addMistakes: (questions: QuestionItem[]) => void;
  recordSpeaking: (attempt: SpeakingAttempt) => void;
  recordReadingSpeed: (entry: Omit<ReadingSpeedRecord, "at">) => void;
  saveWritingSubmission: (entry: {
    promptId: string;
    questionNumber: number;
    userText: string;
    result: WritingGradeResult;
  }) => void;
  addCustomVocab: (input: {
    korean: string;
    vietnamese: string;
    pronunciation?: string;
    pos?: string;
    level?: TopikLevel;
    exampleKo?: string;
    exampleVi?: string;
  }) => Promise<VocabItem | null>;
  deleteCustomVocab: (vocabId: string) => void;
  queueVocabForSrs: (vocabId: string) => void;
  dueSrsIds: string[];
  unresolvedMistakesCount: number;
  completedDaysCount: number;
  resetProgress: () => void;
  restoreBackup: (backup: LocalStoreState) => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function withMistakes(mistakes: LocalStoreState["mistakes"], questions: QuestionItem[], wrongAt: string) {
  const next = { ...mistakes };
  for (const question of questions) {
    next[question.id] = {
      questionId: question.id,
      question,
      wrongCount: (next[question.id]?.wrongCount ?? 0) + 1,
      consecutiveCorrect: 0,
      resolved: false,
      updatedAt: Date.now(),
      lastWrongAt: wrongAt,
    };
  }
  return next;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [today, setToday] = useState(getTodayHanoi);
  useEffect(() => {
    const refresh = () => setToday(getTodayHanoi());
    const interval = setInterval(refresh, 30_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  const [state, renderState] = useState<LocalStoreState>(createInitialState);
  const [hydrated, setHydrated] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("local");
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const supabaseEnabled = isSupabaseConfigured();

  const stateRef = useRef(state);
  const lastRaw = useRef<string | null>(null);
  // Set when an unreadable snapshot could not be copied aside: never overwrite it this session.
  const writeBlocked = useRef(false);
  const rescuedRaw = useRef<string | null>(null);

  // Read the current snapshot even if the browser delayed a background tab's storage event.
  const readLatest = useCallback((raw: string | null) => {
    if (raw === lastRaw.current) return stateRef.current;
    const parsed = parsePersisted(raw);
    if (!parsed && raw !== null && rescuedRaw.current !== raw) {
      rescuedRaw.current = raw;
      writeBlocked.current = !rescueCorruptState(localStorage, raw);
    }
    return hydrateState(parsed ?? {});
  }, []);

  const setState = useCallback(async (
    update: (current: LocalStoreState) => LocalStoreState,
    requirePersistence = false
  ) => {
    const commit = () => {
      let current = stateRef.current;
      try {
        current = readLatest(localStorage.getItem(STORAGE_KEY));
      } catch {
        // Continue in memory if browser storage is unavailable.
      }
      const updated = update(current);
      // Includes new activity, restored backups and merged cloud history.
      const next = updated.studyDates === current.studyDates ? updated : withStudyStreak(updated);
      if (next === current && next === stateRef.current && lastRaw.current !== null) return current;
      try {
        if (writeBlocked.current) throw new Error("Unreadable saved progress could not be backed up");
        const raw = JSON.stringify(next);
        localStorage.setItem(STORAGE_KEY, raw);
        lastRaw.current = raw;
      } catch (error) {
        if (requirePersistence) throw error;
      }
      stateRef.current = next;
      renderState(next);
      return next;
    };
    // Serialize read-modify-write across tabs, including simultaneous edits.
    return navigator.locks ? navigator.locks.request(STORAGE_KEY, commit) : commit();
  }, [readLatest]);

  useEffect(() => {
    const refresh = () => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        const next = readLatest(raw);
        if (next === stateRef.current) return;
        lastRaw.current = raw;
        stateRef.current = next;
        renderState(next);
      } catch {
        // Keep the current session usable if local storage is unavailable.
      }
    };
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) refresh();
    };
    window.addEventListener("storage", handleStorage);
    window.addEventListener("pageshow", refresh);
    refresh();
    if (lastRaw.current === null) void setState((current) => current);
    setHydrated(true);
    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("pageshow", refresh);
    };
  }, [readLatest, setState]);

  // Last snapshot known to match the cloud row; only differences from it are pushed.
  const syncedRef = useRef<LocalStoreState | null>(null);
  const pushTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const userIdRef = useRef<string | null>(null);
  // The user whose cloud copy was pulled (started) and merged (ready) in this session.
  const pulledUserRef = useRef<string | null>(null);
  const readyUserRef = useRef<string | null>(null);
  const pullingRef = useRef<Promise<void> | null>(null);

  // Push full state + profile summary to Supabase Cloud
  const pushToCloud = useCallback(async (uid: string, snapshot: LocalStoreState) => {
    const sb = createClient();
    if (!sb) return;
    setSyncStatus("syncing");
    try {
      const nowIso = new Date().toISOString();
      const { error: syncErr } = await sb.from("user_sync_state").upsert(
        {
          user_id: uid,
          state_json: snapshot,
          updated_at: nowIso,
        },
        { onConflict: "user_id" }
      );
      if (syncErr) throw syncErr;
      if (userIdRef.current === uid) syncedRef.current = snapshot;

      await sb.from("profiles").upsert(
        {
          id: uid,
          display_name: snapshot.settings.displayName,
          target_level: snapshot.settings.targetLevel,
          start_date: snapshot.settings.startDate,
          daily_new_vocab: snapshot.settings.dailyNewVocab,
          current_day: snapshot.settings.currentDay,
          streak_count: snapshot.settings.streakCount,
          longest_streak: snapshot.settings.longestStreak,
          last_study_date: snapshot.settings.lastStudyDate ?? null,
          updated_at: nowIso,
        },
        { onConflict: "id" }
      );

      setSyncStatus("synced");
      setLastSyncedAt(nowIso);
    } catch {
      setSyncStatus("error");
    }
  }, []);

  // Pull & smart-merge from Supabase Cloud; concurrent callers share one request.
  const pullAndMergeFromCloud = useCallback(
    (uid: string) => {
      if (pullingRef.current) return pullingRef.current;
      const run = (async () => {
        const sb = createClient();
        if (!sb) return;
        setSyncStatus("syncing");
        try {
          const { data, error } = await sb
            .from("user_sync_state")
            .select("state_json, updated_at")
            .eq("user_id", uid)
            .maybeSingle();

          if (error) throw error;

          const remote = data?.state_json as Partial<LocalStoreState> | null | undefined;
          const snapshot = remote && Object.keys(remote).length > 0
            ? await setState((current) => mergeStates(current, remote))
            : stateRef.current;
          if (userIdRef.current !== uid) return;
          readyUserRef.current = uid;
          await pushToCloud(uid, snapshot);
        } catch {
          setSyncStatus("error");
        }
      })();
      pullingRef.current = run;
      return run.finally(() => {
        pullingRef.current = null;
      });
    },
    [pushToCloud, setState]
  );

  const flushPush = useCallback(() => {
    if (pushTimerRef.current) clearTimeout(pushTimerRef.current);
    pushTimerRef.current = null;
    const uid = userIdRef.current;
    if (!uid) return;
    // Never overwrite the cloud copy before it has been merged in (e.g. the first pull failed).
    if (readyUserRef.current !== uid) {
      void pullAndMergeFromCloud(uid);
      return;
    }
    if (pullingRef.current || !hasSyncableChanges(stateRef.current, syncedRef.current)) return;
    void pushToCloud(uid, stateRef.current);
  }, [pullAndMergeFromCloud, pushToCloud]);

  // Watch Supabase Auth session. INITIAL_SESSION covers startup, so the cloud copy is pulled once.
  useEffect(() => {
    if (!supabaseEnabled || !hydrated) return;
    const sb = createClient();
    if (!sb) return;

    const { data: sub } = sb.auth.onAuthStateChange((_event, session) => {
      const user = session?.user ?? null;
      userIdRef.current = user?.id ?? null;
      setUserId(user?.id ?? null);
      setUserEmail(user?.email ?? null);
      if (!user) {
        pulledUserRef.current = null;
        readyUserRef.current = null;
        syncedRef.current = null;
        setSyncStatus("local");
        return;
      }
      if (pulledUserRef.current === user.id) return;
      if (pulledUserRef.current !== null) {
        // Another account signed in: compare against its cloud copy, not the previous one.
        readyUserRef.current = null;
        syncedRef.current = null;
      }
      pulledUserRef.current = user.id;
      // Supabase holds its auth lock while this callback runs; query after it returns.
      setTimeout(() => void pullAndMergeFromCloud(user.id), 0);
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, [supabaseEnabled, hydrated, pullAndMergeFromCloud]);

  // Batch changes into one push PUSH_DELAY_MS after the first unsynced change.
  // Rechecked after every successful push (lastSyncedAt) to pick up edits made meanwhile.
  useEffect(() => {
    if (!hydrated || !userId || !supabaseEnabled || pushTimerRef.current) return;
    if (!hasSyncableChanges(state, syncedRef.current)) return;
    pushTimerRef.current = setTimeout(flushPush, PUSH_DELAY_MS);
  }, [state, lastSyncedAt, hydrated, userId, supabaseEnabled, flushPush]);

  // Send pending changes before the page may be frozen or closed.
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === "hidden" && pushTimerRef.current) flushPush();
    };
    const onPageHide = () => {
      if (pushTimerRef.current) flushPush();
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onPageHide);
    };
  }, [flushPush]);

  useEffect(() => () => {
    if (pushTimerRef.current) clearTimeout(pushTimerRef.current);
    pushTimerRef.current = null;
  }, [userId]);

  const syncNow = useCallback(async () => {
    if (!userId) return;
    await pullAndMergeFromCloud(userId);
  }, [userId, pullAndMergeFromCloud]);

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
    setState((prev) => {
      const settings = applySettingsUpdate(prev.settings, partial);
      return settings === prev.settings ? prev : { ...prev, settings };
    });
  }, [setState]);

  const rememberPosition = useCallback((day: number, position: Omit<StudyPosition, "updatedAt">) => {
    void setState((prev) => {
      const last = prev.positions?.[day];
      const next = { ...last, ...position, updatedAt: Date.now() };
      if (last && last.tab === next.tab && last.chunk === next.chunk &&
          last.index === next.index && last.seoulTrack === next.seoulTrack && last.textbookAudio === next.textbookAudio) return prev;
      return { ...prev, positions: { ...prev.positions, [day]: next } };
    });
  }, [setState]);

  const setTextbookPart = useCallback((key: string, done: boolean) => {
    void setState(prev => ({
      ...prev, textbookParts: { ...prev.textbookParts, [key]: { done, updatedAt: Date.now() } },
    }));
  }, [setState]);

  const markSeoulCorrect = useCallback((track: number) => {
    void setState((prev) => {
      const correct = prev.seoulCorrect ?? [];
      return correct.includes(track) ? prev : { ...prev, seoulCorrect: [...correct, track] };
    });
  }, [setState]);

  const recordVocabReview = useCallback((reviewedId: string, rating: ReviewRating, example?: number) => {
    // A word repeated on a later day shares the earlier card's schedule.
    const vocabId = canonicalSrsId(reviewedId);
    setState((prev) => {
      const previous = prev.srs[vocabId];
      const updatedCard = reviewSrsCard(vocabId, previous, rating);
      if (example !== undefined || previous?.grammarReview) {
        const prior = previous?.grammarReview;
        const delayed = example !== undefined && !!previous?.lastReviewAt &&
          example !== prior?.example && Date.now() - Date.parse(previous.lastReviewAt) >= 7 * 86400000;
        updatedCard.grammarReview = {
          example: example ?? prior!.example,
          delayed: (prior?.delayed ?? 0) + Number(delayed),
          recalled: (prior?.recalled ?? 0) + Number(delayed && rating === "good"),
        };
      }
      updatedCard.firstReviewedOn = previous?.reps ? previous.firstReviewedOn : getTodayHanoi();
      return {
        ...prev,
        ...touchStudyActivity(prev),
        srs: {
          ...prev.srs,
          [vocabId]: updatedCard,
        },
      };
    });
  }, [setState]);

  const markDayStep = useCallback(
    (
      dayNumber: number,
      step: keyof Pick<DayProgressRecord, "vocabDone" | "grammarDone" | "readingDone" | "listeningDone" | "speakingDone" | "writingDone">,
      result?: PracticeScore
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
              [step]: existing[step] || !result || result.correct === result.total,
              ...(result && step === "readingDone" ? { readingResult: { ...result, updatedAt: Date.now() } } : {}),
              ...(result && step === "listeningDone" ? { listeningResult: { ...result, updatedAt: Date.now() } } : {}),
            },
          },
        };
      });
    },
    [setState]
  );

  const setWritingMark=useCallback((attemptId:string,promptId:string,mark:number|undefined)=>{
    void setState(prev=>({...prev,attempts:prev.attempts.map(a=>{
      if(a.id!==attemptId || !a.writingAnswers?.[promptId]?.trim())return a;
      const writingMarks={...a.writingMarks};
      if(mark===undefined)delete writingMarks[promptId];
      else writingMarks[promptId]=mark;
      return {...a,writingMarks,writingMarkedAt:Date.now()};
    })}));
  },[setState]);

  const submitQuizAttempt = useCallback(
    ({
      dayNumber,
      examId,
      examPoints,
      questions,
      answers,
      durationSec,
    }: {
      dayNumber?: number;
      examId?: string;
      examPoints?: TestAttemptRecord["examPoints"];
      questions: QuestionItem[];
      answers: Record<string, string>;
      durationSec: number;
    }): TestAttemptRecord => {
      let correctCount = 0;
      const skippedQuestionIds: string[] = [];
      const wrongQuestionIds: string[] = [];
      const wrongQuestions: QuestionItem[] = [];
      const skillAccuracy: Partial<Record<SkillType, { correct: number; total: number }>> = {};

      for (const q of questions) {
        const userAns = (answers[q.id] ?? "").trim();
        if (!userAns) {
          skippedQuestionIds.push(q.id);
          continue;
        }
        const isCorrect = answersMatch(userAns, q.answer);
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
        id: "att-" + (globalThis.crypto?.randomUUID?.() ?? Date.now() + "-" + Math.random().toString(36).slice(2)),
        dayNumber,
        examId,
        ...(examPoints ? { examPoints } : {}),
        score: correctCount,
        totalQuestions,
        percentage,
        wrongQuestionIds,
        ...(examId ? { skippedQuestionIds } : {}),
        ...(examId === "topik-2-complete" ? {
          writingAnswers: Object.fromEntries(Object.entries(answers).filter(([key])=>key.startsWith("w-q"))),
        } : {}),
        skillAccuracy,
        durationSec,
        createdAt: new Date().toISOString(),
      };

      setState((prev) => {
        const nextMistakes = withMistakes(prev.mistakes, wrongQuestions, attempt.createdAt);

        const nextSettings = { ...prev.settings };
        const nextProgress = { ...prev.progress };

        if (dayNumber && dayNumber <= prev.settings.currentDay) {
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
            completedAt: passed
              ? existingDay.completedAt ?? new Date().toISOString()
              : existingDay.completedAt,
          };

          if (passed && dayNumber === prev.settings.currentDay) {
            nextSettings.currentDay = Math.min(180, dayNumber + 1);
          }
        }

        return {
          ...prev,
          ...touchStudyActivity(prev),
          settings: nextSettings,
          progress: nextProgress,
          mistakes: nextMistakes,
          attempts: [attempt, ...prev.attempts].filter((a, index) => index < 100 || a.examId),
        };
      });

      return attempt;
    },
    [setState]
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
            updatedAt: Date.now(),
            lastWrongAt: isCorrect ? entry.lastWrongAt : new Date().toISOString(),
            wrongCount: isCorrect ? entry.wrongCount : entry.wrongCount + 1,
          },
        },
      };
    });
  }, [setState]);

  const addMistakes = useCallback((questions: QuestionItem[]) => {
    if (!questions.length) return;
    void setState((prev) => ({
      ...prev,
      ...touchStudyActivity(prev),
      mistakes: withMistakes(prev.mistakes, questions, new Date().toISOString()),
    }));
  }, [setState]);

  const recordSpeaking = useCallback((attempt: SpeakingAttempt) => {
    const key = speakingKey(attempt.ko);
    void setState((prev) => ({
      ...prev,
      ...touchStudyActivity(prev),
      speaking: { ...prev.speaking, [key]: nextSpeakingRecord(prev.speaking?.[key], attempt) },
    }));
  }, [setState]);

  const recordReadingSpeed = useCallback((entry: Omit<ReadingSpeedRecord, "at">) => {
    void setState((prev) => ({
      ...prev,
      ...touchStudyActivity(prev),
      readingSpeed: [...(prev.readingSpeed ?? []), { ...entry, at: Date.now() }].slice(-MAX_READING_SPEEDS),
    }));
  }, [setState]);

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
    [setState]
  );

  const addCustomVocab = useCallback(
    async (input: {
      korean: string;
      vietnamese: string;
      pronunciation?: string;
      pos?: string;
      level?: TopikLevel;
      exampleKo?: string;
      exampleVi?: string;
    }): Promise<VocabItem | null> => {
      const korean = input.korean.trim().normalize("NFC");
      const item: VocabItem = {
        id: `v-custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        dayNumber: 0,
        korean,
        pronunciation: (input.pronunciation?.trim() || toPhoneticHangul(korean)),
        vietnamese: input.vietnamese.trim(),
        pos: input.pos?.trim() || "custom",
        level: input.level || "TOPIK_1",
        exampleKo: input.exampleKo?.trim() || `${korean}.`,
        exampleVi: input.exampleVi?.trim() || input.vietnamese.trim(),
      };
      const nowIso = new Date().toISOString();
      const saved = await setState((prev) => {
        const key = (value: string) => value.trim().normalize("NFC").toLowerCase().replace(/\s+/g, " ");
        const duplicate = prev.customVocab?.some((v) =>
          key(v.korean) === key(korean) && key(v.vietnamese) === key(item.vietnamese)
        );
        if (duplicate) return prev;
        return {
          ...prev,
          ...touchStudyActivity(prev),
          customVocab: [item, ...(prev.customVocab ?? [])],
          srs: {
            ...prev.srs,
            [item.id]: {
              vocabId: item.id,
              state: 0,
              stability: 0,
              difficulty: 5,
              elapsedDays: 0,
              scheduledDays: 0,
              reps: 0,
              lapses: 0,
              dueAt: nowIso,
            },
          },
        };
      });
      return saved.customVocab?.some((v) => v.id === item.id) ? item : null;
    },
    [setState]
  );

  const deleteCustomVocab = useCallback((vocabId: string) => {
    setState((prev) => {
      const nextSrs = { ...prev.srs };
      delete nextSrs[vocabId];
      return {
        ...prev,
        deletedVocab: { ...prev.deletedVocab, [vocabId]: Date.now() },
        customVocab: (prev.customVocab ?? []).filter((v) => v.id !== vocabId),
        srs: nextSrs,
      };
    });
  }, [setState]);

  const queueVocabForSrs = useCallback((queuedId: string) => {
    const vocabId = canonicalSrsId(queuedId);
    const nowIso = new Date().toISOString();
    setState((prev) => {
      if (prev.srs[vocabId]) {
        return {
          ...prev,
          srs: {
            ...prev.srs,
            [vocabId]: { ...prev.srs[vocabId], dueAt: nowIso },
          },
        };
      }
      return {
        ...prev,
        srs: {
          ...prev.srs,
          [vocabId]: {
            vocabId,
            state: 0,
            stability: 0,
            difficulty: 5,
            elapsedDays: 0,
            scheduledDays: 0,
            reps: 0,
            lapses: 0,
            dueAt: nowIso,
          },
        },
      };
    });
  }, [setState]);

  const resetProgress = useCallback(() => {
    void setState(() => createResetState());
  }, [setState]);

  const restoreBackup = useCallback(async (backup: LocalStoreState) => {
    await setState(() => asRestoredBackup(backup), true);
  }, [setState]);

  const [dueTime, refreshDue] = useState(Date.now);
  useEffect(() => {
    let next = Infinity;
    const now = Date.now();
    for (const card of Object.values(state.srs)) {
      const due = Date.parse(card.dueAt);
      if (due > now) next = Math.min(next, due);
    }
    const refresh = () => refreshDue(Date.now());
    const timer = Number.isFinite(next) ? setTimeout(refresh, Math.min(next - now + 1, 2147483647)) : undefined;
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, [state.srs, dueTime]);

  const dueSrsIds = useMemo(
    () => {
      const now = new Date(Math.max(dueTime, Date.now()));
      return Object.values(state.srs)
        .filter((card) => isCardDue(card, now))
        .map((c) => c.vocabId);
    },
    [state.srs, dueTime]
  );

  const unresolvedMistakesCount = useMemo(
    () => Object.values(state.mistakes).filter((m) => !m.resolved).length,
    [state.mistakes]
  );

  // Components look cards up by lesson vocab id; later duplicates resolve to the shared card.
  const srsView = useMemo(() => withSrsAliasView(state.srs), [state.srs]);
  const publicState = useMemo(() => ({ ...state, srs: srsView }), [state, srsView]);

  const completedDaysCount = useMemo(
    () => Object.values(state.progress).filter((p) => Boolean(p.completedAt)).length,
    [state.progress]
  );

  return (
    <StoreContext.Provider
      value={{
        today,
        currentStreak: activeStreak(state.settings.lastStudyDate, state.settings.streakCount, today),
        state: publicState,
        hydrated,
        supabaseEnabled,
        userId,
        userEmail,
        syncStatus,
        lastSyncedAt,
        syncNow,
        updateSettings,
        rememberPosition,
        markSeoulCorrect,
        setTextbookPart,
        recordVocabReview,
        markDayStep,
        setWritingMark,
        submitQuizAttempt,
        resolveMistakeAnswer,
        addMistakes,
        recordSpeaking,
        recordReadingSpeed,
        saveWritingSubmission,
        addCustomVocab,
        deleteCustomVocab,
        queueVocabForSrs,
        dueSrsIds,
        unresolvedMistakesCount,
        completedDaysCount,
        resetProgress,
        restoreBackup,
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
