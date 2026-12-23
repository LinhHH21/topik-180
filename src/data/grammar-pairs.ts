import type { QuestionItem } from "@/types/curriculum";

export interface GrammarPair {
  id: string;
  /** Learning phase in which both patterns have been introduced. */
  phase: 1 | 2 | 3;
  title: string;
  noteVi: string;
  examples: { ko: string; vi: string }[];
  questions: { ko: string; vi: string; answer: string; wrong: string; whyVi: string }[];
}

type RawQuestion = [ko: string, vi: string, answer: string, wrong: string, whyVi: string];

function pair(
  id: string,
  phase: 1 | 2 | 3,
  title: string,
  noteVi: string,
  examples: [ko: string, vi: string][],
  questions: RawQuestion[],
): GrammarPair {
  return {
    id,
    phase,
    title,
    noteVi,
    examples: examples.map(([ko, vi]) => ({ ko, vi })),
    questions: questions.map(([ko, vi, answer, wrong, whyVi]) => ({ ko, vi, answer, wrong, whyVi })),
  };
}

export const GRAMMAR_PAIRS: GrammarPair[] = [
  pair("eun-i", 1, "은/는 và 이/가",
    "은/는 nêu chủ đề hay đối chiếu. 이/가 đánh dấu chủ ngữ và thường giới thiệu thông tin mới.",
    [["저는 학생이에요.", "Tôi là học sinh."], ["누가 왔어요? 제가 왔어요.", "Ai đã đến? Tôi đến."]],
    [
      ["누가 왔어요? 민수(  ) 왔어요.", "Ai đã đến? Minsu đến.", "가", "는", "Trả lời ai đã đến, nhấn mạnh chủ thể 민수."],
      ["사과(  ) 좋아하지만 배는 안 좋아해요.", "Táo thì tôi thích, còn lê thì không.", "는", "가", "Hai vế đối chiếu táo với lê nên dùng 는."],
      ["옛날에 한 왕(  ) 살았어요.", "Ngày xưa có một vị vua.", "이", "은", "Nhân vật được nhắc đến lần đầu là thông tin mới."],
    ]),
  pair("e-eseo", 1, "에 và 에서",
    "에 chỉ đích đến hoặc vị trí tồn tại. 에서 chỉ nơi diễn ra hành động.",
    [["학교에 가요.", "Đi đến trường."], ["학교에서 공부해요.", "Học ở trường."]],
    [
      ["도서관(  ) 책을 읽어요.", "Tôi đọc sách ở thư viện.", "에서", "에", "읽다 là hành động diễn ra ở thư viện."],
      ["동생이 지금 방(  ) 있어요.", "Em tôi đang ở trong phòng.", "에", "에서", "있다 chỉ sự tồn tại nên đi với 에."],
      ["서울(  ) 한국어를 배웠어요.", "Tôi đã học tiếng Hàn ở Seoul.", "에서", "에", "배우다 là hành động, Seoul là nơi diễn ra."],
    ]),
  pair("an-mot", 1, "안 và 못",
    "안 thường phủ định theo ý muốn. 못 nhấn mạnh việc không thể làm.",
    [["안 가요.", "Tôi không đi."], ["못 가요.", "Tôi không đi được."]],
    [
      ["다리가 아파서 (  ) 걸어요.", "Đau chân nên không thể đi bộ.", "못", "안", "Cơn đau khiến người nói không thể đi bộ."],
      ["배가 불러서 더 (  ) 먹고 싶어요.", "No rồi nên tôi không muốn ăn nữa.", "안", "못", "Đây là ý muốn. 못 không đi với -고 싶다."],
      ["수영을 안 배워서 수영을 (  ) 해요.", "Chưa học bơi nên tôi không biết bơi.", "못", "안", "Không có khả năng nên dùng 못."],
    ]),
  pair("buteo-kkaji", 1, "부터 và 까지",
    "부터 chỉ điểm bắt đầu. 까지 chỉ điểm kết thúc.",
    [["아홉 시부터 다섯 시까지 일해요.", "Tôi làm từ 9 giờ đến 5 giờ."]],
    [
      ["수업은 두 시(  ) 네 시까지예요.", "Buổi học từ 2 giờ đến 4 giờ.", "부터", "까지", "Hai giờ là mốc bắt đầu của buổi học."],
      ["집에서 회사(  ) 한 시간 걸려요.", "Từ nhà đến công ty mất một tiếng.", "까지", "부터", "Công ty là điểm đến."],
      ["내일(  ) 운동을 시작할 거예요.", "Tôi sẽ bắt đầu tập từ ngày mai.", "부터", "까지", "시작하다 cần mốc bắt đầu."],
    ]),
  pair("joahada-jota", 1, "을/를 좋아하다 và 이/가 좋다",
    "좋아하다 là động từ nên cần tân ngữ 을/를. 좋다, 필요하다 là tính từ nên đi với 이/가.",
    [["저는 커피를 좋아해요.", "Tôi thích cà phê."], ["저는 커피가 좋아요.", "Tôi thấy cà phê hay hơn / tôi thích cà phê."]],
    [
      ["저는 한국 영화(  ) 좋아해요.", "Tôi thích phim Hàn.", "를", "가", "좋아하다 là động từ cần tân ngữ."],
      ["저는 겨울보다 여름(  ) 좋아요.", "Tôi thích mùa hè hơn mùa đông.", "이", "을", "좋다 là tính từ nên dùng 이/가."],
      ["여행 갈 때 지도(  ) 필요해요.", "Khi đi du lịch cần có bản đồ.", "가", "를", "필요하다 là tính từ, vật cần có là chủ ngữ."],
    ]),
  pair("ege-e", 1, "에게 và 에 (đối tượng nhận)",
    "에게/한테 dùng cho người và động vật. Cây cối, nơi chốn và tổ chức dùng 에.",
    [["친구에게 전화했어요.", "Tôi gọi điện cho bạn."], ["은행에 전화했어요.", "Tôi gọi điện cho ngân hàng."]],
    [
      ["동생(  ) 선물을 줬어요.", "Tôi tặng quà cho em.", "에게", "에", "Người nhận là người."],
      ["매일 아침 꽃(  ) 물을 줘요.", "Mỗi sáng tôi tưới hoa.", "에", "에게", "Cây cối không dùng 에게."],
      ["회사(  ) 이메일을 보냈어요.", "Tôi gửi email cho công ty.", "에", "에게", "Công ty là tổ chức nên dùng 에."],
    ]),
  pair("go-aseo", 1, "-고 và -아/어서 (trình tự)",
    "-고 chỉ nối hai việc theo thứ tự. -아/어서 dùng khi việc trước là tiền đề, kết quả của nó còn cho việc sau.",
    [["손을 씻고 텔레비전을 봐요.", "Rửa tay rồi xem tivi."], ["도서관에 가서 책을 빌렸어요.", "Đến thư viện rồi mượn sách ở đó."]],
    [
      ["친구를 (  ) 같이 영화를 봤어요.", "Tôi gặp bạn rồi cùng đi xem phim.", "만나서", "만나고", "Gặp bạn xong mới cùng xem, hai việc gắn với nhau."],
      ["아침에 이를 (  ) 옷을 입어요.", "Buổi sáng tôi đánh răng rồi mặc quần áo.", "닦고", "닦아서", "Hai việc độc lập, chỉ theo thứ tự."],
      ["시장에 (  ) 과일을 샀어요.", "Tôi ra chợ mua trái cây.", "가서", "가고", "Mua ở chính nơi vừa đến."],
    ]),
  pair("aseo-nikka", 1, "-아/어서 và -(으)니까 (lý do)",
    "Trước câu mệnh lệnh, rủ rê (-(으)세요, -(으)ㅂ시다) chỉ dùng -(으)니까. Lời chào, cảm ơn, xin lỗi dùng -아/어서.",
    [["비가 오니까 우산을 가져가세요.", "Trời mưa nên hãy mang ô."], ["늦어서 죄송합니다.", "Xin lỗi vì đến muộn."]],
    [
      ["길이 (  ) 지하철을 타세요.", "Đường tắc nên hãy đi tàu điện ngầm.", "막히니까", "막혀서", "Vế sau là lời khuyên -(으)세요."],
      ["(  ) 반갑습니다.", "Rất vui được gặp bạn.", "만나서", "만나니까", "Câu chào cố định dùng -아/어서."],
      ["시간이 (  ) 택시를 탑시다.", "Không có thời gian nên đi taxi thôi.", "없으니까", "없어서", "Vế sau là lời rủ -(으)ㅂ시다."],
    ]),
  pair("lge-lgeo", 1, "-(으)ㄹ게요 và -(으)ㄹ 거예요",
    "-(으)ㄹ게요 là lời hứa hoặc quyết định của người nói với người nghe. -(으)ㄹ 거예요 là kế hoạch hay dự đoán, dùng được cho mọi ngôi.",
    [["제가 도와줄게요.", "Để tôi giúp."], ["주말에 쉴 거예요.", "Cuối tuần tôi sẽ nghỉ."]],
    [
      ["내일은 비가 (  ).", "Ngày mai chắc sẽ mưa.", "올 거예요", "올게요", "Dự đoán về thời tiết, không thể là lời hứa."],
      ["민수 씨는 내일 부산에 (  ).", "Minsu ngày mai sẽ đi Busan.", "갈 거예요", "갈게요", "-(으)ㄹ게요 không dùng cho ngôi thứ ba."],
      ["무거워요? 제가 (  ).", "Nặng à? Để tôi xách cho.", "들게요", "들 거예요", "Người nói quyết định ngay vì người nghe."],
    ]),
  pair("lkkayo-llaeyo", 1, "-(으)ㄹ까요? và -(으)ㄹ래요",
    "-(으)ㄹ까요? hỏi ý kiến hoặc phỏng đoán. -(으)ㄹ래요 nói hoặc hỏi ý muốn của người, nên không dùng cho sự vật.",
    [["몇 시에 만날까요?", "Mấy giờ mình gặp nhau nhỉ?"], ["저는 비빔밥을 먹을래요.", "Tôi muốn ăn bibimbap."]],
    [
      ["내일 날씨가 (  )?", "Ngày mai thời tiết có đẹp không nhỉ?", "좋을까요", "좋을래요", "Thời tiết không có ý muốn, đây là phỏng đoán."],
      ["저는 녹차를 (  ).", "Tôi muốn uống trà xanh.", "마실래요", "마실까요", "Người nói nêu ý muốn của mình."],
      ["이 옷이 저한테 (  )?", "Cái áo này có hợp với tôi không nhỉ?", "어울릴까요", "어울릴래요", "Hỏi ý kiến về cái áo."],
    ]),
  pair("man-bakke", 1, "만 và 밖에",
    "Cả hai đều nghĩa là \"chỉ\". 밖에 bắt buộc đi với vế phủ định, 만 đi được với câu khẳng định.",
    [["물만 마셔요.", "Tôi chỉ uống nước."], ["물밖에 안 마셔요.", "Ngoài nước ra tôi không uống gì."]],
    [
      ["지갑에 천 원(  ) 없어요.", "Trong ví chỉ có 1.000 won.", "밖에", "만", "없어요 là phủ định nên dùng 밖에."],
      ["아침에 우유(  ) 마셨어요.", "Buổi sáng tôi chỉ uống sữa.", "만", "밖에", "마셨어요 là khẳng định nên dùng 만."],
      ["시간이 십 분(  ) 안 남았어요.", "Chỉ còn mười phút.", "밖에", "만", "안 남았어요 là phủ định."],
    ]),
  pair("myeon-ttae", 1, "-(으)면 và -(으)ㄹ 때",
    "-(으)면 nêu điều kiện chưa chắc xảy ra. -(으)ㄹ 때 nêu thời điểm việc đó xảy ra.",
    [["시간이 있으면 전화하세요.", "Nếu có thời gian thì hãy gọi."], ["밥을 먹을 때 물을 마셔요.", "Khi ăn cơm tôi uống nước."]],
    [
      ["내일 비가 (  ) 집에 있을 거예요.", "Nếu mai mưa thì tôi sẽ ở nhà.", "오면", "올 때", "Chưa biết có mưa hay không."],
      ["(  ) 시골에서 살았어요.", "Hồi nhỏ tôi sống ở quê.", "어렸을 때", "어렸으면", "Một thời điểm có thật trong quá khứ."],
      ["복권에 (  ) 무엇을 하고 싶어요?", "Nếu trúng số bạn muốn làm gì?", "당첨되면", "당첨될 때", "Một giả định."],
    ]),
  pair("jeone-hue", 1, "-기 전에 và -(으)ㄴ 후에",
    "-기 전에 là trước khi. -(으)ㄴ 후에 là sau khi, động từ chia ở dạng định ngữ quá khứ.",
    [["자기 전에 책을 읽어요.", "Trước khi ngủ tôi đọc sách."], ["운동한 후에 샤워해요.", "Sau khi tập tôi tắm."]],
    [
      ["밥을 (  ) 손을 씻어요.", "Rửa tay trước khi ăn cơm.", "먹기 전에", "먹은 후에", "Rửa tay diễn ra trước."],
      ["수영을 (  ) 준비 운동을 하세요.", "Hãy khởi động trước khi bơi.", "하기 전에", "한 후에", "Khởi động phải làm trước."],
      ["영화가 (  ) 극장에서 나왔어요.", "Phim hết rồi chúng tôi ra khỏi rạp.", "끝난 후에", "끝나기 전에", "Ra khỏi rạp sau khi phim hết."],
    ]),
  pair("dodoeda-andoeda", 1, "-아/어도 되다 và -(으)면 안 되다",
    "-아/어도 되다 là được phép. -(으)면 안 되다 là không được phép.",
    [["사진을 찍어도 돼요.", "Được chụp ảnh."], ["사진을 찍으면 안 돼요.", "Không được chụp ảnh."]],
    [
      ["여기는 금연이에요. 담배를 (  ).", "Đây là nơi cấm hút thuốc.", "피우면 안 돼요", "피워도 돼요", "금연 là cấm hút thuốc."],
      ["시험이 끝났어요. 이제 (  ).", "Thi xong rồi. Giờ được ra ngoài.", "나가도 돼요", "나가면 안 돼요", "Cho phép ra ngoài."],
      ["도서관에서 큰 소리로 (  ).", "Không được nói to trong thư viện.", "떠들면 안 돼요", "떠들어도 돼요", "Quy định của thư viện."],
    ]),
  pair("goitda-aitda", 2, "-고 있다 và -아/어 있다",
    "-고 있다 là hành động đang diễn ra. -아/어 있다 là trạng thái còn giữ sau khi hành động đã xong.",
    [["문을 열고 있어요.", "Đang mở cửa."], ["문이 열려 있어요.", "Cửa đang ở trạng thái mở."]],
    [
      ["동생은 지금 밥을 (  ).", "Em tôi đang ăn cơm.", "먹고 있어요", "먹어 있어요", "Hành động đang diễn ra, có tân ngữ."],
      ["할머니가 의자에 (  ).", "Bà đang ngồi trên ghế.", "앉아 있어요", "앉고 있어요", "Bà đã ngồi xuống và giữ tư thế đó."],
      ["벽에 그림이 (  ).", "Trên tường có treo bức tranh.", "걸려 있어요", "걸고 있어요", "Trạng thái của bức tranh, không có ai đang treo."],
    ]),
  pair("n-neun", 2, "-(으)ㄴ và -는 (định ngữ của động từ)",
    "Với động từ, -(으)ㄴ là việc đã xong, -는 là việc đang hoặc thường xảy ra.",
    [["어제 산 옷", "cái áo mua hôm qua"], ["자주 가는 식당", "quán ăn hay đến"]],
    [
      ["어제 (  ) 영화가 재미있었어요.", "Bộ phim xem hôm qua rất hay.", "본", "보는", "어제 cho biết việc xem đã xong."],
      ["지금 (  ) 책이 뭐예요?", "Cuốn sách bạn đang đọc là gì?", "읽는", "읽은", "지금 cho biết việc đọc đang diễn ra."],
      ["제가 매일 (  ) 버스가 안 왔어요.", "Chuyến xe buýt tôi đi hằng ngày không đến.", "타는", "탄", "Việc lặp lại hằng ngày dùng -는."],
    ]),
  pair("reo-ryeogo", 2, "-(으)러 và -(으)려고",
    "-(으)러 chỉ đi với động từ di chuyển như 가다, 오다. -(으)려고 đi với mọi động từ nhưng không dùng trước câu mệnh lệnh, rủ rê.",
    [["밥을 먹으러 가요.", "Tôi đi ăn cơm."], ["살을 빼려고 운동해요.", "Tôi tập để giảm cân."]],
    [
      ["돈을 (  ) 아르바이트를 해요.", "Tôi làm thêm để kiếm tiền.", "벌려고", "벌러", "아르바이트를 하다 không phải động từ di chuyển."],
      ["점심을 (  ) 갑시다.", "Mình đi ăn trưa đi.", "먹으러", "먹으려고", "Câu rủ -(으)ㅂ시다 không dùng -(으)려고."],
      ["한국 회사에서 (  ) 한국어를 배워요.", "Tôi học tiếng Hàn để làm ở công ty Hàn.", "일하려고", "일하러", "배우다 không phải động từ di chuyển."],
    ]),
  pair("daga-myeonseo", 2, "-다가 và -(으)면서",
    "-다가 là đang làm thì chuyển sang việc khác. -(으)면서 là hai việc cùng lúc.",
    [["공부하다가 잤어요.", "Đang học thì ngủ mất."], ["노래하면서 춤춰요.", "Vừa hát vừa nhảy."]],
    [
      ["텔레비전을 (  ) 잠이 들었어요.", "Đang xem tivi thì tôi ngủ mất.", "보다가", "보면서", "Việc xem bị ngắt khi ngủ."],
      ["커피를 (  ) 이야기했어요.", "Chúng tôi vừa uống cà phê vừa nói chuyện.", "마시면서", "마시다가", "Hai việc diễn ra cùng lúc."],
      ["숙제를 (  ) 어려워서 그만뒀어요.", "Đang làm bài tập thì khó quá nên tôi bỏ dở.", "하다가", "하면서", "그만두다 cho biết việc đó dừng giữa chừng."],
    ]),
  pair("ajida-gedoeda", 2, "-아/어지다 và -게 되다",
    "Tính từ + -아/어지다 là tính chất dần thay đổi. Động từ + -게 되다 là hoàn cảnh dẫn đến việc nào đó.",
    [["날씨가 따뜻해졌어요.", "Trời đã ấm lên."], ["한국에서 살게 됐어요.", "Tôi có dịp sống ở Hàn."]],
    [
      ["11월이 되니까 날씨가 (  ).", "Sang tháng 11 trời lạnh hơn.", "추워졌어요", "춥게 됐어요", "춥다 là tính từ, thời tiết dần thay đổi."],
      ["회사 때문에 부산으로 (  ).", "Vì công việc nên tôi phải chuyển đến Busan.", "이사하게 됐어요", "이사해졌어요", "이사하다 là động từ, do hoàn cảnh."],
      ["친구 덕분에 김치를 (  ).", "Nhờ bạn mà tôi trở nên thích kim chi.", "좋아하게 됐어요", "좋아해졌어요", "좋아하다 là động từ nên dùng -게 되다."],
    ]),
  pair("neurago-aseo", 2, "-느라고 và -아/어서",
    "-느라고 chỉ dùng khi cùng chủ ngữ, vế trước là động từ chiếm thời gian và vế sau là kết quả không tốt.",
    [["게임을 하느라고 숙제를 못 했어요.", "Vì mải chơi game nên không làm bài."], ["배가 고파서 라면을 먹었어요.", "Đói nên tôi ăn mì."]],
    [
      ["배가 (  ) 병원에 갔어요.", "Đau bụng nên tôi đi bệnh viện.", "아파서", "아프느라고", "아프다 là tính từ, không dùng -느라고."],
      ["친구가 늦게 (  ) 영화를 못 봤어요.", "Bạn đến muộn nên tôi không xem được phim.", "와서", "오느라고", "Hai vế khác chủ ngữ."],
      ["시험공부를 (  ) 잠을 못 잤어요.", "Vì mải ôn thi nên tôi không ngủ được.", "하느라고", "하려고", "Việc ôn thi chiếm hết thời gian ngủ."],
    ]),
  pair("deokbun-tat", 2, "덕분에 và 탓에",
    "덕분에 nói về nguyên nhân tốt, mang ý biết ơn. 탓에 đổ lỗi cho nguyên nhân xấu.",
    [["선생님 덕분에 합격했어요.", "Nhờ thầy cô mà tôi đỗ."], ["더운 날씨 탓에 잠을 못 잤어요.", "Tại trời nóng nên tôi không ngủ được."]],
    [
      ["여러분 (  ) 행사를 잘 마쳤습니다.", "Nhờ mọi người mà sự kiện kết thúc tốt đẹp.", "덕분에", "탓에", "Kết quả tốt và lời cảm ơn."],
      ["잦은 실수 (  ) 경기에서 졌다.", "Tại mắc lỗi nhiều nên thua trận.", "탓에", "덕분에", "Kết quả xấu do lỗi."],
      ["친구의 응원 (  ) 힘을 냈어요.", "Nhờ bạn cổ vũ mà tôi có thêm sức.", "덕분에", "탓에", "Lời cổ vũ mang lại kết quả tốt."],
    ]),
  pair("barame-deokbune", 2, "-는 바람에 và -(으)ㄴ 덕분에",
    "-는 바람에 là việc bất ngờ gây kết quả xấu. -(으)ㄴ 덕분에 là nhờ một việc mà có kết quả tốt.",
    [["넘어지는 바람에 다쳤어요.", "Vì bị ngã nên tôi bị thương."], ["도와준 덕분에 끝났어요.", "Nhờ được giúp mà xong việc."]],
    [
      ["버스가 (  ) 지각했어요.", "Xe buýt hỏng nên tôi đến muộn.", "고장 나는 바람에", "고장 난 덕분에", "Sự cố bất ngờ, kết quả xấu."],
      ["친구가 (  ) 이사를 빨리 끝냈어요.", "Nhờ bạn giúp mà tôi chuyển nhà xong sớm.", "도와준 덕분에", "도와주는 바람에", "Kết quả tốt."],
      ["갑자기 비가 (  ) 옷이 다 젖었어요.", "Trời bất ngờ mưa nên quần áo ướt hết.", "오는 바람에", "온 덕분에", "갑자기 và kết quả xấu."],
    ]),
  pair("banmyeon-ppunman", 3, "-(으)ㄴ/는 반면(에) và -(으)ㄹ 뿐만 아니라",
    "-(으)ㄴ/는 반면(에) đối lập hai mặt. -(으)ㄹ 뿐만 아니라 thêm một điểm cùng chiều.",
    [["값이 싼 반면 질이 나쁘다.", "Giá rẻ nhưng chất lượng kém."], ["값이 쌀 뿐만 아니라 질도 좋다.", "Không chỉ rẻ mà chất lượng cũng tốt."]],
    [
      ["이 식당은 맛이 (  ) 값도 싸다.", "Quán này không chỉ ngon mà còn rẻ.", "좋을 뿐만 아니라", "좋은 반면에", "값도 bổ sung thêm một ưu điểm."],
      ["형은 키가 (  ) 동생은 작다.", "Anh thì cao, trái lại em thì thấp.", "큰 반면에", "클 뿐만 아니라", "Hai vế trái ngược nhau."],
      ["도시는 교통이 (  ) 공기가 나쁘다.", "Thành phố giao thông tiện nhưng không khí kém.", "편리한 반면에", "편리할 뿐만 아니라", "Một ưu điểm đối lập với một nhược điểm."],
    ]),
  pair("daehae-bihae", 3, "에 대해(서) và 에 비해(서)",
    "에 대해(서) là \"về\" một chủ đề. 에 비해(서) là \"so với\" một mốc.",
    [["한국 역사에 대해 배웠다.", "Tôi đã học về lịch sử Hàn Quốc."], ["작년에 비해 덥다.", "Nóng hơn so với năm ngoái."]],
    [
      ["작년(  ) 물가가 많이 올랐다.", "So với năm ngoái, vật giá tăng nhiều.", "에 비해", "에 대해", "So sánh với mốc năm ngoái."],
      ["환경 문제(  ) 토론했다.", "Chúng tôi thảo luận về vấn đề môi trường.", "에 대해", "에 비해", "Đây là chủ đề thảo luận."],
      ["그 사람은 나이(  ) 젊어 보인다.", "Người đó trông trẻ hơn so với tuổi.", "에 비해", "에 대해", "So vẻ ngoài với tuổi."],
    ]),
  pair("ppeon-malda", 3, "-(으)ㄹ 뻔하다 và -고 말다",
    "-(으)ㄹ 뻔하다 là suýt xảy ra nhưng không xảy ra. -고 말다 là cuối cùng đã xảy ra, thường đáng tiếc.",
    [["넘어질 뻔했다.", "Suýt ngã."], ["넘어지고 말았다.", "Rốt cuộc đã ngã."]],
    [
      ["비행기를 (  ). 다행히 제시간에 탔다.", "Suýt lỡ chuyến bay. May là lên kịp.", "놓칠 뻔했다", "놓치고 말았다", "Câu sau cho biết đã lên kịp."],
      ["열심히 뛰었지만 결국 (  ).", "Đã chạy hết sức nhưng cuối cùng vẫn thua.", "지고 말았다", "질 뻔했다", "결국 cho biết việc đã xảy ra."],
      ["뜨거운 물에 (  ). 다행히 다치지는 않았다.", "Suýt bị bỏng. May là không sao.", "델 뻔했다", "데고 말았다", "Thực tế không bị bỏng."],
    ]),
  pair("chaero-cheok", 3, "-(으)ㄴ 채(로) và -(으)ㄴ/는 척하다",
    "-(으)ㄴ 채(로) là giữ nguyên trạng thái mà làm việc khác. -(으)ㄴ/는 척하다 là giả vờ.",
    [["옷을 입은 채로 잤다.", "Tôi ngủ mà vẫn mặc nguyên quần áo."], ["바쁜 척했다.", "Tôi giả vờ bận."]],
    [
      ["불을 (  ) 잠이 들었다.", "Tôi ngủ quên khi đèn vẫn bật.", "켠 채로", "켠 척하고", "Đèn vẫn giữ trạng thái bật."],
      ["엄마가 들어오자 아이는 (  ).", "Mẹ vào thì đứa bé giả vờ ngủ.", "자는 척했다", "잔 채로 있었다", "Bé không ngủ thật."],
      ["안경을 (  ) 세수를 했다.", "Tôi rửa mặt mà vẫn đeo kính.", "쓴 채로", "쓴 척하고", "Kính vẫn còn trên mặt."],
    ]),
];

/** One question in the shape shared by quizzes and the mistake notebook. */
export function pairQuestion(item: GrammarPair, index: number): QuestionItem {
  const q = item.questions[index];
  return {
    id: `cmp:${item.id}-${index}`,
    skill: "grammar",
    questionType: "mcq",
    prompt: q.ko,
    contextKo: undefined,
    grammarHint: q.vi,
    options: [q.answer, q.wrong].sort(),
    answer: q.answer,
    explanationVi: `${q.vi} ${q.whyVi} ${item.noteVi}`,
  };
}
