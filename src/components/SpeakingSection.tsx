"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  CircleDot,
  Lightbulb,
  Mic,
  Play,
  Sparkles,
  Square,
  Volume2,
  XCircle,
} from "lucide-react";
import { playKoreanAudio, prefetchKoreanAudio, stopKoreanAudio } from "@/lib/audio";
import {
  analyzeSpeakingAttempt,
  breakdownSentenceForSpeaking,
  VIETNAMESE_SOUND_DRILLS,
} from "@/lib/korean-phonetics";
import { romanizeHangul } from "@/lib/romanize";
import { SPEAKING_PASS, speakingKey } from "@/lib/speaking-review";
import { explainSpeechError, getSpeechRecognition, joinTranscript, type SpeechRecognitionInstance } from "@/lib/speech";
import { useStore } from "@/lib/store";

interface Props {
  sentences: { ko: string; vi: string; tipVi?: string }[];
  /** Called once every sentence has been said well enough. */
  onComplete?: () => void;
}

const SPEED_OPTIONS = [
  { value: 0.6, label: "0.6x Siêu chậm" },
  { value: 0.75, label: "0.75x Chậm" },
  { value: 1.0, label: "1.0x Chuẩn" },
];

function romanizePhoneticSyllables(phoneticKo: string): string {
  return romanizeHangul(phoneticKo, { hyphenate: true, raw: true });
}

export function SpeakingSection({ sentences, onComplete }: Props) {
  const { state, recordSpeaking } = useStore();
  const records = state.speaking;
  const passedCount = sentences.filter((s) => records?.[speakingKey(s.ko)]?.passed).length;
  const saveAttempt = (idx: number, result: { score?: number; passed: boolean }) => {
    const { ko, vi } = sentences[idx];
    recordSpeaking({ ko, vi, ...result });
    if (result.passed && sentences.every((s, i) => i === idx || recordsRef.current?.[speakingKey(s.ko)]?.passed)) {
      onComplete?.();
    }
  };
  // Speech callbacks outlive the render that created them.
  const recordsRef = useRef(records);
  recordsRef.current = records;
  const saveAttemptRef = useRef(saveAttempt);
  saveAttemptRef.current = saveAttempt;
  const [selfChecked, setSelfChecked] = useState<Record<number, boolean>>({});
  // Active speech target: e.g. "sent-0" or "chunk-0-1"
  const [listeningKey, setListeningKey] = useState<string | null>(null);
  const [interimText, setInterimText] = useState("");
  const [transcripts, setTranscripts] = useState<Record<string, string>>({});
  const [errorMsg, setErrorMsg] = useState("");
  const [showPhonetics, setShowPhonetics] = useState(true);
  const [speechRate, setSpeechRate] = useState(0.75);

  // 5 Vietnamese Sound Drills drawer
  const [showSoundDrills, setShowSoundDrills] = useState(false);
  const [activeDrillId, setActiveDrillId] = useState(VIETNAMESE_SOUND_DRILLS[0].id);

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

  const breakdowns = useMemo(
    () =>
      sentences.map((s) =>
        breakdownSentenceForSpeaking(s.ko, romanizePhoneticSyllables)
      ),
    [sentences]
  );

  const activeDrill =
    VIETNAMESE_SOUND_DRILLS.find((d) => d.id === activeDrillId) ??
    VIETNAMESE_SOUND_DRILLS[0];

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
    // Prefetch full sentences + first sentence's chunks for <10ms audio playback
    const firstChunks = breakdowns[0]?.chunks.map((c) => c.clean) ?? [];
    prefetchKoreanAudio([
      ...sentences.slice(0, 5).map((s) => s.ko),
      ...firstChunks,
    ]);
    return () => {
      stopKoreanAudio();
      if (recRef.current) {
        recRef.current.onend = null;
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

  const handleToggleSpeechCheck = async (
    targetKey: string,
    targetKo: string,
    isFullSentence: boolean
  ) => {
    if (listeningKey === targetKey) {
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

    const SpeechRec = getSpeechRecognition();
    if (!SpeechRec) {
      setErrorMsg(
        "Trình duyệt này không hỗ trợ Web Speech API (ko-KR). Hãy dùng nút 'Ghi âm nghe lại' bên cạnh để luyện phát âm (chạy tốt trên cả iPhone PWA!)."
      );
      return;
    }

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
      // Continuous = true for full sentences so beginners can pause 1-2s between chunks without early cutoff!
      rec.continuous = isFullSentence;
      rec.maxAlternatives = 3;
      recRef.current = rec;
      setListeningKey(targetKey);

      rec.onresult = (event) => {
        // Combine all accumulated segments across pauses
        let bestCombined = joinTranscript(event);

        // For single-chunk or single-result utterances, also pick best alternative by pronunciation similarity
        if (event.results.length === 1) {
          const res = event.results[0];
          let bestScore = -1;
          for (let altIdx = 0; altIdx < res.length; altIdx++) {
            const candidate = res[altIdx]?.transcript?.trim() ?? "";
            if (!candidate) continue;
            const fb = analyzeSpeakingAttempt(targetKo, candidate, romanizePhoneticSyllables);
            if (fb.score > bestScore) {
              bestScore = fb.score;
              bestCombined = candidate;
            }
          }
        }

        if (bestCombined) {
          latestHeardRef.current = bestCombined;
          setInterimText(bestCombined);
          setTranscripts((prev) => ({ ...prev, [targetKey]: bestCombined }));
        }
      };

      rec.onerror = (e) => {
        hadSpeechErrorRef.current = true;
        const msg = explainSpeechError(e.error);
        if (msg) setErrorMsg(msg + " Bạn cũng có thể dùng nút 'Ghi âm nghe lại' rồi tự chấm.");
        recRef.current = null;
        setListeningKey(null);
      };

      rec.onend = () => {
        if (!latestHeardRef.current && !hadSpeechErrorRef.current) {
          setErrorMsg(
            "Không nhận diện được tiếng Hàn vừa đọc. Hãy bấm từng cụm từ để nghe chậm trước, đọc to rõ rồi bấm Dừng chấm."
          );
        }
        // Score the finished sentence once, not every interim guess.
        if (isFullSentence && latestHeardRef.current) {
          const { score } = analyzeSpeakingAttempt(targetKo, latestHeardRef.current, romanizePhoneticSyllables);
          const idx = sentences.findIndex((s) => s.ko === targetKo);
          if (idx >= 0) saveAttemptRef.current(idx, { score, passed: score >= SPEAKING_PASS });
          latestHeardRef.current = "";
        }
        recRef.current = null;
        setListeningKey(null);
      };

      rec.start();
    } catch {
      setErrorMsg(
        "Không khởi động được nhận diện giọng nói trên trình duyệt này. Hãy dùng nút 'Ghi âm nghe lại'."
      );
      setListeningKey(null);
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
        setSelfChecked((prev) => ({ ...prev, [idx]: false }));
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
      {/* Top Pronunciation Coach Header */}
      <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-sky-400" />
              Huấn luyện viên Phát âm &amp; Shadowing (말하기)
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              <strong>Mẹo nói chuẩn nhanh:</strong> Bước 1 bấm từng cụm nhỏ nghe chậm &amp; nhại theo dòng{" "}
              <span className="text-emerald-300 font-semibold">Đọc thật [...]</span> → Bước 2 bấm{" "}
              <strong>Đọc cả câu</strong> (được nghỉ nhịp giữa câu, đọc xong mới bấm Dừng).
            </p>
            <p className="text-sm text-slate-200 mt-2">
              Đã đạt <strong className="text-emerald-300">{passedCount}/{sentences.length} câu</strong> · Mỗi câu cần khớp từ {SPEAKING_PASS}%. Câu chưa đạt sẽ quay lại ở trang Ôn tập vào ngày mai.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setShowSoundDrills((v) => !v);
                if (!showSoundDrills) {
                  prefetchKoreanAudio(activeDrill.pairs.map((p) => p.ko));
                }
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                showSoundDrills
                  ? "bg-amber-500/20 border-amber-400 text-amber-200"
                  : "bg-slate-800 border-slate-700 hover:border-amber-400 text-amber-300"
              }`}
            >
              <Lightbulb className="w-3.5 h-3.5" />
              {showSoundDrills ? "Ẩn 5 cặp âm khó" : "Luyện 5 cặp âm người Việt hay nhầm"}
            </button>
            <button
              type="button"
              onClick={() => setShowPhonetics((r) => !r)}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-sky-300"
            >
              {showPhonetics ? "Ẩn cách đọc & Romaja" : "Hiện cách đọc & Romaja"}
            </button>
          </div>
        </div>

        {/* Speed Selector */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-400">Tốc độ nghe mẫu:</span>
          {SPEED_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setSpeechRate(opt.value)}
              className={`px-2.5 py-1 rounded-lg font-medium border transition ${
                speechRate === opt.value
                  ? "bg-indigo-600/30 border-indigo-400 text-indigo-200"
                  : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Collapsible 5 Vietnamese Sound Drills Lab */}
        {showSoundDrills && (
          <div className="rounded-xl bg-slate-950/80 border border-amber-500/30 p-4 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {VIETNAMESE_SOUND_DRILLS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    setActiveDrillId(d.id);
                    prefetchKoreanAudio(d.pairs.map((p) => p.ko));
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                    activeDrill.id === d.id
                      ? "bg-amber-500 text-slate-950"
                      : "bg-slate-900 border border-slate-800 text-slate-300 hover:border-amber-400/50"
                  }`}
                >
                  {d.title}
                </button>
              ))}
            </div>

            <div className="space-y-1">
              <div className="text-xs font-bold text-amber-300">
                {activeDrill.title} — {activeDrill.subtitle}
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                👄 <strong>Khẩu hình miệng:</strong> {activeDrill.mouthTipVi}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {activeDrill.pairs.map((p) => (
                <button
                  key={p.ko}
                  type="button"
                  onClick={() => playKoreanAudio(p.ko, { rate: speechRate })}
                  className="rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-sky-500/50 p-2.5 text-left transition group"
                >
                  <div className="flex items-center justify-between">
                    <span lang="ko" className="korean-text text-base font-bold text-white">{p.ko}</span>
                    <Volume2 className="w-3.5 h-3.5 text-sky-400 group-hover:scale-110 transition" />
                  </div>
                  <div className="text-[11px] text-sky-300/90 font-mono">/{p.romaja}/</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{p.hintVi}</div>
                </button>
              ))}
            </div>
          </div>
        )}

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

        {listeningKey !== null && (
          <div className="rounded-xl bg-indigo-950/40 border border-indigo-500/40 p-3 text-xs text-indigo-200 space-y-1">
            <div className="font-semibold flex items-center gap-1.5">
              <Mic className="w-3.5 h-3.5 animate-pulse text-sky-400" />
              Đang lắng nghe tiếng Hàn (không tự ngắt khi bạn nghỉ nhịp — đọc xong nhớ bấm Dừng chấm!)
            </div>
            {interimText && (
              <div className="korean-text text-sm text-white font-bold">
                Đang nghe được: <span lang="ko">{interimText}</span>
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

      {/* Sentence Cards */}
      {sentences.map((item, idx) => {
        const sentKey = `sent-${idx}`;
        const bd = breakdowns[idx];
        const spoken = transcripts[sentKey];
        const feedback = spoken
          ? analyzeSpeakingAttempt(item.ko, spoken, romanizePhoneticSyllables)
          : null;
        const isListeningSent = listeningKey === sentKey;
        const isRecording = recordingIdx === idx;
        const recUrl = recordedUrls[idx];
        const record = records?.[speakingKey(item.ko)];

        return (
          <div
            key={idx}
            className="rounded-2xl bg-slate-900/70 border border-slate-800 p-5 space-y-4"
          >
            {/* Sentence Header & Main Action Buttons */}
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
              <div className="space-y-1.5">
                <p lang="ko" className="korean-text text-xl font-bold text-white">{item.ko}</p>

                {showPhonetics && (
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                        Đọc thật (nối âm):
                      </span>
                      <span lang="ko" className="korean-text text-sm font-bold text-emerald-200">
                        [{bd.phoneticSentence}]
                      </span>
                    </div>
                    <p className="text-xs text-sky-300/90 font-mono">
                      /{bd.romajaSentence}/
                    </p>
                  </div>
                )}

                <p className="text-xs text-slate-300">{item.vi}</p>
                {record && (
                  <p className={`text-xs font-semibold ${record.passed ? "text-emerald-300" : "text-amber-300"}`}>
                    {record.passed ? "Đã đạt" : "Chưa đạt"}
                    {record.best !== undefined && ` · cao nhất ${record.best}%`}
                    {record.dueAt && " · đang trong lịch ôn"}
                  </p>
                )}

                {bd.allRules.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {bd.allRules.map((rule) => (
                      <span
                        key={rule}
                        className="text-[11px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/25"
                      >
                        ⚡ {rule}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => playKoreanAudio(item.ko, { rate: speechRate })}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium"
                >
                  <Volume2 className="w-4 h-4" /> Nghe mẫu ({speechRate}x)
                </button>

                <button
                  type="button"
                  onClick={() => handleToggleSpeechCheck(sentKey, item.ko, true)}
                  disabled={(listeningKey !== null && !isListeningSent) || recordingIdx !== null}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition disabled:opacity-40 ${
                    isListeningSent
                      ? "bg-rose-600 text-white animate-pulse"
                      : "bg-indigo-600 hover:bg-indigo-500 text-white"
                  }`}
                >
                  {isListeningSent ? (
                    <Square className="w-3.5 h-3.5" />
                  ) : (
                    <Mic className="w-4 h-4" />
                  )}
                  {isListeningSent ? "Dừng chấm" : "Đọc cả câu"}
                </button>

                <button
                  type="button"
                  onClick={() => handleToggleVoiceRecord(idx)}
                  disabled={(recordingIdx !== null && !isRecording) || listeningKey !== null}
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

            {/* Step 1: Word-by-Word Chunk Practice */}
            {bd.chunks.length > 1 && (
              <div className="rounded-xl bg-slate-950/60 border border-slate-800/80 p-3 space-y-2">
                <div className="text-[11px] font-semibold text-slate-400">
                  Bước 1 — Tập từng cụm nhỏ (bấm chữ để nghe chậm, bấm micro nhỏ để chấm riêng từng từ):
                </div>
                <div className="flex flex-wrap gap-2">
                  {bd.chunks.map((chunk, cIdx) => {
                    const chunkKey = `chunk-${idx}-${cIdx}`;
                    const isListeningChunk = listeningKey === chunkKey;
                    const chunkSpoken = transcripts[chunkKey];
                    const chunkScore = chunkSpoken
                      ? analyzeSpeakingAttempt(chunk.clean, chunkSpoken, romanizePhoneticSyllables)
                          .score
                      : null;

                    return (
                      <div
                        key={chunkKey}
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 transition ${
                          chunkScore !== null && chunkScore >= 80
                            ? "bg-emerald-950/40 border-emerald-500/40"
                            : "bg-slate-900 border-slate-800"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => playKoreanAudio(chunk.clean, { rate: speechRate })}
                          className="text-left group"
                          title={`Nghe cụm "${chunk.clean}"`}
                        >
                          <div className="flex items-center gap-1">
                            <span lang="ko" className="korean-text text-sm font-bold text-white group-hover:text-sky-300">
                              {chunk.clean}
                            </span>
                            {chunk.changed && (
                              <span lang="ko" className="korean-text text-xs text-emerald-300">
                                → [{chunk.phonetic}]
                              </span>
                            )}
                          </div>
                          {showPhonetics && (
                            <div className="text-[10px] text-sky-400/80 font-mono">
                              {chunk.romaja}
                            </div>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleSpeechCheck(chunkKey, chunk.clean, false)}
                          disabled={
                            (listeningKey !== null && !isListeningChunk) || recordingIdx !== null
                          }
                          aria-label={`Tập đọc cụm ${chunk.clean}`}
                          title="Đọc thử cụm này"
                          className={`p-1.5 rounded-lg transition disabled:opacity-35 ${
                            isListeningChunk
                              ? "bg-rose-600 text-white animate-pulse"
                              : "bg-slate-800 hover:bg-indigo-600 text-slate-300 hover:text-white"
                          }`}
                        >
                          {isListeningChunk ? (
                            <Square className="w-3 h-3" />
                          ) : (
                            <Mic className="w-3 h-3" />
                          )}
                        </button>

                        {chunkScore !== null && (
                          <span
                            className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                              chunkScore >= 80
                                ? "bg-emerald-500/20 text-emerald-300"
                                : "bg-amber-500/20 text-amber-300"
                            }`}
                          >
                            {chunkScore}%
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Word-by-Word Pronunciation Feedback */}
            {spoken && feedback && (
              <div className="rounded-xl bg-slate-950/85 border border-slate-800 p-4 space-y-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-slate-400">Máy nhận diện: </span>
                    <span lang="ko" className="korean-text font-semibold text-sky-200">{spoken}</span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 font-bold px-2.5 py-1 rounded-full ${
                      feedback.score >= SPEAKING_PASS
                        ? "bg-emerald-500/20 text-emerald-300"
                        : feedback.score >= 50
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-rose-500/20 text-rose-300"
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Khớp {feedback.score}%
                  </span>
                </div>

                {/* Color-coded word badges (click missed word to hear again!) */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-slate-400 mr-1">Chấm từng từ:</span>
                  {feedback.wordDiffs.map((wd, wIdx) => (
                    <button
                      key={`${wd.target}-${wIdx}`}
                      type="button"
                      onClick={() => playKoreanAudio(wd.target, { rate: 0.65 })}
                      title="Bấm để nghe lại từ này siêu chậm (0.65x)"
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border font-medium transition hover:opacity-90 ${
                        wd.status === "correct"
                          ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-200"
                          : wd.status === "close"
                            ? "bg-amber-500/15 border-amber-500/40 text-amber-200"
                            : "bg-rose-500/15 border-rose-500/40 text-rose-200"
                      }`}
                    >
                      {wd.status === "correct" ? (
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      ) : (
                        <XCircle className="w-3 h-3 text-rose-400" />
                      )}
                      <span lang="ko" className="korean-text font-bold">{wd.target}</span>
                      {wd.status !== "correct" && wd.phonetic !== wd.target && (
                        <span lang="ko" className="korean-text text-[11px] opacity-85">
                          [{wd.phonetic}]
                        </span>
                      )}
                    </button>
                  ))}
                </div>

                {/* Specific Vietnamese Mouth-Shape Coaching Tips */}
                {feedback.coachingTips.length > 0 && (
                  <div className="rounded-lg bg-indigo-950/40 border border-indigo-500/25 p-3 space-y-1 text-indigo-100">
                    <div className="font-semibold text-indigo-300 flex items-center gap-1.5">
                      <Lightbulb className="w-3.5 h-3.5 text-amber-300" /> Gợi ý chỉnh phát âm cho bạn:
                    </div>
                    {feedback.coachingTips.map((tip, tIdx) => (
                      <div key={tIdx} className="leading-relaxed text-slate-200">
                        • {tip}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {recUrl && (
              <div className="rounded-xl bg-emerald-950/30 border border-emerald-500/30 p-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-emerald-200 font-medium inline-flex items-center gap-1.5">
                  <Play className="w-3.5 h-3.5" /> Bản ghi giọng đọc của bạn:
                </span>
                <audio controls src={recUrl} className="h-8 max-w-full" />
                {selfChecked[idx] ? (
                  <span role="status" className="text-xs text-emerald-200">Đã lưu kết quả tự chấm.</span>
                ) : (
                  <div role="group" aria-label={`Tự chấm câu ${idx + 1}`} className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="text-slate-300">So với câu mẫu:</span>
                    {[true, false].map((passed) => (
                      <button
                        key={String(passed)}
                        type="button"
                        onClick={() => {
                          saveAttempt(idx, { passed });
                          setSelfChecked((prev) => ({ ...prev, [idx]: true }));
                        }}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-semibold"
                      >
                        {passed ? "Tôi đọc đúng" : "Cần luyện thêm"}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
