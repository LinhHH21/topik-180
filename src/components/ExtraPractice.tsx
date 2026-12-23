"use client";
import { useState } from "react";
import type { DailyLesson } from "@/types/curriculum";
import { playKoreanAudio } from "@/lib/audio";

const comparisons = [
  [
    "은/는 và 이/가",
    "은/는 nêu chủ đề hay đối chiếu. 이/가 đánh dấu chủ ngữ và thường giới thiệu thông tin mới.",
    "저는 학생이에요. · Tôi là học sinh. / 누가 왔어요? 제가 왔어요. · Ai đã đến? Tôi đến.",
    "누가 왔어요? 민수(  ) 왔어요.",
    "가",
    "는",
    "Trả lời ai đã đến, nhấn mạnh chủ thể 민수.",
  ],
  [
    "에 và 에서",
    "에 chỉ đích đến hoặc vị trí tồn tại. 에서 chỉ nơi diễn ra hành động.",
    "학교에 가요. · Đi đến trường. / 학교에서 공부해요. · Học ở trường.",
    "도서관(  ) 책을 읽어요.",
    "에서",
    "에",
    "읽다 là hành động diễn ra ở thư viện.",
  ],
  [
    "안 và 못",
    "안 thường phủ định theo ý muốn. 못 nhấn mạnh việc không thể làm.",
    "안 가요. · Tôi không đi. / 못 가요. · Tôi không đi được.",
    "다리가 아파서 (  ) 걸어요. · Đau chân nên không thể đi bộ.",
    "못",
    "안",
    "Cơn đau khiến người nói không thể đi bộ.",
  ],
  [
    "부터 và 까지",
    "부터 chỉ điểm bắt đầu. 까지 chỉ điểm kết thúc.",
    "아홉 시부터 다섯 시까지 · Từ 9 giờ đến 5 giờ.",
    "수업은 두 시(  ) 네 시까지예요.",
    "부터",
    "까지",
    "Hai giờ là mốc bắt đầu của buổi học.",
  ],
];

export function CompareGrammar({ lesson }: { lesson: DailyLesson }) {
  const patterns = lesson.grammar.map(g => g.pattern).join(" ");
  const pairs = [["은/는", "이/가"], ["에서"], ["안 ", "못 "], ["부터", "까지"]];
  const preferred = pairs.findIndex(parts => parts.some(part => patterns.includes(part)));
  const [index, setIndex] = useState(Math.max(0, preferred));
  const [choice, setChoice] = useState("");
  const [, note, example, q, answer, wrong, why] = comparisons[index];
  return (
    <details className="rounded-2xl bg-slate-900 p-4 space-y-3">
      <summary className="cursor-pointer font-bold text-sky-300">So sánh ngữ pháp dễ nhầm</summary>
      <select
        aria-label="Cặp ngữ pháp"
        className="practice-choice"
        value={index}
        onChange={(e) => {
          setIndex(+e.target.value);
          setChoice("");
        }}
      >
        {comparisons.map(([title], i) => (
          <option key={title} value={i}>
            {title}
          </option>
        ))}
      </select>

      <p>{q}</p>
      {[answer, wrong].sort().map((x) => (
        <button key={x} className="practice-choice" onClick={() => setChoice(x)}>
          {x}
        </button>
      ))}
      {choice && (
        <p role="status">
          {choice === answer ? "Đúng! " : "Thử lại. "}
          {why}<br />{note}<br />{example}
        </p>
      )}
    </details>
  );
}

export function GrammarSkills({ lesson }: { lesson: DailyLesson }) {
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState("");
  const item = lesson.grammar[index];
  const example = item.examples[0];
  const options = lesson.grammar.map(g => g.examples[0].vi);
  return <details className="rounded-2xl bg-slate-900 p-4 space-y-3">
    <summary className="cursor-pointer font-bold text-sky-300">Luyện nghe, đọc, nói và viết với mẫu hôm nay</summary>
    <p>Nghe câu tiếng Hàn rồi chọn nghĩa phù hợp.</p>
    <button className="practice-choice" onClick={() => playKoreanAudio(example.ko)}>Nghe câu</button>
    {options.map(vi => <button key={vi} className="practice-choice" onClick={() => setChoice(vi)}>{vi}</button>)}
    {choice && (choice !== example.vi ? <p role="status">Hãy nghe lại và thử một lần nữa.</p> :
      <div className="space-y-3">
        <p lang="ko">{example.ko}</p><p>{item.pattern} · {item.meaningVi}</p>
        <p>Đọc câu trên, rồi thay một chi tiết để nói một câu về bản thân. Viết lại câu bạn vừa nói.</p>
        <textarea key={item.id} className="practice-choice w-full" aria-label="Câu của bạn" />
        <button className="practice-choice" onClick={() => { setChoice(""); setIndex((index + 1) % lesson.grammar.length); }}>Luyện mẫu tiếp theo</button>
      </div>)}
  </details>;
}

function normalize(text: string) {
  return text.normalize("NFC").replace(/[.!?,。\s]/g, "");
}

export function Translate({ lesson }: { lesson: DailyLesson }) {
  const pool = [...lesson.reading.sentences, ...lesson.listening.dialogue];
  const [n, setN] = useState(0);
  const [draft, setDraft] = useState("");
  const [show, setShow] = useState(false);
  const item = pool[n];
  const differences = item.ko.split(" ").filter((w) => !normalize(draft).includes(normalize(w)));
  return (
    <details className="rounded-2xl bg-slate-900 p-4 space-y-3">
      <summary className="cursor-pointer font-bold text-sky-300">Tự dịch Việt → Hàn</summary>
      <p>
        {n + 1}/{pool.length} · {item.vi}
      </p>
      <textarea
        aria-label="Bản dịch tiếng Hàn"
        className="practice-choice"
        value={draft}
        onChange={(e) => {
          setDraft(e.target.value);
          setShow(false);
        }}
      />
      <button className="practice-choice" disabled={!draft.trim()} onClick={() => setShow(true)}>
        Đối chiếu câu mẫu
      </button>
      {show && (
        <div className="space-y-2" role="status">
          <p lang="ko" className="korean-text text-emerald-300">{item.ko}</p>
          <p className="text-sm">
            {normalize(item.ko) === normalize(draft)
              ? "Khớp mẫu khi bỏ khoảng trắng và dấu câu."
              : "Cách dịch có thể khác mẫu. Hãy so lại trật tự từ, tiểu từ và đuôi câu."}
          </p>
          {!!differences.length && <p>Cụm từ cần đối chiếu · {differences.join(" · ")}</p>}
          <button
            className="text-sky-300"
            onClick={() => {
              setShow(false);
              setDraft("");
            }}
          >
            Viết lại
          </button>
        </div>
      )}
      <button
        className="text-indigo-200"
        onClick={() => {
          setN((n + 1) % pool.length);
          setShow(false);
          setDraft("");
        }}
      >
        Câu tiếp →
      </button>
    </details>
  );
}

export function ContextPractice({ lesson }: { lesson: DailyLesson }) {
  const scenes = [
    "🤝",
    "👪",
    "📚",
    "⏰",
    "🍲",
    "🛍️",
    "🚉",
    "🌦️",
    "🏥",
    "🎬",
    "📅",
    "🧳",
    "🏃",
    "🧾",
    "🚌",
    "🏦",
    "🎭",
    "💼",
    "🏠",
    "✉️",
    "📊",
    "🛒",
    "🌱",
    "💻",
    "📖",
    "🏡",
    "♻️",
    "📝",
    "💤",
    "🤖",
  ];
  const icon = scenes[(lesson.phase - 1) * 10 + ((lesson.dayNumber - 1) % 10)];
  const examples = lesson.vocab
    .filter((v) => v.exampleVi && !v.exampleKo.includes("이라는 단어를 배웠어요"))
    .map((v) => ({ ko: v.exampleKo, vi: v.exampleVi }));
  const lines = [...lesson.listening.dialogue, ...lesson.reading.sentences, ...examples];
  const tokens = (ko: string): string[] => ko.match(/[가-힣]{2,}/g) ?? [];
  const pool = lines.filter((l) => tokens(l.ko).length);
  const [n, setN] = useState(0);
  const [choice, setChoice] = useState("");
  const [hint, setHint] = useState(false);
  const line = pool[n];
  if (!line) return null;
  const words = tokens(line.ko);
  const particleRe =
    /^(?:은|는|이|가|을|를|에|에서|에게|한테|께|께서|으로|로|와|과|하고|도|만|까지|부터|처럼|보다|마다|이나|나|의|들|들이|들은|들을|들의|들도|들에|들과|들에게|이에요|예요|입니다|입니까|이라서|라고|에도|에는|에서는|에서도)?$/;
  const known =
    lesson.vocab.find((v) => v.korean.length > 1 && words.includes(v.korean)) ??
    lesson.vocab.find(
      (v) =>
        v.korean.length > 1 &&
        words.some((tok) => tok.startsWith(v.korean) && particleRe.test(tok.slice(v.korean.length))),
    );
  const word = known?.korean ?? words[(n + lesson.dayNumber) % words.length];
  const blankedLine = line.ko.replace(new RegExp(`(^|[^가-힣])${word}`), "$1（    ）");
  const choices = Array.from(
    new Set([word, ...lines.flatMap((l) => tokens(l.ko)), ...lesson.vocab.map((v) => v.korean)]),
  )
    .slice(0, 4)
    .sort();
  return (
    <details className="rounded-2xl bg-slate-900 p-4 space-y-3">
      <summary className="cursor-pointer font-bold text-sky-300">Điền từ trong ngữ cảnh</summary>
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="text-3xl">
          {icon}
        </span>
        <p className="text-sm text-slate-300">{line.vi}</p>
      </div>
      <p lang="ko" className="text-xl korean-text">{blankedLine}</p>
      <div className="flex flex-wrap gap-2">
        {choices.map((w) => (
          <button
            className="rounded-lg border border-slate-600 px-3 py-2"
            key={w}
            onClick={() => setChoice(w)}
          >
            {w}
          </button>
        ))}
      </div>
      <button className="text-sky-300" onClick={() => setHint(!hint)}>
        Gợi ý âm tiết
      </button>
      {hint && (
        <p>
          {Array.from(word).map((c, i) => (
            <span className="rounded bg-indigo-700 px-2 py-1 mr-1" key={i}>
              {i === 0 ? c : "□"}
            </span>
          ))}
        </p>
      )}
      {choice && (
        <p role="status">
          {choice === word
            ? "Đúng · " + line.ko
            : "Chưa khớp câu mẫu. Nghe lại rồi chọn từ phù hợp với nghĩa tiếng Việt."}
        </p>
      )}
      <div className="flex justify-between text-sm text-indigo-200">
        <button onClick={() => playKoreanAudio(line.ko)}>Nghe câu gốc</button>
        <button
          onClick={() => {
            setN((n + 1) % pool.length);
            setChoice("");
            setHint(false);
          }}
        >
          Câu tiếp →
        </button>
      </div>
    </details>
  );
}
