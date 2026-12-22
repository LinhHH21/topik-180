"use client";
import { useEffect, useState } from "react";
import type { RawGrammarSeed } from "@/data/grammar-bank";
import { useStore } from "@/lib/store";

export default function GrammarReview() {
  const { state, dueSrsIds, recordVocabReview } = useStore();
  const [feedback, setFeedback] = useState("");
  const [answer, setAnswer] = useState("");
  const [hint, setHint] = useState(false);
  const due = dueSrsIds.filter(id => id.startsWith("grammar:"));
  const id = due[0];
  const [loaded, setLoaded] = useState<{ id: string; seed: Pick<RawGrammarSeed, "examples" | "drills" | "pattern" | "meaningVi"> }>();
  const [failed, setFailed] = useState("");
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    setHint(false);
    setAnswer("");
    setFailed("");
    async function load() {
      try {
        const response = await fetch("/api/review", { method: "POST", signal: controller.signal,
          headers: { "Content-Type": "application/json" }, body: JSON.stringify({ grammarId: id.slice(8) }) });
        if (!response.ok) throw Error();
        const seed = await response.json();
        if (!controller.signal.aborted) setLoaded({ id, seed });
      } catch {
        if (!controller.signal.aborted) setFailed(id);
      }
    }
    void load();
    return () => controller.abort();
  }, [id, retry]);
  const seed = loaded && loaded.id === id ? loaded.seed : undefined;
  const examples = seed?.examples.filter(ex => ex.highlight && ex.ko.includes(ex.highlight)) ?? [];
  const statistics = Object.values(state.srs).reduce((sum, card) => ({
    correct: sum.correct + (card.grammarReview?.recalled ?? 0),
    total: sum.total + (card.grammarReview?.delayed ?? 0),
  }), { correct: 0, total: 0 });
  const last = state.srs[id]?.grammarReview?.example ?? -1;
  const index = (last + 1) % Math.max(1, examples.length);
  const example = examples[index];
  const target = example?.highlight ?? seed?.drills[0].answer;
  const prompt = example && target ? example.ko.replace(target, "_____") : seed?.drills[0].prompt;
  function check() {
    if (!target || !seed || !answer.trim()) return;
    const correct = answer.normalize().trim() === target.normalize().trim();
    recordVocabReview(id, correct ? hint ? "hard" : "good" : "again", index);
    setFeedback((correct ? hint ? "Đúng sau gợi ý. " : "Tự trả lời đúng. " : "Đáp án mẫu: " + target + ". ") +
      (example?.ko ?? seed.drills[0].explanationVi));
    setAnswer("");
    setHint(false);
  }
  return <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-3">
    <h2 className="text-lg font-bold">Ngữ pháp đến hạn ({due.length})</h2>
    {statistics.total > 0 && <p>Tự điền đúng trong câu khác sau ít nhất 7 ngày: {statistics.correct}/{statistics.total} lượt.</p>}
    {feedback ? <div role="status"><p>{feedback}</p><button className="practice-choice mt-2" onClick={() => setFeedback("")}>Tiếp tục</button></div>
    : seed ? <form key={id} className="space-y-3" onSubmit={e => { e.preventDefault(); check(); }}>
      <p lang="ko">{prompt}</p><p>{example?.vi}</p>
      <input className="practice-choice" aria-label="Điền ngữ pháp" value={answer} onChange={e => setAnswer(e.target.value)} />
      <button className="practice-choice" type="button" onClick={() => setHint(true)}>Gợi ý</button>
      {hint && <p>{seed.pattern} · {seed.meaningVi}</p>}
      <button className="practice-choice" disabled={!answer.trim()}>Kiểm tra</button>
    </form> : id ? failed === id ? <button className="practice-choice" onClick={() => setRetry(n => n + 1)}>Không tải được mẫu · Thử lại</button> : <p role="status">Đang tải câu ôn…</p> : <p className="text-sm text-slate-400">Khi bạn làm quiz hoặc trả lời sai trong bài ngữ pháp, mẫu cần ôn sẽ được lên lịch ở đây.</p>}
  </section>;
}
