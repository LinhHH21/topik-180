import type { LessonScenario } from "./lesson-scenarios";

// Return visits to the weather unit. The listening task has a different clue
// from the reading task, so reading the passage alone cannot answer both.
const visits = [
  [
    "오늘 아침에 봄비가 내려요.|Sáng nay có mưa xuân.",
    "학교까지 걸어가려고 했어요.|Tôi định đi bộ tới trường.",
    "하지만 비가 많이 와서 버스를 탔어요.|Nhưng vì mưa to nên tôi đã đi xe buýt.",
    "Người kể đến trường bằng cách nào?|버스|지하철|자전거|걸어서",
    "밖에 비가 와요. 우산 있어요?|Ngoài trời đang mưa. Bạn có ô không?",
    "아니요. 집에 두고 왔어요.|Không. Tôi để quên ở nhà rồi.",
    "그럼 제 우산을 같이 써요.|Vậy mình cùng che ô của tôi nhé.",
    "좋아요. 고마워요.|Được đấy. Cảm ơn bạn.",
    "Hai người sẽ làm gì?|Che chung ô|Mua ô|Quay về nhà|Đợi hết mưa",
  ],
  [
    "이번 주에는 날씨가 아주 더워요.|Tuần này trời rất nóng.",
    "낮에는 공원에 사람이 별로 없어요.|Ban ngày công viên khá vắng.",
    "저는 해가 진 후에 공원에서 운동해요.|Tôi tập thể dục ở công viên sau khi mặt trời lặn.",
    "Người kể tập thể dục khi nào?|해가 진 후에|해가 뜨기 전에|점심시간에|아침 식사 전에",
    "오늘도 두 시에 만날까요?|Hôm nay cũng gặp lúc hai giờ nhé?",
    "두 시에는 너무 더워요. 여섯 시는 어때요?|Hai giờ nóng quá. Sáu giờ thì sao?",
    "좋아요. 공원 입구에서 봐요.|Được. Hẹn gặp ở cổng công viên.",
    "네, 물도 가지고 갈게요.|Vâng, tôi sẽ mang cả nước.",
    "Cuối cùng họ hẹn lúc mấy giờ?|6 giờ|2 giờ|4 giờ|7 giờ",
  ],
  [
    "가을에는 아침과 낮의 기온이 달라요.|Vào mùa thu, nhiệt độ buổi sáng và ban ngày khác nhau.",
    "아침에는 쌀쌀하지만 낮에는 따뜻해요.|Buổi sáng se lạnh nhưng ban ngày ấm áp.",
    "그래서 얇은 옷을 여러 벌 입어요.|Vì vậy tôi mặc nhiều lớp áo mỏng.",
    "Người kể chọn cách mặc nào?|여러 벌의 얇은 옷|두꺼운 옷 한 벌|반팔만|겨울 코트",
    "내일 산에 갈 때 뭐가 필요해요?|Mai đi núi cần gì nhỉ?",
    "산 위에는 바람이 많이 불어요.|Trên núi gió thổi mạnh.",
    "그럼 바람막이를 가져가야겠네요.|Vậy chắc tôi phải mang áo khoác gió.",
    "네, 모자도 챙기세요.|Vâng, nhớ mang cả mũ nhé.",
    "Vì sao người hỏi định mang áo khoác gió?|Trên núi gió mạnh|Sắp có tuyết|Trời đang mưa|Đi vào ban đêm",
  ],
  [
    "어젯밤에 첫눈이 왔어요.|Đêm qua tuyết đầu mùa đã rơi.",
    "아침에 일어나니까 길이 하얗게 변했어요.|Khi thức dậy vào buổi sáng, tôi thấy đường đã trắng xóa.",
    "길이 미끄러워서 평소보다 일찍 집을 나왔어요.|Vì đường trơn nên tôi ra khỏi nhà sớm hơn thường lệ.",
    "Vì sao người kể ra khỏi nhà sớm?|길이 미끄러워서|수업이 일찍 시작해서|친구가 기다려서|버스가 없어서",
    "눈이 오는데 자전거를 탈 거예요?|Tuyết đang rơi mà bạn định đi xe đạp à?",
    "아니요. 오늘은 지하철로 갈 거예요.|Không. Hôm nay tôi sẽ đi tàu điện ngầm.",
    "역까지 같이 걸어갈까요?|Mình cùng đi bộ tới ga nhé?",
    "좋아요. 천천히 가요.|Được. Mình đi chậm thôi.",
    "Họ sẽ đến ga bằng cách nào?|Đi bộ|Đi xe đạp|Đi taxi|Đi xe buýt",
  ],
  [
    "태풍 때문에 금요일에 배가 출발하지 못했어요.|Vì bão nên tàu không thể khởi hành vào thứ sáu.",
    "토요일에도 파도가 높아서 하루 더 기다렸어요.|Thứ bảy sóng vẫn cao nên chúng tôi chờ thêm một ngày.",
    "다음 날 아침에 드디어 섬에 도착했어요.|Sáng hôm sau cuối cùng chúng tôi cũng đến đảo.",
    "Họ đến đảo vào ngày nào?|일요일|금요일|토요일|월요일",
    "내일 축제는 예정대로 열려요?|Ngày mai lễ hội vẫn tổ chức theo kế hoạch chứ?",
    "태풍이 와서 다음 주로 미뤘어요.|Vì bão đến nên đã hoãn sang tuần sau.",
    "장소도 바뀌었어요?|Địa điểm cũng thay đổi à?",
    "아니요. 장소는 그대로예요.|Không. Địa điểm vẫn như cũ.",
    "Thông tin nào đúng về lễ hội?|Đổi ngày, giữ địa điểm|Đổi cả ngày và địa điểm|Hủy hẳn|Giữ ngày, đổi địa điểm",
  ],
];

export function weatherPractice(base: LessonScenario, round: number): LessonScenario {
  const data = visits[round - 1];
  const pair = (line: string) => {
    const [ko, vi] = line.split("|");
    return { ko, vi };
  };
  const readingSentences = data.slice(0, 3).map(pair);
  const dialogue = data
    .slice(4, 8)
    .map(pair)
    .map((line, i) => ({
      ...line,
      ...(i % 2
        ? ({ speaker: "B", voice: "male" } as const)
        : ({ speaker: "A", voice: "female" } as const)),
    }));
  const quiz = (line: string, explanationVi: string) => {
    const [prompt, ...options] = line.split("|");
    return { prompt, options, answer: options[0], explanationVi };
  };
  const audioText = dialogue.map((l) => l.ko).join(" ");
  const detail = quiz(data[8], dialogue.map((l) => l.vi).join(" "));
  const themes = ["봄비", "더위", "가을", "첫눈", "태풍"];
  return {
    ...base,
    summaryVi: readingSentences[0].vi,
    readingSentences,
    readingQuestions: [quiz(data[3], readingSentences.map((s) => s.vi).join(" "))],
    dialogue,
    listeningQuestions: [
      { ...detail, audioText },
      {
        prompt: "Nghe đoạn kể và chọn chủ đề thời tiết.",
        audioText: readingSentences.map((s) => s.ko).join(" "),
        options: [0, 1, 2, 3].map((n) => themes[(round - 1 + n) % 5]),
        answer: themes[round - 1],
        explanationVi: readingSentences[0].vi,
      },
    ],
    speakingSentences: dialogue.slice(0, 3),
    dictationSentences: readingSentences,
    writingSentence: readingSentences[2],
  };
}
