"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2, Keyboard, Volume2, XCircle } from "lucide-react";
import type { VocabItem } from "@/types/curriculum";
import { playKoreanAudio, prefetchKoreanAudio, stopKoreanAudio } from "@/lib/audio";
import { appendHangulJamo, backspaceHangul } from "@/lib/hangul-composer";
import type { ReviewRating } from "@/lib/srs/fsrs-engine";
import { useStore } from "@/lib/store";
import { explainSpelling, koreanVariants, markSyllables, typedAnswerCorrect } from "@/lib/typed-answer";
import { VirtualKoreanKeyboard } from "@/components/VirtualKoreanKeyboard";

type Prompt = "meaning" | "audio";
type Verdict = "correct" | "hinted" | "wrong";

interface Props {
  items: VocabItem[];
  onReviewed?: (id: string) => void;
}

const PROMPTS: { value: Prompt; label: string }[] = [
  { value: "meaning", label: "Việt → Hàn" },
  { value: "audio", label: "Nghe → gõ" },
];

const RATINGS: Record<Verdict, ReviewRating> = { correct: "good", hinted: "hard", wrong: "again" };

function escapeRegExp(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function VocabTyping({ items, onReviewed }: Props) {
  const { recordVocabReview } = useStore();
  const [prompt, setPrompt] = useState<Prompt>("meaning");
  // Missed words return at the end of the round; only their first answer is scheduled.
  const [queue, setQueue] = useState<string[]>(() => items.map((item) => item.id));
  const [position, setPosition] = useState(0);
  const [first, setFirst] = useState<Record<string, Verdict>>({});
  const [text, setText] = useState("");
  const [hint, setHint] = useState(false);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [showKeyboard, setShowKeyboard] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const interacted = useRef(false);

  const current = items.find((item) => item.id === queue[position]);
  const answer = current ? koreanVariants(current.korean)[0] ?? current.korean : "";

  // A scored answer waits until the learner moves on, so "also correct" can still change it.
  const pending = useRef<{ id: string; verdict: Verdict } | null>(null);
  const flush = useCallback(() => {
    const scored = pending.current;
    pending.current = null;
    if (!scored) return;
    recordVocabReview(scored.id, RATINGS[scored.verdict]);
    onReviewed?.(scored.id);
  }, [onReviewed, recordVocabReview]);
  const flushRef = useRef(flush);
  useEffect(() => {
    flushRef.current = flush;
  }, [flush]);
  useEffect(() => {
    const save = () => flushRef.current();
    window.addEventListener("pagehide", save);
    return () => {
      window.removeEventListener("pagehide", save);
      save();
      stopKoreanAudio();
    };
  }, []);

  useEffect(() => {
    if (!current) return;
    prefetchKoreanAudio([current.korean]);
    if (!interacted.current) return;
    if (prompt === "audio") playKoreanAudio(current.korean, { audioUrl: current.audioUrl });
    inputRef.current?.focus();
  }, [current, position, prompt]);

  useEffect(() => {
    if (verdict) nextRef.current?.focus();
  }, [verdict]);

  function restart(nextPrompt: Prompt, ids = items.map((item) => item.id)) {
    flush();
    stopKoreanAudio();
    interacted.current = true;
    setPrompt(nextPrompt);
    setQueue(ids);
    setPosition(0);
    setFirst({});
    setText("");
    setHint(false);
    setVerdict(null);
  }

  function score(next: Verdict) {
    if (!current) return;
    setVerdict(next);
    if (first[current.id] === undefined || pending.current?.id === current.id) {
      pending.current = { id: current.id, verdict: next };
      setFirst((prev) => ({ ...prev, [current.id]: next }));
    }
  }

  function check() {
    if (!current || verdict || !text.trim()) return;
    interacted.current = true;
    score(typedAnswerCorrect(text, current.korean) ? (hint ? "hinted" : "correct") : "wrong");
    playKoreanAudio(current.korean, { audioUrl: current.audioUrl });
  }

  function next() {
    if (!current) return;
    if (verdict === "wrong") setQueue((prev) => [...prev, current.id]);
    flush();
    setPosition((value) => value + 1);
    setText("");
    setHint(false);
    setVerdict(null);
  }

  const missed = items.filter((item) => first[item.id] === "wrong");
  const firstTry = items.filter((item) => first[item.id] === "correct").length;

  return (
    <div className="rounded-2xl bg-slate-900/70 border border-violet-500/30 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div role="group" aria-label="Kiểu câu hỏi" className="inline-flex gap-1 rounded-xl bg-slate-950 border border-slate-800 p-1">
          {PROMPTS.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={prompt === option.value}
              onClick={() => restart(option.value)}
              className={`px-3 py-1.5 rounded-lg font-semibold ${
                prompt === option.value ? "bg-violet-700 text-white" : "text-slate-300 hover:text-white"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
        {current && (
          <span className="text-slate-400">
            Từ <strong className="text-white">{position + 1}</strong>/{queue.length}
          </span>
        )}
      </div>

      {!current ? (
        <div role="status" className="text-center py-4 space-y-3">
          <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
          <h3 className="text-xl font-bold text-white">
            Tự gõ đúng ngay lần đầu {firstTry}/{items.length} từ
          </h3>
          {missed.length > 0 && (
            <p className="text-sm text-slate-300">
              Cần ôn thêm: <span lang="ko" className="korean-text text-amber-200">{missed.map((item) => item.korean).join(" · ")}</span>
            </p>
          )}
          <div className="flex flex-wrap justify-center gap-2">
            {missed.length > 0 && (
              <button
                type="button"
                onClick={() => restart(prompt, missed.map((item) => item.id))}
                className="px-4 py-2 rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold"
              >
                Gõ lại {missed.length} từ sai
              </button>
            )}
            <button
              type="button"
              onClick={() => restart(prompt === "meaning" ? "audio" : "meaning")}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-semibold"
            >
              Chuyển sang {prompt === "meaning" ? "Nghe → gõ" : "Việt → Hàn"}
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="rounded-2xl bg-slate-950/80 border border-slate-800 p-5 text-center space-y-2">
            {prompt === "meaning" ? (
              <>
                <p className="text-2xl font-extrabold text-white">{current.vietnamese}</p>
                <p className="text-sm text-slate-400">
                  {Array.from(answer.replace(/\s/g, "")).length} âm tiết
                </p>
                {current.exampleVi && current.exampleKo.includes(answer) && (
                  <p lang="ko" className="korean-text text-sm text-sky-200">
                    {current.exampleKo.replace(new RegExp(escapeRegExp(answer), "g"), "＿＿")}
                  </p>
                )}
              </>
            ) : (
              <button
                type="button"
                aria-label="Nghe từ cần gõ"
                onClick={() => {
                  interacted.current = true;
                  playKoreanAudio(current.korean, { audioUrl: current.audioUrl });
                }}
                className="w-20 h-20 rounded-full bg-violet-700 hover:bg-violet-600 inline-flex items-center justify-center"
              >
                <Volume2 className="w-9 h-9 text-white" />
              </button>
            )}
            {hint && (
              <p className="text-sm text-amber-200">
                {prompt === "audio" && <>Nghĩa: {current.vietnamese} · </>}
                Bắt đầu bằng <span lang="ko" className="korean-text font-bold">{Array.from(answer)[0]}</span>
              </p>
            )}
          </div>

          <form
            className="space-y-3"
            onSubmit={(event) => {
              event.preventDefault();
              check();
            }}
          >
            <input
              ref={inputRef}
              lang="ko"
              aria-label="Gõ từ tiếng Hàn"
              placeholder="Gõ tiếng Hàn…"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              maxLength={60}
              readOnly={verdict !== null}
              value={text}
              onChange={(event) => setText(event.target.value)}
              className="korean-text w-full rounded-xl bg-slate-950 border border-slate-700 px-4 py-3 text-lg text-white focus:outline-none focus:border-violet-400"
            />
            {!verdict && (
              <div className="flex flex-wrap gap-2 text-sm">
                <button
                  type="submit"
                  disabled={!text.trim()}
                  className="px-5 py-2.5 rounded-xl bg-violet-700 hover:bg-violet-800 disabled:opacity-40 text-white font-semibold"
                >
                  Kiểm tra
                </button>
                <button type="button" onClick={() => setHint(true)} disabled={hint} className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200">
                  Gợi ý
                </button>
                <button
                  type="button"
                  onClick={() => {
                    interacted.current = true;
                    score("wrong");
                  }}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200"
                >
                  Không nhớ
                </button>
                <button
                  type="button"
                  aria-pressed={showKeyboard}
                  onClick={() => setShowKeyboard((shown) => !shown)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200"
                >
                  <Keyboard className="w-4 h-4" /> Bàn phím Hàn
                </button>
              </div>
            )}
          </form>

          {showKeyboard && !verdict && (
            <VirtualKoreanKeyboard
              activeLabel="Bấm để ghép chữ Hangul"
              onKey={(jamo) => setText((value) => appendHangulJamo(value, jamo))}
              onSpace={() => setText((value) => value + " ")}
              onBackspace={() => setText((value) => backspaceHangul(value))}
            />
          )}

          {verdict && (
            <div className="space-y-3">
              <div
                role="status"
                className={`rounded-xl border p-4 space-y-1.5 ${
                  verdict === "wrong" ? "bg-rose-500/10 border-rose-500/40" : "bg-emerald-500/10 border-emerald-500/40"
                }`}
              >
                <p className={`flex items-center gap-1.5 font-semibold ${verdict === "wrong" ? "text-rose-200" : "text-emerald-200"}`}>
                  {verdict === "wrong" ? <XCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                  {verdict === "wrong" ? "Chưa đúng. Từ này sẽ quay lại cuối lượt." : verdict === "hinted" ? "Đúng sau gợi ý." : "Đúng!"}
                </p>
                <p lang="ko" className="korean-text text-2xl font-extrabold text-white">
                  {verdict === "wrong" && text.trim()
                    ? markSyllables(answer, text).map((mark, i) => (
                        <span key={i} className={mark.ok ? "" : "text-rose-300 underline decoration-2 underline-offset-4"}>{mark.text}</span>
                      ))
                    : answer}{" "}
                  <span className="text-sm font-semibold text-sky-300">[{current.pronunciation}]</span>
                </p>
                <p className="text-sm text-slate-200">{current.vietnamese}</p>
                {verdict === "wrong" && text.trim() && explainSpelling(answer, text) && (
                  <p className="text-sm text-amber-200">{explainSpelling(answer, text)}</p>
                )}
                <p className="text-sm text-slate-300">
                  <span lang="ko" className="korean-text">{current.exampleKo}</span>
                  {current.exampleVi && " — " + current.exampleVi}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 text-sm">
                <button
                  ref={nextRef}
                  type="button"
                  onClick={next}
                  className="px-5 py-2.5 rounded-xl bg-violet-700 hover:bg-violet-800 text-white font-semibold"
                >
                  Từ tiếp theo →
                </button>
                {verdict === "wrong" && prompt === "meaning" && text.trim() && (
                  <button
                    type="button"
                    onClick={() => score("hinted")}
                    className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200"
                  >
                    Tôi gõ từ đồng nghĩa, tính là đúng
                  </button>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
