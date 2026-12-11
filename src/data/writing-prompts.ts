import type { WritingPrompt } from "@/types/curriculum";

export const TOPIK2_WRITING_PROMPTS: WritingPrompt[] = [
  {
    id: "w-q51-01",
    questionNumber: 51,
    title: "Câu 51 — Thông báo đổi lịch học nhóm tiếng Hàn",
    instructionVi:
      "Điền câu phù hợp vào chỗ trống ( ㉠ ) và ( ㉡ ) theo văn phong lịch sự (-습니다/ㅂ니다 hoặc -아/어요). Viết cả 2 ý phân cách bằng dấu /.",
    contextKo:
      "안녕하세요? 한국어 스터디 회장 민수입니다.\n이번 주 토요일에 예정되어 있던 모임 장소를 변경하게 되었습니다.\n도서관이 공사 중이라서 ( ㉠ ).\n그래서 학교 앞 카페에서 만나려고 합니다.\n혹시 시간이 안 되는 분은 금요일까지 저에게 ( ㉡ ).\n감사합니다.",
    referenceKo: "도서관을 이용할 수 없습니다 / 연락해 주시기 바랍니다",
    targetChars: [20, 90],
    maxScore: 10,
  },
  {
    id: "w-q51-02",
    questionNumber: 51,
    title: "Câu 51 — Email xin phép nghỉ học vì bị cảm",
    instructionVi:
      "Điền nội dung thích hợp vào ( ㉠ ) và ( ㉡ ) trong email gửi giáo viên (văn phong trang trọng -습니다/ㅂ니다).",
    contextKo:
      "선생님, 안녕하십니까? 베트남에서 온 린입니다.\n어제 저녁부터 열이 나고 목이 아파서 오늘 수업에 ( ㉠ ).\n병원에 다녀온 후에 집에서 푹 쉬겠습니다.\n오늘 배운 내용과 숙제는 친구에게 물어봐서 다음 시간까지 꼭 ( ㉡ ).\n죄송합니다.",
    referenceKo: "참석할 수 없습니다 / 준비하겠습니다",
    targetChars: [18, 85],
    maxScore: 10,
  },
  {
    id: "w-q52-01",
    questionNumber: 52,
    title: "Câu 52 — Đoạn văn giải thích về thói quen đọc sách",
    instructionVi:
      "Điền vào ( ㉠ ) và ( ㉡ ) theo đúng văn phong văn viết trung lập (-ㄴ/는다, -다). Không dùng -요!",
    contextKo:
      "많은 사람들이 책을 읽고 싶어 하지만 시간이 부족하다고 말한다.\n그러나 하루에 10분만 투자해도 한 달에 한 권의 책을 ( ㉠ ).\n중요한 것은 한 번에 많이 읽는 것이 아니라 매일 ( ㉡ ).\n따라서 출퇴근 시간을 활용해 조금씩 읽는 습관을 들이는 것이 좋다.",
    referenceKo: "읽을 수 있다 / 꾸준히 읽는 것이다",
    targetChars: [18, 80],
    maxScore: 10,
  },
  {
    id: "w-q52-02",
    questionNumber: 52,
    title: "Câu 52 — Đoạn văn về sự ngủ đủ giấc và trí nhớ",
    instructionVi:
      "Điền vào ( ㉠ ) và ( ㉡ ) bằng đuôi văn viết (-ㄴ/는다 / -다).",
    contextKo:
      "시험 기간이 되면 밤을 새워 공부하는 학생들이 많다.\n하지만 잠을 충분히 자지 않으면 다음 날 집중력이 크게 ( ㉠ ).\n뇌는 우리가 잠을 자는 동안 낮에 배운 정보를 정리하기 때문이다.\n그러므로 시험을 잘 보려면 무리해서 밤을 새우기보다 ( ㉡ ).",
    referenceKo: "떨어진다 / 충분히 자는 것이 좋다",
    targetChars: [18, 80],
    maxScore: 10,
  },
  {
    id: "w-q53-01",
    questionNumber: 53,
    title: "Câu 53 — Biểu đồ: Tỷ lệ học ngoại ngữ qua ứng dụng di động (2019–2024)",
    instructionVi:
      "Viết đoạn văn 200–300 ký tự tiếng Hàn mô tả biểu đồ khảo sát dưới đây. Bắt buộc dùng văn phong viết (-ㄴ/는다, -았다/었다) và đủ 3 phần: Mở bài (조사 결과에 따르면) + Số liệu tăng/giảm + Nguyên nhân & Triển vọng.",
    chartSummary: [
      "Cơ quan khảo sát: 한국언어교육연구소 (Viện Nghiên cứu Giáo dục Ngôn ngữ Hàn Quốc)",
      "Chủ đề: 모바일 앱을 이용한 외국어 학습자 수 변화 (Thay đổi số người học ngoại ngữ qua app di động)",
      "Số liệu: 2019년 120만 명 → 2021년 210만 명 → 2024년 360만 명 (tăng gấp 3 lần trong 5 năm)",
      "Nguyên nhân: ① 시간과 장소에 구애받지 않음 (không bị giới hạn thời gian/địa điểm), ② AI 기반 맞춤형 학습 기능 확대 (mở rộng tính năng học cá nhân hóa bằng AI)",
      "Triển vọng: 앞으로도 꾸준한 성장 예상 (dự báo tiếp tục tăng trưởng đều)",
    ],
    referenceKo:
      "한국언어교육연구소의 조사 결과에 따르면 모바일 앱을 이용해 외국어를 학습하는 사람 수가 최근 5년간 크게 증가한 것으로 나타났다. 2019년 120만 명이었던 학습자 수는 2021년 210만 명으로 늘었으며, 2024년에는 360만 명에 달해 5년 만에 세 배로 증가하였다. 이러한 변화의 원인은 시간과 장소에 구애받지 않고 공부할 수 있을 뿐만 아니라 AI 기반 맞춤형 학습 기능이 확대되었기 때문이다. 앞으로도 모바일 언어 학습 시장은 꾸준히 성장할 것으로 전망된다.",
    targetChars: [200, 300],
    maxScore: 30,
  },
  {
    id: "w-q53-02",
    questionNumber: 53,
    title: "Câu 53 — Biểu đồ: Thay đổi thói quen mua sắm trực tuyến vs trực tiếp",
    instructionVi:
      "Viết đoạn văn 200–300 ký tự so sánh xu hướng mua sắm Online (tăng mạnh) và Offline (giảm dần), dùng cấu trúc '-(으)ㄴ 반면' và '-(으)로 인해'.",
    chartSummary: [
      "Cơ quan khảo sát: 대한소비자협회 (Hiệp hội Người tiêu dùng Hàn Quốc)",
      "Tỷ lệ mua sắm Online: 2020년 35% → 2024년 68% (tăng gần gấp đôi)",
      "Tỷ lệ mua sắm Offline: 2020년 65% → 2024년 32% (giảm hơn một nửa)",
      "Nguyên nhân: ① 빠른 배송 서비스 확대 (mở rộng giao hàng nhanh), ② 가격 비교가 편리함 (dễ so sánh giá cả)",
      "Triển vọng: 온라인 중심 소비 경향 지속 (xu hướng tiêu dùng tập trung online tiếp diễn)",
    ],
    referenceKo:
      "대한소비자협회의 조사 결과에 따르면 최근 4년간 온라인 쇼핑 비율은 크게 증가한 반면 오프라인 쇼핑 비율은 감소하였다. 구체적으로 온라인 쇼핑 비율은 2020년 35%에서 2024년 68%로 두 배 가까이 늘어났다. 반면 오프라인 쇼핑은 같은 기간 65%에서 32%로 절반 이상 줄어들었다. 이는 빠른 배송 서비스의 확대와 간편한 가격 비교로 인한 결과이다. 앞으로도 온라인 중심의 소비 경향은 지속될 것으로 보인다.",
    targetChars: [200, 300],
    maxScore: 30,
  },
];
