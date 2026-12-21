import type { TextbookTrack } from "@/types/curriculum";
import { YONSEI_SCOPE_SEQUENCE, type TextbookScopeSequence } from "./yonsei-scope";
import { SEOUL_SYLLABUS_ROWS } from "./seoul-scope";

export type { TextbookScopeSequence };

export interface TextbookUnit {
  id: string;
  track: TextbookTrack;
  bookId: string;
  bookTitle: string;
  bookBadge: string;
  phase: 1 | 2 | 3;
  unitNumber: number;
  unitLabel: string;
  titleVi: string;
  titleKo: string;
  grammarFocus: string;
  startDay: number;
  endDay: number;
  scope?: TextbookScopeSequence;
}

export interface TextbookTrackMeta {
  id: TextbookTrack;
  shortName: string;
  fullName: string;
  subtitle: string;
  languageNote: string;
  totalBooks: string;
  totalUnits: number;
  daysPerUnit: number;
}

export const TEXTBOOK_TRACKS: Record<TextbookTrack, TextbookTrackMeta> = {
  thth: {
    id: "thth",
    shortName: "Tiếng Hàn Tổng Hợp 1–3",
    fullName: "Tiếng Hàn Tổng Hợp dành cho người Việt Nam (Cuốn 1–3)",
    subtitle: "45 bài học chia đều 4 ngày/bài — Giải thích 100% tiếng Việt, khuyên dùng cho người mới tự học",
    languageNote: "Song ngữ Hàn – Việt",
    totalBooks: "3 cuốn (Sơ cấp 1, Sơ cấp 2, Trung cấp 3)",
    totalUnits: 45,
    daysPerUnit: 4,
  },
  yonsei: {
    id: "yonsei",
    shortName: "Giáo trình Yonsei 1-1 → 3-2",
    fullName: "Giáo trình Đại học Yonsei (연세 한국어 1-1 đến 3-2)",
    subtitle: "6 cuốn / 30 chương kèm Scope & Sequence đầy đủ (120 tiết · Từ vựng · Ngữ pháp · Phát âm · Văn hóa)",
    languageNote: "Song ngữ Hàn – Anh",
    totalBooks: "6 cuốn đầu (1-1, 1-2, 2-1, 2-2, 3-1, 3-2)",
    totalUnits: 30,
    daysPerUnit: 6,
  },
  seoul: {
    id: "seoul",
    shortName: "Giáo trình Seoul 1A → 3B",
    fullName: "Giáo trình ĐH Quốc gia Seoul (서울대 한국어 1A–3B · Bản 2013)",
    subtitle: "6 cuốn / 53 bài kèm Scope & Sequence đầy đủ — Khớp 100% số trang & 88 track audio Seoul 1A trên web",
    languageNote: "Bản Anh – Hàn (2013)",
    totalBooks: "6 cuốn (1A, 1B, 2A, 2B, 3A, 3B)",
    totalUnits: 53,
    daysPerUnit: 3,
  },
};

type CompactUnit = [
  bookId: string,
  bookTitle: string,
  bookBadge: string,
  phase: 1 | 2 | 3,
  unitNumber: number,
  unitLabel: string,
  titleVi: string,
  titleKo: string,
  grammarFocus: string,
];

// ==================== TRACK 1: TIẾNG HÀN TỔNG HỢP 1–3 (45 BÀI × 4 NGÀY = 180 NGÀY) ====================
const THTH_COMPACT: CompactUnit[] = [
  // Cuốn 1 — Sơ cấp 1 (15 bài: Ngày 1–60 → TOPIK 1)
  ["thth-1", "Tiếng Hàn Tổng Hợp — Sơ cấp 1", "TOPIK 1", 1, 1, "Bài 1", "Giới thiệu bản thân", "소개", "은/는, 이에요/예요, 입니까/입니다"],
  ["thth-1", "Tiếng Hàn Tổng Hợp — Sơ cấp 1", "TOPIK 1", 1, 2, "Bài 2", "Trường học & Đồ vật", "학교", "이/가, 여기/거기/저기, 에 있다/없다"],
  ["thth-1", "Tiếng Hàn Tổng Hợp — Sơ cấp 1", "TOPIK 1", 1, 3, "Bài 3", "Sinh hoạt hằng ngày", "일상생활", "을/를, 에서, -아요/어요/해요"],
  ["thth-1", "Tiếng Hàn Tổng Hợp — Sơ cấp 1", "TOPIK 1", 1, 4, "Bài 4", "Ngày và Thứ (Lịch biểu)", "날짜와 요일", "Số Hán-Hàn, 에 (thời gian), 와/과/하고"],
  ["thth-1", "Tiếng Hàn Tổng Hợp — Sơ cấp 1", "TOPIK 1", 1, 5, "Bài 5", "Công việc trong ngày", "하루 일과", "Số thuần Hàn (giờ), 부터~까지, 안 + V"],
  ["thth-1", "Tiếng Hàn Tổng Hợp — Sơ cấp 1", "TOPIK 1", 1, 6, "Bài 6", "Cuối tuần", "주말", "-았/었어요 (Quá khứ), -고, -(으)ㄹ까요?"],
  ["thth-1", "Tiếng Hàn Tổng Hợp — Sơ cấp 1", "TOPIK 1", 1, 7, "Bài 7", "Mua sắm 1", "물건 사기", "Đơn vị đếm, -(으)세요, -고 싶다"],
  ["thth-1", "Tiếng Hàn Tổng Hợp — Sơ cấp 1", "TOPIK 1", 1, 8, "Bài 8", "Đồ ăn & Quán ăn", "음식", "-(으)ㄹ래요, 못 + V, -지 않다"],
  ["thth-1", "Tiếng Hàn Tổng Hợp — Sơ cấp 1", "TOPIK 1", 1, 9, "Bài 9", "Nhà cửa & Vị trí", "집", "위/아래/앞/뒤, -(으)로, -고 있다"],
  ["thth-1", "Tiếng Hàn Tổng Hợp — Sơ cấp 1", "TOPIK 1", 1, 10, "Bài 10", "Gia đình & Kính ngữ", "가족", "께서, -(으)시-, 께 드리다"],
  ["thth-1", "Tiếng Hàn Tổng Hợp — Sơ cấp 1", "TOPIK 1", 1, 11, "Bài 11", "Thời tiết & Bốn mùa", "날씨", "Bất quy tắc ㅂ, -지만, -아서/어서"],
  ["thth-1", "Tiếng Hàn Tổng Hợp — Sơ cấp 1", "TOPIK 1", 1, 12, "Bài 12", "Điện thoại & Liên lạc", "전화", "-(으)ㄹ게요, -기 전에, -(으)ㄴ 후에"],
  ["thth-1", "Tiếng Hàn Tổng Hợp — Sơ cấp 1", "TOPIK 1", 1, 13, "Bài 13", "Sinh nhật & Mời khách", "생일", "-(으)ㄹ 거예요, -아/어 주다, -(으)니까"],
  ["thth-1", "Tiếng Hàn Tổng Hợp — Sơ cấp 1", "TOPIK 1", 1, 14, "Bài 14", "Sở thích & Giải trí", "취미", "-(으)ㄹ 수 있다/없다, -(으)ㄹ 때, -는 것"],
  ["thth-1", "Tiếng Hàn Tổng Hợp — Sơ cấp 1", "TOPIK 1", 1, 15, "Bài 15", "Giao thông & Hỏi đường", "교통", "에서~까지, -(으)면, -지 마세요"],

  // Cuốn 2 — Sơ cấp 2 (15 bài: Ngày 61–120 → TOPIK 2)
  ["thth-2", "Tiếng Hàn Tổng Hợp — Sơ cấp 2", "TOPIK 2", 2, 1, "Bài 1", "Thư từ & Cuộc sống mới", "편지", "-(으)ㄴ/는데, -아/어 보다, -거든요"],
  ["thth-2", "Tiếng Hàn Tổng Hợp — Sơ cấp 2", "TOPIK 2", 2, 2, "Bài 2", "Mua sắm 2 (Đổi trả & Hoàn tiền)", "쇼핑", "-아/어도 되다, -(으)면 안 되다, -기 때문에"],
  ["thth-2", "Tiếng Hàn Tổng Hợp — Sơ cấp 2", "TOPIK 2", 2, 3, "Bài 3", "Bưu điện & Ngân hàng", "우체국과 은행", "-아/어야 되다, -(으)려고 하다, -는 동안"],
  ["thth-2", "Tiếng Hàn Tổng Hợp — Sơ cấp 2", "TOPIK 2", 2, 4, "Bài 4", "Hẹn gặp & Thay đổi lịch", "약속", "-기로 하다, -(으)ㄴ/는/ㄹ 것 같다, -네요"],
  ["thth-2", "Tiếng Hàn Tổng Hợp — Sơ cấp 2", "TOPIK 2", 2, 5, "Bài 5", "Giao thông công cộng & Chuyển tuyến", "대중교통", "-는 길에, -거나/(이)나, -기 쉽다/어렵다"],
  ["thth-2", "Tiếng Hàn Tổng Hợp — Sơ cấp 2", "TOPIK 2", 2, 6, "Bài 6", "Thời trang & Ngoại hình", "옷차림과 외모", "-아/어 보이다, -아/어지다, -(으)ㄴ 편이다"],
  ["thth-2", "Tiếng Hàn Tổng Hợp — Sơ cấp 2", "TOPIK 2", 2, 7, "Bài 7", "Bệnh viện & Sức khỏe", "병원과 건강", "-(으)ㄴ 지, -기 위해서, -지 않도록"],
  ["thth-2", "Tiếng Hàn Tổng Hợp — Sơ cấp 2", "TOPIK 2", 2, 8, "Bài 8", "Hỏi đường & Chỉ dẫn chi tiết", "길 찾기", "-(으)려면, -아/어 놓다·두다, -(으)면서"],
  ["thth-2", "Tiếng Hàn Tổng Hợp — Sơ cấp 2", "TOPIK 2", 2, 9, "Bài 9", "Du lịch & Trải nghiệm", "여행", "-(으)ㄴ 적이 있다/없다, -게 되다, -(으)ㄹ 뻔하다"],
  ["thth-2", "Tiếng Hàn Tổng Hợp — Sơ cấp 2", "TOPIK 2", 2, 10, "Bài 10", "Quà tặng, Lễ hội & Sự kiện", "선물과 행사", "-아/어 드리다, -(으)ㄹ 뿐만 아니라, -다 보면"],
  ["thth-2", "Tiếng Hàn Tổng Hợp — Sơ cấp 2", "TOPIK 2", 2, 11, "Bài 11", "Nhờ vả, Xin lỗi & Từ chối", "부탁과 거절", "Gián tiếp -ㄴ/는다고 하다, -(으)라고 하다"],
  ["thth-2", "Tiếng Hàn Tổng Hợp — Sơ cấp 2", "TOPIK 2", 2, 12, "Bài 12", "Nấu ăn & Văn hóa ẩm thực", "요리", "-아/어 버리다, -는 대신에, Bất quy tắc ㅎ/ㄹ"],
  ["thth-2", "Tiếng Hàn Tổng Hợp — Sơ cấp 2", "TOPIK 2", 2, 13, "Bài 13", "Nhà trọ, Chuyển nhà & Sinh hoạt", "이사", "-는 데 (giúp ích/tốn thời gian), -도록"],
  ["thth-2", "Tiếng Hàn Tổng Hợp — Sơ cấp 2", "TOPIK 2", 2, 14, "Bài 14", "Công việc, Kế hoạch & Mục tiêu", "계획과 직장", "-기 위해서는, -(으)ㄴ 덕분에, -는 편이다"],
  ["thth-2", "Tiếng Hàn Tổng Hợp — Sơ cấp 2", "TOPIK 2", 2, 15, "Bài 15", "Tổng ôn Đạt chuẩn TOPIK I (≥140đ)", "토픽 I 총정리", "Tổng hợp đề Nghe–Đọc TOPIK I & rà lỗi sai"],

  // Cuốn 3 — Trung cấp 3 (15 bài: Ngày 121–180 → TOPIK 3)
  ["thth-3", "Tiếng Hàn Tổng Hợp — Trung cấp 3", "TOPIK 3", 3, 1, "Bài 1", "Quan hệ xã hội & Làm quen", "인간관계", "-(으)면서도, -는 편이다, -에 대한/에 대해"],
  ["thth-3", "Tiếng Hàn Tổng Hợp — Trung cấp 3", "TOPIK 3", 3, 2, "Bài 2", "Đời sống học tập & Tự rèn luyện", "학습과 습관", "-(으)ㄹ수록, -기 마련이다, -아/어야만"],
  ["thth-3", "Tiếng Hàn Tổng Hợp — Trung cấp 3", "TOPIK 3", 3, 3, "Bài 3", "Giao thông & Đời sống đô thị", "도시와 교통", "-는 바람에, -고 말다, -(으)로 인해(서)"],
  ["thth-3", "Tiếng Hàn Tổng Hợp — Trung cấp 3", "TOPIK 3", 3, 4, "Bài 4", "Mua sắm thông minh & Tiêu dùng", "소비 생활", "-(으)ㄴ/는 반면(에), -에 비해(서), -는 대신에"],
  ["thth-3", "Tiếng Hàn Tổng Hợp — Trung cấp 3", "TOPIK 3", 3, 5, "Bài 5", "Sức khỏe hiện đại & Giấc ngủ", "건강 관리", "-는 탓에, -(으)ㄴ 덕분에, -을/를 통해(서)"],
  ["thth-3", "Tiếng Hàn Tổng Hợp — Trung cấp 3", "TOPIK 3", 3, 6, "Bài 6", "Truyền thông, Tin tức & Công nghệ số", "미디어와 디지털", "N + 에 따르면, -는 것으로 나타났다"],
  ["thth-3", "Tiếng Hàn Tổng Hợp — Trung cấp 3", "TOPIK 3", 3, 7, "Bài 7", "Văn hóa truyền thống & Lễ nghi", "전통과 예절", "-(으)ㅁ에도 불구하고, -ㄴ/는다고 하다"],
  ["thth-3", "Tiếng Hàn Tổng Hợp — Trung cấp 3", "TOPIK 3", 3, 8, "Bài 8", "Công việc, Khởi nghiệp & Phỏng vấn", "직장과 취업", "-기 위해서는, -도록 하겠습니다, -(으)ㄴ/는 셈이다"],
  ["thth-3", "Tiếng Hàn Tổng Hợp — Trung cấp 3", "TOPIK 3", 3, 9, "Bài 9", "Môi trường, Khí hậu & Tái chế", "환경 보호", "-(으)ㄹ 뿐만 아니라 ~ 까지, -는 데"],
  ["thth-3", "Tiếng Hàn Tổng Hợp — Trung cấp 3", "TOPIK 3", 3, 10, "Bài 10", "Giáo dục & Xã hội hiện đại", "교육과 사회", "-게 되다, -(으)ㄹ 것으로 전망되다"],
  ["thth-3", "Tiếng Hàn Tổng Hợp — Trung cấp 3", "TOPIK 3", 3, 11, "Bài 11", "Chuyên đề Câu 53 — Đọc số liệu & Mở bài", "53번 그래프 도입", "조사 결과에 따르면, -는 것으로 나타났다"],
  ["thth-3", "Tiếng Hàn Tổng Hợp — Trung cấp 3", "TOPIK 3", 3, 12, "Bài 12", "Chuyên đề Câu 53 — So sánh, Nguyên nhân & Kết", "53번 비교·원인", "-(으)ㄴ 반면, -(으)로 인해, -(으)ㄹ 것으로 전망된다"],
  ["thth-3", "Tiếng Hàn Tổng Hợp — Trung cấp 3", "TOPIK 3", 3, 13, "Bài 13", "Chuyên đề Câu 51 — Viết Email & Thông báo", "51번 공지문·이메일", "Văn phong lịch sự -습니다/ㅂ니다, -기 바랍니다"],
  ["thth-3", "Tiếng Hàn Tổng Hợp — Trung cấp 3", "TOPIK 3", 3, 14, "Bài 14", "Chuyên đề Câu 52 — Đoạn văn giải thích", "52번 설명문", "Văn viết trung lập -ㄴ/는다, -기 때문이다"],
  ["thth-3", "Tiếng Hàn Tổng Hợp — Trung cấp 3", "TOPIK 3", 3, 15, "Bài 15", "Tổng ôn Thực chiến TOPIK II (Chinh phục Cấp 3)", "토픽 II 실전 마무리", "Thi thử bấm giờ Nghe–Đọc–Viết & chốt điểm yếu"],
];

// ==================== TRACK 2: GIÁO TRÌNH YONSEI 1-1 → 3-2 (30 CHƯƠNG × 6 NGÀY = 180 NGÀY) ====================
const YONSEI_COMPACT: CompactUnit[] = [
  // Yonsei 1-1 (5 chương: Ngày 1–30 → TOPIK 1 phần 1)
  ["yonsei-1-1", "Yonsei Korean 1-1 (연세 한국어 1-1)", "TOPIK 1", 1, 1, "Chương 1", "Chào hỏi & Giới thiệu", "제1과 인사", "은/는, 이/가, -ㅂ니다/습니다, 이에요/예요, 이/가 아니다"],
  ["yonsei-1-1", "Yonsei Korean 1-1 (연세 한국어 1-1)", "TOPIK 1", 1, 2, "Chương 2", "Trường học & Nhà cửa", "제2과 학교와 집", "이것/그것/저것, 도, 에 있다/없다, 어디"],
  ["yonsei-1-1", "Yonsei Korean 1-1 (연세 한국어 1-1)", "TOPIK 1", 1, 3, "Chương 3", "Gia đình & Bạn bè", "제3과 가족과 친구", "을/를, 께서/-(으)시-, -고, 에서"],
  ["yonsei-1-1", "Yonsei Korean 1-1 (연세 한국어 1-1)", "TOPIK 1", 1, 4, "Chương 4", "Ẩm thực & Gọi món", "제4과 음식", "에 가다, -아요/어요, -고 싶다, -(으)십시오"],
  ["yonsei-1-1", "Yonsei Korean 1-1 (연세 한국어 1-1)", "TOPIK 1", 1, 5, "Chương 5", "Sinh hoạt hằng ngày", "제5과 하루 생활", "Số thuần Hàn & Hán-Hàn, 에 (thời gian), 하고, -았/었어요"],

  // Yonsei 1-2 (5 chương: Ngày 31–60 → TOPIK 1 phần 2)
  ["yonsei-1-2", "Yonsei Korean 1-2 (연세 한국어 1-2)", "TOPIK 1", 1, 6, "Chương 6", "Mua sắm", "제6과 물건 사기", "-(으)러 가다/오다, 와/과, -지만, Định ngữ -(으)ㄴ/는/(으)ㄹ"],
  ["yonsei-1-2", "Yonsei Korean 1-2 (연세 한국어 1-2)", "TOPIK 1", 1, 7, "Chương 7", "Giao thông & Hỏi đường", "제7과 교통", "-(으)로 (phương tiện/hướng), 에서~까지, -(으)니까"],
  ["yonsei-1-2", "Yonsei Korean 1-2 (연세 한국어 1-2)", "TOPIK 1", 1, 8, "Chương 8", "Điện thoại & Liên lạc", "제8과 전화", "-아/어 주세요, -(으)ㄹ게요, -겠-, N 좀 바꿔 주세요"],
  ["yonsei-1-2", "Yonsei Korean 1-2 (연세 한국어 1-2)", "TOPIK 1", 1, 9, "Chương 9", "Thời tiết & Bốn mùa", "제9과 날씨와 계절", "-(으)ㄹ 수 있다/없다, -(으)ㄴ/는데요, -(으)ㄹ 것 같다, -고 있다"],
  ["yonsei-1-2", "Yonsei Korean 1-2 (연세 한국어 1-2)", "TOPIK 1", 1, 10, "Chương 10", "Ngày nghỉ & Kỳ nghỉ", "제10과 휴일과 방학", "-(으)려고 하다, -(으)ㄹ 때, 못 + V, -고 나서"],

  // Yonsei 2-1 (5 chương: Ngày 61–90 → TOPIK 2 phần 1)
  ["yonsei-2-1", "Yonsei Korean 2-1 (연세 한국어 2-1)", "TOPIK 2", 2, 1, "Chương 1", "Giới thiệu nâng cao", "제1과 소개", "-기 때문에, -든지, -(으)ㄴ/는 편이다"],
  ["yonsei-2-1", "Yonsei Korean 2-1 (연세 한국어 2-1)", "TOPIK 2", 2, 2, "Chương 2", "Ẩm thực Hàn Quốc", "제2과 한국 음식", "-아/어 보다, -(으)ㄴ 적이 있다/없다, -(으)ㄹ 줄 알다/모르다, -(으)면 안 되다"],
  ["yonsei-2-1", "Yonsei Korean 2-1 (연세 한국어 2-1)", "TOPIK 2", 2, 3, "Chương 3", "Chợ & Mua sắm thông minh", "제3과 시장", "-(으)ㄴ/는 데다가, -(으)ㄹ 만하다, -아/어도 되다, -(으)ㄹ 것 같다"],
  ["yonsei-2-1", "Yonsei Korean 2-1 (연세 한국어 2-1)", "TOPIK 2", 2, 4, "Chương 4", "Mời khách & Tân gia", "제4과 초대", "-(으)려고 하다, -(으)ㄹ지 모르다, -겠-, -네요"],
  ["yonsei-2-1", "Yonsei Korean 2-1 (연세 한국어 2-1)", "TOPIK 2", 2, 5, "Chương 5", "Giao thông & Chỉ dẫn", "제5과 교통", "-(으)ㄴ/는지 알다/모르다, -(으)려면, -다가, -아/어 보이다"],

  // Yonsei 2-2 (5 chương: Ngày 91–120 → TOPIK 2 phần 2 — Hoàn thành TOPIK I)
  ["yonsei-2-2", "Yonsei Korean 2-2 (연세 한국어 2-2)", "TOPIK 2", 2, 6, "Chương 6", "Cơ quan công cộng", "제6과 공공기관", "-는 동안, 에 비해서, -(으)ㄹ지 모르겠다, -아/어 주시겠어요?"],
  ["yonsei-2-2", "Yonsei Korean 2-2 (연세 한국어 2-2)", "TOPIK 2", 2, 7, "Chương 7", "Điện thoại & Lời nhắn", "제7과 전화", "-(으)ㄴ/는데, -기로 하다, -아/어 놓다"],
  ["yonsei-2-2", "Yonsei Korean 2-2 (연세 한국어 2-2)", "TOPIK 2", 2, 8, "Chương 8", "Bệnh viện & Sức khỏe", "제8과 병원", "-기 위해(서), -는 게 좋겠다, -아/어야 하다, N(이)나"],
  ["yonsei-2-2", "Yonsei Korean 2-2 (연세 한국어 2-2)", "TOPIK 2", 2, 9, "Chương 9", "Du lịch & Trải nghiệm", "제9과 여행", "-(으)ㄴ/는/ㄹ 것 같다, -아/어 보이다, -(으)ㄴ 적이 있다, -기로 유명하다"],
  ["yonsei-2-2", "Yonsei Korean 2-2 (연세 한국어 2-2)", "TOPIK 2", 2, 10, "Chương 10", "Việc nhà & Đời sống", "제10과 집안일", "-(으)면 -(으)ㄹ수록, -(으)ㄴ/는 줄 알다/모르다, N 덕분에"],

  // Yonsei 3-1 (5 chương: Ngày 121–150 → TOPIK 3 phần 1)
  ["yonsei-3-1", "Yonsei Korean 3-1 (연세 한국어 3-1)", "TOPIK 3", 3, 1, "Chương 1", "Đời sống sở thích", "제1과 취미 생활", "-던데요, -네요, -(으)ㄴ/는 편이다, -기만 하다, Gián tiếp"],
  ["yonsei-3-1", "Yonsei Korean 3-1 (연세 한국어 3-1)", "TOPIK 3", 3, 2, "Chương 2", "Sinh hoạt hằng ngày", "제2과 일상생활", "-(으)ㄹ 뻔하다, -아/어다가, -(으)ㄹ 텐데, -기 마련이다"],
  ["yonsei-3-1", "Yonsei Korean 3-1 (연세 한국어 3-1)", "TOPIK 3", 3, 3, "Chương 3", "Sức khỏe & Lối sống", "제3과 건강", "(이)라든가, -ㄴ/는다고 하던데, -다시피 하다, -는 길에"],
  ["yonsei-3-1", "Yonsei Korean 3-1 (연세 한국어 3-1)", "TOPIK 3", 3, 4, "Chương 4", "Biểu diễn & Cảm nhận", "제4과 공연과 감상", "-(으)ㄹ 뿐이다, -(으)ㄴ/는 척하다, -(으)ㄹ 겸(해서), -는 둥 마는 둥"],
  ["yonsei-3-1", "Yonsei Korean 3-1 (연세 한국어 3-1)", "TOPIK 3", 3, 5, "Chương 5", "Con người & Quan hệ", "제5과 사람", "-기 십상이다, -(으)ㄹ 뿐만 아니라, -기 이를 데 없다, -(으)ㄹ 턱이 없다"],

  // Yonsei 3-2 (5 chương: Ngày 151–180 → TOPIK 3 phần 2 — Hoàn thành TOPIK 3)
  ["yonsei-3-2", "Yonsei Korean 3-2 (연세 한국어 3-2)", "TOPIK 3", 3, 6, "Chương 6", "Văn hóa tụ họp", "제6과 모임 문화", "-기 마련이다, -(으)ㄹ 뿐만 아니라, -는 바람에"],
  ["yonsei-3-2", "Yonsei Korean 3-2 (연세 한국어 3-2)", "TOPIK 3", 3, 7, "Chương 7", "Sai sót & Xin lỗi", "제7과 실수와 사과", "-ㄴ/는다는 것이, -고 말다, -거든요, -(으)ㄹ까 봐"],
  ["yonsei-3-2", "Yonsei Korean 3-2 (연세 한국어 3-2)", "TOPIK 3", 3, 8, "Chương 8", "Đời sống học đường", "제8과 학교 생활", "-(으)ㄹ 겸(해서), -(으)ㄴ/는 셈이다, -더라고요"],
  ["yonsei-3-2", "Yonsei Korean 3-2 (연세 한국어 3-2)", "TOPIK 3", 3, 9, "Chương 9", "Nhờ vả & Từ chối", "제9과 부탁과 거절", "-는 김에, -아/어 주시겠어요?, -(으)ㄹ 수 있을까요?, Gián tiếp từ chối"],
  ["yonsei-3-2", "Yonsei Korean 3-2 (연세 한국어 3-2)", "TOPIK 3", 3, 10, "Chương 10", "Quá khứ & Hiện tại", "제10과 어제와 오늘", "-던, -았/었던 것 같다, -(으)로 인해, So sánh biến đổi xã hội"],
];

function hydrateUnits(
  track: TextbookTrack,
  list: CompactUnit[],
  daysPerUnit: number,
  scopes?: TextbookScopeSequence[],
): TextbookUnit[] {
  return list.map(
    ([bookId, bookTitle, bookBadge, phase, unitNumber, unitLabel, titleVi, titleKo, grammarFocus], i) => ({
      id: `${track}-${i + 1}`,
      track,
      bookId,
      bookTitle,
      bookBadge,
      phase,
      unitNumber,
      unitLabel,
      titleVi,
      titleKo,
      grammarFocus,
      startDay: i * daysPerUnit + 1,
      endDay: (i + 1) * daysPerUnit,
      scope: scopes?.[i],
    })
  );
}

function hydrateSeoulUnits(): TextbookUnit[] {
  let cursor = 1;
  return SEOUL_SYLLABUS_ROWS.map((row, i) => {
    const startDay = cursor;
    const endDay = cursor + row.days - 1;
    cursor = endDay + 1;
    return {
      id: `seoul-${i + 1}`,
      track: "seoul",
      bookId: row.bookId,
      bookTitle: row.bookTitle,
      bookBadge: row.bookBadge,
      phase: row.phase,
      unitNumber: row.unitNumber,
      unitLabel: row.unitLabel,
      titleVi: row.titleVi,
      titleKo: row.titleKo,
      grammarFocus: row.grammarFocus,
      startDay,
      endDay,
      scope: row.scope,
    };
  });
}

export const TEXTBOOK_SYLLABUS: Record<TextbookTrack, TextbookUnit[]> = {
  thth: hydrateUnits("thth", THTH_COMPACT, 4),
  yonsei: hydrateUnits("yonsei", YONSEI_COMPACT, 6, YONSEI_SCOPE_SEQUENCE),
  seoul: hydrateSeoulUnits(),
};

export interface DayTextbookPlan {
  unit: TextbookUnit;
  dayInUnit: number;
  totalDaysInUnit: number;
  bookStepVi: string;
  webStepVi: string;
  todaySubUnit?: string;
  todayFocusLabel?: string;
}

export function getTextbookMappingForDay(
  dayNumber: number,
  track: TextbookTrack = "thth"
): DayTextbookPlan {
  const clamped = Math.max(1, Math.min(180, dayNumber));
  const units = TEXTBOOK_SYLLABUS[track];
  const unit =
    units.find((u) => clamped >= u.startDay && clamped <= u.endDay) ?? units[0];
  const dayInUnit = clamped - unit.startDay + 1;
  const totalDaysInUnit = unit.endDay - unit.startDay + 1;

  let bookStepVi = "";
  let webStepVi = "";
  let todaySubUnit: string | undefined;
  let todayFocusLabel: string | undefined;

  if (unit.scope) {
    const { subUnits, functionsVi, vocabFocus, pronunciationNote, cultureVi } = unit.scope;
    const subCount = subUnits.length;
    if (totalDaysInUnit === 6) {
      if (dayInUnit <= subCount) {
        todaySubUnit = subUnits[dayInUnit - 1];
        todayFocusLabel = `Tiết ${dayInUnit}/${subCount}`;
      } else if (dayInUnit === 5) {
        todayFocusLabel = "Văn hóa (문화)";
      } else {
        todayFocusLabel = "Tổng ôn chương";
      }
    } else if (dayInUnit <= subCount) {
      todaySubUnit = subUnits[dayInUnit - 1];
      todayFocusLabel = `Phần ${dayInUnit}/${subCount}`;
    } else {
      todayFocusLabel = "Tổng ôn & Văn hóa";
    }

    if (dayInUnit === 1) {
      bookStepVi = `Học ${subUnits[0]} trong ${unit.bookTitle} và ôn nhóm từ vựng: ${vocabFocus}`;
      webStepVi = `Cày 16 thẻ Flashcard SRS + Phản xạ Tai trên web (20p) để nắm từ vựng nền.`;
    } else if (dayInUnit === 2 && totalDaysInUnit > 2) {
      bookStepVi = `Học ${subUnits[Math.min(1, subCount - 1)]} và luyện cấu trúc trọng tâm (${unit.grammarFocus}) trong sách (15p).`;
      webStepVi = `Mở tab Ngữ pháp + Patchim X-Ray + bài tập chia đuôi trên web (25p).`;
    } else if (dayInUnit === totalDaysInUnit) {
      bookStepVi =
        totalDaysInUnit <= 3
          ? `Học ${subUnits[subCount - 1]} và đọc mục Văn hóa (${cultureVi}) để chốt ${unit.unitLabel} (15p).`
          : `Tổng ôn ${unit.unitLabel} (${unit.titleKo}) và rà lỗi sai trong Workbook (10p).`;
      webStepVi = `Chốt tab Nói + Viết + Quiz cuối ngày đạt ≥ 80% để hoàn thành trọn ${unit.unitLabel}!`;
    } else if (dayInUnit === 3) {
      bookStepVi = `Học ${subUnits[Math.min(2, subCount - 1)]} và chú ý quy tắc phát âm: ${pronunciationNote}`;
      webStepVi = `Luyện tab Nghe (kho audio Seoul 1A + chép chính tả) & Nói Shadowing theo đúng biến âm (25p).`;
    } else if (dayInUnit === 4) {
      bookStepVi = `Học ${subUnits[Math.min(3, subCount - 1)]} và thực hành mục tiêu giao tiếp: ${functionsVi}`;
      webStepVi = `Làm tab Đọc từng câu + Hội thoại tình huống trên web để vận dụng trọn bài (25p).`;
    } else {
      bookStepVi = `Đọc mục Văn hóa (문화) cuối ${unit.unitLabel}: ${cultureVi}`;
      webStepVi = `Làm bài Đọc mở rộng + Luyện viết / Tự dịch Việt → Hàn trên web (25p).`;
    }
  } else if (dayInUnit === 1) {
    bookStepVi = `Đọc mục Từ vựng & Hội thoại mở đầu của ${unit.unitLabel} (${unit.bookTitle}) trong 15 phút.`;
    webStepVi = `Học 16 thẻ Flashcard SRS + Phản xạ Tai trên web (20p) để nhớ sâu ngay lập tức.`;
  } else if (dayInUnit === 2) {
    bookStepVi = `Đọc phần Ngữ pháp trọng tâm (${unit.grammarFocus}) trong sách và làm bài tập chia đuôi (15p).`;
    webStepVi = `Mở tab Ngữ pháp + Patchim X-Ray + Sandbox ghép chữ trên web (25p).`;
  } else if (dayInUnit === totalDaysInUnit) {
    bookStepVi = `Đọc nhanh lại tổng kết ${unit.unitLabel} và rà soát lỗi sai trong sách bài tập (10p).`;
    webStepVi = `Làm tab Nói (Shadowing) + Viết + Quiz cuối ngày đạt ≥ 80% để chốt trọn ${unit.unitLabel}!`;
  } else {
    bookStepVi = `Luyện phần Nghe (file audio sách) & Bài đọc hiểu của ${unit.unitLabel} trong 15 phút.`;
    webStepVi = `Làm tab Nghe (4 bước + chép chính tả) & Đọc từng câu trên web (25p).`;
  }

  return { unit, dayInUnit, totalDaysInUnit, bookStepVi, webStepVi, todaySubUnit, todayFocusLabel };
}

export function getBooksForTrack(track: TextbookTrack) {
  const units = TEXTBOOK_SYLLABUS[track];
  const grouped: {
    bookId: string;
    bookTitle: string;
    bookBadge: string;
    phase: 1 | 2 | 3;
    startDay: number;
    endDay: number;
    units: TextbookUnit[];
  }[] = [];

  for (const u of units) {
    const existing = grouped.find((g) => g.bookId === u.bookId);
    if (existing) {
      existing.units.push(u);
      existing.endDay = u.endDay;
    } else {
      grouped.push({
        bookId: u.bookId,
        bookTitle: u.bookTitle,
        bookBadge: u.bookBadge,
        phase: u.phase,
        startDay: u.startDay,
        endDay: u.endDay,
        units: [u],
      });
    }
  }
  return grouped;
}
