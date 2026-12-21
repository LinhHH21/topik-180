"use client";

import Link from "next/link";
import { useState } from "react";
import { useStore } from "@/lib/store";

const questions: [string, string[], number, string][] = [
  [
    "어디에서 왔어요?",
    ["세 시예요.", "베트남에서 왔어요.", "두 개 주세요."],
    1,
    "어디에서 hỏi nơi xuất phát.",
  ],
  ["저는 학생(   ).", ["예요", "에", "이에요"], 2, "학생 có phụ âm cuối nên dùng 이에요."],
  [
    "Chọn câu có nghĩa “Tôi đi học lúc 8 giờ”.",
    ["여덟 시에 학교에 가요.", "학교에서 자요.", "여덟 명이 와요."],
    0,
    "시 đi với số thuần Hàn và 에 chỉ thời điểm.",
  ],
  [
    "어제 비가 많이 (   ) 집에 있었어요.",
    ["오지만", "와서", "오려고"],
    1,
    "-아서/어서 nêu nguyên nhân.",
  ],
  [
    "버스를 놓쳤어요. 다음 버스는 10분 후에 와요. Điều gì đã xảy ra?",
    ["Xe hỏng", "Đến sớm", "Lỡ xe"],
    2,
    "놓치다 nghĩa là bỏ lỡ.",
  ],
  ["시간이 있으면 같이 (   )?", ["갈까요", "갔기 때문에", "가면서"], 0, "-(으)ㄹ까요 dùng để đề nghị."],
  [
    "물가가 오른 반면 소득은 그대로였다. Ý đúng là gì?",
    ["Thu nhập tăng", "Giá tăng, thu nhập giữ nguyên", "Giá giảm"],
    1,
    "반면 đối chiếu hai xu hướng.",
  ],
  [
    "신청하려면 금요일까지 서류를 제출해야 한다. Điều kiện là gì?",
    ["Nộp giấy tờ chậm nhất thứ sáu", "Đăng ký sau thứ sáu", "Chỉ cần gọi điện"],
    0,
    "-아/어야 하다 biểu thị yêu cầu bắt buộc.",
  ],
  [
    "비용이 많이 드는 (   ) 참여자가 줄었다.",
    ["덕분에", "동안에", "탓에"],
    2,
    "탓에 nêu nguyên nhân dẫn đến kết quả tiêu cực.",
  ],
];

export default function Placement() {
  const { state, updateSettings, hydrated } = useStore();
  const [answers, setAnswers] = useState<number[]>([]);
  const i = answers.length;
  const level = [0, 3, 6].map(
    (offset) =>
      answers.slice(offset, offset + 3).filter((a, j) => a === questions[offset + j][2]).length,
  );
  const day = level[0] < 3 ? 1 : level[1] < 3 ? 31 : level[2] < 2 ? 61 : 121;
  return (
    <section className="max-w-xl mx-auto space-y-5 rounded-2xl border border-indigo-400/30 bg-slate-900 p-5">
      <h1 className="font-bold text-xl text-white">Kiểm tra đầu vào</h1>
      {i < questions.length ? (
        <>
          <p className="text-sky-300">Câu {i + 1} / 9 · Đọc và ngữ pháp</p>
          <h2 className="text-lg korean-text">{questions[i][0]}</h2>
          {questions[i][1].map((label, j) => (
            <button key={label} className="practice-choice" onClick={() => setAnswers([...answers, j])}>
              {label}
            </button>
          ))}
        </>
      ) : (
        <>
          <h2 className="text-xl text-sky-300">Gợi ý bắt đầu từ ngày {day}</h2>
          <p>
            Nền tảng {level[0]}/3 · Sơ cấp {level[1]}/3 · Trung cấp {level[2]}/3
          </p>
          <p className="text-sm text-slate-300">
            Cần đúng cả ba câu nền tảng để chuyển sang ngày 31, thêm ba câu sơ cấp để tới ngày 61 và ít
            nhất hai câu trung cấp để tới ngày 121. Đây là gợi ý học, chưa đo nghe và viết.
          </p>
          <p className="text-sm">
            Chọn ngày mới sẽ giữ nguyên lịch ôn và các bài đã hoàn thành. Các bài bỏ qua vẫn chưa hoàn
            thành.
          </p>
          {hydrated && day > state.settings.currentDay && (
            <button className="practice-choice" onClick={() => updateSettings({ currentDay: day })}>
              Áp dụng ngày {day}
            </button>
          )}
          <Link className="block text-emerald-300" href={"/day/" + state.settings.currentDay}>
            Tiếp tục ngày {state.settings.currentDay} →
          </Link>
          <details>
            <summary className="cursor-pointer">Xem đáp án và giải thích</summary>
            {questions.map(([q, opts, a, why], n) => (
              <p className="mt-3 text-sm" key={q}>
                {answers[n] === a ? "✓" : "✗"} {q} · {opts[a]} — {why}
              </p>
            ))}
          </details>
          <button className="text-indigo-300" onClick={() => setAnswers([])}>
            Thử lại
          </button>
        </>
      )}
    </section>
  );
}
