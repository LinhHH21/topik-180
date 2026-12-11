"use client";

import type { DialogueLine } from "@/types/curriculum";

let activeAudio: HTMLAudioElement | null = null;

export function stopKoreanAudio() {
  if (typeof window === "undefined") return;
  if (activeAudio) {
    activeAudio.pause();
    activeAudio.currentTime = 0;
    activeAudio = null;
  }
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

export function playKoreanAudio(
  text: string,
  options?: { audioUrl?: string; rate?: number; pitch?: number; onEnd?: () => void }
) {
  if (typeof window === "undefined") return;
  stopKoreanAudio();

  const rate = options?.rate ?? 1.0;

  if (options?.audioUrl) {
    const audio = new Audio(options.audioUrl);
    audio.playbackRate = rate;
    activeAudio = audio;
    audio.onended = () => options?.onEnd?.();
    audio.onerror = () => speakKoreanTTS(text, rate, options?.pitch ?? 1.0, options?.onEnd);
    audio.play().catch(() => speakKoreanTTS(text, rate, options?.pitch ?? 1.0, options?.onEnd));
    return;
  }

  speakKoreanTTS(text, rate, options?.pitch ?? 1.0, options?.onEnd);
}

function speakKoreanTTS(
  text: string,
  rate = 1.0,
  pitch = 1.0,
  onEnd?: () => void
) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    onEnd?.();
    return;
  }
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "ko-KR";
  utterance.rate = rate;
  utterance.pitch = pitch;

  const voices = window.speechSynthesis.getVoices();
  const koVoice = voices.find((v) => v.lang.toLowerCase().startsWith("ko"));
  if (koVoice) {
    utterance.voice = koVoice;
  }
  utterance.onend = () => onEnd?.();
  utterance.onerror = () => onEnd?.();
  window.speechSynthesis.speak(utterance);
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
            rate,
            pitch: lines[i].voice === "male" ? 0.85 : 1.1,
            onEnd: () => setTimeout(resolve, 450),
          });
        });
      }
      if (rep < repeatCount - 1 && !cancelled) {
        await new Promise((r) => setTimeout(r, 900));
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
