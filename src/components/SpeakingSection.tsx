"use client";

import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  CircleDot,
  Mic,
  Play,
  Square,
  Volume2,
} from "lucide-react";
import { playKoreanAudio, prefetchKoreanAudio, stopKoreanAudio } from "@/lib/audio";
import { romanizeHangul } from "@/lib/romanize";
import { computeCharSimilarity } from "@/lib/utils";

interface Props {
  sentences: { ko: string; vi: string; tipVi?: string }[];
  onComplete?: () => void;
}

interface SpeechRecognitionAlt {
  transcript: string;
}

interface SpeechRecognitionResultItem {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlt;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultItem>;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
}

function cleanRomaja(ko: string): string {
  return romanizeHangul(ko)
    .replace(/pnida/g, "mnida")
    .replace(/bnida/g, "mnida")
    .replace(/gseo/g, "kseo");
}

function explainSpeechError(code: string): string {
  switch (code) {
    case "not-allowed":
    case "service-not-allowed":
      return "Quyền Microphone hoặc nhận diện giọng nói đang bị chặn. Hãy bấm biểu tượng ổ khóa cạnh thanh địa chỉ (hoặc Cài đặt iPhone → Safari → Micro) để chọn Cho phép, hoặc dùng nút 'Ghi âm nghe lại' bên cạnh.";
    case "no-speech":
      return "Không nghe thấy giọng nói nào. Hãy đưa miệng gần mic hơn, nói to rõ hơn hoặc kiểm tra lại xem đúng micro mặc định trên máy chưa.";
    case "audio-capture":
      return "Không tìm thấy thiết bị Microphone trên máy. Hãy kiểm tra tai nghe/mic đã cắm chắc chưa.";
    case "network":
      return "Lỗi mạng khi kết nối dịch vụ nhận diện giọng nói của trình duyệt. Hãy kiểm tra Wi-Fi/4G hoặc dùng nút 'Ghi âm nghe lại'.";
    case "aborted":
      return "";
    default:
      return `Không nhận được âm thanh (${code}). Bạn có thể dùng nút 'Ghi âm nghe lại' để tự nghe và đối chiếu với câu mẫu.`;
  }
}

export function SpeakingSection({ sentences, onComplete }: Props) {
  const [listeningIdx, setListeningIdx] = useState<number | null>(null);
  const [interimText, setInterimText] = useState("");
  const [transcripts, setTranscripts] = useState<Record<number, string>>({});
  const [errorMsg, setErrorMsg] = useState("");
  const [showRomaja, setShowRomaja] = useState(true);

  // Voice Recorder + Live Mic Volume Meter state
  const [recordingIdx, setRecordingIdx] = useState<number | null>(null);
  const [recordedUrls, setRecordedUrls] = useState<Record<number, string>>({});
  const [micLevel, setMicLevel] = useState(0);

  const recRef = useRef<SpeechRecognitionInstance | null>(null);
  const latestHeardRef = useRef("");
  const hadSpeechErrorRef = useRef(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const recordedUrlsRef = useRef<Record<number, string>>({});
  recordedUrlsRef.current = recordedUrls;

  const stopMeterAndStream = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setMicLevel(0);
  };

  const stopSpeechRecognition = () => {
    if (recRef.current) {
      try {
        recRef.current.stop();
      } catch {
        // ignore
      }
      recRef.current = null;
    }
  };

  const stopVoiceRecorder = (forceImmediate = false) => {
    const rec = mediaRecorderRef.current;
    mediaRecorderRef.current = null;
    if (rec && rec.state !== "inactive") {
      try {
        rec.stop();
      } catch {
        // ignore
      }
      if (forceImmediate) {
        stopMeterAndStream();
        setRecordingIdx(null);
      }
      return;
    }
    stopMeterAndStream();
    setRecordingIdx(null);
  };

  useEffect(() => {
    prefetchKoreanAudio(sentences.slice(0, 5).map((s) => s.ko));
    return () => {
      stopKoreanAudio();
      if (recRef.current) {
        try {
          recRef.current.abort();
        } catch {
          // ignore
        }
      }
      stopVoiceRecorder(true);
      Object.values(recordedUrlsRef.current).forEach((url) => URL.revokeObjectURL(url));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sentences]);

  const handleToggleSpeechCheck = async (idx: number, targetKo: string) => {
    // If already listening on this sentence, stop cleanly and commit heard text
    if (listeningIdx === idx) {
      stopSpeechRecognition();
      return;
    }

    stopKoreanAudio();
    stopVoiceRecorder();
    stopSpeechRecognition();
    setErrorMsg("");
    setInterimText("");
    latestHeardRef.current = "";
    hadSpeechErrorRef.current = false;

    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SpeechRec) {
      setErrorMsg(
        "Trình duyệt này không hỗ trợ Web Speech API (ko-KR). Hãy dùng nút 'Ghi âm nghe lại' bên cạnh để luyện phát âm (chạy tốt trên cả iPhone PWA!)."
      );
      return;
    }

    // Explicitly verify mic permission first, then release stream before SpeechRecognition starts
    if (navigator.mediaDevices?.getUserMedia) {
      try {
        const probeStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        probeStream.getTracks().forEach((t) => t.stop());
      } catch (err) {
        const name = err instanceof Error ? err.name : "";
        setErrorMsg(
          name === "NotFoundError"
            ? "Không tìm thấy Microphone nào đang kết nối với máy."
            : "Trình duyệt chưa được cấp quyền Microphone. Hãy bấm Cho phép Micro rồi thử lại."
        );
        return;
      }
    }

    try {
      const rec = new SpeechRec();
      rec.lang = "ko-KR";
      rec.interimResults = true;
      rec.continuous = false;
      rec.maxAlternatives = 3;
      recRef.current = rec;
      setListeningIdx(idx);

      rec.onresult = (event) => {
        let bestTranscript = "";
        let bestScore = -1;

        for (let i = 0; i < event.results.length; i++) {
          const res = event.results[i];
          for (let altIdx = 0; altIdx < res.length; altIdx++) {
            const candidate = res[altIdx]?.transcript?.trim() ?? "";
            if (!candidate) continue;
            const sc = computeCharSimilarity(targetKo, candidate);
            if (sc > bestScore) {
              bestScore = sc;
              bestTranscript = candidate;
            }
          }
        }

        if (bestTranscript) {
          latestHeardRef.current = bestTranscript;
          setInterimText(bestTranscript);
          setTranscripts((prev) => ({ ...prev, [idx]: bestTranscript }));
          onComplete?.();
        }
      };

      rec.onerror = (e) => {
        hadSpeechErrorRef.current = true;
        const msg = explainSpeechError(e.error);
        if (msg) setErrorMsg(msg);
        recRef.current = null;
        setListeningIdx(null);
      };

      rec.onend = () => {
        if (!latestHeardRef.current && !hadSpeechErrorRef.current) {
          setErrorMsg(
            "Không nhận diện được câu tiếng Hàn vừa đọc. Hãy thử nói chậm rõ hơn, hoặc dùng nút 'Ghi âm nghe lại' để kiểm tra mic của máy."
          );
        }
        recRef.current = null;
        setListeningIdx(null);
      };

      rec.start();
    } catch {
      setErrorMsg(
        "Không khởi động được nhận diện giọng nói trên trình duyệt này. Hãy dùng nút 'Ghi âm nghe lại'."
      );
      setListeningIdx(null);
    }
  };

  const handleToggleVoiceRecord = async (idx: number) => {
    if (recordingIdx === idx) {
      stopVoiceRecorder();
      return;
    }

    stopKoreanAudio();
    stopSpeechRecognition();
    stopVoiceRecorder();
    setErrorMsg("");

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setErrorMsg("Trình duyệt không hỗ trợ ghi âm trực tiếp (MediaRecorder).");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // Start live mic volume meter so learner visually sees mic is working!
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        audioCtxRef.current = ctx;
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        const dataArray = new Uint8Array(analyser.frequencyBinCount);

        const tick = () => {
          analyser.getByteFrequencyData(dataArray);
          let sum = 0;
          for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];
          const avg = sum / dataArray.length;
          setMicLevel(Math.min(100, Math.round((avg / 90) * 100)));
          rafRef.current = requestAnimationFrame(tick);
        };
        tick();
      }

      const chunks: Blob[] = [];
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      setRecordingIdx(idx);

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
        const url = URL.createObjectURL(blob);
        setRecordedUrls((prev) => {
          if (prev[idx]) URL.revokeObjectURL(prev[idx]);
          return { ...prev, [idx]: url };
        });
        onComplete?.();
        stopMeterAndStream();
        setRecordingIdx(null);
      };

      recorder.start();
    } catch {
      setErrorMsg(
        "Không mở được Microphone để ghi âm. Hãy kiểm tra quyền Micro trong trình duyệt hoặc Cài đặt điện thoại."
      );
      stopMeterAndStream();
      setRecordingIdx(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-white">
              Luyện Nói &amp; Phát âm Shadowing (말하기 • ko-KR)
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Nghe câu mẫu rồi bấm <strong>Đọc chấm điểm</strong> (Chrome/Edge) hoặc{" "}
              <strong>Ghi âm nghe lại</strong> (chạy 100% trên cả iPhone PWA &amp; thấy thanh sóng mic trực tiếp).
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowRomaja((r) => !r)}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-sky-300"
          >
            {showRomaja ? "Ẩn Romaja" : "Hiện Romaja"}
          </button>
        </div>

        {/* Live Mic Volume Meter while recording */}
        {recordingIdx !== null && (
          <div className="rounded-xl bg-rose-950/35 border border-rose-500/40 p-3 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-rose-200 font-semibold flex items-center gap-1.5">
                <CircleDot className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
                Đang thu âm câu #{recordingIdx + 1} — Nói to để thấy thanh mic nhảy
              </span>
              <span className="text-rose-300 font-mono">{micLevel}%</span>
            </div>
            <div className="h-2 rounded-full bg-slate-900 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 to-rose-400 transition-all duration-75"
                style={{ width: `${Math.max(4, micLevel)}%` }}
              />
            </div>
          </div>
        )}

        {listeningIdx !== null && (
          <div className="rounded-xl bg-indigo-950/40 border border-indigo-500/40 p-3 text-xs text-indigo-200 space-y-1">
            <div className="font-semibold flex items-center gap-1.5">
              <Mic className="w-3.5 h-3.5 animate-pulse text-sky-400" />
              Đang lắng nghe tiếng Hàn câu #{listeningIdx + 1}... (Bấm nút Dừng khi đọc xong)
            </div>
            {interimText && (
              <div className="korean-text text-sm text-white font-bold">
                Đang nghe được: {interimText}
              </div>
            )}
          </div>
        )}

        {errorMsg && (
          <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3 text-xs text-amber-200 leading-relaxed">
            {errorMsg}
          </div>
        )}
      </div>

      {sentences.map((item, idx) => {
        const spoken = transcripts[idx];
        const score = spoken ? computeCharSimilarity(item.ko, spoken) : null;
        const isListening = listeningIdx === idx;
        const isRecording = recordingIdx === idx;
        const recUrl = recordedUrls[idx];

        return (
          <div
            key={idx}
            className="rounded-2xl bg-slate-900/70 border border-slate-800 p-5 space-y-3"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="space-y-1">
                <p className="korean-text text-lg font-bold text-white">{item.ko}</p>
                {showRomaja && (
                  <p className="text-xs text-sky-400/80 italic">/{cleanRomaja(item.ko)}/</p>
                )}
                <p className="text-xs text-slate-300">{item.vi}</p>
                {item.tipVi && (
                  <p className="text-xs text-amber-300/90">{item.tipVi}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => playKoreanAudio(item.ko, { rate: 0.85 })}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium"
                >
                  <Volume2 className="w-4 h-4" /> Nghe mẫu
                </button>

                <button
                  type="button"
                  onClick={() => handleToggleSpeechCheck(idx, item.ko)}
                  disabled={(listeningIdx !== null && !isListening) || recordingIdx !== null}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition disabled:opacity-40 ${
                    isListening
                      ? "bg-rose-600 text-white animate-pulse"
                      : "bg-indigo-600 hover:bg-indigo-500 text-white"
                  }`}
                >
                  {isListening ? <Square className="w-3.5 h-3.5" /> : <Mic className="w-4 h-4" />}
                  {isListening ? "Dừng chấm" : "Đọc chấm điểm"}
                </button>

                <button
                  type="button"
                  onClick={() => handleToggleVoiceRecord(idx)}
                  disabled={(recordingIdx !== null && !isRecording) || listeningIdx !== null}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition disabled:opacity-40 ${
                    isRecording
                      ? "bg-rose-600 border-rose-400 text-white animate-pulse"
                      : "bg-slate-950 border-slate-700 hover:border-emerald-500 text-emerald-300"
                  }`}
                >
                  {isRecording ? (
                    <Square className="w-3.5 h-3.5" />
                  ) : (
                    <CircleDot className="w-3.5 h-3.5" />
                  )}
                  {isRecording ? "Dừng thu" : "Ghi âm nghe lại"}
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
                    score >= 70
                      ? "bg-emerald-500/20 text-emerald-300"
                      : "bg-amber-500/20 text-amber-300"
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Khớp {score}%
                </span>
              </div>
            )}

            {recUrl && (
              <div className="rounded-xl bg-emerald-950/30 border border-emerald-500/30 p-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-emerald-200 font-medium inline-flex items-center gap-1.5">
                  <Play className="w-3.5 h-3.5" /> Bản ghi giọng đọc của bạn:
                </span>
                <audio controls src={recUrl} className="h-8 max-w-full" />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
