import type { GrammarConjugationRule, GrammarDrill, GrammarExample, TopikLevel } from "@/types/curriculum";

export interface RawGrammarSeed {
  id: string;
  pattern: string;
  meaningVi: string;
  level: TopikLevel;
  conjugationRules: GrammarConjugationRule[];
  usageNotesVi: string;
  examples: GrammarExample[];
  drills: GrammarDrill[];
}

export const GRAMMAR_BANK: RawGrammarSeed[] = [
  // === TOPIK 1 ===
  {
    id: "g-t1-01",
    pattern: "N + 이에요 / 예요",
    meaningVi: "Là (danh từ) — đuôi câu lịch sự thân mật",
    level: "TOPIK_1",
    conjugationRules: [
      { condition: "Danh từ CÓ patchim (phụ âm cuối)", form: "N + 이에요", example: "학생 → 학생이에요" },
      { condition: "Danh từ KHÔNG có patchim", form: "N + 예요", example: "친구 → 친구예요" },
    ],
    usageNotesVi: "Dùng khi giới thiệu tên, nghề nghiệp, quốc tịch hoặc định nghĩa sự vật. Trong văn trang trọng dùng '-입니다'.",
    examples: [
      { ko: "저는 베트남 사람이에요.", vi: "Tôi là người Việt Nam." },
      { ko: "이것은 한국어 책이에요.", vi: "Đây là cuốn sách tiếng Hàn." },
      { ko: "제 취미는 요리예요.", vi: "Sở thích của tôi là nấu ăn." },
    ],
    drills: [
      {
        id: "d-t1-01-1",
        prompt: "저는 회사원(    ).",
        options: ["이에요", "예요", "을", "에서"],
        answer: "이에요",
        explanationVi: "'회사원' kết thúc bằng patchim ㄴ nên gắn '이에요'.",
      },
      {
        id: "d-t1-01-2",
        prompt: "여기는 학교(    ).",
        options: ["이에요", "예요", "가", "에"],
        answer: "예요",
        explanationVi: "'학교' không có patchim nên gắn '예요'.",
      },
    ],
  },
  {
    id: "g-t1-02",
    pattern: "V/A + 아요 / 어요 / 해요",
    meaningVi: "Chia thì hiện tại lịch sự thân mật",
    level: "TOPIK_1",
    conjugationRules: [
      { condition: "Nguyên âm cuối của gốc là ㅏ hoặc ㅗ", form: "Gốc + 아요", example: "가다 → 가요, 보다 → 봐요" },
      { condition: "Nguyên âm khác (ㅓ, ㅜ, ㅡ, ㅣ...)", form: "Gốc + 어요", example: "먹다 → 먹어요, 읽다 → 읽어요" },
      { condition: "Động/tính từ kết thúc bằng 하다", form: "하다 → 해요", example: "공부하다 → 공부해요" },
    ],
    usageNotesVi: "Đuôi câu quan trọng nhất trong giao tiếp hằng ngày và đề thi TOPIK I. Chú ý các bất quy tắc ㅂ, ㄷ, ㅡ, ㄹ.",
    examples: [
      { ko: "매일 한국어를 공부해요.", vi: "Mỗi ngày tôi học tiếng Hàn." },
      { ko: "아침에 커피를 마셔요.", vi: "Buổi sáng tôi uống cà phê." },
      { ko: "오늘 날씨가 아주 좋아요.", vi: "Hôm nay thời tiết rất đẹp." },
    ],
    drills: [
      {
        id: "d-t1-02-1",
        prompt: "저는 도서관에서 책을 (읽다) → ______.",
        options: ["읽아요", "읽어요", "읽해요", "읽예요"],
        answer: "읽어요",
        explanationVi: "Gốc '읽-' có nguyên âm ㅣ (không phải ㅏ/ㅗ) nên chia thành '읽어요'.",
      },
      {
        id: "d-t1-02-2",
        prompt: "한국어 발음이 조금 (어렵다) → ______.",
        options: ["어렵아요", "어렵어요", "어려워요", "어려와요"],
        answer: "어려워요",
        explanationVi: "Bất quy tắc 'ㅂ': bỏ ㅂ thêm 우 + 어요 → '어려워요'.",
      },
    ],
  },
  {
    id: "g-t1-03",
    pattern: "N + 에 vs N + 에서",
    meaningVi: "Ở / Tại / Đến (phân biệt vị trí tĩnh và nơi diễn ra hành động)",
    level: "TOPIK_1",
    conjugationRules: [
      { condition: "Tồn tại (있다/없다) hoặc hướng di chuyển (가다/오다)", form: "N + 에", example: "집에 있어요 / 학교에 가요" },
      { condition: "Nơi diễn ra hành động cụ thể (먹다, 공부하다, 만나다...)", form: "N + 에서", example: "도서관에서 공부해요" },
    ],
    usageNotesVi: "Lỗi hay gặp nhất ở TOPIK 1! Luôn kiểm tra động từ cuối câu: có hành động đang diễn ra tại địa điểm đó → dùng '에서'.",
    examples: [
      { ko: "지금 집에 있어요.", vi: "Bây giờ tôi đang ở nhà." },
      { ko: "식당에서 점심을 먹어요.", vi: "Tôi ăn trưa ở nhà hàng." },
      { ko: "내일 공항에 갈 거예요.", vi: "Ngày mai tôi sẽ đi ra sân bay." },
    ],
    drills: [
      {
        id: "d-t1-03-1",
        prompt: "카페(    ) 친구를 만나요.",
        options: ["에", "에서", "을", "으로"],
        answer: "에서",
        explanationVi: "Động từ '만나다' (gặp gỡ) là hành động diễn ra tại quán cà phê nên dùng '에서'.",
      },
      {
        id: "d-t1-03-2",
        prompt: "책상 위(    ) 사전이 있어요.",
        options: ["에", "에서", "를", "와"],
        answer: "에",
        explanationVi: "Động từ tồn tại '있다' luôn đi với tiểu từ '에'.",
      },
    ],
  },
  {
    id: "g-t1-04",
    pattern: "V/A + 았어요 / 었어요 / 했어요",
    meaningVi: "Thì quá khứ (đã làm gì / đã như thế nào)",
    level: "TOPIK_1",
    conjugationRules: [
      { condition: "Gốc có nguyên âm ㅏ, ㅗ", form: "Gốc + 았어요", example: "가다 → 갔어요, 사다 → 샀어요" },
      { condition: "Gốc có nguyên âm khác", form: "Gốc + 었어요", example: "먹다 → 먹었어요, 읽다 → 읽었어요" },
      { condition: "Kết thúc bằng 하다", form: "하다 → 했어요", example: "공부하다 → 공부했어요" },
    ],
    usageNotesVi: "Gắn trực tiếp vào thân động/tính từ tương tự quy tắc chia -아/어요. Thường đi với 어제, 지난주, 작년에.",
    examples: [
      { ko: "어제 친구와 영화를 봤어요.", vi: "Hôm qua tôi đã xem phim với bạn." },
      { ko: "점심에 비빔밥을 먹었어요.", vi: "Bữa trưa tôi đã ăn cơm trộn." },
    ],
    drills: [
      {
        id: "d-t1-04-1",
        prompt: "어제 한국어 책을 (사다) → ______.",
        options: ["샀어요", "사었어요", "사했어요", "살았어요"],
        answer: "샀어요",
        explanationVi: "사 + 았어요 rút gọn thành '샀어요'.",
      },
    ],
  },
  {
    id: "g-t1-05",
    pattern: "V + (으)ㄹ 거예요",
    meaningVi: "Sẽ (dự định, kế hoạch trong tương lai)",
    level: "TOPIK_1",
    conjugationRules: [
      { condition: "Động từ có patchim (trừ ㄹ)", form: "V + 을 거예요", example: "먹다 → 먹을 거예요" },
      { condition: "Không patchim hoặc patchim ㄹ", form: "V + ㄹ 거예요", example: "가다 → 갈 거예요, 만들다 → 만들 거예요" },
    ],
    usageNotesVi: "Diễn tả kế hoạch của bản thân ở ngôi thứ nhất hoặc dự đoán ở ngôi thứ ba.",
    examples: [
      { ko: "다음 달에 토픽 시험을 볼 거예요.", vi: "Tháng sau tôi sẽ thi TOPIK." },
      { ko: "주말에 도서관에서 공부할 거예요.", vi: "Cuối tuần tôi sẽ học ở thư viện." },
    ],
    drills: [
      {
        id: "d-t1-05-1",
        prompt: "내일 부산에 (가다) → ______.",
        options: ["갈 거예요", "가을 거예요", "갔어요", "가고 있어요"],
        answer: "갈 거예요",
        explanationVi: "'가다' không có patchim nên gắn '-ㄹ 거예요' → '갈 거예요'.",
      },
    ],
  },
  {
    id: "g-t1-06",
    pattern: "V/A + 아서 / 어서",
    meaningVi: "Vì ... nên ... / Làm A rồi làm B (theo trình tự)",
    level: "TOPIK_1",
    conjugationRules: [
      { condition: "Gốc có nguyên âm ㅏ, ㅗ", form: "Gốc + 아서", example: "바쁘다 → 바빠서, 좋다 → 좋아서" },
      { condition: "Nguyên âm khác / 하다", form: "Gốc + 어서 / 해서", example: "늦다 → 늦어서, 피곤하다 → 피곤해서" },
    ],
    usageNotesVi: "KHÔNG chia quá khứ (았/었) trước -아서/어서 và KHÔNG dùng vế sau là câu mệnh lệnh (-세요) hay rủ rê (-ㅂ시다). Nếu cần mệnh lệnh/rủ rê hãy dùng '-(으)니까'!",
    examples: [
      { ko: "감기에 걸려서 병원에 갔어요.", vi: "Vì bị cảm nên tôi đã đi bệnh viện." },
      { ko: "늦어서 죄송합니다.", vi: "Xin lỗi vì tôi đến muộn." },
    ],
    drills: [
      {
        id: "d-t1-06-1",
        prompt: "음식이 (맛있다) 많이 먹었어요.",
        options: ["맛있어서", "맛있었어서", "맛있으니까", "맛있지만"],
        answer: "맛있어서",
        explanationVi: "Không chia quá khứ trước '-아서/어서', dùng '맛있어서'.",
      },
    ],
  },
  {
    id: "g-t1-07",
    pattern: "V + (으)ㄹ 수 있다 / 없다",
    meaningVi: "Có thể / Không thể làm gì (khả năng)",
    level: "TOPIK_1",
    conjugationRules: [
      { condition: "Có patchim (trừ ㄹ)", form: "V + 을 수 있다/없다", example: "읽다 → 읽을 수 있어요" },
      { condition: "Không patchim hoặc patchim ㄹ", form: "V + ㄹ 수 있다/없다", example: "하다 → 할 수 있어요, 만들다 → 만들 수 있어요" },
    ],
    usageNotesVi: "Rất thường xuất hiện trong đề đọc/nghe TOPIK I khi nói về quy định hoặc khả năng (예: 영수증이 있어야 환불할 수 있어요).",
    examples: [
      { ko: "한국어로 자기소개를 할 수 있어요.", vi: "Tôi có thể giới thiệu bản thân bằng tiếng Hàn." },
      { ko: "오늘은 바빠서 갈 수 없어요.", vi: "Hôm nay bận nên tôi không thể đi được." },
    ],
    drills: [
      {
        id: "d-t1-07-1",
        prompt: "영수증이 있어야 환불(    ).",
        options: ["할 수 있어요", "할 수 없어요", "하고 싶어요", "해야 돼요"],
        answer: "할 수 있어요",
        explanationVi: "Có hóa đơn thì mới 'có thể hoàn tiền' → '할 수 있어요'.",
      },
    ],
  },
  {
    id: "g-t1-08",
    pattern: "V + 아/어야 되다 (하다)",
    meaningVi: "Phải làm gì (nghĩa vụ, điều kiện bắt buộc)",
    level: "TOPIK_1",
    conjugationRules: [
      { condition: "Chia như -아/어요 rồi thêm 야 되다/하다", form: "V + 아/어야 해요", example: "가다 → 가야 해요, 먹다 → 먹어야 해요" },
    ],
    usageNotesVi: "Dùng khi nói điều cần thiết phải làm. Phủ định của 'phải làm' là '-지 않아도 되다' (không cần phải làm), còn cấm đoán là '-(으)면 안 되다'.",
    examples: [
      { ko: "매일 단어를 복습해야 해요.", vi: "Mỗi ngày phải ôn tập từ vựng." },
      { ko: "내일 일찍 일어나야 돼요.", vi: "Ngày mai tôi phải dậy sớm." },
    ],
    drills: [
      {
        id: "d-t1-08-1",
        prompt: "시험에 합격하려면 꾸준히 공부(    ).",
        options: ["해야 해요", "하지 마세요", "할까요", "해도 돼요"],
        answer: "해야 해요",
        explanationVi: "Muốn đỗ kỳ thi thì 'phải học đều đặn' → '공부해야 해요'.",
      },
    ],
  },

  // === TOPIK 2 ===
  {
    id: "g-t2-01",
    pattern: "V/A + (으)ㄴ/는데",
    meaningVi: "Nhưng / Mà / Bối cảnh dẫn nhập cho vế sau",
    level: "TOPIK_2",
    conjugationRules: [
      { condition: "Động từ (hiện tại) & 있다/없다", form: "V + 는데", example: "가다 → 가는데, 있다 → 있는데" },
      { condition: "Tính từ (có / không patchim)", form: "A + 은데 / ㄴ데", example: "좋다 → 좋은데, 바쁘다 → 바쁜데" },
      { condition: "Quá khứ", form: "V/A + 았/었는데", example: "갔는데, 먹었는데" },
    ],
    usageNotesVi: "Ngữ pháp 'quốc dân' xuất hiện dày đặc trong TOPIK 2! Dùng để nêu bối cảnh trước khi đề nghị, hỏi thăm hoặc nêu ý tương phản nhẹ.",
    examples: [
      { ko: "한국어를 공부하는데 발음이 좀 어려워요.", vi: "Tôi đang học tiếng Hàn nhưng phát âm hơi khó." },
      { ko: "날씨가 좋은데 공원에 산책 갈까요?", vi: "Thời tiết đẹp thế này, mình đi dạo công viên nhé?" },
    ],
    drills: [
      {
        id: "d-t2-01-1",
        prompt: "이 카페는 분위기가 (좋다) 가격이 조금 비싸요.",
        options: ["좋은데", "좋는데", "좋아서", "좋으니까"],
        answer: "좋은데",
        explanationVi: "'좋다' là tính từ có patchim nên chia thành '좋은데' diễn tả sự tương phản nhẹ.",
      },
    ],
  },
  {
    id: "g-t2-02",
    pattern: "V + (으)려고 하다 / (으)려면",
    meaningVi: "Định làm gì / Nếu muốn làm gì thì...",
    level: "TOPIK_2",
    conjugationRules: [
      { condition: "Động từ có patchim (trừ ㄹ)", form: "V + 으려고 하다 / 으려면", example: "먹다 → 먹으려고 해요" },
      { condition: "Không patchim hoặc patchim ㄹ", form: "V + 려고 하다 / 려면", example: "가다 → 가려고 해요, 합격하려면" },
    ],
    usageNotesVi: "-(으)려면 là viết tắt của -(으)려고 하면, cực kỳ hay đi kèm với vế sau là -아/어야 해요 (Nếu muốn A thì phải B).",
    examples: [
      { ko: "올해 안에 토픽 3급을 따려고 해요.", vi: "Tôi định lấy bằng TOPIK 3 trong năm nay." },
      { ko: "한국어를 잘하려면 매일 들어야 해요.", vi: "Nếu muốn giỏi tiếng Hàn thì phải nghe mỗi ngày." },
    ],
    drills: [
      {
        id: "d-t2-02-1",
        prompt: "여행을 (가다) 미리 항공권을 예약해야 해요.",
        options: ["가려면", "가려고", "가면서", "가지만"],
        answer: "가려면",
        explanationVi: "Nếu muốn đi du lịch thì phải đặt vé trước → dùng '가려면'.",
      },
    ],
  },
  {
    id: "g-t2-03",
    pattern: "V + (으)ㄴ 적이 있다 / 없다",
    meaningVi: "Đã từng / Chưa từng làm gì (trải nghiệm)",
    level: "TOPIK_2",
    conjugationRules: [
      { condition: "Có patchim", form: "V + 은 적이 있다/없다", example: "먹다 → 먹은 적이 있어요" },
      { condition: "Không patchim (ㄹ bỏ ㄹ)", form: "V + ㄴ 적이 있다/없다", example: "가다 → 간 적이 있어요, 살다 → 산 적이 있어요" },
    ],
    usageNotesVi: "Dùng để kể kinh nghiệm trong quá khứ. Thường đi kèm với '한 번도' khi phủ định (한 번도 가 본 적이 없어요).",
    examples: [
      { ko: "한국에서 혼자 여행한 적이 있어요.", vi: "Tôi đã từng đi du lịch một mình ở Hàn Quốc." },
      { ko: "아직 김치를 직접 만든 적이 없어요.", vi: "Tôi vẫn chưa từng tự tay làm kim chi." },
    ],
    drills: [
      {
        id: "d-t2-03-1",
        prompt: "제주도에 (가다) 적이 있어요?",
        options: ["간", "가는", "갈", "갔은"],
        answer: "간",
        explanationVi: "'가다' không có patchim gắn '-ㄴ 적이 있다' → '간 적이 있어요?'.",
      },
    ],
  },
  {
    id: "g-t2-04",
    pattern: "V/A + (으)ㄴ/는 것 같다",
    meaningVi: "Hình như, có vẻ như (phỏng đoán mềm mại)",
    level: "TOPIK_2",
    conjugationRules: [
      { condition: "Động từ hiện tại", form: "V + 는 것 같다", example: "비가 오는 것 같아요" },
      { condition: "Tính từ / Động từ quá khứ", form: "A/V + (으)ㄴ 것 같다", example: "좋은 것 같아요 / 끝난 것 같아요" },
      { condition: "Tương lai", form: "V + (으)ㄹ 것 같다", example: "늦을 것 같아요" },
    ],
    usageNotesVi: "Người Hàn dùng mẫu này rất nhiều để đưa ra ý kiến hoặc dự đoán một cách lịch sự, không khẳng định gay gắt.",
    examples: [
      { ko: "오후에 비가 올 것 같아요.", vi: "Có vẻ chiều nay trời sẽ mưa." },
      { ko: "이 방법이 가장 효과적인 것 같아요.", vi: "Hình như cách này là hiệu quả nhất." },
    ],
    drills: [
      {
        id: "d-t2-04-1",
        prompt: "길이 많이 막혀서 조금 (늦다) 것 같아요.",
        options: ["늦을", "늦는", "늦은", "늦고"],
        answer: "늦을",
        explanationVi: "Phỏng đoán chuyện sắp xảy ra (sẽ muộn) dùng thì tương lai '-(으)ㄹ 것 같아요' → '늦을 것 같아요'.",
      },
    ],
  },
  {
    id: "g-t2-05",
    pattern: "V + 게 되다",
    meaningVi: "Trở nên / Được / Bị (thay đổi trạng thái do hoàn cảnh)",
    level: "TOPIK_2",
    conjugationRules: [
      { condition: "Mọi gốc động từ", form: "V + 게 되다", example: "알다 → 알게 되었어요, 일하다 → 일하게 되었어요" },
    ],
    usageNotesVi: "Diễn tả kết quả xảy ra do hoàn cảnh khách quan hoặc quá trình rèn luyện, không chỉ do ý chí chủ quan.",
    examples: [
      { ko: "다음 달부터 서울에서 일하게 되었어요.", vi: "Từ tháng sau tôi sẽ làm việc ở Seoul." },
      { ko: "매일 연습하니까 자연스럽게 말하게 됐어요.", vi: "Nhờ luyện mỗi ngày nên tôi đã nói được một cách tự nhiên." },
    ],
    drills: [
      {
        id: "d-t2-05-1",
        prompt: "친구의 소개로 이 앱을 (알다) 되었어요.",
        options: ["알게", "알고", "알아서", "알면"],
        answer: "알게",
        explanationVi: "Cấu trúc 'V + 게 되다' → '알게 되었어요' (nhờ bạn giới thiệu mà biết đến ứng dụng này).",
      },
    ],
  },
  {
    id: "g-t2-06",
    pattern: "V + (으)면서",
    meaningVi: "Vừa ... vừa ... (2 hành động diễn ra đồng thời)",
    level: "TOPIK_2",
    conjugationRules: [
      { condition: "Có patchim (trừ ㄹ)", form: "V + 으면서", example: "먹다 → 먹으면서, 듣다 → 들으면서" },
      { condition: "Không patchim hoặc patchim ㄹ", form: "V + 면서", example: "보다 → 보면서, 살다 → 살면서" },
    ],
    usageNotesVi: "Chủ ngữ của hai vế PHẢI giống nhau! Rất hay gặp trong câu nghe/đọc TOPIK về thói quen hằng ngày.",
    examples: [
      { ko: "음악을 들으면서 산책해요.", vi: "Tôi vừa nghe nhạc vừa đi dạo." },
      { ko: "커피를 마시면서 뉴스를 봐요.", vi: "Tôi vừa uống cà phê vừa xem tin tức." },
    ],
    drills: [
      {
        id: "d-t2-06-1",
        prompt: "출근할 때 팟캐스트를 (듣다) 가요.",
        options: ["들으면서", "듣면서", "들어서", "듣고"],
        answer: "들으면서",
        explanationVi: "Bất quy tắc 'ㄷ': 듣다 + 으면서 → '들으면서'.",
      },
    ],
  },

  // === TOPIK 3 ===
  {
    id: "g-t3-01",
    pattern: "N + 에 따르면",
    meaningVi: "Theo (kết quả khảo sát / báo cáo / thống kê)...",
    level: "TOPIK_3",
    conjugationRules: [
      { condition: "Gắn sau danh từ nguồn dữ liệu", form: "N + 에 따르면", example: "조사 결과에 따르면 / 통계에 따르면" },
    ],
    usageNotesVi: "Cấu trúc MỞ BÀI BẮT BUỘC phải thuộc cho **Câu 53 TOPIK II** (viết biểu đồ). Giúp ăn điểm mạch lạc ngay câu đầu tiên!",
    examples: [
      { ko: "설문 조사 결과에 따르면, 응답자의 65%가 온라인 학습을 선호했다.", vi: "Theo kết quả khảo sát, 65% người trả lời ưa chuộng học trực tuyến." },
      { ko: "최근 통계에 따르면 1인 가구가 빠르게 증가하고 있다.", vi: "Theo thống kê gần đây, hộ gia đình 1 người đang tăng nhanh." },
    ],
    drills: [
      {
        id: "d-t3-01-1",
        prompt: "한국교육원 조사 결과(    ), 외국인 유학생 수가 크게 늘었다.",
        options: ["에 따르면", "에 비해", "덕분에", "때문에"],
        answer: "에 따르면",
        explanationVi: "Trích dẫn nguồn khảo sát/báo cáo trong câu 53 luôn dùng 'N + 에 따르면'.",
      },
    ],
  },
  {
    id: "g-t3-02",
    pattern: "V/A + (으)ㄴ/는 반면(에)",
    meaningVi: "Trái lại, trong khi đó (so sánh hai mặt đối lập)",
    level: "TOPIK_3",
    conjugationRules: [
      { condition: "Động từ hiện tại", form: "V + 는 반면(에)", example: "증가하는 반면에" },
      { condition: "Tính từ / Quá khứ", form: "A/V + (으)ㄴ 반면(에)", example: "높은 반면에 / 감소한 반면에" },
    ],
    usageNotesVi: "Cấu trúc ghi điểm vàng trong **TOPIK II Câu 52 & 53** khi so sánh 2 nhóm số liệu tăng/giảm ngược chiều nhau hoặc ưu/nhược điểm.",
    examples: [
      { ko: "온라인 쇼핑은 증가한 반면, 오프라인 매장 매출은 감소했다.", vi: "Trong khi mua sắm trực tuyến tăng thì doanh thu cửa hàng trực tiếp lại giảm." },
      { ko: "재택근무는 시간이 절약되는 반면 집중력이 떨어질 수 있다.", vi: "Làm việc tại nhà tiết kiệm thời gian, trái lại có thể làm giảm độ tập trung." },
    ],
    drills: [
      {
        id: "d-t3-02-1",
        prompt: "20대 이용률은 크게 증가한 (    ) 50대 이상은 소폭 감소했다.",
        options: ["반면", "덕분에", "바람에", "결과"],
        answer: "반면",
        explanationVi: "Hai xu hướng đối lập (tăng mạnh vs giảm nhẹ) nối bằng '-(으)ㄴ 반면'.",
      },
    ],
  },
  {
    id: "g-t3-03",
    pattern: "N + (으)로 인해(서)",
    meaningVi: "Do, bởi vì (nguyên nhân trang trọng trong văn viết)",
    level: "TOPIK_3",
    conjugationRules: [
      { condition: "Danh từ có patchim (trừ ㄹ)", form: "N + 으로 인해(서)", example: "부족으로 인해" },
      { condition: "Không patchim hoặc patchim ㄹ", form: "N + 로 인해(서)", example: "변화로 인해, 발달로 인해" },
    ],
    usageNotesVi: "Thay thế '때문에' trong văn viết TOPIK II (Câu 52, 53, 54) để đạt sắc thái học thuật, khách quan.",
    examples: [
      { ko: "스마트폰의 보급으로 인해 종이 신문 구독자가 줄어들었다.", vi: "Do sự phổ biến của smartphone mà lượng độc giả báo giấy đã giảm." },
      { ko: "잦은 야근으로 인해 건강이 나빠지는 직장인이 많다.", vi: "Nhiều nhân viên văn phòng sức khỏe kém đi do thường xuyên tăng ca." },
    ],
    drills: [
      {
        id: "d-t3-03-1",
        prompt: "기술의 발달(    ) 업무 효율이 크게 높아졌다.",
        options: ["로 인해", "으로 인해", "에 따르면", "을 통해"],
        answer: "로 인해",
        explanationVi: "'발달' có patchim ㄹ nên gắn '로 인해' (không thêm 으).",
      },
    ],
  },
  {
    id: "g-t3-04",
    pattern: "V + (으)ㄹ 뿐만 아니라",
    meaningVi: "Không những ... mà còn ...",
    level: "TOPIK_3",
    conjugationRules: [
      { condition: "Động/Tính từ có patchim", form: "Gốc + 을 뿐만 아니라", example: "좋다 → 좋을 뿐만 아니라" },
      { condition: "Không patchim / Danh từ", form: "Gốc + ㄹ 뿐만 아니라 / N + 뿐만 아니라", example: "편리할 뿐만 아니라 / 학생뿐만 아니라" },
    ],
    usageNotesVi: "Thường đi cùng tiểu từ '도' ở vế sau. Rất hữu ích khi nêu 2 nguyên nhân hoặc 2 ưu điểm trong văn viết TOPIK 3.",
    examples: [
      { ko: "이 앱은 단어를 외울 수 있을 뿐만 아니라 발음 연습도 할 수 있다.", vi: "App này không những học thuộc từ mà còn luyện phát âm được." },
      { ko: "운동은 체력을 기를 뿐만 아니라 스트레스 해소에도 도움이 된다.", vi: "Tập thể dục không chỉ rèn thể lực mà còn giúp giải tỏa căng thẳng." },
    ],
    drills: [
      {
        id: "d-t3-04-1",
        prompt: "온라인 강의는 비용이 저렴할 (    ) 반복 수강도 가능하다.",
        options: ["뿐만 아니라", "반면에", "바람에", "덕분에"],
        answer: "뿐만 아니라",
        explanationVi: "Bổ sung thêm ưu điểm thứ hai (rẻ + học lại được) dùng '-(으)ㄹ 뿐만 아니라'.",
      },
    ],
  },
  {
    id: "g-t3-05",
    pattern: "V/A + 다고 하다 / (으)라고 하다 (Gián tiếp)",
    meaningVi: "Nói rằng / Nghe nói rằng / Bảo rằng...",
    level: "TOPIK_3",
    conjugationRules: [
      { condition: "Động từ hiện tại", form: "V + ㄴ/는다고 하다", example: "가다 → 간다고 해요, 먹다 → 먹는다고 해요" },
      { condition: "Tính từ", form: "A + 다고 하다", example: "좋다 → 좋다고 해요" },
      { condition: "Mệnh lệnh", form: "V + (으)라고 하다", example: "오다 → 오라고 해요" },
    ],
    usageNotesVi: "Kiến thức trọng tâm của TOPIK 3! Xuất hiện liên tục trong bài nghe thông báo, tin tức và đọc hiểu báo chí.",
    examples: [
      { ko: "일기 예보에서 내일은 눈이 온다고 했어요.", vi: "Dự báo thời tiết nói rằng ngày mai có tuyết rơi." },
      { ko: "선생님께서 시험 전에 맞춤법을 확인하라고 하셨어요.", vi: "Cô giáo bảo trước khi nộp bài thi hãy kiểm tra chính tả." },
    ],
    drills: [
      {
        id: "d-t3-05-1",
        prompt: "친구가 이번 주말에 제주도에 (가다) 했어요.",
        options: ["간다고", "가다고", "가라고", "가자고"],
        answer: "간다고",
        explanationVi: "Động từ '가다' ở câu trần thuật gián tiếp hiện tại chia thành '간다고'.",
      },
    ],
  },
  {
    id: "g-t3-06",
    pattern: "V + 기 마련이다",
    meaningVi: "Đương nhiên là, ắt hẳn sẽ (quy luật tự nhiên)",
    level: "TOPIK_3",
    conjugationRules: [
      { condition: "Gắn trực tiếp vào gốc động/tính từ", form: "V/A + 기 마련이다", example: "늘다 → 늘기 마련이다, 실수하다 → 실수하기 마련이다" },
    ],
    usageNotesVi: "Giúp câu văn nghị luận ở TOPIK II tự nhiên và giàu sắc thái hơn hẳn.",
    examples: [
      { ko: "꾸준히 연습하면 실력이 늘기 마련이다.", vi: "Nếu luyện tập đều đặn thì trình độ ắt hẳn sẽ tăng." },
      { ko: "처음에는 누구나 실수하기 마련이다.", vi: "Lúc đầu thì ai cũng đương nhiên sẽ mắc lỗi." },
    ],
    drills: [
      {
        id: "d-t3-06-1",
        prompt: "충분히 준비하지 않으면 시험에서 긴장하(    ).",
        options: ["기 마련이다", "는 바람에", "기 위해", "ㄹ 뻔했다"],
        answer: "기 마련이다",
        explanationVi: "Diễn tả kết quả tất yếu (không chuẩn bị kỹ thì đương nhiên lo lắng) dùng '-기 마련이다'.",
      },
    ],
  },
];
