import { useState } from "react";
import { playKoreanAudio } from "@/lib/audio";

const units = [
  [
    "아 · nguyên âm a|우유 · sữa|방 · phòng",
    "Ghép phụ âm và nguyên âm",
    "ㅂ + ㅏ + ㅇ → (   )",
    "방",
    "바",
  ],
  [
    "학생 · học sinh|선생님 · giáo viên|사람 · người",
    "이에요 sau phụ âm, 예요 sau nguyên âm",
    "저는 학생(   ).",
    "이에요",
    "예요",
  ],
  [
    "연필 · bút chì|책 · sách|사전 · từ điển",
    "주세요 dùng khi yêu cầu một món đồ",
    "Xin cho tôi quyển sách. 책 (   ).",
    "주세요",
    "없어요",
  ],
  ["공부하다 · học|읽다 · đọc|학교 · trường", "을/를 đánh dấu tân ngữ", "책(   ) 읽어요.", "을", "를"],
  ["앞 · trước|뒤 · sau|옆 · cạnh", "에 있어요 chỉ vị trí", "가방이 의자 옆(   ) 있어요.", "에", "에서"],
  [
    "월요일 · thứ hai|내일 · ngày mai|약속 · cuộc hẹn",
    "에 chỉ thời gian cụ thể",
    "월요일(   ) 만나요.",
    "에",
    "을",
  ],
  [
    "물 · nước|잔 · cốc|얼마 · bao nhiêu",
    "Dùng số thuần Hàn với 잔",
    "Hai cốc nước · 물 (   ) 잔",
    "두",
    "이",
  ],
  [
    "비 · mưa|눈 · tuyết|덥다 · nóng",
    "덥다 đổi ㅂ thành 우 khi chia đuôi -어요",
    "오늘 날씨가 (   ). · Hôm nay trời nóng.",
    "더워요",
    "덥어요",
  ],
  [
    "취미 · sở thích|영화 · phim|같이 · cùng nhau",
    "Dùng -(으)ㄹ까요 để đề nghị",
    "Cùng xem phim nhé? 같이 영화를 (   )?",
    "볼까요",
    "봤어요",
  ],
];

export function SeoulUnit({ unit }: { unit: number }) {
  const [words, rule, q, answer, other] = units[unit];
  const [choice, setChoice] = useState("");
  return (
    <details className="text-sm space-y-3">
      <summary className="cursor-pointer text-sky-300">Từ vựng và ngữ pháp theo chương</summary>
      <div className="flex flex-wrap gap-2">
        {words.split("|").map((w) => (
          <button
            key={w}
            className="rounded-lg bg-slate-800 p-2"
            onClick={() => playKoreanAudio(w.split(" · ")[0])}
          >
            {w}
          </button>
        ))}
      </div>
      <p>{rule}</p>
      <p>{q}</p>
      {[answer, other].sort().map((x) => (
        <button key={x} className="practice-choice" onClick={() => setChoice(x)}>
          {x}
        </button>
      ))}
      {choice && <p role="status">{choice === answer ? "Đúng rồi!" : "Thử lại · " + rule}</p>}
    </details>
  );
}
