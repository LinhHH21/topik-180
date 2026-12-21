// Complete Vietnamese Newbie Reference for Hangul, Syllable Combining,
// 7 Representative Patchim Sounds, and 7 Core Pronunciation Rules.

import { analyzeKoreanWordPhonetics } from "@/lib/korean-phonetics";

export interface HangulCharGuide {
  char: string;
  nameKo: string;
  romaja: string;
  viCue: string;
  sampleSyllable: string;
  tipVi: string;
  orientation?: "vertical" | "horizontal" | "compound";
  components?: string;
}

export const CONSONANTS_BASIC: HangulCharGuide[] = [
  { char: "ㄱ", nameKo: "기역", romaja: "g / k", viCue: "g / c nhẹ", sampleSyllable: "가", tipVi: "Đầu từ hơi nghiêng 'k' nhẹ, giữa từ đọc 'g', làm patchim đọc '-c'." },
  { char: "ㄴ", nameKo: "니은", romaja: "n", viCue: "n", sampleSyllable: "나", tipVi: "Đọc giống chữ 'n' tiếng Việt ở cả đầu chữ lẫn patchim." },
  { char: "ㄷ", nameKo: "디귿", romaja: "d / t", viCue: "đ / t nhẹ", sampleSyllable: "다", tipVi: "Đầu từ hơi 't' nhẹ, giữa từ đọc 'đ', làm patchim đọc '-t'." },
  { char: "ㄹ", nameKo: "리을", romaja: "r / l", viCue: "r / l", sampleSyllable: "라", tipVi: "Đầu âm đọc lướt giống 'r', làm patchim cuối chữ đọc uốn lưỡi '-l'." },
  { char: "ㅁ", nameKo: "미음", romaja: "m", viCue: "m", sampleSyllable: "마", tipVi: "Đọc giống 'm' tiếng Việt, hình ô vuông nhớ như cái miệng (mouth)." },
  { char: "ㅂ", nameKo: "비읍", romaja: "b / p", viCue: "b / p nhẹ", sampleSyllable: "바", tipVi: "Đầu từ hơi 'p' nhẹ, giữa từ đọc 'b', làm patchim khép môi '-p'." },
  { char: "ㅅ", nameKo: "시옷", romaja: "s / sh", viCue: "x / s nhẹ", sampleSyllable: "사", tipVi: "Đọc nhẹ như 'x', đi với ㅣ/ㅑ/ㅕ/ㅛ/ㅠ đọc hơi giống 'sh' (시 = shi)." },
  { char: "ㅇ", nameKo: "이응", romaja: "câm / -ng", viCue: "câm (đầu) / -ng (đáy)", sampleSyllable: "아", tipVi: "Đứng đầu/trên là ÂM CÂM; đứng dưới làm patchim đọc là '-ng'!" },
  { char: "ㅈ", nameKo: "지읒", romaja: "j / ch", viCue: "ch nhẹ / d", sampleSyllable: "자", tipVi: "Giống 'ch' không bật hơi (nhẹ hơn ㅊ), giữa từ mềm gần 'd/j'." },
  { char: "ㅊ", nameKo: "치읓", romaja: "ch", viCue: "ch bật hơi", sampleSyllable: "차", tipVi: "Giống ㅈ nhưng bật hơi mạnh từ miệng (nhớ dấu gạch nhỏ trên đầu)." },
  { char: "ㅋ", nameKo: "키읔", romaja: "k", viCue: "kh / k bật hơi", sampleSyllable: "카", tipVi: "Phiên bản bật hơi mạnh của ㄱ — đặt tay trước miệng thấy luồng gió." },
  { char: "ㅌ", nameKo: "티읕", romaja: "t", viCue: "th / t bật hơi", sampleSyllable: "타", tipVi: "Phiên bản bật hơi mạnh của ㄷ — nghe gần giống 'th' trong 'thỏ'." },
  { char: "ㅍ", nameKo: "피읖", romaja: "p", viCue: "p bật hơi", sampleSyllable: "파", tipVi: "Phiên bản bật hơi mạnh của ㅂ — mím môi bật luồng hơi ra." },
  { char: "ㅎ", nameKo: "히읗", romaja: "h", viCue: "h", sampleSyllable: "하", tipVi: "Đọc như 'h' tiếng Việt; khi làm patchim gặp nguyên âm thường bị CÂM." },
];

export const CONSONANTS_TENSE: HangulCharGuide[] = [
  { char: "ㄲ", nameKo: "쌍기역", romaja: "kk", viCue: "c căng (không bật hơi)", sampleSyllable: "까", tipVi: "Gồng nhẹ cổ họng, đọc dứt khoát như chữ 'c' trong 'cá' tiếng Việt." },
  { char: "ㄸ", nameKo: "쌍디귿", romaja: "tt", viCue: "t căng (không bật hơi)", sampleSyllable: "따", tipVi: "Đọc chắc và dứt khoát giống chữ 't' trong 'tôi' tiếng Việt." },
  { char: "ㅃ", nameKo: "쌍비읍", romaja: "pp", viCue: "p căng", sampleSyllable: "빠", tipVi: "Mím môi căng rồi bật ra không có luồng gió thừa (như 'b/p' chắc)." },
  { char: "ㅆ", nameKo: "쌍시옷", romaja: "ss", viCue: "x căng / sắc", sampleSyllable: "싸", tipVi: "Xì âm 's' mạnh và sắc hơn ㅅ (비싸요 = pi-ssa-yo)." },
  { char: "ㅉ", nameKo: "쌍지읒", romaja: "jj", viCue: "ch căng", sampleSyllable: "짜", tipVi: "Đọc chắc và đanh như 'ch' nặng, không có hơi gió như ㅊ." },
];

export const VOWELS_BASIC: HangulCharGuide[] = [
  { char: "ㅏ", nameKo: "아", romaja: "a", viCue: "a", sampleSyllable: "아", orientation: "vertical", tipVi: "Nét ngắn chỉ sang PHẢI — nguyên âm dọc, luôn đứng bên phải phụ âm." },
  { char: "ㅑ", nameKo: "야", romaja: "ya", viCue: "ya", sampleSyllable: "야", orientation: "vertical", tipVi: "2 nét ngắn sang phải = thêm âm 'y' trước ㅏ (i + a → ya)." },
  { char: "ㅓ", nameKo: "어", romaja: "eo", viCue: "ơ (mở miệng)", sampleSyllable: "어", orientation: "vertical", tipVi: "Nét ngắn chỉ sang TRÁI — mở miệng dọc tự nhiên (không tròn môi như ㅗ)." },
  { char: "ㅕ", nameKo: "여", romaja: "yeo", viCue: "yơ", sampleSyllable: "여", orientation: "vertical", tipVi: "2 nét sang trái = i + ơ → yơ (như 여자 = yeo-ja)." },
  { char: "ㅗ", nameKo: "오", romaja: "o", viCue: "ô (tròn môi)", sampleSyllable: "오", orientation: "horizontal", tipVi: "Nét ngắn chỉ LÊN — nguyên âm ngang, nằm DƯỚI phụ âm (KHÔNG phải patchim!)." },
  { char: "ㅛ", nameKo: "요", romaja: "yo", viCue: "yô", sampleSyllable: "요", orientation: "horizontal", tipVi: "2 nét chỉ lên = i + ô → yô (đuôi lịch sự ~요)." },
  { char: "ㅜ", nameKo: "우", romaja: "u", viCue: "u (chu môi)", sampleSyllable: "우", orientation: "horizontal", tipVi: "Nét ngắn chỉ XUỐNG — nguyên âm ngang, nằm dưới phụ âm (구, 부)." },
  { char: "ㅠ", nameKo: "유", romaja: "yu", viCue: "yu", sampleSyllable: "유", orientation: "horizontal", tipVi: "2 nét chỉ xuống = i + u → yu (우유 = u-yu: sữa)." },
  { char: "ㅡ", nameKo: "으", romaja: "eu", viCue: "ư (kéo khóe miệng)", sampleSyllable: "으", orientation: "horizontal", tipVi: "Nét ngang trơn — kéo ngang hai khóe miệng giống cười mỉm rồi đọc 'ư'." },
  { char: "ㅣ", nameKo: "이", romaja: "i", viCue: "i", sampleSyllable: "이", orientation: "vertical", tipVi: "Nét dọc thẳng đứng — đọc giống 'i' tiếng Việt." },
];

export const VOWELS_COMPOUND: HangulCharGuide[] = [
  { char: "ㅐ", nameKo: "애", romaja: "ae", viCue: "e (hơi mở)", sampleSyllable: "애", orientation: "vertical", components: "ㅏ + ㅣ", tipVi: "Đọc gần như 'e' tiếng Việt (hiện đại đọc gần giống ㅔ)." },
  { char: "ㅔ", nameKo: "에", romaja: "e", viCue: "ê / e", sampleSyllable: "에", orientation: "vertical", components: "ㅓ + ㅣ", tipVi: "Đọc giống 'ê / e' gọn hơn một chút (어제 = eo-je)." },
  { char: "ㅒ", nameKo: "얘", romaja: "yae", viCue: "ye", sampleSyllable: "얘", orientation: "vertical", components: "ㅑ + ㅣ", tipVi: "Thêm 'y' vào ㅐ (얘기 = yae-gi: câu chuyện)." },
  { char: "ㅖ", nameKo: "예", romaja: "ye", viCue: "yê", sampleSyllable: "예", orientation: "vertical", components: "ㅕ + ㅣ", tipVi: "Đọc như 'yê' (이에요 / 예요, 시계 = đồng hồ)." },
  { char: "ㅘ", nameKo: "와", romaja: "wa", viCue: "oa / wa", sampleSyllable: "와", orientation: "compound", components: "ㅗ + ㅏ", tipVi: "Ghép ㅗ dưới + ㅏ phải → đọc nhanh 'ô-a' thành 'oa' (과일 = hoa quả)." },
  { char: "ㅙ", nameKo: "왜", romaja: "wae", viCue: "oe / we", sampleSyllable: "왜", orientation: "compound", components: "ㅗ + ㅐ", tipVi: "Đọc nhanh 'uê / oe' (왜 = tại sao)." },
  { char: "ㅚ", nameKo: "외", romaja: "oe", viCue: "uê / oe", sampleSyllable: "외", orientation: "compound", components: "ㅗ + ㅣ", tipVi: "Trong tiếng Hàn hiện đại đọc gần giống 'uê / we' (회사 = hoe-sa)." },
  { char: "ㅝ", nameKo: "워", romaja: "wo", viCue: "uơ / wo", sampleSyllable: "워", orientation: "compound", components: "ㅜ + ㅓ", tipVi: "Ghép ㅜ dưới + ㅓ phải → đọc nhanh 'u-ơ' thành 'uơ' (고마워요)." },
  { char: "ㅞ", nameKo: "웨", romaja: "we", viCue: "uê / we", sampleSyllable: "웨", orientation: "compound", components: "ㅜ + ㅔ", tipVi: "Đọc giống 'uê' (웨딩 = wedding), trùng âm với 왜/외." },
  { char: "ㅟ", nameKo: "위", romaja: "wi", viCue: "uy / wi", sampleSyllable: "위", orientation: "compound", components: "ㅜ + ㅣ", tipVi: "Đọc như 'uy' trong tiếng Việt (위 = phía trên, 가위 = cái kéo)." },
  { char: "ㅢ", nameKo: "의", romaja: "ui", viCue: "ưi (hoặc ê/i)", sampleSyllable: "의", orientation: "compound", components: "ㅡ + ㅣ", tipVi: "Đầu từ đọc 'ưi' (의사 = bác sĩ); sở hữu cách đọc 'ê'; giữa từ hay đọc 'i'." },
];

export interface ConfusedPairGuide {
  id: string;
  title: string;
  tipVi: string;
  items: { ko: string; romaja: string; viCue: string }[];
}

export const CONFUSED_PAIRS: ConfusedPairGuide[] = [
  {
    id: "eo-o",
    title: "ㅓ (ơ mở) vs ㅗ (ô tròn môi)",
    tipVi: "ㅓ mở miệng dọc thoải mái, KHÔNG chu môi. ㅗ phải chu môi tròn hẳn như huýt sáo.",
    items: [
      { ko: "어머니", romaja: "eo-meo-ni", viCue: "Mẹ (mở miệng)" },
      { ko: "오늘", romaja: "o-neul", viCue: "Hôm nay (tròn môi)" },
    ],
  },
  {
    id: "g-k-kk",
    title: "ㄱ (nhẹ) vs ㅋ (bật hơi) vs ㄲ (căng)",
    tipVi: "ㄱ đọc nhẹ, ㅋ thổi gió mạnh vào lòng bàn tay, ㄲ siết họng không có gió.",
    items: [
      { ko: "가다", romaja: "ga-da", viCue: "Đi (nhẹ)" },
      { ko: "카메라", romaja: "ka-me-ra", viCue: "Máy ảnh (bật hơi)" },
      { ko: "까치", romaja: "kka-chi", viCue: "Chim ác là (căng họng)" },
    ],
  },
  {
    id: "d-t-tt",
    title: "ㄷ (nhẹ) vs ㅌ (bật hơi) vs ㄸ (căng)",
    tipVi: "ㄷ nhẹ gần như 't/đ', ㅌ thổi hơi như 'th', ㄸ dứt khoát như 't' tiếng Việt.",
    items: [
      { ko: "달", romaja: "dal", viCue: "Mặt trăng (nhẹ)" },
      { ko: "탈", romaja: "tal", viCue: "Mặt nạ (bật hơi)" },
      { ko: "딸", romaja: "ttal", viCue: "Con gái (căng)" },
    ],
  },
  {
    id: "b-p-pp",
    title: "ㅂ (nhẹ) vs ㅍ (bật hơi) vs ㅃ (căng)",
    tipVi: "ㅂ nhẹ, ㅍ bật luồng hơi mạnh qua môi, ㅃ mím chặt môi bật dứt khoát.",
    items: [
      { ko: "불", romaja: "bul", viCue: "Lửa (nhẹ)" },
      { ko: "풀", romaja: "pul", viCue: "Cỏ (bật hơi)" },
      { ko: "뿔", romaja: "ppul", viCue: "Sừng (căng)" },
    ],
  },
  {
    id: "ae-e-ui",
    title: "ㅐ / ㅔ và nguyên âm đôi ㅘ / ㅝ / ㅢ",
    tipVi: "ㅐ và ㅔ hiện đại đọc gần giống nhau ('e/ê'); còn ㅘ = ô+a (oa), ㅝ = u+ơ (uơ), ㅢ = ư+i (ưi).",
    items: [
      { ko: "과일", romaja: "gwa-il", viCue: "Hoa quả (ㅘ)" },
      { ko: "추워요", romaja: "chu-wo-yo", viCue: "Lạnh (ㅝ)" },
      { ko: "의사", romaja: "ui-sa", viCue: "Bác sĩ (ㅢ)" },
    ],
  },
];

export interface PatchimSoundGroup {
  sound: string;
  viClosing: string;
  members: string[];
  examples: { ko: string; pron: string; vi: string }[];
  tipVi: string;
}

export const SEVEN_PATCHIM_SOUNDS: PatchimSoundGroup[] = [
  {
    sound: "ㄱ",
    viClosing: "âm cuối -c / -k (ngậm hơi)",
    members: ["ㄱ", "ㅋ", "ㄲ"],
    examples: [
      { ko: "책", pron: "책 [chaek]", vi: "sách" },
      { ko: "부엌", pron: "부억 [bu-eok]", vi: "nhà bếp" },
      { ko: "밖", pron: "박 [bak]", vi: "bên ngoài" },
    ],
    tipVi: "Dù viết ㄱ, ㅋ hay ㄲ ở tầng đáy, khi đứng cuối từ đều khép cuống họng thành 1 âm 'ㄱ' (-c).",
  },
  {
    sound: "ㄴ",
    viClosing: "âm cuối -n",
    members: ["ㄴ"],
    examples: [
      { ko: "산", pron: "산 [san]", vi: "núi" },
      { ko: "눈", pron: "눈 [nun]", vi: "mắt / tuyết" },
    ],
    tipVi: "Đầu lưỡi chạm lợi trên như chữ '-n' tiếng Việt.",
  },
  {
    sound: "ㄷ",
    viClosing: "âm cuối -t (ngậm hơi)",
    members: ["ㄷ", "ㅌ", "ㅅ", "ㅆ", "ㅈ", "ㅊ", "ㅎ"],
    examples: [
      { ko: "옷", pron: "옫 [ot]", vi: "quần áo" },
      { ko: "꽃", pron: "꼳 [kkot]", vi: "hoa" },
      { ko: "낮", pron: "낟 [nat]", vi: "ban ngày" },
    ],
    tipVi: "NHÓM HAY QUÊN NHẤT! Cả 7 chữ ㄷ, ㅌ, ㅅ, ㅆ, ㅈ, ㅊ, ㅎ ở đáy đều đọc thành '-t' (ㄷ), KHÔNG xì hơi 's'!",
  },
  {
    sound: "ㄹ",
    viClosing: "âm cuối -l (uốn lưỡi)",
    members: ["ㄹ"],
    examples: [
      { ko: "물", pron: "물 [mul]", vi: "nước" },
      { ko: "달", pron: "달 [dal]", vi: "tháng / mặt trăng" },
    ],
    tipVi: "Uốn nhẹ đầu lưỡi lên vòm miệng trên như chữ 'L' cuối trong tiếng Anh ('ball').",
  },
  {
    sound: "ㅁ",
    viClosing: "âm cuối -m",
    members: ["ㅁ"],
    examples: [
      { ko: "밤", pron: "밤 [bam]", vi: "ban đêm" },
      { ko: "이름", pron: "이름 [i-reum]", vi: "tên" },
    ],
    tipVi: "Khép hai môi nhẹ nhàng giống hệt '-m' tiếng Việt.",
  },
  {
    sound: "ㅂ",
    viClosing: "âm cuối -p (ngậm môi)",
    members: ["ㅂ", "ㅍ"],
    examples: [
      { ko: "밥", pron: "밥 [bap]", vi: "cơm" },
      { ko: "앞", pron: "압 [ap]", vi: "phía trước" },
    ],
    tipVi: "Cả ㅂ và ㅍ ở tầng đáy đều khép chặt môi thành âm '-p' (không bật hơi ra ngoài).",
  },
  {
    sound: "ㅇ",
    viClosing: "âm cuối -ng",
    members: ["ㅇ"],
    examples: [
      { ko: "방", pron: "방 [bang]", vi: "căn phòng" },
      { ko: "공책", pron: "공책 [gong-chaek]", vi: "vở" },
    ],
    tipVi: "Chữ tròn ㅇ ở trên thì câm, nhưng nằm dưới tầng đáy thì đọc vang mũi '-ng'!",
  },
];

export interface PronunciationRuleGuide {
  id: string;
  number: number;
  nameVi: string;
  nameKo: string;
  formula: string;
  memoryTipVi: string;
  examples: { written: string; spoken: string; romaja: string; meaningVi: string }[];
}

export const SEVEN_PRONUNCIATION_RULES: PronunciationRuleGuide[] = [
  {
    id: "liaison",
    number: 1,
    nameVi: "Nối âm",
    nameKo: "연음",
    formula: "Patchim + ㅇ (nguyên âm) → Patchim nhảy sang làm phụ âm đầu",
    memoryTipVi: "Thấy chữ trước có tầng đáy (trừ ㅇ và ㅎ) mà chữ sau bắt đầu bằng ㅇ → đẩy luôn chữ đáy sang ghép với chữ sau!",
    examples: [
      { written: "한국어", spoken: "한구거", romaja: "han-gu-geo", meaningVi: "tiếng Hàn" },
      { written: "먹어요", spoken: "머거요", romaja: "meo-geo-yo", meaningVi: "ăn" },
      { written: "이름이", spoken: "이르미", romaja: "i-reu-mi", meaningVi: "tên (chủ ngữ)" },
    ],
  },
  {
    id: "nasalization",
    number: 2,
    nameVi: "Mũi hóa",
    nameKo: "비음화",
    formula: "ㅂ+ㄴ/ㅁ → ㅁ | ㄱ+ㄴ/ㅁ → ㅇ | ㄷ+ㄴ/ㅁ → ㄴ",
    memoryTipVi: "Đuôi ~습니다 gặp hoài mỗi ngày! Patchim ㅂ đứng trước ㄴ khó đọc nên đổi mềm thành ㅁ → 감사합니다 đọc là [감사함니다].",
    examples: [
      { written: "감사합니다", spoken: "감사함니다", romaja: "gam-sa-ham-ni-da", meaningVi: "cảm ơn" },
      { written: "한국말", spoken: "한궁말", romaja: "han-gung-mal", meaningVi: "tiếng Hàn" },
      { written: "작년", spoken: "장년", romaja: "jang-nyeon", meaningVi: "năm ngoái" },
    ],
  },
  {
    id: "tensification",
    number: 3,
    nameVi: "Căng hóa",
    nameKo: "경음화",
    formula: "Patchim ㄱ/ㄷ/ㅂ + ㄱ/ㄷ/ㅂ/ㅅ/ㅈ → đọc căng ㄲ/ㄸ/ㅃ/ㅆ/ㅉ",
    memoryTipVi: "Khi chữ trước kết thúc cứng (-c, -t, -p), chữ sau tự động đọc mạnh và căng lên cho chắc nhịp.",
    examples: [
      { written: "학교", spoken: "학꾜", romaja: "hak-kkyo", meaningVi: "trường học" },
      { written: "식당", spoken: "식땅", romaja: "sik-ttang", meaningVi: "nhà hàng" },
      { written: "숙제", spoken: "숙쩨", romaja: "suk-jje", meaningVi: "bài tập về nhà" },
    ],
  },
  {
    id: "liquidization",
    number: 4,
    nameVi: "Lưu âm hóa",
    nameKo: "유음화",
    formula: "ㄴ + ㄹ hoặc ㄹ + ㄴ → đều đọc thành ㄹ + ㄹ (L mượt)",
    memoryTipVi: "Cứ thấy chữ ㄴ đứng sát ㄹ (trước hay sau đều vậy) thì biến cả hai thành âm L cong lưỡi.",
    examples: [
      { written: "연락", spoken: "열락", romaja: "yeol-lak", meaningVi: "liên lạc" },
      { written: "설날", spoken: "설랄", romaja: "seol-lal", meaningVi: "Tết âm lịch" },
      { written: "신라", spoken: "실라", romaja: "sil-la", meaningVi: "Silla" },
    ],
  },
  {
    id: "aspiration",
    number: 5,
    nameVi: "Bật hơi hóa & ㅎ câm",
    nameKo: "격음화 / ㅎ 탈락",
    formula: "ㅎ + ㄱ/ㄷ/ㅂ/ㅈ → ㅋ/ㅌ/ㅍ/ㅊ | ㅎ + ㅇ → ㅎ biến mất",
    memoryTipVi: "Chữ ㅎ là 'chữ gió': gặp ㄱ/ㄷ/ㅂ/ㅈ thì thổi hơi thành ㅋ/ㅌ/ㅍ/ㅊ; còn gặp nguyên âm ㅇ thì tan biến luôn!",
    examples: [
      { written: "좋아요", spoken: "조아요", romaja: "jo-a-yo", meaningVi: "tốt / thích (ㅎ câm)" },
      { written: "축하", spoken: "추카", romaja: "chu-ka", meaningVi: "chúc mừng (ㄱ+ㅎ→ㅋ)" },
      { written: "어떻게", spoken: "어떠케", romaja: "eo-tteo-ke", meaningVi: "như thế nào (ㅎ+ㄱ→ㅋ)" },
    ],
  },
  {
    id: "palatalization",
    number: 6,
    nameVi: "Vòm hóa",
    nameKo: "구개음화",
    formula: "Patchim ㄷ/ㅌ + 이 → 지 / 치",
    memoryTipVi: "Từ hay gặp nhất là 같이 (cùng nhau): KHÔNG đọc là 'ga-ti' mà đọc thành [가치] (ga-chi)!",
    examples: [
      { written: "같이", spoken: "가치", romaja: "ga-chi", meaningVi: "cùng nhau" },
      { written: "해돋이", spoken: "해도지", romaja: "hae-do-ji", meaningVi: "bình minh" },
    ],
  },
  {
    id: "double-patchim",
    number: 7,
    nameVi: "Patchim đôi",
    nameKo: "겹받침",
    formula: "Trước nguyên âm (ㅇ) → tách đôi | Trước phụ âm → giữ 1 âm",
    memoryTipVi: "Nhớ 3 từ vua sơ cấp: 읽어요 [일거요] nhưng 읽다 [익따]; 없어요 [업써요] nhưng 없다 [업따]; 많아요 [마나요].",
    examples: [
      { written: "읽어요", spoken: "일거요", romaja: "il-geo-yo", meaningVi: "đọc (tách ㄹ + ㄱ)" },
      { written: "없어요", spoken: "업써요", romaja: "eop-sseo-yo", meaningVi: "không có (tách ㅂ + ㅆ)" },
      { written: "많아요", spoken: "마나요", romaja: "ma-na-yo", meaningVi: "nhiều (ㅎ câm, nối ㄴ)" },
    ],
  },
];

export interface RuleQuizItem {
  id: string;
  word: string;
  meaningVi: string;
  questionVi: string;
  options: string[];
  answer: string;
  ruleNameVi: string;
  explanationVi: string;
}

export const RULE_MINI_QUIZ: RuleQuizItem[] = [
  {
    id: "rq-1",
    word: "한국어",
    meaningVi: "tiếng Hàn Quốc",
    questionVi: "Từ '한국어' đọc chuẩn theo quy tắc Nối âm là gì?",
    options: ["[한구거]", "[한국어]", "[한궁어]", "[한쿠거]"],
    answer: "[한구거]",
    ruleNameVi: "Nối âm (연음)",
    explanationVi: "Patchim ㄱ của chữ 국 nhảy sang thay cho chữ ㅇ câm của chữ 어 → [한구거].",
  },
  {
    id: "rq-2",
    word: "감사합니다",
    meaningVi: "cảm ơn",
    questionVi: "Từ '감사합니다' đọc chuẩn là gì?",
    options: ["[감사합니다]", "[감사함니다]", "[감사하미다]", "[감삼니다]"],
    answer: "[감사함니다]",
    ruleNameVi: "Mũi hóa (비음화)",
    explanationVi: "Patchim ㅂ đứng trước ㄴ bị mũi hóa thành ㅁ → [감사함니다] (gam-sa-ham-ni-da).",
  },
  {
    id: "rq-3",
    word: "학교",
    meaningVi: "trường học",
    questionVi: "Từ '학교' đọc chuẩn theo quy tắc Căng hóa là gì?",
    options: ["[하교]", "[학꾜]", "[항교]", "[학쿄]"],
    answer: "[학꾜]",
    ruleNameVi: "Căng hóa (경음화)",
    explanationVi: "Sau patchim ㄱ, chữ ㄱ kế tiếp (교) đọc căng lên thành ㄲ → [학꾜].",
  },
  {
    id: "rq-4",
    word: "좋아요",
    meaningVi: "tốt / thích",
    questionVi: "Từ '좋아요' có patchim ㅎ gặp nguyên âm 아, đọc thế nào?",
    options: ["[조아요]", "[조하요]", "[졷아요]", "[초아요]"],
    answer: "[조아요]",
    ruleNameVi: "ㅎ câm (ㅎ 탈락)",
    explanationVi: "Patchim ㅎ khi đứng trước nguyên âm (ㅇ) sẽ câm hoàn toàn → [조아요] (jo-a-yo).",
  },
  {
    id: "rq-5",
    word: "같이",
    meaningVi: "cùng nhau",
    questionVi: "Từ '같이' đọc chuẩn theo quy tắc Vòm hóa là gì?",
    options: ["[가티]", "[가치]", "[갇이]", "[까지]"],
    answer: "[가치]",
    ruleNameVi: "Vòm hóa (구개음화)",
    explanationVi: "Patchim ㅌ gặp nguyên âm 이 đổi thành 치 → [가치] (ga-chi).",
  },
  {
    id: "rq-6",
    word: "옷",
    meaningVi: "quần áo",
    questionVi: "Chữ '옷' đứng một mình có patchim ㅅ thì đọc thành âm cuối nào?",
    options: ["[옫] (-t)", "[오스] (-s)", "[옹] (-ng)", "[옥] (-c)"],
    answer: "[옫] (-t)",
    ruleNameVi: "7 âm đại diện Patchim",
    explanationVi: "Nhóm ㄷ, ㅌ, ㅅ, ㅆ, ㅈ, ㅊ, ㅎ làm patchim cuối từ đều đọc thành âm đại diện ㄷ (-t) → [옫].",
  },
  {
    id: "rq-7",
    word: "읽어요",
    meaningVi: "đọc (hiện tại)",
    questionVi: "Từ '읽어요' (patchim đôi ㄺ + nguyên âm 어) đọc thế nào?",
    options: ["[일거요]", "[이거요]", "[익어요]", "[일꺼요]"],
    answer: "[일거요]",
    ruleNameVi: "Patchim đôi (겹받침)",
    explanationVi: "Trước nguyên âm ㅇ, patchim đôi ㄺ tách ra: ㄹ ở lại đáy, ㄱ nhảy sang 어 → [일거요].",
  },
  {
    id: "rq-8",
    word: "연락",
    meaningVi: "liên lạc",
    questionVi: "Từ '연락' có ㄴ gặp ㄹ, đọc chuẩn là gì?",
    options: ["[열락]", "[연낙]", "[영락]", "[열낙]"],
    answer: "[열락]",
    ruleNameVi: "Lưu âm hóa (유음화)",
    explanationVi: "ㄴ đứng cạnh ㄹ biến thành ㄹ + ㄹ mượt lưỡi → [열락] (yeol-lak).",
  },
];

// === Syllable Builder Constants (Unicode Hangul Composition) ===
export const BUILDER_INITIALS = [
  "ㄱ", "ㄲ", "ㄴ", "ㄷ", "ㄸ", "ㄹ", "ㅁ", "ㅂ", "ㅃ", "ㅅ",
  "ㅆ", "ㅇ", "ㅈ", "ㅉ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ",
] as const;

export const BUILDER_VOWELS = [
  "ㅏ", "ㅐ", "ㅑ", "ㅒ", "ㅓ", "ㅔ", "ㅕ", "ㅖ", "ㅗ", "ㅘ",
  "ㅙ", "ㅚ", "ㅛ", "ㅜ", "ㅝ", "ㅞ", "ㅟ", "ㅠ", "ㅡ", "ㅢ", "ㅣ",
] as const;

export const BUILDER_FINALS = [
  "", "ㄱ", "ㄲ", "ㄳ", "ㄴ", "ㄵ", "ㄶ", "ㄷ", "ㄹ", "ㄺ",
  "ㄻ", "ㄼ", "ㄽ", "ㄾ", "ㄿ", "ㅀ", "ㅁ", "ㅂ", "ㅄ", "ㅅ",
  "ㅆ", "ㅇ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ",
] as const;

// Common single + beginner-relevant finals for the quick builder UI
export const QUICK_BUILDER_FINALS: { idx: number; label: string; soundVi: string }[] = [
  { idx: 0, label: "Không", soundVi: "đáy trống" },
  { idx: 1, label: "ㄱ", soundVi: "-c" },
  { idx: 4, label: "ㄴ", soundVi: "-n" },
  { idx: 7, label: "ㄷ", soundVi: "-t" },
  { idx: 8, label: "ㄹ", soundVi: "-l" },
  { idx: 16, label: "ㅁ", soundVi: "-m" },
  { idx: 17, label: "ㅂ", soundVi: "-p" },
  { idx: 19, label: "ㅅ", soundVi: "-t (đọc như ㄷ)" },
  { idx: 21, label: "ㅇ", soundVi: "-ng" },
  { idx: 22, label: "ㅈ", soundVi: "-t (đọc như ㄷ)" },
  { idx: 23, label: "ㅊ", soundVi: "-t (đọc như ㄷ)" },
  { idx: 27, label: "ㅎ", soundVi: "-t / câm" },
  { idx: 9, label: "ㄺ", soundVi: "đôi (l+g / -c)" },
  { idx: 18, label: "ㅄ", soundVi: "đôi (-p)" },
];

const HORIZONTAL_VOWEL_INDICES = new Set([8, 12, 13, 17, 18]); // ㅗ, ㅛ, ㅜ, ㅠ, ㅡ
const COMPOUND_VOWEL_INDICES = new Set([9, 10, 11, 14, 15, 16, 19]); // ㅘ, ㅙ, ㅚ, ㅝ, ㅞ, ㅟ, ㅢ

export function composeSyllableByIndices(choIdx: number, jungIdx: number, jongIdx: number): string {
  return String.fromCharCode(0xac00 + choIdx * 588 + jungIdx * 28 + jongIdx);
}

export function getPatchimSoundLabel(patchimChar: string): string {
  if (!patchimChar) return "Không patchim";
  if (["ㄱ", "ㅋ", "ㄲ", "ㄳ", "ㄺ"].includes(patchimChar)) return "âm đáy ㄱ (-c)";
  if (["ㄴ", "ㄵ", "ㄶ"].includes(patchimChar)) return "âm đáy ㄴ (-n)";
  if (["ㄷ", "ㅌ", "ㅅ", "ㅆ", "ㅈ", "ㅊ", "ㅎ"].includes(patchimChar)) return "âm đáy ㄷ (-t)";
  if (["ㄹ", "ㄼ", "ㄽ", "ㄾ", "ㅀ"].includes(patchimChar)) return "âm đáy ㄹ (-l)";
  if (["ㅁ", "ㄻ"].includes(patchimChar)) return "âm đáy ㅁ (-m)";
  if (["ㅂ", "ㅍ", "ㅄ", "ㄿ"].includes(patchimChar)) return "âm đáy ㅂ (-p)";
  if (patchimChar === "ㅇ") return "âm đáy ㅇ (-ng)";
  return `patchim ${patchimChar}`;
}

export interface DecomposedHangulSyllable {
  char: string;
  initial: string;
  vowel: string;
  patchim: string;
  patchimSoundVi: string;
  layoutVi: string;
}

/**
 * Splits every Hangul syllable in a Korean word into its 3 components
 * (Initial + Vowel + Patchim) so beginners can visually decode spelling on any flashcard.
 */
export function decomposeKoreanWordToSyllables(word: string): DecomposedHangulSyllable[] {
  const out: DecomposedHangulSyllable[] = [];
  for (const ch of word) {
    const code = ch.charCodeAt(0);
    if (code < 0xac00 || code > 0xd7a3) continue;
    const idx = code - 0xac00;
    const choIdx = Math.floor(idx / 588);
    const jungIdx = Math.floor((idx % 588) / 28);
    const jongIdx = idx % 28;
    const initial = BUILDER_INITIALS[choIdx];
    const vowel = BUILDER_VOWELS[jungIdx];
    const patchim = BUILDER_FINALS[jongIdx];
    const layoutVi = HORIZONTAL_VOWEL_INDICES.has(jungIdx)
      ? patchim
        ? "3 tầng dọc (nguyên âm nằm ngang + patchim)"
        : "2 tầng dọc (nguyên âm nằm ngang, KHÔNG patchim)"
      : COMPOUND_VOWEL_INDICES.has(jungIdx)
        ? patchim
          ? "Nguyên âm ghép + có patchim"
          : "Nguyên âm ghép, đáy trống"
        : patchim
          ? "Trái–Phải + tầng đáy patchim"
          : "Trái–Phải, đáy trống";

    out.push({
      char: ch,
      initial,
      vowel,
      patchim,
      patchimSoundVi: getPatchimSoundLabel(patchim),
      layoutVi,
    });
  }
  return out;
}

export interface VietnamesePronunciationExplanation {
  cleanPhonetic: string;
  hasChange: boolean;
  ruleExplanations: { tag: string; detailVi: string }[];
  casualTipVi?: string;
}

const RULE_TAG_TO_VI: Record<string, { tag: string; detailVi: string }> = {
  비음화: {
    tag: "Mũi hóa (비음화)",
    detailVi: "Patchim ㅂ/ㄱ/ㄷ gặp ㄴ/ㅁ hoặc âm ㄹ đứng sau ㅁ/ㅇ/ㄱ/ㅂ biến thành âm mũi (ㅁ/ㅇ/ㄴ) cho mượt miệng (vd: ㅂ+ㄴ → ㅁ+ㄴ, ㅇ+ㄹ → ㅇ+ㄴ).",
  },
  경음화: {
    tag: "Căng hóa (경음화)",
    detailVi: "Phụ âm kế tiếp đọc mạnh và căng hơn (ㄱ→ㄲ, ㄷ→ㄸ, ㅂ→ㅃ, ㅅ→ㅆ, ㅈ→ㅉ) sau patchim cứng hoặc trong từ Hán-Hàn.",
  },
  연음: {
    tag: "Nối âm (연음)",
    detailVi: "Patchim chữ trước nhảy sang ghép với chữ sau bắt đầu bằng nguyên âm (ㅇ câm).",
  },
  유음화: {
    tag: "Lưu âm hóa (유음화)",
    detailVi: "ㄴ và ㄹ đứng cạnh nhau đều biến thành cặp ㄹ + ㄹ cong lưỡi mượt (l-l).",
  },
  격음화: {
    tag: "Bật hơi hóa (격음화)",
    detailVi: "ㅎ gặp ㄱ/ㄷ/ㅂ/ㅈ (trước hay sau đều vậy) gộp lại thành phụ âm bật hơi mạnh ㅋ/ㅌ/ㅍ/ㅊ.",
  },
  구개음화: {
    tag: "Vòm hóa (구개음화)",
    detailVi: "Patchim ㄷ/ㅌ gặp nguyên âm 이 đổi thành 지/치 (vd: 같이 → [가치]).",
  },
  겹받침: {
    tag: "Patchim đôi (겹받침)",
    detailVi: "Tầng đáy có 2 phụ âm: trước nguyên âm thì tách đôi, trước phụ âm/cuối từ thì chỉ giữ lại 1 âm.",
  },
  "ㅎ 탈락": {
    tag: "ㅎ câm & đọc lướt (ㅎ 탈락)",
    detailVi: "Âm ㅎ đứng trước nguyên âm (ㅇ) hoặc xen giữa hai âm hữu thanh bị câm/đọc lướt nhẹ và nối âm trước sang.",
  },
  "끝소리 규칙": {
    tag: "7 âm đại diện Patchim (끝소리 규칙)",
    detailVi: "Mọi patchim đứng cuối từ hoặc trước phụ âm đều rút về 7 âm đáy (ㄱ, ㄴ, ㄷ, ㄹ, ㅁ, ㅂ, ㅇ — vd: ㅅ/ㅈ/ㅊ/ㅌ → ㄷ [-t], ㅋ → ㄱ [-c], ㅍ → ㅂ [-p]).",
  },
};

function detectCasualHWeakeningTip(korean: string, cleanPhonetic: string): string | undefined {
  const syls = decomposeKoreanWordToSyllables(cleanPhonetic);
  for (let i = 0; i < syls.length - 1; i++) {
    const prev = syls[i];
    const next = syls[i + 1];
    // Sonorant coda (ㄴ, ㄹ, ㅁ, ㅇ) or open vowel followed by ㅎ onset (e.g. 일하다, 전화하다, 결혼하다, 은행)
    if (
      next.initial === "ㅎ" &&
      (prev.patchim === "" || ["ㄴ", "ㄹ", "ㅁ", "ㅇ"].includes(prev.patchim))
    ) {
      if (prev.patchim === "ㄹ") {
        const casualChar = composeSyllableByIndices(
          BUILDER_INITIALS.indexOf(prev.initial as (typeof BUILDER_INITIALS)[number]),
          BUILDER_VOWELS.indexOf(prev.vowel as (typeof BUILDER_VOWELS)[number]),
          0
        );
        const movedChar = composeSyllableByIndices(
          5, // ㄹ
          BUILDER_VOWELS.indexOf(next.vowel as (typeof BUILDER_VOWELS)[number]),
          BUILDER_FINALS.indexOf(next.patchim as (typeof BUILDER_FINALS)[number])
        );
        const casualSample =
          cleanPhonetic.slice(0, i) + casualChar + movedChar + cleanPhonetic.slice(i + 2);
        return `Mẹo nghe thực tế: Chuẩn từ điển là [${cleanPhonetic}], nhưng khi người Hàn nói nhanh chữ ㅎ sau ㄹ thường đọc lướt nhẹ nghe gần giống [${casualSample}].`;
      }
      return `Mẹo nghe thực tế: Chuẩn từ điển là [${cleanPhonetic}], nhưng khi người Hàn nói nhanh chữ ㅎ đứng sau nguyên âm / ㄴ·ㅁ·ㅇ thường phát âm rất nhẹ (hơi lướt).`;
    }
  }
  return undefined;
}

/**
 * Translates Korean phonological tags like "(비음화)" or engine-detected rules into
 * clear Vietnamese beginner explanations right on the flashcard back.
 */
export function explainPronunciationRulesVi(
  korean: string,
  storedPronunciation?: string
): VietnamesePronunciationExplanation {
  const rawStored = (storedPronunciation ?? "").trim();
  const cleanStored = rawStored.replace(/\s*\([^)]*\)/g, "").trim();
  const koreanBase = korean.replace(/\s*\([^)]*\)/g, "").trim();
  const auto = analyzeKoreanWordPhonetics(koreanBase);

  const cleanPhonetic = cleanStored || auto.phonetic || koreanBase;
  const hasChange = cleanPhonetic !== koreanBase;

  const seen = new Set<string>();
  const ruleExplanations: { tag: string; detailVi: string }[] = [];

  const pushRule = (key: string) => {
    const info = RULE_TAG_TO_VI[key];
    if (info && !seen.has(info.tag)) {
      seen.add(info.tag);
      ruleExplanations.push(info);
    }
  };

  // 1. Check Korean rule labels embedded in stored pronunciation string
  for (const key of Object.keys(RULE_TAG_TO_VI)) {
    if (rawStored.includes(key)) {
      pushRule(key);
    }
  }

  // 2. Check rules detected automatically by korean-phonetics engine
  for (const ruleLabel of auto.rules) {
    if (ruleLabel.includes("연음") || ruleLabel.includes("Nối âm")) pushRule("연음");
    if (ruleLabel.includes("비음화") || ruleLabel.includes("Mũi hóa") || ruleLabel.includes("mũi")) pushRule("비음화");
    if (ruleLabel.includes("경음화") || ruleLabel.includes("Căng hóa") || ruleLabel.includes("căng")) pushRule("경음화");
    if (ruleLabel.includes("유음화") || ruleLabel.includes("Lưu âm") || ruleLabel.includes("Nhũ hóa")) pushRule("유음화");
    if (ruleLabel.includes("격음화") || ruleLabel.includes("Bật hơi")) pushRule("격음화");
    if (ruleLabel.includes("구개음화") || ruleLabel.includes("Vòm hóa")) pushRule("구개음화");
    if (ruleLabel.includes("겹받침") || ruleLabel.includes("patchim đôi") || ruleLabel.includes("patchim kép")) pushRule("겹받침");
    if (ruleLabel.includes("ㅎ 탈락") || ruleLabel.includes("Nuốt âm ㅎ")) pushRule("ㅎ 탈락");
    if (ruleLabel.includes("끝소리 규칙") || ruleLabel.includes("7 âm đại diện")) pushRule("끝소리 규칙");
  }

  // 3. Heuristic fallback for Sino-Korean irregular tensification / ㅎ weakening overrides (e.g. 결정하다 -> 결쩡하다, 해결하다 -> 해겨라다, 계획 -> 계훽)
  if (hasChange && ruleExplanations.length === 0) {
    const origSyls = decomposeKoreanWordToSyllables(korean);
    const phonSyls = decomposeKoreanWordToSyllables(cleanPhonetic);
    const TENSE_SET = new Set(["ㄲ", "ㄸ", "ㅃ", "ㅆ", "ㅉ"]);
    if (
      origSyls.length === phonSyls.length &&
      phonSyls.some((ps, idx) => TENSE_SET.has(ps.initial) && !TENSE_SET.has(origSyls[idx].initial))
    ) {
      pushRule("경음화");
    } else if (
      origSyls.filter((os) => os.initial === "ㅎ" || os.patchim === "ㅎ").length >
      phonSyls.filter((ps) => ps.initial === "ㅎ" || ps.patchim === "ㅎ").length
    ) {
      pushRule("ㅎ 탈락");
    } else if (
      origSyls.length === phonSyls.length &&
      origSyls.some((os, idx) => os.vowel !== phonSyls[idx].vowel)
    ) {
      ruleExplanations.push({
        tag: "Đọc gọn nguyên âm ghép",
        detailVi: `Nguyên âm ghép trong từ [${korean}] được người Hàn đọc gọn thành [${cleanPhonetic}] cho tự nhiên.`,
      });
    } else {
      ruleExplanations.push({
        tag: "Biến âm thực tế",
        detailVi: `Người Hàn đọc lướt tự nhiên thành [${cleanPhonetic}] thay vì đọc cứng từng chữ.`,
      });
    }
  }

  const casualTipVi = detectCasualHWeakeningTip(korean, cleanPhonetic);

  return {
    cleanPhonetic,
    hasChange,
    ruleExplanations,
    casualTipVi,
  };
}
