import { pickQuizWords } from "@/lib/quiz-words";
export { pickQuizWords };
import type {
  DailyLesson,
  GrammarItem,
  QuestionItem,
  VocabItem,
  WritingPrompt,
} from "@/types/curriculum";
import { practiceScenario, readingReview } from "./scenario-practice";
import { newReadingPassage } from "./reading-passages";
import { GRAMMAR_SCHEDULE, getGrammarSeed } from "./grammar-bank";
import { LESSON_SCENARIOS, type LessonScenario } from "./lesson-scenarios";
import { VOCAB_BANK, type RawVocabSeed } from "./vocab-bank";
import { DAY_WORDS, NEW_DAY_WORDS, VOCAB_RETIRED, VOCAB_SWAPS } from "./vocab-days";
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

interface DayWord { id: string; seed: RawVocabSeed }

/**
 * The cards of every day, read from the frozen snapshot in vocab-days.ts so card ids never move
 * to another word when the vocabulary bank's text is edited. Swaps then move a card to a day whose
 * topic it fits (the card keeps its id, word and meaning); retired cards leave the day lists and
 * new topical words join their day under new ids (v-dDDD-17 …), so an old id is never reused.
 */
function dayWords(): DayWord[][] {
  const bank = new Map(VOCAB_BANK.map((v) => [v.korean + "|" + v.level, v]));
  const cardId = (day: number, k: number) => `v-d${String(day).padStart(3, "0")}-${k}`;
  const days = DAY_WORDS.map((line, d) => line.split(" ").map((entry, k) => {
    const [korean, level = String(getPhase(d + 1))] = entry.split(":");
    return { id: cardId(d + 1, k + 1), korean, seed: bank.get(korean + "|TOPIK_" + level) };
  }));
  const slot = new Map(days.flatMap((row, d) => row.map((w, k) => [w.id, [d, k]] as const)));
  for (const pair of VOCAB_SWAPS) {
    const [[a, wordA], [b, wordB]] = pair.map((card) => card.split(" "));
    const at = slot.get(a);
    const bt = slot.get(b);
    // Skip a swap whose cards no longer hold the expected words rather than move the wrong card.
    if (!at || !bt || days[at[0]][at[1]].korean !== wordA || days[bt[0]][bt[1]].korean !== wordB) continue;
    [days[at[0]][at[1]], days[bt[0]][bt[1]]] = [days[bt[0]][bt[1]], days[at[0]][at[1]]];
    slot.set(a, bt);
    slot.set(b, at);
  }
  const retired = new Set(VOCAB_RETIRED.map((card) => card.split(" ")[0]));
  const lists = days.map((row) => row.filter(({ id }) => !retired.has(id)));
  for (const [day, line] of Object.entries(NEW_DAY_WORDS)) {
    line.split(" ").forEach((entry, k) => {
      const [korean, level = String(getPhase(Number(day)))] = entry.split(":");
      lists[Number(day) - 1].push({ id: cardId(Number(day), 17 + k), korean, seed: bank.get(korean + "|TOPIK_" + level) });
    });
  }
  // A word missing from the bank drops out without shifting any other card's id.
  return lists.map((row) => row.flatMap(({ id, seed }) => (seed ? [{ id, seed }] : [])));
}

/** The words of retired cards. They are on no day list, but a learner may still hold their schedule. */
function retiredWords(): DayWord[] {
  const bank = new Map(VOCAB_BANK.map((v) => [v.korean + "|" + v.level, v]));
  const original = new Map<string, RawVocabSeed | undefined>(DAY_WORDS.flatMap((line, d) => line.split(" ").map((entry, k) => {
    const [korean, level = String(getPhase(d + 1))] = entry.split(":");
    return [`v-d${String(d + 1).padStart(3, "0")}-${k + 1}`, bank.get(korean + "|TOPIK_" + level)] as [string, RawVocabSeed | undefined];
  })));
  return VOCAB_RETIRED.flatMap((card) => {
    const id = card.split(" ")[0];
    const seed = original.get(id);
    return seed ? [{ id, seed }] : [];
  });
}

// Words a teacher would count as part of a scenario's topic that its rule does not list.
const TOPIC_EXTRAS: Record<string, string[]> = {
  "p1-s1": ["고맙다", "반갑다", "실례", "여보세요", "오래간만", "오랜만", "인사", "죄송하다", "질문", "물어보다", "말", "우리나라", "외국인", "누구", "무엇", "어느", "너", "번호", "주소", "여러분", "이분", "그분", "러시아", "프랑스", "영국", "독일", "미국", "일본", "중국", "캐나다"],
  "p1-s2": ["나이", "아들", "딸", "엄마", "아빠", "분", "자식", "부부", "남녀", "여동생", "남동생", "어린이", "어른", "아줌마", "아저씨", "가정", "식구", "친척"],
  "p1-s3": ["글", "학년", "방학", "졸업", "남학생", "여학생", "교과서", "칠판", "대학교", "질문", "외국어"],
  "p1-s4": ["개월", "일월", "이월", "삼월", "사월", "오월", "유월", "칠월", "팔월", "구월", "시월", "십일월", "십이월", "날", "낮", "그날", "이날", "며칠", "언제", "올해", "내년", "작년", "지난달", "지난해", "일주일", "잠", "이제", "첫째", "둘째", "셋째", "여섯", "일곱", "여덟", "아홉", "스물", "서른", "마흔", "쉰", "예순", "일흔", "여든", "달", "날짜", "십", "이십", "삼십", "오십", "육십", "팔십", "아흔", "사", "삼", "칠", "육", "월", "지난주", "차례", "다섯째", "넷째"],
  "p1-s5": ["젓가락", "숟가락", "포도", "식탁", "맛없다", "냉면", "김밥", "주스", "메뉴", "닭", "돼지", "잔"],
  "p1-s6": ["색", "색깔", "흰색", "휴대폰", "안경", "열쇠", "귀걸이"],
  "p1-s7": ["걸어가다", "다녀오다", "도착", "빨리", "운전", "자동차", "댁", "층", "냉장고", "동쪽", "서쪽", "남쪽", "북쪽", "위", "아래", "옆", "앞", "뒤", "밑", "쪽", "가운데", "그쪽", "이쪽", "저쪽", "곳", "이곳", "그곳", "저곳", "저기"],
  "p1-s8": ["계절", "스키", "장미", "잎", "새", "크리스마스", "한강", "등산"],
  "p1-s9": ["고개", "다리", "팔", "손가락", "병", "환자", "힘들다", "눈물", "목욕", "세수", "간호사", "키", "샤워", "고프다"],
  "p1-s10": ["게임", "여행", "재미", "등산", "부르다", "축구", "수영", "소풍", "스포츠", "야구", "구경", "추다", "춤추다", "피아노", "태권도", "운동장"],
  "p2-s1": ["변하다", "변화", "달라지다", "서두르다", "연락처", "이따가", "지난번", "데이트", "아직", "항상", "드디어", "결국", "평소", "오랫동안", "점점", "시작하다", "끝나다", "계속하다", "멈추다", "저번", "모레", "그저께", "어젯밤", "다음날", "점심때", "평일", "연말", "새해", "첫날", "매달", "매년", "해마다", "이틀", "나흘", "열흘", "새벽"],
  "p2-s2": ["관광객", "기차표", "매표소", "신혼여행", "여행사", "입장권", "풍경", "해외여행", "여행지", "기차역", "시골", "스키장", "동물원", "해외", "짐", "출입국", "국제", "광주", "남산", "대구", "대전", "동대문", "울산", "말레이시아", "몽골", "인도네시아", "태국", "사계절", "정거장", "출입"],
  "p2-s3": ["낮잠", "배탈", "버릇", "치료", "내과", "치과", "소화제", "정형외과", "주사", "입원", "두통", "퇴원", "감기약", "수술", "몸살", "날씬하다", "다이어트", "다치다", "상처", "낫다", "약하다", "입술", "피", "땀", "무릎", "양치질", "모기", "늙다", "궁금하다"],
  "p2-s4": ["주문", "교환", "귀걸이", "자판기", "자동판매기", "우표", "디자인", "켤레", "벌", "유행", "노랗다", "까맣다", "갈색", "분홍색", "보라색", "회색", "파랗다", "하얗다", "빨갛다", "푸르다", "주황색", "녹색", "하늘색", "까만색", "검정", "체크무늬", "얇다", "두껍다", "굵다", "억", "백만", "십만"],
  "p2-s5": ["교통비", "교통사고", "안내문", "주차", "지나가다", "지하도", "갈아타다", "기차역", "정거장", "위치", "킬로미터", "순서", "들르다", "돌다", "가까이", "앞쪽", "뒤쪽", "안쪽", "바깥쪽", "아래쪽", "위쪽", "출입", "국제", "찾아가다", "올라오다", "찾아오다", "기차"],
  "p2-s8": ["모임", "서류", "출근", "퇴근", "출퇴근", "예습하다", "과학", "직장", "공무원", "학기", "후배", "기말시험", "농업", "주부", "전문가", "인정받다"],
  "p2-s9": ["가정", "이사", "꽃병", "전화기", "레스토랑", "중국집", "일식집", "노래방", "체육관", "휴게실", "헬스클럽", "테니스장", "자동판매기", "신분증", "식구", "집안", "시설", "이웃", "청소", "정리"],
  "p2-s10": ["거절", "고민", "덕분", "섭섭하다", "자랑", "초대장", "축하", "칭찬", "성격", "아버님", "어머님", "저희", "연세", "성함", "생신", "주무시다", "모시다", "형님", "글쎄", "글쎄요", "궁금하다", "지루하다", "심심하다", "인정받다", "수고", "따로", "기쁨", "희망", "잘못하다", "실수"],
  "p3-s1": ["늘리다", "줄어들다", "뚜렷하다", "퍼센트", "그램", "밀리미터", "평균", "다수", "인원", "년도", "금년", "수년", "높아지다", "많아지다", "적어지다", "커지다", "넓어지다", "대다수", "양", "대표적"],
  "p3-s2": ["비하다", "부동산", "공급", "선진국", "신용", "산업", "공업", "제품", "고급", "효과", "차이", "아울러", "더구나", "아무튼", "하여튼", "한편", "그래도", "또한", "및", "제작", "규모"],
  "p3-s3": ["자연환경", "나빠지다", "공기", "그늘", "낙엽", "바닷물", "빗물", "나뭇잎", "나뭇가지", "개구리", "곰", "나비", "꽃잎", "소나무", "줄기", "겨울철", "여름철", "뒷산", "개나리", "오리", "원숭이", "벌레", "비닐", "플라스틱", "수돗물", "쥐"],
  "p3-s4": ["요구", "개선", "임시", "정식", "단체", "기관", "집단", "입장", "행위", "각국", "합치다", "제한", "제약"],
  "p3-s5": ["등록금", "초보자", "읽히다", "번역", "해석", "증거", "창조", "발견", "지식", "관점", "형식", "구성", "보고서", "기록", "아무튼", "하여튼", "한편", "아울러", "더구나", "그래도", "또한", "및"],
  "p3-s6": ["성별", "풍습", "전통적", "한국적", "절", "스님", "부처", "목사", "씨름", "대한민국", "국기", "명절", "시부모", "시아버지", "사촌", "장남", "막내", "외할머니", "며느리", "사위", "장가", "이혼", "신혼부부", "외삼촌", "남매", "손자", "아시아", "동양", "동창"],
  "p3-s8": ["경쟁력", "요구", "프로", "자격", "농사", "농촌", "신용", "규모", "산업", "공업", "등록", "명함", "일정", "스케줄", "보고서", "출신", "부동산", "공급"],
  "p3-s9": ["적극적", "정신적", "증세", "암", "체중", "아픔", "병들다", "임신", "앓다", "비타민", "마사지", "몸살", "부작용", "상하다", "기대", "지혜", "감각", "추억", "시선", "기운", "수술"],
  "p3-s10": ["자동", "적용", "향상", "파일", "홈페이지", "채널", "녹음", "버튼", "테이프", "복사", "렌즈", "번역", "보도", "기록", "시리즈", "제작", "작용"],
  "p2-s6": ["우표", "봉투", "억", "백만", "십만", "킬로그램", "킬로미터", "국적", "성함", "신분증", "짐"],
  "p2-s7": ["설날", "추석", "명절", "윷놀이", "태극기", "무궁화", "바이올린", "기타", "악기", "앨범", "올림픽", "서양", "드라마", "스타", "독서", "불교", "종교", "민족", "현대", "시대"],
  "p3-s7": ["아시아", "아프리카", "유럽", "산업", "사건", "상황", "상태", "현실", "구조", "인류", "건설", "피해", "퍼센트", "한편", "아울러", "더구나", "그래도", "또한", "및", "환경", "도시", "대도시"],
};

/** A word is on topic when the scenario's rule or extras list it, or the day's passage or dialogue uses it. */
function onTopic(raw: RawVocabSeed, scenario: LessonScenario): boolean {
  const rule = SCENARIO_VOCAB_RULES[scenario.id];
  if (rule.koPriority.includes(raw.korean) || rule.topics.includes(raw.topic)) return true;
  if (TOPIC_EXTRAS[scenario.id]?.includes(raw.korean)) return true;
  const text = [...scenario.readingSentences, ...scenario.dialogue].map((s) => s.ko).join(" ");
  return raw.korean.length > 1 && text.includes(raw.korean);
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
  "p1-s9": [34, 36, 55, 57, 71, 74],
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
  dailyWords: DayWord[]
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

  const vocab: VocabItem[] = dailyWords.map(({ id, seed: raw }) => ({
    id,
    dayNumber,
    korean: raw.korean,
    pronunciation: raw.pronunciation,
    vietnamese: raw.vietnamese,
    pos: raw.pos,
    level: raw.level,
    exampleKo: raw.exampleKo,
    exampleVi: raw.exampleVi,
    definitionVi: raw.definitionVi,
    supplemental: !onTopic(raw, scenario),
  }));

  // Assign IDs before grouping so existing FSRS schedules stay with the same words.
  vocab.sort((a,b) => Number(a.supplemental) - Number(b.supplemental));

  // Select the next 2 grammar patterns from this phase's teaching order (cycling).
  const grammarOrder = GRAMMAR_SCHEDULE[phase];
  const phaseDayOffset = (dayNumber - 1) % 60;
  const selectedGrammarSeeds = [0, 1].map((k) => {
    const id = grammarOrder[(phaseDayOffset * 2 + k) % grammarOrder.length];
    const seed = getGrammarSeed(id);
    if (!seed) throw new Error(`Unknown grammar id in GRAMMAR_SCHEDULE: ${id}`);
    return seed;
  });
  const grammar: GrammarItem[] = selectedGrammarSeeds.map((g, idx) => ({
    ...g,
    baseId: g.id,
    id: `${g.id}-d${dayNumber}-${idx}`,
    dayNumber,
  }));

  // Authentic story-driven Reading passage & comprehension questions
  // Days 21–30 and 41–50 of a phase read a second/third passage on the scenario's topic.
  const fresh = newReadingPassage(scenario.id, dayNumber);
  const readingSentences = fresh?.sentences ?? scenario.readingSentences;
  const readingPassageKo = readingSentences.map((s) => s.ko).join(" ");
  const readingTranslationVi = readingSentences.map((s) => s.vi).join(" ");

  // A reused passage keeps its text and gets a new task set built from it and today's words.
  const review = readingReview(scenarioPool[(dayNumber - 1) % scenarioPool.length], dayNumber, vocab);
  const readingQuestions: QuestionItem[] = (review?.questions ?? fresh?.questions ?? scenario.readingQuestions).map((q, idx) => ({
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
      prompt: d.prompt,
      grammarId: g.baseId,
      grammarHint: g.pattern,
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
      titleKo: fresh?.titleKo ?? scenario.readingTitleKo ?? scenario.topicKo,
      passageKo: readingPassageKo,
      translationVi: readingTranslationVi,
      sentences: readingSentences,
      questions: readingQuestions,
      ...(review && { reviewOfDay: review.firstDay }),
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

// Cache all 180 lessons once with topic-matched per-phase vocabulary allocation
let cachedLessons: DailyLesson[] | null = null;

export function getAllLessons(): DailyLesson[] {
  if (!cachedLessons) {
    const words = dayWords();
    cachedLessons = Array.from({ length: 180 }, (_, idx) => buildLesson(idx + 1, words[idx]));
  }
  return cachedLessons;
}

export function getLessonByDay(dayNumber: number): DailyLesson {
  const safeDay = Math.max(1, Math.min(180, Math.floor(dayNumber)));
  return getAllLessons()[safeDay - 1];
}

/**
 * Retired cards as vocabulary items, for look-ups only (review queue, reading look-up, dictionary).
 * They are on no day list, but a learner may still hold a schedule on their id.
 */
export function getRetiredVocab(): VocabItem[] {
  cachedRetired ??= retiredWords().map(({ id, seed: raw }) => ({
    id,
    dayNumber: Number(id.slice(3, 6)),
    korean: raw.korean,
    pronunciation: raw.pronunciation,
    vietnamese: raw.vietnamese,
    pos: raw.pos,
    level: raw.level,
    exampleKo: raw.exampleKo,
    exampleVi: raw.exampleVi,
    definitionVi: raw.definitionVi,
    supplemental: true,
  }));
  return cachedRetired;
}
let cachedRetired: VocabItem[] | undefined;

export function getAllVocabLookup(): Map<string, VocabItem> {
  const map = new Map<string, VocabItem>();
  for (const lesson of getAllLessons()) {
    for (const v of lesson.vocab) {
      if (!map.has(v.korean)) {
        map.set(v.korean, v);
      }
    }
  }
  // Words taken off the day lists stay tappable in reading passages and findable in the dictionary.
  for (const v of getRetiredVocab()) if (!map.has(v.korean)) map.set(v.korean, v);
  return map;
}

/** Every card id a learner can hold: the cards on the day lists plus the retired ones. */
export function getVocabIndex(): Map<string, VocabItem> {
  const index = new Map<string, VocabItem>();
  for (const lesson of getAllLessons()) for (const v of lesson.vocab) index.set(v.id, v);
  for (const v of getRetiredVocab()) index.set(v.id, v);
  return index;
}

export function getVocabById(vocabId: string): VocabItem | undefined {
  for (const lesson of getAllLessons()) {
    const found = lesson.vocab.find((v) => v.id === vocabId);
    if (found) return found;
  }
  return getRetiredVocab().find((v) => v.id === vocabId);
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
