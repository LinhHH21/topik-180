import type { WritingPrompt } from "@/types/curriculum";
import { DIGITAL_LEARNING_OUTLINE, ESSAY_PROMPTS } from "./essay-prompts";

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
    title: "Câu 53 — Biểu đồ: Tỷ lệ học ngoại ngữ qua ứng dụng di động (2020–2024)",
    instructionVi:
      "Viết đoạn văn 200–300 ký tự tiếng Hàn mô tả biểu đồ khảo sát dưới đây. Bắt buộc dùng văn phong viết (-ㄴ/는다, -았다/었다) và đủ 3 phần: Mở bài (조사 결과에 따르면) + Số liệu tăng/giảm + Nguyên nhân & Triển vọng.",
    chartSummary: [
      "Cơ quan khảo sát: 한국언어교육연구소 (Viện Nghiên cứu Giáo dục Ngôn ngữ Hàn Quốc)",
      "Chủ đề: 모바일 앱을 이용한 외국어 학습자 수 변화 (Thay đổi số người học ngoại ngữ qua app di động)",
      "Số liệu: 2020년 120만 명 → 2022년 210만 명 → 2024년 360만 명 (tăng gấp 3 lần trong 4 năm)",
      "Nguyên nhân: ① 시간과 장소에 구애받지 않음 (không bị giới hạn thời gian/địa điểm), ② AI 기반 맞춤형 학습 기능 확대 (mở rộng tính năng học cá nhân hóa bằng AI)",
      "Triển vọng: 앞으로도 꾸준한 성장 예상 (dự báo tiếp tục tăng trưởng đều)",
    ],
    referenceKo:
      "한국언어교육연구소의 조사 결과에 따르면 모바일 앱을 이용해 외국어를 학습하는 사람 수가 최근 4년간 크게 증가한 것으로 나타났다. 2020년 120만 명이었던 학습자 수는 2022년 210만 명으로 늘었으며, 2024년에는 360만 명에 달해 4년 만에 세 배로 증가하였다. 이러한 변화의 원인은 시간과 장소에 구애받지 않고 공부할 수 있을 뿐만 아니라 AI 기반 맞춤형 학습 기능이 확대되었기 때문이다. 앞으로도 모바일 언어 학습 시장은 꾸준히 성장할 것으로 전망된다.",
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
  {
    id: "w-q51-03",
    questionNumber: 51,
    title: "Câu 51 — Thông báo tìm lại đồ thất lạc tại ký túc xá",
    instructionVi:
      "Điền câu phù hợp vào ( ㉠ ) và ( ㉡ ) trong thông báo dán bảng tin ký túc xá (văn phong lịch sự -습니다/ㅂ니다).",
    contextKo:
      "[분실물 안내]\n어제 오후 5시경 기숙사 1층 휴게실 소파에서 검은색 지갑을 ( ㉠ ).\n지갑 안에는 학생증과 신용카드가 들어 있었습니다.\n지갑을 잃어버린 학생은 기숙사 관리실로 오셔서 본인 확인 후 ( ㉡ ).\n감사합니다.",
    referenceKo: "주웠습니다 / 찾아가시기 바랍니다",
    targetChars: [16, 80],
    maxScore: 10,
  },
  {
    id: "w-q51-04",
    questionNumber: 51,
    title: "Câu 51 — Email hỏi thông tin đăng ký lớp luyện thi TOPIK",
    instructionVi:
      "Điền vào ( ㉠ ) và ( ㉡ ) bằng văn phong lịch sự khi gửi email hỏi trung tâm tiếng Hàn.",
    contextKo:
      "안녕하세요? 토픽 중급반 수강을 희망하는 호앙입니다.\n홈페이지에서 다음 달 개강 안내를 보고 몇 가지 ( ㉠ ).\n평일 저녁반 수업은 몇 시부터 몇 시까지 진행되는지 알고 싶습니다.\n그리고 수업 교재는 첫날 학원에서 ( ㉡ )?\n답변 기다리겠습니다.",
    referenceKo: "문의드립니다 / 구매할 수 있습니까",
    targetChars: [16, 80],
    maxScore: 10,
  },
  {
    id: "w-q52-03",
    questionNumber: 52,
    title: "Câu 52 — Đoạn văn về tác dụng của việc viết tay khi học ngoại ngữ",
    instructionVi:
      "Điền vào ( ㉠ ) và ( ㉡ ) bằng văn viết trung lập (-ㄴ/는다, -다). Không dùng -요!",
    contextKo:
      "요즘은 스마트폰이나 컴퓨터로 메모하는 사람이 많다.\n하지만 연구 결과에 따르면 키보드로 입력할 때보다 손으로 직접 쓸 때 내용을 훨씬 더 잘 ( ㉠ ).\n손을 움직이는 과정에서 뇌의 기억 영역이 더 활발하게 자극되기 때문이다.\n따라서 중요한 단어를 오래 기억하려면 눈으로만 보기보다 공책에 ( ㉡ ).",
    referenceKo: "기억한다 / 직접 써 보는 것이 좋다",
    targetChars: [16, 80],
    maxScore: 10,
  },
  {
    id: "w-q52-04",
    questionNumber: 52,
    title: "Câu 52 — Đoạn văn giải thích lý do cây xanh giúp hạ nhiệt độ đô thị",
    instructionVi:
      "Điền vào ( ㉠ ) và ( ㉡ ) bằng văn viết trung lập (-ㄴ/는다, -다).",
    contextKo:
      "여름철 도심 지역은 주변 시골보다 기온이 훨씬 높게 나타난다.\n이는 아스팔트 도로와 콘크리트 건물이 태양열을 흡수한 뒤 쉽게 ( ㉠ ).\n반면 도심에 나무를 많이 심으면 그늘을 만들어 줄 뿐만 아니라 수분을 내뿜어 주변 온도를 ( ㉡ ).\n그래서 최근 많은 도시에서 도심 숲 조성 사업을 확대하고 있다.",
    referenceKo: "식지 않기 때문이다 / 낮추는 효과가 있다",
    targetChars: [18, 85],
    maxScore: 10,
  },
  {
    id: "w-q53-03",
    questionNumber: 53,
    title: "Câu 53 — Biểu đồ: Mục đích học tiếng Hàn của người nước ngoài (2024)",
    instructionVi:
      "Viết đoạn 200–300 ký tự mô tả tỷ lệ mục đích học tiếng Hàn theo khảo sát, dùng thể văn viết trung lập (-다).",
    chartSummary: [
      "Cơ quan khảo sát: 국제한국어교육원 (Viện Giáo dục Tiếng Hàn Quốc tế)",
      "Chủ đề: 외국인의 한국어 학습 목적 (Mục đích học tiếng Hàn của người nước ngoài)",
      "Số liệu: 한국 기업 취업 42% (cao nhất) > 한국 문화·드라마 관심 31% > 유학·진학 18% > 여행 9%",
      "Đặc điểm thay đổi: So với 2019, mục đích '한국 기업 취업' tăng mạnh từ 24% lên 42%",
      "Nguyên nhân: ① 한국 기업의 해외 진출 확대, ② 한국어 능력 우대 채용 증가",
    ],
    referenceKo:
      "국제한국어교육원의 조사 결과에 따르면 외국인이 한국어를 배우는 가장 큰 목적은 '한국 기업 취업'이 42%로 가장 높은 비율을 차지했다. 다음으로 한국 문화와 드라마에 대한 관심이 31%, 유학 및 진학이 18%, 여행이 9% 순으로 나타났다. 특히 취업 목적의 비율은 2019년 24%에서 2024년 42%로 크게 증가하였다. 이는 한국 기업의 해외 진출이 확대되었을 뿐만 아니라 한국어 능력자를 우대하는 채용이 늘었기 때문으로 분석된다.",
    targetChars: [200, 300],
    maxScore: 30,
  },
  {
    id: "w-q53-04",
    questionNumber: 53,
    title: "Câu 53 — Biểu đồ: Tỷ lệ sử dụng bình cá nhân (텀블러) bảo vệ môi trường (2020–2024)",
    instructionVi:
      "Viết đoạn 200–300 ký tự phân tích sự gia tăng sử dụng bình cá nhân thay cho cốc nhựa một lần.",
    chartSummary: [
      "Cơ quan khảo sát: 환경생활연구소 (Viện Nghiên cứu Đời sống & Môi trường)",
      "Số liệu sử dụng 텀블러: 2020년 22% → 2022년 41% → 2024년 63% (tăng gần gấp 3 lần)",
      "Nguyên nhân: ① 카페 할인 혜택 확대 (nhiều quán cà phê giảm giá khi mang bình), ② 환경 보호에 대한 시민 인식 향상 (ý thức bảo vệ môi trường tăng)",
      "Triển vọng: 친환경 소비 문화가 일상으로 정착될 전망",
    ],
    referenceKo:
      "환경생활연구소의 조사 결과에 따르면 일회용 컵 대신 개인 텀블러를 사용하는 비율이 최근 4년간 꾸준히 증가한 것으로 나타났다. 2020년 22%에 불과했던 이용률은 2022년 41%로 상승하였으며, 2024년에는 63%에 달해 약 세 배 가까이 늘어났다. 이러한 변화의 원인은 카페의 텀블러 할인 혜택이 확대되었을 뿐만 아니라 환경 보호에 대한 시민들의 인식이 높아졌기 때문이다. 앞으로도 친환경 소비 문화는 일상생활 속에 자연스럽게 정착될 것으로 전망된다.",
    targetChars: [200, 300],
    maxScore: 30,
  },
  {
    id: "w-q54-01",
    questionNumber: 54,
    title: "Câu 54 — Vai trò của công nghệ trong tự học",
    instructionVi: "Viết bài nghị luận 600–700 ký tự bằng tiếng Hàn. Trả lời đủ ba ý, có dẫn chứng và kết luận.",
    contextKo: "디지털 기술의 발달로 혼자 공부하는 사람이 늘고 있다. 다음 내용을 중심으로 자신의 생각을 쓰십시오.\n① 디지털 기기를 활용한 학습의 장점은 무엇인가?\n② 어떤 문제가 발생할 수 있는가?\n③ 이러한 문제를 해결하려면 어떤 노력이 필요한가?",
    referenceKo: "최근에는 학원에 가지 않아도 휴대 전화와 컴퓨터만 있으면 다양한 지식을 얻을 수 있다. 특히 외국어를 배우는 사람들은 출퇴근 시간에 짧은 강의를 듣거나 자신의 발음을 녹음해 원어민의 발음과 비교하기도 한다. 이처럼 디지털 기기를 이용하면 시간과 장소의 제약을 덜 받으며 자신의 수준에 맞추어 학습 속도를 조절할 수 있다. 이해가 되지 않는 부분을 여러 번 반복해서 들을 수 있다는 점도 큰 장점이다.\n그러나 편리한 도구가 반드시 좋은 학습 결과를 보장하는 것은 아니다. 공부를 하다가 메시지가 오면 집중력이 쉽게 떨어진다. 또한 인터넷에 올라온 자료 중에는 내용이 정확하지 않은 것도 있다. 예를 들어 잘못된 문법 설명을 그대로 외우면 나중에 그 습관을 고치는 데 더 많은 시간이 걸릴 수 있다.\n이러한 문제를 줄이려면 우선 공부를 시작하기 전에 구체적인 목표를 정하고 불필요한 알림을 꺼 두는 것이 좋다. 자료를 선택할 때에는 누가 어떤 근거로 작성했는지 확인하고 다른 자료와 비교해 보아야 한다. 배운 내용을 직접 글로 쓰거나 친구에게 설명하면서 이해가 부족한 부분을 찾는 과정도 필요하다. 학교와 도서관 역시 신뢰할 만한 자료를 쉽게 찾을 수 있도록 안내해야 한다. 결국 디지털 기술을 효과적으로 활용하기 위해서는 정보를 비판적으로 받아들이고 스스로 학습을 관리하는 태도가 중요하다.",
    targetChars: [600, 700],
    outline: DIGITAL_LEARNING_OUTLINE,
    maxScore: 50,
  },
  // Appended last: mock exams pick earlier prompts by position.
  ...ESSAY_PROMPTS,
];
