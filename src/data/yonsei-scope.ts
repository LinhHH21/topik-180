export interface TextbookScopeSequence {
  subUnits: string[];
  functionsVi: string;
  vocabFocus: string;
  pronunciationNote: string;
  cultureVi: string;
}

/**
 * Official Scope & Sequence for Yonsei Korean (연세 한국어 1-1 → 3-2), 30 chapters total.
 * Indexed 0..29 matching YONSEI_COMPACT in textbook-syllabus.ts.
 */
export const YONSEI_SCOPE_SEQUENCE: TextbookScopeSequence[] = [
  // ==================== YONSEI 1-1 (제1과 – 제5과) ====================
  {
    subUnits: [
      "1.1 안녕하십니까? (Chào hỏi lần đầu)",
      "1.2 어느 나라 사람입니까? (Hỏi & nói quốc tịch)",
      "1.3 회사원이 아닙니다. (Giới thiệu & phủ định nghề nghiệp)",
      "1.4 반갑습니다. (Làm quen & chào tạm biệt)",
    ],
    functionsVi: "Chào hỏi lần đầu, giới thiệu tên, hỏi đáp quốc tịch và nghề nghiệp.",
    vocabFocus: "Quốc gia & quốc tịch (한국, 베트남, 미국, 중국, 일본), nghề nghiệp (학생, 선생님, 회사원), lời chào (안녕하세요, 반갑습니다).",
    pronunciationNote: "Mũi hóa đuôi trang trọng -ㅂ니다/습니다 [ㅁ니다]; phân biệt phụ âm bật hơi & căng.",
    cultureVi: "Văn hóa cúi chào (인사 예절) và cách xưng hô lịch sự trong lần gặp đầu tiên ở Hàn Quốc.",
  },
  {
    subUnits: [
      "2.1 이것이 교과서입니까? (Hỏi tên đồ vật quanh mình)",
      "2.2 지도도 있습니까? (Xác nhận đồ vật có/không có)",
      "2.3 은행이 어디에 있습니까? (Hỏi vị trí địa điểm)",
      "2.4 집이 어디입니까? (Giới thiệu trường học & nơi ở)",
    ],
    functionsVi: "Gọi tên đồ dùng học tập, chỉ định đồ vật (이/그/저), hỏi và mô tả vị trí sự vật/địa điểm.",
    vocabFocus: "Đồ dùng lớp học (교과서, 책상, 의자, 지도, 볼펜), phòng ốc & địa điểm (교실, 화장실, 은행, 집), từ chỉ vị trí (위, 아래, 안, 밖, 앞, 뒤).",
    pronunciationNote: "Nối âm cơ bản (연음) với tiểu từ 이/가, 에 (예: 책상이 [책쌍이], 집이 [지비]).",
    cultureVi: "Không gian trường đại học, phòng học và cấu trúc nhà ở phổ biến tại Hàn Quốc.",
  },
  {
    subUnits: [
      "3.1 가족 사진을 봅니다. (Xem ảnh & giới thiệu gia đình)",
      "3.2 부모님은 어디에 계십니까? (Hỏi thăm bố mẹ bằng kính ngữ)",
      "3.3 공기도 좋고 조용합니다. (Miêu tả tính chất & nơi sống)",
      "3.4 대학교에서 경제학을 공부합니다. (Nói về bạn bè & chuyên ngành)",
    ],
    functionsVi: "Giới thiệu các thành viên gia đình, dùng kính ngữ cơ bản với người lớn, miêu tả đặc điểm và hoạt động học tập.",
    vocabFocus: "Gia đình (부모님, 아버지, 어머니, 형, 누나, 동생, 친구), tính từ miêu tả (좋다, 조용하다, 크다, 작다, 많다), chuyên ngành học.",
    pronunciationNote: "Bật hơi hóa & ㅎ câm trong 좋다 [조타 / 조아요], 많다 [만타 / 마나요]; căng hóa (학생 [학쌩]).",
    cultureVi: "Cách gọi vai vế trong gia đình Hàn Quốc (형/오빠, 누나/언니) và kính ngữ dành cho người lớn tuổi.",
  },
  {
    subUnits: [
      "4.1 식당에 갑니다. (Đi quán ăn & mời dùng bữa)",
      "4.2 무슨 음식을 좋아하십니까? (Hỏi đáp sở thích ăn uống)",
      "4.3 저는 불고기를 먹고 싶습니다. (Nói món muốn ăn)",
      "4.4 여기 물 좀 주십시오. (Gọi món & yêu cầu tại nhà hàng)",
    ],
    functionsVi: "Hỏi sở thích ăn uống, diễn đạt mong muốn (-고 싶다), gọi món và nhờ phục vụ tại nhà hàng.",
    vocabFocus: "Món ăn & đồ uống (밥, 김치, 불고기, 비빔밥, 냉면, 물, 커피), mùi vị (맛있다, 맛없다, 맵다, 짜다, 달다), từ dùng ở quán ăn.",
    pronunciationNote: "Đọc nối âm tân ngữ 을/를 (밥을 [바블], 물을 [무를]); phát âm 맛있어요 [마시써요].",
    cultureVi: "Văn hóa ăn uống Hàn Quốc: ăn chung món phụ (반찬), dùng thìa đũa và phép lịch sự trên bàn ăn.",
  },
  {
    subUnits: [
      "5.1 지금 몇 시예요? (Hỏi & nói giờ giấc)",
      "5.2 오늘이 몇 월 며칠이에요? (Hỏi ngày tháng & thứ)",
      "5.3 일곱 시 반에 일어나요. (Kể lịch sinh hoạt trong ngày)",
      "5.4 친구하고 무엇을 했어요? (Kể việc đã làm trong quá khứ)",
    ],
    functionsVi: "Hỏi đáp giờ giấc, ngày tháng, kể lịch trình hằng ngày và tường thuật hoạt động đã diễn ra.",
    vocabFocus: "Số thuần Hàn (giờ) & Hán-Hàn (phút, ngày, tháng), thứ trong tuần (월요일~일요일), động từ sinh hoạt (일어나다, 자다, 공부하다, 운동하다).",
    pronunciationNote: "Đọc giờ thuần Hàn & bẫy tháng 6 (유월), tháng 10 (시월); nối âm đuôi quá khứ -았/었어요.",
    cultureVi: "Nhịp sinh hoạt hằng ngày của sinh viên và nhân viên văn phòng tại Seoul.",
  },

  // ==================== YONSEI 1-2 (제6과 – 제10과) ====================
  {
    subUnits: [
      "6.1 옷을 사러 시장에 가요. (Nói mục đích đi mua sắm)",
      "6.2 사과하고 배 주세요. (Đếm số lượng & mua hàng)",
      "6.3 비싸지만 맛있어요. (So sánh giá cả & chất lượng)",
      "6.4 좀 깎아 주세요. (Hỏi giá & mặc cả tại chợ)",
    ],
    functionsVi: "Nêu mục đích di chuyển, hỏi giá, đếm đơn vị hàng hóa, so sánh đặc điểm và thương lượng giá.",
    vocabFocus: "Quần áo & phụ kiện (옷, 바지, 치마, 신발), hoa quả & hàng hóa, đơn vị đếm (개, 벌, 켤레, 병), tính từ giá/kích cỡ (비싸다, 싸다, 크다, 작다).",
    pronunciationNote: "Biến âm số tiền lớn Hán-Hàn (십만 [심만], 백만 [뱅만]); âm căng trong 비싸요, 깎아 주세요.",
    cultureVi: "Văn hóa mua sắm tại chợ truyền thống Hàn Quốc (Namdaemun, Dongdaemun) và trung tâm thương mại.",
  },
  {
    subUnits: [
      "7.1 지하철로 40분쯤 걸려요. (Nói phương tiện & thời gian di chuyển)",
      "7.2 오른쪽으로 가세요. (Hỏi đường & chỉ hướng đi)",
      "7.3 집에서 회사까지 멀어요. (Nói khoảng cách từ A đến B)",
      "7.4 길이 막히니까 지하철을 타세요. (Đưa lời khuyên đi lại)",
    ],
    functionsVi: "Hỏi đường, chỉ dẫn phương hướng, trao đổi về phương tiện giao thông, thời gian di chuyển và đưa lời khuyên.",
    vocabFocus: "Phương tiện (지하철, 버스, 택시, 기차, 비행기), hướng đi (오른쪽, 왼쪽, 똑바로, 건너편), từ giao thông (역, 정류장, 환승, 길).",
    pronunciationNote: "Mũi hóa 정류장 [정뉴장]; bật hơi hóa 막히니까 [마키니까]; nối âm 걸어서 [거러서].",
    cultureVi: "Hệ thống giao thông công cộng Hàn Quốc: thẻ T-money, chuyển tuyến tàu điện ngầm – xe buýt.",
  },
  {
    subUnits: [
      "8.1 여보세요, 거기 민수 씨 댁이지요? (Gọi & nghe điện thoại)",
      "8.2 민수 씨 좀 바꿔 주세요. (Nhờ chuyển máy)",
      "8.3 전화번호 좀 가르쳐 주세요. (Nhờ vả lịch sự & để lại lời nhắn)",
      "8.4 도착하면 전화할게요. (Hứa hẹn & thông báo qua điện thoại)",
    ],
    functionsVi: "Gọi điện, nhận cuộc gọi, xin gặp người khác, để lại lời nhắn khi vắng mặt và hẹn gọi lại.",
    vocabFocus: "Biểu hiện điện thoại (여보세요, 전화번호, 문자, 메시지, 통화 중), động từ liên lạc (전화하다, 바꾸다, 남기다, 끊다).",
    pronunciationNote: "Đọc số điện thoại (0 = 공, dấu nối = 에); lưu âm hóa 연락 [열락]; căng hóa 할게요 [할께요].",
    cultureVi: "Thói quen dùng điện thoại thông minh và phép lịch sự khi nghe gọi ở nơi công cộng tại Hàn Quốc.",
  },
  {
    subUnits: [
      "9.1 오늘 날씨가 어때요? (Hỏi & miêu tả thời tiết)",
      "9.2 지금은 눈이 오고 있어요. (Nói hiện tượng đang diễn ra)",
      "9.3 스키를 탈 수 있는 겨울을 좋아해요. (Nói khả năng & sở thích theo mùa)",
      "9.4 내일은 오늘보다 따뜻할 것 같아요. (Dự đoán thời tiết)",
    ],
    functionsVi: "Miêu tả thời tiết bốn mùa, nói việc đang diễn ra, nêu khả năng và dự đoán thời tiết theo dự báo.",
    vocabFocus: "Bốn mùa (봄, 여름, 가을, 겨울), hiện tượng thời tiết (비, 눈, 바람, 구름, 태풍), tính từ bất quy tắc ㅂ (덥다, 춥다, 따뜻하다, 시원하다, 맑다).",
    pronunciationNote: "Patchim đôi trong 맑다 [막따] vs 맑아요 [말가요]; bất quy tắc ㅂ (더워요, 추워요).",
    cultureVi: "Bốn mùa rõ rệt của Hàn Quốc cùng trang phục, món ăn và hoạt động giải trí theo mùa (ngắm lá đỏ, trượt tuyết).",
  },
  {
    subUnits: [
      "10.1 방학에 설악산에 가려고 해요. (Nói kế hoạch kỳ nghỉ)",
      "10.2 시간이 있을 때 여행을 가요. (Nói thói quen khi rảnh rỗi)",
      "10.3 바빠서 극장에 자주 못 가요. (Nêu lý do không thể làm gì)",
      "10.4 시험이 끝나고 나서 쉬었어요. (Kể trình tự hoạt động ngày nghỉ)",
    ],
    functionsVi: "Nói dự định kỳ nghỉ, chia sẻ hoạt động khi có thời gian, nêu lý do không thể tham gia và kể lại kỳ nghỉ.",
    vocabFocus: "Kỳ nghỉ & lễ tết (휴일, 방학, 연휴, 설날, 추석), địa điểm du lịch (제주도, 설악산, 바다, 극장), động từ kế hoạch.",
    pronunciationNote: "Lưu âm hóa 설날 [설랄]; căng hóa trong -(으)ㄹ 때 [ㄹ때]; nối âm 끝난 후에.",
    cultureVi: "Các ngày lễ lớn (Tết Seollal, Trung Thu Chuseok) và văn hóa du lịch nội địa dịp nghỉ lễ ở Hàn Quốc.",
  },

  // ==================== YONSEI 2-1 (제1과 – 제5과) ====================
  {
    subUnits: [
      "1.1 처음 뵙겠습니다, 반갑습니다. (Tự giới thiệu trang trọng)",
      "1.2 저는 성격이 활발한 편이에요. (Miêu tả tính cách & sở trường)",
      "1.3 한국 문화를 좋아하기 때문에 왔어요. (Nêu lý do học tập/công việc)",
      "1.4 무엇이든지 물어보세요. (Giao tiếp làm quen nơi học/làm việc)",
    ],
    functionsVi: "Giới thiệu bản thân sâu hơn trong bối cảnh trường học/công sở, nêu lý do, tính cách và đề nghị hỗ trợ.",
    vocabFocus: "Tính cách & năng lực (성격, 활발하다, 조용하다, 친절하다, 전공, 직장), giao tiếp làm quen (처음 뵙겠습니다, 취미, 특기).",
    pronunciationNote: "Căng hóa trong 성격 [성껵], 직장 [직짱]; mũi hóa 뵙겠습니다 [봽겓씀니다].",
    cultureVi: "Cách trao danh thiếp, chào hỏi và tạo ấn tượng tốt trong môi trường học đường và công sở Hàn Quốc.",
  },
  {
    subUnits: [
      "2.1 김치찌개를 만들어 본 적이 있어요? (Hỏi đáp trải nghiệm ẩm thực)",
      "2.2 한국 음식을 만들 줄 알아요. (Nói khả năng nấu nướng)",
      "2.3 식탁에서 소리를 내면 안 돼요. (Nêu quy tắc & điều cấm)",
      "2.4 매운 음식을 잘 먹게 되었어요. (Kể sự thay đổi khẩu vị)",
    ],
    functionsVi: "Kể trải nghiệm thưởng thức/nấu món Hàn, hướng dẫn cách làm món ăn đơn giản và nói về phép lịch sự bàn ăn.",
    vocabFocus: "Món Hàn truyền thống (삼계탕, 잡채, 김치찌개, 떡볶이), nguyên liệu & cách nấu (끓이다, 볶다, 썰다, 넣다, 섞다), gia vị.",
    pronunciationNote: "Patchim đôi 끓이다 [끄리다]; nối âm 먹어 봤어요 [머거 봐써요]; căng hóa 줄 알아요.",
    cultureVi: "Ẩm thực theo mùa (ăn Samgyetang ngày nóng, ăn canh bánh gạo dịp Tết) và lễ nghi ăn uống truyền thống.",
  },
  {
    subUnits: [
      "3.1 값이 싼 데다가 품질도 좋아요. (Đánh giá nhiều ưu điểm sản phẩm)",
      "3.2 이 가방은 선물로 살 만해요. (Gợi ý món đồ đáng mua)",
      "3.3 한번 입어 봐도 돼요? (Xin phép thử đồ & chọn kích cỡ)",
      "3.4 이 옷이 저한테 잘 어울리는 것 같아요. (Nhận xét & đổi trả hàng)",
    ],
    functionsVi: "So sánh sản phẩm, xin phép thử đồ, nhận xét trang phục và trao đổi về khuyến mãi, đổi trả hàng.",
    vocabFocus: "Mua sắm nâng cao (품질, 디자인, 사이즈, 할인, 영수증, 교환, 환불), động từ thử & chọn (입어 보다, 신어 보다, 어울리다, 고르다).",
    pronunciationNote: "Nối âm 할인 [하린], 입어 봐도 [이버 봐도]; căng hóa 값 [갑], 값이 [갑씨].",
    cultureVi: "Chợ đêm, khu mua sắm phổ biến ở Seoul (Myeongdong, Hongdae) và quy định đổi trả hàng có hóa đơn.",
  },
  {
    subUnits: [
      "4.1 이번 주말에 집들이를 하려고 해요. (Mời khách đến nhà/dự tiệc)",
      "4.2 어떤 선물을 사 갈지 모르겠어요. (Bàn bạc chọn quà phù hợp)",
      "4.3 음식을 많이 준비하셨네요! (Khen ngợi & cảm ơn chủ nhà)",
      "4.4 초대해 주셔서 정말 감사합니다. (Đáp lời mời & chào ra về)",
    ],
    functionsVi: "Viết/nói lời mời, hỏi ý kiến chọn quà tặng, khen ngợi đồ ăn và ứng xử lịch sự khi đi dự tiệc tân gia.",
    vocabFocus: "Tiệc & quà tặng (초대, 집들이, 생일, 선물, 세제, 휴지, 꽃다발), từ chuẩn bị tiệc (초대하다, 준비하다, 대접하다, 축하하다).",
    pronunciationNote: "Nối âm 집들이 [집뜨리]; bật hơi hóa 축하하다 [추카하다]; kính ngữ 주셔서.",
    cultureVi: "Văn hóa tân gia (집들이) ở Hàn Quốc: ý nghĩa tặng giấy vệ sinh và bột giặt chúc gia chủ sung túc.",
  },
  {
    subUnits: [
      "5.1 시청에 가려면 몇 호선을 타야 해요? (Hỏi cách chuyển tuyến)",
      "5.2 여기서 얼마나 걸리는지 알아요? (Hỏi thông tin quãng đường)",
      "5.3 버스를 타고 가다가 내렸어요. (Kể sự cố hoặc chuyển hành động)",
      "5.4 지하철이 훨씬 편해 보여요. (So sánh phương tiện & đưa nhận xét)",
    ],
    functionsVi: "Hỏi cách chuyển tuyến tàu/xe, hỏi thông tin giao thông gián tiếp, kể tình huống phát sinh trên đường đi.",
    vocabFocus: "Giao thông đô thị (호선, 환승역, 출구, 횡단보도, 신호등, 주차장, 교통사고, 분실물), động từ di chuyển (갈아타다, 건너다, 막히다).",
    pronunciationNote: "Căng hóa 출구 [출꾸], 목적지 [목쩍찌]; nối âm 걸리는지, 갈아타다 [가라타다].",
    cultureVi: "Cách xem sơ đồ tuyến tàu điện ngầm Seoul, lối ra (출구) và trung tâm tìm đồ thất lạc (분실물 센터).",
  },

  // ==================== YONSEI 2-2 (제6과 – 제10과) ====================
  {
    subUnits: [
      "6.1 기다리는 동안 신청서를 쓰세요. (Làm thủ tục tại ngân hàng/bưu điện)",
      "6.2 배편에 비해서 항공편이 빨라요. (So sánh dịch vụ gửi hàng)",
      "6.3 언제 도착할지 모르겠어요. (Hỏi thời gian & chi phí dịch vụ)",
      "6.4 통장을 만들고 싶은데 도와주시겠어요? (Nhờ nhân viên hướng dẫn)",
    ],
    functionsVi: "Giao dịch tại bưu điện, ngân hàng, thư viện, văn phòng xuất nhập cảnh; so sánh dịch vụ và yêu cầu lịch sự.",
    vocabFocus: "Cơ quan công cộng (우체국, 은행, 도서관, 출입국관리사무소), thủ tục (소포, 택배, 계좌, 통장, 송금, 신청서, 여권, 외국인등록증).",
    pronunciationNote: "Biến âm 등록증 [등녹쯩]; nối âm 우체국에서 [우체구게서]; căng hóa 택배 [택빼].",
    cultureVi: "Cách sử dụng dịch vụ ngân hàng, gửi bưu kiện quốc tế (EMS) và thư viện công cộng tại Hàn Quốc.",
  },
  {
    subUnits: [
      "7.1 지금 회의 중인데 메모를 남기시겠어요? (Nghe máy & ghi lời nhắn)",
      "7.2 내일 3시에 만나기로 했어요. (Hẹn gặp & xác nhận lịch hẹn)",
      "7.3 서류를 미리 준비해 놓았어요. (Thông báo việc đã chuẩn bị sẵn)",
      "7.4 전화를 잘못 거셨습니다. (Xử lý nhầm số & hẹn gọi lại)",
    ],
    functionsVi: "Xử lý tình huống nghe gọi khi bận, ghi lại lời nhắn, xác nhận hoặc thay đổi lịch hẹn qua điện thoại.",
    vocabFocus: "Giao tiếp điện thoại (메모, 부재중, 통화, 연락처, 약속 변경, 취소), động từ chuẩn bị & nhắn tin (남기다, 전하다, 예약하다, 미루다).",
    pronunciationNote: "Nối âm 놓았어요 [노아써요]; lưu âm hóa 연락처 [열락처]; ngữ điệu câu hỏi lịch sự -는데.",
    cultureVi: "Quy tắc ứng xử khi gọi điện công việc, gửi tin nhắn lịch sự và xác nhận lại lịch hẹn ở Hàn Quốc.",
  },
  {
    subUnits: [
      "8.1 건강을 위해서 매일 운동해요. (Nói mục đích chăm sóc sức khỏe)",
      "8.2 병원에 가 보는 게 좋겠어요. (Khuyên đi khám & chăm sóc bệnh)",
      "8.3 이 약은 식후 30분에 드셔야 해요. (Nghe dặn dò của bác sĩ/dược sĩ)",
      "8.4 감기약이나 두통약을 사야 해요. (Mô tả triệu chứng & mua thuốc)",
    ],
    functionsVi: "Mô tả triệu chứng bệnh, nghe tư vấn khám chữa bệnh, hiểu đơn thuốc và đưa lời khuyên bảo vệ sức khỏe.",
    vocabFocus: "Triệu chứng & bộ phận cơ thể (감기, 열, 기침, 두통, 소화, 배탈, 목), y tế (병원, 약국, 진료, 처방전, 주사, 내과, 치과).",
    pronunciationNote: "Bật hơi hóa 식후 [시쿠]; căng hóa 약국 [약꾹], 내과 [내꽈]; nối âm 아파서.",
    cultureVi: "Hệ thống phân khoa bệnh viện, bảo hiểm y tế quốc dân (건강보험) và quy trình mua thuốc theo đơn ở Hàn Quốc.",
  },
  {
    subUnits: [
      "9.1 제주도는 경치가 아름답기로 유명해요. (Giới thiệu điểm du lịch)",
      "9.2 사진만 봐도 아주 멋있어 보여요. (Bày tỏ ấn tượng về điểm đến)",
      "9.3 혼자 배낭여행을 해 본 적이 있어요. (Kể trải nghiệm du lịch)",
      "9.4 이번 연휴에는 사람이 많을 것 같아요. (Lập kế hoạch & dự đoán chuyến đi)",
    ],
    functionsVi: "Giới thiệu danh lam thắng cảnh, đặt phòng/vé, trao đổi kinh nghiệm và chia sẻ cảm nhận sau chuyến đi.",
    vocabFocus: "Du lịch (여행지, 숙소, 호텔, 항공권, 여권, 기념품, 경치, 일정, 예약), động từ (출발하다, 도착하다, 구경하다, 예약하다, 챙기다).",
    pronunciationNote: "Bật hơi hóa 예약하다 [예야카다]; căng hóa 숙소 [숙쏘]; nối âm 유명해요 [유명해요].",
    cultureVi: "Các điểm du lịch nổi tiếng của Hàn Quốc (Jeju, Gyeongju, Busan, Jeonju) và văn hóa du lịch cuối tuần.",
  },
  {
    subUnits: [
      "10.1 집은 넓으면 넓을수록 좋아요. (Nêu tiêu chí chọn nhà & đồ gia dụng)",
      "10.2 오늘이 쓰레기 버리는 날인 줄 알았어요. (Nói sự nhầm lẫn thường ngày)",
      "10.3 이사 때문에 집을 정리하고 있어요. (Kể việc chuyển nhà & dọn dẹp)",
      "10.4 친구 덕분에 이사가 빨리 끝났어요. (Cảm ơn sự giúp đỡ việc nhà)",
    ],
    functionsVi: "Nói về việc nhà, sửa chữa đồ đạc, quy định phân loại rác, chuyển nhà và cảm ơn người giúp đỡ.",
    vocabFocus: "Nhà cửa & việc nhà (이사, 월세, 보증금, 청소, 빨래, 분리수거, 고장, 수리, 가전제품), động từ (정리하다, 버리다, 고치다, 켜다, 끄다).",
    pronunciationNote: "Căng hóa -(으)ㄹ수록 [ㄹ쑤록], 덕분에 [덕뿌네]; nối âm 알았어요 [아라써요].",
    cultureVi: "Văn hóa thuê nhà Hàn Quốc (전세/월세), quy định phân loại rác thải sinh hoạt (분리수거) và túi rác quy định.",
  },

  // ==================== YONSEI 3-1 (제1과 – 제5과) ====================
  {
    subUnits: [
      "1.1 주말에 등산하니까 정말 상쾌하던데요. (Hồi tưởng trải nghiệm sở thích)",
      "1.2 사진 찍는 실력이 아주 좋으시네요! (Khen ngợi & cảm thán)",
      "1.3 저는 활동적인 취미를 즐기는 편이에요. (Nói khuynh hướng cá nhân)",
      "1.4 요즘은 집에서 쉬기만 해요. (So sánh thói quen giải trí)",
    ],
    functionsVi: "Trao đổi sâu về sở thích, hồi tưởng trải nghiệm đã qua, bày tỏ cảm thán và tường thuật lời đề nghị.",
    vocabFocus: "Sở thích & câu lạc bộ (동호회, 등산, 사진 촬영, 악기, 요리, 여가 생활, 실력, 스트레스 해소), tính từ khuynh hướng (활동적, 적극적).",
    pronunciationNote: "Căng hóa 활동적 [활똥적], 적극적 [적끅쩍]; ngữ điệu hồi tưởng -던데요.",
    cultureVi: "Văn hóa câu lạc bộ sở thích (동호회) và hoạt động giải trí cuối tuần của người Hàn.",
  },
  {
    subUnits: [
      "2.1 하마터면 지각할 뻔했어요. (Kể tình huống suýt gặp rắc rối)",
      "2.2 도서관에서 책을 빌려다가 집에서 읽어요. (Kể chuỗi hành động chuyển địa điểm)",
      "2.3 퇴근 시간이라서 차가 많이 막힐 텐데 일찍 나가세요. (Dự đoán & dặn dò)",
      "2.4 서두르다 보면 실수하기 마련이에요. (Nêu quy luật tất yếu đời sống)",
    ],
    functionsVi: "Kể lại sự cố suýt xảy ra trong ngày, đưa lời khuyên dựa trên dự đoán và đúc kết kinh nghiệm sống.",
    vocabFocus: "Tình huống hằng ngày (지각, 실수, 서두르다, 깜빡하다, 놓치다, 챙기다, 습관, 생활 리듬), phó từ (하마터면, 간신히, 결국).",
    pronunciationNote: "Căng hóa -(으)ㄹ 뻔하다 [ㄹ뻔하다], -(으)ㄹ 텐데 [ㄹ텐데]; nối âm 빌려다가.",
    cultureVi: "Văn hóa 'nhanh nhanh' (빨리빨리) trong đời sống đô thị Hàn Quốc và cách quản lý thời gian.",
  },
  {
    subUnits: [
      "3.1 수영이라든가 요가 같은 운동이 좋아요. (Liệt kê giải pháp sức khỏe)",
      "3.2 아침을 거르면 건강에 안 좋다고 하던데요. (Dẫn lại thông tin đã nghe)",
      "3.3 요즘 바빠서 회사에서 살다시피 해요. (Diễn đạt mức độ gần như)",
      "3.4 퇴근하는 길에 약국에 들렀어요. (Kể việc tiện đường làm)",
    ],
    functionsVi: "Tư vấn phương pháp giữ gìn sức khỏe, trích dẫn lời khuyên y tế đã nghe và kể thói quen sinh hoạt.",
    vocabFocus: "Sức khỏe hiện đại (건강 검진, 식습관, 수면 부족, 면역력, 피로, 체력, 영양제, 스트레스), động từ (관리하다, 유지하다, 예방하다).",
    pronunciationNote: "Mũi hóa 면역력 [며녕녁]; nối âm 들렀어요 [들러써요]; căng hóa -다시피.",
    cultureVi: "Thói quen chăm sóc sức khỏe, khám tổng quát định kỳ và ẩm thực bồi bổ (보양식) của người Hàn.",
  },
  {
    subUnits: [
      "4.1 저는 그저 구경했을 뿐이에요. (Khiêm tốn / giới hạn mức độ)",
      "4.2 이해한 척했지만 사실 잘 몰랐어요. (Miêu tả hành vi giả vờ)",
      "4.3 기분 전환도 할 겸 전시회에 갔어요. (Nêu hai mục đích song song)",
      "4.4 바빠서 밥을 먹는 둥 마는 둥 했어요. (Miêu tả hành động qua loa)",
    ],
    functionsVi: "Giới thiệu buổi diễn/triển lãm, bày tỏ cảm nhận sau khi xem phim/kịch và nêu mục đích tham gia hoạt động văn hóa.",
    vocabFocus: "Nghệ thuật & biểu diễn (공연, 뮤지컬, 연극, 전시회, 콘서트, 감상, 관객, 예매, 좌석, 감동적, 인상적).",
    pronunciationNote: "Căng hóa -(으)ㄹ 뿐이다 [ㄹ뿌니다], -(으)ㄹ 겸 [ㄹ꼄]; mũi hóa 관객 [관객].",
    cultureVi: "Khu phố sân khấu Daehangno (대학로), văn hóa thưởng thức nhạc kịch, triển lãm và quy tắc xem biểu diễn.",
  },
  {
    subUnits: [
      "5.1 첫인상만 보고 판단하면 오해하기 십상이에요. (Cảnh báo kết quả dễ xảy ra)",
      "5.2 실력이 뛰어날 뿐만 아니라 성격도 좋아요. (Khen nhiều ưu điểm)",
      "5.3 오랜만에 친구를 만나니 반갑기 이를 데 없어요. (Nhấn mạnh cảm xúc sâu sắc)",
      "5.4 그렇게 성실한 사람이 약속을 어길 턱이 없어요. (Khẳng định độ tin cậy)",
    ],
    functionsVi: "Miêu tả sâu về con người, tính cách, ấn tượng đầu tiên và bày tỏ đánh giá, niềm tin về mối quan hệ xã hội.",
    vocabFocus: "Con người & quan hệ (첫인상, 성실하다, 신뢰, 오해, 배려, 인간관계, 장점, 단점, 갈등, 존중하다).",
    pronunciationNote: "Căng hóa 십상이다 [십쌍이다], 뿐만 아니라 [뿐마나니라]; nối âm 첫인상 [처딘상].",
    cultureVi: "Giá trị tình cảm gắn bó (정 · Jeong), phép ứng xử theo tuổi tác và cách xây dựng quan hệ lâu dài tại Hàn Quốc.",
  },

  // ==================== YONSEI 3-2 (제6과 – 제10과) ====================
  {
    subUnits: [
      "6.1 처음 모임에 나가면 누구나 어색하기 마련이에요. (Nêu tâm lý chung khi tụ họp)",
      "6.2 회식은 친해질 뿐만 아니라 정보도 나눌 수 있어요. (Phân tích lợi ích buổi gặp)",
      "6.3 갑자기 일이 생기는 바람에 모임에 못 갔어요. (Giải thích lý do vắng mặt bất ngờ)",
      "6.4 동창회와 송년회 문화를 비교해 봐요. (So sánh các loại hình tụ họp)",
    ],
    functionsVi: "Trao đổi về văn hóa gặp mặt, liên hoan công ty, giải thích lý do vắng mặt bất ngờ và bàn về lễ nghi giao lưu.",
    vocabFocus: "Văn hóa tụ họp (모임, 동창회, 회식, 송년회, 동호회, 참석, 불참, 분위기, 예절, 연락하다).",
    pronunciationNote: "Căng hóa 참석 [참석], 불참 [불참]; nối âm 생기는 바람에, 마련이에요 [마려니에요].",
    cultureVi: "Văn hóa liên hoan công ty (회식), họp lớp (동창회) và tiệc cuối năm (송년회) của người Hàn Quốc.",
  },
  {
    subUnits: [
      "7.1 1시에 보낸다는 것이 깜빡하고 늦게 보냈어요. (Giải thích sự nhầm lẫn ngoài ý muốn)",
      "7.2 중요한 파일을 실수로 지우고 말았어요. (Bày tỏ sự tiếc nuối khi lỡ làm hỏng)",
      "7.3 제가 착각했거든요, 정말 죄송합니다. (Trình bày nguyên nhân & xin lỗi chân thành)",
      "7.4 기분이 상했을까 봐 걱정했어요. (Thể hiện sự lo lắng & hàn gắn)",
    ],
    functionsVi: "Thừa nhận sai sót, giải thích nguyên nhân ngoài ý muốn, xin lỗi chân thành và xoa dịu đối phương.",
    vocabFocus: "Sai sót & xin lỗi (실수, 착각, 오해, 사과, 용서, 후회, 당황하다, 깜빡하다, 깨뜨리다, 사과하다).",
    pronunciationNote: "Căng hóa -(으)ㄹ까 봐 [ㄹ까봐], 착각 [착깍]; nối âm 말았어요 [마라써요].",
    cultureVi: "Cách xin lỗi đúng mực theo mức độ thân thiết/công việc và cách ứng xử khi nhận lời xin lỗi ở Hàn Quốc.",
  },
  {
    subUnits: [
      "8.1 자료도 찾을 겸 도서관에 갔어요. (Nêu mục đích học tập & nghiên cứu)",
      "8.2 이번 학기 수업은 거의 다 끝난 셈이에요. (Ước lượng tiến độ học tập)",
      "8.3 교수님 설명이 생각보다 쉽더라고요. (Chia sẻ cảm nhận thực tế về môn học)",
      "8.4 수강 신청과 발표 준비 요령을 나눠요. (Trao đổi kinh nghiệm học đại học)",
    ],
    functionsVi: "Trao đổi về đăng ký tín chỉ, bài thuyết trình, liên hệ giáo sư và chia sẻ kinh nghiệm học tập bậc đại học.",
    vocabFocus: "Đời sống đại học (수강 신청, 학점, 과제, 발표, 토론, 교수님, 선배, 후배, 장학금, 졸업).",
    pronunciationNote: "Căng hóa 학점 [학쩜]; nối âm 쉽더라고요 [쉽떠라고요], 끝난 셈이에요.",
    cultureVi: "Đời sống sinh viên đại học Hàn Quốc: văn hóa tiền bối–hậu bối (선후배), lễ hội trường (축제) và học nhóm.",
  },
  {
    subUnits: [
      "9.1 잠깐 시간 좀 내 주시겠어요? (Nhờ vả trang trọng & tế nhị)",
      "9.2 은행에 가는 김에 공과금도 내 주세요. (Nhờ tiện thể làm giúp)",
      "9.3 도와드리고 싶지만 선약이 있어서 어렵겠어요. (Từ chối khéo không làm mất lòng)",
      "9.4 부담스럽지 않게 부탁하고 거절하는 표현 (Ứng xử linh hoạt trong giao tiếp)",
    ],
    functionsVi: "Đưa ra lời nhờ vả lịch sự, nhờ tiện thể (-는 김에), và từ chối khéo léo kèm lý do hợp lý.",
    vocabFocus: "Nhờ vả & từ chối (부탁, 거절, 선약, 사정, 양해, 부담, 곤란하다, 흔쾌히, 거절하다, 부탁하다).",
    pronunciationNote: "Lưu âm hóa 곤란하다 [골라나다]; nối âm 가는 김에 [가는 기메], 선약이 [서냐기].",
    cultureVi: "Nghệ thuật từ chối gián tiếp, giữ thể diện (체면) và cách nói giảm nói tránh trong giao tiếp Hàn Quốc.",
  },
  {
    subUnits: [
      "10.1 어렸을 때 자주 놀던 골목이 많이 변했어요. (Hồi tưởng quá khứ -던)",
      "10.2 예전에는 손편지를 자주 썼던 것 같아요. (So sánh thói quen xưa và nay)",
      "10.3 디지털 기술의 발달로 생활이 크게 달라졌어요. (Phân tích sự biến đổi xã hội)",
      "10.4 과거와 현재의 생활 문화를 비교해 써요. (Viết đoạn so sánh chuẩn TOPIK II)",
    ],
    functionsVi: "Hồi tưởng kỷ niệm, so sánh đời sống quá khứ và hiện tại, phân tích tác động của công nghệ tới xã hội.",
    vocabFocus: "Biến đổi xã hội (과거, 현재, 변화, 추억, 전통, 현대, 기술 발달, 생활 방식, 비교하다, 달라지다).",
    pronunciationNote: "Căng hóa 발달 [발딸]; nối âm 변했어요 [벼내써요], 달라졌어요 [달라저써요].",
    cultureVi: "Sự chuyển mình nhanh chóng của xã hội Hàn Quốc từ quá khứ truyền thống sang đô thị hiện đại và kỷ nguyên số.",
  },
];
