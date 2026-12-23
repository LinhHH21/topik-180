"use client";

import { useEffect, useState } from "react";
import { Timer } from "lucide-react";
import { useStore } from "@/lib/store";
import { MAX_PLAUSIBLE_SPEED, readingChars, speedOf } from "@/lib/reading-speed";
import { formatDuration } from "@/lib/utils";

export function TimedReading({ dayNumber, titleKo, passageKo }: { dayNumber: number; titleKo: string; passageKo: string }) {
  const { state, recordReadingSpeed } = useStore();
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [result, setResult] = useState<{ speed: number; previous?: number } | null>(null);
  const [tooFast, setTooFast] = useState(false);
  const chars = readingChars(passageKo);
  const history = state.readingSpeed ?? [];

  useEffect(() => {
    if (startedAt === null) return;
    const id = setInterval(() => setSeconds(Math.floor((Date.now() - startedAt) / 1000)), 500);
    return () => clearInterval(id);
  }, [startedAt]);

  function start() {
    setResult(null);
    setTooFast(false);
    setSeconds(0);
    setStartedAt(Date.now());
  }

  function finish() {
    if (startedAt === null) return;
    const spent = Math.max(0.1, (Date.now() - startedAt) / 1000);
    setStartedAt(null);
    const speed = speedOf({ chars, seconds: spent });
    if (speed > MAX_PLAUSIBLE_SPEED) return setTooFast(true);
    const last = history[history.length - 1];
    setResult({ speed, previous: last && speedOf(last) });
    recordReadingSpeed({ dayNumber, chars, seconds: Math.round(spent * 10) / 10 });
  }

  return (
    <details className="rounded-2xl bg-slate-900 border border-slate-800 p-4 space-y-3">
      <summary className="cursor-pointer font-bold text-sky-300">Đọc bấm giờ · đo tốc độ đọc</summary>
      {startedAt === null ? (
        <>
          <p className="text-sm text-slate-300 pt-2">
            Đọc thầm cả đoạn {chars} chữ một mạch, không tra từ. Đọc xong hãy làm Bước 3 để chắc rằng bạn đã hiểu.
          </p>
          {tooFast && <p role="status" className="text-sm text-amber-200">Nhanh quá nên chưa tính. Hãy đọc hết đoạn rồi mới bấm Đọc xong.</p>}
          {result && (
            <p role="status" className="text-lg font-bold text-white">
              {result.speed} chữ/phút
              {result.previous !== undefined && (
                <span className="text-sm font-normal text-slate-300"> · lần trước {result.previous} chữ/phút</span>
              )}
            </p>
          )}
          <button type="button" onClick={start} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold">
            <Timer className="w-4 h-4" /> {result || tooFast ? "Đọc lại" : "Bắt đầu đọc"}
          </button>
        </>
      ) : (
        <>
          <p className="text-sm text-slate-400" aria-hidden="true">{formatDuration(seconds)}</p>
          <h3 lang="ko" className="korean-text font-bold text-white">{titleKo}</h3>
          <p lang="ko" className="korean-text text-lg leading-relaxed text-slate-100 whitespace-pre-line">{passageKo}</p>
          <button type="button" onClick={finish} className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold">
            Đọc xong
          </button>
        </>
      )}
    </details>
  );
}
