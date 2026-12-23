import type { TopikLevel } from "@/types/curriculum";
import { toPhoneticHangul } from "@/lib/korean-phonetics";
import type { RawVocabSeed } from "./vocab-bank";

type CompactVocab = [
  korean: string,
  vietnamese: string,
  pos: string,
  level: TopikLevel,
  topic: string,
  exampleKo: string,
  exampleVi: string,
];

/**
 * Words written for the first-phase days whose topic the older word lists barely cover
 * (weather, nature, health, school, greetings, hobbies, restaurants, shopping). They are taught
 * on the new card ids listed in NEW_DAY_WORDS (vocab-days.ts); the `topic` label is what makes a
 * card count as on-topic for its day. A word that also exists, unused, in the NIKL list is
 * replaced by this entry, which carries a natural example and a checked Vietnamese translation.
 * A word that already sits on a day list must never be added here (scripts/check-vocab-days.mjs).
 */
const COMPACT_TOPICAL_VOCAB: CompactVocab[] = [
  // ==================== Sức khỏe ====================
  ["재채기", "Hắt hơi", "noun", "TOPIK_2", "Sức khỏe", "꽃가루 때문에 재채기가 자꾸 나와요.", "Vì phấn hoa nên tôi cứ hắt hơi mãi."],
  ["콧물", "Nước mũi", "noun", "TOPIK_2", "Sức khỏe", "감기에 걸려서 콧물이 많이 나요.", "Tôi bị cảm nên chảy nhiều nước mũi."],
  ["약사", "Dược sĩ", "noun", "TOPIK_2", "Sức khỏe", "약사가 약을 먹는 방법을 설명해 주었어요.", "Dược sĩ đã giải thích cách uống thuốc cho tôi."],
  ["병문안", "Việc đi thăm người bệnh", "noun", "TOPIK_2", "Sức khỏe", "친구가 입원해서 주말에 병문안을 갈 거예요.", "Bạn tôi nhập viện nên cuối tuần tôi sẽ đi thăm bạn."],
  ["체온", "Thân nhiệt", "noun", "TOPIK_2", "Sức khỏe", "간호사가 아이의 체온을 재 보았어요.", "Y tá đã đo thân nhiệt cho đứa trẻ."],
  ["진찰", "Việc khám bệnh", "noun", "TOPIK_2", "Sức khỏe", "의사 선생님께 진찰을 받고 약을 먹었어요.", "Tôi được bác sĩ khám bệnh rồi uống thuốc."],
  ["안과", "Khoa mắt", "noun", "TOPIK_2", "Sức khỏe", "눈이 아파서 안과에 갔어요.", "Mắt tôi đau nên tôi đã đến khoa mắt."],
  ["외과", "Khoa ngoại", "noun", "TOPIK_2", "Sức khỏe", "다리를 다쳐서 외과에 갔어요.", "Tôi bị thương ở chân nên đã đến khoa ngoại."],
  ["충치", "Sâu răng", "noun", "TOPIK_2", "Sức khỏe", "단것을 많이 먹으면 충치가 생겨요.", "Ăn nhiều đồ ngọt thì sẽ bị sâu răng."],
  ["설사", "Tiêu chảy", "noun", "TOPIK_2", "Sức khỏe", "차가운 음식을 먹고 설사를 했어요.", "Tôi ăn đồ lạnh rồi bị tiêu chảy."],
  ["응급실", "Phòng cấp cứu", "noun", "TOPIK_2", "Sức khỏe", "밤에 열이 많이 나서 응급실에 갔어요.", "Ban đêm tôi sốt cao nên đã đến phòng cấp cứu."],
  ["마스크", "Khẩu trang", "noun", "TOPIK_1", "Sức khỏe", "감기에 걸렸을 때는 마스크를 쓰세요.", "Khi bị cảm thì hãy đeo khẩu trang."],
  ["반창고", "Băng dán vết thương", "noun", "TOPIK_2", "Sức khỏe", "손가락에 반창고를 붙였어요.", "Tôi đã dán băng lên ngón tay."],
  ["알레르기", "Dị ứng", "noun", "TOPIK_2", "Sức khỏe", "저는 땅콩 알레르기가 있어요.", "Tôi bị dị ứng đậu phộng."],
  ["건강검진", "Khám sức khỏe định kỳ", "noun", "TOPIK_2", "Sức khỏe", "일 년에 한 번 건강검진을 받아요.", "Mỗi năm tôi khám sức khỏe định kỳ một lần."],
  ["구급차", "Xe cứu thương", "noun", "TOPIK_2", "Sức khỏe", "구급차가 사이렌을 울리며 병원으로 달려갔어요.", "Xe cứu thương vừa hú còi vừa chạy tới bệnh viện."],
  ["소아과", "Khoa nhi", "noun", "TOPIK_2", "Sức khỏe", "아이가 열이 나서 소아과에 데려갔어요.", "Con tôi bị sốt nên tôi đưa bé đến khoa nhi."],

  // ==================== Thời tiết & Thiên nhiên ====================
  ["흐리다", "Âm u, nhiều mây", "adj", "TOPIK_2", "Thời tiết", "오늘은 하늘이 흐리고 곧 비가 올 것 같아요.", "Hôm nay trời âm u và có vẻ sắp mưa."],
  ["장마", "Mùa mưa dầm (đầu hè)", "noun", "TOPIK_2", "Thời tiết", "한국은 여름에 장마가 시작돼요.", "Ở Hàn Quốc, mùa mưa dầm bắt đầu vào mùa hè."],
  ["태풍", "Bão", "noun", "TOPIK_2", "Thời tiết", "태풍이 와서 학교가 쉬었어요.", "Bão đến nên trường học được nghỉ."],
  ["안개", "Sương mù", "noun", "TOPIK_2", "Thời tiết", "안개가 끼어서 앞이 잘 안 보여요.", "Có sương mù nên phía trước khó nhìn thấy."],
  ["무덥다", "Oi bức", "adj", "TOPIK_2", "Thời tiết", "장마가 끝나면 날씨가 무더워져요.", "Khi mùa mưa kết thúc thì thời tiết trở nên oi bức."],
  ["쌀쌀하다", "Se lạnh", "adj", "TOPIK_2", "Thời tiết", "가을 아침에는 바람이 쌀쌀해요.", "Buổi sáng mùa thu gió se lạnh."],
  ["포근하다", "Ấm áp, dịu nhẹ", "adj", "TOPIK_2", "Thời tiết", "겨울인데도 오늘은 날씨가 포근해요.", "Dù là mùa đông nhưng hôm nay thời tiết ấm áp dịu nhẹ."],
  ["일기예보", "Dự báo thời tiết", "noun", "TOPIK_2", "Thời tiết", "일기예보에서 내일 비가 온다고 했어요.", "Dự báo thời tiết nói ngày mai trời sẽ mưa."],
  ["천둥", "Sấm", "noun", "TOPIK_2", "Thời tiết", "천둥소리가 커서 아기가 울었어요.", "Tiếng sấm to quá nên em bé đã khóc."],
  ["번개", "Chớp, tia chớp", "noun", "TOPIK_2", "Thời tiết", "어두운 하늘에서 번개가 번쩍했어요.", "Trên bầu trời tối, tia chớp lóe sáng."],
  ["무지개", "Cầu vồng", "noun", "TOPIK_2", "Thời tiết", "비가 그친 뒤에 하늘에 무지개가 떴어요.", "Sau khi mưa tạnh, cầu vồng xuất hiện trên trời."],
  ["폭우", "Mưa lớn, mưa như trút", "noun", "TOPIK_2", "Thời tiết", "폭우 때문에 길이 물에 잠겼어요.", "Vì mưa lớn nên đường bị ngập nước."],
  ["폭설", "Tuyết rơi dày", "noun", "TOPIK_2", "Thời tiết", "폭설이 내려서 버스가 다니지 못했어요.", "Tuyết rơi dày nên xe buýt không chạy được."],
  ["눈사람", "Người tuyết", "noun", "TOPIK_1", "Thời tiết", "아이들이 마당에서 눈사람을 만들었어요.", "Bọn trẻ đã làm người tuyết ở sân."],
  ["황사", "Bụi vàng (cát bụi từ sa mạc)", "noun", "TOPIK_2", "Thời tiết", "봄에는 황사가 심해서 마스크를 써요.", "Mùa xuân bụi vàng rất nặng nên tôi đeo khẩu trang."],
  ["바닷가", "Bờ biển, ven biển", "noun", "TOPIK_2", "Thiên nhiên", "여름휴가 때 가족과 바닷가에 갔어요.", "Kỳ nghỉ hè tôi đã đi biển cùng gia đình."],
  ["호수", "Hồ", "noun", "TOPIK_2", "Thiên nhiên", "호수 옆을 천천히 걸으니까 기분이 좋아요.", "Đi dạo chậm rãi bên hồ khiến tôi thấy dễ chịu."],
  ["숲", "Rừng", "noun", "TOPIK_2", "Thiên nhiên", "숲 속에서 새 소리가 들려요.", "Trong rừng nghe thấy tiếng chim hót."],
  ["폭포", "Thác nước", "noun", "TOPIK_2", "Thiên nhiên", "산 위에 커다란 폭포가 있어요.", "Trên núi có một thác nước lớn."],
  ["새싹", "Mầm non, chồi non", "noun", "TOPIK_2", "Thiên nhiên", "봄이 되자 나무에 새싹이 나왔어요.", "Xuân đến, trên cây nhú ra những chồi non."],
  ["노을", "Ráng chiều", "noun", "TOPIK_2", "Thiên nhiên", "바닷가에서 붉은 노을을 바라봤어요.", "Tôi đã ngắm ráng chiều đỏ rực ở bờ biển."],
  ["해돋이", "Bình minh, cảnh mặt trời mọc", "noun", "TOPIK_2", "Thiên nhiên", "새해 첫날에 산에 올라가서 해돋이를 봤어요.", "Ngày đầu năm mới tôi leo núi để ngắm mặt trời mọc."],
  ["별빛", "Ánh sao", "noun", "TOPIK_2", "Thiên nhiên", "시골에서는 밤하늘의 별빛이 아주 밝아요.", "Ở quê, ánh sao trên bầu trời đêm rất sáng."],
  ["열매", "Quả (trên cây)", "noun", "TOPIK_2", "Thiên nhiên", "가을에 나무에서 열매를 땄어요.", "Mùa thu tôi hái quả trên cây."],

  // ==================== Sở thích & Giải trí ====================
  ["캠핑", "Cắm trại", "noun", "TOPIK_2", "Sở thích", "주말에 가족과 캠핑을 갈 거예요.", "Cuối tuần tôi sẽ đi cắm trại cùng gia đình."],
  ["놀이공원", "Công viên giải trí", "noun", "TOPIK_2", "Giải trí", "친구들과 놀이공원에 가서 하루 종일 놀았어요.", "Tôi đến công viên giải trí chơi cả ngày cùng bạn bè."],
  ["헬스장", "Phòng tập gym", "noun", "TOPIK_2", "Sở thích", "퇴근한 뒤에 헬스장에서 운동해요.", "Sau khi tan làm tôi tập thể dục ở phòng gym."],
  ["요가", "Yoga", "noun", "TOPIK_2", "Sở thích", "저는 아침마다 요가를 해요.", "Sáng nào tôi cũng tập yoga."],
  ["볼링", "Bowling", "noun", "TOPIK_2", "Giải trí", "친구들과 볼링을 치러 갔어요.", "Tôi đã đi chơi bowling cùng bạn bè."],
  ["줄넘기", "Nhảy dây", "noun", "TOPIK_2", "Sở thích", "공원에서 줄넘기를 하면 땀이 많이 나요.", "Nhảy dây ở công viên thì ra nhiều mồ hôi."],
  ["마라톤", "Chạy marathon", "noun", "TOPIK_2", "Sở thích", "저는 취미로 마라톤 대회에 나가요.", "Tôi tham gia các giải marathon như một sở thích."],
  ["해수욕장", "Bãi tắm biển", "noun", "TOPIK_2", "Du lịch", "여름에 해수욕장에서 수영을 했어요.", "Mùa hè tôi đã bơi ở bãi tắm biển."],
  ["배낭", "Ba lô (đi núi, du lịch)", "noun", "TOPIK_2", "Du lịch", "배낭에 물과 간식을 넣고 산에 갔어요.", "Tôi bỏ nước và đồ ăn vặt vào ba lô rồi lên núi."],
  ["텐트", "Lều", "noun", "TOPIK_2", "Du lịch", "산 아래에 텐트를 치고 하룻밤 잤어요.", "Chúng tôi dựng lều dưới chân núi và ngủ một đêm."],
  ["불꽃놀이", "Bắn pháo hoa", "noun", "TOPIK_2", "Giải trí", "한강에서 불꽃놀이를 구경했어요.", "Tôi đã xem bắn pháo hoa ở sông Hàn."],
  ["롤러코스터", "Tàu lượn siêu tốc", "noun", "TOPIK_2", "Giải trí", "롤러코스터를 타니까 정말 무서웠어요.", "Đi tàu lượn siêu tốc thật là đáng sợ."],

  // ==================== Chào hỏi & Giới thiệu ====================
  ["소개하다", "Giới thiệu", "verb", "TOPIK_1", "Giới thiệu", "제 친구를 소개할게요.", "Tôi sẽ giới thiệu bạn của tôi."],
  ["인사하다", "Chào hỏi", "verb", "TOPIK_1", "Chào hỏi", "아침에 선생님께 인사했어요.", "Buổi sáng tôi đã chào thầy cô giáo."],
  ["반갑습니다", "Rất vui được gặp", "phrase", "TOPIK_1", "Chào hỏi", "안녕하세요? 만나서 반갑습니다.", "Xin chào! Rất vui được gặp bạn."],
  ["환영합니다", "Chào mừng", "phrase", "TOPIK_1", "Chào hỏi", "한국에 오신 것을 환영합니다.", "Chào mừng bạn đã đến Hàn Quốc."],
  ["고맙습니다", "Cảm ơn", "phrase", "TOPIK_1", "Chào hỏi", "길을 알려 주셔서 고맙습니다.", "Cảm ơn bạn đã chỉ đường cho tôi."],
  ["미안합니다", "Xin lỗi (lỗi nhẹ)", "phrase", "TOPIK_1", "Chào hỏi", "약속을 지키지 못해서 미안합니다.", "Xin lỗi vì tôi đã không giữ được lời hẹn."],
  ["자기소개", "Tự giới thiệu bản thân", "noun", "TOPIK_2", "Giới thiệu", "한국어 수업 첫날에 자기소개를 했어요.", "Ngày đầu của lớp tiếng Hàn, tôi đã tự giới thiệu bản thân."],
  ["뵙다", "Gặp (kính ngữ)", "verb", "TOPIK_2", "Chào hỏi", "처음 뵙겠습니다. 저는 응우옌입니다.", "Rất hân hạnh được gặp ngài. Tôi là Nguyễn."],
  ["존댓말", "Kính ngữ (cách nói trang trọng)", "noun", "TOPIK_2", "Chào hỏi", "어른께는 존댓말을 써야 해요.", "Với người lớn tuổi thì phải dùng kính ngữ."],
  ["반말", "Cách nói thân mật (không dùng kính ngữ)", "noun", "TOPIK_2", "Chào hỏi", "친한 친구끼리는 반말을 해요.", "Bạn thân với nhau thì nói chuyện kiểu thân mật, không dùng kính ngữ."],
  ["사귀다", "Kết bạn, làm quen, hẹn hò", "verb", "TOPIK_2", "Giới thiệu", "한국에서 새 친구를 많이 사귀었어요.", "Ở Hàn Quốc tôi đã kết bạn được nhiều bạn mới."],
  ["친하다", "Thân thiết", "adj", "TOPIK_2", "Giới thiệu", "저는 그 친구와 아주 친해요.", "Tôi rất thân với người bạn đó."],
  ["헤어지다", "Chia tay, tạm biệt", "verb", "TOPIK_2", "Chào hỏi", "친구와 지하철역에서 헤어졌어요.", "Tôi đã chia tay bạn ở ga tàu điện ngầm."],
  ["안부", "Lời hỏi thăm", "noun", "TOPIK_2", "Chào hỏi", "부모님께 전화를 드려서 안부를 여쭈었어요.", "Tôi gọi điện hỏi thăm sức khỏe bố mẹ."],

  // ==================== Trường học & Học tập ====================
  ["교복", "Đồng phục học sinh", "noun", "TOPIK_2", "Trường học", "우리 학교는 교복을 입어야 해요.", "Trường tôi phải mặc đồng phục."],
  ["급식", "Bữa ăn ở trường", "noun", "TOPIK_2", "Trường học", "학교 급식이 맛있어서 점심시간이 기다려져요.", "Bữa ăn ở trường rất ngon nên tôi mong đến giờ ăn trưa."],
  ["교문", "Cổng trường", "noun", "TOPIK_2", "Trường học", "친구가 교문 앞에서 저를 기다리고 있었어요.", "Bạn tôi đang đợi tôi trước cổng trường."],
  ["교무실", "Phòng giáo viên", "noun", "TOPIK_2", "Trường học", "선생님이 저를 교무실로 부르셨어요.", "Thầy giáo đã gọi tôi đến phòng giáo viên."],
  ["체육", "Môn thể dục", "noun", "TOPIK_1", "Trường học", "체육 시간에 운동장에서 달리기를 했어요.", "Trong giờ thể dục chúng tôi chạy ở sân trường."],
  ["연습장", "Vở nháp, vở luyện viết", "noun", "TOPIK_2", "Học tập", "연습장에 한글을 열 번씩 썼어요.", "Tôi đã viết mỗi chữ Hangeul mười lần vào vở nháp."],
  ["짝꿍", "Bạn cùng bàn", "noun", "TOPIK_2", "Trường học", "제 짝꿍은 수학을 아주 잘해요.", "Bạn cùng bàn của tôi học toán rất giỏi."],
  ["운동회", "Hội thao của trường", "noun", "TOPIK_2", "Trường học", "가을에 학교에서 운동회가 열려요.", "Vào mùa thu, trường tổ chức hội thao."],
  ["등교","Việc đi học, đến trường", "noun", "TOPIK_2", "Trường học", "비 오는 날에는 등교 시간이 더 오래 걸려요.", "Vào ngày mưa thì thời gian đến trường lâu hơn."],
  ["하교", "Việc tan học, đi học về", "noun", "TOPIK_2", "Trường học", "하교 후에 친구와 떡볶이를 먹었어요.", "Sau khi tan học tôi đã ăn tteokbokki với bạn."],
  ["졸업식", "Lễ tốt nghiệp", "noun", "TOPIK_2", "Trường học", "부모님이 제 졸업식에 오셨어요.", "Bố mẹ đã đến dự lễ tốt nghiệp của tôi."],
  ["입학식", "Lễ nhập học", "noun", "TOPIK_2", "Trường học", "3월 2일에 입학식이 있어요.", "Ngày 2 tháng 3 có lễ nhập học."],
  ["중간고사", "Thi giữa kỳ", "noun", "TOPIK_2", "Học tập", "다음 주부터 중간고사가 시작돼요.", "Từ tuần sau bắt đầu thi giữa kỳ."],
  ["기말고사", "Thi cuối kỳ", "noun", "TOPIK_2", "Học tập", "기말고사를 준비하느라 도서관에서 공부했어요.", "Tôi học ở thư viện để chuẩn bị cho kỳ thi cuối kỳ."],
  ["시험지", "Giấy thi, đề thi", "noun", "TOPIK_2", "Học tập", "선생님이 시험지를 나눠 주셨어요.", "Thầy giáo đã phát đề thi."],
  ["학과", "Khoa, ngành học", "noun", "TOPIK_2", "Giáo dục", "저는 한국어학과에 다니고 있어요.", "Tôi đang học khoa tiếng Hàn."],
  ["휴학", "Bảo lưu, nghỉ học tạm thời", "noun", "TOPIK_2", "Giáo dục", "저는 일 년 동안 휴학하고 여행을 했어요.", "Tôi bảo lưu một năm và đi du lịch."],
  ["수강", "Việc đăng ký học một môn", "noun", "TOPIK_2", "Giáo dục", "이번 학기에 한국 문화 수업을 수강해요.", "Học kỳ này tôi học môn văn hóa Hàn Quốc."],
  ["열람실", "Phòng đọc", "noun", "TOPIK_2", "Trường học", "열람실에서는 조용히 해야 해요.", "Trong phòng đọc thì phải giữ yên lặng."],
  ["대출", "Việc mượn sách (ở thư viện)", "noun", "TOPIK_2", "Trường học", "도서관에서 책 대출을 하려면 학생증이 필요해요.", "Muốn mượn sách ở thư viện thì cần thẻ sinh viên."],
  ["반납", "Việc trả lại", "noun", "TOPIK_2", "Trường học", "빌린 책을 도서관에 반납했어요.", "Tôi đã trả quyển sách mượn lại cho thư viện."],

  // ==================== Ăn uống ====================
  ["음식점", "Quán ăn, nhà hàng", "noun", "TOPIK_2", "Ăn uống", "집 근처에 맛있는 음식점이 생겼어요.", "Gần nhà tôi vừa mở một quán ăn ngon."],
  ["떡볶이", "Tteokbokki (bánh gạo xào cay)", "noun", "TOPIK_2", "Ăn uống", "저는 매운 떡볶이를 좋아해요.", "Tôi thích tteokbokki cay."],
  ["김치찌개", "Canh kim chi", "noun", "TOPIK_2", "Ăn uống", "점심에 김치찌개를 먹었어요.", "Bữa trưa tôi đã ăn canh kim chi."],
  ["된장찌개", "Canh tương đậu", "noun", "TOPIK_2", "Ăn uống", "어머니가 끓여 주신 된장찌개가 제일 맛있어요.", "Canh tương đậu mẹ nấu là ngon nhất."],
  ["만두", "Mandu (bánh bao, há cảo kiểu Hàn)", "noun", "TOPIK_2", "Ăn uống", "만두를 간장에 찍어 먹었어요.", "Tôi chấm mandu vào nước tương rồi ăn."],

  // ==================== Mua sắm & Trang phục ====================
  ["세일", "Giảm giá, đợt sale", "noun", "TOPIK_2", "Mua sắm", "이 가게는 이번 주에 세일을 해요.", "Cửa hàng này tuần này đang giảm giá."],
  ["환불", "Hoàn tiền", "noun", "TOPIK_2", "Mua sắm", "옷이 작아서 환불을 받았어요.", "Áo nhỏ quá nên tôi đã được hoàn tiền."],
  ["치수", "Kích cỡ, số đo", "noun", "TOPIK_2", "Trang phục", "신발 치수가 어떻게 되세요?", "Cỡ giày của bạn là bao nhiêu ạ?"],
  ["쇼핑몰", "Trung tâm thương mại, trang mua sắm online", "noun", "TOPIK_2", "Mua sắm", "인터넷 쇼핑몰에서 가방을 샀어요.", "Tôi đã mua cái túi ở trang mua sắm online."],
  ["신상품", "Hàng mới, sản phẩm mới", "noun", "TOPIK_2", "Mua sắm", "이번에 나온 신상품이 정말 예뻐요.", "Mẫu hàng mới ra lần này đẹp thật."],
  ["패션", "Thời trang", "noun", "TOPIK_2", "Trang phục", "저는 패션에 관심이 많아요.", "Tôi rất quan tâm đến thời trang."],
  ["액세서리", "Phụ kiện", "noun", "TOPIK_2", "Trang phục", "액세서리 가게에서 귀걸이를 샀어요.", "Tôi đã mua đôi bông tai ở cửa hàng phụ kiện."],
  ["벨트", "Thắt lưng, dây nịt", "noun", "TOPIK_2", "Trang phục", "바지가 커서 벨트를 맸어요.", "Quần rộng nên tôi thắt dây lưng."],
  ["잠옷", "Đồ ngủ", "noun", "TOPIK_2", "Trang phục", "잠옷으로 갈아입고 침대에 누웠어요.", "Tôi thay đồ ngủ rồi nằm lên giường."],
  ["멋지다", "Phong cách, bảnh, tuyệt", "adj", "TOPIK_2", "Trang phục", "그 모자가 정말 멋져요.", "Chiếc mũ đó thật phong cách."],
  ["쿠폰", "Phiếu giảm giá", "noun", "TOPIK_2", "Mua sắm", "쿠폰을 쓰면 천 원을 깎아 줘요.", "Dùng phiếu giảm giá thì được bớt một nghìn won."],
  ["가격표", "Nhãn giá, bảng giá", "noun", "TOPIK_2", "Mua sắm", "옷에 붙은 가격표를 확인했어요.", "Tôi đã kiểm tra nhãn giá dán trên áo."],
];

export const TOPICAL_VOCAB_BANK: RawVocabSeed[] = COMPACT_TOPICAL_VOCAB.map(
  ([korean, vietnamese, pos, level, topic, exampleKo, exampleVi]) => ({
    korean,
    pronunciation: toPhoneticHangul(korean),
    vietnamese,
    pos,
    level,
    topic,
    exampleKo,
    exampleVi,
  })
);
