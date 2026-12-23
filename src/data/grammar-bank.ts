import type {
  GrammarCommonMistake,
  GrammarConjugationRule,
  GrammarDrill,
  GrammarExample,
  TopikLevel,
} from "@/types/curriculum";
import { EXTENDED_GRAMMAR_BANK } from "./grammar-bank-extended";

export interface RawGrammarSeed {
  id: string;
  pattern: string;
  meaningVi: string;
  quickSummaryVi: string;
  commonMistake: GrammarCommonMistake;
  sandboxSamples: { word: string; meaningVi: string }[];
  sandboxHintVi: string;
  level: TopikLevel;
  conjugationRules: GrammarConjugationRule[];
  usageNotesVi: string;
  examples: GrammarExample[];
  drills: GrammarDrill[];
}

const CORE_GRAMMAR_BANK: RawGrammarSeed[] = [
  // === TOPIK 1 ===
  {
    id: "g-t1-01",
    pattern: "N + 이에요 / 예요",
    meaningVi: "Là (danh từ) — đuôi câu lịch sự thân mật",
    quickSummaryVi:
      "Chữ cuối của danh từ CÓ phụ âm nằm dưới cùng (patchim) thì gắn '이에요', KHÔNG có thì gắn '예요'. Rất giống chữ 'là' trong tiếng Việt nhưng đứng ở cuối câu!",
    commonMistake: {
      wrongKo: "저는 학생예요. / 여기는 학교이에요.",
      rightKo: "저는 학생이에요. / 여기는 학교예요.",
      whyVi: "'학생' có patchim ㅇ ở chữ '생' nên PHẢI dùng '이에요'. '학교' không có patchim dưới '교' nên dùng '예요'.",
    },
    sandboxSamples: [
      { word: "학생", meaningVi: "học sinh (có patchim ㅇ)" },
      { word: "친구", meaningVi: "bạn bè (không patchim)" },
      { word: "선생님", meaningVi: "giáo viên (có patchim ㅁ)" },
      { word: "커피", meaningVi: "cà phê (không patchim)" },
      { word: "한국어", meaningVi: "tiếng Hàn (không patchim)" },
      { word: "책", meaningVi: "sách (có patchim ㄱ)" },
    ],
    sandboxHintVi: "Bấm từng danh từ bên dưới để xem chữ cuối có patchim hay không và tự ghép '이에요 / 예요':",
    level: "TOPIK_1",
    conjugationRules: [
      { condition: "Danh từ CÓ patchim (phụ âm cuối)", form: "N + 이에요", example: "학생 → 학생이에요" },
      { condition: "Danh từ KHÔNG có patchim", form: "N + 예요", example: "친구 → 친구예요" },
    ],
    usageNotesVi: "Dùng khi giới thiệu tên, nghề nghiệp, quốc tịch hoặc định nghĩa sự vật. Trong văn trang trọng dùng '-입니다' (không cần phân biệt patchim).",
    examples: [
      {
        ko: "저는 베트남 사람이에요.",
        vi: "Tôi là người Việt Nam.",
        highlight: "이에요",
        chunks: [
          { ko: "저는", vi: "Tôi thì" },
          { ko: "베트남 사람", vi: "người Việt Nam" },
          { ko: "이에요", vi: "là", isGrammar: true },
        ],
      },
      {
        ko: "이것은 한국어 책이에요.",
        vi: "Đây là cuốn sách tiếng Hàn.",
        highlight: "이에요",
        chunks: [
          { ko: "이것은", vi: "Cái này thì" },
          { ko: "한국어 책", vi: "sách tiếng Hàn" },
          { ko: "이에요", vi: "là", isGrammar: true },
        ],
      },
      {
        ko: "제 취미는 요리예요.",
        vi: "Sở thích của tôi là nấu ăn.",
        highlight: "예요",
        chunks: [
          { ko: "제 취미는", vi: "Sở thích của tôi" },
          { ko: "요리", vi: "nấu ăn" },
          { ko: "예요", vi: "là", isGrammar: true },
        ],
      },
    ],
    drills: [
      {
        id: "d-t1-01-1",
        prompt: "저는 회사원(    ).",
        options: ["이에요", "예요", "을", "에서"],
        answer: "이에요",
        explanationVi: "'회사원' kết thúc bằng patchim ㄴ ở chữ '원' nên gắn '이에요'.",
      },
      {
        id: "d-t1-01-2",
        prompt: "여기는 학교(    ).",
        options: ["이에요", "예요", "가", "에"],
        answer: "예요",
        explanationVi: "'학교' không có patchim ở chữ '교' nên gắn '예요'.",
      },
      {
        id: "d-t1-01-3",
        prompt: "[Tìm câu ĐÚNG chuẩn ngữ pháp]",
        options: [
          "이것은 커피예요.",
          "이것은 커피이에요.",
          "저는 학생예요.",
          "여기는 도서관예요.",
        ],
        answer: "이것은 커피예요.",
        explanationVi: "'커피' không có patchim nên đi với '예요'. Các câu kia đều chia ngược patchim!",
      },
    ],
  },
  {
    id: "g-t1-02",
    pattern: "V/A + 아요 / 어요 / 해요",
    meaningVi: "Chia thì hiện tại lịch sự thân mật",
    quickSummaryVi:
      "Bỏ '다' ở cuối động/tính từ đi → nhìn nguyên âm cuối cùng của gốc: thấy ㅏ hoặc ㅗ thì chọn '아요', thấy '하다' thì biến thành '해요', còn lại tất cả chọn '어요'!",
    commonMistake: {
      wrongKo: "공부하아요. / 어렵어요.",
      rightKo: "공부해요. / 어려워요.",
      whyVi: "Đuôi '하다' luôn đổi thành '해요' (không bao giờ viết '하아요'). Còn '어렵다' là bất quy tắc ㅂ → bỏ ㅂ thêm '워요' → '어려워요'.",
    },
    sandboxSamples: [
      { word: "가다", meaningVi: "đi (ㅏ rút gọn)" },
      { word: "먹다", meaningVi: "ăn (ㅓ + 어요)" },
      { word: "보다", meaningVi: "xem (ㅗ + ㅏ → 봐)" },
      { word: "마시다", meaningVi: "uống (ㅣ + ㅓ → ㅕ)" },
      { word: "공부하다", meaningVi: "học (하다 → 해요)" },
      { word: "어렵다", meaningVi: "khó (bất quy tắc ㅂ)" },
    ],
    sandboxHintVi: "Bấm các động từ/tính từ bên dưới (hoặc gõ từ bất kỳ kết thúc bằng 다) để xem từng bước chia đuôi:",
    level: "TOPIK_1",
    conjugationRules: [
      { condition: "Nguyên âm cuối của gốc là ㅏ hoặc ㅗ", form: "Gốc + 아요", example: "가다 → 가요, 보다 → 봐요" },
      { condition: "Nguyên âm khác (ㅓ, ㅜ, ㅡ, ㅣ...)", form: "Gốc + 어요", example: "먹다 → 먹어요, 읽다 → 읽어요" },
      { condition: "Động/tính từ kết thúc bằng 하다", form: "하다 → 해요", example: "공부하다 → 공부해요" },
    ],
    usageNotesVi: "Đuôi câu quan trọng nhất trong giao tiếp hằng ngày và đề thi TOPIK I. Chú ý các bất quy tắc ㅂ (어렵다→어려워요), ㄷ (듣다→들어요), ㅡ (바쁘다→바빠요).",
    examples: [
      {
        ko: "매일 한국어를 공부해요.",
        vi: "Mỗi ngày tôi học tiếng Hàn.",
        highlight: "공부해요",
        chunks: [
          { ko: "매일", vi: "Mỗi ngày" },
          { ko: "한국어를", vi: "tiếng Hàn" },
          { ko: "공부해요", vi: "học", isGrammar: true },
        ],
      },
      {
        ko: "아침에 커피를 마셔요.",
        vi: "Buổi sáng tôi uống cà phê.",
        highlight: "마셔요",
        chunks: [
          { ko: "아침에", vi: "Vào buổi sáng" },
          { ko: "커피를", vi: "cà phê" },
          { ko: "마셔요", vi: "uống (마시다)", isGrammar: true },
        ],
      },
      {
        ko: "오늘 날씨가 아주 좋아요.",
        vi: "Hôm nay thời tiết rất đẹp.",
        highlight: "좋아요",
        chunks: [
          { ko: "오늘", vi: "Hôm nay" },
          { ko: "날씨가", vi: "thời tiết" },
          { ko: "아주", vi: "rất" },
          { ko: "좋아요", vi: "đẹp/tốt (좋다)", isGrammar: true },
        ],
      },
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
      {
        id: "d-t1-02-3",
        prompt: "[Tìm câu ĐÚNG] Hôm nay tôi rất bận (바쁘다):",
        options: [
          "오늘은 아주 바빠요.",
          "오늘은 아주 바쁘어요.",
          "오늘은 아주 바쁘아요.",
          "오늘은 아주 바뻐요.",
        ],
        answer: "오늘은 아주 바빠요.",
        explanationVi: "Bất quy tắc 'ㅡ': bỏ ㅡ, nhìn chữ trước là '바' (nguyên âm sáng ㅏ) nên ghép '아요' → '바빠요'.",
      },
    ],
  },
  {
    id: "g-t1-03",
    pattern: "N + 에 vs N + 에서",
    meaningVi: "Ở / Tại / Đến (phân biệt vị trí tĩnh và nơi diễn ra hành động)",
    quickSummaryVi:
      "Mẹo nhớ 3 giây: Đứng yên một chỗ (있다/없다) hoặc đi đến đích (가다/오다) → dùng '에'. Có làm hành động cụ thể ở nơi đó (ăn, học, mua, gặp) → dùng '에서'!",
    commonMistake: {
      wrongKo: "도서관에 한국어를 공부해요.",
      rightKo: "도서관에서 한국어를 공부해요.",
      whyVi: "'공부하다' (học) là hành động diễn ra bên trong thư viện, nên bắt buộc dùng '도서관에서' chứ không dùng '에'.",
    },
    sandboxSamples: [
      { word: "집", meaningVi: "nhà (đứng yên → 집에)" },
      { word: "학교", meaningVi: "trường (đi đến → 학교에)" },
      { word: "도서관", meaningVi: "thư viện (học → 도서관에서)" },
      { word: "식당", meaningVi: "nhà hàng (ăn → 식당에서)" },
      { word: "카페", meaningVi: "quán cà phê (gặp → 카페에서)" },
      { word: "공항", meaningVi: "sân bay (đi ra → 공항에)" },
    ],
    sandboxHintVi: "Bấm từng địa điểm để xem khi nào đi với '에' và khi nào đi với '에서':",
    level: "TOPIK_1",
    conjugationRules: [
      { condition: "Tồn tại (있다/없다) hoặc hướng di chuyển (가다/오다)", form: "N + 에", example: "집에 있어요 / 학교에 가요" },
      { condition: "Nơi diễn ra hành động cụ thể (먹다, 공부하다, 만나다...)", form: "N + 에서", example: "도서관에서 공부해요" },
    ],
    usageNotesVi: "Lỗi hay gặp nhất ở TOPIK 1! Luôn nhìn động từ ở CUỐI CÂU trước khi điền '에' hay '에서'.",
    examples: [
      {
        ko: "지금 집에 있어요.",
        vi: "Bây giờ tôi đang ở nhà.",
        highlight: "에",
        chunks: [
          { ko: "지금", vi: "Bây giờ" },
          { ko: "집", vi: "nhà" },
          { ko: "에", vi: "ở (tĩnh)", isGrammar: true },
          { ko: "있어요", vi: "đang có mặt" },
        ],
      },
      {
        ko: "식당에서 점심을 먹어요.",
        vi: "Tôi ăn trưa ở nhà hàng.",
        highlight: "에서",
        chunks: [
          { ko: "식당", vi: "nhà hàng" },
          { ko: "에서", vi: "tại (hành động)", isGrammar: true },
          { ko: "점심을", vi: "bữa trưa" },
          { ko: "먹어요", vi: "ăn" },
        ],
      },
      {
        ko: "내일 공항에 갈 거예요.",
        vi: "Ngày mai tôi sẽ đi ra sân bay.",
        highlight: "에",
        chunks: [
          { ko: "내일", vi: "Ngày mai" },
          { ko: "공항", vi: "sân bay" },
          { ko: "에", vi: "đến", isGrammar: true },
          { ko: "갈 거예요", vi: "sẽ đi" },
        ],
      },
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
    quickSummaryVi:
      "Muốn nói chuyện ĐÃ xảy ra: chỉ cần chia giống hệt hiện tại (-아/어/해), rồi nhét thêm patchim đôi 'ㅆ' xuống dưới + '어요' là xong!",
    commonMistake: {
      wrongKo: "어제 학교에 가었어요. / 어제 영화를 보었어요.",
      rightKo: "어제 학교에 갔어요. / 어제 영화를 봤어요.",
      whyVi: "Gốc có nguyên âm ㅏ/ㅗ phải gắn '았' (không phải '었'): '가 + 았어요' → '갔어요', '보 + 았어요' → '봤어요' (dạng đầy đủ '보았어요' cũng đúng nhưng ít dùng khi nói).",
    },
    sandboxSamples: [
      { word: "가다", meaningVi: "đi → 갔어요" },
      { word: "먹다", meaningVi: "ăn → 먹었어요" },
      { word: "보다", meaningVi: "xem → 봤어요" },
      { word: "사다", meaningVi: "mua → 샀어요" },
      { word: "공부하다", meaningVi: "học → 공부했어요" },
      { word: "마시다", meaningVi: "uống → 마셨어요" },
    ],
    sandboxHintVi: "Thử bấm các động từ để xem cách gắn patchim quá khứ 'ㅆ':",
    level: "TOPIK_1",
    conjugationRules: [
      { condition: "Gốc có nguyên âm ㅏ, ㅗ", form: "Gốc + 았어요", example: "가다 → 갔어요, 사다 → 샀어요" },
      { condition: "Gốc có nguyên âm khác", form: "Gốc + 었어요", example: "먹다 → 먹었어요, 읽다 → 읽었어요" },
      { condition: "Kết thúc bằng 하다", form: "하다 → 했어요", example: "공부하다 → 공부했어요" },
    ],
    usageNotesVi: "Thường đi với các trạng từ thời gian quá khứ như 어제 (hôm qua), 지난주 (tuần trước), 작년에 (năm ngoái).",
    examples: [
      {
        ko: "어제 친구와 영화를 봤어요.",
        vi: "Hôm qua tôi đã xem phim với bạn.",
        highlight: "봤어요",
        chunks: [
          { ko: "어제", vi: "Hôm qua" },
          { ko: "친구와", vi: "cùng bạn" },
          { ko: "영화를", vi: "phim" },
          { ko: "봤어요", vi: "đã xem (보다)", isGrammar: true },
        ],
      },
      {
        ko: "점심에 비빔밥을 먹었어요.",
        vi: "Bữa trưa tôi đã ăn cơm trộn.",
        highlight: "먹었어요",
        chunks: [
          { ko: "점심에", vi: "Bữa trưa" },
          { ko: "비빔밥을", vi: "cơm trộn" },
          { ko: "먹었어요", vi: "đã ăn (먹다)", isGrammar: true },
        ],
      },
    ],
    drills: [
      {
        id: "d-t1-04-1",
        prompt: "어제 한국어 책을 (사다) → ______.",
        options: ["샀어요", "사었어요", "사했어요", "살았어요"],
        answer: "샀어요",
        explanationVi: "사 + 았어요 rút gọn thành '샀어요'.",
      },
      {
        id: "d-t1-04-2",
        prompt: "지난 주말에 집에서 열심히 (공부하다) → ______.",
        options: ["공부했어요", "공부하었어요", "공부해요", "공부할 거예요"],
        answer: "공부했어요",
        explanationVi: "Quá khứ của đuôi '하다' luôn là '했어요' → '공부했어요'.",
      },
    ],
  },
  {
    id: "g-t1-05",
    pattern: "V + (으)ㄹ 거예요",
    meaningVi: "Sẽ (dự định, kế hoạch trong tương lai)",
    quickSummaryVi:
      "Muốn nói 'sẽ làm gì': bỏ '다', nếu không có patchim thì nhét chữ 'ㄹ' xuống đáy rồi thêm ' 거예요'; nếu có patchim rồi thì thêm '을 거예요'!",
    commonMistake: {
      wrongKo: "내일 부산에 가을 거예요. / 음식을 만들을 거예요.",
      rightKo: "내일 부산에 갈 거예요. / 음식을 만들 거예요.",
      whyVi: "'가다' không có patchim nên nhét ㄹ thành '갈 거예요'. '만들다' đã có sẵn patchim ㄹ rồi nên KHÔNG thêm '을' nữa!",
    },
    sandboxSamples: [
      { word: "가다", meaningVi: "đi → 갈 거예요" },
      { word: "먹다", meaningVi: "ăn → 먹을 거예요" },
      { word: "읽다", meaningVi: "đọc → 읽을 거예요" },
      { word: "공부하다", meaningVi: "học → 공부할 거예요" },
      { word: "만들다", meaningVi: "làm/nấu (có sẵn ㄹ)" },
    ],
    sandboxHintVi: "Bấm thử động từ có patchim, không patchim và patchim ㄹ để thấy sự khác nhau:",
    level: "TOPIK_1",
    conjugationRules: [
      { condition: "Động từ có patchim (trừ ㄹ)", form: "V + 을 거예요", example: "먹다 → 먹을 거예요" },
      { condition: "Không patchim hoặc patchim ㄹ", form: "V + ㄹ 거예요", example: "가다 → 갈 거예요, 만들다 → 만들 거예요" },
    ],
    usageNotesVi: "Diễn tả kế hoạch của bản thân ở ngôi thứ nhất (tôi sẽ...) hoặc dự đoán ở ngôi thứ ba (trời chắc sẽ mưa...).",
    examples: [
      {
        ko: "다음 달에 토픽 시험을 볼 거예요.",
        vi: "Tháng sau tôi sẽ thi TOPIK.",
        highlight: "볼 거예요",
        chunks: [
          { ko: "다음 달에", vi: "Tháng sau" },
          { ko: "토픽 시험을", vi: "kỳ thi TOPIK" },
          { ko: "볼 거예요", vi: "sẽ thi (보다)", isGrammar: true },
        ],
      },
      {
        ko: "주말에 도서관에서 공부할 거예요.",
        vi: "Cuối tuần tôi sẽ học ở thư viện.",
        highlight: "공부할 거예요",
        chunks: [
          { ko: "주말에", vi: "Cuối tuần" },
          { ko: "도서관에서", vi: "ở thư viện" },
          { ko: "공부할 거예요", vi: "sẽ học", isGrammar: true },
        ],
      },
    ],
    drills: [
      {
        id: "d-t1-05-1",
        prompt: "내일 부산에 (가다) → ______.",
        options: ["갈 거예요", "가을 거예요", "갔어요", "가고 있어요"],
        answer: "갈 거예요",
        explanationVi: "'가다' không có patchim nên gắn '-ㄹ 거예요' → '갈 거예요'.",
      },
      {
        id: "d-t1-05-2",
        prompt: "오늘 저녁에 불고기를 (만들다) → ______.",
        options: ["만들 거예요", "만들을 거예요", "만든 거예요", "만들었어요"],
        answer: "만들 거예요",
        explanationVi: "'만들다' đã có sẵn patchim ㄹ nên giữ nguyên và thêm ' 거예요'.",
      },
    ],
  },
  {
    id: "g-t1-06",
    pattern: "V/A + 아서 / 어서",
    meaningVi: "Vì ... nên ... / Làm A rồi làm B (theo trình tự)",
    quickSummaryVi:
      "Chia y hệt đuôi '-아/어/해' rồi thay chữ '요' bằng chữ '서'! Điểm quan trọng nhất: TUYỆT ĐỐI không chia quá khứ (았/었) trước '서' và không ra lệnh (-세요) ở vế sau.",
    commonMistake: {
      wrongKo: "어제 늦었어서 죄송합니다. / 비가 와서 우산을 쓰세요.",
      rightKo: "어제 늦어서 죄송합니다. / 비가 오니까 우산을 쓰세요.",
      whyVi: "Trước '-아서/어서' KHÔNG bao giờ dùng quá khứ ('늦었어서' ❌). Khi vế sau là câu mệnh lệnh ('-세요'), hãy đổi sang '-(으)니까'!",
    },
    sandboxSamples: [
      { word: "늦다", meaningVi: "muộn → 늦어서" },
      { word: "바쁘다", meaningVi: "bận → 바빠서" },
      { word: "좋다", meaningVi: "tốt/thích → 좋아서" },
      { word: "맛있다", meaningVi: "ngon → 맛있어서" },
      { word: "피곤하다", meaningVi: "mệt → 피곤해서" },
    ],
    sandboxHintVi: "Bấm các từ để xem quy tắc bỏ '요' thay bằng '서':",
    level: "TOPIK_1",
    conjugationRules: [
      { condition: "Gốc có nguyên âm ㅏ, ㅗ", form: "Gốc + 아서", example: "바쁘다 → 바빠서, 좋다 → 좋아서" },
      { condition: "Nguyên âm khác / 하다", form: "Gốc + 어서 / 해서", example: "늦다 → 늦어서, 피곤하다 → 피곤해서" },
    ],
    usageNotesVi: "Bẫy kinh điển trong đề TOPIK I & II: nếu thấy vế sau có '-(으)세요' (hãy) hoặc '-(으)ㄹ까요' (nhé), loại ngay '-아서/어서' và chọn '-(으)니까'!",
    examples: [
      {
        ko: "감기에 걸려서 병원에 갔어요.",
        vi: "Vì bị cảm nên tôi đã đi bệnh viện.",
        highlight: "걸려서",
        chunks: [
          { ko: "감기에", vi: "cảm cúm" },
          { ko: "걸려서", vi: "vì bị mắc (걸리다)", isGrammar: true },
          { ko: "병원에", vi: "đến bệnh viện" },
          { ko: "갔어요", vi: "đã đi" },
        ],
      },
      {
        ko: "늦어서 죄송합니다.",
        vi: "Xin lỗi vì tôi đến muộn.",
        highlight: "늦어서",
        chunks: [
          { ko: "늦어서", vi: "Vì đến muộn (늦다)", isGrammar: true },
          { ko: "죄송합니다", vi: "tôi xin lỗi" },
        ],
      },
    ],
    drills: [
      {
        id: "d-t1-06-1",
        prompt: "음식이 (맛있다) 많이 먹었어요.",
        options: ["맛있어서", "맛있었어서", "맛있으니까", "맛있지만"],
        answer: "맛있어서",
        explanationVi: "Không chia quá khứ trước '-아서/어서', dùng '맛있어서'.",
      },
      {
        id: "d-t1-06-2",
        prompt: "[Tìm câu SAI ngữ pháp]",
        options: [
          "배가 아파서 약국에 갔어요.",
          "어제 피곤했어서 일찍 잤어요.",
          "친구를 만나서 영화를 봤어요.",
          "날씨가 좋아서 기분이 좋아요.",
        ],
        answer: "어제 피곤했어서 일찍 잤어요.",
        explanationVi: "Sai ở '피곤했어서' — không được chia quá khứ '했' trước '어서', đúng phải là '피곤해서'.",
      },
    ],
  },
  {
    id: "g-t1-07",
    pattern: "V + (으)ㄹ 수 있다 / 없다",
    meaningVi: "Có thể / Không thể làm gì (khả năng)",
    quickSummaryVi:
      "Chia phần đầu giống hệt thì tương lai '-(으)ㄹ' rồi thay '거예요' bằng '수 있어요' (có thể) hoặc '수 없어요' (không thể)!",
    commonMistake: {
      wrongKo: "한국어를 말할수있어요. / 김치를 먹ㄹ 수 있어요.",
      rightKo: "한국어를 말할 수 있어요. / 김치를 먹을 수 있어요.",
      whyVi: "Viết cách (띄어쓰기) '할 수 있어요' vì '수' là danh từ phụ thuộc. Gốc có patchim như '먹다' phải gắn '을 수' → '먹을 수 있어요'.",
    },
    sandboxSamples: [
      { word: "하다", meaningVi: "làm → 할 수 있어요" },
      { word: "읽다", meaningVi: "đọc → 읽을 수 있어요" },
      { word: "먹다", meaningVi: "ăn → 먹을 수 있어요" },
      { word: "만들다", meaningVi: "làm → 만들 수 있어요" },
      { word: "환불하다", meaningVi: "hoàn tiền → 환불할 수 있어요" },
    ],
    sandboxHintVi: "Bấm động từ để xem cách ghép '-(으)ㄹ 수 있어요':",
    level: "TOPIK_1",
    conjugationRules: [
      { condition: "Có patchim (trừ ㄹ)", form: "V + 을 수 있다/없다", example: "읽다 → 읽을 수 있어요" },
      { condition: "Không patchim hoặc patchim ㄹ", form: "V + ㄹ 수 있다/없다", example: "하다 → 할 수 있어요, 만들다 → 만들 수 있어요" },
    ],
    usageNotesVi: "Rất thường xuất hiện trong đề đọc/nghe TOPIK I khi nói về quy định (예: 영수증이 있어야 환불할 수 있어요).",
    examples: [
      {
        ko: "한국어로 자기소개를 할 수 있어요.",
        vi: "Tôi có thể giới thiệu bản thân bằng tiếng Hàn.",
        highlight: "할 수 있어요",
        chunks: [
          { ko: "한국어로", vi: "Bằng tiếng Hàn" },
          { ko: "자기소개를", vi: "giới thiệu bản thân" },
          { ko: "할 수 있어요", vi: "có thể làm", isGrammar: true },
        ],
      },
      {
        ko: "오늘은 바빠서 갈 수 없어요.",
        vi: "Hôm nay bận nên tôi không thể đi được.",
        highlight: "갈 수 없어요",
        chunks: [
          { ko: "오늘은", vi: "Hôm nay" },
          { ko: "바빠서", vi: "vì bận" },
          { ko: "갈 수 없어요", vi: "không thể đi", isGrammar: true },
        ],
      },
    ],
    drills: [
      {
        id: "d-t1-07-1",
        prompt: "영수증이 있어야 환불(    ).",
        options: ["할 수 있어요", "할 수 없어요", "하고 싶어요", "해야 돼요"],
        answer: "할 수 있어요",
        explanationVi: "Có hóa đơn thì mới 'có thể hoàn tiền' → '할 수 있어요'.",
      },
      {
        id: "d-t1-07-2",
        prompt: "저는 매운 음식을 잘 (먹다) → ______.",
        options: ["먹을 수 있어요", "먹ㄹ 수 있어요", "먹는 수 있어요", "먹고 수 있어요"],
        answer: "먹을 수 있어요",
        explanationVi: "'먹다' có patchim ㄱ nên gắn '을 수 있어요'.",
      },
    ],
  },
  {
    id: "g-t1-08",
    pattern: "V + 아/어야 되다 (하다)",
    meaningVi: "Phải làm gì (nghĩa vụ, điều kiện bắt buộc)",
    quickSummaryVi:
      "Lại lấy dạng '-아/어/해' quen thuộc, đổi '요' thành '야 해요' (hoặc '야 돼요') là thành nghĩa 'PHẢI làm gì'!",
    commonMistake: {
      wrongKo: "매일 공부하야 해요.",
      rightKo: "매일 공부해야 해요.",
      whyVi: "'하다' luôn đổi thành '해' trước khi gắn '야 해요' → '공부해야 해요'.",
    },
    sandboxSamples: [
      { word: "공부하다", meaningVi: "học → 공부해야 해요" },
      { word: "먹다", meaningVi: "ăn → 먹어야 해요" },
      { word: "가다", meaningVi: "đi → 가야 해요" },
      { word: "일어나다", meaningVi: "thức dậy → 일어나야 해요" },
      { word: "준비하다", meaningVi: "chuẩn bị → 준비해야 해요" },
    ],
    sandboxHintVi: "Thử bấm động từ để ghép thành 'phải làm...':",
    level: "TOPIK_1",
    conjugationRules: [
      { condition: "Chia như -아/어요 rồi thêm 야 되다/하다", form: "V + 아/어야 해요", example: "가다 → 가야 해요, 먹다 → 먹어야 해요" },
    ],
    usageNotesVi: "Phủ định của 'phải làm' là '-지 않아도 되다' (không cần phải làm), còn cấm đoán là '-(으)면 안 되다' (không được làm).",
    examples: [
      {
        ko: "매일 단어를 복습해야 해요.",
        vi: "Mỗi ngày phải ôn tập từ vựng.",
        highlight: "복습해야 해요",
        chunks: [
          { ko: "매일", vi: "Mỗi ngày" },
          { ko: "단어를", vi: "từ vựng" },
          { ko: "복습해야 해요", vi: "phải ôn tập", isGrammar: true },
        ],
      },
      {
        ko: "내일 일찍 일어나야 돼요.",
        vi: "Ngày mai tôi phải dậy sớm.",
        highlight: "일어나야 돼요",
        chunks: [
          { ko: "내일", vi: "Ngày mai" },
          { ko: "일찍", vi: "sớm" },
          { ko: "일어나야 돼요", vi: "phải thức dậy", isGrammar: true },
        ],
      },
    ],
    drills: [
      {
        id: "d-t1-08-1",
        prompt: "내일 시험이 있어서 오늘은 꼭 공부(    ).",
        options: ["해야 해요", "하야 해요", "하어야 해요", "해야 하어요"],
        answer: "해야 해요",
        explanationVi: "'공부하다' → '공부해' + '야 해요' = '공부해야 해요'. '하다' luôn đổi thành '해', và '하다' ở cuối cũng chia thành '해요'.",
      },
    ],
  },

  // === TOPIK 2 ===
  {
    id: "g-t2-01",
    pattern: "V/A + (으)ㄴ/는데",
    meaningVi: "Nhưng / Mà / Bối cảnh dẫn nhập cho vế sau",
    quickSummaryVi:
      "Cầu nối 'mềm' nhất tiếng Hàn: nêu hoàn cảnh trước rồi mới hỏi/đề nghị/nêu ý ngược lại. Nhớ 2 nhánh: Động từ → luôn '는데'; Tính từ → '은데/ㄴ데'!",
    commonMistake: {
      wrongKo: "날씨가 좋는데 공원에 갈까요?",
      rightKo: "날씨가 좋은데 공원에 갈까요?",
      whyVi: "'좋다' là TÍNH TỪ (không phải động từ) nên phải chia là '좋은데', không dùng '좋는데'!",
    },
    sandboxSamples: [
      { word: "가다", meaningVi: "đi (Động từ → 가는데)" },
      { word: "공부하다", meaningVi: "học (Động từ → 공부하는데)" },
      { word: "좋다", meaningVi: "đẹp/tốt (Tính từ → 좋은데)" },
      { word: "바쁘다", meaningVi: "bận (Tính từ → 바쁜데)" },
      { word: "비싸다", meaningVi: "đắt (Tính từ → 비싼데)" },
    ],
    sandboxHintVi: "Bấm so sánh giữa Động từ (-는데) và Tính từ (-(으)ㄴ데):",
    level: "TOPIK_2",
    conjugationRules: [
      { condition: "Động từ (hiện tại) & 있다/없다", form: "V + 는데", example: "가다 → 가는데, 있다 → 있는데" },
      { condition: "Tính từ (có / không patchim)", form: "A + 은데 / ㄴ데", example: "좋다 → 좋은데, 바쁘다 → 바쁜데" },
      { condition: "Quá khứ", form: "V/A + 았/었는데", example: "갔는데, 먹었는데" },
    ],
    usageNotesVi: "Ngữ pháp 'quốc dân' xuất hiện dày đặc trong TOPIK 2! Dùng để nêu bối cảnh trước khi đề nghị, hỏi thăm hoặc nêu ý tương phản nhẹ.",
    examples: [
      {
        ko: "한국어를 공부하는데 발음이 좀 어려워요.",
        vi: "Tôi đang học tiếng Hàn nhưng phát âm hơi khó.",
        highlight: "공부하는데",
        chunks: [
          { ko: "한국어를", vi: "tiếng Hàn" },
          { ko: "공부하는데", vi: "đang học nhưng...", isGrammar: true },
          { ko: "발음이", vi: "phát âm" },
          { ko: "좀 어려워요", vi: "hơi khó" },
        ],
      },
      {
        ko: "날씨가 좋은데 공원에 산책 갈까요?",
        vi: "Thời tiết đẹp thế này, mình đi dạo công viên nhé?",
        highlight: "좋은데",
        chunks: [
          { ko: "날씨가", vi: "Thời tiết" },
          { ko: "좋은데", vi: "đẹp thế này (bối cảnh)", isGrammar: true },
          { ko: "공원에", vi: "ra công viên" },
          { ko: "산책 갈까요?", vi: "đi dạo nhé?" },
        ],
      },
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
    quickSummaryVi:
      "'-(으)려면' = 'Nếu muốn A thì phải B'. Rất hay đi cặp với '-아/어야 해요' ở cuối câu — thấy cặp này trong đề TOPIK là chọn liền!",
    commonMistake: {
      wrongKo: "한국어를 잘하려고 매일 들어야 해요.",
      rightKo: "한국어를 잘하려면 매일 들어야 해요.",
      whyVi: "Vế sau là điều kiện bắt buộc ('phải nghe mỗi ngày') nên vế đầu phải dùng '-(으)려면' (nếu muốn...), không chỉ dùng '-(으)려고' (để).",
    },
    sandboxSamples: [
      { word: "가다", meaningVi: "đi → 가려면" },
      { word: "합격하다", meaningVi: "thi đỗ → 합격하려면" },
      { word: "먹다", meaningVi: "ăn → 먹으려면" },
      { word: "읽다", meaningVi: "đọc → 읽으려면" },
      { word: "만들다", meaningVi: "làm → 만들려면" },
    ],
    sandboxHintVi: "Bấm thử động từ để tạo cụm 'Nếu muốn...':",
    level: "TOPIK_2",
    conjugationRules: [
      { condition: "Động từ có patchim (trừ ㄹ)", form: "V + 으려고 하다 / 으려면", example: "먹다 → 먹으려면" },
      { condition: "Không patchim hoặc patchim ㄹ", form: "V + 려고 하다 / 려면", example: "합격하려면, 만들려면" },
    ],
    usageNotesVi: "-(으)려면 là viết tắt của -(으)려고 하면, cực kỳ hay đi kèm với vế sau là -아/어야 해요 hoặc -(으)ㄴ/는 것이 좋다.",
    examples: [
      {
        ko: "한국어를 잘하려면 매일 들어야 해요.",
        vi: "Nếu muốn giỏi tiếng Hàn thì phải nghe mỗi ngày.",
        highlight: "잘하려면",
        chunks: [
          { ko: "한국어를", vi: "tiếng Hàn" },
          { ko: "잘하려면", vi: "nếu muốn giỏi", isGrammar: true },
          { ko: "매일", vi: "mỗi ngày" },
          { ko: "들어야 해요", vi: "phải nghe" },
        ],
      },
      { ko: "주말에 친구를 만나려고 해요.", vi: "Cuối tuần tôi định gặp bạn.", highlight: "만나려고 해요" },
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
    quickSummaryVi:
      "Muốn kể 'tôi đã từng / chưa từng làm việc gì': gắn định ngữ quá khứ '-(으)ㄴ' + '적이 있어요/없어요'!",
    commonMistake: {
      wrongKo: "한국에 갔은 적이 있어요.",
      rightKo: "한국에 간 적이 있어요.",
      whyVi: "KHÔNG chia quá khứ '갔' trước '-(으)ㄴ 적이 있다' vì bản thân '-(으)ㄴ' đã mang nghĩa quá khứ rồi!",
    },
    sandboxSamples: [
      { word: "가다", meaningVi: "đi → 간 적이 있어요" },
      { word: "먹다", meaningVi: "ăn → 먹은 적이 있어요" },
      { word: "살다", meaningVi: "sống → 산 적이 있어요 (bỏ ㄹ)" },
      { word: "여행하다", meaningVi: "du lịch → 여행한 적이 있어요" },
    ],
    sandboxHintVi: "Bấm động từ để tạo câu kể kinh nghiệm 'đã từng...':",
    level: "TOPIK_2",
    conjugationRules: [
      { condition: "Có patchim", form: "V + 은 적이 있다/없다", example: "먹다 → 먹은 적이 있어요" },
      { condition: "Không patchim (ㄹ bỏ ㄹ)", form: "V + ㄴ 적이 있다/없다", example: "가다 → 간 적이 있어요, 살다 → 산 적이 있어요" },
    ],
    usageNotesVi: "Thường đi kèm với '한 번도' khi phủ định (한 번도 가 본 적이 없어요 = chưa từng đi lần nào).",
    examples: [
      {
        ko: "한국에서 혼자 여행한 적이 있어요.",
        vi: "Tôi đã từng đi du lịch một mình ở Hàn Quốc.",
        highlight: "여행한 적이 있어요",
        chunks: [
          { ko: "한국에서", vi: "Ở Hàn Quốc" },
          { ko: "혼자", vi: "một mình" },
          { ko: "여행한 적이 있어요", vi: "đã từng du lịch", isGrammar: true },
        ],
      },
      { ko: "저는 한복을 입어 본 적이 없어요.", vi: "Tôi chưa từng mặc thử hanbok.", highlight: "입어 본 적이 없어요" },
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
    pattern: "V/A + (으)ㄴ/는/ㄹ 것 같다",
    meaningVi: "Hình như, có vẻ như (phỏng đoán mềm mại)",
    quickSummaryVi:
      "Muốn đoán hay nêu ý kiến nhẹ nhàng (không khẳng định cứng): chỉ cần gắn '것 같아요' sau dạng định ngữ hiện tại (는) / quá khứ (은/ㄴ) / tương lai (을/ㄹ)!",
    commonMistake: {
      wrongKo: "내일 비가 오는 것 같아요.",
      rightKo: "내일 비가 올 것 같아요.",
      whyVi: "'내일' là ngày mai (tương lai) nên phải dùng '-(으)ㄹ 것 같아요' (올 것 같아요) thay vì '오는 것 같아요'.",
    },
    sandboxSamples: [
      { word: "오다", meaningVi: "đến/rơi → 올 것 같아요" },
      { word: "늦다", meaningVi: "muộn → 늦을 것 같아요" },
      { word: "합격하다", meaningVi: "đỗ → 합격할 것 같아요" },
      { word: "좋다", meaningVi: "tốt → 좋을 것 같아요" },
    ],
    sandboxHintVi: "Bấm từ để ghép câu dự đoán 'có vẻ sẽ...':",
    level: "TOPIK_2",
    conjugationRules: [
      { condition: "Động từ hiện tại", form: "V + 는 것 같다", example: "비가 오는 것 같아요" },
      { condition: "Tính từ / Động từ quá khứ", form: "A/V + (으)ㄴ 것 같다", example: "좋은 것 같아요 / 끝난 것 같아요" },
      { condition: "Tương lai / Dự đoán", form: "V + (으)ㄹ 것 같다", example: "늦을 것 같아요" },
    ],
    usageNotesVi: "Người Hàn dùng mẫu này rất nhiều để đưa ra ý kiến hoặc dự đoán một cách lịch sự, không khẳng định gay gắt.",
    examples: [
      {
        ko: "오후에 비가 올 것 같아요.",
        vi: "Có vẻ chiều nay trời sẽ mưa.",
        highlight: "올 것 같아요",
        chunks: [
          { ko: "오후에", vi: "Chiều nay" },
          { ko: "비가", vi: "mưa" },
          { ko: "올 것 같아요", vi: "có vẻ sẽ rơi", isGrammar: true },
        ],
      },
      { ko: "밖이 조용한 걸 보니 수업이 끝난 것 같아요.", vi: "Thấy bên ngoài yên lặng, tôi đoán buổi học đã kết thúc.", highlight: "끝난 것 같아요" },
    ],
    drills: [
      {
        id: "d-t2-04-1",
        prompt: "내일은 회의가 많아서 조금 늦게 (끝나다) 것 같아요.",
        options: ["끝날", "끝나는", "끝난", "끝나고"],
        answer: "끝날",
        explanationVi: "'내일' là chuyện tương lai nên phỏng đoán dùng '-(으)ㄹ 것 같아요' → '끝날 것 같아요'.",
      },
    ],
  },
  {
    id: "g-t2-05",
    pattern: "V + 게 되다",
    meaningVi: "Trở nên / Được / Bị (thay đổi do hoàn cảnh)",
    quickSummaryVi:
      "Siêu dễ chia (không cần quan tâm patchim!): bỏ '다' + gắn thẳng '게 되었어요' — diễn tả việc mình 'được / trở nên' làm gì nhờ hoàn cảnh hoặc quá trình luyện tập!",
    commonMistake: {
      wrongKo: "한국어를 잘 알게 해요.",
      rightKo: "한국어를 잘 알게 되었어요.",
      whyVi: "'-게 되다' là tự mình chuyển sang trạng thái mới (trở nên biết); còn '-게 하다' là bắt/làm cho người khác làm gì.",
    },
    sandboxSamples: [
      { word: "알다", meaningVi: "biết → 알게 되었어요" },
      { word: "일하다", meaningVi: "làm việc → 일하게 되었어요" },
      { word: "살다", meaningVi: "sống → 살게 되었어요" },
      { word: "이해하다", meaningVi: "hiểu → 이해하게 되었어요" },
    ],
    sandboxHintVi: "Bấm bất kỳ động từ nào — không cần kiểm tra patchim:",
    level: "TOPIK_2",
    conjugationRules: [
      { condition: "Mọi gốc động từ", form: "V + 게 되다", example: "알다 → 알게 되었어요, 일하다 → 일하게 되었어요" },
    ],
    usageNotesVi: "Rất hay dùng khi kể bước ngoặt cuộc sống (chuyển chỗ làm, quen bạn mới, tiến bộ ngoại ngữ).",
    examples: [
      {
        ko: "다음 달부터 서울에서 일하게 되었어요.",
        vi: "Từ tháng sau tôi sẽ làm việc ở Seoul.",
        highlight: "일하게 되었어요",
        chunks: [
          { ko: "다음 달부터", vi: "Từ tháng sau" },
          { ko: "서울에서", vi: "ở Seoul" },
          { ko: "일하게 되었어요", vi: "được sắp xếp làm việc", isGrammar: true },
        ],
      },
      { ko: "이사한 후에 지하철로 출근하게 됐어요.", vi: "Sau khi chuyển nhà, tôi bắt đầu đi làm bằng tàu điện ngầm.", highlight: "출근하게 됐어요" },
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
    meaningVi: "Vừa ... vừa ... (2 hành động diễn ra cùng lúc)",
    quickSummaryVi:
      "Muốn nói 'vừa làm A vừa làm B' (cùng 1 người làm): có patchim gắn '으면서', không patchim gắn '면서'. Nhớ bất quy tắc ㄷ: 듣다 → 들으면서!",
    commonMistake: {
      wrongKo: "음악을 듣면서 공부해요.",
      rightKo: "음악을 들으면서 공부해요.",
      whyVi: "'듣다' là bất quy tắc ㄷ: khi gặp '으' thì ㄷ biến thành ㄹ → '들으면서'.",
    },
    sandboxSamples: [
      { word: "마시다", meaningVi: "uống → 마시면서" },
      { word: "보다", meaningVi: "xem → 보면서" },
      { word: "먹다", meaningVi: "ăn → 먹으면서" },
      { word: "듣다", meaningVi: "nghe → 들으면서 (bất quy tắc ㄷ)" },
    ],
    sandboxHintVi: "Bấm thử để xem sự khác nhau giữa động từ thường và bất quy tắc ㄷ (듣다):",
    level: "TOPIK_2",
    conjugationRules: [
      { condition: "Có patchim (trừ ㄹ)", form: "V + 으면서", example: "먹다 → 먹으면서, 듣다 → 들으면서" },
      { condition: "Không patchim hoặc patchim ㄹ", form: "V + 면서", example: "보다 → 보면서, 살다 → 살면서" },
    ],
    usageNotesVi: "Chủ ngữ của hai vế PHẢI giống nhau! Rất hay gặp trong câu nghe/đọc TOPIK về thói quen hằng ngày. Thêm '도' thành '-(으)면서도' thì nghĩa chuyển sang 'dù ... nhưng vẫn': 알면서도 안 했어요 (biết mà vẫn không làm).",
    examples: [
      {
        ko: "음악을 들으면서 산책해요.",
        vi: "Tôi vừa nghe nhạc vừa đi dạo.",
        highlight: "들으면서",
        chunks: [
          { ko: "음악을", vi: "nhạc" },
          { ko: "들으면서", vi: "vừa nghe (듣다)", isGrammar: true },
          { ko: "산책해요", vi: "vừa đi dạo" },
        ],
      },
      { ko: "저는 아침을 먹으면서 뉴스를 들어요.", vi: "Tôi vừa ăn sáng vừa nghe tin tức.", highlight: "먹으면서" },
    ],
    drills: [
      {
        id: "d-t2-06-1",
        prompt: "출근할 때 팟캐스트를 (듣다) 가요.",
        options: ["들으면서", "듣면서", "듣으면서", "들면서"],
        answer: "들으면서",
        explanationVi: "Bất quy tắc 'ㄷ': 듣다 + 으면서 → '들으면서'. '들면서' là của động từ khác (들다 = cầm, nhấc).",
      },
    ],
  },

  // === TOPIK 3 ===
  {
    id: "g-t3-01",
    pattern: "N + 에 따르면",
    meaningVi: "Theo (kết quả khảo sát / báo cáo / thống kê)...",
    quickSummaryVi:
      "Câu thần chú MỞ BÀI cho Câu 53 TOPIK II! Cứ lấy [Cơ quan + 조사 결과] + gắn thẳng '에 따르면,' là ăn điểm bố cục ngay câu đầu tiên!",
    commonMistake: {
      wrongKo: "조사 결과에 따르면서 65%가 증가했다.",
      rightKo: "조사 결과에 따르면 65%가 증가했다.",
      whyVi: "Cụm trích dẫn nguồn cố định luôn là '에 따르면' (hoặc '에 의하면'), không dùng '따르면서'.",
    },
    sandboxSamples: [
      { word: "조사 결과", meaningVi: "kết quả khảo sát" },
      { word: "최근 통계", meaningVi: "thống kê gần đây" },
      { word: "보고서", meaningVi: "báo cáo" },
      { word: "설문 조사", meaningVi: "cuộc khảo sát" },
    ],
    sandboxHintVi: "Bấm từng cụm danh từ nguồn dữ liệu để ghép thành mở bài Câu 53 chuẩn:",
    level: "TOPIK_3",
    conjugationRules: [
      { condition: "Gắn sau danh từ nguồn dữ liệu (không phụ thuộc patchim)", form: "N + 에 따르면", example: "조사 결과에 따르면 / 통계에 따르면" },
    ],
    usageNotesVi: "Cấu trúc MỞ BÀI BẮT BUỘC phải thuộc cho Câu 53 TOPIK II (viết biểu đồ).",
    examples: [
      {
        ko: "설문 조사 결과에 따르면, 응답자의 65%가 온라인 학습을 선호했다.",
        vi: "Theo kết quả khảo sát, 65% người trả lời ưa chuộng học trực tuyến.",
        highlight: "에 따르면",
        chunks: [
          { ko: "설문 조사 결과", vi: "Kết quả khảo sát" },
          { ko: "에 따르면", vi: "Theo...", isGrammar: true },
          { ko: "응답자의 65%가", vi: "65% người trả lời" },
          { ko: "온라인 학습을 선호했다", vi: "ưa chuộng học online" },
        ],
      },
      { ko: "기상청 발표에 따르면 내일부터 기온이 떨어진다.", vi: "Theo thông báo của cơ quan khí tượng, nhiệt độ sẽ giảm từ ngày mai.", highlight: "에 따르면" },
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
    quickSummaryVi:
      "Thấy biểu đồ 1 đường TĂNG, 1 đường GIẢM (hoặc 1 ưu điểm, 1 nhược điểm) → nối hai vế bằng '-(으)ㄴ 반면에' là lên ngay văn phong TOPIK 3–4!",
    commonMistake: {
      wrongKo: "온라인은 증가했다 반면에 오프라인은 감소했다.",
      rightKo: "온라인은 증가한 반면에 오프라인은 감소했다.",
      whyVi: "'반면에' là danh từ phụ thuộc nên trước nó động từ phải chia định ngữ ('증가한' chứ không để nguyên đuôi câu '증가했다').",
    },
    sandboxSamples: [
      { word: "증가하다", meaningVi: "tăng → 증가한 반면에" },
      { word: "감소하다", meaningVi: "giảm → 감소한 반면에" },
      { word: "높다", meaningVi: "cao → 높은 반면에" },
      { word: "많다", meaningVi: "nhiều → 많은 반면에" },
    ],
    sandboxHintVi: "Bấm thử động/tính từ biểu đồ để tạo vế so sánh đối lập:",
    level: "TOPIK_3",
    conjugationRules: [
      { condition: "Động từ hiện tại", form: "V + 는 반면(에)", example: "증가하는 반면에" },
      { condition: "Tính từ / Quá khứ", form: "A/V + (으)ㄴ 반면(에)", example: "높은 반면에 / 감소한 반면에" },
    ],
    usageNotesVi: "Cấu trúc ghi điểm vàng trong TOPIK II Câu 52 & 53 khi so sánh 2 nhóm số liệu tăng/giảm ngược chiều nhau.",
    examples: [
      {
        ko: "온라인 쇼핑은 증가한 반면, 오프라인 매장 매출은 감소했다.",
        vi: "Trong khi mua sắm trực tuyến tăng thì doanh thu cửa hàng trực tiếp lại giảm.",
        highlight: "증가한 반면",
        chunks: [
          { ko: "온라인 쇼핑은", vi: "Mua sắm online" },
          { ko: "증가한 반면", vi: "tăng, trái lại", isGrammar: true },
          { ko: "오프라인 매장 매출은", vi: "doanh thu cửa hàng trực tiếp" },
          { ko: "감소했다", vi: "đã giảm" },
        ],
      },
      { ko: "형은 말이 많은 반면 동생은 조용하다.", vi: "Anh trai nói nhiều, còn người em thì ít nói.", highlight: "많은 반면" },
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
    quickSummaryVi:
      "Phiên bản 'học thuật' của '때문에' để ghi điểm văn viết TOPIK II! Có patchim (trừ ㄹ) dùng '으로 인해', không patchim hoặc patchim ㄹ dùng '로 인해'.",
    commonMistake: {
      wrongKo: "기술의 발달으로 인해 변화했다.",
      rightKo: "기술의 발달로 인해 변화했다.",
      whyVi: "'발달' kết thúc bằng patchim ㄹ — quy tắc bất biến của '(으)로': gặp patchim ㄹ KHÔNG thêm '으' → '발달로 인해'.",
    },
    sandboxSamples: [
      { word: "발달", meaningVi: "sự phát triển (patchim ㄹ → 로 인해)" },
      { word: "변화", meaningVi: "sự thay đổi (không patchim → 로 인해)" },
      { word: "부족", meaningVi: "sự thiếu hụt (patchim ㄱ → 으로 인해)" },
      { word: "증가", meaningVi: "sự gia tăng (không patchim → 로 인해)" },
    ],
    sandboxHintVi: "Bấm danh từ để luyện phân biệt '으로 인해' vs '로 인해' (đặc biệt patchim ㄹ):",
    level: "TOPIK_3",
    conjugationRules: [
      { condition: "Danh từ có patchim (trừ ㄹ)", form: "N + 으로 인해(서)", example: "부족으로 인해" },
      { condition: "Không patchim hoặc patchim ㄹ", form: "N + 로 인해(서)", example: "변화로 인해, 발달로 인해" },
    ],
    usageNotesVi: "Thay thế '때문에' trong văn viết TOPIK II (Câu 52, 53, 54) để đạt sắc thái học thuật, khách quan.",
    examples: [
      {
        ko: "스마트폰의 보급으로 인해 종이 신문 구독자가 줄어들었다.",
        vi: "Do sự phổ biến của smartphone mà lượng độc giả báo giấy đã giảm.",
        highlight: "으로 인해",
        chunks: [
          { ko: "스마트폰의 보급", vi: "Sự phổ biến smartphone" },
          { ko: "으로 인해", vi: "do, bởi vì", isGrammar: true },
          { ko: "종이 신문 구독자가", vi: "độc giả báo giấy" },
          { ko: "줄어들었다", vi: "đã giảm đi" },
        ],
      },
      { ko: "폭설로 인해 일부 열차가 지연되었다.", vi: "Một số chuyến tàu bị chậm do tuyết rơi dày.", highlight: "로 인해" },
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
    pattern: "V/A + (으)ㄹ 뿐만 아니라",
    meaningVi: "Không những ... mà còn ...",
    quickSummaryVi:
      "Muốn liệt kê 2 lý do hoặc 2 ưu điểm liền nhau cho câu văn mượt mà (đặc biệt câu 53): gắn '-(으)ㄹ 뿐만 아니라' vào ý 1 + thêm '도' vào ý 2!",
    commonMistake: {
      wrongKo: "시간이 절약되는 뿐만 아니라 비용도 줄어든다.",
      rightKo: "시간이 절약될 뿐만 아니라 비용도 줄어든다.",
      whyVi: "Trước '뿐만 아니라' động/tính từ luôn ở dạng '-(으)ㄹ' (절약될, 좋을, 편리할), không dùng '-는' hay '-(으)ㄴ'. Vế sau thường thêm '도' (cũng) hoặc '까지' (thậm chí cả).",
    },
    sandboxSamples: [
      { word: "편리하다", meaningVi: "tiện lợi → 편리할 뿐만 아니라" },
      { word: "저렴하다", meaningVi: "giá rẻ → 저렴할 뿐만 아니라" },
      { word: "좋다", meaningVi: "tốt → 좋을 뿐만 아니라" },
      { word: "빠르다", meaningVi: "nhanh → 빠를 뿐만 아니라" },
    ],
    sandboxHintVi: "Bấm từ để ghép cấu trúc 'Không những... mà còn...':",
    level: "TOPIK_3",
    conjugationRules: [
      { condition: "Động/Tính từ có patchim", form: "Gốc + 을 뿐만 아니라", example: "좋다 → 좋을 뿐만 아니라" },
      { condition: "Không patchim / Danh từ", form: "Gốc + ㄹ 뿐만 아니라 / N + 뿐만 아니라", example: "편리할 뿐만 아니라" },
    ],
    usageNotesVi: "Rất hữu ích khi gộp 2 nguyên nhân ở phần '원인' của Câu 53 TOPIK II thành 1 câu hoàn chỉnh. Hai vế phải cùng chiều (cùng tốt hoặc cùng xấu); muốn nhấn mạnh mức độ cao hơn thì dùng '까지' ở vế sau: 건강에 해로울 뿐만 아니라 환경오염까지 유발한다.",
    examples: [
      {
        ko: "운동은 체력을 기를 뿐만 아니라 스트레스 해소에도 도움이 된다.",
        vi: "Tập thể dục không chỉ rèn thể lực mà còn giúp giải tỏa căng thẳng.",
        highlight: "기를 뿐만 아니라",
        chunks: [
          { ko: "운동은", vi: "Tập thể dục" },
          { ko: "체력을 기를 뿐만 아니라", vi: "không chỉ rèn thể lực mà còn", isGrammar: true },
          { ko: "스트레스 해소에도", vi: "với giải tỏa stress cũng" },
          { ko: "도움이 된다", vi: "có ích" },
        ],
      },
      { ko: "이 도서관은 넓을 뿐만 아니라 밤늦게까지 문을 연다.", vi: "Thư viện này vừa rộng vừa mở cửa đến khuya.", highlight: "넓을 뿐만 아니라" },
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
    pattern: "V/A + ㄴ/는다고 하다 (Gián tiếp)",
    meaningVi: "Nói rằng / Nghe nói rằng...",
    quickSummaryVi:
      "Tường thuật lại lời người khác nói: Động từ hiện tại gắn '-ㄴ/는다고 해요' (가다→간다고 해요, 먹다→먹는다고 해요); Tính từ gắn thẳng '-다고 해요'!",
    commonMistake: {
      wrongKo: "친구가 내일 제주도에 가다고 했어요.",
      rightKo: "친구가 내일 제주도에 간다고 했어요.",
      whyVi: "'가다' là ĐỘNG TỪ (không phải tính từ) nên ở hiện tại phải thêm 'ㄴ' thành '간다고 했어요'!",
    },
    sandboxSamples: [
      { word: "가다", meaningVi: "đi → 간다고 해요" },
      { word: "오다", meaningVi: "đến → 온다고 해요" },
      { word: "먹다", meaningVi: "ăn → 먹는다고 해요" },
      { word: "공부하다", meaningVi: "học → 공부한다고 해요" },
    ],
    sandboxHintVi: "Bấm động từ để luyện chia câu trần thuật gián tiếp '-ㄴ/는다고 해요':",
    level: "TOPIK_3",
    conjugationRules: [
      { condition: "Động từ hiện tại", form: "V + ㄴ/는다고 하다", example: "가다 → 간다고 해요, 먹다 → 먹는다고 해요" },
      { condition: "Tính từ", form: "A + 다고 하다", example: "좋다 → 좋다고 해요" },
      { condition: "Mệnh lệnh", form: "V + (으)라고 하다", example: "오다 → 오라고 해요" },
    ],
    usageNotesVi: "Kiến thức trọng tâm của TOPIK 3! Xuất hiện liên tục trong bài nghe thông báo, tin tức và đọc hiểu báo chí.",
    examples: [
      {
        ko: "일기 예보에서 내일은 눈이 온다고 했어요.",
        vi: "Dự báo thời tiết nói rằng ngày mai có tuyết rơi.",
        highlight: "온다고 했어요",
        chunks: [
          { ko: "일기 예보에서", vi: "Trong dự báo thời tiết" },
          { ko: "내일은", vi: "ngày mai" },
          { ko: "눈이", vi: "tuyết" },
          { ko: "온다고 했어요", vi: "nói rằng sẽ rơi", isGrammar: true },
        ],
      },
      { ko: "동생은 매일 자전거로 학교에 간다고 했어요.", vi: "Em tôi nói rằng em đi học bằng xe đạp hằng ngày.", highlight: "간다고 했어요" },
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
    quickSummaryVi:
      "Cực dễ chia (bỏ '다' gắn thẳng '기 마련이다'!): dùng khi khẳng định một kết quả tất yếu ai cũng biết (ví dụ: học đều thì trình độ ắt hẳn sẽ tăng!).",
    commonMistake: {
      wrongKo: "열심히 공부하면 합격할 마련이다.",
      rightKo: "열심히 공부하면 합격하기 마련이다.",
      whyVi: "Cấu trúc cố định luôn dùng '-기 마련이다' (gắn '-기', không dùng '-(으)ㄹ').",
    },
    sandboxSamples: [
      { word: "늘다", meaningVi: "tăng tiến → 늘기 마련이다" },
      { word: "실수하다", meaningVi: "mắc lỗi → 실수하기 마련이다" },
      { word: "긴장하다", meaningVi: "căng thẳng → 긴장하기 마련이다" },
      { word: "성공하다", meaningVi: "thành công → 성공하기 마련이다" },
    ],
    sandboxHintVi: "Bấm thử bất kỳ từ nào để ghép '-기 마련이다':",
    level: "TOPIK_3",
    conjugationRules: [
      { condition: "Gắn trực tiếp vào gốc động/tính từ (không phụ thuộc patchim)", form: "V/A + 기 마련이다", example: "늘다 → 늘기 마련이다" },
    ],
    usageNotesVi: "Đồng nghĩa gần với '-게 되어 있다' — cặp đồng nghĩa rất hay ra trong câu 1–4 Đọc TOPIK II!",
    examples: [
      {
        ko: "꾸준히 연습하면 실력이 늘기 마련이다.",
        vi: "Nếu luyện tập đều đặn thì trình độ ắt hẳn sẽ tăng.",
        highlight: "늘기 마련이다",
        chunks: [
          { ko: "꾸준히", vi: "Đều đặn" },
          { ko: "연습하면", vi: "nếu luyện tập" },
          { ko: "실력이", vi: "trình độ" },
          { ko: "늘기 마련이다", vi: "ắt hẳn sẽ tăng", isGrammar: true },
        ],
      },
      { ko: "처음 배우는 일은 어렵기 마련이다.", vi: "Việc mới học lần đầu thường khó.", highlight: "어렵기 마련이다" },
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

export const GRAMMAR_BANK: RawGrammarSeed[] = [
  ...CORE_GRAMMAR_BANK,
  ...EXTENDED_GRAMMAR_BANK,
];

const GRAMMAR_BY_ID = new Map(GRAMMAR_BANK.map((g) => [g.id, g]));

export function getGrammarSeed(id: string): RawGrammarSeed | undefined {
  return GRAMMAR_BY_ID.get(id);
}

/**
 * Patterns that duplicate another pattern. They stay in GRAMMAR_BANK so existing
 * spaced-review cards (`grammar:<id>`) keep resolving, but they are no longer
 * scheduled as new lessons — the canonical id on the right is taught instead.
 */
export const GRAMMAR_DUPLICATE_OF: Readonly<Record<string, string>> = {
  "g-t2-15": "g-t3-04", // -(으)ㄹ 뿐만 아니라
  "g-t3-25": "g-t3-04", // -(으)ㄹ 뿐만 아니라 ... 까지
  "g-t3-21": "g-t2-14", // -기 위해(서)는
  "g-t3-22": "g-t2-06", // -(으)면서(도)
};

/**
 * Teaching order per phase (days 1–60, 61–120, 121–180). Each day takes the next
 * two ids and the list repeats once exhausted. Particles come first, noun
 * modifiers (g-t1-38) come before every pattern built on them.
 */
export const GRAMMAR_SCHEDULE: Readonly<Record<1 | 2 | 3, readonly string[]>> = {
  1: [
    "g-t1-01", "g-t1-27", // 1  이에요/예요 · 은/는
    "g-t1-28", "g-t1-09", // 2  이/가 · 을/를
    "g-t1-02", "g-t1-03", // 3  -아/어요 · 에/에서
    "g-t1-04", "g-t1-11", // 4  -았/었어요 · 안/-지 않다
    "g-t1-10", "g-t1-12", // 5  하고/와/과 · -고 싶다
    "g-t1-05", "g-t1-17", // 6  -(으)ㄹ 거예요 · (으)로
    "g-t1-16", "g-t1-30", // 7  부터~까지 · 보다
    "g-t1-14", "g-t1-35", // 8  -(으)세요 · -(으)시-
    "g-t1-15", "g-t1-29", // 9  -지 마세요 · 에게/한테
    "g-t1-19", "g-t1-18", // 10 -고 · -지만
    "g-t1-13", "g-t1-38", // 11 -고 있다 · định ngữ
    "g-t1-37", "g-t1-20", // 12 -는 중이다 · -(으)면
    "g-t1-06", "g-t1-21", // 13 -아/어서 · -(으)ㄹ까요
    "g-t1-22", "g-t1-36", // 14 -(으)ㄹ게요 · -(으)ㄹ래요
    "g-t1-07", "g-t1-31", // 15 -(으)ㄹ 수 있다 · 만/밖에
    "g-t1-08", "g-t1-33", // 16 -아/어야 되다 · -아/어 주다
    "g-t1-23", "g-t1-34", // 17 -아/어 보다 · -(으)러 가다
    "g-t1-24", "g-t1-25", // 18 -기 전에 · -(으)ㄴ 후에
    "g-t1-32", "g-t1-26", // 19 -고 나서 · -(으)ㄹ 때
  ],
  2: [
    "g-t2-01", "g-t2-02", // 61 -(으)ㄴ/는데 · -(으)려고/려면
    "g-t2-03", "g-t2-04", // 62 -(으)ㄴ 적이 있다 · -(으)ㄴ/는/ㄹ 것 같다
    "g-t2-05", "g-t2-06", // 63 -게 되다 · -(으)면서
    "g-t2-09", "g-t2-10", // 64 -(으)면 안 되다 · -아/어도 되다
    "g-t2-11", "g-t2-12", // 65 -기 때문에 · -(으)니까
    "g-t2-13", "g-t2-29", // 66 -는 동안 · -다가
    "g-t2-14", "g-t2-16", // 67 -기 위해서 · -네요
    "g-t2-17", "g-t2-18", // 68 -거든요 · -아/어지다
    "g-t2-19", "g-t2-30", // 69 -는 것 · -는지
    "g-t2-20", "g-t2-21", // 70 -거나 · -기로 하다
    "g-t2-22", "g-t2-23", // 71 -아/어 두다 · -아/어 버리다
    "g-t2-24", "g-t2-31", // 72 -는 편이다 · -느라고
    "g-t2-25", "g-t2-26", // 73 -는 길에 · -(으)ㄹ 뻔하다
    "g-t2-27", "g-t2-28", // 74 -기 쉽다 · -다 보면
    "g-t2-32",            // 75 -던
  ],
  // 37 patterns over 120 slots (60 days × 2): each is taught 3–4 times. Simpler patterns come first;
  // g-t3-37…40 (formal / abstract) come last in the first cycle.
  3: [
    "g-t3-01", "g-t3-02", "g-t3-27", "g-t3-28", "g-t3-03", "g-t3-04",
    "g-t3-05", "g-t3-06", "g-t3-29", "g-t3-30", "g-t3-07", "g-t3-08",
    "g-t3-09", "g-t3-10", "g-t3-31", "g-t3-32", "g-t3-11", "g-t3-12",
    "g-t3-13", "g-t3-14", "g-t3-33", "g-t3-34", "g-t3-15", "g-t3-16",
    "g-t3-17", "g-t3-18", "g-t3-35", "g-t3-36", "g-t3-19", "g-t3-20",
    "g-t3-23", "g-t3-24", "g-t3-26", "g-t3-37", "g-t3-38", "g-t3-39",
    "g-t3-40",
  ],
};
