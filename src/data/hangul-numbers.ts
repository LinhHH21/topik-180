// Complete Korean Numbers Guide for Vietnamese Beginners:
// 1. Sino-Korean (한자어 수) — dates, money, minutes, phone numbers, big numbers
// 2. Native Korean (고유어 수) — hours, age, counting items/people + 5 shortening traps
// 3. Interactive live converter (0..999,999) + TOPIK I practical cheat sheet

export interface NumberCardItem {
  value: number | string;
  korean: string;
  romaja: string;
  shortForm?: string;
  hanVietCue?: string;
  noteVi?: string;
}

export const SINO_BASIC: NumberCardItem[] = [
  { value: 0, korean: "영 / 공", romaja: "yeong / gong", hanVietCue: "linh / không", noteVi: "Số điện thoại hay đọc '공' (010 = 공일공)" },
  { value: 1, korean: "일", romaja: "il", hanVietCue: "nhất" },
  { value: 2, korean: "이", romaja: "i", hanVietCue: "nhị" },
  { value: 3, korean: "삼", romaja: "sam", hanVietCue: "tam" },
  { value: 4, korean: "사", romaja: "sa", hanVietCue: "tứ" },
  { value: 5, korean: "오", romaja: "o", hanVietCue: "ngũ" },
  { value: 6, korean: "육", romaja: "yuk", hanVietCue: "lục" },
  { value: 7, korean: "칠", romaja: "chil", hanVietCue: "thất" },
  { value: 8, korean: "팔", romaja: "pal", hanVietCue: "bát" },
  { value: 9, korean: "구", romaja: "gu", hanVietCue: "cửu" },
  { value: 10, korean: "십", romaja: "sip", hanVietCue: "thập" },
];

export const SINO_UNITS: NumberCardItem[] = [
  { value: "20", korean: "이십", romaja: "i-sip", hanVietCue: "2 × 10 (nhị thập)" },
  { value: "30", korean: "삼십", romaja: "sam-sip", hanVietCue: "3 × 10 (tam thập)" },
  { value: "100", korean: "백", romaja: "baek", hanVietCue: "bách (trăm)" },
  { value: "1.000", korean: "천", romaja: "cheon", hanVietCue: "thiên (nghìn)" },
  { value: "10.000", korean: "만", romaja: "man", hanVietCue: "vạn (10 nghìn)" },
  { value: "100.000", korean: "십만", romaja: "sim-man", hanVietCue: "10 vạn (100 nghìn)" },
  { value: "1.000.000", korean: "백만", romaja: "baeng-man", hanVietCue: "100 vạn (1 triệu)" },
];

export const NATIVE_BASIC: NumberCardItem[] = [
  { value: 1, korean: "하나", romaja: "ha-na", shortForm: "한", noteVi: "Ghép đơn vị: 한 개, 한 시" },
  { value: 2, korean: "둘", romaja: "dul", shortForm: "두", noteVi: "Ghép đơn vị: 두 명, 두 시" },
  { value: 3, korean: "셋", romaja: "set", shortForm: "세", noteVi: "Ghép đơn vị: 세 개, 세 시" },
  { value: 4, korean: "넷", romaja: "net", shortForm: "네", noteVi: "Ghép đơn vị: 네 잔, 네 시" },
  { value: 5, korean: "다섯", romaja: "da-seot" },
  { value: 6, korean: "여섯", romaja: "yeo-seot" },
  { value: 7, korean: "일곱", romaja: "il-gop" },
  { value: 8, korean: "여덟", romaja: "yeo-deol", noteVi: "Patchim đôi ㄼ đọc là [여덜]!" },
  { value: 9, korean: "아홉", romaja: "a-hop" },
  { value: 10, korean: "열", romaja: "yeol" },
];

export const NATIVE_TENS: NumberCardItem[] = [
  { value: 20, korean: "스물", romaja: "seu-mul", shortForm: "스무", noteVi: "20 tuổi = 스무 살 (nhưng 21 = 스물한)" },
  { value: 30, korean: "서른", romaja: "seo-reun" },
  { value: 40, korean: "마흔", romaja: "ma-heun" },
  { value: 50, korean: "쉰", romaja: "swin" },
  { value: 60, korean: "예순", romaja: "ye-sun" },
  { value: 70, korean: "일흔", romaja: "il-heun" },
  { value: 80, korean: "여든", romaja: "yeo-deun" },
  { value: 90, korean: "아흔", romaja: "a-heun" },
];

export interface CounterExample {
  counter: string;
  system: "native" | "sino";
  meaningVi: string;
  exampleKo: string;
  exampleRomaja: string;
  exampleVi: string;
}

export const COMMON_COUNTERS: CounterExample[] = [
  { counter: "개", system: "native", meaningVi: "cái / chiếc (đồ vật chung)", exampleKo: "사과 세 개", exampleRomaja: "sa-gwa se gae", exampleVi: "3 quả táo" },
  { counter: "명 / 분", system: "native", meaningVi: "người / vị (kính ngữ)", exampleKo: "친구 두 명", exampleRomaja: "chin-gu du myeong", exampleVi: "2 người bạn" },
  { counter: "시", system: "native", meaningVi: "giờ đồng hồ (1–12)", exampleKo: "오후 네 시", exampleRomaja: "o-hu ne si", exampleVi: "4 giờ chiều" },
  { counter: "살", system: "native", meaningVi: "tuổi", exampleKo: "스무 살", exampleRomaja: "seu-mu sal", exampleVi: "20 tuổi" },
  { counter: "잔 / 병", system: "native", meaningVi: "cốc (ly) / chai", exampleKo: "커피 한 잔", exampleRomaja: "keo-pi han jan", exampleVi: "1 cốc cà phê" },
  { counter: "권 / 마리", system: "native", meaningVi: "quyển (sách) / con (động vật)", exampleKo: "책 두 권", exampleRomaja: "chaek du gwon", exampleVi: "2 quyển sách" },
  { counter: "분 / 초", system: "sino", meaningVi: "phút / giây", exampleKo: "십오 분", exampleRomaja: "si-bo bun", exampleVi: "15 phút" },
  { counter: "원", system: "sino", meaningVi: "Won (tiền Hàn Quốc)", exampleKo: "만 오천 원", exampleRomaja: "man o-cheon won", exampleVi: "15.000 won" },
  { counter: "년 / 월 / 일", system: "sino", meaningVi: "năm / tháng / ngày", exampleKo: "유월 십일", exampleRomaja: "yu-wol si-bil", exampleVi: "Ngày 10 tháng 6" },
  { counter: "층 / 번", system: "sino", meaningVi: "tầng lầu / số (xe buýt, phòng)", exampleKo: "삼 층", exampleRomaja: "sam cheung", exampleVi: "Tầng 3" },
];

export const PRACTICAL_NUMBER_EXAMPLES = [
  {
    category: "Đọc Giờ + Phút (Kết hợp 2 hệ!)",
    badge: "Thuần Hàn + Hán-Hàn",
    tipVi: "GIỜ dùng Thuần Hàn (한/두/세/네 시), PHÚT dùng Hán-Hàn (십/이십/삼십 분).",
    items: [
      { label: "1:00", ko: "한 시", romaja: "han si", vi: "1 giờ đúng" },
      { label: "3:15", ko: "세 시 십오 분", romaja: "se si si-bo bun", vi: "3 giờ 15 phút" },
      { label: "7:30", ko: "일곱 시 반", romaja: "il-gop si ban", vi: "7 giờ rưỡi (반 = 30 phút)" },
      { label: "10:45", ko: "열 시 사십오 분", romaja: "yeol si sa-si-bo bun", vi: "10 giờ 45 phút" },
    ],
  },
  {
    category: "Đọc Tiền & Giá cả (Hán-Hàn)",
    badge: "Hay thi Nghe TOPIK I",
    tipVi: "Người Hàn tách theo đơn vị VẠN (만 = 10.000), không tách theo nghìn như tiếng Việt!",
    items: [
      { label: "1.500₩", ko: "천오백 원", romaja: "cheo-no-baek won", vi: "1 nghìn 5 trăm won" },
      { label: "4.500₩", ko: "사천오백 원", romaja: "sa-cheo-no-baek won", vi: "4 nghìn 5 trăm won" },
      { label: "10.000₩", ko: "만 원", romaja: "man won", vi: "1 vạn won (10 nghìn)" },
      { label: "25.000₩", ko: "이만 오천 원", romaja: "i-man o-cheon won", vi: "2 vạn 5 nghìn won" },
    ],
  },
  {
    category: "Bẫy Tháng 6 & Tháng 10 (Rất hay sai!)",
    badge: "Cần thuộc lòng",
    tipVi: "Tháng dùng Hán-Hàn + 월, RIÊNG tháng 6 & tháng 10 phải bỏ patchim cuối!",
    items: [
      { label: "Tháng 6", ko: "유월", romaja: "yu-wol", vi: "KHÔNG đọc 육월 → đọc 유월!" },
      { label: "Tháng 10", ko: "시월", romaja: "si-wol", vi: "KHÔNG đọc 십월 → đọc 시월!" },
      { label: "15/08", ko: "팔월 십오일", romaja: "pa-rwol si-bo-il", vi: "Ngày 15 tháng 8" },
      { label: "010-1234", ko: "공일공 일이삼사", romaja: "gong-il-gong il-i-sam-sa", vi: "Số điện thoại (0 = 공)" },
    ],
  },
];

// === Live Korean Number Converters ===
const SINO_DIGITS = ["", "일", "이", "삼", "사", "오", "육", "칠", "팔", "구"];
const NATIVE_ONES = ["", "하나", "둘", "셋", "넷", "다섯", "여섯", "일곱", "여덟", "아홉"];
const NATIVE_ONES_SHORT = ["", "한", "두", "세", "네", "다섯", "여섯", "일곱", "여덟", "아홉"];
const NATIVE_TENS_ARR = ["", "열", "스물", "서른", "마흔", "쉰", "예순", "일흔", "여든", "아흔"];

function sinoUnder10000(n: number): string {
  const cheon = Math.floor(n / 1000);
  const baek = Math.floor((n % 1000) / 100);
  const sip = Math.floor((n % 100) / 10);
  const il = n % 10;
  let out = "";
  if (cheon > 0) out += (cheon === 1 ? "" : SINO_DIGITS[cheon]) + "천";
  if (baek > 0) out += (baek === 1 ? "" : SINO_DIGITS[baek]) + "백";
  if (sip > 0) out += (sip === 1 ? "" : SINO_DIGITS[sip]) + "십";
  if (il > 0) out += SINO_DIGITS[il];
  return out;
}

/**
 * Converts integer 0..999,999 to Sino-Korean Hangul (한자어 수).
 */
export function numberToSinoKorean(raw: number): string {
  const n = Math.max(0, Math.min(999999, Math.floor(raw)));
  if (n === 0) return "영";
  const man = Math.floor(n / 10000);
  const rem = n % 10000;
  const parts: string[] = [];
  if (man > 0) {
    parts.push((man === 1 ? "" : sinoUnder10000(man)) + "만");
  }
  if (rem > 0) {
    parts.push(sinoUnder10000(rem));
  }
  return parts.join(" ");
}

/**
 * Converts integer 1..99 to Native Korean Hangul (고유어 수).
 * Returns both standalone form (하나, 스물) and counter-modifier form (한, 스무).
 */
export function numberToNativeKorean(raw: number): { standalone: string; withCounter: string } | null {
  const n = Math.floor(raw);
  if (n < 1 || n > 99) return null;
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  const standalone = `${NATIVE_TENS_ARR[tens]}${NATIVE_ONES[ones]}`;
  if (n === 20) {
    return { standalone, withCounter: "스무" };
  }
  const withCounter = `${NATIVE_TENS_ARR[tens]}${NATIVE_ONES_SHORT[ones]}`;
  return { standalone, withCounter };
}
