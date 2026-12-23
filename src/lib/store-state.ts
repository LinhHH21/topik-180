// Pure state helpers behind StoreProvider: defaults, loading persisted JSON, cloud merges.
// Kept free of React so they can be exercised directly from Node scripts and tests.
import type {
  DayProgressRecord,
  LocalStoreState,
  TestAttemptRecord,
  UserSettings,
  VocabItem,
} from "@/types/curriculum";
import { getTodayHanoi } from "@/lib/utils";
import { studyStreaks } from "@/lib/study-plan";
import { migrateSrsAliases } from "@/lib/srs/aliases";

export const STORAGE_KEY = "topik180_state_v1";
export const MAX_READING_SPEEDS = 200;

export function createInitialState(): LocalStoreState {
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

/** A wiped state whose timestamp makes every device drop data recorded before it. */
export function createResetState(now = Date.now()): LocalStoreState {
  const fresh = createInitialState();
  return { ...fresh, resetAt: now, settings: { ...fresh.settings, updatedAt: now } };
}

/** A restored backup replaces progress everywhere, exactly like a reset followed by the backup. */
export function asRestoredBackup(backup: LocalStoreState, now = Date.now()): LocalStoreState {
  return { ...backup, srs: migrateSrsAliases(backup.srs), resetAt: now };
}

// Older snapshots only counted passing quizzes. Rebuild from the same days as the heatmap.
export function withStudyStreak(state: LocalStoreState): LocalStoreState {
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

/** Parsed persisted JSON, or null when it is not a readable state object. */
export function parsePersisted(raw: string | null): Partial<LocalStoreState> | null {
  if (raw === null) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    const settings = (parsed as { settings?: unknown }).settings;
    if (settings !== undefined && (!settings || typeof settings !== "object")) return null;
    return parsed as Partial<LocalStoreState>;
  } catch {
    return null;
  }
}

export function hydrateState(parsed: Partial<LocalStoreState>): LocalStoreState {
  const defaults = createInitialState();
  const state = withStudyStreak({
    ...defaults,
    ...parsed,
    settings: { ...defaults.settings, ...parsed.settings },
  });
  const srs = migrateSrsAliases(state.srs);
  return srs === state.srs ? state : { ...state, srs };
}

/**
 * Copies an unreadable snapshot aside before anything overwrites it. Returns false when the
 * copy could not be stored, in which case the caller must not overwrite the original.
 */
export function rescueCorruptState(
  storage: Pick<Storage, "getItem" | "setItem" | "key" | "length">,
  raw: string,
  now = Date.now()
): boolean {
  try {
    const prefix = STORAGE_KEY + ".corrupt-";
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i);
      if (key?.startsWith(prefix) && storage.getItem(key) === raw) return true;
    }
    storage.setItem(prefix + now, raw);
    return true;
  } catch {
    return false;
  }
}

/** Settings fields that record progress rather than a preference the learner chose. */
const PROGRESS_SETTINGS = new Set<string>(["currentDay", "streakCount", "longestStreak", "lastStudyDate", "updatedAt"]);

/** Applies a settings edit, stamping `updatedAt` only when a preference actually changed. */
export function applySettingsUpdate(settings: UserSettings, partial: Partial<UserSettings>, now = Date.now()): UserSettings {
  const changed = (Object.keys(partial) as (keyof UserSettings)[]).filter((key) => settings[key] !== partial[key]);
  if (!changed.length) return settings;
  const preference = changed.some((key) => !PROGRESS_SETTINGS.has(key));
  return { ...settings, ...partial, ...(preference ? { updatedAt: now } : {}) };
}

/** True when anything other than the resume positions differs (positions alone never trigger a push). */
export function hasSyncableChanges(next: LocalStoreState, synced: LocalStoreState | null): boolean {
  if (!synced) return true;
  const keys = new Set([...Object.keys(next), ...Object.keys(synced)] as (keyof LocalStoreState)[]);
  keys.delete("positions");
  for (const key of keys) if (next[key] !== synced[key]) return true;
  return false;
}

const hanoiDay = (ms: number) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh", year: "numeric", month: "2-digit", day: "2-digit" })
    .format(new Date(ms));

function pickEntries<T>(record: Record<string, T> | undefined, keep: (value: T, key: string) => boolean) {
  return Object.fromEntries(Object.entries(record ?? {}).filter(([key, value]) => keep(value, key)));
}

/**
 * Drops everything a device recorded before `cutoff` (a reset or restore on another device).
 * Records without a usable timestamp predate the reset as far as we can tell and are dropped.
 */
export function discardBefore(state: Partial<LocalStoreState>, cutoff: number): Partial<LocalStoreState> {
  const after = (time: number | string | undefined) => {
    const ms = typeof time === "string" ? Date.parse(time) : time;
    return ms !== undefined && Number.isFinite(ms) && ms > cutoff;
  };
  const cutoffDay = hanoiDay(cutoff);
  return {
    ...state,
    srs: pickEntries(state.srs, (card) => after(card.lastReviewAt)),
    progress: pickEntries(state.progress, (day) =>
      after(day.completedAt) || after(day.readingResult?.updatedAt) || after(day.listeningResult?.updatedAt)),
    attempts: (state.attempts ?? []).filter((attempt) => after(attempt.createdAt)),
    mistakes: pickEntries(state.mistakes, (entry) => after(entry.updatedAt ?? entry.lastWrongAt)),
    writingHistory: (state.writingHistory ?? []).filter((entry) => after(entry.createdAt)),
    studyDates: pickEntries(state.studyDates, (_, date) => date >= cutoffDay),
    customVocab: (state.customVocab ?? []).filter((item) => after(Number(/^v-custom-(\d+)/.exec(item.id)?.[1]))),
    deletedVocab: pickEntries(state.deletedVocab, (at) => after(at)),
    positions: pickEntries(state.positions, (position) => after(position.updatedAt)),
    textbookParts: pickEntries(state.textbookParts, (part) => after(part.updatedAt)),
    speaking: pickEntries(state.speaking, (record) => after(record.updatedAt)),
    readingSpeed: (state.readingSpeed ?? []).filter((entry) => after(entry.at)),
    seoulCorrect: [],
  };
}

export function mergeStates(localInput: LocalStoreState, remoteInput: Partial<LocalStoreState>): LocalStoreState {
  const localReset = localInput.resetAt ?? 0;
  const remoteReset = remoteInput.resetAt ?? 0;
  const cutoff = Math.max(localReset, remoteReset);
  // The side that has not seen the newest reset only contributes what it recorded afterwards.
  const localStale = localReset < cutoff;
  const remoteStale = remoteReset < cutoff;
  const local = localStale ? { ...localInput, ...discardBefore(localInput, cutoff) } as LocalStoreState : localInput;
  const remote = remoteStale ? discardBefore(remoteInput, cutoff) : remoteInput;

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
    const previous = attemptsMap.get(a.id);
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

  const speaking = { ...local.speaking };
  for (const [key, value] of Object.entries(remote.speaking ?? {})) {
    if (!speaking[key] || value.updatedAt > speaking[key].updatedAt) speaking[key] = value;
  }
  const readingSpeed = Array.from(
    new Map([...(remote.readingSpeed ?? []), ...(local.readingSpeed ?? [])].map((entry) => [entry.at, entry])).values()
  )
    .sort((a, b) => a.at - b.at)
    .slice(-MAX_READING_SPEEDS);

  return {
    speaking,
    readingSpeed,
    positions,
    textbookParts,
    seoulCorrect: Array.from(new Set([...(local.seoulCorrect ?? []), ...(remote.seoulCorrect ?? [])])),
    settings: mergeSettings(localInput.settings, remoteInput.settings, localStale, remoteStale, cutoff),
    srs: migrateSrsAliases(mergedSrs),
    progress: mergedProgress,
    attempts: mergedAttempts,
    mistakes: mergedMistakes,
    writingHistory: mergedWriting,
    studyDates: mergedStudyDates,
    customVocab: mergedCustomVocab,
    deletedVocab,
    ...(cutoff ? { resetAt: cutoff } : {}),
  };
}

function mergeSettings(
  local: UserSettings,
  remote: Partial<UserSettings> | undefined,
  localStale: boolean,
  remoteStale: boolean,
  cutoff: number
): UserSettings {
  const remoteSettings = remote ?? {};
  const localTime = local.updatedAt ?? 0;
  const remoteTime = remoteSettings.updatedAt ?? 0;
  // A stale device's preferences only count if the learner edited them after the reset.
  const localUsable = !localStale || localTime > cutoff;
  const remoteUsable = !remoteStale || remoteTime > cutoff;
  // Ties keep the historical behaviour (remote wins), so legacy snapshots without a stamp still sync.
  const preferRemote = remoteUsable && (!localUsable || remoteTime >= localTime);
  const preferences: UserSettings = preferRemote ? { ...local, ...remoteSettings } : local;
  // Progress fields only grow (placement and quizzes move forward), except across a reset.
  const progressSides = [
    ...(localStale ? [] : [local]),
    ...(remoteStale ? [] : [remoteSettings]),
  ];
  const freshest = remoteStale ? local : localStale ? { ...local, ...remoteSettings } : preferences;
  return {
    ...preferences,
    streakCount: freshest.streakCount,
    lastStudyDate: freshest.lastStudyDate,
    currentDay: Math.max(1, ...progressSides.map((side) => side.currentDay ?? 1)),
    longestStreak: Math.max(0, ...progressSides.map((side) => side.longestStreak ?? 0)),
  };
}
