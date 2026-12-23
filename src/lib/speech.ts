/** Browser speech recognition (ko-KR), shared by sentence practice and conversations. */
interface SpeechRecognitionAlt {
  transcript: string;
}

interface SpeechRecognitionResultItem {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlt;
}

export interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultItem>;
}

export interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
}

export function getSpeechRecognition(): (new () => SpeechRecognitionInstance) | undefined {
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionInstance;
    webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition;
}

export function joinTranscript(event: SpeechRecognitionEventLike): string {
  return Array.from(event.results, (result) => result[0]?.transcript?.trim() ?? "").filter(Boolean).join(" ");
}

export function explainSpeechError(code: string): string {
  switch (code) {
    case "not-allowed":
    case "service-not-allowed":
      return "Quyền Microphone hoặc nhận diện giọng nói đang bị chặn. Hãy bấm biểu tượng ổ khóa cạnh thanh địa chỉ (hoặc Cài đặt iPhone → Safari → Micro) để chọn Cho phép.";
    case "no-speech":
      return "Không nghe thấy giọng nói nào. Hãy đưa miệng gần mic hơn, nói to rõ hơn hoặc kiểm tra lại xem đúng micro mặc định trên máy chưa.";
    case "audio-capture":
      return "Không tìm thấy thiết bị Microphone trên máy. Hãy kiểm tra tai nghe/mic đã cắm chắc chưa.";
    case "network":
      return "Lỗi mạng khi kết nối dịch vụ nhận diện giọng nói của trình duyệt. Hãy kiểm tra Wi-Fi/4G.";
    case "aborted":
      return "";
    default:
      return `Không nhận được âm thanh (${code}).`;
  }
}
