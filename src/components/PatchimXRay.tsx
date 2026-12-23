"use client";

import { useState } from "react";
import { CheckCircle2, Eye, RotateCcw, ScanSearch, XCircle } from "lucide-react";
import { inspectLastSyllable } from "@/lib/korean-conjugator";
import { playKoreanAudio } from "@/lib/audio";

export function PatchimXRay({ word }: { word: string }) {
  const clean = word.trim();
  const info = inspectLastSyllable(clean);
  if (!info) return null;

  const prefix = clean.slice(0, -1);

  return (
    <div className="rounded-xl bg-slate-900/90 border border-slate-700/80 p-3.5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-sky-300">
          <ScanSearch className="w-3.5 h-3.5" />
          X-Quang 3 tầng của CHỮ CUỐI CÙNG
        </div>
        <div className="flex items-center gap-1.5 text-xs">
          {prefix && (
            <span lang="ko" className="korean-text text-slate-400 line-through decoration-slate-500">
              {prefix}
            </span>
          )}
          <span lang="ko" className="korean-text px-2 py-0.5 rounded-lg bg-amber-500/20 border border-amber-400/50 text-amber-200 font-black text-base">
            {info.char}
          </span>
          <span className="text-[11px] text-slate-400">← Chỉ nhìn chữ này!</span>
        </div>
      </div>

      {/* 3-part decomposition boxes */}
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl bg-indigo-950/50 border border-indigo-500/35 p-2.5">
          <div className="text-[10px] font-semibold uppercase text-indigo-300">
            1. Phụ âm đầu
          </div>
          <div lang="ko" className="korean-text text-2xl font-black text-white mt-0.5">
            {info.initialChar}
          </div>
          <div className="text-[10px] text-slate-400">Ở trên / trái</div>
        </div>

        <div className="rounded-xl bg-emerald-950/50 border border-emerald-500/35 p-2.5">
          <div className="text-[10px] font-semibold uppercase text-emerald-300">
            2. Nguyên âm
          </div>
          <div lang="ko" className="korean-text text-2xl font-black text-white mt-0.5">
            {info.vowelChar}
          </div>
          <div className="text-[10px] text-slate-400">
            {info.isHorizontalVowel ? "Nằm ngang (không phải patchim!)" : "Nằm dọc bên phải"}
          </div>
        </div>

        <div
          className={`rounded-xl p-2.5 border ${
            info.hasPatchim
              ? "bg-amber-500/20 border-amber-400/60"
              : "bg-slate-950/70 border-dashed border-slate-600"
          }`}
        >
          <div
            className={`text-[10px] font-bold uppercase ${
              info.hasPatchim ? "text-amber-300" : "text-slate-400"
            }`}
          >
            3. Tầng đáy (Patchim)
          </div>
          <div lang="ko"
            className={`korean-text text-2xl font-black mt-0.5 ${
              info.hasPatchim ? "text-amber-200" : "text-slate-600"
            }`}
          >
            {info.hasPatchim ? info.patchimChar : "—"}
          </div>
          <div
            className={`text-[10px] font-bold ${
              info.hasPatchim ? "text-amber-300" : "text-rose-300"
            }`}
          >
            {info.hasPatchim ? "CÓ PATCHIM ✅" : "KHÔNG PATCHIM ❌"}
          </div>
        </div>
      </div>

      {/* Trap alert when horizontal vowel with no patchim (구, 교, 고, 모, 크...) */}
      {info.isHorizontalVowel && !info.hasPatchim && (
        <div className="rounded-lg bg-sky-950/50 border border-sky-500/30 px-3 py-2 text-[11px] text-sky-200">
          <strong>Mẹo tránh bẫy:</strong> Nét <span lang="ko" className="korean-text font-bold">{info.vowelChar}</span> nằm bên dưới <span lang="ko" className="korean-text font-bold">{info.initialChar}</span> trong chữ <span lang="ko" className="korean-text font-bold">{info.char}</span> là <strong>nguyên âm nằm ngang</strong>, KHÔNG phải patchim! Muốn có patchim thì phải có thêm tầng thứ 3 nằm dưới cả {info.vowelChar} (như chữ <span lang="ko" className="korean-text font-bold">국</span>).
        </div>
      )}
    </div>
  );
}

const TRAINER_WORDS: { word: string; vi: string; tip: string }[] = [
  { word: "책", vi: "sách", tip: "Có phụ âm 'ㄱ' kê dưới đáy chữ 책 → CÓ patchim." },
  { word: "친구", vi: "bạn bè", tip: "Chỉ nhìn chữ cuối '구' (ㄱ + ㅜ) — ㅜ là nguyên âm nằm ngang → KHÔNG patchim!" },
  { word: "학생", vi: "học sinh", tip: "Chữ cuối '생' có chữ tròn 'ㅇ' nằm dưới đáy → CÓ patchim." },
  { word: "학교", vi: "trường học", tip: "Chữ cuối '교' (ㄱ + ㅛ) — ㅛ là nguyên âm nằm ngang, đáy trống → KHÔNG patchim!" },
  { word: "국", vi: "canh / nước", tip: "Xếp 3 tầng dọc: ㄱ + ㅜ + 'ㄱ' ở tầng đáy → CÓ patchim." },
  { word: "커피", vi: "cà phê", tip: "Chữ cuối '피' (ㅍ + ㅣ) đáy trống trơn → KHÔNG patchim." },
  { word: "선생님", vi: "giáo viên", tip: "Chữ cuối '님' có hình vuông 'ㅁ' nằm dưới đáy → CÓ patchim." },
  { word: "한국어", vi: "tiếng Hàn", tip: "Chữ cuối '어' (ㅇ + ㅓ) không có phụ âm dưới đáy → KHÔNG patchim." },
  { word: "음식", vi: "đồ ăn", tip: "Chữ cuối '식' có 'ㄱ' nằm dưới đáy → CÓ patchim." },
  { word: "우유", vi: "sữa", tip: "Chữ cuối '유' (ㅇ + ㅠ) chỉ có 2 tầng (ㅠ là nguyên âm) → KHÔNG patchim." },
];

export function PatchimQuickTrainer() {
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const item = TRAINER_WORDS[idx];
  const info = inspectLastSyllable(item.word);
  const actualHasPatchim = info?.hasPatchim ?? false;

  const handleGuess = (guessHasPatchim: boolean) => {
    if (picked !== null) return;
    setPicked(guessHasPatchim);
    playKoreanAudio(item.word);
    if (guessHasPatchim === actualHasPatchim) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (idx + 1 >= TRAINER_WORDS.length) {
      setFinished(true);
    } else {
      setIdx((i) => i + 1);
      setPicked(null);
    }
  };

  const handleRestart = () => {
    setIdx(0);
    setPicked(null);
    setScore(0);
    setFinished(false);
  };

  if (finished) {
    return (
      <div className="rounded-2xl bg-emerald-950/35 border border-emerald-500/35 p-5 text-center space-y-3">
        <CheckCircle2 className="w-9 h-9 text-emerald-400 mx-auto" />
        <div className="text-lg font-bold text-white">
          Hoàn thành luyện mắt Patchim: {score}/{TRAINER_WORDS.length} câu đúng!
        </div>
        <p className="text-xs text-slate-300">
          {score >= 8
            ? "Quá chuẩn! Giờ bạn đã nhìn phát nhận ra Có / Không Patchim ngay lập tức."
            : "Luyện thêm 1 vòng nữa là mắt sẽ quen phân biệt 100%, chú ý các nguyên âm nằm ngang ㅜ/ㅗ/ㅛ nhé!"}
        </p>
        <button
          type="button"
          onClick={handleRestart}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Luyện lại 10 từ
        </button>
      </div>
    );
  }

  const prefix = item.word.slice(0, -1);
  const lastChar = item.word.slice(-1);

  return (
    <div className="rounded-2xl bg-slate-900 border border-amber-500/35 p-5 space-y-4">
      <div className="flex items-center justify-between text-xs">
        <span className="font-bold text-amber-300 flex items-center gap-1.5">
          <Eye className="w-4 h-4" /> Luyện mắt 30 giây: Chữ cuối CÓ hay KHÔNG Patchim?
        </span>
        <span className="text-slate-400 font-semibold">
          Từ {idx + 1}/{TRAINER_WORDS.length} • Đúng {score}
        </span>
      </div>

      <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-6 text-center space-y-2">
        <div lang="ko" className="korean-text text-5xl font-black tracking-wide">
          <span className="text-slate-400">{prefix}</span>
          <span className="text-amber-300 underline decoration-amber-400/60 underline-offset-8">
            {lastChar}
          </span>
        </div>
        <div className="text-xs text-slate-400">
          Nghĩa: <strong className="text-slate-200">{item.vi}</strong> (chỉ nhìn chữ màu vàng)
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          disabled={picked !== null}
          onClick={() => handleGuess(true)}
          className={`py-3 px-4 rounded-xl border text-sm font-bold transition ${
            picked !== null && actualHasPatchim
              ? "bg-emerald-500/20 border-emerald-400 text-emerald-200"
              : picked === true && !actualHasPatchim
                ? "bg-rose-500/20 border-rose-500 text-rose-200"
                : "bg-slate-950 border-slate-700 text-white hover:border-amber-400"
          }`}
        >
          CÓ Patchim (tầng đáy có chữ)
        </button>
        <button
          type="button"
          disabled={picked !== null}
          onClick={() => handleGuess(false)}
          className={`py-3 px-4 rounded-xl border text-sm font-bold transition ${
            picked !== null && !actualHasPatchim
              ? "bg-emerald-500/20 border-emerald-400 text-emerald-200"
              : picked === false && actualHasPatchim
                ? "bg-rose-500/20 border-rose-500 text-rose-200"
                : "bg-slate-950 border-slate-700 text-white hover:border-sky-400"
          }`}
        >
          KHÔNG Patchim (đáy trống)
        </button>
      </div>

      {picked !== null && (
        <div className="space-y-3">
          <div
            className={`flex items-start gap-2 rounded-xl p-3 text-xs ${
              picked === actualHasPatchim
                ? "bg-emerald-500/10 text-emerald-300"
                : "bg-rose-500/10 text-rose-300"
            }`}
          >
            {picked === actualHasPatchim ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span>{item.tip}</span>
          </div>

          <PatchimXRay word={item.word} />

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleNext}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
            >
              {idx + 1 >= TRAINER_WORDS.length ? "Xem kết quả" : "Từ tiếp theo →"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
