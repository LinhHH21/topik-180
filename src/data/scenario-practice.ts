import { READING_REVIEW_QUESTIONS } from "./reading-review-questions";
import { weatherPractice } from "./weather-practice";
import { newReadingPassage } from "./reading-passages";
import { LESSON_SCENARIOS, type LessonScenario, type ScenarioQuestion } from "./lesson-scenarios";

// Each row follows the corresponding scenario. Five return visits introduce
// different items to discuss, with paired Korean and Vietnamese vocabulary.
const topics = [
  "이름:tên|직업:nghề nghiệp|국적:quốc tịch|고향:quê hương|취미:sở thích",
  "부모님:bố mẹ|동생:em|친구:bạn bè|가족사진:ảnh gia đình|할머니:bà",
  "수업:giờ học|숙제:bài tập|시험:kỳ thi|도서관:thư viện|방학:kỳ nghỉ",
  "아침 식사:bữa sáng|등교 시간:giờ đi học|점심시간:giờ nghỉ trưa|운동 시간:giờ tập|취침 시간:giờ ngủ",
  "김밥:cơm cuộn|비빔밥:cơm trộn|김치찌개:canh kim chi|불고기:thịt bò nướng|냉면:mì lạnh",
  "가격:giá|색깔:màu sắc|사이즈:kích cỡ|할인:giảm giá|결제:thanh toán",
  "버스 정류장:bến xe buýt|지하철역:ga tàu điện|택시비:tiền taxi|기차표:vé tàu|공항버스:xe buýt sân bay",
  "봄비:mưa xuân|여름 더위:nắng nóng mùa hè|가을 날씨:thời tiết mùa thu|첫눈:tuyết đầu mùa|태풍:bão",
  "감기:cảm lạnh|두통:đau đầu|약국:hiệu thuốc|진료 시간:giờ khám|약값:tiền thuốc",
  "산책:đi dạo|수영:bơi lội|등산:leo núi|영화:phim|사진 촬영:chụp ảnh",
  "약속 장소:điểm hẹn|시간 변경:đổi giờ|지각:đến muộn|예약 취소:hủy đặt chỗ|다음 모임:buổi gặp tới",
  "숙박비:chi phí lưu trú|조식:bữa sáng|객실 종류:loại phòng|체크인:nhận phòng|환불 규정:quy định hoàn tiền",
  "식습관:thói quen ăn uống|수면 시간:giờ ngủ|운동량:lượng vận động|건강 검진:khám sức khỏe|스트레스 관리:quản lý căng thẳng",
  "영수증:hóa đơn|반품 기한:hạn trả hàng|교환 조건:điều kiện đổi|배송비:phí vận chuyển|환불 절차:thủ tục hoàn tiền",
  "노선도:sơ đồ tuyến|환승역:ga chuyển tuyến|막차:chuyến cuối|교통 카드:thẻ giao thông|환승 할인:giảm giá chuyển tuyến",
  "우편번호:mã bưu chính|택배:bưu kiện|통장:sổ ngân hàng|송금:chuyển tiền|수수료:phí dịch vụ",
  "전시회:triển lãm|공연 시간:giờ diễn|예매:đặt vé|좌석:chỗ ngồi|관람 예절:ứng xử khi xem",
  "회의 안건:nội dung họp|발표 자료:tài liệu thuyết trình|업무 분담:phân công|회의록:biên bản|마감일:hạn cuối",
  "보증금:tiền cọc|월세:tiền thuê tháng|관리비:phí quản lý|이사 비용:phí chuyển nhà|계약 기간:thời hạn hợp đồng",
  "초대장:thiệp mời|참석 여부:khả năng tham dự|준비물:đồ cần chuẩn bị|손님 접대:tiếp khách|감사 인사:lời cảm ơn",
  "조사 대상:đối tượng khảo sát|응답률:tỷ lệ phản hồi|학습 동기:động lực học|연령별 차이:khác biệt theo tuổi|변화 추세:xu hướng biến đổi",
  "가격 비교:so sánh giá|충동구매:mua sắm bốc đồng|배송 시간:thời gian giao|소비자 만족도:độ hài lòng|반품률:tỷ lệ trả hàng",
  "대기 오염:ô nhiễm khí quyển|배출량:lượng phát thải|대중교통:giao thông công cộng|친환경 에너지:năng lượng xanh|환경 정책:chính sách môi trường",
  "통근 시간:thời gian đi làm|생산성:năng suất|업무 환경:môi trường làm việc|의사소통:giao tiếp|직무 만족도:mức hài lòng công việc",
  "독서량:lượng sách đọc|전자책 가격:giá sách điện tử|집중력:khả năng tập trung|휴대성:tính di động|독서 시간:thời gian đọc",
  "주거비:chi phí nhà ở|간편식:đồ ăn tiện lợi|사회적 고립:cô lập xã hội|공유 주택:nhà ở chung|복지 서비스:dịch vụ phúc lợi",
  "일회용품:đồ dùng một lần|개인 컵:cốc cá nhân|할인 제도:chính sách giảm giá|재활용:tái chế|소비 습관:thói quen tiêu dùng",
  "채용 공고:thông báo tuyển dụng|자기소개서:thư giới thiệu bản thân|면접 태도:thái độ phỏng vấn|직무 경험:kinh nghiệm nghề nghiệp|지원 동기:lý do ứng tuyển",
  "수면 부족:thiếu ngủ|기억력:trí nhớ|낮잠:ngủ trưa|학습 효율:hiệu quả học|생활 리듬:nhịp sinh hoạt",
  "맞춤형 학습:học cá nhân hóa|디지털 격차:khoảng cách số|개인 정보:dữ liệu cá nhân|자동 평가:đánh giá tự động|교사의 역할:vai trò giáo viên",
].map((row) => row.split("|").map((pair) => pair.split(":")));

export function practiceScenario(base: LessonScenario, day: number): LessonScenario {
  const round = Math.floor(((day - 1) % 60) / 10);
  if (!round) return base;
  if (base.id === "p1-s8") return weatherPractice(base, round);
  const index = (base.phase - 1) * 10 + ((day - 1) % 10);
  const words = topics[index];
  const [focus, vi] = words[round - 1];
  const [other, otherVi] = words[round % 5];
  const [when, timeVi] = [
    ["월요일", "thứ hai"],
    ["수요일", "thứ tư"],
    ["금요일", "thứ sáu"],
    ["토요일", "thứ bảy"],
  ][(index + round) % 4];
  const originalQuestion =
    base.phase === 3
      ? {
          ko: "이번 연구의 주제가 바뀌었다고 들었는데, 맞습니까?",
          vi: "Tôi nghe nói chủ đề nghiên cứu lần này đã thay đổi, đúng không ạ?",
        }
      : {
          ko: "이번 주에는 " + other + "에 대해 이야기해요?",
          vi: "Tuần này mình nói về " + otherVi + " à?",
        };
  const originalReply =
    base.phase === 3
      ? {
          ko: "네, 이번에는 " + focus + "에 초점을 맞췄습니다.",
          vi: "Vâng, lần này chúng tôi tập trung vào " + vi + ".",
        }
      : {
          ko: "아니요. 이번에는 " + focus + "에 대해 이야기해요.",
          vi: "Không. Lần này mình nói về " + vi + ".",
        };
  // Rotate the communicative task as well as the vocabulary.
  const place = ["도서관", "교실", "회의실", "학생회관"][(round + index) % 4];
  const venue = ["thư viện", "lớp học", "phòng họp", "nhà sinh viên"][(round + index) % 4];
  const followUp = [
    [originalQuestion, originalReply],
    [
      { ko: "다음 모임은 어디에서 열려요?", vi: "Buổi gặp tới diễn ra ở đâu?" },
      {
        ko: place + "에서 열려요. " + focus + "에 대한 질문을 하나 준비해 주세요.",
        vi: "Ở " + venue + ". Hãy chuẩn bị một câu hỏi về " + vi + ".",
      },
    ],
    [
      { ko: other + "에 대한 자료도 필요해요?", vi: "Có cần cả tài liệu về " + otherVi + " không?" },
      {
        ko: "아니요. " + focus + "에 관한 자료만 가져오세요.",
        vi: "Không. Chỉ mang tài liệu về " + vi + " thôi.",
      },
    ],
    [
      { ko: "발표를 언제까지 준비해야 해요?", vi: "Phải chuẩn bị bài thuyết trình trước hạn nào?" },
      {
        ko: when + "까지요. " + focus + "에 대해 삼 분 동안 발표해 주세요.",
        vi: "Chậm nhất là " + timeVi + ". Hãy trình bày trong ba phút về " + vi + ".",
      },
    ],
    [
      {
        ko: "두 주제 중에서 무엇을 먼저 다룰까요?",
        vi: "Trong hai chủ đề, chúng ta nên bàn về nội dung nào trước?",
      },
      {
        ko: focus + "에 대해 먼저 이야기하고 시간이 남으면 " + other + "에 대해서도 토론합시다.",
        vi: "Hãy nói về " + vi + " trước rồi thảo luận cả về " + otherVi + " nếu còn giờ.",
      },
    ],
  ];
  const [question, reply] = followUp[round - 1];
  const options = [focus, other, words[(round + 1) % 5][0], words[(round + 2) % 5][0]];
  const audioText = question.ko + " " + reply.ko;
  return {
    ...base,
    summaryVi: base.summaryVi + " Ôn theo tình huống mới · " + vi + ".",
    dialogue: [
      ...base.dialogue,
      { ...question, speaker: "A", voice: "female" },
      { ...reply, speaker: "B", voice: "male" },
    ],
    listeningQuestions: [
      {
        prompt: [
          "Hai người xác nhận chủ đề nào cho lần này?",
          "Người nghe cần chuẩn bị câu hỏi về nội dung nào?",
          "Cần mang theo tài liệu về nội dung gì?",
          "Chủ đề của bài trình bày ba phút là gì?",
          "Hai người sẽ bàn chủ đề nào trước?",
        ][round - 1],
        audioText,
        answer: focus,
        options,
        explanationVi: reply.vi,
      },
      ...base.listeningQuestions.slice(1),
    ],
    speakingSentences: [
      question,
      reply,
      base.speakingSentences[(round - 1) % base.speakingSentences.length],
    ],
    dictationSentences: [
      question,
      reply,
      base.dictationSentences[(round - 1) % base.dictationSentences.length],
    ],
    writingSentence: reply,
  };
}

interface ReviewWord { korean: string; vietnamese: string }

/**
 * Days 11–60 of each phase come back to one of the phase's ten scenarios. Rounds 2 and 4 read a
 * new passage (reading-passages.ts); the other rounds reuse the scenario's first passage. Returns
 * the day that passage was first taught and the tasks for this visit, or null on a first visit,
 * on days with a new passage and on weather days, which have their own passages. Each visit gets
 * an authored detail question, one task generated from the passage (a cloze on one of today's
 * words, the sentence that follows, or the sentence that is not in the passage) and one of the
 * passage's own two questions.
 */
export function readingReview(
  base: LessonScenario, day: number, vocab: ReviewWord[],
): { firstDay: number; questions: ScenarioQuestion[] } | null {
  const round = Math.floor(((day - 1) % 60) / 10);
  if (!round || base.id === "p1-s8" || newReadingPassage(base.id, day)) return null;
  const sentences = base.readingSentences;
  const n = sentences.length;

  // Blank out one of today's words exactly as the passage uses it; the passage is the answer key.
  const cloze = (): ScenarioQuestion | null => {
    const hits = vocab.flatMap((w) => {
      // Only words that start a token, so the blank never cuts into another word.
      const at = sentences.flatMap((s, i) => (w.korean.length > 1 && (" " + s.ko).includes(" " + w.korean) ? [i] : []));
      return at.length === 1 ? [{ w, i: at[0] }] : [];
    });
    if (!hits.length) return null;
    const { w, i } = hits[(round - 1) % hits.length];
    const noun = !w.korean.endsWith("다");
    const others = vocab.filter((o) => o.korean.length > 1 && !o.korean.endsWith("다") === noun
      && !sentences.some((s) => s.ko.includes(o.korean)));
    if (others.length < 3) return null;
    const start = (day * 3 + i) % others.length;
    const wrong = [0, 1, 2].map((k) => others[(start + k) % others.length].korean);
    return {
      prompt: "Điền từ đúng như trong đoạn đọc: “" + sentences[i].ko.split(w.korean).join("(     )") + "”",
      options: [w.korean, ...wrong], answer: w.korean,
      explanationVi: "Câu " + (i + 1) + " của đoạn đọc dùng “" + w.korean + "” (" + w.vietnamese + "): " + sentences[i].vi,
    };
  };
  const next = (k: number): ScenarioQuestion => {
    const rest = sentences.map((_, i) => i).filter((i) => i !== k && i !== k + 1);
    const wrong = [0, 1, 2].map((j) => sentences[rest[(round + j) % rest.length]].ko);
    return {
      prompt: "Trong đoạn đọc, câu nào đứng ngay sau câu " + (k + 1) + " “" + sentences[k].ko + "”?",
      options: [sentences[k + 1].ko, ...wrong], answer: sentences[k + 1].ko,
      explanationVi: "Thứ tự trong bài: câu " + (k + 1) + " rồi đến câu " + (k + 2) + " — " + sentences[k + 1].vi,
    };
  };
  const absent = (): ScenarioQuestion => {
    const pool = LESSON_SCENARIOS[base.phase].filter((s) => s.id !== base.id && s.id !== "p1-s8");
    const other = pool[(day + round * 3) % pool.length];
    const foreign = other.readingSentences[round % other.readingSentences.length];
    const shown = sentences.filter((_, i) => (i + round) % n < 3).map((s) => s.ko);
    return {
      prompt: "Câu nào KHÔNG có trong đoạn đọc?",
      options: [foreign.ko, ...shown], answer: foreign.ko,
      explanationVi: "Câu này thuộc bài “" + other.topicKo + "” (" + foreign.vi + "). Ba câu còn lại đều có trong đoạn đọc hôm nay.",
    };
  };
  // Return visits are rounds 1, 3 and 5 (rounds 2 and 4 read new passages): a cloze, the next
  // sentence and the absent sentence. The other entries only apply to a scenario without new passages.
  const generated = [
    () => cloze() ?? absent(), () => next(1), () => next(1), () => cloze() ?? next(3), absent,
  ][round - 1]();
  const [prompt, answer, ...rest] = (READING_REVIEW_QUESTIONS[base.id]?.[round - 1] ?? "").split("|");
  const detail: ScenarioQuestion[] = prompt
    ? [{ prompt, answer, options: [answer, ...rest.slice(0, 3)], explanationVi: rest[3] }]
    : [];
  return {
    firstDay: (base.phase - 1) * 60 + ((day - 1) % 10) + 1,
    questions: [...detail, generated, base.readingQuestions[(round - 1) % base.readingQuestions.length]],
  };
}
