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
import { getTodayHanoi } from "@/lib/utils";
import { activeStreak, studyStreaks } from "@/lib/study-plan";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

const STORAGE_KEY = "topik180_state_v1";

export type SyncStatus = "local" | "syncing" | "synced" | "error";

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
      romanizationMode: "back",
      textbookTrack: "thth",
    },
    srs: {},
    progress: {},
    attempts: [],
    mistakes: {},
    writingHistory: [],
    studyDates: {},
    customVocab: [],
  };
}

// Older snapshots only counted passing quizzes. Rebuild from the same days as the heatmap.
function withStudyStreak(state: LocalStoreState): LocalStoreState {
  const streaks = studyStreaks(state.studyDates, getTodayHanoi());
  return {
    ...state,
    settings: {
      ...state.settings,
      ...streaks,
      longestStreak: Math.max(state.settings.longestStreak, streaks.longestStreak),
    },
  };
}

export function mergeStates(local: LocalStoreState, remote: Partial<LocalStoreState>): LocalStoreState {
  const remoteSettings = remote.settings ?? ({} as Partial<UserSettings>);
  const mergedProgress: Record<number, DayProgressRecord> = { ...local.progress };
  for (const [dayKey, rProg] of Object.entries(remote.progress ?? {})) {
    const dayNum = Number(dayKey);
    const lProg = mergedProgress[dayNum];
    if (!lProg) {
      mergedProgress[dayNum] = rProg;
    } else {
      mergedProgress[dayNum] = {
        dayNumber: dayNum,
        vocabDone: lProg.vocabDone || rProg.vocabDone,
        grammarDone: lProg.grammarDone || rProg.grammarDone,
        readingDone: lProg.readingDone || rProg.readingDone,
        listeningDone: lProg.listeningDone || rProg.listeningDone,
        speakingDone: lProg.speakingDone || rProg.speakingDone,
        writingDone: lProg.writingDone || rProg.writingDone,
        readingResult: (lProg.readingResult?.updatedAt ?? -1) >= (rProg.readingResult?.updatedAt ?? -1) ? lProg.readingResult : rProg.readingResult,
        listeningResult: (lProg.listeningResult?.updatedAt ?? -1) >= (rProg.listeningResult?.updatedAt ?? -1) ? lProg.listeningResult : rProg.listeningResult,
        quizScore: lProg.quizScore === undefined ? rProg.quizScore : Math.max(lProg.quizScore, rProg.quizScore ?? 0),
        completedAt: lProg.completedAt ?? rProg.completedAt,
      };
    }
  }

  const mergedSrs = { ...local.srs };
  for (const [id, rCard] of Object.entries(remote.srs ?? {})) {
    const lCard = mergedSrs[id];
    if (!lCard) {
      mergedSrs[id] = rCard;
    } else {
      const lTime = lCard.lastReviewAt ? new Date(lCard.lastReviewAt).getTime() : 0;
      const rTime = rCard.lastReviewAt ? new Date(rCard.lastReviewAt).getTime() : 0;
      mergedSrs[id] = rTime >= lTime ? rCard : lCard;
    }
  }

  const mergedMistakes = { ...local.mistakes };
  for (const [id, rM] of Object.entries(remote.mistakes ?? {})) {
    const lM = mergedMistakes[id];
    if (!lM) {
      mergedMistakes[id] = rM;
    } else {
      const localTime = lM.updatedAt ?? Date.parse(lM.lastWrongAt);
      const remoteTime = rM.updatedAt ?? Date.parse(rM.lastWrongAt);
      const newest = remoteTime === localTime
        ? (rM.consecutiveCorrect > lM.consecutiveCorrect ? rM : lM)
        : (remoteTime > localTime ? rM : lM);
      mergedMistakes[id] = {
        ...newest,
        wrongCount: Math.max(lM.wrongCount, rM.wrongCount),
      };
    }
  }

  const attemptsMap = new Map<string, TestAttemptRecord>();
  for (const a of [...(remote.attempts ?? []), ...local.attempts]) {
    const previous=attemptsMap.get(a.id);
    if ((previous?.writingMarkedAt ?? 0) <= (a.writingMarkedAt ?? 0)) attemptsMap.set(a.id, a);
  }
  const mergedAttempts = Array.from(attemptsMap.values())
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .filter((a, index) => index < 100 || a.examId);

  const writingMap = new Map<string, LocalStoreState["writingHistory"][number]>();
  for (const w of [...(remote.writingHistory ?? []), ...local.writingHistory]) {
    writingMap.set(w.id, w);
  }
  const mergedWriting = Array.from(writingMap.values())
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 50);

  const mergedStudyDates: Record<string, number> = { ...local.studyDates };
  for (const [date, count] of Object.entries(remote.studyDates ?? {})) {
    mergedStudyDates[date] = Math.max(mergedStudyDates[date] ?? 0, count);
  }

  const customVocabMap = new Map<string, VocabItem>();
  for (const cv of [...(remote.customVocab ?? []), ...(local.customVocab ?? [])]) {
    customVocabMap.set(cv.id, cv);
  }
  const deletedVocab = { ...local.deletedVocab };
  for (const [id, at] of Object.entries(remote.deletedVocab ?? {})) {
    deletedVocab[id] = Math.max(at, deletedVocab[id] ?? 0);
  }
  for (const id of Object.keys(deletedVocab)) {
    customVocabMap.delete(id);
    delete mergedSrs[id];
  }
  const mergedCustomVocab = Array.from(customVocabMap.values());
  const positions = { ...local.positions };
  for (const [key, position] of Object.entries(remote.positions ?? {})) {
    if (!positions[+key] || position.updatedAt > positions[+key].updatedAt) positions[+key] = position;
  }

  const textbookParts = { ...local.textbookParts };
  for (const [key, value] of Object.entries(remote.textbookParts ?? {})) {
    if (!textbookParts[key] || value.updatedAt > textbookParts[key].updatedAt) textbookParts[key] = value;
  }

  return {
    positions,
    textbookParts,
    seoulCorrect: Array.from(new Set([...(local.seoulCorrect ?? []), ...(remote.seoulCorrect ?? [])])),
    settings: {
      ...local.settings,
      ...remoteSettings,
      currentDay: Math.max(local.settings.currentDay, remoteSettings.currentDay ?? 1),
      longestStreak: Math.max(local.settings.longestStreak, remoteSettings.longestStreak ?? 0),
    },
    srs: mergedSrs,
    progress: mergedProgress,
    attempts: mergedAttempts,
    mistakes: mergedMistakes,
    writingHistory: mergedWriting,
    studyDates: mergedStudyDates,
    customVocab: mergedCustomVocab,
    deletedVocab,
  };
}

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
  const skipNextPushRef = useRef(false);
  const lastRaw = useRef<string | null>(null);

  // Read the current snapshot even if the browser delayed a background tab's storage event.
  const readLatest = useCallback((raw: string | null) => {
    if (raw === lastRaw.current) return stateRef.current;
    const parsed: Partial<LocalStoreState> = raw ? JSON.parse(raw) : {};
    const defaults = createInitialState();
    return withStudyStreak({
      ...defaults,
      ...parsed,
      settings: { ...defaults.settings, ...parsed.settings },
    });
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

  // Pull & smart-merge from Supabase Cloud on login
  const pullAndMergeFromCloud = useCallback(
    async (uid: string) => {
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

        if (data?.state_json && Object.keys(data.state_json as object).length > 0) {
          skipNextPushRef.current = true;
          const merged = await setState((current) =>
            mergeStates(current, data.state_json as Partial<LocalStoreState>)
          );
          await pushToCloud(uid, merged);
        } else {
          await pushToCloud(uid, stateRef.current);
        }
      } catch {
        setSyncStatus("error");
      }
    },
    [pushToCloud, setState]
  );

  // Watch Supabase Auth session
  useEffect(() => {
    if (!supabaseEnabled || !hydrated) return;
    const sb = createClient();
    if (!sb) return;

    sb.auth.getUser().then(({ data }) => {
      const user = data.user;
      if (user) {
        setUserId(user.id);
        setUserEmail(user.email ?? null);
        pullAndMergeFromCloud(user.id);
      } else {
        setUserId(null);
        setUserEmail(null);
        setSyncStatus("local");
      }
    });

    const { data: sub } = sb.auth.onAuthStateChange((_event, session) => {
      const user = session?.user ?? null;
      if (user) {
        setUserId(user.id);
        setUserEmail(user.email ?? null);
        pullAndMergeFromCloud(user.id);
      } else {
        setUserId(null);
        setUserEmail(null);
        setSyncStatus("local");
      }
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, [supabaseEnabled, hydrated, pullAndMergeFromCloud]);

  // Debounced auto-push to Supabase Cloud whenever state changes while signed in
  useEffect(() => {
    if (!hydrated || !userId || !supabaseEnabled) return;
    if (skipNextPushRef.current) {
      skipNextPushRef.current = false;
      return;
    }
    const timer = setTimeout(() => {
      pushToCloud(userId, state);
    }, 900);
    return () => clearTimeout(timer);
  }, [state, hydrated, userId, supabaseEnabled, pushToCloud]);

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
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...partial },
    }));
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

  const recordVocabReview = useCallback((vocabId: string, rating: ReviewRating, example?: number) => {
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
        const nextMistakes = { ...prev.mistakes };
        for (const wq of wrongQuestions) {
          const old = nextMistakes[wq.id];
          nextMistakes[wq.id] = {
            questionId: wq.id,
            question: wq,
            wrongCount: (old?.wrongCount ?? 0) + 1,
            consecutiveCorrect: 0,
            resolved: false,
            updatedAt: Date.now(),
            lastWrongAt: attempt.createdAt,
          };
        }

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

  const queueVocabForSrs = useCallback((vocabId: string) => {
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
    void setState(createInitialState);
  }, [setState]);

  const restoreBackup = useCallback(async (backup: LocalStoreState) => {
    await setState(() => backup, true);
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

  const completedDaysCount = useMemo(
    () => Object.values(state.progress).filter((p) => Boolean(p.completedAt)).length,
    [state.progress]
  );

  return (
    <StoreContext.Provider
      value={{
        today,
        currentStreak: activeStreak(state.settings.lastStudyDate, state.settings.streakCount, today),
        state,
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
