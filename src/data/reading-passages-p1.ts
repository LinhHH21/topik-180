import type { PassageRow } from "./reading-passages";

// Phase 1 (TOPIK 1): short present/past passages on the same scenario as the day, keyed
// "<scenario id>:<round>". Question rows: prompt, answer, three wrong options, explanation.
export const READING_PASSAGES_P1: Record<string, PassageRow> = {
  "p1-s1:2": {
    titleKo: "새 친구와의 첫 만남",
    sentences: [
      ["오늘 한국어 학원에서 새 친구를 만났어요.", "Hôm nay tôi gặp một người bạn mới ở trung tâm tiếng Hàn."],
      ["친구의 이름은 민수예요.", "Tên của bạn ấy là Minsu."],
      ["민수 씨는 스물다섯 살이고 대학생이에요.", "Minsu hai mươi lăm tuổi và là sinh viên đại học."],
      ["저는 민수 씨에게 제 이름과 고향을 말했어요.", "Tôi nói với Minsu tên và quê hương của mình."],
      ["우리는 앞으로 같이 공부하기로 했어요.", "Từ nay chúng tôi hẹn sẽ cùng nhau học."],
    ],
    questions: [
      ["Minsu bao nhiêu tuổi?", "25 tuổi (스물다섯 살)", "23 tuổi (스물세 살)", "30 tuổi (서른 살)", "19 tuổi (열아홉 살)", "Câu 3: '민수 씨는 스물다섯 살이고 대학생이에요.'"],
      ["Người viết đã nói với Minsu những gì?", "Tên và quê hương (이름과 고향)", "Nghề nghiệp và địa chỉ nhà", "Tuổi và số điện thoại", "Sở thích và gia đình", "Câu 4: '제 이름과 고향을 말했어요.'"],
    ],
  },
  "p1-s1:4": {
    titleKo: "새 회사의 첫 출근",
    sentences: [
      ["월요일 아침에 새 회사에 처음 출근했어요.", "Sáng thứ Hai tôi đi làm lần đầu ở công ty mới."],
      ["사무실에서 동료들에게 인사했어요.", "Tôi chào các đồng nghiệp ở văn phòng."],
      ["저는 제 이름을 말하고 잘 부탁드린다고 인사했어요.", "Tôi nói tên mình rồi chào: mong mọi người giúp đỡ."],
      ["동료들도 웃으면서 환영한다고 말해 주었어요.", "Các đồng nghiệp cũng mỉm cười nói chào mừng tôi."],
      ["처음에는 조금 떨렸지만 기분이 좋았어요.", "Lúc đầu tôi hơi run nhưng tâm trạng rất vui."],
    ],
    questions: [
      ["Người viết đi làm lần đầu vào lúc nào?", "Sáng thứ Hai (월요일 아침)", "Sáng thứ Sáu", "Chiều Chủ nhật", "Tối thứ Tư", "Câu 1: '월요일 아침에 새 회사에 처음 출근했어요.'"],
      ["Các đồng nghiệp đã đáp lại lời chào như thế nào?", "Mỉm cười và nói chào mừng (웃으면서 환영한다고)", "Không nói gì cả", "Hỏi tuổi của người viết", "Mời người viết đi ăn tối", "Câu 4: '동료들도 웃으면서 환영한다고 말해 주었어요.'"],
    ],
  },
  "p1-s2:2": {
    titleKo: "시골에 계신 할머니",
    sentences: [
      ["우리 할머니는 올해 일흔 살이세요.", "Bà tôi năm nay bảy mươi tuổi."],
      ["할머니는 시골에서 혼자 사세요.", "Bà sống một mình ở quê."],
      ["저는 방학마다 할머니 집에 가요.", "Kỳ nghỉ nào tôi cũng về nhà bà."],
      ["할머니는 저에게 맛있는 음식을 만들어 주세요.", "Bà nấu những món ăn ngon cho tôi."],
      ["저는 할머니와 이야기하는 시간이 제일 좋아요.", "Tôi thích nhất thời gian trò chuyện với bà."],
    ],
    questions: [
      ["Bà của người viết sống ở đâu?", "Ở quê, một mình (시골에서 혼자)", "Ở Seoul cùng cả gia đình", "Ở nước ngoài", "Ở ký túc xá", "Câu 2: '할머니는 시골에서 혼자 사세요.'"],
      ["Người viết đến nhà bà vào lúc nào?", "Mỗi kỳ nghỉ (방학마다)", "Mỗi buổi sáng", "Chỉ vào dịp sinh nhật", "Mỗi tối thứ Sáu", "Câu 3: '방학마다 할머니 집에 가요.'"],
    ],
  },
  "p1-s2:4": {
    titleKo: "제일 친한 친구",
    sentences: [
      ["제 가장 친한 친구는 지은이에요.", "Người bạn thân nhất của tôi là Jieun."],
      ["지은 씨와 저는 대학교에서 처음 만났어요.", "Tôi và Jieun gặp nhau lần đầu ở trường đại học."],
      ["지은 씨는 키가 크고 항상 친절해요.", "Jieun cao và lúc nào cũng thân thiện."],
      ["우리는 일주일에 한 번 같이 영화를 봐요.", "Mỗi tuần một lần chúng tôi cùng xem phim."],
      ["힘들 때 지은 씨는 제 이야기를 잘 들어 줘요.", "Khi tôi mệt mỏi, Jieun lắng nghe tôi rất kỹ."],
    ],
    questions: [
      ["Người viết gặp Jieun lần đầu ở đâu?", "Ở trường đại học (대학교에서)", "Ở công ty", "Ở thư viện thành phố", "Ở nhà hàng", "Câu 2: '대학교에서 처음 만났어요.'"],
      ["Hai người cùng làm gì mỗi tuần một lần?", "Xem phim (영화를 봐요)", "Đi leo núi", "Học bơi", "Nấu ăn ở nhà", "Câu 4: '일주일에 한 번 같이 영화를 봐요.'"],
    ],
  },
  "p1-s3:2": {
    titleKo: "한국어 시험 준비",
    sentences: [
      ["다음 주 금요일에 한국어 시험이 있어요.", "Thứ Sáu tuần sau có bài thi tiếng Hàn."],
      ["그래서 요즘 매일 두 시간씩 공부해요.", "Vì vậy dạo này mỗi ngày tôi học hai tiếng."],
      ["먼저 새 단어를 외우고 그다음에 문법 문제를 풀어요.", "Trước tiên tôi học thuộc từ mới, sau đó giải bài tập ngữ pháp."],
      ["모르는 문제는 선생님께 질문해요.", "Bài nào không biết tôi hỏi thầy cô."],
      ["시험이 끝나면 친구들과 영화를 보러 갈 거예요.", "Thi xong tôi sẽ đi xem phim cùng bạn bè."],
    ],
    questions: [
      ["Bài thi tiếng Hàn diễn ra vào lúc nào?", "Thứ Sáu tuần sau (다음 주 금요일)", "Thứ Sáu tuần này", "Thứ Hai tuần sau", "Chủ nhật tuần sau", "Câu 1: '다음 주 금요일에 한국어 시험이 있어요.'"],
      ["Gặp bài không biết, người viết làm gì?", "Hỏi thầy cô (선생님께 질문해요)", "Bỏ qua bài đó", "Hỏi bố mẹ", "Tra trên mạng", "Câu 4: '모르는 문제는 선생님께 질문해요.'"],
    ],
  },
  "p1-s3:4": {
    titleKo: "우리 교실",
    sentences: [
      ["우리 교실은 3층에 있어요.", "Lớp học của chúng tôi ở tầng 3."],
      ["교실에는 책상이 열다섯 개 있고 칠판이 하나 있어요.", "Trong lớp có mười lăm cái bàn và một cái bảng."],
      ["학생은 모두 열다섯 명이에요.", "Tổng cộng có mười lăm học sinh."],
      ["우리 반 친구들은 베트남, 일본, 중국에서 왔어요.", "Các bạn trong lớp tôi đến từ Việt Nam, Nhật Bản và Trung Quốc."],
      ["수업 시간에는 한국어로만 이야기해요.", "Trong giờ học chúng tôi chỉ nói bằng tiếng Hàn."],
    ],
    questions: [
      ["Lớp học của người viết ở tầng mấy?", "Tầng 3 (3층)", "Tầng 1", "Tầng 5", "Tầng hầm", "Câu 1: '우리 교실은 3층에 있어요.'"],
      ["Trong giờ học, mọi người nói bằng thứ tiếng nào?", "Chỉ nói tiếng Hàn (한국어로만)", "Tiếng Việt", "Tiếng Nhật", "Tiếng Trung", "Câu 5: '수업 시간에는 한국어로만 이야기해요.'"],
    ],
  },
  "p1-s4:2": {
    titleKo: "주말 하루",
    sentences: [
      ["주말에는 아침 9시에 일어나요.", "Cuối tuần tôi thức dậy lúc 9 giờ sáng."],
      ["10시쯤 아침을 먹고 청소를 해요.", "Khoảng 10 giờ tôi ăn sáng rồi dọn dẹp."],
      ["오후 2시에는 친구를 만나서 커피를 마셔요.", "2 giờ chiều tôi gặp bạn và uống cà phê."],
      ["저녁 7시에 집에 와서 저녁을 먹어요.", "7 giờ tối tôi về nhà và ăn tối."],
      ["밤 12시쯤 자요.", "Khoảng 12 giờ đêm tôi đi ngủ."],
    ],
    questions: [
      ["Người viết gặp bạn lúc mấy giờ?", "2 giờ chiều (오후 2시)", "9 giờ sáng", "7 giờ tối", "12 giờ đêm", "Câu 3: '오후 2시에는 친구를 만나서 커피를 마셔요.'"],
      ["Sau bữa sáng, người viết làm gì?", "Dọn dẹp (청소를 해요)", "Đi làm", "Học tiếng Hàn", "Đi ngủ lại", "Câu 2: '10시쯤 아침을 먹고 청소를 해요.'"],
    ],
  },
  "p1-s4:4": {
    titleKo: "학원 시간표",
    sentences: [
      ["저는 화요일과 목요일 저녁에 한국어 학원에 가요.", "Tôi đến trung tâm tiếng Hàn vào tối thứ Ba và thứ Năm."],
      ["수업은 7시에 시작해서 9시에 끝나요.", "Lớp học bắt đầu lúc 7 giờ và kết thúc lúc 9 giờ."],
      ["학원은 회사에서 걸어서 10분 걸려요.", "Từ công ty đến trung tâm đi bộ mất 10 phút."],
      ["그래서 퇴근하고 저녁을 먹은 후에 갈 수 있어요.", "Vì vậy tôi có thể đi sau khi tan làm và ăn tối."],
      ["수업이 없는 날에는 집에서 숙제를 해요.", "Vào ngày không có lớp tôi làm bài tập ở nhà."],
    ],
    questions: [
      ["Lớp học kết thúc lúc mấy giờ?", "9 giờ (9시)", "7 giờ", "8 giờ", "10 giờ", "Câu 2: '7시에 시작해서 9시에 끝나요.'"],
      ["Trung tâm tiếng Hàn ở đâu so với công ty?", "Đi bộ 10 phút từ công ty (걸어서 10분)", "Ngay trong công ty", "Đi tàu điện 30 phút", "Đi xe buýt 1 tiếng", "Câu 3: '학원은 회사에서 걸어서 10분 걸려요.'"],
    ],
  },
  "p1-s5:2": {
    titleKo: "친구와 삼겹살",
    sentences: [
      ["어제 저녁에 친구와 삼겹살 식당에 갔어요.", "Tối qua tôi cùng bạn đến quán thịt ba chỉ nướng."],
      ["고기를 구워서 상추에 싸서 먹었어요.", "Chúng tôi nướng thịt rồi cuốn với rau diếp để ăn."],
      ["된장찌개도 하나 시켰는데 조금 짰어요.", "Chúng tôi gọi thêm một nồi canh tương nhưng hơi mặn."],
      ["친구가 물을 더 달라고 했어요.", "Bạn tôi xin thêm nước."],
      ["음식값은 제가 내고 친구는 커피를 샀어요.", "Tôi trả tiền ăn còn bạn mua cà phê."],
    ],
    questions: [
      ["Hai người ăn thịt nướng bằng cách nào?", "Cuốn với rau diếp (상추에 싸서)", "Ăn kèm với mì lạnh", "Cho vào canh", "Ăn không với cơm trắng", "Câu 2: '고기를 구워서 상추에 싸서 먹었어요.'"],
      ["Canh tương (된장찌개) có vị thế nào?", "Hơi mặn (조금 짰어요)", "Hơi cay", "Hơi ngọt", "Rất nhạt", "Câu 3: '된장찌개도 하나 시켰는데 조금 짰어요.'"],
    ],
  },
  "p1-s5:4": {
    titleKo: "처음 만든 김치볶음밥",
    sentences: [
      ["주말에 처음으로 집에서 김치볶음밥을 만들었어요.", "Cuối tuần tôi lần đầu làm cơm chiên kim chi ở nhà."],
      ["먼저 김치와 양파를 작게 잘랐어요.", "Trước tiên tôi thái nhỏ kim chi và hành tây."],
      ["프라이팬에 기름을 넣고 김치와 밥을 같이 볶았어요.", "Tôi cho dầu vào chảo rồi xào kim chi cùng cơm."],
      ["마지막에 계란 프라이를 위에 올렸어요.", "Cuối cùng tôi đặt trứng ốp la lên trên."],
      ["조금 짰지만 친구들이 맛있다고 했어요.", "Hơi mặn nhưng bạn bè bảo là ngon."],
    ],
    questions: [
      ["Người viết đã làm món gì?", "Cơm chiên kim chi (김치볶음밥)", "Canh kim chi", "Mì lạnh", "Cơm cuộn", "Câu 1: '김치볶음밥을 만들었어요.'"],
      ["Cuối cùng người viết đặt gì lên trên món ăn?", "Trứng ốp la (계란 프라이)", "Rau diếp", "Thịt bò", "Hành tây sống", "Câu 4: '마지막에 계란 프라이를 위에 올렸어요.'"],
    ],
  },
  "p1-s6:2": {
    titleKo: "마트에서 장보기",
    sentences: [
      ["오늘 퇴근 후에 마트에서 장을 봤어요.", "Hôm nay sau giờ làm tôi đi siêu thị mua đồ."],
      ["사과는 한 개에 천오백 원이고 우유는 한 개에 이천 원이에요.", "Táo 1.500 won một quả, sữa 2.000 won một hộp."],
      ["저는 사과 세 개와 우유 한 개를 샀어요.", "Tôi mua ba quả táo và một hộp sữa."],
      ["모두 육천오백 원이었어요.", "Tổng cộng là 6.500 won."],
      ["만 원을 내고 삼천오백 원을 받았어요.", "Tôi đưa 10.000 won và nhận lại 3.500 won."],
    ],
    questions: [
      ["Người viết đã mua những gì?", "Ba quả táo và một hộp sữa (사과 세 개와 우유 한 개)", "Một quả táo và ba hộp sữa", "Ba quả táo và ba hộp sữa", "Hai quả táo và một hộp sữa", "Câu 3: '사과 세 개와 우유 한 개를 샀어요.'"],
      ["Người viết nhận lại bao nhiêu tiền thừa?", "3.500 won (삼천오백 원)", "6.500 won", "1.500 won", "2.000 won", "Câu 5: '만 원을 내고 삼천오백 원을 받았어요.'"],
    ],
  },
  "p1-s6:4": {
    titleKo: "결혼식에 입을 옷",
    sentences: [
      ["다음 주에 친구 결혼식이 있어서 옷을 사러 갔어요.", "Tuần sau có đám cưới của bạn nên tôi đi mua quần áo."],
      ["백화점에서 파란색 원피스를 입어 봤어요.", "Ở trung tâm thương mại tôi mặc thử một chiếc váy liền màu xanh."],
      ["그런데 너무 짧아서 사지 않았어요.", "Nhưng nó quá ngắn nên tôi không mua."],
      ["다른 가게에서 검은색 원피스를 샀어요.", "Tôi mua một chiếc váy liền màu đen ở cửa hàng khác."],
      ["값이 십만 원이라서 조금 비쌌지만 마음에 들었어요.", "Giá 100.000 won nên hơi đắt nhưng tôi rất ưng."],
    ],
    questions: [
      ["Vì sao người viết không mua chiếc váy màu xanh?", "Vì nó quá ngắn (너무 짧아서)", "Vì nó quá đắt", "Vì nó quá rộng", "Vì cửa hàng đã đóng cửa", "Câu 3: '너무 짧아서 사지 않았어요.'"],
      ["Chiếc váy màu đen giá bao nhiêu?", "100.000 won (십만 원)", "10.000 won", "50.000 won", "1.000.000 won", "Câu 5: '값이 십만 원이라서 조금 비쌌지만...'"],
    ],
  },
  "p1-s7:2": {
    titleKo: "공항에서 호텔까지",
    sentences: [
      ["지난주에 베트남에서 친구가 서울에 왔어요.", "Tuần trước một người bạn từ Việt Nam đến Seoul."],
      ["저는 공항에서 친구를 만나서 같이 공항버스를 탔어요.", "Tôi gặp bạn ở sân bay rồi cùng đi xe buýt sân bay."],
      ["호텔이 명동에 있어서 버스로 한 시간쯤 갔어요.", "Khách sạn ở Myeongdong nên chúng tôi đi xe buýt khoảng một tiếng."],
      ["버스에서 내려서 호텔까지 걸어서 5분 걸렸어요.", "Xuống xe buýt, đi bộ đến khách sạn mất 5 phút."],
      ["친구는 서울이 크고 복잡하다고 했어요.", "Bạn tôi bảo Seoul vừa lớn vừa phức tạp."],
    ],
    questions: [
      ["Hai người đi từ sân bay đến Myeongdong bằng gì?", "Xe buýt sân bay (공항버스)", "Taxi", "Tàu điện ngầm", "Xe đạp", "Câu 2: '같이 공항버스를 탔어요.'"],
      ["Xuống xe buýt, đi đến khách sạn mất bao lâu?", "5 phút đi bộ (걸어서 5분)", "1 tiếng đi bộ", "10 phút đi taxi", "30 phút đi tàu", "Câu 4: '호텔까지 걸어서 5분 걸렸어요.'"],
    ],
  },
  "p1-s7:4": {
    titleKo: "길을 물어봤어요",
    sentences: [
      ["어제 처음 가는 식당을 찾아가고 있었어요.", "Hôm qua tôi đang tìm đến một quán ăn lần đầu đi."],
      ["길을 몰라서 지나가는 아주머니께 물어봤어요.", "Không biết đường nên tôi hỏi một cô đi ngang qua."],
      ["아주머니는 이 길로 쭉 가다가 편의점에서 왼쪽으로 가라고 하셨어요.", "Cô bảo tôi đi thẳng đường này rồi rẽ trái ở cửa hàng tiện lợi."],
      ["저는 감사하다고 인사하고 걸어갔어요.", "Tôi cảm ơn rồi đi tiếp."],
      ["편의점에서 왼쪽으로 돌자 식당이 바로 보였어요.", "Vừa rẽ trái ở cửa hàng tiện lợi tôi đã thấy ngay quán ăn."],
    ],
    questions: [
      ["Người viết đã hỏi đường ai?", "Một cô đi ngang qua (지나가는 아주머니)", "Một nhân viên cửa hàng tiện lợi", "Một cảnh sát", "Một người bạn", "Câu 2: '지나가는 아주머니께 물어봤어요.'"],
      ["Ở cửa hàng tiện lợi phải rẽ về hướng nào?", "Rẽ trái (왼쪽)", "Rẽ phải", "Đi thẳng", "Quay lại", "Câu 3: '편의점에서 왼쪽으로 가라고 하셨어요.'"],
    ],
  },
  "p1-s9:2": {
    titleKo: "배가 아파요",
    sentences: [
      ["어제 저녁에 너무 많이 먹어서 배가 아팠어요.", "Tối qua tôi ăn quá nhiều nên bị đau bụng."],
      ["밤에 잠을 잘 못 잤어요.", "Đêm đó tôi ngủ không ngon."],
      ["오늘 아침에 병원에 가니까 의사 선생님이 약을 먹고 쉬라고 하셨어요.", "Sáng nay tôi đến bệnh viện, bác sĩ bảo uống thuốc và nghỉ ngơi."],
      ["기름진 음식과 차가운 음식은 먹지 말라고 하셨어요.", "Bác sĩ dặn không được ăn đồ nhiều dầu mỡ và đồ lạnh."],
      ["그래서 오늘 점심에는 죽을 먹었어요.", "Vì vậy bữa trưa nay tôi ăn cháo."],
    ],
    questions: [
      ["Vì sao người viết bị đau bụng?", "Vì tối qua ăn quá nhiều (너무 많이 먹어서)", "Vì uống nhiều cà phê", "Vì không ăn sáng", "Vì ăn đồ quá cay", "Câu 1: '너무 많이 먹어서 배가 아팠어요.'"],
      ["Bác sĩ dặn không ăn loại đồ ăn nào?", "Đồ nhiều dầu mỡ và đồ lạnh (기름진 음식과 차가운 음식)", "Cháo và canh", "Rau và trái cây", "Cơm và kim chi", "Câu 4: '기름진 음식과 차가운 음식은 먹지 말라고 하셨어요.'"],
    ],
  },
  "p1-s9:4": {
    titleKo: "병원에 있는 친구",
    sentences: [
      ["지난주에 친구가 다리를 다쳐서 병원에 입원했어요.", "Tuần trước bạn tôi bị thương ở chân và nhập viện."],
      ["저는 일요일 오후에 꽃을 사서 병원에 갔어요.", "Chiều Chủ nhật tôi mua hoa rồi đến bệnh viện."],
      ["친구는 침대에 누워서 책을 읽고 있었어요.", "Bạn đang nằm trên giường đọc sách."],
      ["간호사 선생님이 하루에 두 번 친구의 다리를 확인해 줘요.", "Cô y tá kiểm tra chân cho bạn mỗi ngày hai lần."],
      ["친구는 다음 주 금요일에 집에 갈 수 있대요.", "Nghe nói thứ Sáu tuần sau bạn có thể về nhà."],
    ],
    questions: [
      ["Bạn của người viết bị thương ở đâu?", "Ở chân (다리)", "Ở tay", "Ở đầu", "Ở lưng", "Câu 1: '친구가 다리를 다쳐서 병원에 입원했어요.'"],
      ["Khi nào bạn có thể về nhà?", "Thứ Sáu tuần sau (다음 주 금요일)", "Chủ nhật tuần này", "Thứ Hai tuần này", "Ngày mai", "Câu 5: '다음 주 금요일에 집에 갈 수 있대요.'"],
    ],
  },
  "p1-s10:2": {
    titleKo: "동료들과 등산",
    sentences: [
      ["지난 토요일에 회사 동료들과 북한산에 갔어요.", "Thứ Bảy tuần trước tôi cùng đồng nghiệp đi núi Bukhansan."],
      ["아침 8시에 지하철역에서 만나서 같이 출발했어요.", "8 giờ sáng chúng tôi gặp nhau ở ga tàu điện rồi cùng xuất phát."],
      ["산에 올라가는 데 세 시간쯤 걸렸어요.", "Leo lên núi mất khoảng ba tiếng."],
      ["산 위에서 김밥을 먹고 서울을 구경했어요.", "Trên đỉnh núi chúng tôi ăn kimbap và ngắm Seoul."],
      ["많이 걸어서 힘들었지만 공기가 좋아서 기분이 좋았어요.", "Đi nhiều nên mệt nhưng không khí trong lành nên tôi thấy vui."],
    ],
    questions: [
      ["Mọi người ăn gì trên đỉnh núi?", "Kimbap (김밥)", "Cơm trộn", "Mì lạnh", "Bánh mì", "Câu 4: '산 위에서 김밥을 먹고 서울을 구경했어요.'"],
      ["Leo lên núi mất bao lâu?", "Khoảng 3 tiếng (세 시간쯤)", "Khoảng 30 phút", "Khoảng 1 tiếng", "Khoảng 8 tiếng", "Câu 3: '산에 올라가는 데 세 시간쯤 걸렸어요.'"],
    ],
  },
  "p1-s10:4": {
    titleKo: "수영을 배워요",
    sentences: [
      ["저는 한 달 전부터 수영을 배우고 있어요.", "Tôi đã học bơi được một tháng rồi."],
      ["일주일에 두 번, 수요일과 토요일에 수영장에 가요.", "Mỗi tuần hai lần, thứ Tư và thứ Bảy, tôi đến bể bơi."],
      ["처음에는 물이 무서워서 얼굴을 물에 넣지 못했어요.", "Lúc đầu tôi sợ nước nên không dám cho mặt xuống nước."],
      ["지금은 이십 미터를 헤엄칠 수 있어요.", "Bây giờ tôi có thể bơi được 20 mét."],
      ["다음 달에는 더 멀리 가고 싶어요.", "Tháng sau tôi muốn bơi xa hơn nữa."],
    ],
    questions: [
      ["Mỗi tuần người viết đi bơi mấy lần?", "Hai lần (두 번)", "Một lần", "Ba lần", "Mỗi ngày", "Câu 2: '일주일에 두 번...'"],
      ["Hiện nay người viết bơi được bao xa?", "20 mét (이십 미터)", "2 mét", "200 mét", "Chưa bơi được", "Câu 4: '지금은 이십 미터를 헤엄칠 수 있어요.'"],
    ],
  },
};
