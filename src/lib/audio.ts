"use client";

import type { DialogueLine } from "@/types/curriculum";

export type AudioPlaybackState = "idle" | "loading" | "playing";

// 1-sample silent WAV used to synchronously unlock HTMLAudioElement inside an iOS user gesture
const SILENT_WAV_DATA_URI =
  "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";

const FETCH_TIMEOUT_MS = 3500;
const MAX_BLOB_CACHE = 250;

let sharedAudio: HTMLAudioElement | null = null;
let audioUnlocked = false;
let playSeq = 0;
let activeAbortController: AbortController | null = null;
let currentState: AudioPlaybackState = "idle";

const blobUrlCache = new Map<string, string>();
const inFlightFetches = new Map<string, Promise<string>>();
const stateListeners = new Set<(state: AudioPlaybackState) => void>();

function setAudioState(next: AudioPlaybackState) {
  if (currentState === next) return;
  currentState = next;
  stateListeners.forEach((fn) => fn(next));
}

export function subscribeAudioState(listener: (state: AudioPlaybackState) => void): () => void {
  stateListeners.add(listener);
  listener(currentState);
  return () => {
    stateListeners.delete(listener);
  };
}

// Preferred speed for listen buttons that do not pass their own rate. Remembered per device.
export type AudioSpeed = 0.8 | 1;
const SPEED_KEY = "topik180_audio_speed_v1";
const speedListeners = new Set<() => void>();

export function getAudioSpeed(): AudioSpeed {
  if (typeof window === "undefined") return 1;
  try {
    return localStorage.getItem(SPEED_KEY) === "0.8" ? 0.8 : 1;
  } catch {
    return 1;
  }
}

export function setAudioSpeed(speed: AudioSpeed) {
  try {
    if (speed === 1) localStorage.removeItem(SPEED_KEY);
    else localStorage.setItem(SPEED_KEY, String(speed));
  } catch {
    // Storage may be disabled; the choice then lasts until reload.
  }
  speedListeners.forEach((fn) => fn());
}

export function subscribeAudioSpeed(listener: () => void): () => void {
  speedListeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === SPEED_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    speedListeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getSharedAudio(): HTMLAudioElement | null {
  if (typeof window === "undefined") return null;
  if (!sharedAudio) {
    sharedAudio = new Audio();
    sharedAudio.preload = "auto";
    // Required attribute for reliable inline playback on iOS Safari / PWA
    sharedAudio.setAttribute("playsinline", "true");
  }
  return sharedAudio;
}

/**
 * Unlock sharedAudio synchronously inside a user tap/click so subsequent
 * async playback (after fetch() -> Blob URL) is never blocked on iOS Safari / PWA.
 */
function unlockAudioForIOS(audio: HTMLAudioElement) {
  if (audioUnlocked) return;
  try {
    audio.src = SILENT_WAV_DATA_URI;
    audio.muted = true;
    const p = audio.play();
    if (p && typeof p.then === "function") {
      p.then(() => {
        if (audio.src === SILENT_WAV_DATA_URI) {
          audio.pause();
        }
        audio.muted = false;
        audioUnlocked = true;
      }).catch(() => {
        audio.muted = false;
      });
    } else {
      audio.muted = false;
      audioUnlocked = true;
    }
  } catch {
    audio.muted = false;
  }
}

function cacheBlobUrl(src: string, blobUrl: string) {
  if (blobUrlCache.size >= MAX_BLOB_CACHE) {
    const oldestKey = blobUrlCache.keys().next().value;
    if (oldestKey) {
      const oldUrl = blobUrlCache.get(oldestKey);
      blobUrlCache.delete(oldestKey);
      if (oldUrl) URL.revokeObjectURL(oldUrl);
    }
  }
  blobUrlCache.set(src, blobUrl);
}

async function fetchAudioAsBlobUrl(src: string, externalSignal?: AbortSignal): Promise<string> {
  const cached = blobUrlCache.get(src);
  if (cached) return cached;

  const existing = inFlightFetches.get(src);
  if (existing) return existing;

  const promise = (async () => {
    const timeoutController = new AbortController();
    const timer = setTimeout(() => timeoutController.abort(), FETCH_TIMEOUT_MS);

    const onExternalAbort = () => timeoutController.abort();
    externalSignal?.addEventListener("abort", onExternalAbort, { once: true });

    try {
      // Standard GET without Range header: zero Range/206 stalls on iOS Safari & Chrome,
      // and Service Worker cleanly caches the full 200 OK audio/mpeg offline!
      const res = await fetch(src, {
        signal: timeoutController.signal,
        credentials: "same-origin",
      });
      if (!res.ok) {
        throw new Error(`TTS HTTP ${res.status}`);
      }
      const blob = await res.blob();
      if (blob.size < 100) {
        throw new Error("Empty audio blob");
      }
      const blobUrl = URL.createObjectURL(blob);
      cacheBlobUrl(src, blobUrl);
      return blobUrl;
    } finally {
      clearTimeout(timer);
      externalSignal?.removeEventListener("abort", onExternalAbort);
      inFlightFetches.delete(src);
    }
  })();

  inFlightFetches.set(src, promise);
  return promise;
}

export function stopKoreanAudio() {
  playSeq += 1;
  if (activeAbortController) {
    activeAbortController.abort();
    activeAbortController = null;
  }
  if (typeof window === "undefined") return;
  if (sharedAudio) {
    sharedAudio.onended = null;
    sharedAudio.onerror = null;
    sharedAudio.onplaying = null;
    sharedAudio.pause();
    try {
      sharedAudio.currentTime = 0;
    } catch {
      // ignore if media not loaded yet
    }
  }
  if ("speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
  setAudioState("idle");
}

export function buildTtsUrl(text: string): string {
  return `/api/tts?lang=ko&text=${encodeURIComponent(text.trim())}`;
}

// Low-concurrency background prefetcher so clicking "Nghe" plays in < 10ms!
let prefetchQueue: string[] = [];
let prefetchRunning = false;

async function drainPrefetchQueue() {
  if (prefetchRunning || typeof window === "undefined") return;
  prefetchRunning = true;
  try {
    while (prefetchQueue.length > 0) {
      const batch = prefetchQueue.splice(0, 2);
      await Promise.all(
        batch.map((src) =>
          blobUrlCache.has(src)
            ? Promise.resolve()
            : fetchAudioAsBlobUrl(src).catch(() => undefined)
        )
      );
    }
  } finally {
    prefetchRunning = false;
  }
}

export function prefetchKoreanAudio(texts: (string | undefined | null)[]) {
  if (typeof window === "undefined") return;
  const connection = (navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
  }).connection;
  if (connection?.saveData || connection?.effectiveType?.includes("2g") || !navigator.onLine) return;
  const uniqueUrls: string[] = [];
  for (const raw of texts) {
    const trimmed = (raw ?? "").trim();
    if (!trimmed) continue;
    const url = buildTtsUrl(trimmed);
    if (!blobUrlCache.has(url) && !inFlightFetches.has(url) && !prefetchQueue.includes(url)) {
      uniqueUrls.push(url);
    }
  }
  if (uniqueUrls.length === 0) return;
  // Cap queue size so we never flood mobile bandwidth
  prefetchQueue = [...prefetchQueue, ...uniqueUrls.slice(0, 3)].slice(-4);
  void drainPrefetchQueue();
}

export function playKoreanAudio(
  text: string,
  options?: { audioUrl?: string; rate?: number; pitch?: number; onEnd?: () => void }
) {
  if (typeof window === "undefined") return;
  const trimmed = text.trim();
  if (!trimmed) {
    options?.onEnd?.();
    return;
  }

  stopKoreanAudio();
  const seq = playSeq;
  const rate = options?.rate ?? getAudioSpeed();
  const audio = getSharedAudio();

  const fallbackSpeak = () => {
    if (seq !== playSeq) return;
    speakKoreanTTS(trimmed, rate, options?.pitch ?? 1.0, seq, options?.onEnd);
  };

  if (!audio) {
    fallbackSpeak();
    return;
  }

  const src = options?.audioUrl || buildTtsUrl(trimmed);

  const playFromBlobUrl = (blobUrl: string) => {
    if (seq !== playSeq) return;
    audio.muted = false;
    audio.src = blobUrl;
    audio.playbackRate = rate;

    audio.onplaying = () => {
      if (seq === playSeq) setAudioState("playing");
    };
    audio.onended = () => {
      if (seq === playSeq) {
        setAudioState("idle");
        options?.onEnd?.();
      }
    };
    audio.onerror = () => {
      if (seq === playSeq) fallbackSpeak();
    };

    const p = audio.play();
    if (p && typeof p.then === "function") {
      p.then(() => {
        audioUnlocked = true;
      }).catch((err: unknown) => {
        if (seq !== playSeq) return;
        const name = err instanceof Error ? err.name : "";
        // If autoplay was blocked before any user click, do NOT spam Chrome speechSynthesis
        if (name === "NotAllowedError") {
          setAudioState("idle");
          options?.onEnd?.();
          return;
        }
        fallbackSpeak();
      });
    }
  };

  // Fast path: already in RAM cache -> synchronous <10ms playback!
  const cachedBlobUrl = blobUrlCache.get(src);
  if (cachedBlobUrl) {
    setAudioState("playing");
    playFromBlobUrl(cachedBlobUrl);
    return;
  }

  // Slow path: unlock iOS audio synchronously inside the click gesture, then fetch with strict 3.5s timeout
  unlockAudioForIOS(audio);
  setAudioState("loading");

  const controller = new AbortController();
  activeAbortController = controller;

  fetchAudioAsBlobUrl(src, controller.signal)
    .then((blobUrl) => {
      if (seq !== playSeq) return;
      playFromBlobUrl(blobUrl);
    })
    .catch(() => {
      if (seq !== playSeq) return;
      // Network timeout (>3.5s) or offline -> instant browser TTS fallback
      fallbackSpeak();
    });
}

function speakKoreanTTS(
  text: string,
  rate = 1.0,
  pitch = 1.0,
  seq = playSeq,
  onEnd?: () => void
) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    setAudioState("idle");
    onEnd?.();
    return;
  }

  setAudioState("playing");
  setTimeout(() => {
    if (seq !== playSeq) return;
    try {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "ko-KR";
      utterance.rate = rate;
      utterance.pitch = pitch;

      const voices = window.speechSynthesis.getVoices();
      // Prefer local OS Korean voice first (avoids Chrome's remote Google voice 15-20s stall!)
      const koVoice =
        voices.find((v) => v.lang.toLowerCase().startsWith("ko") && v.localService) ||
        voices.find((v) => v.lang.toLowerCase().startsWith("ko"));
      if (koVoice) {
        utterance.voice = koVoice;
      }

      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        clearTimeout(safetyTimer);
        if (seq === playSeq) {
          setAudioState("idle");
          onEnd?.();
        }
      };

      // Safety watchdog so a stuck speechSynthesis engine can never block dialogue playback
      const safetyTimer = setTimeout(finish, Math.max(5000, text.length * 220));
      utterance.onend = finish;
      utterance.onerror = finish;
      window.speechSynthesis.speak(utterance);
    } catch {
      if (seq === playSeq) {
        setAudioState("idle");
        onEnd?.();
      }
    }
  }, 30);
}

export function playDialogueSequence(
  lines: DialogueLine[],
  options?: {
    rate?: number;
    repeatCount?: number;
    onLineStart?: (index: number) => void;
    onComplete?: () => void;
  }
): () => void {
  let cancelled = false;
  const rate = options?.rate ?? getAudioSpeed();
  const repeatCount = options?.repeatCount ?? 1;

  // Immediately pre-warm the first 2 dialogue lines
  prefetchKoreanAudio(lines.slice(0, 2).map((l) => l.ko));

  const run = async () => {
    for (let rep = 0; rep < repeatCount; rep++) {
      for (let i = 0; i < lines.length; i++) {
        if (cancelled) return;
        options?.onLineStart?.(i);
        // Prefetch the next line while the current line is playing for seamless gapless flow
        if (i + 1 < lines.length) {
          prefetchKoreanAudio([lines[i + 1].ko]);
        }
        await new Promise<void>((resolve) => {
          playKoreanAudio(lines[i].ko, {
            rate: lines[i].voice === "male" ? Math.max(0.7, rate * 0.96) : rate,
            pitch: lines[i].voice === "male" ? 0.85 : 1.1,
            onEnd: () => setTimeout(resolve, 350),
          });
        });
      }
      if (rep < repeatCount - 1 && !cancelled) {
        await new Promise((r) => setTimeout(r, 750));
      }
    }
    if (!cancelled) options?.onComplete?.();
  };

  run();

  return () => {
    cancelled = true;
    stopKoreanAudio();
  };
}
