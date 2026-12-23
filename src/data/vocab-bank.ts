import type { TopikLevel } from "@/types/curriculum";
import { toPhoneticHangul } from "@/lib/korean-phonetics";
import { EXTENDED_VOCAB_BANK } from "./vocab-bank-extended";
import { TOPICAL_VOCAB_BANK } from "./vocab-bank-topical";
import { TOPICAL_VOCAB_BANK_P2 } from "./vocab-bank-topical-p2";
import { TOPICAL_VOCAB_BANK_P3 } from "./vocab-bank-topical-p3";
import niklTopikRaw from "./vocab-nikl-topik.json";

import exampleTranslations from "./example-translations-vi.json";

const translationsBySense: Record<string, Record<string, string>> = exampleTranslations;

export interface RawVocabSeed {
  korean: string;
  pronunciation: string;
  vietnamese: string;
  pos: string;
  level: TopikLevel;
  topic: string;
  exampleKo: string;
  exampleVi: string;
  definitionVi?: string;
}

const CORE_VOCAB_BANK: RawVocabSeed[] = [
  // === TOPIK 1 (Phase 1: Days 1-60) ===
  { korean: "안녕하세요", pronunciation: "안녕하세요", vietnamese: "Xin chào (lịch sự)", pos: "phrase", level: "TOPIK_1", topic: "Chào hỏi", exampleKo: "안녕하세요? 저는 민수입니다.", exampleVi: "Xin chào? Tôi là Minsu." },
  { korean: "감사합니다", pronunciation: "감사함니다 (비음화)", vietnamese: "Cảm ơn (trang trọng)", pos: "phrase", level: "TOPIK_1", topic: "Chào hỏi", exampleKo: "도와주셔서 감사합니다.", exampleVi: "Cảm ơn vì đã giúp đỡ tôi." },
  { korean: "죄송합니다", pronunciation: "죄송함니다 (비음화)", vietnamese: "Xin lỗi (trang trọng)", pos: "phrase", level: "TOPIK_1", topic: "Chào hỏi", exampleKo: "늦어서 죄송합니다.", exampleVi: "Xin lỗi vì tôi đến muộn." },
  { korean: "이름", pronunciation: "이름", vietnamese: "Tên", pos: "noun", level: "TOPIK_1", topic: "Giới thiệu", exampleKo: "이름이 무엇입니까?", exampleVi: "Tên của bạn là gì?" },
  { korean: "학생", pronunciation: "학쌩 (경음화)", vietnamese: "Học sinh, sinh viên", pos: "noun", level: "TOPIK_1", topic: "Giới thiệu", exampleKo: "저는 대학교 학생이에요.", exampleVi: "Tôi là sinh viên đại học." },
  { korean: "선생님", pronunciation: "선생님", vietnamese: "Giáo viên", pos: "noun", level: "TOPIK_1", topic: "Giới thiệu", exampleKo: "선생님께서 한국어를 가르쳐요.", exampleVi: "Cô giáo dạy tiếng Hàn." },
  { korean: "회사원", pronunciation: "회사원", vietnamese: "Nhân viên công ty", pos: "noun", level: "TOPIK_1", topic: "Giới thiệu", exampleKo: "우리 형은 회사원입니다.", exampleVi: "Anh trai tôi là nhân viên văn phòng." },
  { korean: "한국어", pronunciation: "한구거 (연음)", vietnamese: "Tiếng Hàn Quốc", pos: "noun", level: "TOPIK_1", topic: "Học tập", exampleKo: "매일 한국어를 공부해요.", exampleVi: "Tôi học tiếng Hàn mỗi ngày." },
  { korean: "베트남", pronunciation: "베트남", vietnamese: "Việt Nam", pos: "noun", level: "TOPIK_1", topic: "Giới thiệu", exampleKo: "저는 베트남에서 왔어요.", exampleVi: "Tôi đến từ Việt Nam." },
  { korean: "친구", pronunciation: "친구", vietnamese: "Bạn bè", pos: "noun", level: "TOPIK_1", topic: "Giới thiệu", exampleKo: "주말에 친구를 만나요.", exampleVi: "Cuối tuần tôi gặp bạn." },
  { korean: "가족", pronunciation: "가족", vietnamese: "Gia đình", pos: "noun", level: "TOPIK_1", topic: "Gia đình", exampleKo: "우리 가족은 네 명이에요.", exampleVi: "Gia đình tôi có bốn người." },
  { korean: "어머니", pronunciation: "어머니", vietnamese: "Mẹ", pos: "noun", level: "TOPIK_1", topic: "Gia đình", exampleKo: "어머니께서 요리를 잘하세요.", exampleVi: "Mẹ tôi nấu ăn rất ngon." },
  { korean: "아버지", pronunciation: "아버지", vietnamese: "Bố, cha", pos: "noun", level: "TOPIK_1", topic: "Gia đình", exampleKo: "아버지는 아침에 운동하세요.", exampleVi: "Bố tôi tập thể dục vào buổi sáng." },
  { korean: "동생", pronunciation: "동생", vietnamese: "Em (em trai / em gái)", pos: "noun", level: "TOPIK_1", topic: "Gia đình", exampleKo: "제 동생은 고등학생이에요.", exampleVi: "Em tôi là học sinh cấp 3." },
  { korean: "학교", pronunciation: "학꾜 (경음화)", vietnamese: "Trường học", pos: "noun", level: "TOPIK_1", topic: "Trường học", exampleKo: "집에서 학교까지 20분 걸려요.", exampleVi: "Từ nhà đến trường mất 20 phút." },
  { korean: "도서관", pronunciation: "도서관", vietnamese: "Thư viện", pos: "noun", level: "TOPIK_1", topic: "Trường học", exampleKo: "도서관에서 책을 읽어요.", exampleVi: "Tôi đọc sách ở thư viện." },
  { korean: "교실", pronunciation: "교실", vietnamese: "Phòng học", pos: "noun", level: "TOPIK_1", topic: "Trường học", exampleKo: "교실에 책상이 많아요.", exampleVi: "Trong phòng học có nhiều bàn." },
  { korean: "책", pronunciation: "책", vietnamese: "Sách", pos: "noun", level: "TOPIK_1", topic: "Học tập", exampleKo: "한국어 책을 샀어요.", exampleVi: "Tôi đã mua sách tiếng Hàn." },
  { korean: "공책", pronunciation: "공책", vietnamese: "Vở ghi chép", pos: "noun", level: "TOPIK_1", topic: "Học tập", exampleKo: "공책에 새 단어를 써요.", exampleVi: "Tôi viết từ mới vào vở." },
  { korean: "사전", pronunciation: "사전", vietnamese: "Từ điển", pos: "noun", level: "TOPIK_1", topic: "Học tập", exampleKo: "모르는 단어는 사전에서 찾아요.", exampleVi: "Từ không biết thì tôi tra trong từ điển." },
  { korean: "숙제", pronunciation: "숙쩨 (경음화)", vietnamese: "Bài tập về nhà", pos: "noun", level: "TOPIK_1", topic: "Học tập", exampleKo: "오늘 숙제가 조금 많아요.", exampleVi: "Hôm nay bài tập về nhà hơi nhiều." },
  { korean: "시험", pronunciation: "시험", vietnamese: "Kỳ thi, bài kiểm tra", pos: "noun", level: "TOPIK_1", topic: "Học tập", exampleKo: "다음 달에 토픽 시험을 봐요.", exampleVi: "Tháng sau tôi thi TOPIK." },
  { korean: "시간", pronunciation: "시간", vietnamese: "Thời gian, tiếng đồng hồ", pos: "noun", level: "TOPIK_1", topic: "Thời gian", exampleKo: "하루에 두 시간 공부해요.", exampleVi: "Mỗi ngày tôi học hai tiếng." },
  { korean: "오늘", pronunciation: "오늘", vietnamese: "Hôm nay", pos: "noun", level: "TOPIK_1", topic: "Thời gian", exampleKo: "오늘 날씨가 아주 좋아요.", exampleVi: "Hôm nay thời tiết rất đẹp." },
  { korean: "내일", pronunciation: "내일", vietnamese: "Ngày mai", pos: "noun", level: "TOPIK_1", topic: "Thời gian", exampleKo: "내일 오전에 회의가 있어요.", exampleVi: "Sáng mai có cuộc họp." },
  { korean: "어제", pronunciation: "어제", vietnamese: "Hôm qua", pos: "noun", level: "TOPIK_1", topic: "Thời gian", exampleKo: "어제 영화를 봤어요.", exampleVi: "Hôm qua tôi đã xem phim." },
  { korean: "아침", pronunciation: "아침", vietnamese: "Buổi sáng, bữa sáng", pos: "noun", level: "TOPIK_1", topic: "Thời gian", exampleKo: "아침에 커피를 마셔요.", exampleVi: "Buổi sáng tôi uống cà phê." },
  { korean: "점심", pronunciation: "점심", vietnamese: "Buổi trưa, bữa trưa", pos: "noun", level: "TOPIK_1", topic: "Ăn uống", exampleKo: "점심에 비빔밥을 먹었어요.", exampleVi: "Bữa trưa tôi đã ăn cơm trộn." },
  { korean: "저녁", pronunciation: "저녁", vietnamese: "Buổi tối, bữa tối", pos: "noun", level: "TOPIK_1", topic: "Ăn uống", exampleKo: "저녁에 가족과 밥을 먹어요.", exampleVi: "Buổi tối tôi ăn cơm cùng gia đình." },
  { korean: "주말", pronunciation: "주말", vietnamese: "Cuối tuần", pos: "noun", level: "TOPIK_1", topic: "Thời gian", exampleKo: "주말에 보통 집에서 쉬어요.", exampleVi: "Cuối tuần tôi thường nghỉ ngơi ở nhà." },
  { korean: "식당", pronunciation: "식땅 (경음화)", vietnamese: "Nhà hàng, quán ăn", pos: "noun", level: "TOPIK_1", topic: "Ăn uống", exampleKo: "이 식당 음식이 정말 맛있어요.", exampleVi: "Đồ ăn ở quán này thực sự rất ngon." },
  { korean: "음식", pronunciation: "음식", vietnamese: "Thức ăn, món ăn", pos: "noun", level: "TOPIK_1", topic: "Ăn uống", exampleKo: "저는 매운 음식을 좋아해요.", exampleVi: "Tôi thích đồ ăn cay." },
  { korean: "물", pronunciation: "물", vietnamese: "Nước", pos: "noun", level: "TOPIK_1", topic: "Ăn uống", exampleKo: "물 한 잔 주세요.", exampleVi: "Cho tôi một cốc nước." },
  { korean: "커피", pronunciation: "커피", vietnamese: "Cà phê", pos: "noun", level: "TOPIK_1", topic: "Ăn uống", exampleKo: "카페에서 아이스 커피를 마셔요.", exampleVi: "Tôi uống cà phê đá ở quán." },
  { korean: "과일", pronunciation: "과일", vietnamese: "Hoa quả, trái cây", pos: "noun", level: "TOPIK_1", topic: "Mua sắm", exampleKo: "시장에서 신선한 과일을 샀어요.", exampleVi: "Tôi đã mua hoa quả tươi ở chợ." },
  { korean: "가게", pronunciation: "가게", vietnamese: "Cửa hàng, tiệm", pos: "noun", level: "TOPIK_1", topic: "Mua sắm", exampleKo: "집 앞에 작은 가게가 있어요.", exampleVi: "Trước nhà có một cửa hàng nhỏ." },
  { korean: "가격", pronunciation: "가격", vietnamese: "Giá cả", pos: "noun", level: "TOPIK_1", topic: "Mua sắm", exampleKo: "이 옷은 가격이 비싸지 않아요.", exampleVi: "Cái áo này giá không đắt." },
  { korean: "돈", pronunciation: "돈", vietnamese: "Tiền", pos: "noun", level: "TOPIK_1", topic: "Mua sắm", exampleKo: "여행을 가려고 돈을 모아요.", exampleVi: "Tôi tiết kiệm tiền để đi du lịch." },
  { korean: "지하철", pronunciation: "지하철", vietnamese: "Tàu điện ngầm", pos: "noun", level: "TOPIK_1", topic: "Giao thông", exampleKo: "출근할 때 지하철을 타요.", exampleVi: "Khi đi làm tôi đi tàu điện ngầm." },
  { korean: "버스", pronunciation: "버스", vietnamese: "Xe buýt", pos: "noun", level: "TOPIK_1", topic: "Giao thông", exampleKo: "버스 정류장이 어디예요?", exampleVi: "Trạm xe buýt ở đâu vậy?" },
  { korean: "공항", pronunciation: "공항", vietnamese: "Sân bay", pos: "noun", level: "TOPIK_1", topic: "Giao thông", exampleKo: "친구를 만나러 공항에 가요.", exampleVi: "Tôi ra sân bay để đón bạn." },
  { korean: "병원", pronunciation: "병원", vietnamese: "Bệnh viện", pos: "noun", level: "TOPIK_1", topic: "Sức khỏe", exampleKo: "감기에 걸려서 병원에 갔어요.", exampleVi: "Tôi bị cảm nên đã đi bệnh viện." },
  { korean: "약국", pronunciation: "약꾹 (경음화)", vietnamese: "Hiệu thuốc", pos: "noun", level: "TOPIK_1", topic: "Sức khỏe", exampleKo: "약국에서 두통약을 샀어요.", exampleVi: "Tôi đã mua thuốc đau đầu ở hiệu thuốc." },
  { korean: "날씨", pronunciation: "날씨", vietnamese: "Thời tiết", pos: "noun", level: "TOPIK_1", topic: "Thời tiết", exampleKo: "가을에는 날씨가 시원해요.", exampleVi: "Mùa thu thời tiết mát mẻ." },
  { korean: "가다", pronunciation: "가다", vietnamese: "Đi", pos: "verb", level: "TOPIK_1", topic: "Động từ cơ bản", exampleKo: "내일 부산에 갈 거예요.", exampleVi: "Ngày mai tôi sẽ đi Busan." },
  { korean: "오다", pronunciation: "오다", vietnamese: "Đến", pos: "verb", level: "TOPIK_1", topic: "Động từ cơ bản", exampleKo: "비가 많이 오고 있어요.", exampleVi: "Trời đang mưa rất to." },
  { korean: "먹다", pronunciation: "먹따 (경음화)", vietnamese: "Ăn", pos: "verb", level: "TOPIK_1", topic: "Động từ cơ bản", exampleKo: "아침을 꼭 먹어야 해요.", exampleVi: "Nhất định phải ăn sáng." },
  { korean: "마시다", pronunciation: "마시다", vietnamese: "Uống", pos: "verb", level: "TOPIK_1", topic: "Động từ cơ bản", exampleKo: "따뜻한 차를 마시고 싶어요.", exampleVi: "Tôi muốn uống trà ấm." },
  { korean: "보다", pronunciation: "보다", vietnamese: "Xem, nhìn", pos: "verb", level: "TOPIK_1", topic: "Động từ cơ bản", exampleKo: "한국 드라마를 자주 봐요.", exampleVi: "Tôi thường xuyên xem phim truyền hình Hàn Quốc." },
  { korean: "읽다", pronunciation: "익따 (겹받침)", vietnamese: "Đọc", pos: "verb", level: "TOPIK_1", topic: "Động từ cơ bản", exampleKo: "자기 전에 책을 10분 읽어요.", exampleVi: "Trước khi ngủ tôi đọc sách 10 phút." },
  { korean: "쓰다", pronunciation: "쓰다", vietnamese: "Viết; dùng; đắng", pos: "verb", level: "TOPIK_1", topic: "Động từ cơ bản", exampleKo: "매일 한국어로 일기를 써요.", exampleVi: "Mỗi ngày tôi viết nhật ký bằng tiếng Hàn." },
  { korean: "듣다", pronunciation: "듣따 (ㄷ불규칙)", vietnamese: "Nghe", pos: "verb", level: "TOPIK_1", topic: "Động từ cơ bản", exampleKo: "음악을 들으면서 산책해요.", exampleVi: "Tôi vừa nghe nhạc vừa đi dạo." },
  { korean: "말하다", pronunciation: "말하다", vietnamese: "Nói", pos: "verb", level: "TOPIK_1", topic: "Động từ cơ bản", exampleKo: "천천히 말해 주세요.", exampleVi: "Xin hãy nói chậm một chút." },
  { korean: "공부하다", pronunciation: "공부하다", vietnamese: "Học tập", pos: "verb", level: "TOPIK_1", topic: "Học tập", exampleKo: "토픽 3급을 목표로 공부해요.", exampleVi: "Tôi học với mục tiêu đạt TOPIK 3." },
  { korean: "일하다", pronunciation: "일하다", vietnamese: "Làm việc", pos: "verb", level: "TOPIK_1", topic: "Công việc", exampleKo: "오전 9시부터 6시까지 일해요.", exampleVi: "Tôi làm việc từ 9 giờ sáng đến 6 giờ chiều." },
  { korean: "사다", pronunciation: "사다", vietnamese: "Mua", pos: "verb", level: "TOPIK_1", topic: "Mua sắm", exampleKo: "선물을 사러 백화점에 갔어요.", exampleVi: "Tôi đã đến trung tâm thương mại để mua quà." },
  { korean: "만나다", pronunciation: "만나다", vietnamese: "Gặp gỡ", pos: "verb", level: "TOPIK_1", topic: "Giao tiếp", exampleKo: "오랜만에 친구를 만났어요.", exampleVi: "Lâu rồi tôi mới gặp bạn." },
  { korean: "좋다", pronunciation: "조타 (거센소리)", vietnamese: "Tốt, thích", pos: "adj", level: "TOPIK_1", topic: "Tính từ cơ bản", exampleKo: "이 공원은 조용해서 좋아요.", exampleVi: "Công viên này yên tĩnh nên tôi rất thích." },
  { korean: "많다", pronunciation: "만타 (거센소리)", vietnamese: "Nhiều", pos: "adj", level: "TOPIK_1", topic: "Tính từ cơ bản", exampleKo: "주말에는 사람이 많아요.", exampleVi: "Cuối tuần có rất đông người." },
  { korean: "크다", pronunciation: "크다", vietnamese: "To, lớn", pos: "adj", level: "TOPIK_1", topic: "Tính từ cơ bản", exampleKo: "우리 집 근처에 큰 마트가 있어요.", exampleVi: "Gần nhà tôi có một siêu thị lớn." },
  { korean: "작다", pronunciation: "작따 (경음화)", vietnamese: "Nhỏ, bé", pos: "adj", level: "TOPIK_1", topic: "Tính từ cơ bản", exampleKo: "이 신발은 저한테 조금 작아요.", exampleVi: "Đôi giày này hơi nhỏ so với tôi." },
  { korean: "맛있다", pronunciation: "마싣따 (연음)", vietnamese: "Ngon", pos: "adj", level: "TOPIK_1", topic: "Ăn uống", exampleKo: "김치찌개가 정말 맛있어요.", exampleVi: "Canh kim chi thực sự rất ngon." },
  { korean: "바쁘다", pronunciation: "바쁘다 (ㅡ불규칙)", vietnamese: "Bận rộn", pos: "adj", level: "TOPIK_1", topic: "Đời sống", exampleKo: "이번 주는 회사 일이 바빠요.", exampleVi: "Tuần này việc công ty khá bận." },
  { korean: "어렵다", pronunciation: "어렵따 (ㅂ불규칙)", vietnamese: "Khó", pos: "adj", level: "TOPIK_1", topic: "Học tập", exampleKo: "한국어 발음이 처음에는 어려워요.", exampleVi: "Phát âm tiếng Hàn lúc đầu hơi khó." },
  { korean: "쉽다", pronunciation: "쉽따 (ㅂ불규칙)", vietnamese: "Dễ", pos: "adj", level: "TOPIK_1", topic: "Học tập", exampleKo: "자주 연습하면 쉬워져요.", exampleVi: "Nếu luyện tập thường xuyên thì sẽ trở nên dễ hơn." },
  { korean: "가깝다", pronunciation: "가깝따 (ㅂ불규칙)", vietnamese: "Gần", pos: "adj", level: "TOPIK_1", topic: "Địa điểm", exampleKo: "지하철역이 집에서 가까워요.", exampleVi: "Ga tàu điện ngầm gần nhà tôi." },
  { korean: "멀다", pronunciation: "멀다 (ㄹ탈락)", vietnamese: "Xa", pos: "adj", level: "TOPIK_1", topic: "Địa điểm", exampleKo: "회사가 멀어서 일찍 출발해요.", exampleVi: "Công ty xa nên tôi xuất phát sớm." },
  { korean: "재미있다", pronunciation: "재미읻따", vietnamese: "Thú vị, hay", pos: "adj", level: "TOPIK_1", topic: "Giải trí", exampleKo: "한국어 공부가 점점 재미있어요.", exampleVi: "Việc học tiếng Hàn ngày càng thú vị." },
  { korean: "편하다", pronunciation: "편하다", vietnamese: "Thoải mái, tiện lợi", pos: "adj", level: "TOPIK_1", topic: "Đời sống", exampleKo: "이 의자는 앉기에 편해요.", exampleVi: "Cái ghế này ngồi rất thoải mái." },
  { korean: "깨끗하다", pronunciation: "깨끄타다", vietnamese: "Sạch sẽ", pos: "adj", level: "TOPIK_1", topic: "Đời sống", exampleKo: "방이 아주 깨끗하네요.", exampleVi: "Căn phòng sạch sẽ quá nhỉ." },

  // === TOPIK 2 (Phase 2: Days 61-120) ===
  { korean: "약속", pronunciation: "약쏙 (경음화)", vietnamese: "Cuộc hẹn, lời hứa", pos: "noun", level: "TOPIK_2", topic: "Giao tiếp", exampleKo: "금요일 저녁에 친구와 약속이 있어요.", exampleVi: "Tối thứ Sáu tôi có hẹn với bạn." },
  { korean: "경험", pronunciation: "경험", vietnamese: "Kinh nghiệm, trải nghiệm", pos: "noun", level: "TOPIK_2", topic: "Đời sống", exampleKo: "한국에서 혼자 여행한 경험이 있어요.", exampleVi: "Tôi có kinh nghiệm đi du lịch một mình ở Hàn Quốc." },
  { korean: "계획", pronunciation: "계훽", vietnamese: "Kế hoạch", pos: "noun", level: "TOPIK_2", topic: "Kế hoạch", exampleKo: "이번 방학 계획을 세웠어요.", exampleVi: "Tôi đã lập kế hoạch cho kỳ nghỉ này." },
  { korean: "준비하다", pronunciation: "준비하다", vietnamese: "Chuẩn bị", pos: "verb", level: "TOPIK_2", topic: "Kế hoạch", exampleKo: "6개월 동안 토픽 시험을 준비해요.", exampleVi: "Tôi chuẩn bị cho kỳ thi TOPIK trong 6 tháng." },
  { korean: "예약하다", pronunciation: "예야카다", vietnamese: "Đặt trước (vé, bàn, phòng)", pos: "verb", level: "TOPIK_2", topic: "Du lịch", exampleKo: "호텔 방을 미리 예약했어요.", exampleVi: "Tôi đã đặt trước phòng khách sạn." },
  { korean: "취소하다", pronunciation: "취소하다", vietnamese: "Hủy bỏ", pos: "verb", level: "TOPIK_2", topic: "Giao tiếp", exampleKo: "갑자기 일이 생겨서 약속을 취소했어요.", exampleVi: "Đột nhiên có việc nên tôi đã hủy hẹn." },
  { korean: "연락하다", pronunciation: "열라카다 (유음화)", vietnamese: "Liên lạc", pos: "verb", level: "TOPIK_2", topic: "Giao tiếp", exampleKo: "도착하면 바로 연락해 주세요.", exampleVi: "Khi nào đến nơi hãy liên lạc ngay nhé." },
  { korean: "설명하다", pronunciation: "설명하다", vietnamese: "Giải thích", pos: "verb", level: "TOPIK_2", topic: "Học tập", exampleKo: "선생님께서 문법을 쉽게 설명해 주셨어요.", exampleVi: "Cô giáo đã giải thích ngữ pháp rất dễ hiểu." },
  { korean: "이해하다", pronunciation: "이해하다", vietnamese: "Hiểu", pos: "verb", level: "TOPIK_2", topic: "Học tập", exampleKo: "두 번 들으니까 내용을 이해했어요.", exampleVi: "Nghe hai lần nên tôi đã hiểu nội dung." },
  { korean: "기억하다", pronunciation: "기어카다", vietnamese: "Ghi nhớ, nhớ", pos: "verb", level: "TOPIK_2", topic: "Học tập", exampleKo: "새 단어를 오래 기억하려면 복습해야 해요.", exampleVi: "Muốn nhớ từ mới lâu thì phải ôn tập." },
  { korean: "잊어버리다", pronunciation: "이저버리다", vietnamese: "Quên mất", pos: "verb", level: "TOPIK_2", topic: "Đời sống", exampleKo: "우산을 지하철에 놓고 잊어버렸어요.", exampleVi: "Tôi để quên ô trên tàu điện ngầm mất rồi." },
  { korean: "결정하다", pronunciation: "결쩡하다", vietnamese: "Quyết định", pos: "verb", level: "TOPIK_2", topic: "Công việc", exampleKo: "어디로 여행할지 아직 결정하지 못했어요.", exampleVi: "Tôi vẫn chưa quyết định được sẽ du lịch ở đâu." },
  { korean: "선택하다", pronunciation: "선태카다", vietnamese: "Lựa chọn", pos: "verb", level: "TOPIK_2", topic: "Đời sống", exampleKo: "자신에게 맞는 공부 방법을 선택하세요.", exampleVi: "Hãy chọn phương pháp học phù hợp với bản thân." },
  { korean: "노력하다", pronunciation: "노려카다", vietnamese: "Nỗ lực, cố gắng", pos: "verb", level: "TOPIK_2", topic: "Học tập", exampleKo: "꾸준히 노력하면 꼭 합격할 거예요.", exampleVi: "Nếu nỗ lực đều đặn chắc chắn sẽ đỗ." },
  { korean: "합격하다", pronunciation: "합껴카다", vietnamese: "Thi đỗ, trúng tuyển", pos: "verb", level: "TOPIK_2", topic: "Học tập", exampleKo: "이번 시험에 합격해서 정말 기뻐요.", exampleVi: "Đỗ kỳ thi lần này tôi thực sự rất vui." },
  { korean: "습관", pronunciation: "습꽌 (경음화)", vietnamese: "Thói quen", pos: "noun", level: "TOPIK_2", topic: "Sức khỏe", exampleKo: "매일 아침 운동하는 습관을 들였어요.", exampleVi: "Tôi đã tạo thói quen tập thể dục mỗi sáng." },
  { korean: "건강", pronunciation: "건강", vietnamese: "Sức khỏe", pos: "noun", level: "TOPIK_2", topic: "Sức khỏe", exampleKo: "건강을 위해 채소를 많이 먹어요.", exampleVi: "Tôi ăn nhiều rau vì sức khỏe." },
  { korean: "스트레스", pronunciation: "스트레스", vietnamese: "Căng thẳng, stress", pos: "noun", level: "TOPIK_2", topic: "Sức khỏe", exampleKo: "운동을 하면 스트레스가 풀려요.", exampleVi: "Tập thể dục giúp giải tỏa căng thẳng." },
  { korean: "문화", pronunciation: "문화", vietnamese: "Văn hóa", pos: "noun", level: "TOPIK_2", topic: "Văn hóa", exampleKo: "한국 문화에 관심이 많아요.", exampleVi: "Tôi rất quan tâm đến văn hóa Hàn Quốc." },
  { korean: "분위기", pronunciation: "분위기", vietnamese: "Bầu không khí", pos: "noun", level: "TOPIK_2", topic: "Đời sống", exampleKo: "이 카페는 분위기가 조용하고 따뜻해요.", exampleVi: "Quán cà phê này không khí yên tĩnh và ấm cúng." },
  { korean: "교통", pronunciation: "교통", vietnamese: "Giao thông", pos: "noun", level: "TOPIK_2", topic: "Giao thông", exampleKo: "서울은 대중교통이 아주 편리해요.", exampleVi: "Giao thông công cộng ở Seoul rất tiện lợi." },
  { korean: "환승하다", pronunciation: "환승하다", vietnamese: "Chuyển tuyến (xe buýt/tàu)", pos: "verb", level: "TOPIK_2", topic: "Giao thông", exampleKo: "시청역에서 2호선으로 환승하세요.", exampleVi: "Hãy chuyển sang tuyến số 2 ở ga Tòa thị chính." },
  { korean: "길", pronunciation: "길", vietnamese: "Con đường, lối đi", pos: "noun", level: "TOPIK_2", topic: "Giao thông", exampleKo: "출근 시간에는 길이 많이 막혀요.", exampleVi: "Giờ đi làm đường rất hay bị tắc." },
  { korean: "안내", pronunciation: "안내", vietnamese: "Hướng dẫn, thông báo", pos: "noun", level: "TOPIK_2", topic: "Thông báo", exampleKo: "박물관 입구에서 안내를 받았어요.", exampleVi: "Tôi đã nhận hướng dẫn ở cổng bảo tàng." },
  { korean: "신청하다", pronunciation: "신청하다", vietnamese: "Đăng ký (khóa học, thi)", pos: "verb", level: "TOPIK_2", topic: "Thủ tục", exampleKo: "인터넷으로 토픽 시험을 신청했어요.", exampleVi: "Tôi đã đăng ký thi TOPIK qua mạng." },
  { korean: "참석하다", pronunciation: "참서카다", vietnamese: "Tham dự", pos: "verb", level: "TOPIK_2", topic: "Công việc", exampleKo: "중요한 회의라서 꼭 참석해야 해요.", exampleVi: "Vì là cuộc họp quan trọng nên nhất định phải tham dự." },
  { korean: "교환하다", pronunciation: "교환하다", vietnamese: "Đổi (hàng, tiền)", pos: "verb", level: "TOPIK_2", topic: "Mua sắm", exampleKo: "사이즈가 안 맞아서 새 것으로 교환했어요.", exampleVi: "Không vừa size nên tôi đã đổi sang cái mới." },
  { korean: "환불하다", pronunciation: "환불하다", vietnamese: "Hoàn tiền", pos: "verb", level: "TOPIK_2", topic: "Mua sắm", exampleKo: "영수증이 있어야 환불할 수 있어요.", exampleVi: "Phải có hóa đơn mới được hoàn tiền." },
  { korean: "할인", pronunciation: "하린 (연음)", vietnamese: "Giảm giá", pos: "noun", level: "TOPIK_2", topic: "Mua sắm", exampleKo: "이번 주말까지 30% 할인 행사를 해요.", exampleVi: "Đến hết cuối tuần này có chương trình giảm giá 30%." },
  { korean: "복잡하다", pronunciation: "복짜파다", vietnamese: "Phức tạp, đông đúc", pos: "adj", level: "TOPIK_2", topic: "Đời sống", exampleKo: "명동 거리는 주말에 아주 복잡해요.", exampleVi: "Phố Myeongdong cuối tuần rất đông đúc." },
  { korean: "편리하다", pronunciation: "펼리하다 (유음화)", vietnamese: "Tiện lợi", pos: "adj", level: "TOPIK_2", topic: "Đời sống", exampleKo: "모바일 앱으로 공부하면 편리해요.", exampleVi: "Học qua ứng dụng di động rất tiện lợi." },
  { korean: "중요하다", pronunciation: "중요하다", vietnamese: "Quan trọng", pos: "adj", level: "TOPIK_2", topic: "Học tập", exampleKo: "기초 문법을 정확히 아는 것이 중요해요.", exampleVi: "Hiểu chính xác ngữ pháp cơ bản rất quan trọng." },
  { korean: "필요하다", pronunciation: "피료하다", vietnamese: "Cần thiết", pos: "adj", level: "TOPIK_2", topic: "Đời sống", exampleKo: "여행할 때 여권이 꼭 필요해요.", exampleVi: "Khi đi du lịch nhất định phải cần hộ chiếu." },
  { korean: "익숙하다", pronunciation: "익쑤카다", vietnamese: "Quen thuộc", pos: "adj", level: "TOPIK_2", topic: "Đời sống", exampleKo: "이제 한국 생활에 많이 익숙해졌어요.", exampleVi: "Bây giờ tôi đã quen nhiều với cuộc sống ở Hàn." },
  { korean: "부족하다", pronunciation: "부조카다", vietnamese: "Thiếu, chưa đủ", pos: "adj", level: "TOPIK_2", topic: "Học tập", exampleKo: "아직 어휘력이 조금 부족해요.", exampleVi: "Vốn từ vựng của tôi vẫn còn hơi thiếu." },
  { korean: "다양하다", pronunciation: "다양하다", vietnamese: "Đa dạng", pos: "adj", level: "TOPIK_2", topic: "Xã hội", exampleKo: "이 시장에서는 다양한 음식을 맛볼 수 있어요.", exampleVi: "Ở khu chợ này có thể thưởng thức nhiều món ăn đa dạng." },

  // === TOPIK 3 (Phase 3: Days 121-180) ===
  { korean: "조사하다", pronunciation: "조사하다", vietnamese: "Điều tra, khảo sát", pos: "verb", level: "TOPIK_3", topic: "Viết biểu đồ (Câu 53)", exampleKo: "성인 500명을 대상으로 설문 조사를 실시했다.", exampleVi: "Đã tiến hành khảo sát đối với 500 người trưởng thành." },
  { korean: "증가하다", pronunciation: "증가하다", vietnamese: "Tăng lên", pos: "verb", level: "TOPIK_3", topic: "Viết biểu đồ (Câu 53)", exampleKo: "온라인 쇼핑 이용자가 꾸준히 증가하였다.", exampleVi: "Số người dùng mua sắm trực tuyến đã tăng đều đặn." },
  { korean: "감소하다", pronunciation: "감소하다", vietnamese: "Giảm xuống", pos: "verb", level: "TOPIK_3", topic: "Viết biểu đồ (Câu 53)", exampleKo: "종이 신문을 읽는 비율이 크게 감소했다.", exampleVi: "Tỷ lệ đọc báo giấy đã giảm mạnh." },
  { korean: "차지하다", pronunciation: "차지하다", vietnamese: "Chiếm (tỷ lệ, vị trí)", pos: "verb", level: "TOPIK_3", topic: "Viết biểu đồ (Câu 53)", exampleKo: "20대가 전체 응답자의 45%를 차지했다.", exampleVi: "Nhóm tuổi 20 chiếm 45% tổng số người trả lời." },
  { korean: "원인", pronunciation: "원인", vietnamese: "Nguyên nhân", pos: "noun", level: "TOPIK_3", topic: "Nghị luận & Biểu đồ", exampleKo: "이러한 변화의 가장 큰 원인은 스마트폰 보급이다.", exampleVi: "Nguyên nhân lớn nhất của sự thay đổi này là sự phổ biến của smartphone." },
  { korean: "결과", pronunciation: "결과", vietnamese: "Kết quả", pos: "noun", level: "TOPIK_3", topic: "Nghị luận & Biểu đồ", exampleKo: "조사 결과, 응답자의 70%가 찬성했다.", exampleVi: "Theo kết quả khảo sát, 70% người trả lời đồng ý." },
  { korean: "비율", pronunciation: "비율", vietnamese: "Tỷ lệ", pos: "noun", level: "TOPIK_3", topic: "Viết biểu đồ (Câu 53)", exampleKo: "재택근무를 선호하는 비율이 높아졌다.", exampleVi: "Tỷ lệ ưa chuộng làm việc từ xa đã tăng cao." },
  { korean: "영향", pronunciation: "영향", vietnamese: "Ảnh hưởng", pos: "noun", level: "TOPIK_3", topic: "Xã hội", exampleKo: "수면 부족은 집중력에 나쁜 영향을 미친다.", exampleVi: "Thiếu ngủ gây ảnh hưởng xấu đến khả năng tập trung." },
  { korean: "해결하다", pronunciation: "해겨라다", vietnamese: "Giải quyết", pos: "verb", level: "TOPIK_3", topic: "Xã hội", exampleKo: "환경 문제를 해결하기 위해 함께 노력해야 한다.", exampleVi: "Cần cùng nỗ lực để giải quyết vấn đề môi trường." },
  { korean: "발생하다", pronunciation: "발쌩하다", vietnamese: "Phát sinh, xảy ra", pos: "verb", level: "TOPIK_3", topic: "Xã hội", exampleKo: "부주의로 인해 안전사고가 자주 발생한다.", exampleVi: "Tai nạn an toàn thường xảy ra do bất cẩn." },
  { korean: "유지하다", pronunciation: "유지하다", vietnamese: "Duy trì", pos: "verb", level: "TOPIK_3", topic: "Đời sống", exampleKo: "규칙적인 생활을 유지하는 것이 좋다.", exampleVi: "Duy trì lối sống điều độ là điều tốt." },
  { korean: "향상되다", pronunciation: "향상되다", vietnamese: "Được nâng cao, cải thiện", pos: "verb", level: "TOPIK_3", topic: "Học tập", exampleKo: "매일 듣기 연습을 해서 실력이 크게 향상되었다.", exampleVi: "Nhờ luyện nghe mỗi ngày mà trình độ đã cải thiện rõ rệt." },
  { korean: "효과적", pronunciation: "효과적", vietnamese: "Có hiệu quả", pos: "noun", level: "TOPIK_3", topic: "Học tập", exampleKo: "반복 학습은 기억력을 높이는 데 효과적이다.", exampleVi: "Học lặp lại rất hiệu quả trong việc tăng trí nhớ." },
  { korean: "장점", pronunciation: "장쩜 (경음화)", vietnamese: "Ưu điểm", pos: "noun", level: "TOPIK_3", topic: "Nghị luận", exampleKo: "온라인 강의는 시간에 구애받지 않는 장점이 있다.", exampleVi: "Học trực tuyến có ưu điểm là không bị ràng buộc thời gian." },
  { korean: "단점", pronunciation: "단쩜 (경음화)", vietnamese: "Nhược điểm", pos: "noun", level: "TOPIK_3", topic: "Nghị luận", exampleKo: "집중력이 떨어질 수 있다는 단점도 존재한다.", exampleVi: "Cũng tồn tại nhược điểm là dễ bị giảm tập trung." },
  { korean: "경향", pronunciation: "경향", vietnamese: "Xu hướng, khuynh hướng", pos: "noun", level: "TOPIK_3", topic: "Viết biểu đồ (Câu 53)", exampleKo: "최근 1인 가구가 늘어나는 경향이 뚜렷하다.", exampleVi: "Gần đây xu hướng hộ gia đình 1 người tăng lên rất rõ rệt." },
  { korean: "전망하다", pronunciation: "전망하다", vietnamese: "Dự báo, triển vọng", pos: "verb", level: "TOPIK_3", topic: "Viết biểu đồ (Câu 53)", exampleKo: "앞으로도 이 시장은 계속 성장할 것으로 전망된다.", exampleVi: "Dự báo thị trường này sẽ tiếp tục tăng trưởng trong tương lai." },
  { korean: "제공하다", pronunciation: "제공하다", vietnamese: "Cung cấp", pos: "verb", level: "TOPIK_3", topic: "Công nghệ", exampleKo: "도서관은 시민들에게 무료 학습 공간을 제공한다.", exampleVi: "Thư viện cung cấp không gian học miễn phí cho người dân." },
  { korean: "활용하다", pronunciation: "화룡하다", vietnamese: "Tận dụng, ứng dụng", pos: "verb", level: "TOPIK_3", topic: "Công nghệ", exampleKo: "자투리 시간을 활용해 단어를 암기한다.", exampleVi: "Tận dụng thời gian rảnh ngắn ngủi để học thuộc từ vựng." },
  { korean: "비교하다", pronunciation: "비교하다", vietnamese: "So sánh", pos: "verb", level: "TOPIK_3", topic: "Nghị luận", exampleKo: "작년과 비교하면 매출이 두 배로 늘었다.", exampleVi: "So với năm ngoái thì doanh thu đã tăng gấp đôi." },
  { korean: "요구하다", pronunciation: "요구하다", vietnamese: "Yêu cầu, đòi hỏi", pos: "verb", level: "TOPIK_3", topic: "Công việc", exampleKo: "현대 사회는 창의적인 문제 해결 능력을 요구한다.", exampleVi: "Xã hội hiện đại đòi hỏi năng lực giải quyết vấn đề sáng tạo." },
  { korean: "극복하다", pronunciation: "극뽀카다", vietnamese: "Vượt qua, khắc phục", pos: "verb", level: "TOPIK_3", topic: "Đời sống", exampleKo: "어려움을 극복하고 마침내 목표를 이루었다.", exampleVi: "Đã vượt qua khó khăn và cuối cùng đạt được mục tiêu." },
  { korean: "관심", pronunciation: "관심", vietnamese: "Sự quan tâm", pos: "noun", level: "TOPIK_3", topic: "Xã hội", exampleKo: "친환경 제품에 대한 소비자의 관심이 높아지고 있다.", exampleVi: "Sự quan tâm của người tiêu dùng đối với sản phẩm thân thiện môi trường đang tăng." },
  { korean: "부담", pronunciation: "부담", vietnamese: "Gánh nặng, áp lực", pos: "noun", level: "TOPIK_3", topic: "Xã hội", exampleKo: "경제적 부담을 줄이기 위한 지원 정책이 필요하다.", exampleVi: "Cần chính sách hỗ trợ để giảm bớt gánh nặng kinh tế." },
  { korean: "기회", pronunciation: "기회", vietnamese: "Cơ hội", pos: "noun", level: "TOPIK_3", topic: "Công việc", exampleKo: "한국어를 잘하면 더 많은 취업 기회를 얻을 수 있다.", exampleVi: "Nếu giỏi tiếng Hàn có thể có thêm nhiều cơ hội việc làm." },
  { korean: "태도", pronunciation: "태도", vietnamese: "Thái độ", pos: "noun", level: "TOPIK_3", topic: "Xã hội", exampleKo: "긍정적인 태도로 공부하면 포기하지 않게 된다.", exampleVi: "Học với thái độ tích cực sẽ không dễ bỏ cuộc." },
  { korean: "집중하다", pronunciation: "집쭝하다", vietnamese: "Tập trung", pos: "verb", level: "TOPIK_3", topic: "Học tập", exampleKo: "시험 시간에는 문제에만 집중해야 한다.", exampleVi: "Trong giờ thi phải chỉ tập trung vào đề bài." },
  { korean: "적응하다", pronunciation: "저긍하다", vietnamese: "Thích nghi", pos: "verb", level: "TOPIK_3", topic: "Đời sống", exampleKo: "새로운 환경에 빠르게 적응하는 편이다.", exampleVi: "Tôi thuộc kiểu thích nghi nhanh với môi trường mới." },
  { korean: "표현하다", pronunciation: "표현하다", vietnamese: "Biểu đạt, thể hiện", pos: "verb", level: "TOPIK_3", topic: "Giao tiếp", exampleKo: "자신의 생각을 논리적으로 표현하는 연습을 한다.", exampleVi: "Luyện tập cách biểu đạt suy nghĩ của bản thân một cách logic." },
  { korean: "확인하다", pronunciation: "화긴하다", vietnamese: "Xác nhận, kiểm tra", pos: "verb", level: "TOPIK_3", topic: "Thủ tục", exampleKo: "제출하기 전에 맞춤법을 반드시 확인하십시오.", exampleVi: "Trước khi nộp bài hãy nhất định kiểm tra lỗi chính tả." },
];

const vietnameseOverrides: Record<string, string> = {
  팔십: "tám mươi (Hán-Hàn)",
  찌개: "canh hầm đặc (jjigae)",
  시설: "công trình, trang thiết bị, cơ sở vật chất",
  전문: "chuyên môn, chuyên trách",
  맨: "(trên, trong, ngoài, cuối...) cùng, (trước) nhất, đầu tiên",
  그다지: "(không)... lắm, (không)... đến nỗi, (không)... đến mức",
  서른: "ba mươi (thuần Hàn)",
  삼십: "ba mươi (Hán-Hàn)",
  예순: "sáu mươi (thuần Hàn)",
  육십: "sáu mươi (Hán-Hàn)",
  일흔: "bảy mươi (thuần Hàn)",
  칠십: "bảy mươi (Hán-Hàn)",
  어떤: "nào, như thế nào (định từ + danh từ)",
  어떻다: "như thế nào (tính từ)",
  저거: "cái kia (khẩu ngữ)",
  저것: "cái kia, cái nọ",
  오랜만: "lâu rồi mới gặp lại (dạng gọn)",
  오래간만: "lâu rồi mới gặp lại",
  주변: "xung quanh, khu vực lân cận",
  주위: "xung quanh, môi trường xung quanh",
};

const translations: Record<string, [string, string]> = {
  맑다: ["바닥이 보일 정도로 바닷물이 맑았다.", "Nước biển trong đến mức nhìn thấy cả đáy."],
  안녕: ["지수야, 안녕?", "Chào Jisu!"],
  한국: ["저는 한국에 살아요.", "Tôi sống ở Hàn Quốc."],
  한강: ["주말에 친구와 한강 공원에서 산책해요.", "Cuối tuần tôi đi dạo ở công viên sông Hàn cùng bạn."],
  크리스마스: ["크리스마스에 가족과 함께 저녁을 먹어요.", "Vào lễ Giáng sinh tôi ăn tối cùng gia đình."],
  영국: ["제 친구는 영국에서 왔어요.", "Bạn tôi đến từ nước Anh."],
  러시아: ["러시아는 겨울에 눈이 많이 와요.", "Nước Nga có rất nhiều tuyết vào mùa đông."],
  남대문: ["주말에 남대문 시장에서 선물을 샀어요.", "Cuối tuần tôi đã mua quà ở chợ Namdaemun."],
  독일: ["언니는 독일에서 유학하고 있어요.", "Chị gái tôi đang du học ở Đức."],
  미국: ["내년에 미국으로 출장을 갈 거예요.", "Năm sau tôi sẽ đi công tác sang Mỹ."],
  환자: ["병실에는 환자들이 창가의 침대에 누워 있었다.", "Trong phòng bệnh, các bệnh nhân đang nằm trên những chiếc giường cạnh cửa sổ."],
  똑바로: ["아기는 백일이 지나면 고개를 어느 정도 똑바로 들 수 있게 된다.", "Sau khi được một trăm ngày tuổi, em bé đã có thể tự ngẩng thẳng đầu được phần nào."],
  부산: ["이번 여름휴가에 부산 바다에 가고 싶어요.", "Kỳ nghỉ hè này tôi muốn đi biển Busan."],
  인천: ["인천 공항에서 비행기를 탔어요.", "Tôi đã lên máy bay ở sân bay Incheon."],
  일본: ["지난달에 친구들과 일본 여행을 다녀왔어요.", "Tháng trước tôi đã đi du lịch Nhật Bản cùng bạn bè."],
  제주도: ["제주도는 경치가 아름다워서 인기가 많아요.", "Đảo Jeju phong cảnh đẹp nên rất được yêu thích."],
  중국: ["중국 음식을 좋아해서 자주 먹어요.", "Tôi thích đồ ăn Trung Quốc nên ăn rất thường xuyên."],
  캐나다: ["캐나다는 가을 단풍이 아주 유명해요.", "Canada rất nổi tiếng với lá phong mùa thu."],
  프랑스: ["프랑스 파리에 꼭 한번 가 보고 싶어요.", "Tôi nhất định muốn đến Paris, Pháp một lần."],
  설날: ["한국 사람들은 설날에 떡국을 먹어요.", "Người Hàn ăn canh bánh gạo vào dịp Tết Nguyên Đán."],
  광주: ["이번 주말에 기차를 타고 광주에 갈 예정이에요.", "Cuối tuần này tôi dự định đi tàu hỏa đến Gwangju."],
  남산: ["남산 타워에서 서울의 야경을 구경했어요.", "Tôi đã ngắm cảnh đêm Seoul từ tháp Namsan."],
  대구: ["대구는 여름에 날씨가 아주 더운 편이에요.", "Thời tiết ở Daegu vào mùa hè thuộc kiểu rất nóng."],
  대전: ["서울에서 대전까지 기차로 한 시간쯤 걸려요.", "Từ Seoul đến Daejeon đi tàu mất khoảng một tiếng."],
  동대문: ["동대문에는 밤늦게까지 여는 옷 가게가 많아요.", "Ở Dongdaemun có nhiều cửa hàng quần áo mở đến khuya."],
  울산: ["울산에는 큰 공장과 회사가 많이 있어요.", "Ở Ulsan có nhiều nhà máy và công ty lớn."],
  추석: ["추석 연휴에 고향에 내려가서 가족을 만나요.", "Vào kỳ nghỉ Trung Thu tôi về quê gặp gia đình."],
  말레이시아: ["말레이시아는 다양한 문화가 공존하는 나라예요.", "Malaysia là đất nước có nhiều nền văn hóa cùng tồn tại."],
  몽골: ["몽골의 넓은 초원에서 별을 보고 싶어요.", "Tôi muốn ngắm sao trên thảo nguyên rộng lớn ở Mông Cổ."],
  인도네시아: ["인도네시아에서 온 친구와 한국어를 같이 공부해요.", "Tôi học tiếng Hàn cùng một người bạn đến từ Indonesia."],
  태국: ["겨울에 따뜻한 태국으로 여행을 떠났어요.", "Vào mùa đông tôi đã đi du lịch đến Thái Lan ấm áp."],
  대한민국: ["대한민국의 수도는 서울이다.", "Thủ đô của Đại Hàn Dân Quốc là Seoul."],
  아시아: ["최근 아시아 국가 간의 문화 교류가 활발해졌다.", "Gần đây giao lưu văn hóa giữa các nước châu Á trở nên sôi nổi."],
  아프리카: ["아프리카에는 다양한 자연환경과 야생 동물이 존재한다.", "Châu Phi có môi trường tự nhiên và động vật hoang dã rất đa dạng."],
  유럽: ["대학생들은 방학 동안 유럽 배낭여행을 계획하는 경우가 많다.", "Sinh viên đại học thường lập kế hoạch du lịch bụi châu Âu trong kỳ nghỉ."],
};

const NIKL_TOPIK_VOCAB: RawVocabSeed[] = (
  niklTopikRaw as [string, string, string, string, TopikLevel, string, string, string][]
).map(([korean, pronunciation, vietnamese, pos, level, topic, exampleKo, definition]) => {
  const cleanVi = vietnameseOverrides[korean] ?? vietnamese;
  return {
    korean,
    pronunciation: pronunciation || toPhoneticHangul(korean),
    vietnamese: cleanVi,
    pos,
    level,
    topic,
    exampleKo: translations[korean]?.[0] ?? (exampleKo === korean + "." ? "오늘 ‘" + korean + "’이라는 단어를 배웠어요." : exampleKo),
    exampleVi: translations[korean]?.[1] ?? translationsBySense[korean]?.[exampleKo] ?? (exampleKo === korean + "." ? "Hôm nay tôi học từ “" + korean + "”." : ""),
    definitionVi: definition.endsWith("...") ? cleanVi : definition,
  };
});

function normalizeVocabPronunciation(korean: string, rawPron?: string): string {
  const cleaned = (rawPron ?? "").replace(/\s*\([^)]*\)/g, "").trim();
  const base = cleaned || korean;
  // Pass through toPhoneticHangul so hand-typed seeds also inherit 7-sound coda neutralization
  // and ㄹ-nasalization (e.g. 옷->옫, 씻따->씯따, 정류장->정뉴장, 협력->혐녁) while preserving
  // special Sino-Korean overrides (e.g. 장쩜, 결쩡하다, 계훽).
  return toPhoneticHangul(base);
}

const seenKorean = new Set<string>();
export const VOCAB_BANK: RawVocabSeed[] = [
  ...CORE_VOCAB_BANK,
  ...EXTENDED_VOCAB_BANK,
  ...TOPICAL_VOCAB_BANK,
  ...TOPICAL_VOCAB_BANK_P2,
  ...TOPICAL_VOCAB_BANK_P3,
  ...NIKL_TOPIK_VOCAB,
]
  .filter((item) => {
    if (seenKorean.has(item.korean)) return false;
    seenKorean.add(item.korean);
    return true;
  })
  .map((item) => ({
    ...item,
    vietnamese: vietnameseOverrides[item.korean] ?? item.vietnamese,
    pronunciation: normalizeVocabPronunciation(item.korean, item.pronunciation),
  }));
