import type { PassageRow } from "./reading-passages";

// Phase 2 (TOPIK 2): everyday passages with reasons, conditions and contrasts, keyed
// "<scenario id>:<round>". Question rows: prompt, answer, three wrong options, explanation.
export const READING_PASSAGES_P2: Record<string, PassageRow> = {
  "p2-s1:2": {
    titleKo: "모임 장소 정하기",
    sentences: [
      ["이번 주 금요일에 대학 동창 네 명이 모이기로 했는데 장소를 아직 정하지 못했어요.", "Thứ Sáu tuần này bốn người bạn cùng trường đại học hẹn gặp nhau nhưng vẫn chưa chọn được địa điểm."],
      ["민호는 회사가 있는 강남이 편하다고 했고, 지현이는 집에서 가까운 종로가 좋다고 했어요.", "Minho bảo Gangnam nơi có công ty thì tiện, còn Jihyun bảo Jongno gần nhà thì tốt."],
      ["저는 두 곳에서 모두 지하철로 쉽게 올 수 있는 시청역에서 만나자고 제안했어요.", "Tôi đề nghị gặp ở ga City Hall, nơi từ cả hai chỗ đều dễ đến bằng tàu điện."],
      ["모두 좋은 생각이라고 해서 시청역 4번 출구에서 7시에 만나기로 했어요.", "Mọi người đều bảo là ý hay nên chúng tôi hẹn gặp lúc 7 giờ ở cửa số 4 ga City Hall."],
      ["식당은 제가 오늘 안에 예약해 놓을 거예요.", "Quán ăn thì hôm nay tôi sẽ đặt sẵn."],
    ],
    questions: [
      ["Mọi người hẹn gặp nhau ở đâu?", "Cửa số 4 ga City Hall (시청역 4번 출구)", "Ga Gangnam", "Ga Jongno", "Cửa số 2 ga Hongik", "Câu 4: '시청역 4번 출구에서 7시에 만나기로 했어요.'"],
      ["Ai sẽ đặt quán ăn?", "Người viết (저)", "Minho", "Jihyun", "Một người bạn khác", "Câu 5: '식당은 제가 오늘 안에 예약해 놓을 거예요.'"],
    ],
  },
  "p2-s1:4": {
    titleKo: "바뀐 점심 약속",
    sentences: [
      ["어제 수진 씨에게서 문자 메시지가 왔어요.", "Hôm qua tôi nhận được tin nhắn của Sujin."],
      ["이번 주 일요일 점심 약속을 다음 주 토요일로 바꿀 수 있냐는 내용이었어요.", "Nội dung hỏi liệu có thể đổi hẹn bữa trưa Chủ nhật tuần này sang thứ Bảy tuần sau không."],
      ["수진 씨는 갑자기 부모님을 모시고 병원에 가야 한다고 했어요.", "Sujin nói đột xuất cô ấy phải đưa bố mẹ đến bệnh viện."],
      ["저는 걱정하지 말라고 답장을 보내고 식당 예약을 바꿨어요.", "Tôi nhắn lại bảo đừng lo rồi đổi lịch đặt quán."],
      ["부모님이 빨리 나으시면 좋겠다는 말도 덧붙였어요.", "Tôi còn thêm lời chúc mong bố mẹ cô ấy mau khỏe."],
    ],
    questions: [
      ["Sujin muốn dời cuộc hẹn sang khi nào?", "Thứ Bảy tuần sau (다음 주 토요일)", "Thứ Bảy tuần này", "Chủ nhật tuần sau", "Thứ Hai tuần sau", "Câu 2: '다음 주 토요일로 바꿀 수 있냐는 내용이었어요.'"],
      ["Vì sao Sujin phải đổi lịch hẹn?", "Phải đưa bố mẹ đi bệnh viện", "Phải đi công tác", "Quên mất cuộc hẹn", "Bị ốm nặng", "Câu 3: '부모님을 모시고 병원에 가야 한다고 했어요.'"],
    ],
  },
  "p2-s2:2": {
    titleKo: "부산행 KTX 표",
    sentences: [
      ["부산에 사는 친구를 만나러 이번 주말에 KTX를 타기로 했어요.", "Cuối tuần này tôi định đi tàu KTX để gặp người bạn sống ở Busan."],
      ["인터넷으로 예매하려고 했는데 토요일 아침 아홉 시 표는 이미 다 팔렸어요.", "Tôi định đặt vé qua mạng nhưng vé 9 giờ sáng thứ Bảy đã bán hết."],
      ["할 수 없이 한 시간 늦은 열 시 표를 샀어요.", "Đành phải mua vé 10 giờ, muộn hơn một tiếng."],
      ["서울에서 부산까지는 두 시간 반쯤 걸려요.", "Từ Seoul đến Busan mất khoảng hai tiếng rưỡi."],
      ["부산에 도착하면 친구와 같이 해운대에서 바닷바람을 쐴 거예요.", "Đến Busan tôi sẽ cùng bạn hóng gió biển ở Haeundae."],
    ],
    questions: [
      ["Vì sao người viết mua vé lúc 10 giờ?", "Vì vé 9 giờ đã bán hết", "Vì muốn ngủ thêm một tiếng", "Vì vé 10 giờ rẻ hơn", "Vì bạn hẹn gặp lúc 10 giờ", "Câu 2–3: '토요일 아침 아홉 시 표는 이미 다 팔렸어요 ... 열 시 표를 샀어요.'"],
      ["Đi từ Seoul đến Busan bằng KTX mất bao lâu?", "Khoảng hai tiếng rưỡi (두 시간 반쯤)", "Khoảng nửa tiếng", "Khoảng một tiếng", "Khoảng năm tiếng", "Câu 4: '서울에서 부산까지는 두 시간 반쯤 걸려요.'"],
    ],
  },
  "p2-s2:4": {
    titleKo: "호텔 예약 날짜 바꾸기",
    sentences: [
      ["다음 달 출장 때문에 제주도 여행 날짜를 바꿔야 했어요.", "Vì chuyến công tác tháng sau nên tôi phải đổi ngày đi Jeju."],
      ["호텔에 전화해서 예약한 날짜를 바꿀 수 있는지 물어봤어요.", "Tôi gọi khách sạn hỏi xem có đổi được ngày đã đặt không."],
      ["직원은 일주일 전까지는 수수료 없이 바꿀 수 있다고 대답했어요.", "Nhân viên trả lời rằng đến trước một tuần thì đổi không mất phí."],
      ["다행히 아직 열흘이 남아 있어서 날짜를 무료로 바꿀 수 있었어요.", "May mắn là còn mười ngày nên tôi đổi ngày miễn phí được."],
      ["대신 바뀐 날짜에는 바다가 보이는 방이 없어서 산이 보이는 방으로 옮겼어요.", "Thay vào đó, ngày mới không còn phòng nhìn ra biển nên tôi chuyển sang phòng nhìn ra núi."],
    ],
    questions: [
      ["Khi nào còn đổi ngày đặt phòng miễn phí được?", "Đến trước một tuần (일주일 전까지)", "Chỉ trong ngày đặt", "Đến sát ngày nhận phòng", "Không bao giờ miễn phí", "Câu 3: '일주일 전까지는 수수료 없이 바꿀 수 있다.'"],
      ["Sau khi đổi ngày, người viết ở loại phòng nào?", "Phòng nhìn ra núi (산이 보이는 방)", "Phòng nhìn ra biển", "Phòng nhìn ra thành phố", "Phòng nhìn ra sân vườn", "Câu 5: '산이 보이는 방으로 옮겼어요.'"],
    ],
  },
  "p2-s3:2": {
    titleKo: "사무실 스트레칭",
    sentences: [
      ["하루 종일 컴퓨터 앞에 앉아 있다 보니 어깨와 목이 자주 아팠어요.", "Ngồi trước máy tính cả ngày nên vai và cổ tôi hay bị đau."],
      ["그래서 한 시간마다 일어나서 오 분씩 스트레칭을 하기로 했어요.", "Vì vậy tôi quyết định cứ mỗi tiếng lại đứng dậy giãn cơ năm phút."],
      ["처음에는 일하다가 잊어버릴 때가 많아서 휴대폰에 알람을 맞춰 놓았어요.", "Lúc đầu đang làm việc tôi hay quên nên đã cài báo thức trên điện thoại."],
      ["이 습관을 두 주일쯤 계속했더니 어깨 통증이 많이 줄었어요.", "Duy trì thói quen này khoảng hai tuần thì cơn đau vai giảm nhiều."],
      ["요즘은 동료들도 저를 따라서 같이 스트레칭을 해요.", "Gần đây các đồng nghiệp cũng làm theo tôi và cùng giãn cơ."],
    ],
    questions: [
      ["Người viết giãn cơ theo nhịp nào?", "Mỗi tiếng giãn cơ 5 phút", "Mỗi 5 tiếng giãn cơ 1 phút", "Mỗi sáng giãn cơ 1 tiếng", "Chỉ giãn cơ khi tan làm", "Câu 2: '한 시간마다 일어나서 오 분씩 스트레칭을 하기로 했어요.'"],
      ["Sau khoảng hai tuần, điều gì thay đổi?", "Cơn đau vai giảm nhiều (어깨 통증이 많이 줄었어요)", "Đau vai nặng hơn", "Không có thay đổi gì", "Người viết đổi sang công việc khác", "Câu 4: '어깨 통증이 많이 줄었어요.'"],
    ],
  },
  "p2-s3:4": {
    titleKo: "아침을 먹는 이유",
    sentences: [
      ["저는 바쁘다는 이유로 오랫동안 아침을 먹지 않았어요.", "Vì lý do bận rộn nên đã lâu tôi không ăn sáng."],
      ["그런데 오전 열한 시쯤 되면 배가 고파서 일에 집중하기 어려웠어요.", "Nhưng khoảng 11 giờ sáng là tôi đói, khó tập trung làm việc."],
      ["의사 선생님은 아침을 거르면 점심에 많이 먹게 되어서 몸에 좋지 않다고 하셨어요.", "Bác sĩ nói rằng bỏ bữa sáng thì bữa trưa sẽ ăn nhiều, không tốt cho cơ thể."],
      ["그래서 요즘은 바나나와 삶은 계란으로 간단하게 아침을 먹어요.", "Vì thế dạo này tôi ăn sáng đơn giản với chuối và trứng luộc."],
      ["아침을 먹기 시작한 뒤부터는 오전에도 힘이 나요.", "Từ khi bắt đầu ăn sáng, buổi sáng tôi cũng có sức."],
    ],
    questions: [
      ["Theo bác sĩ, bỏ bữa sáng dẫn đến điều gì?", "Bữa trưa ăn nhiều, không tốt cho cơ thể", "Ngủ ngon hơn", "Giảm cân nhanh", "Không bị đói vào buổi sáng", "Câu 3: '아침을 거르면 점심에 많이 먹게 되어서 몸에 좋지 않다.'"],
      ["Hiện nay người viết ăn gì vào bữa sáng?", "Chuối và trứng luộc (바나나와 삶은 계란)", "Cơm và canh", "Bánh mì và sữa", "Mì gói", "Câu 4: '바나나와 삶은 계란으로 간단하게 아침을 먹어요.'"],
    ],
  },
  "p2-s4:2": {
    titleKo: "노트북 가방 반품",
    sentences: [
      ["지난주에 온라인 쇼핑몰에서 노트북 가방을 주문했어요.", "Tuần trước tôi đặt một chiếc cặp laptop trên trang mua sắm trực tuyến."],
      ["크기를 잘 보지 않고 주문해서 제 노트북이 들어가지 않았어요.", "Tôi đặt mà không xem kỹ kích thước nên laptop của tôi không bỏ vừa."],
      ["그래서 앱에서 반품을 신청했어요.", "Vì vậy tôi đăng ký trả hàng trên ứng dụng."],
      ["제 실수로 하는 반품이라서 배송비 삼천 원은 제가 내야 해요.", "Vì là trả hàng do lỗi của tôi nên phí vận chuyển 3.000 won tôi phải trả."],
      ["환불은 상품이 판매자에게 도착하고 나서 사흘 안에 받을 수 있대요.", "Nghe nói tiền hoàn sẽ về trong vòng ba ngày sau khi hàng đến tay người bán."],
    ],
    questions: [
      ["Vì sao người viết trả lại chiếc cặp?", "Vì laptop không bỏ vừa", "Vì cặp bị rách", "Vì giao nhầm màu", "Vì giá quá đắt", "Câu 2: '제 노트북이 들어가지 않았어요.'"],
      ["Ai phải trả phí vận chuyển 3.000 won?", "Người viết (제가 내야 해요)", "Người bán", "Công ty vận chuyển", "Trang mua sắm", "Câu 4: '배송비 삼천 원은 제가 내야 해요.'"],
    ],
  },
  "p2-s4:4": {
    titleKo: "마트 할인 행사",
    sentences: [
      ["우리 동네 마트에서 이번 주 금요일부터 일요일까지 할인 행사를 해요.", "Siêu thị khu tôi có đợt khuyến mãi từ thứ Sáu đến Chủ nhật tuần này."],
      ["과일은 삼십 퍼센트, 고기는 이십 퍼센트 싸게 팔아요.", "Trái cây giảm 30%, thịt giảm 20%."],
      ["회원 카드가 있으면 오천 원짜리 쿠폰도 받을 수 있어요.", "Nếu có thẻ thành viên còn được nhận phiếu giảm giá 5.000 won."],
      ["단, 쿠폰은 삼만 원 이상 사야 쓸 수 있어요.", "Tuy nhiên phải mua từ 30.000 won trở lên mới dùng được phiếu."],
      ["일요일 오후에는 사람이 많을 것 같아서 저는 금요일 저녁에 가려고 해요.", "Chủ nhật chiều chắc sẽ đông nên tôi định đi vào tối thứ Sáu."],
    ],
    questions: [
      ["Mức giảm giá của trái cây và thịt là bao nhiêu?", "Trái cây 30%, thịt 20%", "Trái cây 20%, thịt 30%", "Cả hai đều giảm 50%", "Chỉ có trái cây được giảm", "Câu 2: '과일은 삼십 퍼센트, 고기는 이십 퍼센트 싸게 팔아요.'"],
      ["Muốn dùng phiếu giảm giá 5.000 won cần điều kiện gì?", "Mua từ 30.000 won trở lên (삼만 원 이상)", "Mua từ 5.000 won trở lên", "Chỉ cần đến vào Chủ nhật", "Mua đúng 10 món", "Câu 4: '쿠폰은 삼만 원 이상 사야 쓸 수 있어요.'"],
    ],
  },
  "p2-s5:2": {
    titleKo: "막차를 놓친 날",
    sentences: [
      ["어젯밤에 회식이 늦게 끝나서 지하철 막차를 놓쳤어요.", "Đêm qua buổi liên hoan kết thúc muộn nên tôi lỡ chuyến tàu điện cuối."],
      ["택시를 타면 삼만 원쯤 나올 것 같아서 야간 버스를 타기로 했어요.", "Đi taxi chắc tốn khoảng 30.000 won nên tôi quyết định đi xe buýt đêm."],
      ["야간 버스는 밤 12시부터 새벽 5시까지 다니고 배차 간격은 삼십 분쯤 돼요.", "Xe buýt đêm chạy từ 12 giờ đêm đến 5 giờ sáng, khoảng cách giữa các chuyến khoảng 30 phút."],
      ["정류장에서 이십 분을 기다려서 겨우 버스를 탔어요.", "Tôi chờ ở trạm hai mươi phút mới lên được xe."],
      ["집에 도착하니 새벽 한 시가 넘었지만 택시보다 훨씬 싸게 왔어요.", "Về đến nhà thì đã quá 1 giờ sáng nhưng tôi đi rẻ hơn taxi rất nhiều."],
    ],
    questions: [
      ["Vì sao người viết chọn xe buýt đêm thay vì taxi?", "Vì đi taxi sẽ tốn khoảng 30.000 won", "Vì xe buýt đêm nhanh hơn taxi", "Vì không gọi được taxi", "Vì nhà ở ngay cạnh trạm xe buýt", "Câu 2: '택시를 타면 삼만 원쯤 나올 것 같아서 야간 버스를 타기로 했어요.'"],
      ["Xe buýt đêm chạy trong khoảng thời gian nào?", "Từ 12 giờ đêm đến 5 giờ sáng", "Từ 9 giờ tối đến 12 giờ đêm", "Từ 5 giờ sáng đến 9 giờ sáng", "Chạy suốt cả ngày", "Câu 3: '밤 12시부터 새벽 5시까지 다니고...'"],
    ],
  },
  "p2-s5:4": {
    titleKo: "임산부석",
    sentences: [
      ["어제 출근길 지하철에서 있었던 일이에요.", "Đây là chuyện xảy ra trên tàu điện sáng qua khi tôi đi làm."],
      ["사람이 너무 많아서 앉을 자리가 하나도 없었어요.", "Đông người đến mức không còn chỗ ngồi nào."],
      ["임산부석이 비어 있는 것을 보고 앉고 싶었지만 참았어요.", "Thấy ghế dành cho bà bầu còn trống, tôi muốn ngồi nhưng đã nhịn."],
      ["잠시 후 배가 많이 부른 여성이 지하철에 타서 그 자리에 앉았어요.", "Lát sau một phụ nữ bụng bầu lớn lên tàu và ngồi vào chỗ đó."],
      ["비어 있는 자리라도 꼭 필요한 사람을 위해 남겨 두는 것이 예절이라고 생각해요.", "Tôi nghĩ dù chỗ trống thì để dành cho người thật sự cần cũng là phép lịch sự."],
    ],
    questions: [
      ["Khi thấy ghế dành cho bà bầu còn trống, người viết làm gì?", "Muốn ngồi nhưng đã nhịn (앉고 싶었지만 참았어요)", "Ngồi xuống ngay", "Nhường cho người khác ngồi", "Đứng dậy bỏ đi", "Câu 3: '앉고 싶었지만 참았어요.'"],
      ["Cuối cùng ai đã ngồi vào ghế đó?", "Một phụ nữ mang thai (배가 많이 부른 여성)", "Một cụ già", "Một học sinh", "Chính người viết", "Câu 4: '배가 많이 부른 여성이 ... 그 자리에 앉았어요.'"],
    ],
  },
  "p2-s6:2": {
    titleKo: "은행 통장 만들기",
    sentences: [
      ["한국에서 월급을 받으려면 은행 통장이 있어야 해요.", "Ở Hàn Quốc muốn nhận lương thì phải có tài khoản ngân hàng."],
      ["저는 지난주에 외국인 등록증과 여권을 가지고 은행에 갔어요.", "Tuần trước tôi mang thẻ đăng ký người nước ngoài và hộ chiếu đến ngân hàng."],
      ["번호표를 뽑고 십 분쯤 기다린 다음에 창구에서 통장을 만들었어요.", "Tôi lấy số thứ tự, chờ khoảng mười phút rồi lập tài khoản ở quầy."],
      ["직원이 휴대폰에 은행 앱을 설치하는 방법도 알려 주었어요.", "Nhân viên còn chỉ cho tôi cách cài ứng dụng ngân hàng trên điện thoại."],
      ["이제는 은행에 가지 않아도 앱으로 돈을 보낼 수 있어서 편해요.", "Giờ không cần đến ngân hàng vẫn chuyển tiền được bằng ứng dụng nên rất tiện."],
    ],
    questions: [
      ["Người viết mang theo những giấy tờ nào đến ngân hàng?", "Thẻ đăng ký người nước ngoài và hộ chiếu", "Chỉ có hộ chiếu", "Hợp đồng lao động và sổ hộ khẩu", "Bằng lái xe và thẻ sinh viên", "Câu 2: '외국인 등록증과 여권을 가지고 은행에 갔어요.'"],
      ["Ngoài việc lập tài khoản, nhân viên còn hướng dẫn gì?", "Cách cài ứng dụng ngân hàng (은행 앱을 설치하는 방법)", "Cách đổi tiền sang đô la", "Cách xin visa mới", "Cách vay tiền mua nhà", "Câu 4: '은행 앱을 설치하는 방법도 알려 주었어요.'"],
    ],
  },
  "p2-s6:4": {
    titleKo: "해외 송금 앱",
    sentences: [
      ["매달 월급날이 되면 베트남에 계신 부모님께 생활비를 보내요.", "Mỗi tháng đến ngày lĩnh lương tôi gửi sinh hoạt phí cho bố mẹ ở Việt Nam."],
      ["은행 창구에서 보내면 수수료가 만 원 가까이 들어서 요즘은 송금 앱을 써요.", "Gửi ở quầy ngân hàng thì phí gần 10.000 won nên dạo này tôi dùng ứng dụng chuyển tiền."],
      ["앱은 수수료가 삼천 원 정도밖에 안 되고 몇 분 안에 도착해요.", "Ứng dụng chỉ mất khoảng 3.000 won phí và tiền đến trong vài phút."],
      ["다만 환율이 매일 바뀌기 때문에 보내기 전에 꼭 확인해야 해요.", "Có điều tỷ giá thay đổi hằng ngày nên trước khi gửi nhất định phải kiểm tra."],
      ["오늘은 환율이 어제보다 좋아서 평소보다 조금 더 보냈어요.", "Hôm nay tỷ giá tốt hơn hôm qua nên tôi gửi nhiều hơn bình thường một chút."],
    ],
    questions: [
      ["Vì sao dạo này người viết dùng ứng dụng chuyển tiền?", "Vì phí rẻ hơn gửi ở quầy ngân hàng", "Vì ngân hàng đã đóng cửa", "Vì ứng dụng không mất phí", "Vì bố mẹ yêu cầu như vậy", "Câu 2–3: '수수료가 만 원 가까이 들어서 ... 수수료가 삼천 원 정도밖에 안 되고'"],
      ["Vì sao trước khi gửi phải kiểm tra tỷ giá?", "Vì tỷ giá thay đổi mỗi ngày (환율이 매일 바뀌기 때문에)", "Vì tỷ giá chỉ đổi mỗi năm một lần", "Vì ngân hàng yêu cầu như vậy", "Vì phí chuyển tiền thay đổi theo tuần", "Câu 4: '환율이 매일 바뀌기 때문에 보내기 전에 꼭 확인해야 해요.'"],
    ],
  },
  "p2-s7:2": {
    titleKo: "영화관에 다녀와서",
    sentences: [
      ["지난 금요일에 친구와 한국 영화를 보러 영화관에 갔어요.", "Thứ Sáu tuần trước tôi cùng bạn đến rạp xem một bộ phim Hàn."],
      ["한국어 자막이 나오는 영화라서 내용을 이해하기가 훨씬 쉬웠어요.", "Phim có phụ đề tiếng Hàn nên dễ hiểu nội dung hơn nhiều."],
      ["영화 중간에 휴대폰을 보는 사람이 있어서 화면이 밝아져 방해가 되었어요.", "Giữa phim có người xem điện thoại, màn hình sáng lên gây phiền."],
      ["영화가 끝난 뒤에는 근처 카페에서 감상을 이야기했어요.", "Xem xong chúng tôi vào quán cà phê gần đó nói về cảm nhận."],
      ["다음에는 자막 없이 보는 것에 도전해 보고 싶어요.", "Lần sau tôi muốn thử thách xem phim không có phụ đề."],
    ],
    questions: [
      ["Vì sao người viết thấy dễ hiểu nội dung phim hơn?", "Vì phim có phụ đề tiếng Hàn", "Vì đã xem phim này nhiều lần", "Vì có người dịch trực tiếp", "Vì phim rất ngắn", "Câu 2: '한국어 자막이 나오는 영화라서 내용을 이해하기가 훨씬 쉬웠어요.'"],
      ["Sau khi xem phim, hai người làm gì?", "Vào quán cà phê gần đó nói về cảm nhận", "Về nhà ngủ", "Đi xem một bộ phim khác", "Đi mua sắm ở trung tâm thương mại", "Câu 4: '근처 카페에서 감상을 이야기했어요.'"],
    ],
  },
  "p2-s7:4": {
    titleKo: "콘서트 표 예매",
    sentences: [
      ["좋아하는 가수의 콘서트 표를 사려고 오후 두 시부터 컴퓨터 앞에서 기다렸어요.", "Để mua vé concert của ca sĩ yêu thích, tôi chờ trước máy tính từ 2 giờ chiều."],
      ["예매가 시작되자마자 사람이 몰려서 사이트가 몇 번이나 멈췄어요.", "Vừa mở bán thì người đổ vào nên trang web bị đứng mấy lần."],
      ["삼십 분 만에 겨우 이층 앞자리 표를 한 장 구했어요.", "Sau ba mươi phút tôi mới kiếm được một vé hàng ghế trước tầng hai."],
      ["같이 가려던 친구는 표를 구하지 못해서 아쉬워했어요.", "Người bạn định đi cùng không mua được vé nên rất tiếc."],
      ["콘서트는 다음 달 둘째 토요일에 열려요.", "Concert sẽ diễn ra vào thứ Bảy thứ hai của tháng sau."],
    ],
    questions: [
      ["Người viết đã mua được loại vé nào?", "Một vé hàng ghế trước tầng 2 (이층 앞자리 표를 한 장)", "Hai vé hàng ghế sau tầng 1", "Một vé đứng", "Không mua được vé nào", "Câu 3: '이층 앞자리 표를 한 장 구했어요.'"],
      ["Vì sao người bạn tiếc nuối?", "Vì không mua được vé (표를 구하지 못해서)", "Vì không có thời gian đi", "Vì không thích ca sĩ đó", "Vì concert bị hủy", "Câu 4: '표를 구하지 못해서 아쉬워했어요.'"],
    ],
  },
  "p2-s8:2": {
    titleKo: "업무 이메일 쓰는 법",
    sentences: [
      ["한국 회사에서는 이메일로 업무를 주고받는 일이 많아요.", "Ở công ty Hàn Quốc, việc trao đổi công việc qua email rất nhiều."],
      ["처음에는 어떤 인사말을 써야 할지 몰라서 동료에게 물어봤어요.", "Lúc đầu tôi không biết nên viết lời chào thế nào nên đã hỏi đồng nghiệp."],
      ["동료는 첫 줄에는 \"안녕하세요\"를, 마지막 줄에는 \"감사합니다\"를 쓰라고 알려 주었어요.", "Đồng nghiệp bảo dòng đầu viết 안녕하세요, dòng cuối viết 감사합니다."],
      ["제목은 무슨 내용인지 알 수 있게 짧고 분명하게 써야 한다고도 했어요.", "Cô ấy còn bảo tiêu đề phải viết ngắn gọn, rõ ràng để biết nội dung là gì."],
      ["요즘은 그렇게 써서 답장을 빨리 받을 수 있어요.", "Dạo này tôi viết theo cách đó nên nhận được hồi âm nhanh."],
    ],
    questions: [
      ["Đồng nghiệp bảo viết gì ở dòng cuối của email?", "감사합니다 (cảm ơn)", "안녕하세요 (xin chào)", "죄송합니다 (xin lỗi)", "안녕히 가세요 (tạm biệt)", "Câu 3: '마지막 줄에는 \"감사합니다\"를 쓰라고...'"],
      ["Tiêu đề email nên viết như thế nào?", "Ngắn gọn, rõ ràng để biết nội dung (짧고 분명하게)", "Càng dài càng tốt", "Để trống", "Chỉ viết tên người gửi", "Câu 4: '제목은 ... 짧고 분명하게 써야 한다.'"],
    ],
  },
  "p2-s8:4": {
    titleKo: "휴가 신청",
    sentences: [
      ["다음 달에 가족이 한국에 오기 때문에 사흘 동안 휴가를 내려고 해요.", "Tháng sau gia đình tôi sang Hàn Quốc nên tôi định xin nghỉ ba ngày."],
      ["한국 회사에서는 보통 일주일 전에 팀장님께 먼저 말씀드리고 시스템에 신청해요.", "Ở công ty Hàn Quốc, thường người ta nói với trưởng nhóm trước một tuần rồi đăng ký trên hệ thống."],
      ["저는 팀장님께 사정을 설명했더니 흔쾌히 허락해 주셨어요.", "Tôi giải thích hoàn cảnh với trưởng nhóm và được ông ấy vui vẻ đồng ý."],
      ["대신 휴가 전까지 급한 일을 모두 끝내 놓아야 해요.", "Đổi lại, trước kỳ nghỉ tôi phải làm xong hết các việc gấp."],
      ["그래서 이번 주에는 평소보다 일찍 출근해서 일하고 있어요.", "Vì vậy tuần này tôi đi làm sớm hơn thường lệ để làm việc."],
    ],
    questions: [
      ["Người viết định xin nghỉ mấy ngày?", "Ba ngày (사흘)", "Một ngày", "Một tuần", "Hai tuần", "Câu 1: '사흘 동안 휴가를 내려고 해요.'"],
      ["Đổi lại việc được nghỉ, người viết phải làm gì?", "Làm xong hết việc gấp trước kỳ nghỉ", "Làm bù vào cuối tuần sau kỳ nghỉ", "Tìm người thay thế", "Trả lại một phần lương", "Câu 4: '휴가 전까지 급한 일을 모두 끝내 놓아야 해요.'"],
    ],
  },
  "p2-s9:2": {
    titleKo: "집 보러 다니기",
    sentences: [
      ["이번 달 말에 계약이 끝나서 새 집을 찾고 있어요.", "Cuối tháng này hợp đồng thuê hết hạn nên tôi đang tìm nhà mới."],
      ["주말에 부동산 중개인과 함께 집을 세 곳 둘러봤어요.", "Cuối tuần tôi cùng nhân viên môi giới đi xem ba căn nhà."],
      ["첫 번째 집은 월세가 싸지만 창문이 작아서 어두웠어요.", "Căn đầu tiên tiền thuê rẻ nhưng cửa sổ nhỏ nên tối."],
      ["두 번째 집은 밝고 깨끗했는데 보증금이 너무 비쌌어요.", "Căn thứ hai sáng sủa, sạch sẽ nhưng tiền đặt cọc quá đắt."],
      ["세 번째 집은 조건이 가장 좋아서 내일 다시 가 보고 계약할지 결정하려고 해요.", "Căn thứ ba có điều kiện tốt nhất nên mai tôi sẽ đến xem lại rồi quyết định có ký hợp đồng hay không."],
    ],
    questions: [
      ["Điểm yếu của căn nhà thứ nhất là gì?", "Cửa sổ nhỏ nên tối (창문이 작아서 어두웠어요)", "Tiền thuê quá đắt", "Nhà quá bẩn", "Quá xa ga tàu", "Câu 3: '창문이 작아서 어두웠어요.'"],
      ["Căn nhà nào người viết định đến xem lại vào ngày mai?", "Căn thứ ba (세 번째 집)", "Căn thứ nhất", "Căn thứ hai", "Cả ba căn", "Câu 5: '세 번째 집은 조건이 가장 좋아서 내일 다시 가 보고...'"],
    ],
  },
  "p2-s9:4": {
    titleKo: "이삿날",
    sentences: [
      ["이사하는 날 이삿짐센터 직원 세 명이 아침 아홉 시에 왔어요.", "Ngày chuyển nhà, ba nhân viên công ty chuyển nhà đến lúc 9 giờ sáng."],
      ["그분들은 냉장고와 침대를 아주 조심스럽게 옮겼어요.", "Họ khiêng tủ lạnh và giường rất cẩn thận."],
      ["작은 짐은 제가 미리 상자에 담아 놓은 덕분에 두 시간 만에 끝났어요.", "Nhờ đồ nhỏ đã được tôi cho sẵn vào thùng nên chỉ hai tiếng là xong."],
      ["짐을 옮긴 뒤에는 가스와 인터넷을 신청해야 했어요.", "Sau khi chuyển đồ, tôi còn phải đăng ký gas và internet."],
      ["전부 정리하는 데는 주말 이틀이 걸렸어요.", "Sắp xếp xong toàn bộ mất hai ngày cuối tuần."],
    ],
    questions: [
      ["Nhờ đâu mà việc chuyển đồ xong chỉ trong hai tiếng?", "Nhờ đồ nhỏ đã được đóng sẵn vào thùng", "Nhờ có rất nhiều người giúp", "Vì có ít đồ nên không cần đóng gói", "Vì nhà mới ở ngay cạnh nhà cũ", "Câu 3: '작은 짐은 제가 미리 상자에 담아 놓은 덕분에 두 시간 만에 끝났어요.'"],
      ["Sau khi chuyển đồ, người viết phải làm gì?", "Đăng ký gas và internet (가스와 인터넷을 신청)", "Đi làm thủ tục nghỉ việc", "Mua đồ nội thất mới", "Mời hàng xóm ăn cơm", "Câu 4: '가스와 인터넷을 신청해야 했어요.'"],
    ],
  },
  "p2-s10:2": {
    titleKo: "정중하게 거절하기",
    sentences: [
      ["이번 주 토요일에 회사 후배가 이사를 도와 달라고 부탁했어요.", "Thứ Bảy tuần này một đàn em ở công ty nhờ tôi giúp chuyển nhà."],
      ["하지만 그날은 이미 가족과 약속이 있어서 도와줄 수 없었어요.", "Nhưng hôm đó tôi đã có hẹn với gia đình nên không giúp được."],
      ["저는 미안하다고 말하고 이유를 자세히 설명했어요.", "Tôi xin lỗi và giải thích lý do một cách chi tiết."],
      ["대신 일요일 오후에는 시간이 있으니까 짐 정리를 도와주겠다고 했어요.", "Thay vào đó, Chủ nhật chiều tôi rảnh nên tôi bảo sẽ giúp sắp xếp đồ."],
      ["후배는 괜찮다고 하면서 오히려 고맙다고 말했어요.", "Đàn em nói không sao mà còn cảm ơn tôi."],
    ],
    questions: [
      ["Vì sao người viết không giúp được vào thứ Bảy?", "Vì đã có hẹn với gia đình", "Vì phải đi làm", "Vì bị ốm", "Vì không muốn giúp", "Câu 2: '그날은 이미 가족과 약속이 있어서 도와줄 수 없었어요.'"],
      ["Người viết đề nghị giúp thay thế vào lúc nào?", "Chiều Chủ nhật (일요일 오후)", "Sáng thứ Sáu", "Tối thứ Bảy", "Tuần sau nữa", "Câu 4: '일요일 오후에는 시간이 있으니까 짐 정리를 도와주겠다고 했어요.'"],
    ],
  },
  "p2-s10:4": {
    titleKo: "집들이 선물",
    sentences: [
      ["동료 지민 씨가 이번 주 일요일에 집들이를 한다고 저를 초대했어요.", "Đồng nghiệp Jimin mời tôi đến tiệc tân gia vào Chủ nhật tuần này."],
      ["한국에서는 집들이에 갈 때 휴지나 세제를 선물하는 경우가 많아요.", "Ở Hàn Quốc khi đi tiệc tân gia, người ta thường tặng giấy vệ sinh hoặc bột giặt."],
      ["휴지는 모든 일이 잘 풀리기를, 세제는 거품처럼 돈이 많이 생기기를 바라는 뜻이 있어요.", "Giấy vệ sinh mang ý cầu mọi việc suôn sẻ, còn bột giặt mang ý cầu tiền nhiều như bọt xà phòng."],
      ["저는 휴지와 과일 바구니를 사 가기로 했어요.", "Tôi quyết định mua giấy vệ sinh và một giỏ trái cây mang đến."],
      ["지민 씨가 맛있는 음식을 준비한다고 해서 벌써 기대돼요.", "Nghe nói Jimin sẽ chuẩn bị đồ ăn ngon nên tôi đã thấy mong chờ rồi."],
    ],
    questions: [
      ["Tặng bột giặt (세제) trong tiệc tân gia mang ý nghĩa gì?", "Cầu mong tiền nhiều như bọt xà phòng", "Cầu mong nhà luôn sạch sẽ", "Cầu mong có nhiều khách", "Cầu mong sức khỏe", "Câu 3: '세제는 거품처럼 돈이 많이 생기기를 바라는 뜻이 있어요.'"],
      ["Người viết quyết định mang gì đến tiệc?", "Giấy vệ sinh và một giỏ trái cây", "Bột giặt và hoa", "Bánh kem và rượu", "Một chiếc nồi mới", "Câu 4: '휴지와 과일 바구니를 사 가기로 했어요.'"],
    ],
  },
};
