export interface Scene {
  name: string;
  /** Who the app plays; sent to the AI prompt. */
  role: string;
  /** Fragments of a lesson's topicVi this scene practises. */
  topics: string[];
  /** The app's line, what the learner should answer, and one possible answer. */
  lines: [ko: string, hintVi: string, sampleKo: string][];
}

export const scenes: Scene[] = [
  {
    name: "Mua sắm",
    role: "nhân viên cửa hàng",
    topics: ["Mua sắm", "Online vs Offline"],
    lines: [
      ["어서 오세요. 무엇을 찾으세요?", "Nêu món đồ bạn muốn mua.", "바지를 사고 싶어요."],
      ["어떤 색을 좋아하세요?", "Nêu màu bạn thích với -을/를 좋아해요.", "저는 파란색을 좋아해요."],
      ["이건 어때요? 입어 보시겠어요?", "Hỏi xem bạn có thể thử đồ ở đâu.", "네, 어디에서 입어 볼 수 있어요?"],
      ["탈의실은 저쪽에 있어요. 더 필요한 게 있으세요?", "Hỏi giá hoặc cảm ơn để kết thúc.", "아니요, 이거 얼마예요?"],
    ],
  },
  {
    name: "Đặt lịch khám",
    role: "lễ tân phòng khám",
    topics: ["Bệnh viện", "Sức khỏe"],
    lines: [
      ["안녕하세요. 예약하셨나요?", "Hãy nói bạn muốn đặt lịch.", "아니요, 예약하고 싶어요."],
      ["언제 오실 수 있으세요?", "Nêu thứ và giờ với 에.", "금요일 오후 세 시에 갈 수 있어요."],
      ["성함이 어떻게 되세요?", "Dùng một tên giả để luyện giới thiệu.", "제 이름은 김민지예요."],
      ["예약이 완료되었습니다. 감사합니다.", "Xác nhận và chào tạm biệt.", "네, 금요일에 뵙겠습니다. 감사합니다."],
    ],
  },
  {
    name: "Phỏng vấn",
    role: "người phỏng vấn",
    topics: ["Phỏng vấn"],
    lines: [
      ["간단히 자기소개를 해 주세요.", "Giới thiệu ngắn bằng -입니다.", "안녕하십니까? 저는 한국어를 전공한 린입니다."],
      ["지원한 이유가 무엇입니까?", "Dùng -기 때문에 để nêu lý do.", "이 회사에서 한국어를 활용할 수 있기 때문에 지원했습니다."],
      ["어떤 경험이 있습니까?", "Nêu trải nghiệm với -(으)ㄴ 적이 있다.", "통역 아르바이트를 한 적이 있습니다."],
      ["마지막으로 질문이 있습니까?", "Đặt một câu hỏi lịch sự về công việc.", "신입 사원은 어떤 교육을 받습니까?"],
    ],
  },
  {
    name: "Làm quen bạn mới",
    role: "bạn học người Hàn mới gặp",
    topics: ["Chào hỏi"],
    lines: [
      ["안녕하세요? 처음 뵙겠습니다. 이름이 뭐예요?", "Chào và nói tên với -이에요/예요.", "안녕하세요? 저는 린이에요."],
      ["어느 나라 사람이에요?", "Nói bạn đến từ đâu.", "베트남 사람이에요."],
      ["지금 무슨 일을 하세요?", "Nói nghề nghiệp của bạn.", "저는 회사원이에요."],
      ["한국어를 왜 배워요?", "Nêu lý do với -고 싶어서.", "한국 친구를 사귀고 싶어서 배워요."],
    ],
  },
  {
    name: "Kể về gia đình",
    role: "bạn thân",
    topics: ["Gia đình"],
    lines: [
      ["가족이 몇 명이에요?", "Đếm số người với 명.", "우리 가족은 네 명이에요."],
      ["부모님은 어디에 사세요?", "Nói nơi bố mẹ sống, dùng kính ngữ -(으)세요.", "부모님은 하노이에 사세요."],
      ["형제가 있어요?", "Nói bạn có anh chị em hay không.", "네, 남동생이 한 명 있어요."],
      ["주말에 가족하고 보통 뭐 해요?", "Kể một việc cả nhà cùng làm.", "보통 가족하고 같이 저녁을 먹어요."],
    ],
  },
  {
    name: "Ở thư viện",
    role: "nhân viên thư viện",
    topics: ["Trường học", "Sách điện tử", "Giấc ngủ, Trí nhớ"],
    lines: [
      ["안녕하세요. 무엇을 도와드릴까요?", "Nói bạn muốn mượn sách.", "책을 빌리고 싶어요."],
      ["학생증이 있으세요?", "Trả lời và đưa thẻ.", "네, 여기 있어요."],
      ["몇 권 빌리실 거예요?", "Đếm số sách với 권.", "두 권 빌릴 거예요."],
      ["이 주일 안에 돌려주셔야 해요.", "Xác nhận hoặc hỏi về việc gia hạn.", "네, 알겠습니다. 더 오래 빌릴 수 있어요?"],
    ],
  },
  {
    name: "Hẹn gặp bạn",
    role: "bạn đang rủ đi chơi",
    topics: ["Thời gian", "Hẹn gặp"],
    lines: [
      ["이번 토요일에 시간 있어요?", "Trả lời bạn có rảnh không.", "네, 토요일 오후에 시간이 있어요."],
      ["그럼 몇 시에 만날까요?", "Đề nghị giờ với -(으)ㄹ까요?", "두 시에 만날까요?"],
      ["좋아요. 어디에서 만날까요?", "Đề nghị một địa điểm với 에서.", "학교 앞 카페에서 만나요."],
      ["혹시 늦으면 연락해 주세요.", "Hứa với -(으)ㄹ게요.", "네, 늦으면 꼭 전화할게요."],
    ],
  },
  {
    name: "Gọi món",
    role: "nhân viên nhà hàng",
    topics: ["Nhà hàng"],
    lines: [
      ["어서 오세요. 몇 분이세요?", "Nói số người đi cùng.", "두 명이에요."],
      ["주문하시겠어요?", "Gọi món với 주세요.", "비빔밥 하나하고 냉면 하나 주세요."],
      ["맵게 해 드릴까요?", "Nói bạn muốn cay hay không.", "아니요, 안 맵게 해 주세요."],
      ["음식은 맛있게 드셨어요?", "Khen món ăn và xin tính tiền.", "네, 맛있었어요. 계산해 주세요."],
    ],
  },
  {
    name: "Hỏi đường",
    role: "người đi đường tốt bụng",
    topics: ["Giao thông"],
    lines: [
      ["네, 무엇을 도와드릴까요?", "Hỏi đường đến ga với 어떻게 가요?", "지하철역에 어떻게 가요?"],
      ["이 길로 쭉 가다가 은행 앞에서 오른쪽으로 가세요.", "Nhắc lại chỗ rẽ để xác nhận.", "은행 앞에서 오른쪽으로 가요?"],
      ["네, 맞아요. 걸어서 십 분쯤 걸려요.", "Hỏi có xe buýt không.", "거기까지 가는 버스도 있어요?"],
      ["네, 저 정류장에서 5번 버스를 타세요.", "Cảm ơn.", "정말 감사합니다."],
    ],
  },
  {
    name: "Nói chuyện thời tiết",
    role: "đồng nghiệp",
    topics: ["Thời tiết"],
    lines: [
      ["오늘 날씨가 정말 덥지요?", "Đồng tình và nói cảm nhận.", "네, 어제보다 더 더워요."],
      ["베트남도 이렇게 더워요?", "So sánh với 보다.", "베트남이 한국보다 더 더워요."],
      ["어느 계절을 제일 좋아해요?", "Nêu mùa và lý do.", "시원해서 가을을 제일 좋아해요."],
      ["오후에 비가 올 것 같아요.", "Đáp lại bằng một lời khuyên.", "그럼 우산을 가져가세요."],
    ],
  },
  {
    name: "Sở thích cuối tuần",
    role: "bạn cùng câu lạc bộ",
    topics: ["Cuối tuần", "Văn hóa, Sự kiện"],
    lines: [
      ["취미가 뭐예요?", "Nêu sở thích với -는 것.", "제 취미는 사진을 찍는 것이에요."],
      ["언제부터 그걸 했어요?", "Nêu mốc bắt đầu với 부터.", "작년부터 했어요."],
      ["이번 주말에 전시회가 있는데 같이 갈래요?", "Nhận lời hoặc từ chối nhẹ nhàng.", "좋아요. 같이 가요."],
      ["표는 제가 예매할게요.", "Cảm ơn và đề nghị làm một việc.", "고마워요. 그럼 제가 점심을 살게요."],
    ],
  },
  {
    name: "Nhận phòng khách sạn",
    role: "lễ tân khách sạn",
    topics: ["Du lịch"],
    lines: [
      ["안녕하세요. 예약하셨습니까?", "Nói bạn đã đặt và nêu tên.", "네, 린이라는 이름으로 예약했어요."],
      ["며칠 동안 묵으실 겁니까?", "Nói số đêm.", "이틀 동안 묵을 거예요."],
      ["조식도 신청하시겠습니까?", "Trả lời và hỏi giờ ăn sáng.", "네, 아침 식사는 몇 시부터예요?"],
      ["일곱 시부터입니다. 여기 방 열쇠입니다.", "Hỏi mật khẩu Wi-Fi hoặc cảm ơn.", "감사합니다. 와이파이 비밀번호가 뭐예요?"],
    ],
  },
  {
    name: "Đổi và trả hàng",
    role: "nhân viên chăm sóc khách hàng",
    topics: ["Đổi hàng"],
    lines: [
      ["무엇을 도와드릴까요?", "Nói bạn muốn đổi món đã mua.", "어제 산 옷을 교환하고 싶어요."],
      ["무슨 문제가 있으세요?", "Nêu lý do với -아/어서.", "사이즈가 너무 작아서요."],
      ["영수증을 가지고 오셨어요?", "Trả lời và đưa hóa đơn.", "네, 영수증 여기 있어요."],
      ["큰 사이즈가 지금 없는데 어떻게 할까요?", "Chọn hoàn tiền hoặc chờ.", "그럼 환불해 주세요."],
    ],
  },
  {
    name: "Bưu điện và ngân hàng",
    role: "nhân viên giao dịch",
    topics: ["Bưu điện"],
    lines: [
      ["어서 오세요. 어떻게 오셨어요?", "Nói bạn muốn gửi bưu kiện.", "소포를 보내려고 왔어요."],
      ["어디로 보내실 거예요?", "Nêu nơi nhận với (으)로.", "베트남으로 보낼 거예요."],
      ["안에 무엇이 들어 있어요?", "Kể tên một hai món.", "옷하고 화장품이 들어 있어요."],
      ["빠른 우편은 삼만 원이에요. 괜찮으세요?", "Hỏi mất bao lâu.", "네, 며칠이나 걸려요?"],
    ],
  },
  {
    name: "Xin nghỉ phép",
    role: "trưởng nhóm ở công ty",
    topics: ["Công sở", "Làm việc từ xa"],
    lines: [
      ["네, 무슨 일이에요?", "Xin nghỉ một ngày một cách lịch sự.", "팀장님, 금요일에 하루 쉬어도 될까요?"],
      ["무슨 일이 있어요?", "Nêu lý do với -기 때문에.", "병원에 가야 하기 때문입니다."],
      ["금요일 회의 자료는 어떻게 할 거예요?", "Hứa hoàn thành trước.", "목요일까지 자료를 준비해 놓겠습니다."],
      ["알겠어요. 푹 쉬고 오세요.", "Cảm ơn lịch sự.", "감사합니다. 급한 일이 있으면 연락 주십시오."],
    ],
  },
  {
    name: "Xem phòng trọ",
    role: "nhân viên môi giới nhà",
    topics: ["Chuyển nhà", "hộ gia đình"],
    lines: [
      ["어떤 방을 찾으세요?", "Tả phòng bạn muốn với -(으)면 좋겠다.", "지하철역에서 가까우면 좋겠어요."],
      ["예산은 얼마쯤 생각하세요?", "Nêu tiền thuê tháng.", "월세는 오십만 원쯤 생각해요."],
      ["이 방은 어때요? 햇빛이 잘 들어와요.", "Hỏi về phí quản lý hoặc nội thất.", "좋네요. 관리비는 얼마예요?"],
      ["관리비는 오만 원이에요. 언제 이사하실 거예요?", "Nêu ngày dự định.", "다음 달 초에 이사하려고 해요."],
    ],
  },
  {
    name: "Mời và từ chối lịch sự",
    role: "đồng nghiệp mời tiệc",
    topics: ["Nhờ vả"],
    lines: [
      ["토요일에 우리 집에서 집들이를 하는데 올 수 있어요?", "Từ chối nhẹ nhàng, nêu lý do với -는데.", "가고 싶은데 토요일에 약속이 있어요."],
      ["아쉽네요. 일요일은 어때요?", "Nhận lời.", "일요일은 괜찮아요. 꼭 갈게요."],
      ["잘됐네요. 못 먹는 음식이 있어요?", "Nói món không ăn được.", "저는 매운 음식을 잘 못 먹어요."],
      ["알겠어요. 그럼 일요일에 봐요.", "Hỏi có cần mang gì không.", "제가 뭘 가져가면 좋을까요?"],
    ],
  },
  {
    name: "Trao đổi ý kiến xã hội",
    role: "người dẫn chương trình thảo luận",
    topics: ["Khảo sát", "Môi trường", "Bình cá nhân", "Trí tuệ nhân tạo"],
    lines: [
      ["요즘 일회용품 사용을 줄여야 한다는 의견이 많습니다. 어떻게 생각하십니까?", "Nêu quan điểm với -다고 생각하다.", "저도 일회용품을 줄여야 한다고 생각합니다."],
      ["그렇게 생각하시는 이유는 무엇입니까?", "Nêu lý do với -기 때문이다.", "쓰레기가 환경을 오염시키기 때문입니다."],
      ["그러면 개인이 할 수 있는 일은 무엇일까요?", "Đề xuất một việc cụ thể.", "텀블러를 가지고 다니는 것이 좋습니다."],
      ["마지막으로 한 말씀 해 주십시오.", "Tóm lại với 결국 hoặc 따라서.", "결국 작은 실천이 모여야 환경을 지킬 수 있습니다."],
    ],
  },
];

/** The scene matching a lesson topic, or the first one. */
export function sceneForTopic(topicVi = ""): number {
  return Math.max(0, scenes.findIndex((scene) => scene.topics.some((topic) => topicVi.includes(topic))));
}
