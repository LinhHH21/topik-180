"use client";
import { useEffect, useRef, useState } from "react";
import { Mic, Square, Volume2, VolumeX } from "lucide-react";
import { scenes, sceneForTopic } from "@/lib/conversation";
import { playKoreanAudio, stopKoreanAudio } from "@/lib/audio";
import { explainSpeechError, getSpeechRecognition, joinTranscript, type SpeechRecognitionInstance } from "@/lib/speech";

export function Conversation({ topicVi }: { topicVi?: string }) {
  const [scene, setScene] = useState(() => sceneForTopic(topicVi));
  const [history, setHistory] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  const [tip, setTip] = useState("");
  const [busy, setBusy] = useState(false);
  const [ai, setAi] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [speakReplies, setSpeakReplies] = useState(true);
  const [showSample, setShowSample] = useState(false);
  const [listening, setListening] = useState(false);
  const [micError, setMicError] = useState("");
  const recognition = useRef<SpeechRecognitionInstance | null>(null);
  const run = useRef(0);
  const lines = scenes[scene].lines;
  const turns = history.length ? history : [lines[0][0]];
  const sample = lines[(turns.length - 1) / 2]?.[2];
  const open = turns.length < (ai ? 13 : 9);

  function stopListening() {
    const active = recognition.current;
    recognition.current = null;
    if (active) {
      active.onresult = active.onerror = active.onend = null;
      try {
        active.abort();
      } catch {
        // Already stopped.
      }
    }
    setListening(false);
  }
  useEffect(() => () => {
    run.current++;
    stopListening();
    stopKoreanAudio();
  }, []);

  function reset(next: number) {
    run.current++;
    stopListening();
    stopKoreanAudio();
    setScene(next);
    setHistory([]);
    setTip("");
    setDraft("");
    setFallback(false);
    setShowSample(false);
    setMicError("");
  }

  function toggleMic() {
    if (listening) {
      // Let the browser deliver what it already heard.
      recognition.current?.stop();
      return;
    }
    const Recognition = getSpeechRecognition();
    if (!Recognition) {
      setMicError("Trình duyệt này chưa nhận diện được giọng nói. Bạn vẫn có thể gõ câu trả lời, hoặc dùng Chrome.");
      return;
    }
    stopKoreanAudio();
    setMicError("");
    try {
      const active = new Recognition();
      active.lang = "ko-KR";
      active.interimResults = true;
      active.continuous = true;
      active.maxAlternatives = 1;
      active.onresult = (event) => setDraft(joinTranscript(event).slice(0, 500));
      active.onerror = (event) => setMicError(explainSpeechError(event.error));
      active.onend = () => {
        recognition.current = null;
        setListening(false);
      };
      recognition.current = active;
      setListening(true);
      active.start();
    } catch {
      stopListening();
      setMicError("Không bật được micro. Bạn vẫn có thể gõ câu trả lời.");
    }
  }

  async function send() {
    if (!draft.trim() || busy) return;
    stopListening();
    const current = ++run.current;
    const next = [...turns, draft.trim()];
    const scripted = lines[next.length / 2];
    let [ko, vi]: string[] = scripted ?? [
      "수고하셨습니다!",
      "Hoàn thành tình huống. Hãy thử diễn đạt theo cách khác.",
    ];
    if (ai) {
      setBusy(true);
      try {
        const res = await fetch("/api/conversation", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ scene, turns: next }),
        });
        const reply = await res.json();
        if (!reply.ko) throw Error();
        ko = reply.ko;
        vi = reply.vi;
      } catch {
        if (current === run.current) {
          setAi(false);
          setFallback(true);
        }
      } finally {
        setBusy(false);
      }
      if (current !== run.current) return;
    }
    setHistory([...next, ko]);
    setDraft("");
    setTip(vi);
    setShowSample(false);
    if (speakReplies) playKoreanAudio(ko);
  }
  return (
    <details className="rounded-2xl bg-slate-900 p-4 space-y-3">
      <summary className="cursor-pointer font-semibold text-sky-300">
        Hội thoại tình huống · Nói hoặc gõ · {scenes.length} tình huống
      </summary>
      <select
        aria-label="Tình huống"
        disabled={busy}
        className="practice-choice"
        value={scene}
        onChange={(e) => reset(+e.target.value)}
      >
        {scenes.map((s, i) => (
          <option key={s.name} value={i}>
            {s.name}
          </option>
        ))}
      </select>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-xs text-slate-300">
          <input
            type="checkbox"
            checked={ai}
            disabled={busy}
            onChange={(e) => {
              setAi(e.target.checked);
              reset(scene);
            }}
          />{" "}
          Dùng AI · Gửi hội thoại tới Gemini. Chỉ dùng thông tin giả.
        </label>
        <button
          type="button"
          aria-pressed={speakReplies}
          onClick={() => setSpeakReplies((on) => !on)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs text-slate-200"
        >
          {speakReplies ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          Tự đọc câu đáp
        </button>
      </div>
      {fallback && <p role="status">AI hiện không khả dụng. Bạn đang luyện theo mẫu.</p>}
      <div className="space-y-2">
        {turns.map((text, i) => (
          <button lang="ko"
            key={i}
            className={
              "block rounded-xl p-3 text-sm korean-text text-left " +
              (i % 2 ? "ml-auto bg-indigo-800" : "bg-slate-800")
            }
            onClick={() => playKoreanAudio(text)}
          >
            {text}
          </button>
        ))}
      </div>
      <p className="text-sm text-sky-200">{tip || lines[0][1]}</p>
      {open && (
        <form
          className="space-y-2"
          onSubmit={(e) => {
            e.preventDefault();
            void send();
          }}
        >
          <div className="flex gap-2">
            <button
              type="button"
              aria-label={listening ? "Dừng nói" : "Trả lời bằng giọng nói"}
              aria-pressed={listening}
              disabled={busy}
              onClick={toggleMic}
              className={`shrink-0 rounded-xl px-3.5 text-white disabled:opacity-40 ${
                listening ? "bg-rose-600 animate-pulse" : "bg-emerald-700 hover:bg-emerald-800"
              }`}
            >
              {listening ? <Square className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
            <input
              lang="ko"
              className="practice-choice min-w-0"
              aria-label="Trả lời bằng tiếng Hàn"
              placeholder={listening ? "Đang nghe…" : "Nói hoặc gõ tiếng Hàn…"}
              maxLength={500}
              disabled={busy}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
            <button className="bg-indigo-600 px-4 rounded-xl" disabled={busy || !draft.trim()}>
              {busy ? "…" : "Gửi"}
            </button>
          </div>
          {micError && <p role="alert" className="text-xs text-amber-200">{micError}</p>}
          {sample && !ai && (
            showSample ? (
              <button type="button" lang="ko" className="korean-text text-sm text-emerald-300 text-left" onClick={() => playKoreanAudio(sample)}>
                {sample}
              </button>
            ) : (
              <button type="button" className="text-sm text-slate-300 underline" onClick={() => setShowSample(true)}>
                Xem câu trả lời mẫu
              </button>
            )
          )}
        </form>
      )}
      <button className="text-sm text-indigo-200" disabled={busy} onClick={() => reset(scene)}>
        Bắt đầu lại
      </button>
    </details>
  );
}
