import type { PassageRow } from "./reading-passages";

// Phase 3 (TOPIK 2/3): short expository passages in written style (-다), keyed
// "<scenario id>:<round>". Figures are illustrative. Question rows: prompt, answer, three
// wrong options, explanation.
export const READING_PASSAGES_P3: Record<string, PassageRow> = {
  "p3-s1:2": {
    titleKo: "대학생의 아르바이트 현황",
    sentences: [
      ["한 대학교가 재학생 천 명을 대상으로 아르바이트 경험을 조사했다.", "Một trường đại học đã khảo sát kinh nghiệm làm thêm của 1.000 sinh viên đang theo học."],
      ["응답자의 58%가 현재 아르바이트를 하고 있다고 답했다.", "58% người trả lời cho biết hiện đang đi làm thêm."],
      ["아르바이트를 하는 이유로는 생활비 마련이 가장 많았고, 학비 마련과 경험 쌓기가 그 뒤를 이었다.", "Về lý do đi làm thêm, kiếm sinh hoạt phí chiếm nhiều nhất, tiếp theo là kiếm học phí và tích lũy kinh nghiệm."],
      ["한편 아르바이트를 하는 학생 중 절반 이상은 공부할 시간이 부족하다고 느꼈다.", "Mặt khác, hơn một nửa số sinh viên đi làm thêm cảm thấy thiếu thời gian học."],
      ["이에 따라 학교는 근로 장학금을 늘려 학생들의 부담을 줄이겠다고 밝혔다.", "Theo đó, nhà trường cho biết sẽ tăng học bổng lao động để giảm gánh nặng cho sinh viên."],
    ],
    questions: [
      ["Lý do đi làm thêm được nhiều sinh viên nêu nhất là gì?", "Kiếm sinh hoạt phí (생활비 마련)", "Kiếm học phí", "Tích lũy kinh nghiệm", "Gặp gỡ bạn bè", "Câu 3: '생활비 마련이 가장 많았고...'"],
      ["Nhà trường cho biết sẽ làm gì để giảm gánh nặng cho sinh viên?", "Tăng học bổng lao động (근로 장학금)", "Giảm số giờ học", "Cấm sinh viên đi làm thêm", "Tăng học phí", "Câu 5: '근로 장학금을 늘려 학생들의 부담을 줄이겠다고 밝혔다.'"],
    ],
  },
  "p3-s1:4": {
    titleKo: "연령별 여가 활동 조사",
    sentences: [
      ["한 연구소가 성인 이천 명에게 주말에 주로 무엇을 하는지 물었다.", "Một viện nghiên cứu đã hỏi 2.000 người trưởng thành xem cuối tuần họ chủ yếu làm gì."],
      ["전체 응답자의 41%가 휴식을 가장 많이 선택했고, 그다음은 취미 활동(27%)과 운동(18%) 순이었다.", "41% tổng số người trả lời chọn nghỉ ngơi nhiều nhất, tiếp theo là sở thích (27%) và thể thao (18%)."],
      ["연령별로 보면 20대는 취미 활동을, 50대 이상은 운동을 선택한 비율이 상대적으로 높았다.", "Xét theo độ tuổi, nhóm 20 tuổi có tỷ lệ chọn sở thích tương đối cao, còn nhóm trên 50 tuổi chọn thể thao cao hơn."],
      ["이는 젊은 층이 집에서 즐길 수 있는 여가를 더 선호하기 때문으로 풀이된다.", "Điều này được giải thích là do giới trẻ ưa thích những hoạt động giải trí có thể làm ở nhà hơn."],
      ["연구소는 앞으로 연령에 맞는 여가 프로그램이 더 필요하다고 설명했다.", "Viện nghiên cứu giải thích rằng trong tương lai cần thêm các chương trình giải trí phù hợp với từng độ tuổi."],
    ],
    questions: [
      ["Hoạt động cuối tuần được chọn nhiều nhất là gì?", "Nghỉ ngơi (휴식)", "Hoạt động sở thích", "Thể thao", "Đi làm thêm", "Câu 2: '휴식을 가장 많이 선택했고...'"],
      ["Nhóm tuổi nào có tỷ lệ chọn thể thao tương đối cao?", "Nhóm từ 50 tuổi trở lên", "Nhóm 20 tuổi", "Cả hai nhóm như nhau", "Bài không nhắc đến", "Câu 3: '50대 이상은 운동을 선택한 비율이 상대적으로 높았다.'"],
    ],
  },
  "p3-s2:2": {
    titleKo: "배달 음식 시장의 성장",
    sentences: [
      ["최근 몇 년 사이 음식을 배달 앱으로 주문하는 사람이 빠르게 늘고 있다.", "Vài năm gần đây, số người đặt đồ ăn qua ứng dụng giao hàng đang tăng nhanh."],
      ["한 조사에 따르면 직장인의 63%가 한 달에 네 번 이상 배달 음식을 주문한다.", "Theo một khảo sát, 63% nhân viên văn phòng đặt đồ ăn giao tận nơi từ bốn lần trở lên mỗi tháng."],
      ["주문이 늘어난 이유로는 편리함이 가장 많이 꼽혔고 다양한 할인 쿠폰이 그 뒤를 이었다.", "Về lý do đơn hàng tăng, sự tiện lợi được nêu nhiều nhất, tiếp theo là các phiếu giảm giá đa dạng."],
      ["그러나 배달 수수료가 부담스럽고 포장 쓰레기가 늘어난다는 문제도 함께 지적되고 있다.", "Tuy nhiên, những vấn đề như phí giao hàng là gánh nặng và rác bao bì tăng lên cũng được chỉ ra."],
      ["이에 따라 일부 지역에서는 여러 번 쓸 수 있는 용기를 사용하는 배달 서비스를 시험적으로 운영하고 있다.", "Theo đó, một số khu vực đang chạy thử dịch vụ giao hàng dùng hộp đựng có thể tái sử dụng nhiều lần."],
    ],
    questions: [
      ["Lý do khiến đơn hàng tăng được nêu nhiều nhất là gì?", "Sự tiện lợi (편리함)", "Giá món ăn rẻ hơn", "Quán ăn đông khách", "Chất lượng món ăn tốt hơn", "Câu 3: '편리함이 가장 많이 꼽혔고...'"],
      ["Những vấn đề nào của dịch vụ giao hàng được chỉ ra?", "Phí giao hàng là gánh nặng và rác bao bì tăng", "Món ăn quá đắt và quá ít", "Giao hàng luôn bị chậm", "Không có ứng dụng cho người lớn tuổi", "Câu 4: '배달 수수료가 부담스럽고 포장 쓰레기가 늘어난다는 문제...'"],
    ],
  },
  "p3-s2:4": {
    titleKo: "중고 거래의 인기",
    sentences: [
      ["중고 물품을 사고파는 거래가 최근 크게 활발해지고 있다.", "Giao dịch mua bán đồ cũ gần đây đang trở nên sôi động hơn rất nhiều."],
      ["한 중고 거래 플랫폼의 이용자는 3년 사이에 두 배로 늘어 천만 명을 넘었다.", "Số người dùng của một nền tảng giao dịch đồ cũ đã tăng gấp đôi trong 3 năm và vượt 10 triệu người."],
      ["이용자들은 물가가 오르면서 새 제품보다 값이 싼 중고 제품을 찾게 되었다고 말한다.", "Người dùng cho biết khi vật giá tăng, họ bắt đầu tìm đồ cũ có giá rẻ hơn đồ mới."],
      ["또한 쓰지 않는 물건을 팔아 수입을 얻을 수 있다는 점도 인기의 이유로 꼽힌다.", "Ngoài ra, việc bán đồ không dùng để có thêm thu nhập cũng được coi là lý do khiến hình thức này được ưa chuộng."],
      ["다만 거래 과정에서 사기 피해가 생기기도 하므로 주의가 필요하다.", "Tuy nhiên, trong quá trình giao dịch cũng có thể xảy ra thiệt hại do lừa đảo nên cần cẩn trọng."],
    ],
    questions: [
      ["Số người dùng nền tảng đồ cũ này thay đổi thế nào trong 3 năm?", "Tăng gấp đôi, vượt 10 triệu người", "Giảm một nửa", "Không thay đổi", "Tăng gấp mười lần", "Câu 2: '3년 사이에 두 배로 늘어 천만 명을 넘었다.'"],
      ["Bài đọc khuyên người dùng cần chú ý điều gì?", "Thiệt hại do lừa đảo trong giao dịch (사기 피해)", "Sản phẩm luôn bị hỏng", "Giá bán quá cao", "Phí giao hàng đắt", "Câu 5: '거래 과정에서 사기 피해가 생기기도 하므로 주의가 필요하다.'"],
    ],
  },
  "p3-s3:2": {
    titleKo: "일회용 플라스틱 줄이기",
    sentences: [
      ["해마다 일회용 플라스틱 쓰레기가 늘어나는 것이 사회 문제가 되고 있다.", "Việc rác nhựa dùng một lần tăng lên hằng năm đang trở thành vấn đề xã hội."],
      ["특히 배달 음식 용기와 비닐봉지가 전체 플라스틱 쓰레기의 상당 부분을 차지한다.", "Đặc biệt, hộp đựng đồ ăn giao tận nơi và túi ni lông chiếm một phần đáng kể trong tổng lượng rác nhựa."],
      ["그래서 정부는 대형 마트에서 비닐봉지를 무료로 주는 것을 금지했다.", "Vì vậy chính phủ đã cấm các siêu thị lớn phát túi ni lông miễn phí."],
      ["이 정책이 시행된 뒤 장바구니를 가져오는 소비자가 눈에 띄게 늘었다.", "Sau khi chính sách này được thực hiện, số người tiêu dùng mang túi đi chợ riêng tăng lên rõ rệt."],
      ["하지만 쓰레기를 근본적으로 줄이려면 기업의 포장 방식도 함께 바뀌어야 한다.", "Tuy nhiên, muốn giảm rác từ gốc thì cách đóng gói của doanh nghiệp cũng phải thay đổi."],
    ],
    questions: [
      ["Chính phủ đã đưa ra biện pháp gì?", "Cấm siêu thị lớn phát túi ni lông miễn phí", "Cấm hoàn toàn việc bán đồ nhựa", "Phát miễn phí túi đi chợ cho dân", "Đóng cửa các siêu thị lớn", "Câu 3: '대형 마트에서 비닐봉지를 무료로 주는 것을 금지했다.'"],
      ["Theo bài đọc, để giảm rác từ gốc còn cần điều gì nữa?", "Doanh nghiệp thay đổi cách đóng gói (기업의 포장 방식)", "Người dân ăn ít hơn", "Tăng thêm thùng rác", "Nhập khẩu thêm nhựa", "Câu 5: '기업의 포장 방식도 함께 바뀌어야 한다.'"],
    ],
  },
  "p3-s3:4": {
    titleKo: "도시 숲의 효과",
    sentences: [
      ["최근 도시 곳곳에 작은 숲을 만드는 사업이 늘고 있다.", "Gần đây các dự án tạo những khu rừng nhỏ ở nhiều nơi trong thành phố đang tăng lên."],
      ["나무가 많은 곳은 여름철 기온이 주변보다 2~3도 낮은 것으로 조사되었다.", "Kết quả khảo sát cho thấy nơi nhiều cây có nhiệt độ mùa hè thấp hơn xung quanh 2–3 độ."],
      ["나무는 미세먼지를 줄이고 소음을 막아 주는 역할도 한다.", "Cây còn có vai trò giảm bụi mịn và chắn tiếng ồn."],
      ["이러한 효과 덕분에 도시 숲 근처에 사는 주민들의 만족도도 높게 나타났다.", "Nhờ những hiệu quả này, mức độ hài lòng của cư dân sống gần rừng đô thị cũng cao."],
      ["하지만 땅값이 비싼 도심에서 숲을 만들 공간을 찾기는 쉽지 않다는 어려움이 있다.", "Tuy nhiên có khó khăn là ở trung tâm thành phố đất đắt đỏ nên khó tìm được không gian để tạo rừng."],
    ],
    questions: [
      ["Nơi có nhiều cây vào mùa hè khác biệt thế nào so với xung quanh?", "Nhiệt độ thấp hơn 2–3 độ", "Nhiệt độ cao hơn 2–3 độ", "Không có sự khác biệt", "Mưa nhiều hơn", "Câu 2: '기온이 주변보다 2~3도 낮은 것으로 조사되었다.'"],
      ["Khó khăn khi tạo rừng đô thị là gì?", "Khó tìm không gian ở trung tâm vì giá đất đắt", "Cây không sống được ở thành phố", "Cư dân phản đối việc trồng cây", "Không có người chăm sóc cây", "Câu 5: '땅값이 비싼 도심에서 숲을 만들 공간을 찾기는 쉽지 않다.'"],
    ],
  },
  "p3-s4:2": {
    titleKo: "유연 근무제의 확대",
    sentences: [
      ["출퇴근 시간을 직원이 정할 수 있는 유연 근무제를 도입하는 회사가 늘고 있다.", "Ngày càng nhiều công ty áp dụng chế độ làm việc linh hoạt, cho nhân viên tự chọn giờ đi làm và tan làm."],
      ["이 제도에서는 하루 여덟 시간만 일하면 오전 7시에서 11시 사이에 출근할 수 있다.", "Theo chế độ này, chỉ cần làm đủ tám tiếng mỗi ngày thì có thể đi làm trong khoảng từ 7 đến 11 giờ sáng."],
      ["아이를 키우는 직원들은 등교 시간에 맞춰 출근할 수 있어서 만족도가 높다.", "Nhân viên đang nuôi con có thể đi làm theo giờ con đến trường nên mức hài lòng cao."],
      ["반면 팀원들의 근무 시간이 서로 달라 회의 시간을 정하기 어렵다는 불만도 나온다.", "Ngược lại cũng có phàn nàn rằng giờ làm của các thành viên khác nhau nên khó chọn giờ họp."],
      ["이를 해결하기 위해 일부 회사는 오후 2시부터 4시까지를 모두가 일하는 핵심 시간으로 정했다.", "Để giải quyết, một số công ty quy định từ 2 đến 4 giờ chiều là giờ cốt lõi mà mọi người đều làm việc."],
    ],
    questions: [
      ["Điều kiện để nhân viên được chọn giờ đi làm là gì?", "Làm đủ tám tiếng mỗi ngày (하루 여덟 시간)", "Làm ít hơn tám tiếng mỗi ngày", "Chỉ đi làm vào buổi chiều", "Phải đi làm đúng 7 giờ sáng", "Câu 2: '하루 여덟 시간만 일하면 ... 출근할 수 있다.'"],
      ["Một số công ty giải quyết khó khăn khi họp bằng cách nào?", "Quy định 2–4 giờ chiều là giờ cốt lõi (핵심 시간)", "Cấm tổ chức họp", "Bắt mọi người đến lúc 7 giờ", "Chỉ họp qua tin nhắn", "Câu 5: '오후 2시부터 4시까지를 모두가 일하는 핵심 시간으로 정했다.'"],
    ],
  },
  "p3-s4:4": {
    titleKo: "화상 회의의 장단점",
    sentences: [
      ["화상 회의로 업무를 진행하는 회사가 점점 많아지고 있다.", "Ngày càng có nhiều công ty tiến hành công việc bằng họp trực tuyến."],
      ["화상 회의는 장소에 구애받지 않아 이동 시간과 출장비를 줄일 수 있다.", "Họp trực tuyến không phụ thuộc vào địa điểm nên giảm được thời gian đi lại và chi phí công tác."],
      ["또 회의 내용이 자동으로 기록되어 나중에 다시 확인하기도 쉽다.", "Ngoài ra, nội dung cuộc họp được ghi lại tự động nên cũng dễ xem lại sau này."],
      ["그러나 인터넷 연결이 불안정하면 대화가 끊기고 상대의 표정을 파악하기 어렵다는 단점이 있다.", "Tuy nhiên có nhược điểm là nếu kết nối mạng không ổn định thì cuộc trò chuyện bị ngắt và khó nắm bắt biểu cảm của đối phương."],
      ["그래서 중요한 협상이나 처음 만나는 거래처와의 회의는 직접 만나서 하는 경우가 많다.", "Vì vậy các cuộc đàm phán quan trọng hoặc họp với đối tác lần đầu gặp thường được thực hiện bằng cách gặp trực tiếp."],
    ],
    questions: [
      ["Ưu điểm của họp trực tuyến được nêu trong bài là gì?", "Giảm thời gian đi lại và chi phí công tác", "Luôn có mạng ổn định", "Dễ đọc biểu cảm của đối phương", "Không cần chuẩn bị nội dung họp", "Câu 2: '이동 시간과 출장비를 줄일 수 있다.'"],
      ["Trường hợp nào thường vẫn họp gặp mặt trực tiếp?", "Đàm phán quan trọng hoặc họp với đối tác lần đầu gặp", "Họp giao ban hằng ngày", "Họp giữa các đồng nghiệp thân thiết", "Mọi cuộc họp trong công ty", "Câu 5: '중요한 협상이나 처음 만나는 거래처와의 회의는 직접 만나서...'"],
    ],
  },
  "p3-s5:2": {
    titleKo: "도서관의 변화",
    sentences: [
      ["최근 공공 도서관은 책을 빌려주는 공간을 넘어 문화 공간으로 변하고 있다.", "Gần đây thư viện công cộng đang chuyển từ nơi cho mượn sách thành không gian văn hóa."],
      ["많은 도서관이 시민을 위한 강좌와 전시회, 작은 음악회를 정기적으로 연다.", "Nhiều thư viện thường xuyên tổ chức các khóa học, triển lãm và những buổi hòa nhạc nhỏ cho người dân."],
      ["또 스마트폰으로 전자책을 무료로 빌릴 수 있는 서비스도 도입했다.", "Họ cũng đưa vào dịch vụ cho mượn sách điện tử miễn phí bằng điện thoại thông minh."],
      ["그 결과 도서관을 이용하는 20~30대 시민이 3년 전보다 약 40% 늘었다.", "Kết quả là số người dân độ tuổi 20–30 dùng thư viện đã tăng khoảng 40% so với 3 năm trước."],
      ["도서관은 앞으로도 시민들이 쉽게 찾을 수 있는 열린 공간을 목표로 하고 있다.", "Trong tương lai thư viện vẫn hướng tới là không gian mở mà người dân dễ dàng tìm đến."],
    ],
    questions: [
      ["Thư viện đã đưa vào dịch vụ mới nào?", "Cho mượn sách điện tử miễn phí qua điện thoại", "Bán sách giảm giá", "Mở nhà hàng trong thư viện", "Cho mượn máy tính xách tay", "Câu 3: '스마트폰으로 전자책을 무료로 빌릴 수 있는 서비스도 도입했다.'"],
      ["Số người dân 20–30 tuổi dùng thư viện đã thay đổi thế nào?", "Tăng khoảng 40% so với 3 năm trước", "Giảm khoảng 40%", "Tăng gấp đôi", "Không thay đổi", "Câu 4: '3년 전보다 약 40% 늘었다.'"],
    ],
  },
  "p3-s5:4": {
    titleKo: "오디오북의 인기",
    sentences: [
      ["눈으로 읽는 대신 귀로 듣는 오디오북을 이용하는 사람이 늘고 있다.", "Số người dùng sách nói, nghe bằng tai thay vì đọc bằng mắt, đang tăng lên."],
      ["오디오북은 운전하거나 설거지를 하는 동안에도 책 내용을 들을 수 있다는 장점이 있다.", "Sách nói có ưu điểm là có thể nghe nội dung sách ngay cả khi đang lái xe hoặc rửa bát."],
      ["한 조사에서는 오디오북 이용자의 70% 이상이 이동 중에 주로 듣는다고 답했다.", "Trong một khảo sát, hơn 70% người dùng sách nói cho biết họ chủ yếu nghe khi đang di chuyển."],
      ["그러나 내용이 어려운 책은 집중해서 듣기가 쉽지 않다는 의견도 있다.", "Tuy nhiên cũng có ý kiến cho rằng với sách có nội dung khó thì khó tập trung nghe."],
      ["전문가들은 책의 종류에 따라 읽기와 듣기를 적절히 섞어서 이용하라고 조언한다.", "Các chuyên gia khuyên nên kết hợp hợp lý giữa đọc và nghe tùy theo loại sách."],
    ],
    questions: [
      ["Phần lớn người dùng sách nói nghe vào lúc nào?", "Khi đang di chuyển (이동 중)", "Khi đang ngủ", "Khi đang học trên lớp", "Chỉ vào cuối tuần", "Câu 3: '70% 이상이 이동 중에 주로 듣는다고 답했다.'"],
      ["Các chuyên gia đưa ra lời khuyên gì?", "Kết hợp đọc và nghe tùy theo loại sách", "Chỉ nghe sách nói", "Không nên nghe sách nói", "Chỉ đọc sách giấy", "Câu 5: '읽기와 듣기를 적절히 섞어서 이용하라고 조언한다.'"],
    ],
  },
  "p3-s6:2": {
    titleKo: "혼밥의 일상화",
    sentences: [
      ["혼자 식당에서 밥을 먹는 혼밥은 더 이상 낯선 모습이 아니다.", "Việc ăn cơm một mình ở nhà hàng, gọi là 혼밥, không còn là hình ảnh xa lạ nữa."],
      ["과거에는 식당이 혼자 온 손님을 꺼리는 경우가 많았지만 요즘은 일인석을 따로 마련한 곳이 늘었다.", "Trước đây nhiều nhà hàng ngại khách đến một mình, nhưng gần đây những nơi bố trí riêng chỗ ngồi cho một người đã tăng lên."],
      ["한 설문 조사에서 20~30대 응답자의 72%가 일주일에 한 번 이상 혼밥을 한다고 답했다.", "Trong một khảo sát, 72% người trả lời ở độ tuổi 20–30 cho biết họ ăn một mình ít nhất một lần mỗi tuần."],
      ["이들은 혼밥의 장점으로 시간과 메뉴를 자유롭게 정할 수 있는 점을 꼽았다.", "Họ nêu ưu điểm của việc ăn một mình là có thể tự do chọn thời gian và thực đơn."],
      ["그러나 혼자 식사하는 일이 늘면서 사람들과 어울릴 기회가 줄어든다는 우려도 나온다.", "Tuy nhiên cũng có lo ngại rằng khi việc ăn một mình tăng lên thì cơ hội giao lưu với mọi người sẽ giảm đi."],
    ],
    questions: [
      ["Nhiều nhà hàng đã thay đổi như thế nào?", "Bố trí riêng chỗ ngồi cho khách đi một mình (일인석)", "Chỉ nhận khách đi theo nhóm", "Tăng giá cho khách đi một mình", "Đóng cửa vào buổi trưa", "Câu 2: '일인석을 따로 마련한 곳이 늘었다.'"],
      ["Ưu điểm của việc ăn một mình mà người trả lời nêu ra là gì?", "Tự do chọn thời gian và thực đơn", "Món ăn rẻ hơn", "Được phục vụ nhanh hơn", "Có nhiều bạn mới", "Câu 4: '시간과 메뉴를 자유롭게 정할 수 있는 점을 꼽았다.'"],
    ],
  },
  "p3-s6:4": {
    titleKo: "반려동물과 사는 가구",
    sentences: [
      ["최근 반려동물을 키우는 가구가 전체 가구의 네 집 중 한 집꼴로 늘어났다.", "Gần đây số hộ nuôi thú cưng đã tăng lên cỡ một trong bốn hộ."],
      ["특히 혼자 사는 사람들이 외로움을 덜기 위해 반려동물을 선택하는 경우가 많다.", "Đặc biệt nhiều người sống một mình chọn nuôi thú cưng để bớt cô đơn."],
      ["이에 따라 반려동물 사료와 용품 시장도 해마다 커지고 있다.", "Theo đó thị trường thức ăn và đồ dùng cho thú cưng cũng lớn dần theo từng năm."],
      ["한편 아파트에서 키우는 동물 때문에 이웃 사이에 갈등이 생기기도 한다.", "Mặt khác, đôi khi động vật nuôi trong chung cư gây ra mâu thuẫn giữa hàng xóm."],
      ["그래서 주민들이 서로 배려하고 규칙을 지키는 것이 중요하다.", "Vì vậy việc cư dân quan tâm đến nhau và tuân thủ quy tắc là rất quan trọng."],
    ],
    questions: [
      ["Vì sao nhiều người sống một mình chọn nuôi thú cưng?", "Để bớt cô đơn (외로움을 덜기 위해)", "Để tiết kiệm tiền", "Vì công ty yêu cầu", "Để trông nhà", "Câu 2: '외로움을 덜기 위해 반려동물을 선택하는 경우가 많다.'"],
      ["Mâu thuẫn giữa hàng xóm có thể xuất phát từ đâu?", "Động vật nuôi trong chung cư", "Tiếng ồn của xe cộ", "Rác thải sinh hoạt", "Giá thức ăn cho thú cưng", "Câu 4: '아파트에서 키우는 동물 때문에 이웃 사이에 갈등이 생기기도 한다.'"],
    ],
  },
  "p3-s7:2": {
    titleKo: "포장 쓰레기를 줄이는 방법",
    sentences: [
      ["온라인 쇼핑이 늘면서 택배 상자와 완충재 같은 포장 쓰레기도 함께 늘었다.", "Khi mua sắm trực tuyến tăng lên, rác bao bì như thùng giao hàng và vật liệu đệm cũng tăng theo."],
      ["이에 일부 쇼핑몰은 종이 완충재를 쓰거나 여러 번 쓸 수 있는 상자를 사용하기 시작했다.", "Trước tình hình đó, một số trang mua sắm bắt đầu dùng vật liệu đệm bằng giấy hoặc loại thùng có thể dùng nhiều lần."],
      ["이런 상자는 소비자가 물건을 받은 뒤 문 앞에 내놓으면 업체가 다시 가져간다.", "Loại thùng này sau khi người tiêu dùng nhận hàng chỉ cần đặt trước cửa thì công ty sẽ đến lấy lại."],
      ["업체 측은 이 방식으로 한 달에 약 10만 개의 일회용 상자를 아낄 수 있다고 밝혔다.", "Phía công ty cho biết bằng cách này mỗi tháng có thể tiết kiệm khoảng 100.000 thùng dùng một lần."],
      ["다만 상자를 회수하는 데 드는 비용이 부담이라는 점은 앞으로 해결해야 할 과제이다.", "Tuy nhiên, chi phí thu hồi thùng là gánh nặng, đây là vấn đề cần giải quyết trong tương lai."],
    ],
    questions: [
      ["Thùng tái sử dụng được thu hồi bằng cách nào?", "Khách đặt trước cửa, công ty đến lấy lại", "Khách tự mang đến bưu điện", "Khách phải vứt vào thùng rác", "Khách mang đến siêu thị", "Câu 3: '문 앞에 내놓으면 업체가 다시 가져간다.'"],
      ["Thách thức còn tồn tại của phương pháp này là gì?", "Chi phí thu hồi thùng là gánh nặng (상자를 회수하는 데 드는 비용)", "Thùng giấy quá nặng", "Khách hàng không muốn nhận thùng", "Hàng hóa dễ bị hư hỏng", "Câu 5: '상자를 회수하는 데 드는 비용이 부담이라는 점은 ... 과제이다.'"],
    ],
  },
  "p3-s7:4": {
    titleKo: "로컬 푸드 소비",
    sentences: [
      ["가까운 지역에서 생산한 농산물을 사 먹는 로컬 푸드 소비가 늘고 있다.", "Việc tiêu dùng thực phẩm địa phương, tức mua ăn nông sản sản xuất ở vùng gần, đang tăng lên."],
      ["로컬 푸드는 먼 곳으로 운반하는 과정이 짧아서 신선하고 운송 중에 나오는 탄소도 적다.", "Thực phẩm địa phương có quãng vận chuyển ngắn nên tươi và lượng carbon thải ra trong lúc vận chuyển cũng ít."],
      ["생산자 입장에서도 중간 유통 단계를 줄여 더 많은 수익을 얻을 수 있다.", "Đứng ở phía nhà sản xuất, họ cũng có thể giảm các khâu phân phối trung gian để thu được nhiều lợi nhuận hơn."],
      ["그래서 지방 도시를 중심으로 농민이 직접 농산물을 파는 직거래 장터가 확대되고 있다.", "Vì vậy các chợ bán trực tiếp, nơi nông dân tự bán nông sản, đang được mở rộng chủ yếu ở các thành phố địa phương."],
      ["그러나 계절에 따라 구할 수 있는 품목이 한정된다는 점은 소비자에게 불편으로 느껴질 수 있다.", "Tuy nhiên, việc các mặt hàng có thể mua bị giới hạn theo mùa có thể gây bất tiện cho người tiêu dùng."],
    ],
    questions: [
      ["Lợi ích về môi trường của thực phẩm địa phương là gì?", "Lượng carbon thải ra khi vận chuyển ít", "Không cần dùng nước", "Không tạo ra rác thải", "Có thể bảo quản vài năm", "Câu 2: '운송 중에 나오는 탄소도 적다.'"],
      ["Điều gì có thể gây bất tiện cho người tiêu dùng?", "Các mặt hàng bị giới hạn theo mùa", "Giá luôn đắt hơn siêu thị", "Không có chợ nào bán", "Chất lượng kém hơn", "Câu 5: '계절에 따라 구할 수 있는 품목이 한정된다.'"],
    ],
  },
  "p3-s8:2": {
    titleKo: "인턴 경험의 중요성",
    sentences: [
      ["취업을 준비하는 대학생들에게 인턴 경험은 점점 더 중요해지고 있다.", "Đối với sinh viên đang chuẩn bị xin việc, kinh nghiệm thực tập ngày càng trở nên quan trọng."],
      ["한 취업 포털의 조사에서 신입 사원을 뽑을 때 인턴 경험을 중요하게 본다는 기업이 열 곳 중 일곱 곳이었다.", "Trong khảo sát của một cổng thông tin việc làm, bảy trên mười doanh nghiệp cho biết họ coi trọng kinh nghiệm thực tập khi tuyển nhân viên mới."],
      ["인턴으로 일하면서 실제 업무를 경험하고 직장 분위기도 미리 알 수 있기 때문이다.", "Đó là vì làm thực tập sinh giúp trải nghiệm công việc thực tế và biết trước cả bầu không khí nơi làm việc."],
      ["하지만 일부 인턴 자리는 월급이 매우 적거나 단순한 업무만 시키는 경우도 있다.", "Tuy nhiên, một số vị trí thực tập có lương rất thấp hoặc chỉ giao những công việc đơn giản."],
      ["따라서 지원하기 전에 어떤 일을 배울 수 있는지 꼼꼼하게 확인해 볼 필요가 있다.", "Vì vậy trước khi nộp hồ sơ cần kiểm tra kỹ xem mình có thể học được việc gì."],
    ],
    questions: [
      ["Bao nhiêu doanh nghiệp coi trọng kinh nghiệm thực tập khi tuyển người?", "Bảy trên mười doanh nghiệp (열 곳 중 일곱 곳)", "Một trên mười doanh nghiệp", "Năm trên mười doanh nghiệp", "Tất cả doanh nghiệp", "Câu 2: '열 곳 중 일곱 곳이었다.'"],
      ["Trước khi nộp đơn thực tập, bài đọc khuyên làm gì?", "Kiểm tra kỹ xem có học được việc gì không", "Chọn nơi trả lương cao nhất", "Chọn nơi không có việc đơn giản", "Nộp đơn vào càng nhiều nơi càng tốt", "Câu 5: '어떤 일을 배울 수 있는지 꼼꼼하게 확인해 볼 필요가 있다.'"],
    ],
  },
  "p3-s8:4": {
    titleKo: "자기소개서 작성법",
    sentences: [
      ["자기소개서는 지원자가 자신을 회사에 알리는 첫 번째 기회이다.", "Bản tự giới thiệu là cơ hội đầu tiên để ứng viên giới thiệu bản thân với công ty."],
      ["많은 사람들이 성장 과정을 길게 쓰지만 채용 담당자는 지원 직무와 관련된 경험을 더 중요하게 본다.", "Nhiều người viết dài về quá trình trưởng thành, nhưng người phụ trách tuyển dụng coi trọng hơn những kinh nghiệm liên quan đến vị trí ứng tuyển."],
      ["따라서 경험을 쓸 때는 어떤 일을 했는지와 그 결과가 어땠는지를 구체적인 숫자로 보여 주는 것이 좋다.", "Vì vậy khi viết về kinh nghiệm, nên cho thấy bằng con số cụ thể là mình đã làm gì và kết quả ra sao."],
      ["또 다른 회사에도 그대로 낼 수 있는 일반적인 내용은 눈에 띄기 어렵다.", "Ngoài ra, những nội dung chung chung có thể nộp y nguyên cho công ty khác thì khó gây chú ý."],
      ["그러므로 지원하는 회사의 특징에 맞게 내용을 고쳐 쓰는 노력이 필요하다.", "Do đó cần nỗ lực chỉnh sửa nội dung cho phù hợp với đặc điểm của công ty mình ứng tuyển."],
    ],
    questions: [
      ["Người phụ trách tuyển dụng coi trọng loại thông tin nào hơn?", "Kinh nghiệm liên quan đến vị trí ứng tuyển (지원 직무와 관련된 경험)", "Quá trình trưởng thành viết thật dài", "Sở thích cá nhân", "Thành tích học tập ở tiểu học", "Câu 2: '지원 직무와 관련된 경험을 더 중요하게 본다.'"],
      ["Nội dung nào khó gây chú ý theo bài đọc?", "Nội dung chung chung nộp y nguyên cho công ty khác", "Nội dung có con số cụ thể", "Nội dung phù hợp với công ty", "Nội dung viết ngắn gọn", "Câu 4: '다른 회사에도 그대로 낼 수 있는 일반적인 내용은 눈에 띄기 어렵다.'"],
    ],
  },
  "p3-s9:2": {
    titleKo: "낮잠의 효과",
    sentences: [
      ["점심 식사 뒤에 졸음이 쏟아져 일에 집중하기 어려운 경험은 누구에게나 있다.", "Ai cũng từng có trải nghiệm buồn ngủ ập đến sau bữa trưa nên khó tập trung làm việc."],
      ["연구에 따르면 20분 이내의 짧은 낮잠은 집중력을 높이고 피로를 풀어 준다.", "Theo nghiên cứu, giấc ngủ trưa ngắn trong vòng 20 phút giúp tăng khả năng tập trung và giải tỏa mệt mỏi."],
      ["그러나 낮잠이 한 시간을 넘으면 깊은 잠에 빠져서 일어났을 때 오히려 더 피곤해질 수 있다.", "Tuy nhiên nếu giấc ngủ trưa vượt quá một tiếng thì sẽ rơi vào giấc ngủ sâu và khi thức dậy có thể còn mệt hơn."],
      ["또한 늦은 오후에 낮잠을 자면 밤에 잠드는 시간이 늦어질 수 있어서 주의해야 한다.", "Ngoài ra, nếu ngủ trưa vào cuối chiều thì giờ đi ngủ ban đêm có thể bị muộn nên cần chú ý."],
      ["따라서 낮잠은 이른 오후에 20분 정도만 자는 것이 가장 효과적이다.", "Vì vậy ngủ trưa hiệu quả nhất là chỉ ngủ khoảng 20 phút vào đầu giờ chiều."],
    ],
    questions: [
      ["Giấc ngủ trưa ngắn trong vòng 20 phút có tác dụng gì?", "Tăng tập trung và giải tỏa mệt mỏi", "Làm ngủ sâu hơn vào ban đêm", "Giúp nhớ lâu hơn", "Giúp giảm cân", "Câu 2: '집중력을 높이고 피로를 풀어 준다.'"],
      ["Nếu ngủ trưa quá một tiếng thì có thể xảy ra điều gì?", "Khi thức dậy có thể còn mệt hơn (더 피곤해질 수 있다)", "Buổi tối ngủ ngon hơn", "Tập trung tốt hơn", "Không có ảnh hưởng gì", "Câu 3: '낮잠이 한 시간을 넘으면 ... 오히려 더 피곤해질 수 있다.'"],
    ],
  },
  "p3-s9:4": {
    titleKo: "운동과 수면의 관계",
    sentences: [
      ["규칙적으로 운동하는 사람은 그렇지 않은 사람보다 잠을 더 깊게 잔다는 연구 결과가 있다.", "Có kết quả nghiên cứu cho thấy người tập thể dục đều đặn ngủ sâu hơn người không tập."],
      ["운동을 하면 몸의 체온이 올랐다가 서서히 내려가는데 이 과정이 잠드는 데 도움이 되기 때문이다.", "Lý do là khi tập thể dục, thân nhiệt tăng lên rồi từ từ hạ xuống, và quá trình này giúp dễ đi vào giấc ngủ."],
      ["그러나 잠자기 직전에 격렬한 운동을 하면 몸이 흥분 상태가 되어 오히려 잠들기 어려워진다.", "Tuy nhiên, nếu tập luyện cường độ cao ngay trước khi ngủ thì cơ thể sẽ bị kích thích nên ngược lại khó ngủ hơn."],
      ["그래서 전문가들은 저녁 운동은 잠들기 최소 세 시간 전에 끝내라고 권한다.", "Vì vậy các chuyên gia khuyên nên kết thúc việc tập buổi tối ít nhất ba tiếng trước khi ngủ."],
      ["잠이 오지 않는 날에는 가벼운 스트레칭이 도움이 될 수 있다.", "Vào những ngày không ngủ được, giãn cơ nhẹ nhàng có thể có ích."],
    ],
    questions: [
      ["Vì sao tập thể dục giúp dễ ngủ hơn?", "Vì thân nhiệt tăng rồi từ từ hạ xuống", "Vì cơ thể mệt đến mức không thể thức", "Vì tim đập chậm hơn cả ngày", "Vì ăn được nhiều hơn", "Câu 2: '체온이 올랐다가 서서히 내려가는데 이 과정이 잠드는 데 도움이 되기 때문이다.'"],
      ["Chuyên gia khuyên kết thúc buổi tập tối vào lúc nào?", "Ít nhất ba tiếng trước khi ngủ (최소 세 시간 전)", "Ngay trước khi đi ngủ", "Ít nhất một tiếng trước khi ngủ", "Chỉ tập vào buổi sáng", "Câu 4: '저녁 운동은 잠들기 최소 세 시간 전에 끝내라고 권한다.'"],
    ],
  },
  "p3-s10:2": {
    titleKo: "번역 프로그램의 발전",
    sentences: [
      ["인공지능 기술이 발전하면서 번역 프로그램의 정확도도 크게 높아졌다.", "Cùng với sự phát triển của công nghệ AI, độ chính xác của phần mềm dịch cũng tăng lên rất nhiều."],
      ["몇 년 전만 해도 어색한 문장이 많았지만 지금은 일상적인 대화나 글은 거의 자연스럽게 번역된다.", "Mới vài năm trước còn nhiều câu gượng gạo, nhưng giờ các cuộc hội thoại hay bài viết đời thường được dịch gần như tự nhiên."],
      ["덕분에 외국어를 잘 못해도 여행이나 쇼핑을 하는 데 큰 불편이 없어졌다.", "Nhờ đó, ngay cả khi không giỏi ngoại ngữ, việc đi du lịch hay mua sắm cũng không còn bất tiện lớn."],
      ["그러나 시나 소설처럼 감정과 문화가 담긴 글은 아직 사람이 번역한 것만큼 섬세하지 못하다.", "Tuy nhiên, những bài viết chứa đựng cảm xúc và văn hóa như thơ hay tiểu thuyết vẫn chưa tinh tế bằng bản do con người dịch."],
      ["따라서 번역 프로그램은 보조 도구로 활용하되 중요한 문서는 반드시 사람이 다시 확인해야 한다.", "Vì vậy nên dùng phần mềm dịch như công cụ hỗ trợ, nhưng các tài liệu quan trọng nhất định phải do con người kiểm tra lại."],
    ],
    questions: [
      ["Phần mềm dịch còn hạn chế ở loại văn bản nào?", "Thơ và tiểu thuyết chứa cảm xúc, văn hóa", "Hội thoại đời thường", "Bài viết khi đi du lịch", "Thông báo mua sắm", "Câu 4: '시나 소설처럼 감정과 문화가 담긴 글은 아직 ... 섬세하지 못하다.'"],
      ["Với tài liệu quan trọng, bài đọc khuyên điều gì?", "Con người nhất định phải kiểm tra lại", "Chỉ dùng phần mềm dịch là đủ", "Không cần dịch", "Dịch bằng nhiều phần mềm khác nhau", "Câu 5: '중요한 문서는 반드시 사람이 다시 확인해야 한다.'"],
    ],
  },
  "p3-s10:4": {
    titleKo: "온라인 강의의 확산",
    sentences: [
      ["인터넷으로 수업을 듣는 온라인 강의를 이용하는 학습자가 빠르게 늘고 있다.", "Số người học dùng các khóa học trực tuyến, học qua internet, đang tăng nhanh."],
      ["온라인 강의는 시간과 장소에 관계없이 원하는 수업을 반복해서 들을 수 있다는 장점이 있다.", "Khóa học trực tuyến có ưu điểm là có thể nghe lại nhiều lần bài học mình muốn, không phụ thuộc thời gian và địa điểm."],
      ["그래서 직장인이나 지방에 사는 학생들이 특히 많이 이용한다.", "Vì vậy người đi làm và học sinh sống ở các vùng tỉnh dùng đặc biệt nhiều."],
      ["하지만 강의를 끝까지 듣는 학습자의 비율은 10%도 되지 않는다는 조사 결과가 있다.", "Tuy nhiên có kết quả khảo sát cho thấy tỷ lệ người học nghe hết khóa học còn chưa đến 10%."],
      ["이를 높이기 위해 퀴즈와 학습 모임처럼 학습자의 참여를 이끄는 기능이 도입되고 있다.", "Để nâng tỷ lệ này, các tính năng thu hút người học tham gia như câu đố và nhóm học đang được đưa vào."],
    ],
    questions: [
      ["Những nhóm người nào dùng khóa học trực tuyến đặc biệt nhiều?", "Người đi làm và học sinh sống ở vùng tỉnh", "Chỉ trẻ em tiểu học", "Chỉ người nước ngoài", "Giáo viên đã nghỉ hưu", "Câu 3: '직장인이나 지방에 사는 학생들이 특히 많이 이용한다.'"],
      ["Vấn đề lớn của khóa học trực tuyến theo khảo sát là gì?", "Tỷ lệ người học nghe hết khóa chưa đến 10%", "Giá khóa học quá cao", "Không thể nghe lại bài", "Chỉ có thể học vào ban đêm", "Câu 4: '끝까지 듣는 학습자의 비율은 10%도 되지 않는다.'"],
    ],
  },
};
