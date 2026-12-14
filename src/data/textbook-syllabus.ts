import type { TextbookTrack } from "@/types/curriculum";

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
    subtitle: "6 cuốn / 30 chương chia đều 6 ngày/chương — Mạnh về học thuật, bài đọc & từ vựng sát TOPIK II",
    languageNote: "Song ngữ Hàn – Anh",
    totalBooks: "6 cuốn đầu (1-1, 1-2, 2-1, 2-2, 3-1, 3-2)",
    totalUnits: 30,
    daysPerUnit: 6,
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
  ["yonsei-1-1", "Yonsei Korean 1-1 (연세 한국어 1-1)", "TOPIK 1", 1, 1, "Chương 1", "Chào hỏi & Giới thiệu bản thân", "제1과 인사", "은/는, 이에요/예요, 이/가, 입니까/입니다"],
  ["yonsei-1-1", "Yonsei Korean 1-1 (연세 한국어 1-1)", "TOPIK 1", 1, 2, "Chương 2", "Bạn bè, Lớp học & Đồ dùng", "제2과 친구", "이것/그것/저것, 에 있다/없다, 하고"],
  ["yonsei-1-1", "Yonsei Korean 1-1 (연세 한국어 1-1)", "TOPIK 1", 1, 3, "Chương 3", "Sinh hoạt hằng ngày & Ăn uống", "제3과 일상생활", "을/를, 에서, -아요/어요, 안 + V"],
  ["yonsei-1-1", "Yonsei Korean 1-1 (연세 한국어 1-1)", "TOPIK 1", 1, 4, "Chương 4", "Ngày tháng, Giờ giấc & Lịch hẹn", "제4과 날짜와 시간", "Số Hán-Hàn & Thuần Hàn, 부터~까지, 에"],
  ["yonsei-1-1", "Yonsei Korean 1-1 (연세 한국어 1-1)", "TOPIK 1", 1, 5, "Chương 5", "Cuối tuần & Hoạt động yêu thích", "제5과 주말", "-았/었어요, -고, -(으)ㄹ까요?, -고 싶다"],

  // Yonsei 1-2 (5 chương: Ngày 31–60 → TOPIK 1 phần 2)
  ["yonsei-1-2", "Yonsei Korean 1-2 (연세 한국어 1-2)", "TOPIK 1", 1, 6, "Chương 6", "Gia đình, Nhà cửa & Thời tiết", "제6과 가족과 날씨", "께서/-(으)시-, Bất quy tắc ㅂ, -지만"],
  ["yonsei-1-2", "Yonsei Korean 1-2 (연세 한국어 1-2)", "TOPIK 1", 1, 7, "Chương 7", "Mua sắm, Giá cả & Chọn đồ", "제7과 쇼핑", "-(으)세요, -아서/어서, -(으)ㄹ 거예요"],
  ["yonsei-1-2", "Yonsei Korean 1-2 (연세 한국어 1-2)", "TOPIK 1", 1, 8, "Chương 8", "Ẩm thực Hàn Quốc & Đặt món", "제8과 음식", "못 + V, -지 않다, -아/어 보다"],
  ["yonsei-1-2", "Yonsei Korean 1-2 (연세 한국어 1-2)", "TOPIK 1", 1, 9, "Chương 9", "Giao thông, Hỏi đường & Địa điểm", "제9과 교통", "-(으)로, -(으)면, -지 마세요, -고 있다"],
  ["yonsei-1-2", "Yonsei Korean 1-2 (연세 한국어 1-2)", "TOPIK 1", 1, 10, "Chương 10", "Điện thoại, Hẹn gặp & Tổng ôn Cấp 1", "제10과 약속과 전화", "-(으)ㄹ게요, -(으)ㄹ 수 있다, -기 전에/(으)ㄴ 후에"],

  // Yonsei 2-1 (5 chương: Ngày 61–90 → TOPIK 2 phần 1)
  ["yonsei-2-1", "Yonsei Korean 2-1 (연세 한국어 2-1)", "TOPIK 2", 2, 1, "Chương 1", "Cuộc sống mới & Giới thiệu sâu", "제1과 새로운 생활", "-(으)ㄴ/는데, -(으)ㄹ 때, -는 것"],
  ["yonsei-2-1", "Yonsei Korean 2-1 (연세 한국어 2-1)", "TOPIK 2", 2, 2, "Chương 2", "Sở thích, Giải trí & Văn hóa", "제2과 취미와 여가", "-거나/(이)나, -(으)ㄴ 적이 있다, -네요"],
  ["yonsei-2-1", "Yonsei Korean 2-1 (연세 한국어 2-1)", "TOPIK 2", 2, 3, "Chương 3", "Sức khỏe, Bệnh viện & Lời khuyên", "제3과 건강", "-아/어야 되다, -(으)면 안 되다, -(으)니까"],
  ["yonsei-2-1", "Yonsei Korean 2-1 (연세 한국어 2-1)", "TOPIK 2", 2, 4, "Chương 4", "Du lịch, Đặt phòng & Trải nghiệm", "제4과 여행", "-(으)려고 하다, -아/어 놓다·두다, -기 때문에"],
  ["yonsei-2-1", "Yonsei Korean 2-1 (연세 한국어 2-1)", "TOPIK 2", 2, 5, "Chương 5", "Mua sắm, Đổi trả & Dịch vụ công", "제5과 쇼핑과 서비스", "-아/어도 되다, -거든요, -는 동안"],

  // Yonsei 2-2 (5 chương: Ngày 91–120 → TOPIK 2 phần 2 — Hoàn thành TOPIK I)
  ["yonsei-2-2", "Yonsei Korean 2-2 (연세 한국어 2-2)", "TOPIK 2", 2, 6, "Chương 6", "Thời trang, Ngoại hình & Tính cách", "제6과 외모와 성격", "-아/어 보이다, -아/어지다, -(으)ㄴ 편이다"],
  ["yonsei-2-2", "Yonsei Korean 2-2 (연세 한국어 2-2)", "TOPIK 2", 2, 7, "Chương 7", "Giao thông, Lịch trình & Sự cố", "제7과 교통과 생활", "-는 길에, -(으)ㄹ 뻔하다, -아/어 버리다"],
  ["yonsei-2-2", "Yonsei Korean 2-2 (연세 한국어 2-2)", "TOPIK 2", 2, 8, "Chương 8", "Nhờ vả, Từ chối & Giao tiếp công sở", "제8과 부탁과 거절", "Gián tiếp -ㄴ/는다고 하다, -기로 하다"],
  ["yonsei-2-2", "Yonsei Korean 2-2 (연세 한국어 2-2)", "TOPIK 2", 2, 9, "Chương 9", "Quê hương, Lễ hội & Giao lưu văn hóa", "제9과 문화와 행사", "-게 되다, -(으)면서, -(으)ㄹ 뿐만 아니라"],
  ["yonsei-2-2", "Yonsei Korean 2-2 (연세 한국어 2-2)", "TOPIK 2", 2, 10, "Chương 10", "Kế hoạch tương lai & Thi thử TOPIK I", "제10과 계획과 미래", "-기 위해서, -다 보면, Tổng ôn TOPIK I"],

  // Yonsei 3-1 (5 chương: Ngày 121–150 → TOPIK 3 phần 1)
  ["yonsei-3-1", "Yonsei Korean 3-1 (연세 한국어 3-1)", "TOPIK 3", 3, 1, "Chương 1", "Con người, Tính cách & Mối quan hệ", "제1과 인간관계", "-(으)면서도, -에 대한/에 대해, -(으)ㄴ/는 셈이다"],
  ["yonsei-3-1", "Yonsei Korean 3-1 (연세 한국어 3-1)", "TOPIK 3", 3, 2, "Chương 2", "Sức khỏe, Thói quen & Tâm lý", "제2과 건강과 습관", "-는 탓에, -(으)ㄴ 덕분에, -기 마련이다"],
  ["yonsei-3-1", "Yonsei Korean 3-1 (연세 한국어 3-1)", "TOPIK 3", 3, 3, "Chương 3", "Đời sống đô thị, Giao thông & Môi trường", "제3과 도시와 환경", "-는 바람에, -(으)로 인해(서), -고 말다"],
  ["yonsei-3-1", "Yonsei Korean 3-1 (연세 한국어 3-1)", "TOPIK 3", 3, 4, "Chương 4", "Truyền thông, Báo chí & Thông tin", "제4과 대중매체", "N + 에 따르면, -는 것으로 나타났다, -을/를 통해"],
  ["yonsei-3-1", "Yonsei Korean 3-1 (연세 한국어 3-1)", "TOPIK 3", 3, 5, "Chương 5", "Văn hóa truyền thống & Giá trị sống", "제5과 전통과 문화", "-(으)ㅁ에도 불구하고, -에 비해(서), -는 대신에"],

  // Yonsei 3-2 (5 chương: Ngày 151–180 → TOPIK 3 phần 2 — Hoàn thành TOPIK 3)
  ["yonsei-3-2", "Yonsei Korean 3-2 (연세 한국어 3-2)", "TOPIK 3", 3, 6, "Chương 6", "Khoa học, Công nghệ & Đời sống số", "제6과 과학과 디지털", "-(으)ㄴ/는 반면(에), -(으)ㄹ 뿐만 아니라 ~ 까지"],
  ["yonsei-3-2", "Yonsei Korean 3-2 (연세 한국어 3-2)", "TOPIK 3", 3, 7, "Chương 7", "Công việc, Nghề nghiệp & Email (Câu 51)", "제7과 직업과 사회", "-도록 하겠습니다, -기 위해서는, Viết Câu 51"],
  ["yonsei-3-2", "Yonsei Korean 3-2 (연세 한국어 3-2)", "TOPIK 3", 3, 8, "Chương 8", "Kinh tế, Tiêu dùng & Biểu đồ (Câu 53)", "제8과 경제와 소비", "-(으)ㄹ 것으로 전망된다, Phân tích biểu đồ Câu 53"],
  ["yonsei-3-2", "Yonsei Korean 3-2 (연세 한국어 3-2)", "TOPIK 3", 3, 9, "Chương 9", "Giáo dục, Tự học & Giải thích (Câu 52)", "제9과 교육과 학습", "-(으)ㄹ수록, -아/어야만, -는 데, Viết Câu 52"],
  ["yonsei-3-2", "Yonsei Korean 3-2 (연세 한국어 3-2)", "TOPIK 3", 3, 10, "Chương 10", "Tổng ôn Thực chiến TOPIK II (Cấp 3)", "제10과 토픽 II 총정리", "Giải đề bấm giờ trọn bộ Nghe–Đọc–Viết TOPIK II"],
];

function hydrateUnits(track: TextbookTrack, list: CompactUnit[], daysPerUnit: number): TextbookUnit[] {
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
    })
  );
}

export const TEXTBOOK_SYLLABUS: Record<TextbookTrack, TextbookUnit[]> = {
  thth: hydrateUnits("thth", THTH_COMPACT, 4),
  yonsei: hydrateUnits("yonsei", YONSEI_COMPACT, 6),
};

export interface DayTextbookPlan {
  unit: TextbookUnit;
  dayInUnit: number;
  totalDaysInUnit: number;
  bookStepVi: string;
  webStepVi: string;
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

  if (dayInUnit === 1) {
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

  return { unit, dayInUnit, totalDaysInUnit, bookStepVi, webStepVi };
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
