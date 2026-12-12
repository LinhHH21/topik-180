import type { DailyLesson, DialogueLine, GrammarItem, QuestionItem, VocabItem, WritingPrompt } from "@/types/curriculum";
import { GRAMMAR_BANK } from "./grammar-bank";
import { VOCAB_BANK } from "./vocab-bank";
import { TOPIK2_WRITING_PROMPTS } from "./writing-prompts";

const PHASE_TOPICS: Record<1 | 2 | 3, { ko: string; vi: string; summary: string }[]> = {
  1: [
    { ko: "한글 발음과 연음 규칙", vi: "Tốc độ đọc Hangul & quy tắc nối âm (연음)", summary: "Luyện đọc nhanh không vấp, nắm chắc nối âm và patchim cơ bản." },
    { ko: "인사와 자기소개", vi: "Chào hỏi & Giới thiệu bản thân", summary: "Giới thiệu tên, quốc tịch, nghề nghiệp lịch sự chuẩn TOPIK 1." },
    { ko: "가족과 친구", vi: "Gia đình & Bạn bè", summary: "Nói về thành viên gia đình và mối quan hệ xung quanh." },
    { ko: "학교와 한국어 공부", vi: "Trường học & Học tiếng Hàn", summary: "Từ vựng lớp học, thư viện, bài tập và thói quen tự học." },
    { ko: "시간과 하루 일과", vi: "Thời gian & Lịch trình hằng ngày", summary: "Nói giờ giấc, buổi sáng–trưa–tối và sinh hoạt hằng ngày." },
    { ko: "식당과 한국 음식", vi: "Nhà hàng & Ẩm thực Hàn Quốc", summary: "Gọi món, mô tả vị thức ăn và hội thoại trong quán ăn." },
    { ko: "쇼핑과 가격 묻기", vi: "Mua sắm & Hỏi giá cả", summary: "Mua đồ, hỏi giá, chọn size và thanh toán cơ bản." },
    { ko: "교통과 길 찾기", vi: "Giao thông & Hỏi đường", summary: "Đi tàu điện ngầm, xe buýt, hỏi đường đến địa điểm." },
    { ko: "날씨와 계절", vi: "Thời tiết & Bốn mùa", summary: "Mô tả thời tiết và hoạt động yêu thích theo mùa." },
    { ko: "병원과 약국", vi: "Bệnh viện & Hiệu thuốc", summary: "Diễn tả triệu chứng cảm cúm, mua thuốc cơ bản." },
  ],
  2: [
    { ko: "약속과 계획 세우기", vi: "Hẹn gặp & Lập kế hoạch", summary: "Đặt lịch hẹn, thay đổi kế hoạch và gọi điện liên lạc." },
    { ko: "여행과 예약하기", vi: "Du lịch & Đặt vé/phòng", summary: "Đặt phòng khách sạn, mua vé và kể trải nghiệm du lịch." },
    { ko: "건강과 생활 습관", vi: "Sức khỏe & Thói quen sống", summary: "Nói về tập thể dục, giải tỏa căng thẳng và lời khuyên sức khỏe." },
    { ko: "교환과 환불 안내", vi: "Đổi hàng, Hoàn tiền & Khuyến mãi", summary: "Dạng bài siêu phổ biến trong đề Nghe–Đọc TOPIK I." },
    { ko: "대중교통과 환승", vi: "Giao thông công cộng & Chuyển tuyến", summary: "Thông báo tàu/xe buýt và chỉ dẫn đường đi chi tiết." },
    { ko: "공연과 문화 생활", vi: "Văn hóa, Sự kiện & Giải trí", summary: "Đọc thông báo sự kiện, đăng ký tham gia chương trình." },
    { ko: "직장과 회의", vi: "Công sở & Họp hành cơ bản", summary: "Thông báo công ty, email ngắn và lịch họp." },
    { ko: "한국어 실력 키우기", vi: "Chiến thuật làm đề TOPIK I", summary: "Tổng hợp mẫu câu bẫy và mẹo nghe–đọc đạt trên 140/200." },
  ],
  3: [
    { ko: "설문 조사와 통계 읽기", vi: "Đọc số liệu & Khảo sát (Nền tảng Câu 53)", summary: "Từ vựng tăng/giảm/chiếm tỷ lệ và mở bài chuẩn '에 따르면'." },
    { ko: "그래프 비교 표현", vi: "So sánh biểu đồ đối lập (-(으)ㄴ 반면)", summary: "So sánh 2 nhóm số liệu và viết đoạn 200–300 chữ mạch lạc." },
    { ko: "원인과 결과 분석", vi: "Phân tích Nguyên nhân & Kết quả (-(으)로 인해)", summary: "Trình bày nguyên nhân, tác động và triển vọng theo văn viết." },
    { ko: "공지문과 이메일 쓰기 (51번)", vi: "Luyện Viết Câu 51 — Thông báo & Email", summary: "Chiến thuật điền (㉠)(㉡) chuẩn văn phong lịch sự ăn trọn 8–10 điểm." },
    { ko: "설명문 빈칸 채우기 (52번)", vi: "Luyện Viết Câu 52 — Đoạn văn giải thích", summary: "Nắm chắc văn phong '-ㄴ/는다' và logic câu trước–sau." },
    { ko: "사회 변화와 디지털 생활", vi: "Xã hội hiện đại & Đời sống số", summary: "Đọc hiểu bài báo ngắn và tin tức dạng TOPIK II." },
    { ko: "환경과 공공 정책", vi: "Môi trường & Chính sách xã hội", summary: "Từ vựng trung cấp chủ đề môi trường, giáo dục, sức khỏe." },
    { ko: "실전 TOPIK II 마스터", vi: "Tổng ôn chiến thuật đạt TOPIK 3", summary: "Sắp xếp đoạn văn câu 13–15, nghe tin tức và viết nhanh 51–53." },
  ],
};

function getPhase(dayNumber: number): 1 | 2 | 3 {
  if (dayNumber <= 60) return 1;
  if (dayNumber <= 120) return 2;
  return 3;
}

function getMonth(dayNumber: number): 1 | 2 | 3 | 4 | 5 | 6 {
  return Math.min(6, Math.ceil(dayNumber / 30)) as 1 | 2 | 3 | 4 | 5 | 6;
}

function buildLesson(dayNumber: number): DailyLesson {
  const phase = getPhase(dayNumber);
  const monthNumber = getMonth(dayNumber);
  const isReviewDay = dayNumber % 7 === 0;
  const isMockExamDay = dayNumber % 30 === 0;

  const topicPool = PHASE_TOPICS[phase];
  const baseTopic = topicPool[(dayNumber - 1) % topicPool.length];
  const topicVi = isMockExamDay
    ? `Thi thử tổng kết Tháng ${monthNumber} (${phase === 3 ? "TOPIK II" : "TOPIK I"})`
    : isReviewDay
      ? `Ôn tập tuần ${Math.ceil(dayNumber / 7)} & Kiểm tra tổng hợp`
      : baseTopic.vi;
  const topicKo = isMockExamDay
    ? `${monthNumber}개월 차 모의고사`
    : isReviewDay
      ? `${Math.ceil(dayNumber / 7)}주차 복습 테스트`
      : baseTopic.ko;

  // Select 8 focused vocab items per day from the corresponding phase pool
  const levelKey = phase === 1 ? "TOPIK_1" : phase === 2 ? "TOPIK_2" : "TOPIK_3";
  const pool = VOCAB_BANK.filter((v) => v.level === levelKey);
  const startIdx = ((dayNumber - 1) * 5) % pool.length;
  const vocab: VocabItem[] = Array.from({ length: 8 }, (_, idx) => {
    const raw = pool[(startIdx + idx) % pool.length];
    return {
      id: `v-d${String(dayNumber).padStart(3, "0")}-${idx + 1}`,
      dayNumber,
      korean: raw.korean,
      pronunciation: raw.pronunciation,
      vietnamese: raw.vietnamese,
      pos: raw.pos,
      level: raw.level,
      exampleKo: raw.exampleKo,
      exampleVi: raw.exampleVi,
    };
  });

  // Select 2 grammar patterns for this day
  const grammarPool = GRAMMAR_BANK.filter((g) => g.level === levelKey);
  const gIdx = (dayNumber - 1) % grammarPool.length;
  const selectedGrammarSeeds = [
    grammarPool[gIdx],
    grammarPool[(gIdx + 1) % grammarPool.length],
  ];
  const grammar: GrammarItem[] = selectedGrammarSeeds.map((g, idx) => ({
    ...g,
    baseId: g.id,
    id: `${g.id}-d${dayNumber}-${idx}`,
    dayNumber,
  }));

  // Build coherent Korean reading passage using today's vocab + grammar
  const v0 = vocab[0];
  const v1 = vocab[1];
  const v2 = vocab[2];
  const v3 = vocab[3];

  const readingPassageKo =
    phase === 1
      ? `안녕하세요? 저는 매일 한국어를 공부하는 학습자입니다. 오늘은 '${v0.korean}'과 '${v1.korean}'에 대해 배웠습니다. ${v0.exampleKo} 그리고 ${v2.exampleKo} 매일 조금씩 연습하면 한국어가 점점 쉬워집니다. ${v3.exampleKo}`
      : phase === 2
        ? `저는 6개월 안에 토픽 2급에 합격하려고 매일 꾸준히 공부하고 있습니다. 오늘은 '${v0.korean}'과 '${v1.korean}' 표현을 집중적으로 정리했습니다. ${v0.exampleKo} 특히 ${v1.exampleKo} 처음에는 조금 낯설었지만 반복해서 들으니까 이제는 자연스럽게 이해할 수 있게 되었습니다. ${v2.exampleKo}`
        : `최근 외국어 학습 방법에 대한 조사 결과에 따르면 매일 일정 시간을 정해 공부하는 학습자의 합격률이 크게 높은 것으로 나타났다. 특히 '${v0.korean}'과 '${v1.korean}' 같은 핵심 표현을 정확히 익히는 것이 중요하다. ${v0.exampleKo} ${v1.exampleKo} 따라서 어휘와 문법을 꾸준히 복습할 뿐만 아니라 실전 쓰기와 읽기 연습을 병행해야 한다.`;

  const readingTranslationVi =
    phase === 1
      ? `Xin chào? Tôi là người học tiếng Hàn mỗi ngày. Hôm nay tôi đã học về '${v0.vietnamese}' và '${v1.vietnamese}'. ${v0.exampleVi} Và ${v2.exampleVi} Nếu luyện tập mỗi ngày một chút, tiếng Hàn sẽ ngày càng dễ hơn. ${v3.exampleVi}`
      : phase === 2
        ? `Tôi đang học đều đặn mỗi ngày với dự định đỗ TOPIK 2 trong vòng 6 tháng. Hôm nay tôi tập trung hệ thống hóa các biểu hiện '${v0.vietnamese}' và '${v1.vietnamese}'. ${v0.exampleVi} Đặc biệt, ${v1.exampleVi} Lúc đầu hơi lạ lẫm nhưng nhờ nghe lặp lại nên giờ tôi đã có thể hiểu tự nhiên. ${v2.exampleVi}`
        : `Theo kết quả khảo sát gần đây về phương pháp học ngoại ngữ, tỷ lệ thi đỗ của người học theo khung giờ cố định mỗi ngày cao hơn rõ rệt. Đặc biệt, nắm vững các biểu hiện cốt lõi như '${v0.vietnamese}' và '${v1.vietnamese}' rất quan trọng. ${v0.exampleVi} ${v1.exampleVi} Vì vậy không chỉ ôn từ vựng, ngữ pháp đều đặn mà còn phải kết hợp luyện viết và đọc thực chiến.`;

  const readingQuestions: QuestionItem[] = [
    {
      id: `rq-d${dayNumber}-1`,
      dayNumber,
      skill: "reading",
      questionType: "mcq",
      prompt: `Từ '${v0.korean}' xuất hiện trong đoạn văn có nghĩa là gì?`,
      options: [
        v0.vietnamese,
        vocab[4].vietnamese,
        vocab[5].vietnamese,
        vocab[6].vietnamese,
      ],
      answer: v0.vietnamese,
      explanationVi: `'${v0.korean}' [${v0.pronunciation}] có nghĩa là "${v0.vietnamese}".`,
    },
    {
      id: `rq-d${dayNumber}-2`,
      dayNumber,
      skill: "reading",
      questionType: "mcq",
      prompt: "Nội dung nào sau đây ĐÚNG với đoạn văn trên?",
      options: [
        phase === 3
          ? "Cần kết hợp ôn từ vựng, ngữ pháp và luyện viết/đọc thực chiến."
          : "Người viết học tiếng Hàn đều đặn mỗi ngày để nâng cao trình độ.",
        "Người viết chỉ học một lần mỗi tháng và không ôn tập.",
        "Người viết đã từ bỏ việc thi TOPIK.",
        "Đoạn văn nói về cách nấu món ăn truyền thống.",
      ],
      answer:
        phase === 3
          ? "Cần kết hợp ôn từ vựng, ngữ pháp và luyện viết/đọc thực chiến."
          : "Người viết học tiếng Hàn đều đặn mỗi ngày để nâng cao trình độ.",
      explanationVi: "Đoạn văn nhấn mạnh việc luyện tập đều đặn hằng ngày với các từ vựng và cấu trúc cốt lõi.",
    },
  ];

  const dialogue: DialogueLine[] =
    phase === 3
      ? [
          { speaker: "A", voice: "female", ko: `오늘 주제가 '${baseTopic.ko}'이지요?`, vi: `Chủ đề hôm nay là '${baseTopic.vi}' đúng không?` },
          { speaker: "B", voice: "male", ko: `네, 맞아요. ${v0.exampleKo}`, vi: `Vâng đúng rồi. ${v0.exampleVi}` },
          { speaker: "A", voice: "female", ko: `그렇군요. ${v1.exampleKo}`, vi: `Ra vậy. ${v1.exampleVi}` },
          { speaker: "B", voice: "male", ko: "맞습니다. 그래서 매일 실전처럼 연습하는 것이 중요합니다.", vi: "Đúng vậy. Vì thế luyện tập như thi thật mỗi ngày rất quan trọng." },
        ]
      : [
          { speaker: "A", voice: "female", ko: `안녕하세요? 오늘 '${v0.korean}' 표현을 공부했어요?`, vi: `Xin chào? Hôm nay bạn đã học biểu hiện '${v0.vietnamese}' chưa?` },
          { speaker: "B", voice: "male", ko: `네! ${v0.exampleKo}`, vi: `Rồi! ${v0.exampleVi}` },
          { speaker: "A", voice: "female", ko: `잘하셨네요! ${v1.exampleKo}`, vi: `Bạn làm tốt lắm! ${v1.exampleVi}` },
          { speaker: "B", voice: "male", ko: "감사합니다. 내일도 같이 열심히 공부해요!", vi: "Cảm ơn bạn. Ngày mai chúng ta lại cùng chăm chỉ học nhé!" },
        ];

  const listeningQuestions: QuestionItem[] = [
    {
      id: `lq-d${dayNumber}-1`,
      dayNumber,
      skill: "listening",
      questionType: "mcq",
      prompt: "Nghe câu sau và chọn nghĩa tiếng Việt chính xác nhất.",
      audioText: v0.exampleKo,
      options: [v0.exampleVi, v1.exampleVi, v2.exampleVi, v3.exampleVi],
      answer: v0.exampleVi,
      explanationVi: `Câu nghe được là: "${v0.exampleKo}" → "${v0.exampleVi}".`,
    },
    {
      id: `lq-d${dayNumber}-2`,
      dayNumber,
      skill: "listening",
      questionType: "mcq",
      prompt: "Nghe câu sau và chọn từ khóa CHÍNH được nhắc đến.",
      audioText: v1.exampleKo,
      options: [v1.korean, vocab[4].korean, vocab[5].korean, vocab[6].korean],
      answer: v1.korean,
      explanationVi: `Trong câu "${v1.exampleKo}" có từ khóa "${v1.korean}" (${v1.vietnamese}).`,
    },
  ];

  // Writing prompt: beginner sentence ordering/translation in Phase 1-2, TOPIK II Q51-53 in Phase 3
  const writing: WritingPrompt =
    phase === 3
      ? {
          ...TOPIK2_WRITING_PROMPTS[(dayNumber - 1) % TOPIK2_WRITING_PROMPTS.length],
          dayNumber,
        }
      : {
          id: `w-d${dayNumber}`,
          dayNumber,
          questionNumber: 0,
          title: `Luyện viết câu Ngày ${dayNumber} — ${baseTopic.vi}`,
          instructionVi: `Sắp xếp các cụm từ hoặc tự gõ câu tiếng Hàn có nghĩa: "${v0.exampleVi}"`,
          referenceKo: v0.exampleKo,
          sentenceTokens: v0.exampleKo.replace(/[.?!]/g, "").split(" "),
          maxScore: 10,
        };

  // Daily Quiz: mix Vocab + Grammar + Listening + Reading (8–10 questions)
  const vocabQuiz: QuestionItem[] = vocab.slice(0, 4).map((item, idx) => {
    const distractors = vocab
      .filter((other) => other.id !== item.id)
      .slice(idx, idx + 3)
      .map((d) => d.vietnamese);
    while (distractors.length < 3) {
      distractors.push(vocab[(idx + distractors.length + 1) % vocab.length].vietnamese);
    }
    const opts = [item.vietnamese, ...distractors];
    // Deterministic rotate so answer isn't always index 0
    const shift = (dayNumber + idx) % opts.length;
    const rotated = [...opts.slice(shift), ...opts.slice(0, shift)];

    return {
      id: `vq-d${dayNumber}-${idx + 1}`,
      dayNumber,
      skill: "vocab",
      questionType: "mcq",
      prompt: `Từ "${item.korean}" [${item.pronunciation}] có nghĩa là gì?`,
      options: rotated,
      answer: item.vietnamese,
      explanationVi: `"${item.korean}" (${item.pos}) = ${item.vietnamese}. Ví dụ: ${item.exampleKo}`,
    };
  });

  const grammarQuiz: QuestionItem[] = grammar.flatMap((g) =>
    g.drills.map((d) => ({
      id: `gq-d${dayNumber}-${d.id}`,
      dayNumber,
      skill: "grammar" as const,
      questionType: "mcq" as const,
      prompt: `[${g.pattern}] ${d.prompt}`,
      options: d.options,
      answer: d.answer,
      explanationVi: d.explanationVi,
    }))
  );

  const dailyQuiz: QuestionItem[] = [
    ...vocabQuiz,
    ...grammarQuiz.slice(0, 3),
    ...listeningQuestions,
    readingQuestions[0],
  ];

  return {
    dayNumber,
    phase,
    monthNumber,
    topicVi,
    topicKo,
    summaryVi: baseTopic.summary,
    isReviewDay,
    isMockExamDay,
    vocab,
    grammar,
    reading: {
      titleKo: baseTopic.ko,
      passageKo: readingPassageKo,
      translationVi: readingTranslationVi,
      questions: readingQuestions,
    },
    listening: {
      dialogue,
      dictationSentences: [
        { ko: v0.exampleKo, vi: v0.exampleVi },
        { ko: v1.exampleKo, vi: v1.exampleVi },
        { ko: v2.exampleKo, vi: v2.exampleVi },
      ],
      questions: listeningQuestions,
    },
    speakingSentences: [
      { ko: v0.exampleKo, vi: v0.exampleVi, tipVi: `Chú ý phát âm: ${v0.korean} → [${v0.pronunciation}]` },
      { ko: v1.exampleKo, vi: v1.exampleVi, tipVi: `Chú ý phát âm: ${v1.korean} → [${v1.pronunciation}]` },
      { ko: v2.exampleKo, vi: v2.exampleVi, tipVi: `Đọc trôi chảy liền mạch cả câu` },
    ],
    writing,
    dailyQuiz,
  };
}

// Cache all 180 lessons once
let cachedLessons: DailyLesson[] | null = null;

export function getAllLessons(): DailyLesson[] {
  if (!cachedLessons) {
    cachedLessons = Array.from({ length: 180 }, (_, idx) => buildLesson(idx + 1));
  }
  return cachedLessons;
}

export function getLessonByDay(dayNumber: number): DailyLesson {
  const safeDay = Math.max(1, Math.min(180, Math.floor(dayNumber)));
  return getAllLessons()[safeDay - 1];
}

export function getAllVocabLookup(): Map<string, VocabItem> {
  const map = new Map<string, VocabItem>();
  for (const lesson of getAllLessons()) {
    for (const v of lesson.vocab) {
      if (!map.has(v.korean)) {
        map.set(v.korean, v);
      }
    }
  }
  return map;
}

export function getVocabById(vocabId: string): VocabItem | undefined {
  for (const lesson of getAllLessons()) {
    const found = lesson.vocab.find((v) => v.id === vocabId);
    if (found) return found;
  }
  return undefined;
}

export function getWeeklyReviewQuestions(reviewDay: number): QuestionItem[] {
  const startDay = Math.max(1, reviewDay - 6);
  const questions: QuestionItem[] = [];
  for (let d = startDay; d < reviewDay; d++) {
    const lesson = getLessonByDay(d);
    questions.push(...lesson.dailyQuiz.slice(0, 3));
  }
  return questions.slice(0, 15);
}
