"use client";

import type { DialogueLine } from "@/types/curriculum";

let sharedAudio: HTMLAudioElement | null = null;
let playSeq = 0;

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

export function stopKoreanAudio() {
  playSeq += 1;
  if (typeof window === "undefined") return;
  if (sharedAudio) {
    sharedAudio.onended = null;
    sharedAudio.onerror = null;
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
}

export function buildTtsUrl(text: string): string {
  return `/api/tts?lang=ko&text=${encodeURIComponent(text.trim())}`;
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
  const rate = options?.rate ?? 1.0;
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
  audio.src = src;
  audio.playbackRate = rate;

  audio.onended = () => {
    if (seq === playSeq) options?.onEnd?.();
  };
  audio.onerror = () => {
    if (seq === playSeq) fallbackSpeak();
  };

  const playPromise = audio.play();
  if (playPromise && typeof playPromise.catch === "function") {
    playPromise.catch(() => {
      // If autoplay was blocked or network offline, fall back to browser TTS
      if (seq === playSeq) fallbackSpeak();
    });
  }
}

function speakKoreanTTS(
  text: string,
  rate = 1.0,
  pitch = 1.0,
  seq = playSeq,
  onEnd?: () => void
) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    onEnd?.();
    return;
  }

  // Slight delay avoids iOS Safari bug where cancel() + speak() drops the utterance
  setTimeout(() => {
    if (seq !== playSeq) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "ko-KR";
    utterance.rate = rate;
    utterance.pitch = pitch;

    const voices = window.speechSynthesis.getVoices();
    const koVoice = voices.find((v) => v.lang.toLowerCase().startsWith("ko"));
    if (koVoice) {
      utterance.voice = koVoice;
    }
    utterance.onend = () => {
      if (seq === playSeq) onEnd?.();
    };
    utterance.onerror = () => {
      if (seq === playSeq) onEnd?.();
    };
    window.speechSynthesis.speak(utterance);
  }, 40);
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
  const rate = options?.rate ?? 1.0;
  const repeatCount = options?.repeatCount ?? 1;

  const run = async () => {
    for (let rep = 0; rep < repeatCount; rep++) {
      for (let i = 0; i < lines.length; i++) {
        if (cancelled) return;
        options?.onLineStart?.(i);
        await new Promise<void>((resolve) => {
          playKoreanAudio(lines[i].ko, {
            rate: lines[i].voice === "male" ? Math.max(0.7, rate * 0.96) : rate,
            pitch: lines[i].voice === "male" ? 0.85 : 1.1,
            onEnd: () => setTimeout(resolve, 420),
          });
        });
      }
      if (rep < repeatCount - 1 && !cancelled) {
        await new Promise((r) => setTimeout(r, 850));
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
