import type { MockExam, QuestionItem } from "@/types/curriculum";
import { LESSON_SCENARIOS, type ScenarioQuestion } from "./lesson-scenarios";

type Section = "listening" | "reading";
type Exercise = [
  material: string, prompt: string, answer: string, wrong1: string,
  wrong2: string, wrong3: string, explanation: string,
];

const elementaryListening: Exercise[] = [
  ["내일 몇 시에 만날까요? 아홉 시는 너무 일러요. 그럼 한 시간 후인 열 시에 봐요.", "두 사람은 내일 몇 시에 만납니까?", "열 시", "여덟 시", "아홉 시", "열한 시", "Chốt lịch muộn hơn 9 giờ một tiếng, tức 10 giờ."],
  ["이 바지 좀 입어 봐도 돼요? 네, 저쪽에서 입어 보세요. 다른 색도 있습니다.", "여기는 어디입니까?", "옷 가게", "빵집", "약국", "우체국", "입어 보다 là mặc thử. Khách muốn thử quần."],
  ["지금 밖에 눈이 많이 와요. 오늘은 자전거를 타지 말고 지하철을 탑시다.", "무엇을 타려고 합니까?", "지하철", "자동차", "자전거", "버스", "지하철을 탑시다 là lời đề nghị đi tàu điện ngầm."],
  ["오늘 좀 일찍 퇴근해도 될까요? 아들이 아파서 병원에 데려가야 해요.", "왜 일찍 퇴근하려고 합니까?", "아들이 아파서", "친구가 와서", "길이 막혀서", "일이 끝나서", "아들이 아파서 nêu lý do con trai bị ốm."],
  ["주문하신 커피 두 잔 나왔습니다. 뜨거우니까 조심하세요.", "이어서 할 말로 알맞은 것을 고르십시오.", "네, 감사합니다.", "커피를 만들고 있어요.", "두 잔 드릴까요?", "어제 주문할 거예요.", "Nhận đồ và được nhắc cẩn thận, khách đáp lời cảm ơn."],
];

const elementaryReading: Exercise[] = [
  ["수영장 안내 — 월요일은 쉽니다. 화요일부터 일요일까지 오전 7시에 문을 엽니다.", "언제 수영장에 갈 수 없습니까?", "월요일", "화요일", "토요일", "일요일", "월요일은 쉽니다 nghĩa là nghỉ thứ Hai."],
  ["저는 아침마다 공원에서 삼십 분 동안 (     ). 그래서 운동화를 자주 삽니다.", "빈칸에 알맞은 말을 고르십시오.", "달립니다", "잡니다", "요리합니다", "씻습니다", "운동화 là giày thể thao, phù hợp với hoạt động chạy ở công viên."],
  ["세탁기 팝니다. 작년에 샀습니다. 직접 가져가시면 2만 원을 깎아 드립니다.", "이 글을 쓴 목적은 무엇입니까?", "세탁기를 팔려고", "세탁기를 빌리려고", "이사를 도와주려고", "세탁 방법을 알려 주려고", "팝니다 là bán. Người mua tự chở được giảm giá."],
  ["지난주에 친구한테 책을 한 권 받았습니다. 재미있어서 어제 동생에게도 같은 책을 사 주었습니다.", "내용과 같은 것을 고르십시오.", "동생에게 책을 선물했습니다.", "친구에게 책을 빌렸습니다.", "어제 친구를 만났습니다.", "책이 재미없었습니다.", "동생에게도 같은 책을 사 주었습니다 nghĩa là đã mua tặng em cuốn sách giống vậy."],
  ["우리 집에서 학교까지 버스로 15분 걸립니다. (     ) 걸어서 가면 40분이나 걸립니다.", "빈칸에 알맞은 말을 고르십시오.", "하지만", "그래서", "그러면", "왜냐하면", "Hai thời lượng đi lại được đặt trong quan hệ tương phản."],
];

const intermediateListening: Exercise[] = [
  ["회의실에 아직도 사람이 많네요. 네, 앞 회의가 길어져서요. 그럼 제가 다른 회의실을 알아보고 바로 연락드릴게요.", "마지막에 말한 사람이 이어서 할 일을 고르십시오.", "다른 회의실을 찾는다.", "회의 자료를 인쇄한다.", "참석자 명단을 작성한다.", "회의 일정을 취소한다.", "다른 회의실을 알아보다 là tìm phòng họp khác."],
  ["시립 도서관은 다음 달부터 반납 기한을 이 주에서 삼 주로 늘립니다. 단, 예약자가 있는 책은 종전과 같습니다.", "들은 내용과 같은 것을 고르십시오.", "예약자가 있는 책은 이 주 안에 반납해야 한다.", "모든 책을 한 달간 빌릴 수 있다.", "예약 서비스가 중단된다.", "이번 달부터 대출 기간이 줄어든다.", "종전과 같습니다 nghĩa là giữ thời hạn cũ hai tuần đối với sách đã có người đặt."],
  ["올해 축제 방문객은 작년보다 줄었지만 지역 상점의 매출은 오히려 늘었습니다. 관람객이 마을 곳곳을 둘러보도록 행사장을 분산한 덕분입니다.", "매출이 증가한 원인은 무엇입니까?", "행사 장소를 여러 곳으로 나눴기 때문에", "입장료를 내렸기 때문에", "방문객이 두 배로 늘었기 때문에", "영업시간을 연장했기 때문에", "분산하다 là phân tán các điểm tổ chức để khách đi qua nhiều cửa hàng."],
  ["결과가 빨리 나오면 좋겠지만 검사를 한 번 더 하는 게 어떨까요? 작은 오류라도 나중에 발견되면 비용이 훨씬 더 들잖아요.", "말하는 사람의 중심 생각을 고르십시오.", "속도보다 정확성을 우선해야 한다.", "검사 비용을 줄여야 한다.", "결과를 바로 공개해야 한다.", "검사 횟수를 줄이는 것이 좋다.", "Người nói đề nghị kiểm tra thêm để tránh lỗi tốn kém."],
  ["수리한 신발은 찾으러 오실 필요가 없습니다. 주소만 확인해 주시면 오늘 오후에 저희가 무료로 보내 드리겠습니다.", "고객이 해야 할 일은 무엇입니까?", "배송지를 확인한다.", "수리비를 송금한다.", "직접 신발을 찾는다.", "새 신발을 주문한다.", "주소만 확인해 주시면 nghĩa là chỉ cần xác nhận địa chỉ."],
  ["처음에는 빈집을 전시장으로 바꾼다고 해서 걱정했어요. 그런데 막상 가 보니 동네의 옛 모습을 잘 살렸더군요.", "말하는 사람의 태도로 알맞은 것을 고르십시오.", "우려했지만 지금은 긍정적으로 평가한다.", "처음부터 끝까지 반대한다.", "관심이 없어 방문하지 않았다.", "전시장이 사라져서 아쉬워한다.", "걱정했어요 và 잘 살렸더군요 thể hiện sự thay đổi từ lo lắng sang đánh giá tốt."],
  ["자전거 대여소가 늘었는데도 이용률은 그대로입니다. 빌린 곳에서만 반납해야 하는 불편이 여전하기 때문이라고 전문가들은 분석합니다.", "전문가들이 지적한 문제는 무엇입니까?", "반납 장소가 제한되어 있다.", "대여료가 지나치게 비싸다.", "대여소 수가 감소했다.", "자전거가 너무 무겁다.", "빌린 곳에서만 nghĩa là chỉ tại nơi thuê xe."],
  ["이번 강연은 신청자가 많아 온라인으로도 중계합니다. 현장 좌석을 받지 못한 분들께는 행사 전날 문자로 접속 주소를 보내 드립니다.", "이 안내의 목적은 무엇입니까?", "온라인 참여 방법을 알리려고", "행사 취소 이유를 설명하려고", "강연자를 모집하려고", "좌석 변경을 요청하려고", "접속 주소 là đường dẫn tham gia buổi phát trực tuyến."],
];

const intermediateReading: Exercise[] = [
  ["오래된 시장을 철거하는 (     ) 건물을 보수해 청년 상인들에게 저렴하게 빌려주기로 했다.", "빈칸에 알맞은 표현을 고르십시오.", "대신에", "김에", "바람에", "탓에", "대신에 diễn tả phương án thay thế phá bỏ bằng cải tạo."],
  ["기온이 오르자 냉방 기기 판매량이 급증했다. 반면 일부 수리점에서는 부품을 구하지 못해 수리 기간이 길어지고 있다.", "제목으로 알맞은 것을 고르십시오.", "더위에 냉방 기기 판매 급증, 수리는 지연", "냉방 기기 판매 감소로 수리점 폐업", "부품 가격 하락으로 수리 기간 단축", "기온 하락에 냉방 수요 줄어", "Tiêu đề cần phản ánh cả doanh số tăng và thời gian sửa chữa kéo dài."],
  ["새로 만든 산책로에는 가로등이 없다. 밤에도 밝게 해 달라는 요청이 있었지만 시는 야행성 동물의 생활을 보호하기 위해 조명을 설치하지 않기로 했다.", "가로등을 설치하지 않은 이유를 고르십시오.", "밤에 활동하는 동물을 보호하기 위해", "시민들이 설치를 반대해서", "예산이 부족해서", "산책로를 폐쇄할 예정이어서", "야행성 동물 là động vật hoạt động về đêm."],
  ["(가) 그 결과 버려지는 음식의 양이 절반으로 줄었다.\n(나) 한 학교에서는 급식이 많이 남아 고민이었다.\n(다) 원인을 조사해 보니 학생마다 먹는 양이 달랐다.\n(라) 그래서 학생들이 직접 양을 정하도록 했다.", "글의 순서로 알맞은 것을 고르십시오.", "나 → 다 → 라 → 가", "가 → 다 → 나 → 라", "다 → 가 → 라 → 나", "나 → 라 → 가 → 다", "Trình tự là vấn đề, nguyên nhân, giải pháp rồi kết quả."],
  ["짧은 영상은 복잡한 주제에 관심을 갖게 하는 데 효과적이다. 그러나 그것만으로는 배경이나 맥락을 이해하기 어렵다. 관련 자료를 스스로 찾아 읽는 과정이 뒤따라야 한다.", "필자의 중심 생각을 고르십시오.", "영상을 본 뒤 추가로 자료를 읽어야 한다.", "짧은 영상 제작을 금지해야 한다.", "영상은 흥미를 끌지 못한다.", "복잡한 주제일수록 짧게 설명해야 한다.", "뒤따라야 한다 nhấn mạnh cần đọc thêm sau khi xem."],
  ["회의가 끝나자마자 참가자들이 하나둘 자리를 떴다.", "‘끝나자마자’와 의미가 가장 비슷한 것을 고르십시오.", "끝나는 즉시", "끝날 테니까", "끝나는 동안", "끝날 정도로", "자마자 và 는 즉시 đều diễn tả ngay khi một việc kết thúc."],
  ["주민 설문에서 공원 이용 목적을 하나만 고르게 했다. 산책이 45%, 운동이 30%, 휴식이 15%였으며 나머지는 모두 기타라고 답했다.", "조사 결과와 같은 것을 고르십시오.", "기타라고 답한 비율은 10%이다.", "운동은 산책보다 5%포인트 낮다.", "절반 이상이 산책을 선택했다.", "휴식이 운동보다 많다.", "Ba nhóm chiếm 90%, nên nhóm khác chiếm 10%."],
  ["작품을 만지면 표면이 손상될 수 있습니다. 촉감을 경험하고 싶으신 분은 전시장 입구에 마련된 복제품을 이용해 주십시오.", "이 글의 목적을 고르십시오.", "작품 보호를 위한 관람 방법을 안내하려고", "미술품의 가격을 비교하려고", "복제품 판매를 홍보하려고", "전시장 위치 변경을 공지하려고", "Khách có thể chạm vào bản sao để bảo vệ tác phẩm gốc."],
];

function authored(rows: Exercise[], skill: Section): ScenarioQuestion[] {
  return rows.map(([text, prompt, answer, b, c, d, explanationVi]) => ({
    prompt, answer, options: [answer, b, c, d], explanationVi,
    ...(skill === "listening" ? { audioText: text } : { contextKo: text }),
  }));
}

function fromLessons(phase: 1 | 2 | 3, skill: Section): ScenarioQuestion[] {
  return LESSON_SCENARIOS[phase].flatMap((lesson) =>
    skill === "listening" ? lesson.listeningQuestions : lesson.readingQuestions.map((q) => ({
      ...q, contextKo: lesson.readingSentences.map((s) => s.ko).join(" "),
    }))
  );
}

export function longPaper(short: MockExam[], type: MockExam["examType"]): MockExam {
  const advanced = type === "TOPIK_II";
  const papers = short.filter((exam) => exam.examType === type);
  const id = advanced ? "topik-2-long-1" : "topik-1-long-1";
  function section(skill: Section): QuestionItem[] {
    const listening = skill === "listening";
    const extra = advanced
      ? (listening ? intermediateListening : intermediateReading)
      : (listening ? elementaryListening : elementaryReading);
    const pool = [
      ...fromLessons(advanced ? 3 : 1, skill).slice(0, advanced || !listening ? 20 : 14),
      ...authored(extra, skill),
      ...papers.flatMap((paper) => paper.questions.filter((q) => q.skill === skill)),
    ];
    const count = advanced ? 50 : listening ? 30 : 40;
    if (pool.length < count) pool.push(...fromLessons(2, skill).slice(0, count - pool.length));
    return pool.slice(0, count).map((q, i) => {
      // Stable option order across reloads. Lesson seeds often put the answer first.
      const opts = q.options ?? [];
      const offset = (i * 7 + Math.floor(i / 3) + (listening ? 1 : 2)) % opts.length;
      return {
        ...q, id: id + "-" + skill + "-" + (i + 1), examId: id, skill, questionType: "mcq",
        options: [...opts.slice(offset), ...opts.slice(0, offset)],
        points: Math.round((i + 1) * 100 / count) - Math.round(i * 100 / count),
      };
    });
  }
  return {
    id, examType: type, totalScore: 200, unlockDay: advanced ? 121 : 1,
    title: advanced ? "TOPIK II — Luyện dài 50 Nghe + 50 Đọc" : "TOPIK I — Luyện dài 30 Nghe + 40 Đọc",
    durationMinutes: advanced ? 130 : 100, passThresholds: papers[0].passThresholds,
    questions: [...section("listening"), ...section("reading")],
  };
}

export function questionKind(q: QuestionItem): string {
  const text = q.prompt;
  if (q.skill === "listening") {
    if (/đáp|trả lời|할 말/i.test(text)) return "Nghe · Lời đáp";
    if (/tiếp theo|이어.*할 일/i.test(text)) return "Nghe · Hành động tiếp theo";
    if (/thái độ|chủ đề|ý chính|중심|태도|목적/i.test(text)) return "Nghe · Ý chính và thái độ";
    return "Nghe · Thông tin chi tiết";
  }
  if (/sắp xếp|순서/i.test(text)) return "Đọc · Sắp xếp câu";
  if (/điền|ngữ pháp|chỗ trống|빈칸|gần nhất|비슷한/i.test(text)) return "Đọc · Từ và ngữ pháp";
  if (/tiêu đề|chủ đề|ý chính|mục đích|제목|중심|목적/i.test(text)) return "Đọc · Ý chính và mục đích";
  return "Đọc · Thông tin chi tiết";
}
