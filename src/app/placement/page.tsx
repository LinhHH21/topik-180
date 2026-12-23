"use client";

import Link from "next/link";
import { useState } from "react";
import { useStore } from "@/lib/store";

type Question = [string, string[], number, string];

const questions: Question[] = [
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

const confirmations: { skill: string; questions: Question[] }[] = [
  { skill: "Hỏi nơi xuất phát", questions: [
    ["어느 나라에서 오셨어요?", ["회사에 가요.", "태국에서 왔어요.", "한 시예요."], 1, "에서 chỉ nơi xuất phát."],
    ["부산에서 출발했어요. Người nói khởi hành từ đâu?", ["Busan", "Seoul", "Incheon"], 0, "부산에서 là từ Busan."],
  ] },
  { skill: "이에요 và 예요", questions: [
    ["저분은 의사(   ).", ["이에요", "에서", "예요"], 2, "의사 kết thúc bằng nguyên âm."],
    ["여기는 교실(   ).", ["예요", "이에요", "에서"], 1, "교실 có phụ âm cuối ㄹ."],
  ] },
  { skill: "Đọc giờ", questions: [
    ["수업은 일곱 시에 끝나요. Lớp kết thúc lúc mấy giờ?", ["7 giờ", "8 giờ", "9 giờ"], 0, "일곱 là bảy."],
    ["Chọn cách nói “lúc chín giờ”.", ["구 개", "아홉 시에", "열 시에"], 1, "아홉 시에 chỉ thời điểm chín giờ."],
  ] },
  { skill: "Nối nguyên nhân với kết quả", questions: [
    ["길이 (   ) 늦었어요.", ["막히려고", "막혀서", "막히지만"], 1, "막혀서 giải thích lý do đến muộn."],
    ["몸이 아파서 쉬었어요. Vì sao người nói nghỉ?", ["Vì rảnh", "Vì mưa", "Vì bị ốm"], 2, "아파서 nêu nguyên nhân là bị ốm."],
  ] },
  { skill: "Đọc tình huống lỡ chuyến", questions: [
    ["기차를 놓쳐서 다음 표를 샀어요. Vì sao mua vé mới?", ["Lỡ tàu", "Mất ví", "Đổi chỗ"], 0, "놓치다 là bỏ lỡ."],
    ["제가 도착하기 전에 배가 떠났어요. Ý nào đúng?", ["Tàu chưa đến", "Người nói đã lỡ chuyến", "Tàu quay lại"], 1, "Tàu đã rời trước khi người nói đến."],
  ] },
  { skill: "Đưa ra lời đề nghị", questions: [
    ["같이 산책할까요? Người nói muốn làm gì?", ["Từ chối", "Xin lỗi", "Rủ đi dạo"], 2, "-(으)ㄹ까요 được dùng để rủ người khác."],
    ["Chọn lời rủ cùng ăn trưa.", ["점심 먹었어요.", "같이 점심 먹을까요?", "점심이 없어요."], 1, "같이 và -(으)ㄹ까요 tạo lời đề nghị."],
  ] },
];

export default function Placement() {
  const { state, updateSettings, hydrated } = useStore();
  const [answers, setAnswers] = useState<number[]>([]);
  const i = answers.length;
  const level = [0, 3, 6].map(
    (offset) =>
      answers.slice(offset, offset + 3).filter((a, j) => a === questions[offset + j][2]).length,
  );
  const group = level[0] === 2 && level[1] === 3 ? 0
    : level[0] === 3 && level[1] === 2 && level[2] >= 2 ? 1 : -1;
  const missed = questions.findIndex((q, n) => Math.floor(n / 3) === group && answers[n] !== q[2]);
  const confirmation = i >= questions.length ? confirmations[missed] : undefined;
  const items = confirmation ? [...questions, ...confirmation.questions] : questions;
  const confirmedCount = confirmation?.questions.filter((q, n) => answers[9 + n] === q[2]).length ?? 0;
  const passed = (g: number) => level[g] === 3 || (g === group && confirmedCount === 2);
  const day = !passed(0) ? 1 : !passed(1) ? 31 : level[2] < 2 ? 61 : 121;
  return (
    <section className="max-w-xl mx-auto space-y-5 rounded-2xl border border-indigo-400/30 bg-slate-900 p-5">
      <h1 className="font-bold text-xl text-white">Kiểm tra đầu vào</h1>
      {i < items.length ? (
        <>
          <p className="text-sky-300">{i < 9 ? "Câu " + (i + 1) + " / 9 · Đọc và ngữ pháp" : "Xác nhận " + (i - 8) + "/2 · " + confirmation?.skill}</p>
          <h2 lang="ko" className="text-lg korean-text">{items[i][0]}</h2>
          {items[i][1].map((label, j) => (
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
            {confirmation && <strong className="block">Xác nhận · {confirmation.skill} · {confirmedCount}/2. {confirmedCount === 2 ? "Đã đạt nhóm kỹ năng này." : "Nên ôn lại kỹ năng này."}</strong>}
            Đạt nhóm qua hai câu xác nhận hoặc đúng cả ba câu nền tảng để chuyển sang ngày 31, đạt tiếp nhóm sơ cấp để tới ngày 61 và ít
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
            {items.map(([q, opts, a, why], n) => (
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
