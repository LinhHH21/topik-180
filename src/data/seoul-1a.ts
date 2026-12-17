// Each exercise refers to the number on the original Seoul 1A Student's Book recording.
type Exercise = [
  track: number, studentPage: number, workbookPracticePage: number,
  prompt: string, answer: string, distractor1: string, distractor2: string, cue: string,
];

// Printed page numbers. Workbook pages are for related practice only, its recordings differ.
const groups: { title: string; lesson: string; exercises: Exercise[] }[] = [
  {
    title: "Hangeul và phát âm",
    lesson: "한글 배우기",
    exercises: [
      [2, 31, 18, "Ba nguyên âm đầu tiên được đọc theo thứ tự nào?", "아 · 어 · 오", "아 · 오 · 어", "어 · 아 · 우", "아, 어, 오, 우, 으, 이"],
      [3, 33, 19, "Âm tiết nào đứng ngay sau 라?", "마", "바", "다", "다 → 라 → 마 → 바"],
      [4, 36, 23, "Hai âm tiết cuối là gì?", "요 · 유", "야 · 여", "유 · 요", "야, 여, 요, 유"],
      [5, 38, 25, "Bạn nghe thấy nhóm âm nào?", "카 · 타 · 파 · 차", "가 · 다 · 바 · 자", "까 · 따 · 빠 · 짜", "카, 타, 파, 차 là các âm bật hơi."],
      [6, 40, 27, "Âm căng nào được đọc cuối cùng?", "짜", "싸", "빠", "까, 따, 빠, 싸, 짜"],
      [7, 42, 29, "Từ nào được đánh vần ngay sau 우유?", "커피", "여자", "치마", "우유 (sữa) → 커피 (cà phê)"],
      [8, 43, 31, "Âm nào được đọc ngay sau 와?", "워", "위", "의", "와 → 워"],
      [9, 46, 33, "Từ cuối cùng có phụ âm cuối nào?", "ㅇ", "ㅁ", "ㄴ", "방 có phụ âm cuối ㅇ, đọc là ng."],
    ],
  },
  {
    title: "Chào hỏi và giới thiệu",
    lesson: "Bài 1 · 안녕하세요?",
    exercises: [
      [10, 55, 42, "Câu chào cuối cùng dành cho ai?", "Người ra về", "Người ở lại", "Người mới đến", "안녕히 가세요. Chào người ra về."],
      [11, 56, 44, "Người nói tên là gì?", "유진", "유리", "수진", "저는 유진이에요. Tôi là Yujin."],
      [12, 57, 44, "Nana là người nước nào?", "Trung Quốc", "Nhật Bản", "Hàn Quốc", "저는 중국 사람이에요. Tôi là người Trung Quốc."],
      [13, 58, 46, "Steven xác nhận mình là người nước nào?", "Mỹ", "Anh", "Úc", "네, 저는 미국 사람입니다. Vâng, tôi là người Mỹ."],
      [14, 59, 48, "Michael trả lời thế nào khi được hỏi về quốc tịch?", "Tôi không phải người Mỹ", "Tôi là người Mỹ", "Tôi là người Hàn", "미국 사람이 아닙니다. 아닙니다 dùng để phủ định."],
      [15, 60, 48, "Michael làm nghề gì?", "Nhà báo", "Giáo viên", "Bác sĩ", "기자입니다. Tôi là nhà báo."],
      [16, 61, 40, "Trong đoạn thứ hai, Michael nói mình là người nước nào?", "Anh", "Mỹ", "Nhật Bản", "영국 사람입니다. Tôi là người Anh."],
      [17, 62, 40, "Nicole dạy môn gì?", "Tiếng Anh", "Tiếng Hàn", "Tiếng Pháp", "영어 선생님입니다. Tôi là giáo viên tiếng Anh."],
      [18, 67, 40, "Nghề nào được nhắc đến trong cả hai câu?", "Ca sĩ", "Diễn viên", "Nhà báo", "가수 nghĩa là ca sĩ. Nghe lại để so sánh ngữ điệu hai câu."],
      [19, 67, 40, "Ở đoạn cuối, Akira làm nghề gì?", "Nhân viên công ty", "Giáo viên", "Phóng viên", "저는 회사원이에요. Tôi là nhân viên công ty."],
    ],
  },
  {
    title: "Đồ vật và dụng cụ học tập",
    lesson: "Bài 2 · 이거는 뭐예요?",
    exercises: [
      [20, 73, 56, "Người trả lời có ô không?", "Không có", "Có một chiếc", "Có hai chiếc", "아니요, 없어요. Không, tôi không có."],
      [21, 74, 58, "Đồ vật được gọi tên là gì?", "Từ điển", "Vở", "Đồng hồ", "사전이에요. Đó là từ điển."],
      [22, 76, 58, "Ở cuối đoạn, người nói xác nhận vật đó là gì?", "Bút bi", "Bút chì", "Thước kẻ", "아니요, 볼펜이에요. Là bút bi."],
      [23, 77, 60, "Người nói muốn lấy vật gì?", "Sách", "Bút", "Tẩy", "책 주세요. Cho tôi xin sách."],
      [24, 78, 62, "Hai món được yêu cầu là gì?", "Tẩy và bút chì", "Tẩy và thước", "Bút chì và vở", "지우개하고 연필 주세요. 하고 nối hai món đồ."],
      [25, 79, 62, "Khách chọn tờ báo nào?", "한국신문", "나라신문", "서울신문", "한국신문 주세요. Khách chọn tờ 한국신문."],
      [26, 80, 54, "Trong đoạn thứ tư, vật đó thực ra là gì?", "Máy tính", "Ti vi", "Bàn học", "컴퓨터예요. Đó là máy tính."],
      [27, 81, 54, "Cửa hàng thiếu tạp chí của nước nào?", "Nhật Bản", "Mỹ", "Hàn Quốc", "일본 잡지는 없어요? 네, 없어요. Cửa hàng không có tạp chí Nhật."],
      [28, 87, 54, "Từ thứ hai có nghĩa là gì?", "Đồng hồ", "Ghế", "Bút chì", "시계 nghĩa là đồng hồ."],
      [29, 87, 54, "Trong đoạn cuối, người nói hỏi mua gì?", "Trứng", "Sữa", "Bánh mì", "계란 있어요? Có trứng không?"],
    ],
  },
  {
    title: "Sinh hoạt và học tập",
    lesson: "Bài 3 · 한국어를 공부해요",
    exercises: [
      [30, 93, 88, "Người trả lời đang làm gì?", "Học bài", "Làm việc", "Tập thể dục", "네, 공부해요. Vâng, tôi đang học."],
      [31, 94, 90, "Người nói đang học tiếng gì?", "Tiếng Hàn", "Tiếng Nhật", "Tiếng Anh", "한국어를 공부해요. Tôi học tiếng Hàn."],
      [32, 95, 90, "Mariko đọc sách bằng tiếng gì?", "Tiếng Nhật", "Tiếng Hàn", "Tiếng Trung", "일본어 책을 읽어요. Tôi đọc sách tiếng Nhật."],
      [33, 96, 92, "Người nói ăn cơm ở đâu?", "Nhà ăn sinh viên", "Ở nhà", "Quán cà phê", "학생 식당에서 밥을 먹어요. 에서 chỉ nơi diễn ra hành động."],
      [34, 97, 94, "Người trả lời phủ nhận việc gì?", "Ngủ", "Ăn", "Học bài", "안 자요. Tôi không ngủ."],
      [35, 98, 94, "Akira đang học ở đâu?", "Ở nhà", "Thư viện", "Trường học", "집에서 공부해요. Tôi học ở nhà."],
      [36, 99, 86, "Trong đoạn thứ ba, Akira đang làm gì?", "Tập thể dục", "Làm việc", "Xem ti vi", "일 안 해요. 운동해요. Tôi đang tập thể dục."],
      [37, 100, 86, "Julien dạy tiếng Pháp ở đâu?", "Nhà học sinh", "Thư viện", "Quán cà phê", "학생 집에서 가르쳐요. Tôi dạy ở nhà học sinh."],
      [38, 105, 86, "Bạn nghe thấy cụm nào ở ví dụ thứ hai?", "책을", "책이", "책에", "책을 được đọc nối âm thành [채글]."],
      [39, 105, 86, "Trong đoạn thứ ba, người nói ăn cơm ở đâu?", "Ở nhà", "Ở trường", "Ở nhà hàng", "집에서 먹어요. Tôi ăn ở nhà."],
    ],
  },
  {
    title: "Địa điểm và vị trí",
    lesson: "Bài 4 · 어디에 있어요?",
    exercises: [
      [40, 111, 102, "Hai người xác nhận đây là khu nào?", "인사동", "명동", "홍대", "여기가 인사동이에요. Đây là Insadong."],
      [41, 112, 104, "Tháp N Seoul nằm ở đâu?", "남산", "한강", "부산", "남산에 있어요. Tháp nằm trên núi Namsan."],
      [42, 113, 104, "Người nói làm gì ở Insadong?", "Uống trà", "Mua sách", "Xem phim", "차를 마셔요. Tôi uống trà."],
      [43, 114, 106, "Người trả lời đang đi đâu?", "Bưu điện", "Sân bay", "Ngân hàng", "우체국에 가요. Tôi đi đến bưu điện."],
      [44, 115, 108, "Bưu điện ở vị trí nào so với ngân hàng?", "Phía trước", "Phía sau", "Bên cạnh", "은행 앞에 있어요. 앞 nghĩa là phía trước."],
      [45, 116, 108, "Vì sao Steven ra sân bay?", "Bạn đến Hàn Quốc", "Anh ấy đi Nhật", "Anh ấy đi làm", "친구가 한국에 와요. Bạn tôi đến Hàn Quốc."],
      [46, 117, 100, "Đại sứ quán Trung Quốc nằm ở đâu?", "Sau bưu điện trung tâm", "Trước ngân hàng", "Bên cạnh sân bay", "중앙 우체국 뒤에 있어요. 뒤 nghĩa là phía sau."],
      [47, 118, 100, "Sau khi đính chính, người phụ nữ nói điện thoại ở đâu?", "Trên bàn", "Trong túi", "Dưới cửa sổ", "책상 위에 있어요. Điện thoại ở trên bàn."],
      [48, 123, 100, "Hai từ được đọc theo thứ tự nào?", "학교 · 학생", "학생 · 학교", "학교 · 학원", "학교 (trường học) → 학생 (học sinh)"],
      [49, 123, 100, "Ở đoạn cuối, hiệu sách ở cạnh đâu?", "Nhà ăn sinh viên", "Thư viện", "Bưu điện", "학생 식당 옆에 있어요. 옆 nghĩa là bên cạnh."],
    ],
  },
  {
    title: "Ngày tháng và lịch hẹn",
    lesson: "Bài 5 · 주말에 친구를 만났어요",
    exercises: [
      [50, 129, 134, "Hôm nay là thứ mấy theo đoạn hội thoại?", "Thứ Sáu", "Thứ Năm", "Thứ Bảy", "금요일이에요. Hôm nay là thứ Sáu."],
      [51, 130, 136, "Người trả lời làm gì vào thứ Bảy?", "Xem phim với bạn", "Đi mua sắm", "Ở nhà học bài", "친구하고 영화를 봐요. Tôi xem phim với bạn."],
      [52, 131, 136, "Vì sao người được mời không thể đến bữa tiệc?", "Đã hẹn xem phim", "Phải đi làm", "Có bài thi", "친구하고 같이 영화를 봐요. Người nói đã hẹn đi xem phim với bạn."],
      [53, 132, 138, "Hôm qua người trả lời đã đi đâu?", "COEX Mall", "Công viên sông Hàn", "Tháp N Seoul", "코엑스몰에 갔어요. Tôi đã đến COEX Mall."],
      [54, 133, 140, "Cuối tuần người nói đã làm gì cùng bạn?", "Xem phim và mua sắm", "Ăn tối và hát karaoke", "Học bài và chơi thể thao", "영화 보고 쇼핑했어요. Tôi đã xem phim và mua sắm."],
      [55, 134, 140, "Julien đã làm gì vào cuối tuần?", "Nghỉ ở nhà", "Đi mua sắm", "Xem phim ở rạp", "저는 집에서 쉬었어요. Tôi đã nghỉ ở nhà."],
      [56, 135, 132, "Sinh nhật của Nana là ngày nào?", "23 tháng 10", "16 tháng 7", "27 tháng 2", "10월 23일이에요. Trong tiếng Hàn, tháng đứng trước ngày."],
      [57, 136, 132, "Mariko có bài thi vào thứ mấy?", "Thứ Tư", "Thứ Ba", "Thứ Sáu", "수요일에 시험이 있어요. Tôi có bài thi vào thứ Tư."],
      [58, 141, 132, "Ba số được đọc theo thứ tự nào?", "12 · 14 · 16", "12 · 13 · 15", "10 · 14 · 17", "십이, 십사, 십육"],
      [59, 141, 132, "Ngày sinh ở đoạn cuối là ngày nào?", "16 tháng 12", "13 tháng 11", "14 tháng 12", "12월 16일이에요. Ngày 16 tháng 12."],
    ],
  },
  {
    title: "Gọi món và mua sắm",
    lesson: "Bài 6 · 얼마예요?",
    exercises: [
      [60, 147, 148, "Sau khi chào khách, người nói mời khách làm gì?", "Ngồi xuống", "Chờ một chút", "Xem thực đơn", "여기 앉으세요. Mời ngồi ở đây."],
      [61, 148, 150, "Khách gọi mấy phần cơm trộn?", "Hai phần", "Một phần", "Ba phần", "비빔밥 두 그릇 주세요. 두 그릇 nghĩa là hai bát."],
      [62, 149, 150, "Khách gọi thêm món nào ngoài cơm trộn?", "Canh sườn bò", "Thịt nướng", "Mì lạnh", "갈비탕 한 그릇 là một bát canh sườn bò."],
      [63, 151, 152, "Loại trái cây nào được khen ngon?", "Dưa hấu", "Táo", "Cam", "수박이 맛있어요. Dưa hấu ngon."],
      [64, 152, 154, "Sau khi gọi cam, khách muốn mua thêm gì?", "Táo", "Nho", "Chuối", "사과도 주세요. Cho tôi cả táo nữa."],
      [65, 153, 154, "Sáu quả cam có giá bao nhiêu?", "5.000 won", "2.000 won", "6.000 won", "여섯 개에 오천 원이에요. Sáu quả giá 5.000 won."],
      [66, 155, 146, "Ở đoạn thứ ba, giá đúng của cà phê đá là bao nhiêu?", "3.800 won", "4.800 won", "3.200 won", "삼천팔백 원. Nhân viên nhắc lại giá 3.800 won."],
      [67, 156, 146, "Julien đã ăn món gì vào bữa trưa?", "Cơm trộn", "Thịt lợn chiên xù", "Canh sườn bò", "비빔밥을 먹었어요. Tôi đã ăn cơm trộn."],
      [68, 162, 146, "Từ đầu tiên là tên nước nào?", "Úc", "Hàn Quốc", "Nhật Bản", "호주 nghĩa là nước Úc."],
      [69, 162, 146, "Ở đoạn thứ ba, người trả lời thích gặp vào hôm nào?", "Thứ Bảy", "Chủ nhật", "Thứ Sáu", "토요일이 좋아요. Thứ Bảy thì tốt."],
    ],
  },
  {
    title: "Thời tiết và bốn mùa",
    lesson: "Bài 7 · 날씨가 어떻습니까?",
    exercises: [
      [70, 169, 180, "Thời tiết hôm nay thế nào?", "Rất nóng", "Rất lạnh", "Có tuyết", "아주 더워요. Trời rất nóng."],
      [71, 170, 182, "Dù trời lạnh, bầu trời thế nào?", "Rất trong", "Nhiều mây", "Có mưa", "춥지만 아주 맑아요. Trời lạnh nhưng rất trong."],
      [72, 171, 182, "Thời tiết ở Tokyo hôm nay khác hôm qua ra sao?", "Hôm nay không nóng", "Hôm nay nóng hơn", "Hôm nay có tuyết", "어제는 더웠지만 오늘은 안 더워요. Hôm qua nóng nhưng hôm nay không nóng."],
      [73, 173, 184, "Hiện tượng thời tiết nào được nhắc đến?", "Mưa", "Tuyết", "Gió mạnh", "비가 옵니다. Trời mưa."],
      [74, 174, 186, "Dạo này thời tiết ở Paris ra sao?", "Lạnh và có tuyết", "Ấm và nắng", "Nóng và mưa", "춥고 눈이 옵니다. Trời lạnh và có tuyết rơi."],
      [75, 175, 186, "Vào mùa đông, mọi người đi đâu?", "Khu trượt tuyết", "Bãi biển", "Công viên", "사람들은 스키장에 갑니다. Mọi người đến khu trượt tuyết."],
      [76, 176, 178, "Trong đoạn thứ tư, thời tiết ở Pháp thế nào?", "Trời trong và ấm", "Nhiều mây và lạnh", "Trời mưa", "맑고 따뜻해요. Trời trong và ấm áp."],
      [77, 177, 178, "Chủ nhật ở Busan, Nana đã đi đâu?", "Ra biển", "Đi chợ", "Đến bảo tàng", "일요일에는 바다에 갔어요. Chủ nhật tôi đã ra biển."],
      [78, 182, 178, "Bạn nghe thấy cụm từ nào ở ví dụ thứ ba?", "연습 문제", "시험 문제", "연습 시간", "연습 문제 nghĩa là bài tập thực hành."],
      [79, 182, 178, "Trong đoạn cuối, món hàng giá bao nhiêu?", "100.000 won", "10.000 won", "1.000 won", "십만 원입니다. 십만 là mười vạn, tức 100.000."],
    ],
  },
  {
    title: "Sở thích và hẹn gặp",
    lesson: "Bài 8 · 영화 볼까요?",
    exercises: [
      [80, 189, 194, "Người nói rủ bạn làm gì cuối tuần?", "Xem phim", "Đi dạo", "Chơi quần vợt", "같이 영화 볼까요? Chúng mình cùng xem phim nhé?"],
      [81, 190, 196, "Hai người đồng ý cùng làm gì?", "Đi bộ", "Đạp xe", "Chạy bộ", "우리 같이 걸을까요? Chúng mình đi bộ cùng nhau nhé?"],
      [82, 191, 196, "Hai người định đến sông Hàn bằng cách nào?", "Đi bộ", "Đi xe buýt", "Đi tàu điện", "가까워요. 걸어서 가요. Gần lắm, mình đi bộ đến đó."],
      [83, 192, 198, "Hai người đang chọn gì?", "Phim để xem", "Món để ăn", "Bài hát để nghe", "무슨 영화를 볼까요? Chúng mình xem phim gì đây?"],
      [84, 193, 200, "Điều gì ở Myeongdong khiến người nói ngạc nhiên?", "Rất đông người", "Rất yên tĩnh", "Rất ít cửa hàng", "사람이 정말 많네요! Đông người thật đấy!"],
      [85, 194, 200, "Hai người rủ nhau làm gì ở công viên sông Hàn?", "Đạp xe", "Đá bóng", "Chơi cầu lông", "우리 자전거 탈까요? Chúng mình đạp xe nhé?"],
      [86, 196, 192, "Vì sao Minsu từ chối đá bóng vào thứ Bảy?", "Đã có kế hoạch leo núi", "Phải đi học", "Không thích thể thao", "이번 토요일에는 등산을 가요. Thứ Bảy này tôi đi leo núi."],
      [87, 197, 192, "Cuối cùng hai người hẹn đi hát karaoke vào hôm nào?", "Chủ nhật", "Thứ Bảy", "Thứ Sáu", "그럼 일요일에 만나요. Vậy Chủ nhật mình gặp nhau nhé."],
      [88, 202, 192, "Từ nào mở đầu câu thứ hai?", "같이", "지금", "다시", "같이 숙제해요. Cùng làm bài tập nhé."],
      [89, 202, 192, "Trong đoạn thứ hai, người trả lời đề nghị đi bằng gì?", "Tàu điện ngầm", "Xe buýt", "Taxi", "지하철을 타요. Mình đi tàu điện ngầm nhé."],
    ],
  },
];

const sections = [
  "Ngữ pháp 1a", "Ngữ pháp 1b", "Nói 1", "Ngữ pháp 2a", "Ngữ pháp 2b",
  "Nói 2", "Nghe 1", "Nghe 2", "Phát âm 1", "Phát âm 2",
];
const hangulSections = [
  "Nguyên âm 1", "Phụ âm 1", "Nguyên âm 2", "Phụ âm 2",
  "Phụ âm 3", "Ôn tập", "Nguyên âm 3", "Phụ âm cuối",
];

export const SEOUL_GROUPS = groups.map(({ title, lesson, exercises }, unit) => ({
  title,
  lesson,
  tracks: exercises.map(([track, studentPage, workbookPracticePage, prompt, answer, other, third, cue], index) => {
    const section = unit === 0 ? hangulSections[index] : sections[index];
    const number = String(track).padStart(2, "0");
    const options = [other, third];
    // Keep the order stable across server rendering, hydration and retries.
    options.splice((track * 37 % 89) % 3, 0, answer);
    return {
      track, number, unit, section, studentPage, workbookPracticePage,
      prompt, options, answer, cue, src: `/audio/seoul-1a/${number}.mp3`,
    };
  }),
}));

export const SEOUL_TRACKS = SEOUL_GROUPS.flatMap((group) => group.tracks);
