"use client";
import { useState } from "react";
import { scenes } from "@/lib/conversation";
import { playKoreanAudio } from "@/lib/audio";

export function Conversation() {
  const [scene, setScene] = useState(0);
  const [history, setHistory] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  const [tip, setTip] = useState("");
  const [busy, setBusy] = useState(false);
  const [ai, setAi] = useState(false);
  const [fallback, setFallback] = useState(false);
  const lines = scenes[scene].lines;
  const turns = history.length ? history : [lines[0][0]];
  function reset(next: number) {
    setScene(next);
    setHistory([]);
    setTip("");
    setDraft("");
    setFallback(false);
  }
  async function send() {
    if (!draft.trim() || busy) return;
    const next = [...turns, draft.trim()];
    const scripted = lines[next.length / 2];
    let [ko, vi] = scripted ?? [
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
        setAi(false);
        setFallback(true);
      } finally {
        setBusy(false);
      }
    }
    setHistory([...next, ko]);
    setDraft("");
    setTip(vi);
  }
  return (
    <details className="rounded-2xl bg-slate-900 p-4 space-y-3">
      <summary className="cursor-pointer font-semibold text-sky-300">
        Hội thoại tình huống · Mẫu hoặc AI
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
      {fallback && <p role="status">AI hiện không khả dụng. Bạn đang luyện theo mẫu.</p>}
      <div className="space-y-2">
        {turns.map((text, i) => (
          <button lang="ko"
            key={i}
            className={
              "block rounded-xl p-3 text-sm korean-text " +
              (i % 2 ? "ml-auto bg-indigo-800" : "bg-slate-800")
            }
            onClick={() => playKoreanAudio(text)}
          >
            {text}
          </button>
        ))}
      </div>
      <p className="text-sm text-sky-200">{tip || lines[0][1]}</p>
      {turns.length < (ai ? 13 : 9) && (
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            void send();
          }}
        >
          <input
            className="practice-choice min-w-0"
            aria-label="Trả lời bằng tiếng Hàn"
            placeholder="Nhập tiếng Hàn…"
            maxLength={500}
            disabled={busy}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <button className="bg-indigo-600 px-4 rounded-xl" disabled={busy || !draft.trim()}>
            {busy ? "…" : "Gửi"}
          </button>
        </form>
      )}
      <button className="text-sm text-indigo-200" disabled={busy} onClick={() => reset(scene)}>
        Bắt đầu lại
      </button>
    </details>
  );
}
