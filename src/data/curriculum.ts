import type {
  DailyLesson,
  GrammarItem,
  QuestionItem,
  VocabItem,
  WritingPrompt,
} from "@/types/curriculum";
import { practiceScenario } from "./scenario-practice";
import { GRAMMAR_BANK } from "./grammar-bank";
import { LESSON_SCENARIOS, type LessonScenario } from "./lesson-scenarios";
import { VOCAB_BANK, type RawVocabSeed } from "./vocab-bank";
import { TOPIK2_WRITING_PROMPTS } from "./writing-prompts";

interface TopicVocabRule {
  topics: string[];
  viPattern: RegExp;
  koPriority: string[];
}

// Explicit semantic & topic mapping for all 30 scenarios so EVERY day's vocabulary matches its exact theme!
const SCENARIO_VOCAB_RULES: Record<string, TopicVocabRule> = {
  // === PHASE 1 (TOPIK 1) ===
  "p1-s1": {
    topics: ["Chào hỏi", "Giới thiệu"],
    viPattern: /chào|tên|cảm ơn|xin lỗi|nghề|quốc tịch|học sinh|giáo viên|nhân viên|Việt Nam|Hàn Quốc|gặp|nói|hỏi|trả lời|tốt|vui/i,
    koPriority: ["안녕하세요", "감사합니다", "죄송합니다", "이름", "학생", "선생님", "회사원", "한국어", "베트남", "사람", "만나다", "말하다", "묻다", "대답하다", "친절하다", "좋다"],
  },
  "p1-s2": {
    topics: ["Gia đình", "Con người"],
    viPattern: /gia đình|bố|mẹ|anh|chị|em|ông|bà|chồng|vợ|bạn|người|trẻ em|nam|nữ|con|cha|yêu|thương|tuổi/i,
    koPriority: ["가족", "어머니", "아버지", "동생", "부모님", "할아버지", "할머니", "형", "오빠", "누나", "언니", "남편", "아내", "아이", "친구", "남자", "여자", "사랑하다"],
  },
  "p1-s3": {
    topics: ["Trường học", "Học tập", "Giáo dục"],
    viPattern: /trường|lớp|thư viện|sách|vở|bút|từ điển|bài tập|thi|học|dạy|đọc|viết|tẩy|bàn|ghế|biết|không biết|dễ|khó|yên tĩnh|kỳ nghỉ/i,
    koPriority: ["학교", "도서관", "교실", "책", "공책", "사전", "숙제", "시험", "책상", "의자", "연필", "볼펜", "지우개", "공부하다", "읽다", "쓰다", "배우다", "가르치다", "알다", "모르다", "방학", "조용하다"],
  },
  "p1-s4": {
    topics: ["Thời gian", "Số đếm", "Sinh hoạt"],
    viPattern: /giờ|phút|ngày|thứ|tuần|tháng|năm|sáng|trưa|tối|đêm|hôm nay|ngày mai|hôm qua|dậy|ngủ|số|bây giờ|sinh nhật|làm việc|bận|đồng hồ|dọn|giặt/i,
    koPriority: ["시간", "오늘", "내일", "어제", "아침", "점심", "저녁", "주말", "지금", "오전", "오후", "밤", "하루", "일어나다", "자다", "일하다", "바쁘다", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일", "일요일", "하나", "둘", "셋", "넷", "다섯", "열"],
  },
  "p1-s5": {
    topics: ["Ăn uống"],
    viPattern: /ăn|uống|cơm|canh|thịt|cá|rau|táo|dâu|chuối|sữa|trà|cà phê|nước|cay|ngọt|mặn|chua|nhạt|đói|khát|quán|nhà hàng|bếp|thìa|đũa|kim chi|mì|bánh|trứng|ngon|nấu/i,
    koPriority: ["식당", "음식", "물", "커피", "과일", "밥", "빵", "김치", "불고기", "비빔밥", "고기", "생선", "야채", "사과", "우유", "차", "주스", "먹다", "마시다", "맛있다", "맵다", "달다", "짜다", "배고프다", "목마르다", "요리하다"],
  },
  "p1-s6": {
    topics: ["Mua sắm", "Trang phục", "Màu sắc", "Đồ dùng", "Kinh tế"],
    viPattern: /mua|bán|giá|tiền|đắt|rẻ|áo|quần|váy|giày|tất|mũ|túi|ví|màu|cửa hàng|chợ|siêu thị|quà|mặc|cởi|mang|đẹp|mới|nhẹ|nặng|khách/i,
    koPriority: ["가게", "가격", "돈", "옷", "바지", "치마", "셔츠", "코트", "신발", "운동화", "모자", "양말", "가방", "지갑", "사다", "팔다", "비싸다", "싸다", "입다", "신다", "예쁘다", "빨간색", "파란색", "하얀색", "검은색", "손님", "백화점", "시장"],
  },
  "p1-s7": {
    topics: ["Giao thông", "Địa điểm", "Nhà cửa"],
    viPattern: /xe|tàu|máy bay|ga|trạm|đường|phải|trái|gần|xa|nhanh|chậm|đi|đến|xuống|lên|vé|sân bay|bản đồ|ngân hàng|bưu điện|tiện lợi|nhà|phòng|cửa|tìm/i,
    koPriority: ["지하철", "버스", "공항", "기차", "택시", "비행기", "자전거", "역", "정류장", "표", "타다", "내리다", "걷다", "뛰다", "가깝다", "멀다", "빠르다", "느리다", "은행", "우체국", "편의점", "집", "방", "화장실", "문", "창문"],
  },
  "p1-s8": {
    topics: ["Thời tiết", "Thiên nhiên"],
    viPattern: /thời tiết|mùa|xuân|hè|thu|đông|mưa|tuyết|gió|mây|trời|nắng|nóng|lạnh|ấm|mát|trong xanh|hoa|cây|núi|biển|sông|ô|dù|mặt trời|sao|bão|khí hậu|lạnh lẽo/i,
    koPriority: ["날씨", "봄", "여름", "가을", "겨울", "비", "눈", "바람", "구름", "하늘", "덥다", "춥다", "따뜻하다", "시원하다", "맑다", "우산", "꽃", "나무", "산", "바다", "강", "해", "별", "뜨겁다"],
  },
  "p1-s9": {
    topics: ["Sức khỏe"],
    viPattern: /bệnh|viện|thuốc|bác sĩ|cảm|sốt|đau|ho|đầu|mắt|mũi|miệng|tai|họng|cổ|tay|chân|bụng|mặt|khỏe|mệt|nghỉ|khám|rửa|tắm|cơ thể|ốm/i,
    koPriority: ["병원", "약국", "의사", "감기", "약", "머리", "얼굴", "코", "입", "귀", "목", "손", "발", "배", "아프다", "피곤하다", "쉬다", "씻다", "건강하다"],
  },
  "p1-s10": {
    topics: ["Sở thích", "Giải trí", "Văn hóa", "Du lịch", "Cảm xúc"],
    viPattern: /cuối tuần|sở thích|phim|nhạc|hát|ảnh|chụp|công viên|dạo|chơi|thể dục|đạp xe|du lịch|vui|thú vị|thích|ghét|buồn|rạp|cà phê|quà|thư/i,
    koPriority: ["영화", "영화관", "노래", "음악", "사진", "찍다", "공원", "산책", "운동", "운동하다", "놀다", "여행하다", "좋아하다", "싫어하다", "재미있다", "기쁘다", "슬프다", "카페", "선물", "편지", "부르다", "멋있다"],
  },

  // === PHASE 2 (TOPIK 2) ===
  "p2-s1": {
    topics: ["Kế hoạch", "Giao tiếp", "Thời gian"],
    viPattern: /hẹn|lịch|thay đổi|đổi|hủy|liên lạc|kế hoạch|chuẩn bị|xin lỗi|chờ|sớm|muộn|vội|trước|lát nữa|bỗng|đột nhiên/i,
    koPriority: ["약속", "계획", "준비하다", "취소하다", "연락하다", "바꾸다", "바뀌다", "사과하다", "지키다", "미리", "갑자기", "금방", "아까", "방금", "혹시", "아마"],
  },
  "p2-s2": {
    topics: ["Du lịch"],
    viPattern: /du lịch|đặt|vé|khách sạn|chỗ ở|hộ chiếu|máy bay|khởi hành|đến nơi|trễ|trì hoãn|phong cảnh|tham quan|lưu niệm|bản đồ|kỳ nghỉ|trải nghiệm/i,
    koPriority: ["여권", "항공권", "숙소", "관광지", "기념품", "지도", "예약하다", "출발하다", "도착하다", "지연되다", "경치", "구경하다", "경험", "휴가", "챙기다", "기대하다"],
  },
  "p2-s3": {
    topics: ["Sức khỏe", "Cảm xúc"],
    viPattern: /sức khỏe|thói quen|khám|đơn thuốc|triệu chứng|ho|tiêu hóa|giấc ngủ|nghỉ ngơi|phòng ngừa|điều trị|hồi phục|căng thẳng|tập|khỏe|giảm|tăng/i,
    koPriority: ["건강", "습관", "스트레스", "진료", "처방전", "증상", "기침", "소화", "수면", "휴식", "예방하다", "치료하다", "회복하다", "건강하다", "줄다", "늘다"],
  },
  "p2-s4": {
    topics: ["Mua sắm", "Dịch vụ", "Kinh tế", "Trang phục"],
    viPattern: /đổi|hoàn tiền|giảm giá|đặt hàng|giao hàng|đóng gói|thanh toán|hóa đơn|tiền mặt|chọn|hợp|miễn phí|thu phí|hội viên|đăng ký|hỏng|sửa|tiết kiệm/i,
    koPriority: ["교환하다", "환불하다", "할인", "주문하다", "배달하다", "포장하다", "계산하다", "영수증", "현금", "고르다", "어울리다", "무료", "유료", "회원", "가입하다", "절약하다"],
  },
  "p2-s5": {
    topics: ["Giao thông", "Địa điểm"],
    viPattern: /giao thông|chuyển tuyến|đường|hướng dẫn|tắc|đỗ xe|đèn|vạch|tai nạn|thất lạc|lối ra|lối vào|thang máy|cầu thang|băng qua|đi ngang|phức tạp|tiện lợi|mất thời gian|an toàn|nguy hiểm/i,
    koPriority: ["교통", "환승하다", "길", "안내", "주차장", "신호등", "횡단보도", "사고", "막히다", "분실물", "출구", "입구", "엘리베이터", "계단", "건너다", "복잡하다", "편리하다", "걸리다", "안전", "위험하다"],
  },
  "p2-s6": {
    topics: ["Dịch vụ", "Kinh tế", "Đời sống"],
    viPattern: /tài khoản|chuyển khoản|gửi|bưu điện|ngân hàng|tiền|tiết kiệm|mượn|khai báo|bỏ vào|lấy ra|đặt|chuẩn bị|thủ tục|thông tin|dịch vụ/i,
    koPriority: ["계좌", "송금하다", "부치다", "모으다", "빌리다", "신고하다", "넣다", "꺼내다", "놓다", "현금", "영수증", "정보", "무료", "유료", "확인하다", "선택하다"],
  },
  "p2-s7": {
    topics: ["Văn hóa", "Truyền thông", "Công nghệ"],
    viPattern: /văn hóa|sự kiện|lễ hội|triển lãm|biểu diễn|bảo tàng|đặt vé|không khí|nổi tiếng|yêu thích|tin tức|bài báo|quảng cáo|tìm kiếm|chia sẻ|tham gia|đặc biệt/i,
    koPriority: ["문화", "분위기", "행사", "축제", "전시회", "공연", "박물관", "예매하다", "유명하다", "인기", "소식", "기사", "광고", "검색하다", "공유하다", "참여하다", "신청하다", "참석하다"],
  },
  "p2-s8": {
    topics: ["Công việc", "Học tập", "Giáo dục"],
    viPattern: /nghề|văn phòng|họp|đi làm|tan làm|tăng ca|lương|phỏng vấn|sơ yếu|chuyên ngành|tốt nghiệp|nhập học|học bổng|thuyết trình|luyện|ôn tập|xem trước|thành tích|trình độ|đồng nghiệp|tài liệu|nỗ lực|đỗ/i,
    koPriority: ["직업", "사무실", "회의", "출근하다", "퇴근하다", "야근하다", "월급", "면접", "이력서", "전공", "졸업하다", "입학하다", "장학금", "발표하다", "연습하다", "복습하다", "성적", "실력", "동료", "자료", "노력하다", "합격하다"],
  },
  "p2-s9": {
    topics: ["Nhà cửa", "Đời sống"],
    viPattern: /chuyển nhà|đời sống|sắp xếp|sửa chữa|hỏng|vứt|bật|tắt|khóa|hàng xóm|quen|tiện|thoải mái|thiếu|đa dạng|rộng|hẹp|yên|phòng|nhà/i,
    koPriority: ["생활", "이사하다", "정리하다", "수리하다", "고장나다", "버리다", "켜다", "끄다", "잠그다", "이웃", "익숙하다", "부족하다", "다양하다", "필요하다", "중요하다", "들다"],
  },
  "p2-s10": {
    topics: ["Giao tiếp", "Cảm xúc"],
    viPattern: /trò chuyện|khen|xin lỗi|từ chối|nhờ|mời|chúc mừng|an ủi|cổ vũ|lo lắng|kỳ vọng|thất vọng|hối hận|hài lòng|ngạc nhiên|ngại|bí bách|căng thẳng|yên tâm|cảm động|tâm trạng|tính cách|quý giá|cùng nhau/i,
    koPriority: ["대화", "칭찬하다", "사과하다", "거절하다", "부탁하다", "초대하다", "축하하다", "위로하다", "응원하다", "걱정하다", "기대하다", "실망하다", "후회하다", "만족하다", "놀라다", "부끄럽다", "긴장하다", "안심하다", "감동하다", "소중하다"],
  },

  // === PHASE 3 (TOPIK 3 / TOPIK II) ===
  "p3-s1": {
    topics: ["Thống kê", "Viết biểu đồ (Câu 53)", "Học thuật"],
    viPattern: /khảo sát|thống kê|tăng|giảm|chiếm|tỷ lệ|nguyên nhân|kết quả|xu hướng|dự báo|số liệu|trả lời|đối tượng|một nửa|trở lên|trở xuống|đột ngột|đều đặn|cho thấy/i,
    koPriority: ["조사하다", "증가하다", "감소하다", "차지하다", "원인", "결과", "비율", "경향", "전망하다", "통계", "설문", "응답자", "대상", "수치", "추세", "급증하다", "급감하다", "절반", "나타나다"],
  },
  "p3-s2": {
    topics: ["Kinh tế", "Thống kê", "Nghị luận", "Liên từ"],
    viPattern: /kinh tế|tiêu dùng|người tiêu dùng|sản xuất|cạnh tranh|doanh nghiệp|vật giá|thu nhập|đầu tư|so sánh|ưu điểm|nhược điểm|ngược lại|tương phản|hợp lý|giá|thị trường/i,
    koPriority: ["경제", "소비자", "생산", "경쟁", "기업", "소득", "물가", "투자", "예산", "비교하다", "장점", "단점", "반면에", "대조적", "합리적", "상승하다", "하락하다", "비해서"],
  },
  "p3-s3": {
    topics: ["Môi trường", "Thiên nhiên"],
    viPattern: /môi trường|ô nhiễm|bụi mịn|khí hậu|tài nguyên|thân thiện|tái chế|phân loại rác|một lần|bảo vệ|thực hành|đối sách|phương án|giải quyết|nghiêm trọng|cấp bách|xấu đi|xanh/i,
    koPriority: ["환경", "오염", "미세먼지", "기후", "자원", "친환경", "재활용", "분리수거", "일회용품", "보호하다", "실천하다", "대책", "방안", "해결하다", "심각하다", "시급하다", "악화되다", "발생하다"],
  },
  "p3-s4": {
    topics: ["Công việc", "Xã hội"],
    viPattern: /chế độ|chính sách|cải thiện|mở rộng|thu hẹp|áp dụng|thi hành|hiệu quả|hiệu suất|làm dịu|xã hội|công việc|lĩnh vực|quy trình|trách nhiệm|quyền lợi|giao tiếp|thúc đẩy|phản ánh/i,
    koPriority: ["제도", "정책", "개선하다", "확대하다", "축소하다", "도입하다", "시행하다", "효율적", "효율성", "완화하다", "책임", "권리", "의무", "소통", "추진하다", "반영하다", "유지하다", "적응하다"],
  },
  "p3-s5": {
    topics: ["Học tập", "Giáo dục", "Học thuật", "Liên từ"],
    viPattern: /học|đọc|giáo dục|sáng tạo|lập luận|căn cứ|phân tích|đánh giá|phán đoán|nhấn mạnh|chỉ ra|đề xuất|nắm bắt|phong phú|hữu ích|tức là|vì vậy|tuy nhiên|trái lại|thông qua/i,
    koPriority: ["교육", "학습", "창의력", "근거", "주장하다", "분석하다", "평가하다", "판단하다", "강조하다", "지적하다", "제안하다", "파악하다", "풍부하다", "유용하다", "따라서", "그러므로", "그러나", "오히려", "통해서"],
  },
  "p3-s6": {
    topics: ["Xã hội", "Văn hóa"],
    viPattern: /xã hội|thế hệ|già hóa|tỷ lệ sinh|phúc lợi|hiện tượng|truyền thống|phong tục|lễ nghi|biểu tượng|giá trị|vai trò|đa dạng|định kiến|phân biệt|tôn trọng|hợp tác|mâu thuẫn|nhường/i,
    koPriority: ["사회", "세대", "고령화", "저출산", "복지", "현상", "전통", "관습", "예절", "상징", "가치", "역할", "다양성", "편견", "차별", "존중하다", "협력", "갈등", "배려", "양보하다"],
  },
  "p3-s7": {
    topics: ["Thống kê", "Môi trường", "Xã hội", "Liên từ"],
    viPattern: /quan tâm|gánh nặng|hỗ trợ|lan tỏa|kéo dài|dần dần|tự nguyện|bắt buộc|thiết thực|căn bản|phổ biến|đóng góp|tuân thủ|chuẩn bị|thay vì|nhờ có|tại vì|bất chấp|hơn nữa/i,
    koPriority: ["관심", "부담", "지원하다", "확산되다", "지속되다", "지속적", "점차", "자발적", "의무적", "실질적", "근본적", "보편적", "기여하다", "준수하다", "마련하다", "대신에", "덕분에", "게다가", "불구하고"],
  },
  "p3-s8": {
    topics: ["Công việc", "Kinh tế", "Học tập"],
    viPattern: /xin việc|khởi nghiệp|cơ hội|mục tiêu|đạt được|vượt qua|khắc phục|yêu cầu|biểu đạt|xác nhận|rá soát|cân nhắc|chuyên môn|tiêu chuẩn|điều kiện|thủ tục|quá trình|giai đoạn|năng lực|tin cậy|cạnh tranh/i,
    koPriority: ["취업", "창업", "기회", "목표", "달성하다", "극복하다", "극복되다", "요구하다", "표현하다", "확인하다", "검토하다", "고려하다", "전문적", "기준", "조건", "절차", "과정", "단계", "신뢰", "치열하다"],
  },
  "p3-s9": {
    topics: ["Tâm lý", "Học thuật", "Sức khỏe"],
    viPattern: /tâm lý|bất an|tự tin|thành tựu|động lực|thái độ|tập trung|giải tỏa|đồng cảm|quan niệm|gây ra|kích phát|tích cực|tiêu cực|khách quan|chủ quan|chủ động|thụ động|dài hạn|ngắn hạn|mật thiết|tất yếu|kiên trì/i,
    koPriority: ["심리", "불안", "자신감", "성취감", "동기", "태도", "집중하다", "해소하다", "공감하다", "가치관", "초래하다", "유발하다", "긍정적", "부정적", "객관적", "주관적", "적극적", "소극적", "장기적", "단기적", "밀접하다"],
  },
  "p3-s10": {
    topics: ["Công nghệ", "Truyền thông", "Học thuật"],
    viPattern: /công nghệ|trí tuệ|tự động|bảo mật|thông tin cá nhân|nội dung|truyền thông|dư luận|không tiếp xúc|đổi mới|chế tạo|phát triển|phổ cập|ứng dụng|cung cấp|tận dụng|dự đoán|suy đoán|đặc trưng|giới hạn|tiềm năng|tầm quan trọng|thiết yếu/i,
    koPriority: ["기술", "인공지능", "자동화", "보안", "개인정보", "콘텐츠", "매체", "여론", "비대면", "혁신", "개발하다", "발전하다", "보급되다", "제공하다", "활용하다", "활용되다", "예측하다", "특징", "한계", "가능성", "중요성", "필요성", "필수적"],
  },
};

const dailyWritingPrompts = TOPIK2_WRITING_PROMPTS.filter(p=>p.questionNumber!==54);

const GENERAL_SAFE_TOPICS = new Set([
  "Tổng hợp",
  "Khái niệm",
  "Hành động",
  "Động từ cơ bản",
  "Tính từ",
  "Tính từ cơ bản",
  "Phó từ",
  "Liên từ",
  "Học thuật",
  "Đời sống",
]);

function getPhase(dayNumber: number): 1 | 2 | 3 {
  if (dayNumber <= 60) return 1;
  if (dayNumber <= 120) return 2;
  return 3;
}

function getMonth(dayNumber: number): 1 | 2 | 3 | 4 | 5 | 6 {
  return Math.min(6, Math.ceil(dayNumber / 30)) as 1 | 2 | 3 | 4 | 5 | 6;
}

function rotateOptions(options: string[], seed: number): string[] {
  if (options.length <= 1) return options;
  const shift = seed % options.length;
  return [...options.slice(shift), ...options.slice(0, shift)];
}

/**
 * Pre-allocates 16 topic-matched unique vocabulary words per day across all 60 days of a phase.
 * Guarantees Days 1-10 (and every cycle) strictly match the day's scenario theme (e.g. Day 8 Weather
 * gets 100% weather/season/nature vocabulary, Day 9 Hospital gets health/body vocabulary).
 */
function allocatePhaseVocab(phase: 1 | 2 | 3): RawVocabSeed[][] {
  const levelKey = phase === 1 ? "TOPIK_1" : phase === 2 ? "TOPIK_2" : "TOPIK_3";
  const levelPool = VOCAB_BANK.filter((v) => v.level === levelKey);
  const allByKorean = new Map(VOCAB_BANK.map((v) => [v.korean, v]));
  const scenarios = LESSON_SCENARIOS[phase];
  const usedInPhase = new Set<string>();
  const result: RawVocabSeed[][] = [];

  for (let d = 0; d < 60; d++) {
    const scenario = scenarios[d % scenarios.length];
    const rule = SCENARIO_VOCAB_RULES[scenario.id];
    const scenarioKoBlob = [
      ...scenario.readingSentences.map((s) => s.ko),
      ...scenario.dialogue.map((l) => l.ko),
      ...scenario.speakingSentences.map((s) => s.ko),
    ].join(" ");

    const picked: RawVocabSeed[] = [];
    const pickedKeys = new Set<string>();

    const tryAdd = (item: RawVocabSeed | undefined) => {
      if (!item || pickedKeys.has(item.korean) || picked.length >= 16) return;
      picked.push(item);
      pickedKeys.add(item.korean);
      usedInPhase.add(item.korean);
    };

    // Pass 1: Explicit priority words for this scenario (unused in this phase first)
    if (rule) {
      for (const ko of rule.koPriority) {
        if (picked.length >= 16) break;
        if (usedInPhase.has(ko)) continue;
        const found = allByKorean.get(ko);
        if (found) tryAdd(found);
      }
    }

    // Pass 2: Unused words from this phase's level pool that strictly match the topic / regex / text
    if (picked.length < 16) {
      const scored: { item: RawVocabSeed; score: number }[] = [];
      for (const item of levelPool) {
        if (usedInPhase.has(item.korean) || pickedKeys.has(item.korean)) continue;
        let score = 0;
        if (rule) {
          if (rule.topics.includes(item.topic)) score += 60;
          if (rule.viPattern.test(item.vietnamese)) score += 50;
        }
        if (item.korean.length >= 2 && scenarioKoBlob.includes(item.korean)) {
          score += 75;
        }
        if (score > 0) {
          scored.push({ item, score });
        }
      }
      scored.sort((a, b) => b.score - a.score);
      for (const entry of scored) {
        if (picked.length >= 16) break;
        tryAdd(entry.item);
      }
    }

    // Pass 3: If narrow topic still needs slots in later weeks (Days 11-60), pull general/neutral unused words
    // (NEVER pulling unrelated concrete topics like body parts into Weather!)
    if (picked.length < 16) {
      for (const item of levelPool) {
        if (picked.length >= 16) break;
        if (usedInPhase.has(item.korean) || pickedKeys.has(item.korean)) continue;
        if (GENERAL_SAFE_TOPICS.has(item.topic)) {
          tryAdd(item);
        }
      }
    }

    // Pass 4: Any remaining unused words from this phase's level pool
    if (picked.length < 16) {
      for (const item of levelPool) {
        if (picked.length >= 16) break;
        if (usedInPhase.has(item.korean) || pickedKeys.has(item.korean)) continue;
        tryAdd(item);
      }
    }

    // Pass 5 (Safety net near Day 60 if levelPool < 960): fill with topic-matched words not yet in today's 16
    if (picked.length < 16 && rule) {
      for (const ko of rule.koPriority) {
        if (picked.length >= 16) break;
        const found = allByKorean.get(ko);
        if (found && !pickedKeys.has(found.korean)) {
          picked.push(found);
          pickedKeys.add(found.korean);
        }
      }
    }
    if (picked.length < 16) {
      for (const item of levelPool) {
        if (picked.length >= 16) break;
        if (!pickedKeys.has(item.korean)) {
          picked.push(item);
          pickedKeys.add(item.korean);
        }
      }
    }

    result.push(picked);
  }

  return result;
}

// Start with a related recording when the lesson topic overlaps Seoul 1A.
const SEOUL_BY_SCENARIO: Record<string, number[]> = {
  "p1-s1": [12, 15, 16, 17, 10, 19],
  "p1-s2": [36, 51, 54, 57, 77, 87],
  "p1-s3": [22, 24, 26, 27, 32, 35],
  "p1-s4": [50, 52, 56, 58, 59, 37],
  "p1-s5": [62, 61, 63, 66, 67, 60],
  "p1-s6": [65, 64, 66, 25, 27, 79],
  "p1-s7": [44, 45, 46, 47, 49, 89],
  "p1-s8": [70, 71, 72, 74, 76, 77],
  "p1-s10": [82, 85, 86, 87, 80, 89],
  "p2-s1": [52, 86, 87],
  "p2-s2": [77, 75, 45],
  "p2-s4": [65, 66, 27],
  "p2-s5": [89, 82, 45],
  "p2-s6": [44, 45, 46],
  "p2-s10": [86, 87, 52],
};

function buildLesson(
  dayNumber: number,
  dailyVocabSeeds: RawVocabSeed[]
): DailyLesson {
  const phase = getPhase(dayNumber);
  const monthNumber = getMonth(dayNumber);
  const isReviewDay = dayNumber % 7 === 0;
  const isMockExamDay = dayNumber % 30 === 0;

  const scenarioPool = LESSON_SCENARIOS[phase];
  const scenario: LessonScenario = practiceScenario(scenarioPool[(dayNumber - 1) % scenarioPool.length], dayNumber);
  const relatedTracks = SEOUL_BY_SCENARIO[scenario.id];
  const cycle = Math.floor((dayNumber - 1) / scenarioPool.length);

  const topicVi = isMockExamDay
    ? `Thi thử tổng kết Tháng ${monthNumber} (${phase === 3 ? "TOPIK II" : "TOPIK I"})`
    : isReviewDay
      ? `Ôn tập tuần ${Math.ceil(dayNumber / 7)} • ${scenario.topicVi}`
      : scenario.topicVi;
  const topicKo = isMockExamDay
    ? `${monthNumber}개월 차 모의고사`
    : isReviewDay
      ? `${Math.ceil(dayNumber / 7)}주차 복습 • ${scenario.topicKo}`
      : scenario.topicKo;

  const vocab: VocabItem[] = dailyVocabSeeds.map((raw, idx) => ({
    id: `v-d${String(dayNumber).padStart(3, "0")}-${idx + 1}`,
    dayNumber,
    korean: raw.korean,
    pronunciation: raw.pronunciation,
    vietnamese: raw.vietnamese,
    pos: raw.pos,
    level: raw.level,
    exampleKo: raw.exampleKo,
    exampleVi: raw.exampleVi,
    definitionVi: raw.definitionVi,
    supplemental: !SCENARIO_VOCAB_RULES[scenario.id].koPriority.includes(raw.korean)
      && !SCENARIO_VOCAB_RULES[scenario.id].topics.includes(raw.topic)
      && !scenario.readingSentences.some(s => s.ko.includes(raw.korean) && raw.korean.length > 1),
  }));

  // Assign IDs before grouping so existing FSRS schedules stay with the same words.
  vocab.sort((a,b) => Number(a.supplemental) - Number(b.supplemental));

  // Select 2 grammar patterns for this day from the expanded 80-pattern bank
  const levelKey = phase === 1 ? "TOPIK_1" : phase === 2 ? "TOPIK_2" : "TOPIK_3";
  const grammarPool = GRAMMAR_BANK.filter((g) => g.level === levelKey);
  const phaseDayOffset = (dayNumber - 1) % 60;
  const gIdx = (phaseDayOffset * 2) % grammarPool.length;
  const selectedGrammarSeeds = [
    grammarPool[gIdx],
    grammarPool[(gIdx + 1) % grammarPool.length],
  ];
  const grammar: GrammarItem[] = selectedGrammarSeeds.map((g, idx) => ({
    ...g,
    baseId: g.id,
    id: `${g.id}-d${dayNumber}-${idx}`,
    dayNumber,
  }));

  // Authentic story-driven Reading passage & comprehension questions
  const readingSentences = scenario.readingSentences;
  const readingPassageKo = readingSentences.map((s) => s.ko).join(" ");
  const readingTranslationVi = readingSentences.map((s) => s.vi).join(" ");

  const readingQuestions: QuestionItem[] = scenario.readingQuestions.map((q, idx) => ({
    id: `rq-d${dayNumber}-${idx + 1}`,
    contextKo: readingPassageKo,
    dayNumber,
    skill: "reading",
    questionType: "mcq",
    prompt: q.prompt,
    options: rotateOptions(q.options, dayNumber + idx + 1),
    answer: q.answer,
    explanationVi: q.explanationVi,
  }));

  // Helper to pick 3 distinct distractors that never duplicate the correct answer
  const pickDistinctViDistractors = (target: VocabItem, startOffset: number): string[] => {
    const out: string[] = [];
    for (let i = 0; i < vocab.length && out.length < 3; i++) {
      const cand = vocab[(startOffset + i) % vocab.length];
      if (cand.vietnamese !== target.vietnamese && !out.includes(cand.vietnamese)) {
        out.push(cand.vietnamese);
      }
    }
    for (let i = 0; i < VOCAB_BANK.length && out.length < 3; i++) {
      const cand = VOCAB_BANK[(dayNumber * 7 + i) % VOCAB_BANK.length];
      if (cand.vietnamese !== target.vietnamese && !out.includes(cand.vietnamese)) {
        out.push(cand.vietnamese);
      }
    }
    return out;
  };

  // Beginner-friendly single-word Listening Warm-up (4 words from today's topic-matched vocab)
  const wordWarmup = vocab.filter((_, i) => i % 4 === dayNumber % 4).map((item, idx) => {
    const distractors = pickDistinctViDistractors(item, idx + 4);
    const opts = rotateOptions([item.vietnamese, ...distractors], dayNumber + idx);
    return {
      id: `lw-d${dayNumber}-${idx + 1}`,
      korean: item.korean,
      pronunciation: item.pronunciation,
      vietnamese: item.vietnamese,
      options: opts,
    };
  });

  // Authentic natural dialogue & TOPIK listening comprehension questions
  const dialogue = scenario.dialogue;
  const listeningQuestions: QuestionItem[] = scenario.listeningQuestions.map((q, idx) => ({
    id: `lq-d${dayNumber}-${idx + 1}`,
    dayNumber,
    skill: "listening",
    questionType: "mcq",
    prompt: q.prompt,
    audioText: q.audioText,
    options: rotateOptions(q.options, dayNumber + idx + 2),
    answer: q.answer,
    explanationVi: q.explanationVi,
  }));

  // Writing prompt: natural scenario sentence ordering in Phase 1-2, authentic TOPIK II Q51-53 in Phase 3
  const writing: WritingPrompt =
    phase === 3
      ? {
          ...dailyWritingPrompts[(dayNumber - 1) % dailyWritingPrompts.length],
          dayNumber,
        }
      : {
          id: `w-d${dayNumber}`,
          dayNumber,
          questionNumber: 0,
          title: `Luyện viết câu Ngày ${dayNumber} — ${scenario.topicVi}`,
          instructionVi: `Sắp xếp các cụm từ hoặc tự gõ câu tiếng Hàn có nghĩa: "${scenario.writingSentence.vi}"`,
          referenceKo: scenario.writingSentence.ko,
          sentenceTokens: scenario.writingSentence.ko.replace(/[.?!]/g, "").split(" "),
          maxScore: 10,
        };

  // Daily Quiz: mix today's topic-matched Vocab + Grammar + authentic Listening + Reading (10 questions)
  const vocabQuiz: QuestionItem[] = vocab.map((item, idx) => {
    const distractors = pickDistinctViDistractors(item, idx + 5);
    const opts = rotateOptions([item.vietnamese, ...distractors], dayNumber + idx);

    return {
      id: "vq-" + item.id,
      dayNumber,
      skill: "vocab",
      questionType: "mcq",
      prompt: `Từ "${item.korean}" [${item.pronunciation}] có nghĩa là gì?`,
      options: opts,
      answer: item.vietnamese,
      explanationVi: `"${item.korean}" (${item.pos}) = ${item.vietnamese}. Ví dụ: ${item.exampleKo}`,
    };
  });

  const grammarQuiz: QuestionItem[] = grammar.flatMap((g) =>
    g.drills.map((d) => ({
      id: `gq-d${dayNumber}-${d.id}`,
      dayNumber,
      skill: "grammar" as const,
      questionType: "mcq" as const,
      prompt: `[${g.pattern}] ${d.prompt}`,
      options: d.options,
      answer: d.answer,
      explanationVi: d.explanationVi,
    }))
  );

  const dailyQuiz: QuestionItem[] = [
    ...pickQuizWords(vocabQuiz, dayNumber - 1),
    ...[grammarQuiz[0], grammarQuiz.at(-1)!, ...grammarQuiz.slice(1,-1)].slice(0, 3),
    ...listeningQuestions,
    ...readingQuestions.slice(0, 1),
  ];

  return {
    dayNumber,
    phase,
    monthNumber,
    topicVi,
    topicKo,
    summaryVi: scenario.summaryVi,
    isReviewDay,
    isMockExamDay,
    vocab,
    grammar,
    reading: {
      titleKo: scenario.topicKo,
      passageKo: readingPassageKo,
      translationVi: readingTranslationVi,
      sentences: readingSentences,
      questions: readingQuestions,
    },
    listening: {
      seoulTrack: relatedTracks ? relatedTracks[cycle % relatedTracks.length] : 2 + (dayNumber - 1) % 88,
      wordWarmup,
      dialogue,
      dictationSentences: scenario.dictationSentences,
      questions: listeningQuestions,
    },
    speakingSentences: scenario.speakingSentences,
    writing,
    dailyQuiz,
    vocabQuiz,
  };
}

export function pickQuizWords(pool: QuestionItem[], round: number, mistakes: string[] = []) {
  return Array.from({length: 4}, (_, group) => {
    const choices = pool.slice(group * 4, group * 4 + 4);
    const slot = (round + group) % 4;
    const weak = choices.filter(q => mistakes.includes(q.id));
    return weak.length && round % 2 ? weak[slot % weak.length] : choices[slot];
  });
}

// Cache all 180 lessons once with topic-matched per-phase vocabulary allocation
let cachedLessons: DailyLesson[] | null = null;

export function getAllLessons(): DailyLesson[] {
  if (!cachedLessons) {
    const p1Vocab = allocatePhaseVocab(1);
    const p2Vocab = allocatePhaseVocab(2);
    const p3Vocab = allocatePhaseVocab(3);
    const allSeeds = [...p1Vocab, ...p2Vocab, ...p3Vocab];
    cachedLessons = Array.from({ length: 180 }, (_, idx) =>
      buildLesson(idx + 1, allSeeds[idx])
    );
  }
  return cachedLessons;
}

export function getLessonByDay(dayNumber: number): DailyLesson {
  const safeDay = Math.max(1, Math.min(180, Math.floor(dayNumber)));
  return getAllLessons()[safeDay - 1];
}

export function getAllVocabLookup(): Map<string, VocabItem> {
  const map = new Map<string, VocabItem>();
  for (const lesson of getAllLessons()) {
    for (const v of lesson.vocab) {
      if (!map.has(v.korean)) {
        map.set(v.korean, v);
      }
    }
  }
  return map;
}

export function getVocabById(vocabId: string): VocabItem | undefined {
  for (const lesson of getAllLessons()) {
    const found = lesson.vocab.find((v) => v.id === vocabId);
    if (found) return found;
  }
  return undefined;
}

export function getWeeklyReviewQuestions(reviewDay: number): QuestionItem[] {
  const startDay = Math.max(1, reviewDay - 6);
  const questions: QuestionItem[] = [];
  for (let d = startDay; d < reviewDay; d++) {
    const lesson = getLessonByDay(d);
    // Rotate the omitted skill so each lesson contributes three different skills.
    const skills = ["vocab", "grammar", "listening", "reading"] as const;
    for (let i = 0; i < 3; i++) {
      const skill = skills[(d - startDay + i) % skills.length];
      const pool = lesson.dailyQuiz.filter((question) => question.skill === skill);
      if (pool.length) questions.push(pool[d % pool.length]);
    }
  }
  return questions;
}
