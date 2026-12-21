"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ExternalLink, X } from "lucide-react";

export function NaverDialog({ word, onClose }: { word: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [online, setOnline] = useState(() => navigator.onLine);
  const [attempt, setAttempt] = useState(0);
  const term = word.trim().normalize("NFC");
  const url = "https://korean.dict.naver.com/kovidict/vietnamese/#/search?query=" + encodeURIComponent(term);

  useEffect(() => {
    const dialog = ref.current!;
    if (!dialog.open) dialog.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const update = () => setOnline(navigator.onLine);
    window.addEventListener("offline", update);
    window.addEventListener("online", update);
    return () => {
      window.removeEventListener("offline", update);
      window.removeEventListener("online", update);
      document.body.style.overflow = previous;
    };
  }, []);

  return createPortal(
    <dialog
      ref={ref}
      aria-label={"NAVER Dictionary · " + term}
      onClose={onClose}
      className="m-auto w-[96vw] max-w-3xl h-[90dvh] max-h-[94dvh] rounded-2xl bg-slate-900 text-white shadow-xl backdrop:bg-black/75"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center gap-2 px-3 py-2">
          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold text-emerald-300">NAVER Dictionary</div>
            <p className="truncate text-sm" title={term}>{term}</p>
          </div>
          <a href={url} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2 py-3 text-xs text-emerald-200">
            Mở riêng <ExternalLink size={14} />
          </a>
          <button type="button" aria-label="Đóng từ điển" onClick={() => ref.current?.close()}
            className="rounded-lg p-3 hover:bg-slate-700"><X size={20} /></button>
        </div>
        {online ? (
          <>
            <iframe key={attempt} title="Từ điển Hàn Việt NAVER" src={url} referrerPolicy="no-referrer"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
              className="min-h-0 w-full flex-1 border-0 bg-white" />
            <div className="flex items-center justify-between gap-2 px-3 py-2 text-xs text-slate-300">
              <span>Nếu không thấy kết quả, hãy tải lại hoặc chọn “Mở riêng”.</span>
              <button type="button" onClick={() => setAttempt(n => n + 1)}
                className="shrink-0 rounded-lg bg-slate-800 px-3 py-3 text-emerald-200">Tải lại</button>
            </div>
          </>
        ) : (
          <div role="status" className="m-auto p-5 text-center">
            <p className="font-semibold">Bạn đang ngoại tuyến</p>
            <p className="mt-2 text-sm text-slate-300">NAVER cần kết nối mạng. Từ đang tra sẽ tự tải lại khi có mạng.</p>
          </div>
        )}
      </div>
    </dialog>,
    document.body
  );
}

export function NaverLookup({ word, inline = false }: { word: string; inline?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" aria-haspopup="dialog" aria-label={"Tra NAVER: " + word}
        onClick={() => setOpen(true)}
        className={inline
          ? "underline decoration-emerald-400/50 decoration-dotted underline-offset-4 hover:text-emerald-300"
          : "inline-flex items-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20"}>
        {inline ? word : "Tra NAVER"}
      </button>
      {open && <NaverDialog word={inline ? word.replace(/^[^가-힣a-zA-Z0-9]+|[^가-힣a-zA-Z0-9]+$/g, "") : word} onClose={() => setOpen(false)} />}
    </>
  );
}
