"use client";

import { useState } from "react";
import { CheckCircle2, Mic, MicOff, Volume2 } from "lucide-react";
import { playKoreanAudio } from "@/lib/audio";
import { computeCharSimilarity } from "@/lib/utils";

interface Props {
  sentences: { ko: string; vi: string; tipVi?: string }[];
  onComplete?: () => void;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
}

export function SpeakingSection({ sentences, onComplete }: Props) {
  const [listeningIdx, setListeningIdx] = useState<number | null>(null);
  const [transcripts, setTranscripts] = useState<Record<number, string>>({});
  const [errorMsg, setErrorMsg] = useState("");

  const handleStartMic = (idx: number) => {
    setErrorMsg("");
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SpeechRec) {
      setErrorMsg(
        "Trình duyệt này chưa hỗ trợ Web Speech API (ko-KR). Hãy dùng Google Chrome hoặc Microsoft Edge để kiểm tra phát âm tự động."
      );
      return;
    }

    const rec = new SpeechRec();
    rec.lang = "ko-KR";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    setListeningIdx(idx);

    rec.onresult = (event) => {
      const spoken = event.results[0]?.[0]?.transcript ?? "";
      setTranscripts((prev) => ({ ...prev, [idx]: spoken }));
      onComplete?.();
    };
    rec.onerror = (e) => {
      setErrorMsg(`Không nhận được âm thanh (${e.error}). Kiểm tra quyền Microphone của trình duyệt.`);
      setListeningIdx(null);
    };
    rec.onend = () => {
      setListeningIdx(null);
    };
    rec.start();
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-5">
        <h2 className="text-lg font-bold text-white">
          Luyện Nói & Phát âm Shadowing (말하기 • ko-KR)
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Nghe câu mẫu rồi bấm nút Micro đọc nhại theo tốc độ tự nhiên. Hệ thống dùng Web Speech API tiếng Hàn để chấm độ rõ phát âm.
        </p>
        {errorMsg && (
          <div className="mt-3 rounded-xl bg-amber-500/10 border border-amber-500/30 p-3 text-xs text-amber-200">
            {errorMsg}
          </div>
        )}
      </div>

      {sentences.map((item, idx) => {
        const spoken = transcripts[idx];
        const score = spoken ? computeCharSimilarity(item.ko, spoken) : null;
        const isListening = listeningIdx === idx;
        return (
          <div
            key={idx}
            className="rounded-2xl bg-slate-900/70 border border-slate-800 p-5 space-y-3"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="korean-text text-lg font-bold text-white">{item.ko}</p>
                <p className="text-xs text-slate-400 mt-0.5">{item.vi}</p>
                {item.tipVi && (
                  <p className="text-xs text-amber-300/90 mt-1">{item.tipVi}</p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => playKoreanAudio(item.ko, { rate: 0.9 })}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium"
                >
                  <Volume2 className="w-4 h-4" /> Nghe mẫu
                </button>
                <button
                  onClick={() => handleStartMic(idx)}
                  disabled={listeningIdx !== null && !isListening}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
                    isListening
                      ? "bg-rose-600 text-white animate-pulse"
                      : "bg-indigo-600 hover:bg-indigo-500 text-white"
                  }`}
                >
                  {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  {isListening ? "Đang nghe..." : "Đọc thử"}
                </button>
              </div>
            </div>

            {spoken && score !== null && (
              <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <span className="text-slate-400">Máy nhận diện: </span>
                  <span className="korean-text font-semibold text-sky-200">{spoken}</span>
                </div>
                <span
                  className={`inline-flex items-center gap-1 font-bold px-2.5 py-1 rounded-full ${
                    score >= 75
                      ? "bg-emerald-500/20 text-emerald-300"
                      : "bg-amber-500/20 text-amber-300"
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Khớp {score}%
                </span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
