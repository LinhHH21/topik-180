import type { TextbookScopeSequence } from "./yonsei-scope";

export interface SeoulCompactRow {
  bookId: string;
  bookTitle: string;
  bookBadge: string;
  phase: 1 | 2 | 3;
  unitNumber: number;
  unitLabel: string;
  titleVi: string;
  titleKo: string;
  grammarFocus: string;
  days: number;
  audioRanges?: readonly (readonly [number, number])[];
  scope: TextbookScopeSequence;
}

/**
 * Official Scope & Sequence for Seoul National University Korean (서울대 한국어 1A–3B, 2013 edition).
 * 6 books × 30 days = 180 days (53 units total).
 * Seoul 1A (Units 0–8, Days 1–30) includes exact Student's Book pages, Workbook pages, and Tracks 02–89.
 */
export const SEOUL_SYLLABUS_ROWS: SeoulCompactRow[] = [
  // ==================== SEOUL 1A (한글 + 1과–8과 · Ngày 1–30) ====================
  {
    bookId: "seoul-1a", bookTitle: "Seoul National University Korean 1A (서울대 한국어 1A)", bookBadge: "TOPIK 1", phase: 1,
    unitNumber: 0, unitLabel: "Hangeul", titleVi: "Hangeul và phát âm cơ bản", titleKo: "한글 배우기",
    grammarFocus: "Nguyên âm cơ bản/kép, Phụ âm thường/bật hơi/căng, Patchim (받침)", days: 2,
    audioRanges: [[2, 5], [6, 9]],
    scope: {
      subUnits: [
        "SB tr.31–38 · WB tr.18–25 · Track 02–05: Nguyên âm cơ bản, phụ âm thường & bật hơi",
        "SB tr.40–46 · WB tr.27–33 · Track 06–09: Phụ âm căng, nguyên âm kép & phụ âm cuối (받침)",
      ],
      functionsVi: "Nhận mặt, ghép âm tiết và phát âm chuẩn bảng chữ cái Hangeul.",
      vocabFocus: "Từ ghép âm sơ cấp (우유, 커피, 여자, 치마, 방, 책, 나무).",
      pronunciationNote: "Phân biệt 3 nhóm phụ âm (가/카/까) và 7 âm đại diện patchim cuối từ.",
      cultureVi: "Lịch sử ra đời bảng chữ cái Hangeul (vua Sejong) và cấu trúc khối âm tiết.",
    },
  },
  {
    bookId: "seoul-1a", bookTitle: "Seoul National University Korean 1A (서울대 한국어 1A)", bookBadge: "TOPIK 1", phase: 1,
    unitNumber: 1, unitLabel: "Bài 1", titleVi: "Chào hỏi & Giới thiệu", titleKo: "1과 안녕하세요?",
    grammarFocus: "N + 이에요/예요, N + 은/는, N + 입니다/입니까, N + 이/가 아닙니다", days: 3,
    audioRanges: [[10, 12], [13, 15], [16, 19]],
    scope: {
      subUnits: [
        "SB tr.55–57 · WB tr.42–44 · Track 10–12: Chào hỏi & giới thiệu tên, quốc tịch",
        "SB tr.58–60 · WB tr.46–48 · Track 13–15: Phủ định (아닙니다) & giới thiệu nghề nghiệp",
        "SB tr.61–67 · WB tr.40 · Track 16–19: Luyện nghe 1–2 & ngữ điệu câu hỏi/khẳng định",
      ],
      functionsVi: "Chào hỏi lần đầu, giới thiệu bản thân, hỏi đáp quốc tịch và nghề nghiệp.",
      vocabFocus: "Quốc gia (한국, 중국, 일본, 미국, 영국, 베트남), nghề nghiệp (학생, 선생님, 회사원, 기자, 가수).",
      pronunciationNote: "Mũi hóa -입니다 [임니다], -입니까 [임니까]; ngữ điệu lên cuối câu hỏi.",
      cultureVi: "Cách cúi chào (안녕히 계세요 / 안녕히 가세요) và trao danh thiếp tại Hàn Quốc.",
    },
  },
  {
    bookId: "seoul-1a", bookTitle: "Seoul National University Korean 1A (서울대 한국어 1A)", bookBadge: "TOPIK 1", phase: 1,
    unitNumber: 2, unitLabel: "Bài 2", titleVi: "Đồ vật & Dụng cụ học tập", titleKo: "2과 이거는 뭐예요?",
    grammarFocus: "이거/그거/저거, N + 있어요/없어요, N + 주세요, N + 하고", days: 3,
    audioRanges: [[20, 22], [23, 25], [26, 29]],
    scope: {
      subUnits: [
        "SB tr.73–76 · WB tr.56–58 · Track 20–22: Hỏi tên đồ vật & xác nhận có/không có",
        "SB tr.77–79 · WB tr.60–62 · Track 23–25: Yêu cầu đồ vật (주세요) & liệt kê (하고)",
        "SB tr.80–87 · WB tr.54 · Track 26–29: Luyện nghe mua báo/tạp chí & phát âm từ vựng",
      ],
      functionsVi: "Hỏi tên đồ vật xung quanh, hỏi có hay không và yêu cầu mua/mượn đồ.",
      vocabFocus: "Đồ dùng (책, 사전, 볼펜, 연필, 지우개, 시계, 우산, 컴퓨터, 신문, 잡지).",
      pronunciationNote: "Cách phát âm 예 (trang 87).",
      cultureVi: "Những đồ vật đặc trưng của Hàn Quốc.",
    },
  },
  {
    bookId: "seoul-1a", bookTitle: "Seoul National University Korean 1A (서울대 한국어 1A)", bookBadge: "TOPIK 1", phase: 1,
    unitNumber: 3, unitLabel: "Bài 3", titleVi: "Sinh hoạt & Học tập", titleKo: "3과 한국어를 공부해요",
    grammarFocus: "-아요/어요/해요, N + 을/를, N + 에서, 안 + V", days: 3,
    audioRanges: [[30, 32], [33, 35], [36, 39]],
    scope: {
      subUnits: [
        "SB tr.93–95 · WB tr.88–90 · Track 30–32: Hỏi đáp hành động đang làm & tân ngữ 을/를",
        "SB tr.96–98 · WB tr.92–94 · Track 33–35: Nơi diễn ra hành động (에서) & phủ định 안",
        "SB tr.99–105 · WB tr.86 · Track 36–39: Luyện nghe sinh hoạt & nối âm 책을 [채글]",
      ],
      functionsVi: "Nói về hoạt động học tập, sinh hoạt hằng ngày, địa điểm thực hiện và phủ định.",
      vocabFocus: "Động từ sinh hoạt (공부하다, 읽다, 먹다, 자다, 일하다, 운동하다, 가르치다), nơi chốn (학생 식당, 집, 도서관).",
      pronunciationNote: "Nối âm (연음) với tiểu từ tân ngữ 을/를 (책을 [채글], 밥을 [바블]).",
      cultureVi: "Văn hóa phòng (방) ở Hàn Quốc.",
    },
  },
  {
    bookId: "seoul-1a", bookTitle: "Seoul National University Korean 1A (서울대 한국어 1A)", bookBadge: "TOPIK 1", phase: 1,
    unitNumber: 4, unitLabel: "Bài 4", titleVi: "Địa điểm & Vị trí", titleKo: "4과 어디에 있어요?",
    grammarFocus: "여기/거기/저기, N + 에 있어요, N + 에 가요/와요, Vị trí (앞/뒤/옆/위/아래)", days: 3,
    audioRanges: [[40, 42], [43, 45], [46, 49]],
    scope: {
      subUnits: [
        "SB tr.111–113 · WB tr.102–104 · Track 40–42: Hỏi địa danh nổi tiếng & hoạt động tại đó",
        "SB tr.114–116 · WB tr.106–108 · Track 43–45: Hỏi đường đến nơi công cộng & vị trí tương đối",
        "SB tr.117–123 · WB tr.100 · Track 46–49: Luyện nghe tìm đồ/địa điểm & căng hóa 학교 [학꾜]",
      ],
      functionsVi: "Hỏi và chỉ vị trí tòa nhà, đồ vật; nói điểm đến và giới thiệu khu vực quen thuộc.",
      vocabFocus: "Địa điểm (인사동, 남산, 우체국, 은행, 공항, 서점, 대사관), vị trí (앞, 뒤, 옆, 위, 아래, 안).",
      pronunciationNote: "Căng hóa (경음화) trong 학교 [학꾜], 학생 [학쌩], 식당 [식땅].",
      cultureVi: "Các địa danh tiêu biểu của Seoul như Insadong (인사동) và tháp N Seoul trên núi Namsan.",
    },
  },
  {
    bookId: "seoul-1a", bookTitle: "Seoul National University Korean 1A (서울대 한국어 1A)", bookBadge: "TOPIK 1", phase: 1,
    unitNumber: 5, unitLabel: "Bài 5", titleVi: "Ngày tháng & Cuối tuần", titleKo: "5과 주말에 친구를 만났어요",
    grammarFocus: "Số Hán-Hàn (ngày/tháng), N + 에 (thời gian), -았/었어요, -고", days: 4,
    audioRanges: [[50, 52], [53, 55], [56, 59]],
    scope: {
      subUnits: [
        "SB tr.129–131 · WB tr.134–136 · Track 50–52: Hỏi thứ, ngày tháng & lịch hẹn cuối tuần",
        "SB tr.132–134 · WB tr.138–140 · Track 53–55: Kể việc đã làm hôm qua/cuối tuần (-았/었어요, -고)",
        "SB tr.135–141 · WB tr.132 · Track 56–59: Luyện nghe ngày sinh nhật & đọc số Hán-Hàn",
      ],
      functionsVi: "Hỏi đáp ngày tháng, sinh nhật, thứ trong tuần và kể chuỗi hoạt động đã làm cuối tuần.",
      vocabFocus: "Thứ (월요일~일요일), tháng/ngày (월/일), động từ cuối tuần (만나다, 쇼핑하다, 쉬다, 시험).",
      pronunciationNote: "Đọc số Hán-Hàn ghép (십이, 십사, 십육 [심뉵]) và bẫy tháng 6 (유월), tháng 10 (시월).",
      cultureVi: "Các ngày lễ truyền thống Hàn Quốc.",
    },
  },
  {
    bookId: "seoul-1a", bookTitle: "Seoul National University Korean 1A (서울대 한국어 1A)", bookBadge: "TOPIK 1", phase: 1,
    unitNumber: 6, unitLabel: "Bài 6", titleVi: "Gọi món & Mua sắm", titleKo: "6과 얼마예요?",
    grammarFocus: "Số thuần Hàn + đơn vị đếm (개/그릇/잔), -(으)세요, N + 도, Giá tiền (원)", days: 4,
    audioRanges: [[60, 62], [63, 65], [66, 69]],
    scope: {
      subUnits: [
        "SB tr.147–149 · WB tr.148–150 · Track 60–62: Mời ngồi & gọi món ăn bằng số thuần Hàn",
        "SB tr.151–153 · WB tr.152–154 · Track 63–65: Mua hoa quả, thêm món (도) & hỏi giá tiền",
        "SB tr.155–162 · WB tr.146 · Track 66–69: Luyện nghe giá cà phê, bữa trưa & phát âm",
      ],
      functionsVi: "Gọi món tại nhà hàng, đếm số lượng bằng số thuần Hàn, hỏi giá và mua sắm đơn giản.",
      vocabFocus: "Món ăn & trái cây (비빔밥, 갈비탕, 수박, 사과, 오렌지, 아이스 커피), đơn vị đếm (그릇, 개, 잔), tiền Won.",
      pronunciationNote: "Lược âm ㅎ (trang 162).",
      cultureVi: "Kimchi (김치).",
    },
  },
  {
    bookId: "seoul-1a", bookTitle: "Seoul National University Korean 1A (서울대 한국어 1A)", bookBadge: "TOPIK 1", phase: 1,
    unitNumber: 7, unitLabel: "Bài 7", titleVi: "Thời tiết & Bốn mùa", titleKo: "7과 날씨가 어떻습니까?",
    grammarFocus: "Bất quy tắc ㅂ (덥다→더워요), -지만, -ㅂ니다/습니다, -고 (liệt kê)", days: 4,
    audioRanges: [[70, 72], [73, 75], [76, 79]],
    scope: {
      subUnits: [
        "SB tr.169–171 · WB tr.180–182 · Track 70–72: Miêu tả thời tiết & tương phản (-지만)",
        "SB tr.173–175 · WB tr.184–186 · Track 73–75: Hiện tượng mưa/tuyết & hoạt động bốn mùa",
        "SB tr.176–182 · WB tr.178 · Track 76–79: Luyện nghe dự báo thời tiết & số tiền 십만 원",
      ],
      functionsVi: "Hỏi đáp về thời tiết hôm nay/hôm qua, so sánh thời tiết giữa các nơi và nói hoạt động theo mùa.",
      vocabFocus: "Bốn mùa (봄, 여름, 가을, 겨울), thời tiết (덥다, 춥다, 맑다, 따뜻하다, 비, 눈), địa điểm (스키장, 바다).",
      pronunciationNote: "Bất quy tắc ㅂ (더워요, 추워요) và mũi hóa 십만 [심만].",
      cultureVi: "Các món ăn theo mùa ở Hàn Quốc.",
    },
  },
  {
    bookId: "seoul-1a", bookTitle: "Seoul National University Korean 1A (서울대 한국어 1A)", bookBadge: "TOPIK 1", phase: 1,
    unitNumber: 8, unitLabel: "Bài 8", titleVi: "Sở thích & Hẹn gặp", titleKo: "8과 영화 볼까요?",
    grammarFocus: "-(으)ㄹ까요?, Bất quy tắc ㄷ (걷다→걸어요), -네요, -아/어서 (trình tự)", days: 4,
    audioRanges: [[80, 82], [83, 85], [86, 89]],
    scope: {
      subUnits: [
        "SB tr.189–191 · WB tr.194–196 · Track 80–82: Rủ bạn đi chơi (-(으)ㄹ까요?) & cách di chuyển",
        "SB tr.192–194 · WB tr.198–200 · Track 83–85: Bày tỏ cảm thán (-네요) & lên kế hoạch sông Hàn",
        "SB tr.196–202 · WB tr.192 · Track 86–89: Luyện nghe từ chối/chốt lịch hẹn & ngữ điệu câu đề nghị",
      ],
      functionsVi: "Đề nghị cùng làm gì, bàn bạc kế hoạch cuối tuần, bày tỏ ngạc nhiên và chốt lịch hẹn.",
      vocabFocus: "Giải trí (영화, 산책, 자전거, 등산, 노래방, 축구), tính từ/động từ (가깝다, 걷다, 타다, 많다).",
      pronunciationNote: "Ngữ điệu câu đề nghị (trang 202).",
      cultureVi: "Cách làm quen để hẹn hò ở Hàn Quốc.",
    },
  },

  // ==================== SEOUL 1B (9과–16과 · Ngày 31–60) ====================
  {
    bookId: "seoul-1b", bookTitle: "Seoul National University Korean 1B (서울대 한국어 1B)", bookBadge: "TOPIK 1", phase: 1,
    unitNumber: 9, unitLabel: "Bài 9", titleVi: "Gia đình & Kính ngữ", titleKo: "9과 이분은 누구세요?",
    grammarFocus: "께서, -(으)시-, N + 의, Kính ngữ danh từ/động từ (계시다, 잡수시다)", days: 4,
    scope: {
      subUnits: [
        "Ngữ pháp 1: Kính ngữ chủ ngữ (께서) và đuôi kính ngữ -(으)시-",
        "Ngữ pháp 2: Sở hữu cách (의) và từ vựng kính ngữ đặc biệt",
        "Nói & Nghe: Giới thiệu thành viên gia đình và tuổi tác người lớn",
        "Đọc & Viết: Viết đoạn văn giới thiệu gia đình mình",
      ],
      functionsVi: "Giới thiệu người thân trong gia đình, hỏi thăm và sử dụng kính ngữ phù hợp với người lớn tuổi.",
      vocabFocus: "Gia đình (할아버지, 할머니, 부모님, 형, 누나, 언니, 오빠, 동생), từ kính ngữ (연세, 성함, 댁, 계시다).",
      pronunciationNote: "Nối âm và đọc gọn sở hữu cách 의 [에] (예: 저의 [저에]).",
      cultureVi: "Xưng hô theo vai vế trong gia đình và lễ nghi kính ngữ với người lớn tuổi ở Hàn Quốc.",
    },
  },
  {
    bookId: "seoul-1b", bookTitle: "Seoul National University Korean 1B (서울대 한국어 1B)", bookBadge: "TOPIK 1", phase: 1,
    unitNumber: 10, unitLabel: "Bài 10", titleVi: "Giờ giấc & Lịch sinh hoạt", titleKo: "10과 지금 몇 시예요?",
    grammarFocus: "Giờ (thuần Hàn) + Phút (Hán-Hàn), 부터 ~ 까지, -고 있다, -아서/어서", days: 4,
    scope: {
      subUnits: [
        "Ngữ pháp 1: Đọc giờ phút kết hợp 2 hệ số và khung giờ 부터 ~ 까지",
        "Ngữ pháp 2: Hiện tại tiếp diễn (-고 있다) và liên kết thời gian",
        "Nói & Nghe: Hỏi giờ giấc và kể lịch sinh hoạt trong ngày",
        "Đọc & Viết: Viết thời gian biểu hằng ngày",
      ],
      functionsVi: "Hỏi đáp giờ phút chính xác, nói khung giờ học/làm việc và mô tả hành động đang diễn ra.",
      vocabFocus: "Thời gian (오전, 오후, 반, 시, 분, 새벽), sinh hoạt (일어나다, 세수하다, 출근하다, 퇴근하다, 자다).",
      pronunciationNote: "Phân biệt nhịp đọc giờ thuần Hàn và phút Hán-Hàn; nối âm 일어나요 [이러나요].",
      cultureVi: "Khung giờ làm việc, giờ học và thói quen ăn trưa tại Hàn Quốc.",
    },
  },
  {
    bookId: "seoul-1b", bookTitle: "Seoul National University Korean 1B (서울대 한국어 1B)", bookBadge: "TOPIK 1", phase: 1,
    unitNumber: 11, unitLabel: "Bài 11", titleVi: "Sức khỏe & Bệnh viện", titleKo: "11과 감기에 걸렸어요",
    grammarFocus: "-아서/어서 (nguyên nhân), -지 마세요, -아/어야 되다, Bất quy tắc ㅡ", days: 4,
    scope: {
      subUnits: [
        "Ngữ pháp 1: Nêu nguyên nhân (-아서/어서) và bất quy tắc ㅡ (아프다→아파요)",
        "Ngữ pháp 2: Lời khuyên/nghĩa vụ (-아/어야 되다) và cấm đoán (-지 마세요)",
        "Nói & Nghe: Khám bệnh, mô tả triệu chứng và nghe dặn dò của bác sĩ",
        "Đọc & Viết: Đọc hướng dẫn uống thuốc và viết lời khuyên sức khỏe",
      ],
      functionsVi: "Mô tả triệu chứng đau ốm, giải thích lý do nghỉ học/làm và nghe lời khuyên chăm sóc sức khỏe.",
      vocabFocus: "Cơ thể (머리, 목, 배, 눈, 코, 다리), triệu chứng & y tế (감기, 열, 기침, 병원, 약국, 약, 주사).",
      pronunciationNote: "Nối âm 걸렸어요 [걸려써요]; căng hóa 약국 [약꾹].",
      cultureVi: "Cách đi khám bệnh viện và mua thuốc theo đơn tại hiệu thuốc Hàn Quốc.",
    },
  },
  {
    bookId: "seoul-1b", bookTitle: "Seoul National University Korean 1B (서울대 한국어 1B)", bookBadge: "TOPIK 1", phase: 1,
    unitNumber: 12, unitLabel: "Bài 12", titleVi: "Điện thoại & Liên lạc", titleKo: "12과 여보세요",
    grammarFocus: "-(으)ㄹ게요, -기 전에, -(으)ㄴ 후에, -아/어 주다", days: 4,
    scope: {
      subUnits: [
        "Ngữ pháp 1: Lời hứa/ý chí tức thì (-(으)ㄹ게요) và nhờ vả (-아/어 주다)",
        "Ngữ pháp 2: Trình tự thời gian trước/sau (-기 전에, -(으)ㄴ 후에)",
        "Nói & Nghe: Gọi điện thoại, chuyển máy và nhắn tin hẹn gặp",
        "Đọc & Viết: Đọc/viết tin nhắn điện thoại ngắn",
      ],
      functionsVi: "Gọi điện, nhận cuộc gọi, nhờ nhắn lại và hẹn lịch theo mốc thời gian trước/sau.",
      vocabFocus: "Điện thoại (여보세요, 전화번호, 문자 메시지, 통화 중, 연락하다, 바꾸다, 끊다).",
      pronunciationNote: "Căng hóa -(으)ㄹ게요 [ㄹ께요]; lưu âm hóa 연락 [열락].",
      cultureVi: "Phép lịch sự khi gọi điện và đọc số điện thoại tại Hàn Quốc (010 = 공일공).",
    },
  },
  {
    bookId: "seoul-1b", bookTitle: "Seoul National University Korean 1B (서울대 한국어 1B)", bookBadge: "TOPIK 1", phase: 1,
    unitNumber: 13, unitLabel: "Bài 13", titleVi: "Giao thông & Hỏi đường", titleKo: "13과 서울역으로 가 주세요",
    grammarFocus: "N + (으)로 (phương tiện/hướng), 에서 ~ 까지, -(으)면, -(으)니까", days: 4,
    scope: {
      subUnits: [
        "Ngữ pháp 1: Chỉ hướng/phương tiện ((으)로) và khoảng cách (에서~까지)",
        "Ngữ pháp 2: Điều kiện (-(으)면) và lý do cho câu đề nghị (-(으)니까)",
        "Nói & Nghe: Đi taxi, hỏi đường và chuyển tuyến tàu điện ngầm",
        "Đọc & Viết: Đọc chỉ dẫn đường đi và viết hướng dẫn đến nhà",
      ],
      functionsVi: "Hỏi và chỉ đường, yêu cầu tài xế đi tới điểm đến, trao đổi về thời gian và phương tiện.",
      vocabFocus: "Giao thông (서울역, 지하철, 버스, 택시, 갈아타다, 내리다, 똑바로, 오른쪽, 왼쪽, 횡단보도).",
      pronunciationNote: "Mũi hóa 정류장 [정뉴장]; nối âm 서울역으로 [서울려그로].",
      cultureVi: "Cách bắt taxi và sử dụng hệ thống tuyến tàu điện ngầm đánh số/màu sắc ở Seoul.",
    },
  },
  {
    bookId: "seoul-1b", bookTitle: "Seoul National University Korean 1B (서울대 한국어 1B)", bookBadge: "TOPIK 1", phase: 1,
    unitNumber: 14, unitLabel: "Bài 14", titleVi: "Trang phục & Thử đồ", titleKo: "14과 이 옷을 입어 보세요",
    grammarFocus: "-아/어 보다, Định ngữ tính từ -(으)ㄴ N, Bất quy tắc ㅎ, -보다", days: 4,
    scope: {
      subUnits: [
        "Ngữ pháp 1: Thử làm gì (-아/어 보다) và định ngữ tính từ -(으)ㄴ N",
        "Ngữ pháp 2: So sánh hơn (-보다) và bất quy tắc màu sắc ㅎ (빨갛다→빨간)",
        "Nói & Nghe: Thử quần áo, chọn màu sắc và kích cỡ tại cửa hàng",
        "Đọc & Viết: Miêu tả trang phục yêu thích",
      ],
      functionsVi: "Xin mặc thử đồ, chọn màu sắc/kích cỡ, so sánh hai món đồ và miêu tả trang phục.",
      vocabFocus: "Trang phục (치마, 바지, 원피스, 코트, 운동화, 모자), màu sắc (빨간색, 파란색, 하얀색, 까만색), động từ (입다, 신다, 쓰다).",
      pronunciationNote: "ㅎ câm trong bất quy tắc ㅎ (빨간색, 파란색); nối âm 입어 보세요 [이버 보세요].",
      cultureVi: "Văn hóa mua sắm thời trang và các khu phố thời trang nổi tiếng ở Seoul.",
    },
  },
  {
    bookId: "seoul-1b", bookTitle: "Seoul National University Korean 1B (서울대 한국어 1B)", bookBadge: "TOPIK 1", phase: 1,
    unitNumber: 15, unitLabel: "Bài 15", titleVi: "Kế hoạch & Du lịch", titleKo: "15과 여행을 가고 싶어요",
    grammarFocus: "-고 싶다, -(으)ㄹ 거예요, -(으)려고 하다, -(으)ㄹ 때", days: 3,
    scope: {
      subUnits: [
        "Ngữ pháp 1: Mong muốn (-고 싶다) và dự định tương lai (-(으)ㄹ 거예요 / -(으)려고 하다)",
        "Ngữ pháp 2: Mốc thời gian (-(으)ㄹ 때) và hoạt động du lịch",
        "Nói & Nghe: Bàn bạc kế hoạch du lịch kỳ nghỉ",
        "Đọc & Viết: Viết kế hoạch chuyến đi mơ ước",
      ],
      functionsVi: "Bày tỏ mong muốn đi du lịch, lập kế hoạch kỳ nghỉ và nói những việc muốn trải nghiệm.",
      vocabFocus: "Du lịch (여행, 제주도, 경주, 비행기, 기차표, 숙소, 사진, 기념품, 계획, 준비하다).",
      pronunciationNote: "Căng hóa -(으)ㄹ 거예요 [ㄹ꺼예요], -(으)ㄹ 때 [ㄹ때].",
      cultureVi: "Các điểm du lịch nổi tiếng Hàn Quốc như Jeju, Gyeongju, Sokcho.",
    },
  },
  {
    bookId: "seoul-1b", bookTitle: "Seoul National University Korean 1B (서울대 한국어 1B)", bookBadge: "TOPIK 1", phase: 1,
    unitNumber: 16, unitLabel: "Bài 16", titleVi: "Mời khách & Tiệc tùng", titleKo: "16과 우리 집에 올 수 있어요?",
    grammarFocus: "-(으)ㄹ 수 있다/없다, 못 + V, -(으)러 가다/오다, -는 것", days: 3,
    scope: {
      subUnits: [
        "Ngữ pháp 1: Khả năng (-(으)ㄹ 수 있다/없다) và không thể (못 + V)",
        "Ngữ pháp 2: Mục đích di chuyển (-(으)러 가다) và danh từ hóa (-는 것)",
        "Nói & Nghe: Mời bạn tới nhà chơi, nhận lời hoặc từ chối lịch sự",
        "Đọc & Viết: Viết thiệp mời tiệc sinh nhật/tân gia",
      ],
      functionsVi: "Mời bạn bè tới nhà, hỏi khả năng tham dự, nêu lý do không thể đến và chuẩn bị tiệc.",
      vocabFocus: "Mời khách & tiệc (초대, 파티, 생일, 선물, 준비하다, 요리하다, 참석하다).",
      pronunciationNote: "Căng hóa -(으)ㄹ 수 있어요 [ㄹ쑤 이써요]; mũi hóa 못 가요 [몯까요].",
      cultureVi: "Văn hóa mời khách đến nhà và chọn quà tặng khi được mời ở Hàn Quốc.",
    },
  },

  // ==================== SEOUL 2A (1과–9과 · Ngày 61–90) ====================
  {
    bookId: "seoul-2a", bookTitle: "Seoul National University Korean 2A (서울대 한국어 2A)", bookBadge: "TOPIK 2", phase: 2,
    unitNumber: 1, unitLabel: "Bài 1", titleVi: "Giới thiệu nâng cao", titleKo: "1과 처음 뵙겠습니다",
    grammarFocus: "-(으)ㄴ/는데, -(으)ㄹ까요?, -기 때문에, Kính ngữ xã giao", days: 3,
    scope: {
      subUnits: [
        "Ngữ pháp 1: Mở đầu bối cảnh với -(으)ㄴ/는데 và chào hỏi trang trọng",
        "Ngữ pháp 2: Nêu lý do rõ ràng (-기 때문에) và hỏi thăm lịch sự",
        "Nói & Nghe: Giới thiệu bản thân, quê hương và mục đích học tiếng Hàn",
        "Đọc & Viết: Viết bài tự giới thiệu bản thân hoàn chỉnh",
      ],
      functionsVi: "Giới thiệu bản thân tự nhiên trong bối cảnh mới, nêu lý do đến Hàn/học tiếng Hàn.",
      vocabFocus: "Giới thiệu (처음 뵙겠습니다, 고향, 전공, 직장, 성격, 취미, 한국어).",
      pronunciationNote: "Mũi hóa 뵙겠습니다 [봽겓씀니다]; căng hóa 때문에 [때무네].",
      cultureVi: "Cách xưng hô và phép lịch sự khi làm quen người mới trong lớp học và công ty Hàn Quốc.",
    },
  },
  {
    bookId: "seoul-2a", bookTitle: "Seoul National University Korean 2A (서울대 한국어 2A)", bookBadge: "TOPIK 2", phase: 2,
    unitNumber: 2, unitLabel: "Bài 2", titleVi: "Sở thích & Thời gian rảnh", titleKo: "2과 취미가 뭐예요?",
    grammarFocus: "-는 것, -거나 / (이)나, -(으)ㄹ 줄 알다/모르다, -기 시작하다", days: 3,
    scope: {
      subUnits: [
        "Ngữ pháp 1: Nói kỹ năng/biết cách làm gì (-(으)ㄹ 줄 알다/모르다)",
        "Ngữ pháp 2: Lựa chọn hoạt động (-거나) và bắt đầu sở thích (-기 시작하다)",
        "Nói & Nghe: Hỏi đáp sở thích, câu lạc bộ và tần suất luyện tập",
        "Đọc & Viết: Viết đoạn văn giới thiệu sở thích cá nhân",
      ],
      functionsVi: "Trao đổi về sở thích, khả năng chơi nhạc cụ/thể thao và hoạt động giải trí cuối tuần.",
      vocabFocus: "Sở thích (취미, 동호회, 수영, 테니스, 기타, 사진 찍기, 요리, 등산, 수집).",
      pronunciationNote: "Căng hóa -(으)ㄹ 줄 알아요 [ㄹ쭈라라요]; nối âm 시작했어요.",
      cultureVi: "Hoạt động câu lạc bộ sở thích (동호회) phổ biến của sinh viên và người đi làm Hàn Quốc.",
    },
  },
  {
    bookId: "seoul-2a", bookTitle: "Seoul National University Korean 2A (서울대 한국어 2A)", bookBadge: "TOPIK 2", phase: 2,
    unitNumber: 3, unitLabel: "Bài 3", titleVi: "Trải nghiệm & Sự kiện", titleKo: "3과 콘서트에 가 봤어요?",
    grammarFocus: "-(으)ㄴ 적이 있다/없다, -아/어 봤어요, -(으)ㄹ 만하다, -기 전에", days: 3,
    scope: {
      subUnits: [
        "Ngữ pháp 1: Kể trải nghiệm đã từng (-(으)ㄴ 적이 있다/없다)",
        "Ngữ pháp 2: Gợi ý địa điểm/sự kiện đáng trải nghiệm (-(으)ㄹ 만하다)",
        "Nói & Nghe: Chia sẻ trải nghiệm xem hòa nhạc, lễ hội và du lịch",
        "Đọc & Viết: Viết bài review ngắn về một sự kiện đã tham gia",
      ],
      functionsVi: "Hỏi đáp kinh nghiệm đã từng trải qua và giới thiệu lễ hội, buổi diễn đáng xem.",
      vocabFocus: "Sự kiện & văn hóa (콘서트, 공연, 전시회, 축제, 예매, 좌석, 분위기, 기억에 남다).",
      pronunciationNote: "Nối âm 적이 있어요 [저기 이써요]; bật hơi hóa 만하다 [마나다].",
      cultureVi: "Các lễ hội văn hóa theo mùa và văn hóa đặt vé trực tuyến (예매) ở Hàn Quốc.",
    },
  },
  {
    bookId: "seoul-2a", bookTitle: "Seoul National University Korean 2A (서울대 한국어 2A)", bookBadge: "TOPIK 2", phase: 2,
    unitNumber: 4, unitLabel: "Bài 4", titleVi: "Mua sắm & Đổi trả", titleKo: "4과 옷이 좀 큰 것 같아요",
    grammarFocus: "-(으)ㄴ/는/ㄹ 것 같다, -아/어 보이다, -(으)면 안 되다, 교환/환불", days: 3,
    scope: {
      subUnits: [
        "Ngữ pháp 1: Nêu cảm nhận/phỏng đoán (-(으)ㄴ/는 것 같다, -아/어 보이다)",
        "Ngữ pháp 2: Đổi trả hàng và điều kiện mua sắm",
        "Nói & Nghe: Trao đổi kích cỡ, màu sắc và yêu cầu đổi/hoàn tiền",
        "Đọc & Viết: Đọc chính sách đổi trả và viết đánh giá sản phẩm",
      ],
      functionsVi: "Đánh giá quần áo khi thử, yêu cầu đổi size/màu hoặc hoàn tiền tại cửa hàng.",
      vocabFocus: "Mua sắm (사이즈, 디자인, 어울리다, 교환하다, 환불하다, 영수증, 할인, 무늬).",
      pronunciationNote: "Căng hóa 것 같아요 [걷까타요]; nối âm 큰 것 [큰걷].",
      cultureVi: "Quy định đổi trả hàng trong vòng 7 ngày kèm hóa đơn (영수증) ở Hàn Quốc.",
    },
  },
  {
    bookId: "seoul-2a", bookTitle: "Seoul National University Korean 2A (서울대 한국어 2A)", bookBadge: "TOPIK 2", phase: 2,
    unitNumber: 5, unitLabel: "Bài 5", titleVi: "Gợi ý địa điểm & Du lịch", titleKo: "5과 어디에 가면 좋을까요?",
    grammarFocus: "-(으)면 좋다, -(으)려면, -는 게 어때요?, N + (이)라도", days: 3,
    scope: {
      subUnits: [
        "Ngữ pháp 1: Xin và đưa gợi ý địa điểm (-(으)면 좋을까요?, -는 게 어때요?)",
        "Ngữ pháp 2: Nêu điều kiện mục đích (-(으)려면)",
        "Nói & Nghe: Tư vấn điểm tham quan, ăn uống phù hợp theo sở thích",
        "Đọc & Viết: Viết bài giới thiệu điểm du lịch gợi ý cho bạn bè",
      ],
      functionsVi: "Hỏi lời khuyên địa điểm nên đi và đề xuất lịch trình tham quan phù hợp.",
      vocabFocus: "Địa điểm tham quan (관광지, 박물관, 전통 시장, 경치, 유명하다, 추천하다, 예약하다).",
      pronunciationNote: "ㅎ câm trong 좋을까요 [조을까요]; nối âm 가면.",
      cultureVi: "Các điểm đến văn hóa nổi tiếng của Hàn Quốc như làng Hanok Jeonju, Gyeongbokgung.",
    },
  },
  {
    bookId: "seoul-2a", bookTitle: "Seoul National University Korean 2A (서울대 한국어 2A)", bookBadge: "TOPIK 2", phase: 2,
    unitNumber: 6, unitLabel: "Bài 6", titleVi: "Bưu điện, Ngân hàng & Gửi hàng", titleKo: "6과 비행기로 보내면 얼마예요?",
    grammarFocus: "-는 동안, -아/어 주시겠어요?, N + (으)로 보내다, -기 위해서", days: 3,
    scope: {
      subUnits: [
        "Ngữ pháp 1: So sánh đường biển/hàng không và khoảng thời gian (-는 동안)",
        "Ngữ pháp 2: Yêu cầu lịch sự (-아/어 주시겠어요?) và mục đích (-기 위해서)",
        "Nói & Nghe: Gửi bưu kiện quốc tế tại bưu điện và mở tài khoản ngân hàng",
        "Đọc & Viết: Điền phiếu gửi hàng và hiểu thông báo dịch vụ",
      ],
      functionsVi: "Hỏi cước phí gửi bưu kiện, thời gian vận chuyển và làm thủ tục tại bưu điện/ngân hàng.",
      vocabFocus: "Bưu điện & ngân hàng (우체국, 소포, 택배, 항공편, 배편, 우편번호, 은행, 계좌, 송금, 수수료).",
      pronunciationNote: "Căng hóa 택배 [택빼]; bật hơi hóa 입학/송금; nối âm 동안에.",
      cultureVi: "Dịch vụ chuyển phát nhanh (택배) và gửi bưu kiện quốc tế EMS tại bưu điện Hàn Quốc.",
    },
  },
  {
    bookId: "seoul-2a", bookTitle: "Seoul National University Korean 2A (서울대 한국어 2A)", bookBadge: "TOPIK 2", phase: 2,
    unitNumber: 7, unitLabel: "Bài 7", titleVi: "Hỏi đường chi tiết", titleKo: "7과 한옥마을이 어디에 있는지 아세요?",
    grammarFocus: "-(으)ㄴ/는지 알다·모르다, -는 길에, -(으)쪽으로, -다가", days: 4,
    scope: {
      subUnits: [
        "Ngữ pháp 1: Câu hỏi gián tiếp (-(으)ㄴ/는지 알다/모르다)",
        "Ngữ pháp 2: Tiện đường (-는 길에) và chuyển hướng hành động (-다가)",
        "Nói & Nghe: Hỏi đường đến làng Hanok và chỉ dẫn lối ra tàu điện ngầm",
        "Đọc & Viết: Đọc bản đồ hướng dẫn và viết chỉ đường chi tiết",
      ],
      functionsVi: "Đặt câu hỏi gián tiếp lịch sự khi hỏi đường và mô tả tuyến đường có nhiều chặng.",
      vocabFocus: "Chỉ đường (한옥마을, 출구, 사거리, 신호등, 건너편, 모퉁이, 지나다, 돌아가다).",
      pronunciationNote: "Nối âm 있는지 [인는지], 한옥마을 [하농마을] (mũi hóa ㄱ+ㅁ→ㅇ).",
      cultureVi: "Làng cổ Bukchon Hanok (북촌 한옥마을) và cách tìm đường bằng số lối ra tàu điện ngầm.",
    },
  },
  {
    bookId: "seoul-2a", bookTitle: "Seoul National University Korean 2A (서울대 한국어 2A)", bookBadge: "TOPIK 2", phase: 2,
    unitNumber: 8, unitLabel: "Bài 8", titleVi: "Cảm xúc & Chia sẻ", titleKo: "8과 정말 속상하겠어요",
    grammarFocus: "-겠- (đồng cảm/phỏng đoán), -아서/어서 다행이다, -아/어 버리다, -는 바람에", days: 4,
    scope: {
      subUnits: [
        "Ngữ pháp 1: Bày tỏ đồng cảm (-겠어요) và tiếc nuối (-아/어 버리다)",
        "Ngữ pháp 2: Nguyên nhân bất ngờ (-는 바람에) và lời an ủi",
        "Nói & Nghe: Chia sẻ chuyện vui/buồn, an ủi và chúc mừng bạn bè",
        "Đọc & Viết: Viết nhật ký/tin nhắn chia sẻ cảm xúc",
      ],
      functionsVi: "Bày tỏ cảm xúc vui buồn, đồng cảm, an ủi bạn bè khi gặp sự cố và chúc mừng.",
      vocabFocus: "Cảm xúc (속상하다, 기쁘다, 슬프다, 걱정되다, 놀라다, 실망하다, 다행이다, 위로하다, 축하하다).",
      pronunciationNote: "Căng hóa 속상하다 [속쌍하다]; bật hơi hóa 축하하다 [추카하다].",
      cultureVi: "Cách an ủi, cổ vũ và chia sẻ cảm xúc tinh tế trong giao tiếp hằng ngày của người Hàn.",
    },
  },
  {
    bookId: "seoul-2a", bookTitle: "Seoul National University Korean 2A (서울대 한국어 2A)", bookBadge: "TOPIK 2", phase: 2,
    unitNumber: 9, unitLabel: "Bài 9", titleVi: "Liên hệ & Hỏi thông tin", titleKo: "9과 문의할 게 있는데요",
    grammarFocus: "-는데요 (mở lời lịch sự), -(으)ㄹ 수 있을까요?, -기로 하다, -아/어 놓다", days: 4,
    scope: {
      subUnits: [
        "Ngữ pháp 1: Mở lời hỏi thông tin lịch sự (-는데요) và đề nghị (-(으)ㄹ 수 있을까요?)",
        "Ngữ pháp 2: Quyết định/hẹn lịch (-기로 하다) và chuẩn bị sẵn (-아/어 놓다)",
        "Nói & Nghe: Gọi điện hỏi thông tin khóa học, đăng ký dịch vụ",
        "Đọc & Viết: Viết email/tin nhắn hỏi thông tin ngắn",
      ],
      functionsVi: "Gọi điện hoặc nhắn tin hỏi thông tin đăng ký, xác nhận lịch và yêu cầu hỗ trợ lịch sự.",
      vocabFocus: "Hỏi đáp & thủ tục (문의하다, 신청하다, 접수, 안내, 확인하다, 취소하다, 변경하다, 마감).",
      pronunciationNote: "Nối âm 문의할 게 [무늬할께]; căng hóa 있을까요 [이쓸까요].",
      cultureVi: "Cách mở đầu câu hỏi lịch sự khi gọi điện tới trung tâm dịch vụ hoặc văn phòng ở Hàn Quốc.",
    },
  },

  // ==================== SEOUL 2B (10과–18과 · Ngày 91–120) ====================
  {
    bookId: "seoul-2b", bookTitle: "Seoul National University Korean 2B (서울대 한국어 2B)", bookBadge: "TOPIK 2", phase: 2,
    unitNumber: 10, unitLabel: "Bài 10", titleVi: "Nói thân mật & Ăn uống", titleKo: "10과 뭐 먹을래?",
    grammarFocus: "Banmal (반말 -아/어), -(으)ㄹ래(요), -자 (rủ rê thân mật), -지?", days: 3,
    scope: {
      subUnits: [
        "Ngữ pháp 1: Cách dùng lối nói thân mật (반말) với bạn bè cùng tuổi",
        "Ngữ pháp 2: Hỏi ý muốn (-(으)ㄹ래?) và rủ rê (-자)",
        "Nói & Nghe: Trò chuyện tự nhiên với bạn thân chọn món ăn và địa điểm",
        "Đọc & Viết: Đọc tin nhắn bạn bè và chuyển đổi kính ngữ ↔ thân mật",
      ],
      functionsVi: "Sử dụng đúng lối nói thân mật (Banmal) với bạn thân khi rủ ăn uống và trò chuyện.",
      vocabFocus: "Ăn uống & bạn bè (반말, 존댓말, 치킨, 피자, 떡볶이, 배달, 시키다, 나누어 먹다).",
      pronunciationNote: "Nối âm 먹을래 [머글래]; ngữ điệu tự nhiên của câu hỏi thân mật.",
      cultureVi: "Quy tắc chuyển từ kính ngữ (존댓말) sang nói thân mật (반말) và văn hóa đặt đồ ăn giao tận nơi (배달).",
    },
  },
  {
    bookId: "seoul-2b", bookTitle: "Seoul National University Korean 2B (서울대 한국어 2B)", bookBadge: "TOPIK 2", phase: 2,
    unitNumber: 11, unitLabel: "Bài 11", titleVi: "Lời khuyên & Thói quen khỏe mạnh", titleKo: "11과 운동을 좀 해 보는 게 어때요?",
    grammarFocus: "-는 게 어때요?, -지 않도록, -게 되다, -기 위해서", days: 3,
    scope: {
      subUnits: [
        "Ngữ pháp 1: Đưa lời khuyên nhẹ nhàng (-는 게 어때요?) và mục đích phòng tránh (-지 않도록)",
        "Ngữ pháp 2: Sự thay đổi tự nhiên (-게 되다)",
        "Nói & Nghe: Tư vấn chế độ tập luyện, giấc ngủ và giải tỏa căng thẳng",
        "Đọc & Viết: Viết bài chia sẻ bí quyết giữ gìn sức khỏe",
      ],
      functionsVi: "Khuyên bạn thay đổi thói quen sống, chia sẻ cách tập thể dục và chăm sóc sức khỏe.",
      vocabFocus: "Sức khỏe (습관, 스트레칭, 조깅, 수면, 피로, 체중, 건강하다, 줄이다, 늘리다).",
      pronunciationNote: "Bật hơi hóa 않도록 [안토록]; nối âm 해 보는 게.",
      cultureVi: "Thói quen rèn luyện sức khỏe, đi bộ công viên và phòng gym phổ biến tại Hàn Quốc.",
    },
  },
  {
    bookId: "seoul-2b", bookTitle: "Seoul National University Korean 2B (서울대 한국어 2B)", bookBadge: "TOPIK 2", phase: 2,
    unitNumber: 12, unitLabel: "Bài 12", titleVi: "Tính cách & Ngoại hình", titleKo: "12과 저는 좀 조용한 편이에요",
    grammarFocus: "-(으)ㄴ/는 편이다, -아/어지다, -고 있다 (trạng thái mặc), -(으)면서", days: 3,
    scope: {
      subUnits: [
        "Ngữ pháp 1: Nêu khuynh hướng (-(으)ㄴ/는 편이다) và sự thay đổi (-아/어지다)",
        "Ngữ pháp 2: Miêu tả ngoại hình, trang phục đang mặc (-고 있다)",
        "Nói & Nghe: Miêu tả tính cách, ngoại hình bạn bè và nhận diện người",
        "Đọc & Viết: Viết đoạn văn giới thiệu người bạn thân",
      ],
      functionsVi: "Miêu tả tính cách một cách mềm mại, nhận diện ngoại hình và nói về sự thay đổi bản thân.",
      vocabFocus: "Tính cách & ngoại hình (조용하다, 활발하다, 성실하다, 꼼꼼하다, 키가 크다, 안경을 쓰다, 인상).",
      pronunciationNote: "Nối âm 편이에요 [펴니에요]; căng hóa 꼼꼼하다.",
      cultureVi: "Cách khen ngợi ngoại hình, tính cách và nói giảm nhẹ khi tự đánh giá bản thân ở Hàn Quốc.",
    },
  },
  {
    bookId: "seoul-2b", bookTitle: "Seoul National University Korean 2B (서울대 한국어 2B)", bookBadge: "TOPIK 2", phase: 2,
    unitNumber: 13, unitLabel: "Bài 13", titleVi: "Nhà ở & Khu dân cư", titleKo: "13과 주변이 조용해서 살기 좋아요",
    grammarFocus: "-기 좋다/불편하다, -(으)ㄴ/는 데다가, -는 대신에, -거든요", days: 3,
    scope: {
      subUnits: [
        "Ngữ pháp 1: Đánh giá điều kiện sống (-기 좋다) và bổ sung ưu điểm (-(으)ㄴ/는 데다가)",
        "Ngữ pháp 2: So sánh bù trừ (-는 대신에) và giải thích (-거든요)",
        "Nói & Nghe: Tìm phòng trọ, hỏi tiền thuê và đánh giá khu phố",
        "Đọc & Viết: Đọc tin cho thuê nhà và viết miêu tả nơi đang ở",
      ],
      functionsVi: "Miêu tả ưu nhược điểm của căn hộ/khu phố và trao đổi điều kiện thuê nhà.",
      vocabFocus: "Nhà ở (주변, 동네, 원룸, 하숙집, 기숙사, 보증금, 월세, 관리비, 교통이 편리하다).",
      pronunciationNote: "Căng hóa 월세 [월쎄], 살기 [살끼]; lưu âm hóa 편리하다 [펼리하다].",
      cultureVi: "Các hình thức nhà ở cho sinh viên/người nước ngoài tại Hàn Quốc (기숙사, 하숙, 원룸, 고시원).",
    },
  },
  {
    bookId: "seoul-2b", bookTitle: "Seoul National University Korean 2B (서울대 한국어 2B)", bookBadge: "TOPIK 2", phase: 2,
    unitNumber: 14, unitLabel: "Bài 14", titleVi: "Quy định & Xin phép nơi công cộng", titleKo: "14과 여기서 사진을 찍어도 돼요?",
    grammarFocus: "-아/어도 되다, -(으)면 안 되다, -지 않으면 안 되다, -도록", days: 3,
    scope: {
      subUnits: [
        "Ngữ pháp 1: Xin phép (-아/어도 돼요?) và cấm đoán (-(으)면 안 되다)",
        "Ngữ pháp 2: Nội quy bắt buộc tại bảo tàng, thư viện, rạp phim",
        "Nói & Nghe: Hỏi quy định tham quan và nhắc nhở lịch sự",
        "Đọc & Viết: Đọc hiểu biển báo, nội quy công cộng (dạng câu 31–33 TOPIK I)",
      ],
      functionsVi: "Xin phép làm gì ở nơi công cộng, giải thích nội quy và đọc hiểu biển báo hướng dẫn.",
      vocabFocus: "Nội quy công cộng (사진 촬영, 금지, 무료, 유료, 입장권, 신분증, 조용히 하다, 지키다).",
      pronunciationNote: "Nối âm 찍어도 [찌거도]; căng hóa 입장권 [입짱꿘].",
      cultureVi: "Quy tắc ứng xử nơi công cộng tại Hàn Quốc (tàu điện ngầm, bảo tàng, thư viện).",
    },
  },
  {
    bookId: "seoul-2b", bookTitle: "Seoul National University Korean 2B (서울대 한국어 2B)", bookBadge: "TOPIK 2", phase: 2,
    unitNumber: 15, unitLabel: "Bài 15", titleVi: "Thích nghi cuộc sống mới", titleKo: "15과 한국 생활에 익숙해졌어요",
    grammarFocus: "-아/어지다, -다 보면, -(으)ㄴ 덕분에, -게 되다", days: 3,
    scope: {
      subUnits: [
        "Ngữ pháp 1: Quá trình thích nghi (-아/어지다, -다 보면)",
        "Ngữ pháp 2: Bày tỏ lòng biết ơn (-(으)ㄴ 덕분에)",
        "Nói & Nghe: Kể chuyện bỡ ngỡ ban đầu và sự thích nghi hiện tại",
        "Đọc & Viết: Viết thư kể về cuộc sống mới ở Hàn Quốc",
      ],
      functionsVi: "Kể lại sự thay đổi từ lúc mới sang đến khi quen thuộc và cảm ơn sự giúp đỡ của mọi người.",
      vocabFocus: "Thích nghi (익숙하다, 낯설다, 적응하다, 생활, 문화 차이, 외롭다, 도움, 덕분에).",
      pronunciationNote: "Bật hơi hóa 익숙해졌어요 [익쑤캐저써요]; căng hóa 덕분에 [덕뿌네].",
      cultureVi: "Những khác biệt văn hóa thường gặp khi mới sống tại Hàn Quốc và cách hòa nhập.",
    },
  },
  {
    bookId: "seoul-2b", bookTitle: "Seoul National University Korean 2B (서울대 한국어 2B)", bookBadge: "TOPIK 2", phase: 2,
    unitNumber: 16, unitLabel: "Bài 16", titleVi: "Lễ tết & Phong tục truyền thống", titleKo: "16과 설날에는 밥 대신 떡국을 먹어요",
    grammarFocus: "N + 대신(에), V + 는 대신(에), -(으)면서, -아/어 드리다", days: 4,
    scope: {
      subUnits: [
        "Ngữ pháp 1: Thay thế (N 대신에 / V-는 대신에) và kính ngữ trao tặng (-아/어 드리다)",
        "Ngữ pháp 2: Giới thiệu món ăn và trò chơi ngày lễ truyền thống",
        "Nói & Nghe: So sánh Tết Hàn Quốc (설날/추석) với ngày lễ quê hương",
        "Đọc & Viết: Viết đoạn văn giới thiệu một ngày lễ truyền thống",
      ],
      functionsVi: "Giới thiệu phong tục, món ăn ngày lễ truyền thống và so sánh văn hóa giữa các nước.",
      vocabFocus: "Lễ truyền thống (설날, 추석, 떡국, 송편, 한복, 세배, 세뱃돈, 전통 놀이, 명절).",
      pronunciationNote: "Lưu âm hóa 설날 [설랄]; căng hóa 떡국 [떡꾹].",
      cultureVi: "Tết Nguyên Đán (설날: cúi lạy 세배, ăn canh 떡국) và Tết Trung Thu (추석: bánh 송편).",
    },
  },
  {
    bookId: "seoul-2b", bookTitle: "Seoul National University Korean 2B (서울대 한국어 2B)", bookBadge: "TOPIK 2", phase: 2,
    unitNumber: 17, unitLabel: "Bài 17", titleVi: "Sự cố & Kinh nghiệm nhớ đời", titleKo: "17과 비행기를 놓칠 뻔했어요",
    grammarFocus: "-(으)ㄹ 뻔하다, -는 바람에, -고 말다, -았/었더니", days: 4,
    scope: {
      subUnits: [
        "Ngữ pháp 1: Suýt xảy ra (-(으)ㄹ 뻔하다) và hậu quả ngoài ý muốn (-고 말다)",
        "Ngữ pháp 2: Kể lại kết quả sau khi làm gì (-았/었더니)",
        "Nói & Nghe: Kể về sự cố quên đồ, lỡ chuyến bay hoặc nhầm đường",
        "Đọc & Viết: Viết câu chuyện về một sự cố đáng nhớ",
      ],
      functionsVi: "Kể lại tình huống suýt gặp rắc rối, diễn biến sự cố và bài học rút ra.",
      vocabFocus: "Sự cố (놓치다, 잃어버리다, 깜빡하다, 늦잠, 고장 나다, 미끄러지다, 다행히, 사고).",
      pronunciationNote: "Bật hơi hóa 놓칠 [노칠]; căng hóa -(으)ㄹ 뻔했어요 [ㄹ뻔해써요].",
      cultureVi: "Cách xử lý khi bị thất lạc đồ đạc hoặc gặp sự cố khẩn cấp tại sân bay/nhà ga Hàn Quốc.",
    },
  },
  {
    bookId: "seoul-2b", bookTitle: "Seoul National University Korean 2B (서울대 한국어 2B)", bookBadge: "TOPIK 2", phase: 2,
    unitNumber: 18, unitLabel: "Bài 18", titleVi: "Mốc thời gian & Tổng ôn TOPIK I", titleKo: "18과 한국에 온 지 벌써 6개월이 되었어요",
    grammarFocus: "-(으)ㄴ 지 (thời gian đã trôi qua), -(으)ㄹ 뿐만 아니라, -기로 결심하다", days: 4,
    scope: {
      subUnits: [
        "Ngữ pháp 1: Tính khoảng thời gian đã qua (-(으)ㄴ 지 + thời gian + 되다)",
        "Ngữ pháp 2: Mở rộng ý (-(으)ㄹ 뿐만 아니라) và nói mục tiêu sắp tới",
        "Nói & Nghe: Nhìn lại chặng đường học tiếng Hàn và kế hoạch tiếp theo",
        "Đọc & Viết: Tổng ôn luyện đề chuẩn TOPIK I (≥ 140 điểm)",
      ],
      functionsVi: "Nói khoảng thời gian đã làm một việc, tổng kết thành quả và chia sẻ mục tiêu tương lai.",
      vocabFocus: "Mốc thời gian & mục tiêu (벌써, 어느새, 개월, 추억, 실력, 목표, 달성하다, 합격하다).",
      pronunciationNote: "Căng hóa 벌써 [벌써], 합격하다 [합껴카다]; nối âm 되었어요.",
      cultureVi: "Văn hóa tổ chức tiệc chia tay, kỷ niệm tốt nghiệp khóa học và ôn thi TOPIK tại Hàn Quốc.",
    },
  },

  // ==================== SEOUL 3A (1과–9과 · Ngày 121–150) ====================
  {
    bookId: "seoul-3a", bookTitle: "Seoul National University Korean 3A (서울대 한국어 3A)", bookBadge: "TOPIK 3", phase: 3,
    unitNumber: 1, unitLabel: "Bài 1", titleVi: "Đời sống đại học & Gián tiếp 1", titleKo: "1과 신입생 환영회를 한다고 해요",
    grammarFocus: "Gián tiếp tường thuật (-ㄴ/는다고 하다, -(이)라고 하다), -자고 하다", days: 3,
    scope: {
      subUnits: [
        "Ngữ pháp 1: Câu gián tiếp trần thuật (-ㄴ/는다고 해요) và danh từ (-(이)라고 해요)",
        "Ngữ pháp 2: Câu gián tiếp rủ rê (-자고 해요) và dạng rút gọn (-대요, -재요)",
        "Nói & Nghe: Truyền đạt thông báo lớp học, buổi chào đón tân sinh viên",
        "Đọc & Viết: Đọc thông báo đại học và viết lại nội dung truyền đạt",
      ],
      functionsVi: "Truyền đạt lại thông báo, lời nói và lời mời của người khác trong môi trường đại học.",
      vocabFocus: "Đại học (신입생, 환영회, 동아리, 수강 신청, 교수님, 선배, 후배, 공지, 참석하다).",
      pronunciationNote: "Căng hóa 신입생 [시닙쌩]; nối âm 한다고 해요.",
      cultureVi: "Văn hóa chào đón tân sinh viên (신입생 환영회), MT và câu lạc bộ đại học Hàn Quốc.",
    },
  },
  {
    bookId: "seoul-3a", bookTitle: "Seoul National University Korean 3A (서울대 한국어 3A)", bookBadge: "TOPIK 3", phase: 3,
    unitNumber: 2, unitLabel: "Bài 2", titleVi: "Yêu cầu sinh hoạt & Gián tiếp 2", titleKo: "2과 방을 바꿔 달라고 해 봐",
    grammarFocus: "Gián tiếp mệnh lệnh (-(으)라고 하다), -아/어 달라고 하다, -냐고 하다", days: 3,
    scope: {
      subUnits: [
        "Ngữ pháp 1: Gián tiếp yêu cầu cho mình (-아/어 달라고 하다) vs cho người khác (-아/어 주라고 하다)",
        "Ngữ pháp 2: Gián tiếp câu hỏi (-냐고 하다)",
        "Nói & Nghe: Truyền đạt yêu cầu đổi phòng, sửa đồ ở ký túc xá",
        "Đọc & Viết: Viết yêu cầu hỗ trợ gửi ban quản lý",
      ],
      functionsVi: "Truyền đạt lời nhờ vả, mệnh lệnh và câu hỏi của người khác chính xác theo ngữ cảnh.",
      vocabFocus: "Ký túc xá & sinh hoạt (기숙사, 관리실, 룸메이트, 바꾸다, 꾸미다, 부탁하다, 요구하다).",
      pronunciationNote: "Nối âm 바꿔 달라고 [바꿔 달라고]; phân biệt ngữ điệu câu hỏi gián tiếp.",
      cultureVi: "Quy định sinh hoạt ký túc xá đại học và cách trao đổi tế nhị với bạn cùng phòng ở Hàn Quốc.",
    },
  },
  {
    bookId: "seoul-3a", bookTitle: "Seoul National University Korean 3A (서울대 한국어 3A)", bookBadge: "TOPIK 3", phase: 3,
    unitNumber: 3, unitLabel: "Bài 3", titleVi: "Thời tiết cực đoan & Thiên tai", titleKo: "3과 비가 이렇게 많이 올 줄 몰랐어요",
    grammarFocus: "-(으)ㄴ/는/ㄹ 줄 알다·모르다, -(으)로 인해(서), -는 탓에", days: 3,
    scope: {
      subUnits: [
        "Ngữ pháp 1: Không ngờ/tưởng rằng (-(으)ㄹ 줄 몰랐다 / 알았다)",
        "Ngữ pháp 2: Nguyên nhân trang trọng (-(으)로 인해) và nguyên nhân tiêu cực (-는 탓에)",
        "Nói & Nghe: Nghe bản tin thời tiết, bão lũ, bụi mịn và biện pháp phòng tránh",
        "Đọc & Viết: Đọc tin ngắn về thời tiết/môi trường và tóm tắt nguyên nhân–kết quả",
      ],
      functionsVi: "Bày tỏ sự bất ngờ trước thời tiết, phân tích nguyên nhân thiệt hại và đọc hiểu bản tin thời sự.",
      vocabFocus: "Thời tiết & thiên tai (폭우, 태풍, 폭설, 미세먼지, 장마, 피해, 예보, 대비하다, 발생하다).",
      pronunciationNote: "Bật hơi hóa 탓에 [타세]; căng hóa 폭설 [폭썰], 발생하다 [발쌩하다].",
      cultureVi: "Mùa mưa Jangma (장마), cảnh báo bụi mịn (미세먼지) và tin nhắn cảnh báo thiên tai ở Hàn Quốc.",
    },
  },
  {
    bookId: "seoul-3a", bookTitle: "Seoul National University Korean 3A (서울대 한국어 3A)", bookBadge: "TOPIK 3", phase: 3,
    unitNumber: 4, unitLabel: "Bài 4", titleVi: "Ẩm thực & Cảm nhận thực tế", titleKo: "4과 먹어 보니까 맛있던데요",
    grammarFocus: "-아/어 보니까, -던데요, -더라고요, -는 편이다", days: 3,
    scope: {
      subUnits: [
        "Ngữ pháp 1: Nhận ra sau khi thử (-아/어 보니까) và hồi tưởng thực tế (-던데요 / -더라고요)",
        "Ngữ pháp 2: Miêu tả cách chế biến và hương vị món ăn chi tiết",
        "Nói & Nghe: Giới thiệu quán ngon, công thức nấu ăn và chia sẻ cảm nhận",
        "Đọc & Viết: Viết bài giới thiệu một món ăn đặc sản",
      ],
      functionsVi: "Chia sẻ cảm nhận sau khi trực tiếp thưởng thức món ăn và hướng dẫn các bước nấu nướng.",
      vocabFocus: "Chế biến & hương vị (조리법, 재료, 양념, 굽다, 삶다, 튀기다, 고소하다, 담백하다, 느끼하다).",
      pronunciationNote: "Patchim đôi 삶다 [삼따]; căng hóa 맛있던데요 [마싣떤데요].",
      cultureVi: "Đặc sản vùng miền Hàn Quốc và văn hóa chia sẻ đánh giá quán ăn ngon (맛집).",
    },
  },
  {
    bookId: "seoul-3a", bookTitle: "Seoul National University Korean 3A (서울대 한국어 3A)", bookBadge: "TOPIK 3", phase: 3,
    unitNumber: 5, unitLabel: "Bài 5", titleVi: "Mua sắm thông minh & Tiếc nuối", titleKo: "5과 입어 보고 살걸 그랬어요",
    grammarFocus: "-(으)ㄹ걸 그랬다, -(으)ㄴ/는 반면(에), -에 비해(서), -아/어야지", days: 3,
    scope: {
      subUnits: [
        "Ngữ pháp 1: Bày tỏ sự hối tiếc (-(으)ㄹ걸 그랬어요)",
        "Ngữ pháp 2: So sánh đối lập (-(으)ㄴ/는 반면에, -에 비해서) — trọng tâm TOPIK II",
        "Nói & Nghe: Trao đổi về mua sắm online vs offline, so sánh chất lượng–giá cả",
        "Đọc & Viết: Viết đoạn so sánh hai hình thức tiêu dùng (nền Câu 53)",
      ],
      functionsVi: "Bày tỏ tiếc nuối sau khi mua sắm, so sánh ưu nhược điểm giữa các kênh mua sắm.",
      vocabFocus: "Tiêu dùng (충동구매, 가격 비교, 결제, 배송, 품질, 합리적, 소비자, 장점, 단점).",
      pronunciationNote: "Căng hóa -(으)ㄹ걸 그랬어요 [ㄹ껄 그래써요], 장점 [장쩜], 단점 [단쩜].",
      cultureVi: "Xu hướng mua sắm trực tuyến, giao hàng trong ngày và tiêu dùng thông minh tại Hàn Quốc.",
    },
  },
  {
    bookId: "seoul-3a", bookTitle: "Seoul National University Korean 3A (서울대 한국어 3A)", bookBadge: "TOPIK 3", phase: 3,
    unitNumber: 6, unitLabel: "Bài 6", titleVi: "Lịch hẹn & Từ phiếm chỉ", titleKo: "6과 일요일에는 아무 약속도 없어요",
    grammarFocus: "아무 + N + 도 (phủ định), 아무 + N + (이)나 (khẳng định), -(으)ㄹ 겸(해서)", days: 3,
    scope: {
      subUnits: [
        "Ngữ pháp 1: Cấu trúc phủ định hoàn toàn (아무 ~도) và tùy chọn (아무 ~(이)나)",
        "Ngữ pháp 2: Kết hợp hai mục đích (-(으)ㄹ 겸(해서))",
        "Nói & Nghe: Sắp xếp lịch gặp mặt, rủ đi chơi kết hợp công việc",
        "Đọc & Viết: Viết email xác nhận hoặc thay đổi lịch hẹn (nền Câu 51)",
      ],
      functionsVi: "Sắp xếp lịch hẹn linh hoạt, diễn đạt 'bất cứ... nào / không... nào' và nêu mục đích kép.",
      vocabFocus: "Lịch hẹn (아무것도, 아무나, 아무 데나, 일정, 선약, 모임, 미루다, 겸하다).",
      pronunciationNote: "Căng hóa -(으)ㄹ 겸 [ㄹ꼄], 약속도 [약쏙또].",
      cultureVi: "Cách đặt lịch và thông báo thay đổi kế hoạch chuyên nghiệp qua email/tin nhắn ở Hàn Quốc.",
    },
  },
  {
    bookId: "seoul-3a", bookTitle: "Seoul National University Korean 3A (서울대 한국어 3A)", bookBadge: "TOPIK 3", phase: 3,
    unitNumber: 7, unitLabel: "Bài 7", titleVi: "Hỏng hóc & Sửa chữa thiết bị", titleKo: "7과 껐다가 다시 켜 보세요",
    grammarFocus: "-았/었다가, -아/어 있다 (trạng thái duy trì), Bị động (-이/히/리/기-), -게 하다", days: 4,
    scope: {
      subUnits: [
        "Ngữ pháp 1: Làm xong rồi đổi hành động (-았/었다가) và trạng thái duy trì (-아/어 있다)",
        "Ngữ pháp 2: Động từ bị động cơ bản trong sự cố thiết bị (열리다, 닫히다, 끊기다)",
        "Nói & Nghe: Mô tả lỗi điện thoại/máy tính và nghe hướng dẫn sửa chữa",
        "Đọc & Viết: Đọc hướng dẫn xử lý sự cố và viết yêu cầu bảo hành",
      ],
      functionsVi: "Mô tả tình trạng hỏng hóc đồ gia dụng/điện tử và làm theo hướng dẫn khắc phục.",
      vocabFocus: "Thiết bị & sửa chữa (고장, 수리 센터, 전원, 끄다, 켜다, 작동하다, 화면, 배터리, 무상 수리).",
      pronunciationNote: "Căng hóa 껐다가 [껃따가]; bật hơi hóa 닫히다 [다치다].",
      cultureVi: "Dịch vụ bảo hành nhanh (A/S 센터) của các hãng điện tử lớn tại Hàn Quốc.",
    },
  },
  {
    bookId: "seoul-3a", bookTitle: "Seoul National University Korean 3A (서울대 한국어 3A)", bookBadge: "TOPIK 3", phase: 3,
    unitNumber: 8, unitLabel: "Bài 8", titleVi: "Tai nạn & Xử lý khẩn cấp", titleKo: "8과 교통사고가 났다고요?",
    grammarFocus: "-ㄴ/는다고요? (hỏi xác nhận ngạc nhiên), -(으)ㅁ에도 불구하고, -는 중이다", days: 4,
    scope: {
      subUnits: [
        "Ngữ pháp 1: Hỏi lại tỏ ý ngạc nhiên (-ㄴ/는다고요?) và nhượng bộ (-(으)ㅁ에도 불구하고)",
        "Ngữ pháp 2: Tường thuật diễn biến sự cố giao thông và sơ cứu",
        "Nói & Nghe: Báo tin sự cố, hỏi thăm người bị thương và gọi hỗ trợ khẩn cấp",
        "Đọc & Viết: Đọc tin tức về an toàn giao thông và viết tóm tắt sự việc",
      ],
      functionsVi: "Xác nhận thông tin bất ngờ, kể lại diễn biến tai nạn/sự cố và nêu biện pháp phòng ngừa.",
      vocabFocus: "An toàn & sự cố (교통사고, 경찰서, 구급차, 부상, 신호 위반, 안전, 예방하다, 신고하다).",
      pronunciationNote: "Căng hóa 교통사고 [교통사고]; nối âm 났다고요 [낟따고요].",
      cultureVi: "Các số điện thoại khẩn cấp tại Hàn Quốc (112 cảnh sát, 119 cứu hỏa/cấp cứu) và quy tắc an toàn.",
    },
  },
  {
    bookId: "seoul-3a", bookTitle: "Seoul National University Korean 3A (서울대 한국어 3A)", bookBadge: "TOPIK 3", phase: 3,
    unitNumber: 9, unitLabel: "Bài 9", titleVi: "Ngày kỷ niệm & Văn hóa Hàn Quốc", titleKo: "9과 한글날에 대해 들어 봤어요?",
    grammarFocus: "N + 에 대해(서), N + 에 따르면, -(으)로 유명하다, -는 것으로 나타났다", days: 4,
    scope: {
      subUnits: [
        "Ngữ pháp 1: Nêu chủ đề (N에 대해) và dẫn nguồn (N에 따르면 — mở bài Câu 53)",
        "Ngữ pháp 2: Giới thiệu ý nghĩa lịch sử các ngày lễ kỷ niệm",
        "Nói & Nghe: Trao đổi về ngày Hangeul (한글날) và các ngày kỷ niệm ý nghĩa",
        "Đọc & Viết: Viết bài giải thích về một ngày kỷ niệm quan trọng (nền Câu 52)",
      ],
      functionsVi: "Giới thiệu và giải thích nguồn gốc, ý nghĩa của các ngày kỷ niệm văn hóa–lịch sử.",
      vocabFocus: "Kỷ niệm & lịch sử (한글날, 기념일, 세종대왕, 창제, 행사, 상징, 의미, 가치, 보존하다).",
      pronunciationNote: "Mũi hóa 한글날 [한글랄] (lưu âm hóa ㄹ+ㄴ→ㄹ+ㄹ); nối âm 대해.",
      cultureVi: "Ngày Hangeul (9/10), ngày Thiếu nhi (5/5), ngày Cha mẹ (8/5) và các ngày kỷ niệm tại Hàn Quốc.",
    },
  },

  // ==================== SEOUL 3B (10과–18과 · Ngày 151–180) ====================
  {
    bookId: "seoul-3b", bookTitle: "Seoul National University Korean 3B (서울대 한국어 3B)", bookBadge: "TOPIK 3", phase: 3,
    unitNumber: 10, unitLabel: "Bài 10", titleVi: "Tình yêu & Hôn nhân", titleKo: "10과 결혼하려면 아직 멀었어요",
    grammarFocus: "-(으)려면 멀었다, -(으)ㄴ/는 셈이다, -기 마련이다, N + 을/를 통해(서)", days: 3,
    scope: {
      subUnits: [
        "Ngữ pháp 1: Còn lâu mới đạt được (-(으)려면 멀었다) và quy luật (-기 마련이다)",
        "Ngữ pháp 2: Coi như là (-(으)ㄴ/는 셈이다) và trao đổi quan điểm sống",
        "Nói & Nghe: Bàn về hôn nhân, lễ cưới truyền thống–hiện đại và xu hướng kết hôn muộn",
        "Đọc & Viết: Đọc biểu đồ xu hướng hôn nhân và phân tích nguyên nhân (Câu 53)",
      ],
      functionsVi: "Trình bày quan điểm về tình yêu, hôn nhân và phân tích xu hướng xã hội liên quan.",
      vocabFocus: "Hôn nhân (연애, 결혼식, 신랑, 신부, 축의금, 청첩장, 이상형, 가치관, 비혼).",
      pronunciationNote: "Nối âm 축의금 [추긔금/추기금]; căng hóa 멀었어요.",
      cultureVi: "Lễ cưới hiện đại ở Hàn Quốc, thiệp mời (청첩장) và phong tục tiền mừng cưới (축의금).",
    },
  },
  {
    bookId: "seoul-3b", bookTitle: "Seoul National University Korean 3B (서울대 한국어 3B)", bookBadge: "TOPIK 3", phase: 3,
    unitNumber: 11, unitLabel: "Bài 11", titleVi: "Công việc & Phỏng vấn", titleKo: "11과 언제든지 일할 수 있어요",
    grammarFocus: "-든지, -기 위해서는, -도록 하겠습니다, -(으)ㄹ 뿐만 아니라 ... 까지", days: 3,
    scope: {
      subUnits: [
        "Ngữ pháp 1: Diễn đạt bất cứ lúc nào (-든지) và điều kiện cần (-기 위해서는)",
        "Ngữ pháp 2: Cam kết trong phỏng vấn (-도록 하겠습니다)",
        "Nói & Nghe: Phỏng vấn xin việc, làm thêm và trao đổi môi trường làm việc",
        "Đọc & Viết: Viết đoạn tự giới thiệu xin việc và phân tích khảo sát nghề nghiệp",
      ],
      functionsVi: "Trả lời phỏng vấn tự tin, trình bày năng lực bản thân và thảo luận về công việc.",
      vocabFocus: "Nghề nghiệp (취업, 면접, 이력서, 자기소개서, 아르바이트, 경력, 조건, 급여, 보람).",
      pronunciationNote: "Bật hơi hóa 일할 [이랄/일할]; mũi hóa 하겠습니다 [하겓씀니다].",
      cultureVi: "Văn hóa tuyển dụng, phỏng vấn và làm việc nhóm tại doanh nghiệp Hàn Quốc.",
    },
  },
  {
    bookId: "seoul-3b", bookTitle: "Seoul National University Korean 3B (서울대 한국어 3B)", bookBadge: "TOPIK 3", phase: 3,
    unitNumber: 12, unitLabel: "Bài 12", titleVi: "Sức khỏe thể chất & Tinh thần", titleKo: "12과 운동을 했더니 몸이 좋아졌어요",
    grammarFocus: "-았/었더니, -는 데 (hiệu quả/tốn kém), -(으)ㄹ수록, -기 쉽다", days: 3,
    scope: {
      subUnits: [
        "Ngữ pháp 1: Kết quả trực tiếp sau hành động (-았/었더니) và phạm vi tác dụng (-는 데)",
        "Ngữ pháp 2: Càng... càng... (-(으)ㄹ수록)",
        "Nói & Nghe: Chia sẻ phương pháp quản lý stress và cân bằng thân–tâm",
        "Đọc & Viết: Đọc bài báo khoa học sức khỏe và viết đoạn giải thích (Câu 52)",
      ],
      functionsVi: "Phân tích mối liên hệ giữa thói quen sinh hoạt và sức khỏe thể chất–tinh thần.",
      vocabFocus: "Thân & tâm (스트레스 해소, 심리, 불안, 집중력, 기억력, 식단, 휴식, 효과적, 향상되다).",
      pronunciationNote: "Mũi hóa 집중력 [집쭝녁], 기억력 [기엉녁]; căng hóa 했더니 [핻떠니].",
      cultureVi: "Xu hướng chăm sóc sức khỏe tinh thần (힐링 · Healing) và cân bằng công việc–cuộc sống (워라밸).",
    },
  },
  {
    bookId: "seoul-3b", bookTitle: "Seoul National University Korean 3B (서울대 한국어 3B)", bookBadge: "TOPIK 3", phase: 3,
    unitNumber: 13, unitLabel: "Bài 13", titleVi: "Trang phục & Lễ nghi buổi gặp", titleKo: "13과 지금 입고 있는 양복이 잘 어울려요",
    grammarFocus: "-고 있다 (trạng thái), -(으)면서도, -아/어 보이다, -는 편이다", days: 3,
    scope: {
      subUnits: [
        "Ngữ pháp 1: Nhấn mạnh sự tương phản song hành (-(으)면서도)",
        "Ngữ pháp 2: Nhận xét trang phục phù hợp bối cảnh (lễ cưới, phỏng vấn, hội họp)",
        "Nói & Nghe: Tư vấn trang phục cho từng dịp trang trọng",
        "Đọc & Viết: Viết đoạn văn về phong cách ăn mặc và ấn tượng đầu tiên",
      ],
      functionsVi: "Tư vấn và nhận xét cách ăn mặc phù hợp từng sự kiện xã hội, công sở.",
      vocabFocus: "Trang phục trang trọng (양복, 정장, 한복, 차림, 예절, 단정하다, 어울리다, 유행).",
      pronunciationNote: "Căng hóa 입고 [입꼬], 양복이 [양보기]; nối âm 어울려요.",
      cultureVi: "Quy tắc trang phục (Dress code) khi dự đám cưới, đám tang và phỏng vấn ở Hàn Quốc.",
    },
  },
  {
    bookId: "seoul-3b", bookTitle: "Seoul National University Korean 3B (서울대 한국어 3B)", bookBadge: "TOPIK 3", phase: 3,
    unitNumber: 14, unitLabel: "Bài 14", titleVi: "Quê hương xưa và nay", titleKo: "14과 나이가 들면 들수록 고향이 그리워져요",
    grammarFocus: "-(으)면 -(으)ㄹ수록, -던 (hồi tưởng), -았/었던, -(으)ㄹ 것으로 전망되다", days: 3,
    scope: {
      subUnits: [
        "Ngữ pháp 1: Nhấn mạnh cấp tiến (-(으)면 -(으)ㄹ수록) và hồi tưởng (-던 / -았/었던)",
        "Ngữ pháp 2: Dự báo xu hướng biến đổi (-(으)ㄹ 것으로 전망되다 — kết bài Câu 53)",
        "Nói & Nghe: Kể về sự thay đổi của quê hương và kỷ niệm tuổi thơ",
        "Đọc & Viết: Viết bài so sánh quá khứ–hiện tại của đô thị và nông thôn",
      ],
      functionsVi: "Hồi tưởng kỷ niệm quê hương, so sánh sự phát triển xưa–nay và dự báo xu hướng đô thị hóa.",
      vocabFocus: "Quê hương & biến đổi (고향, 그립다, 추억, 도시화, 인구, 발전하다, 변하다, 유지하다).",
      pronunciationNote: "Căng hóa 들수록 [들쑤록]; nối âm 그리워져요.",
      cultureVi: "Quá trình hiện đại hóa nhanh chóng của Seoul và nỗ lực bảo tồn không gian truyền thống.",
    },
  },
  {
    bookId: "seoul-3b", bookTitle: "Seoul National University Korean 3B (서울대 한국어 3B)", bookBadge: "TOPIK 3", phase: 3,
    unitNumber: 15, unitLabel: "Bài 15", titleVi: "Môi trường & Tiết kiệm năng lượng", titleKo: "15과 전기를 아껴 쓰지 않으면 안 돼요",
    grammarFocus: "-지 않으면 안 되다, -아/어야만, -기 위해서는, -는 것이 좋다", days: 3,
    scope: {
      subUnits: [
        "Ngữ pháp 1: Nhấn mạnh tính cấp bách (-지 않으면 안 되다, -아/어야만)",
        "Ngữ pháp 2: Đề xuất giải pháp bảo vệ môi trường trong đời sống",
        "Nói & Nghe: Thảo luận về tiết kiệm điện, giảm đồ nhựa một lần và tái chế",
        "Đọc & Viết: Viết đoạn phân tích biểu đồ tiêu dùng xanh (Câu 53 TOPIK II)",
      ],
      functionsVi: "Phân tích vấn đề môi trường, nhấn mạnh trách nhiệm và đề xuất giải pháp tiết kiệm năng lượng.",
      vocabFocus: "Môi trường (환경 보호, 절약, 전기, 자원, 재활용, 분리수거, 일회용품, 친환경, 실천하다).",
      pronunciationNote: "Nối âm 아껴 [아껴]; căng hóa 실천하다 [실천하다], 필수적 [필쑤적].",
      cultureVi: "Chính sách giảm cốc nhựa một lần tại quán cà phê và phong trào tiết kiệm năng lượng ở Hàn Quốc.",
    },
  },
  {
    bookId: "seoul-3b", bookTitle: "Seoul National University Korean 3B (서울대 한국어 3B)", bookBadge: "TOPIK 3", phase: 3,
    unitNumber: 16, unitLabel: "Bài 16", titleVi: "Văn hóa truyền thống & Nhạc cụ", titleKo: "16과 가야금이 사람 키만 해요",
    grammarFocus: "N + 만 하다 (so sánh kích thước/mức độ), N + 처럼, -는 것 같다, -(으)로 만들어지다", days: 4,
    scope: {
      subUnits: [
        "Ngữ pháp 1: So sánh ngang bằng (N만 하다) và miêu tả chất liệu/cấu tạo",
        "Ngữ pháp 2: Giải thích đặc trưng nghệ thuật truyền thống bằng văn viết trung lập",
        "Nói & Nghe: Tìm hiểu đàn Gayageum, nhạc dân gian và nghệ thuật truyền thống",
        "Đọc & Viết: Đọc bài giới thiệu văn hóa–nghệ thuật (dạng đọc hiểu TOPIK II)",
      ],
      functionsVi: "Miêu tả hình dáng, kích thước, chất liệu và giá trị của nhạc cụ, di sản truyền thống.",
      vocabFocus: "Văn hóa truyền thống (가야금, 전통 악기, 국악, 판소리, 문화유산, 특징, 재료, 감상하다).",
      pronunciationNote: "Nối âm 가야금이 [가야그미]; bật hơi hóa 특징 [특찡].",
      cultureVi: "Nhạc cụ truyền thống Hàn Quốc (Gayageum, Janggu) và nghệ thuật hát kể Pansori (판소리).",
    },
  },
  {
    bookId: "seoul-3b", bookTitle: "Seoul National University Korean 3B (서울대 한국어 3B)", bookBadge: "TOPIK 3", phase: 3,
    unitNumber: 17, unitLabel: "Bài 17", titleVi: "Tin đồn, Xác nhận & Bất ngờ", titleKo: "17과 두 사람이 연인 사이라니요?",
    grammarFocus: "-(이)라니요? / -다니요?, -다고 하던데, -(으)ㄹ 리가 없다, -는 척하다", days: 4,
    scope: {
      subUnits: [
        "Ngữ pháp 1: Bày tỏ sự kinh ngạc khi nghe tin (-(이)라니요? / -다니요?)",
        "Ngữ pháp 2: Phủ định khả năng (-(으)ㄹ 리가 없다) và dẫn lại lời nghe (-다고 하던데)",
        "Nói & Nghe: Trao đổi tin tức, xác minh thông tin và phản ứng tự nhiên",
        "Đọc & Viết: Đọc hiểu văn bản truyền thông và phân biệt sự thật–tin đồn",
      ],
      functionsVi: "Phản ứng trước thông tin gây bất ngờ, xác minh tin tức và trình bày nhận định khách quan.",
      vocabFocus: "Tin tức & truyền thông (소문, 사실, 오해, 확인하다, 연인, 언론, 매체, 여론, 신뢰).",
      pronunciationNote: "Căng hóa -(으)ㄹ 리가 [ㄹ리가]; nối âm 사실이 [사시리].",
      cultureVi: "Văn hóa tin tức trực tuyến và cách kiểm chứng thông tin trên mạng xã hội tại Hàn Quốc.",
    },
  },
  {
    bookId: "seoul-3b", bookTitle: "Seoul National University Korean 3B (서울대 한국어 3B)", bookBadge: "TOPIK 3", phase: 3,
    unitNumber: 18, unitLabel: "Bài 18", titleVi: "Sai sót, Hậu quả & Tổng ôn TOPIK II", titleKo: "18과 거울이 깨지고 말았어요",
    grammarFocus: "-고 말다, -는 바람에, -(으)ㄹ 뻔하다, Tổng ôn Nghe–Đọc–Viết TOPIK II", days: 4,
    scope: {
      subUnits: [
        "Ngữ pháp 1: Kết cục không mong muốn (-고 말다) và phân tích chuỗi nguyên nhân–kết quả",
        "Ngữ pháp 2: Tổng hợp cấu trúc văn viết trung lập TOPIK II (Câu 51, 52, 53)",
        "Nói & Nghe: Tường thuật sự việc, xin lỗi và đề xuất cách khắc phục",
        "Đọc & Viết: Giải đề thực chiến TOPIK II (Nghe 50 + Đọc 50 + Viết) chinh phục Cấp 3",
      ],
      functionsVi: "Trình bày trọn vẹn sự cố, cách xử lý và tổng ôn toàn diện 4 kỹ năng cho kỳ thi TOPIK II.",
      vocabFocus: "Sự cố & tổng kết (깨지다, 망가지다, 실수, 해결책, 반성하다, 극복하다, 최종, 목표 달성).",
      pronunciationNote: "Nối âm 말았어요 [마라써요]; kiểm soát tốc độ và ngữ điệu bài nghe dài TOPIK II.",
      cultureVi: "Kinh nghiệm quản lý thời gian phòng thi TOPIK II và chiến lược đạt Cấp 3–4.",
    },
  },
];
