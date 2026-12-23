"use client";

import { useState } from "react";
import { Delete, HelpCircle, Space } from "lucide-react";

interface KeyDef {
  qwerty: string;
  normal: string;
  shift?: string;
  kind: "consonant" | "vowel";
}

const ROWS: KeyDef[][] = [
  [
    { qwerty: "Q", normal: "ㅂ", shift: "ㅃ", kind: "consonant" },
    { qwerty: "W", normal: "ㅈ", shift: "ㅉ", kind: "consonant" },
    { qwerty: "E", normal: "ㄷ", shift: "ㄸ", kind: "consonant" },
    { qwerty: "R", normal: "ㄱ", shift: "ㄲ", kind: "consonant" },
    { qwerty: "T", normal: "ㅅ", shift: "ㅆ", kind: "consonant" },
    { qwerty: "Y", normal: "ㅛ", kind: "vowel" },
    { qwerty: "U", normal: "ㅕ", kind: "vowel" },
    { qwerty: "I", normal: "ㅑ", kind: "vowel" },
    { qwerty: "O", normal: "ㅐ", shift: "ㅒ", kind: "vowel" },
    { qwerty: "P", normal: "ㅔ", shift: "ㅖ", kind: "vowel" },
  ],
  [
    { qwerty: "A", normal: "ㅁ", kind: "consonant" },
    { qwerty: "S", normal: "ㄴ", kind: "consonant" },
    { qwerty: "D", normal: "ㅇ", kind: "consonant" },
    { qwerty: "F", normal: "ㄹ", kind: "consonant" },
    { qwerty: "G", normal: "ㅎ", kind: "consonant" },
    { qwerty: "H", normal: "ㅗ", kind: "vowel" },
    { qwerty: "J", normal: "ㅓ", kind: "vowel" },
    { qwerty: "K", normal: "ㅏ", kind: "vowel" },
    { qwerty: "L", normal: "ㅣ", kind: "vowel" },
  ],
  [
    { qwerty: "Z", normal: "ㅋ", kind: "consonant" },
    { qwerty: "X", normal: "ㅌ", kind: "consonant" },
    { qwerty: "C", normal: "ㅊ", kind: "consonant" },
    { qwerty: "V", normal: "ㅍ", kind: "consonant" },
    { qwerty: "B", normal: "ㅠ", kind: "vowel" },
    { qwerty: "N", normal: "ㅜ", kind: "vowel" },
    { qwerty: "M", normal: "ㅡ", kind: "vowel" },
  ],
];

interface Props {
  onKey: (jamo: string) => void;
  onSpace: () => void;
  onBackspace: () => void;
  activeLabel?: string;
}

export function VirtualKoreanKeyboard({
  onKey,
  onSpace,
  onBackspace,
  activeLabel,
}: Props) {
  const [shift, setShift] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  const handlePress = (key: KeyDef) => {
    const char = shift && key.shift ? key.shift : key.normal;
    onKey(char);
    if (shift) setShift(false);
  };

  return (
    <div className="rounded-2xl bg-slate-950 border border-slate-800 p-3.5 space-y-2.5 select-none">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex items-center gap-3">
          <span className="font-semibold text-slate-200">
            Bàn phím tiếng Hàn 2-bulsik {activeLabel ? `• ${activeLabel}` : ""}
          </span>
          <span className="hidden sm:inline-flex items-center gap-2 text-slate-400">
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-indigo-400" /> Trái: Phụ âm
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400" /> Phải: Nguyên âm
            </span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowGuide((g) => !g)}
          className="inline-flex items-center gap-1 text-sky-300 hover:text-sky-200"
        >
          <HelpCircle className="w-3.5 h-3.5" />
          {showGuide ? "Ẩn hướng dẫn" : "Cách bật gõ tiếng Hàn trên PC"}
        </button>
      </div>

      {showGuide && (
        <div className="rounded-xl bg-sky-950/35 border border-sky-500/30 p-3 text-xs text-sky-100/90 space-y-1">
          <div>
            <strong>Windows:</strong> Nhấn <kbd className="px-1.5 py-0.5 rounded bg-slate-800">Win + I</kbd> → Time &amp; language → Language → Add <strong>Korean</strong>. Đổi ngôn ngữ bằng <kbd className="px-1.5 py-0.5 rounded bg-slate-800">Win + Space</kbd>, rồi bấm phím <kbd className="px-1.5 py-0.5 rounded bg-slate-800">Alt phải</kbd> (đổi chữ A → <strong>가</strong>).
          </div>
          <div>
            <strong>macOS:</strong> System Settings → Keyboard → Input Sources → thêm <strong>Korean (2-Set)</strong> → đổi bằng <kbd className="px-1.5 py-0.5 rounded bg-slate-800">Ctrl + Space</kbd>.
          </div>
        </div>
      )}

      <div className="space-y-1.5">
        {ROWS.map((row, rowIdx) => (
          <div key={rowIdx} className="flex justify-center gap-1 sm:gap-1.5">
            {rowIdx === 2 && (
              <button
                type="button"
                onClick={() => setShift((s) => !s)}
                className={`px-2.5 sm:px-3 py-2 rounded-lg border text-[11px] font-bold transition ${
                  shift
                    ? "bg-amber-500/25 border-amber-400 text-amber-200"
                    : "bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500"
                }`}
              >
                Shift
              </button>
            )}

            {row.map((k) => {
              const displayChar = shift && k.shift ? k.shift : k.normal;
              const colorCls =
                k.kind === "consonant"
                  ? "bg-indigo-950/50 border-indigo-500/30 hover:bg-indigo-600 hover:border-indigo-400 text-indigo-100"
                  : "bg-emerald-950/50 border-emerald-500/30 hover:bg-emerald-700 hover:border-emerald-400 text-emerald-100";
              return (
                <button
                  key={k.qwerty}
                  type="button"
                  onClick={() => handlePress(k)}
                  className={`flex-1 max-w-[46px] min-w-[28px] py-1.5 px-1 rounded-lg border flex flex-col items-center justify-center transition active:scale-95 ${colorCls}`}
                >
                  <span lang="ko" className="korean-text text-sm sm:text-base font-bold leading-none">
                    {displayChar}
                  </span>
                  <span className="text-[9px] opacity-60 mt-0.5 leading-none">
                    {k.qwerty}
                  </span>
                </button>
              );
            })}

            {rowIdx === 2 && (
              <button
                type="button"
                onClick={onBackspace}
                className="px-2.5 sm:px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 hover:bg-rose-500/20 hover:border-rose-500/50 text-slate-200 transition"
                aria-label="Xóa lùi"
                title="Xóa từng nét (Backspace)"
              >
                <Delete className="w-4 h-4" />
              </button>
            )}
          </div>
        ))}

        {/* Spacebar row */}
        <div className="flex justify-center pt-0.5">
          <button
            type="button"
            onClick={onSpace}
            className="w-48 sm:w-64 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-indigo-400 text-xs text-slate-300 inline-flex items-center justify-center gap-1.5 transition active:scale-95"
          >
            <Space className="w-3.5 h-3.5" /> Dấu cách (Space)
          </button>
        </div>
      </div>
    </div>
  );
}
