"use client";

import { useMemo, useState } from "react";
import { GRAMMAR_PAIRS, pairQuestion, type GrammarPair } from "@/data/grammar-pairs";
import { koLang } from "@/lib/lang";
import { useStore } from "@/lib/store";
import type { QuestionItem } from "@/types/curriculum";

const MIX_SIZE = 10;

function shuffled<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Random questions, at most two per pair, so neighbouring items ask for different patterns. */
function mixedRound(pairs: GrammarPair[]): QuestionItem[] {
  const picked = pairs.flatMap((pair) =>
    shuffled(pair.questions.map((_, i) => i)).slice(0, 2).map((i) => pairQuestion(pair, i)),
  );
  return shuffled(picked).slice(0, MIX_SIZE);
}

function matchesLesson(pair: GrammarPair, patterns: string) {
  return pair.title
    .replace(/\([^)]*\)/g, "")
    .split(" và ")
    .map((side) => side.replace(/[-~\s]/g, ""))
    .some((side) => side.length > 1 && patterns.replace(/\s|\([^)]*\)/g, "").includes(side));
}

interface Props {
  phase: 1 | 2 | 3;
  /** Patterns taught today, used to open the most relevant pair. */
  patterns?: string;
}

export function CompareGrammar({ phase, patterns = "" }: Props) {
  const { addMistakes } = useStore();
  const available = useMemo(() => GRAMMAR_PAIRS.filter((pair) => pair.phase <= phase), [phase]);
  const [index, setIndex] = useState(() =>
    Math.max(0, available.findIndex((pair) => matchesLesson(pair, patterns))),
  );
  const [mix, setMix] = useState<QuestionItem[] | null>(null);
  const [n, setN] = useState(0);
  const [choice, setChoice] = useState("");
  const [correct, setCorrect] = useState(0);

  const pair = available[index];
  const questions = mix ?? pair.questions.map((_, i) => pairQuestion(pair, i));
  const question = questions[n];

  function open(next: QuestionItem[] | null, nextIndex = index) {
    setMix(next);
    setIndex(nextIndex);
    setN(0);
    setChoice("");
    setCorrect(0);
  }

  function choose(option: string) {
    if (choice) return;
    setChoice(option);
    if (option === question.answer) setCorrect((value) => value + 1);
    else addMistakes([question]);
  }

  return (
    <details className="rounded-2xl bg-slate-900 p-4 space-y-3">
      <summary className="cursor-pointer font-bold text-sky-300">
        So sánh ngữ pháp dễ nhầm · {available.length} cặp
      </summary>
      <div role="group" aria-label="Kiểu luyện" className="flex flex-wrap gap-2 pt-2">
        {[false, true].map((mixed) => (
          <button
            key={String(mixed)}
            type="button"
            aria-pressed={!!mix === mixed}
            onClick={() => open(mixed ? mixedRound(available) : null)}
            className={`px-3 py-2 rounded-xl text-sm font-semibold ${
              !!mix === mixed ? "bg-sky-700 text-white" : "bg-slate-800 text-slate-200 hover:bg-slate-700"
            }`}
          >
            {mixed ? `Trộn ${MIX_SIZE} câu` : "Từng cặp"}
          </button>
        ))}
      </div>
      {!mix && (
        <select
          aria-label="Cặp ngữ pháp"
          className="practice-choice"
          value={index}
          onChange={(event) => open(null, +event.target.value)}
        >
          {available.map((item, i) => (
            <option key={item.id} value={i}>
              {item.title}
            </option>
          ))}
        </select>
      )}

      {question ? (
        <div className="space-y-3">
          <p className="text-xs text-slate-400">Câu {n + 1}/{questions.length}</p>
          <p lang="ko" className="korean-text text-lg text-white">{question.prompt}</p>
          <p className="text-sm text-slate-300">{question.grammarHint}</p>
          {question.options!.map((option) => (
            <button
              key={option}
              type="button"
              lang={koLang(option)}
              aria-disabled={!!choice}
              onClick={() => choose(option)}
              className={`practice-choice korean-text ${
                !choice ? "" : option === question.answer ? "!border-emerald-400 !bg-emerald-950" : option === choice ? "!border-rose-400 !bg-rose-950" : ""
              }`}
            >
              {option}
            </button>
          ))}
          {choice && (
            <div className="space-y-3">
              <p role="status" className="text-sm">
                {choice === question.answer ? "Đúng! " : "Chưa đúng, câu này đã vào Sổ lỗi sai. "}
                {mix ? question.explanationVi : pair.questions[n].whyVi}
              </p>
              <button
                type="button"
                onClick={() => {
                  setN(n + 1);
                  setChoice("");
                }}
                className="px-4 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold"
              >
                {n + 1 < questions.length ? "Câu tiếp →" : "Xem kết quả →"}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div role="status" className="space-y-3">
          <p className="font-semibold text-white">Đúng {correct}/{questions.length} câu.</p>
          <button
            type="button"
            onClick={() => open(mix ? mixedRound(available) : null)}
            className="px-4 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold"
          >
            {mix ? "Làm lượt mới" : "Làm lại cặp này"}
          </button>
        </div>
      )}

      {!mix && (choice || !question) && (
        <div className="border-t border-slate-800 pt-3 text-sm text-slate-200 space-y-1">
          <p>{pair.noteVi}</p>
          {pair.examples.map((example) => (
            <p key={example.ko}>
              <span lang="ko" className="korean-text text-sky-200">{example.ko}</span> · {example.vi}
            </p>
          ))}
        </div>
      )}
    </details>
  );
}
