"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, Bookmark, Check, ChevronLeft, ChevronRight, Expand, FileUp, Headphones, Highlighter, List, Loader2, Minus, PanelRightClose, PanelRightOpen, Plus, Search, X } from "lucide-react";
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import { SEOUL_GROUPS, SEOUL_TRACKS } from "@/data/seoul-1a";
import { NaverDialog } from "@/components/NaverDictionary";
import { emptyProgress, readProgress, textbookFile, type ReaderBook, type ReaderProgress } from "@/lib/reader-storage";
import "./seoul-reader.css";

const BUILT_IN_BOOKS = {
  student: { url: "/books/seoul-1a.pdf", name: "Seoul sơ cấp 1A.pdf" },
  workbook: { url: "/books/seoul-1a-workbook.pdf", name: "SNU_Korean_1A_Workbook.pdf" },
};

export default function SeoulReader({ book }: { book: ReaderBook }) {
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
  const [filename, setFilename] = useState("");
  const [progress, setProgress] = useState<ReaderProgress>(emptyProgress);
  const [storageKey, setStorageKey] = useState("");
  const [loading, setLoading] = useState(true);
  const [rendering, setRendering] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [zoom, setZoom] = useState(1);
  const [width, setWidth] = useState(700);
  const [panel, setPanel] = useState(true);
  const [tab, setTab] = useState<"audio" | "notes">("audio");
  const [group, setGroup] = useState(0);
  const [track, setTrack] = useState(2);
  const [speed, setSpeed] = useState(1);
  const [repeat, setRepeat] = useState(false);
  const [search, setSearch] = useState("");
  const [lookup, setLookup] = useState("");
  const canvas = useRef<HTMLCanvasElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const doc = useRef<PDFDocumentProxy | null>(null);
  const generation = useRef(0);
  const closeDocument = useCallback(() => {
    generation.current++;
    void doc.current?.loadingTask.destroy();
    doc.current = null;
  }, []);
  const current = SEOUL_TRACKS.find(item => item.track === track)!;

  const openFile = useCallback(async (file: File | string, remember: boolean) => {
    const request = ++generation.current;
    setLoading(true); setError(""); setNotice("");
    try {
      const library = await import("pdfjs-dist");
      library.GlobalWorkerOptions.workerSrc = "/pdfjs/pdf.worker.min.mjs";
      const source = typeof file === "string"
        ? { url: file, disableAutoFetch: true, disableStream: true, rangeChunkSize: 262144 }
        : { data: new Uint8Array(await file.arrayBuffer()) };
      const loaded = await library.getDocument({ ...source, cMapUrl: "/pdfjs/cmaps/", cMapPacked: true, standardFontDataUrl: "/pdfjs/standard_fonts/", wasmUrl: "/pdfjs/wasm/" }).promise;
      if (request !== generation.current) { await loaded.loadingTask.destroy(); return; }
      const key = `topik-reader:${book}:${loaded.fingerprints[0]}`;
      const saved = readProgress(key);
      const hash = /^#page-(\d+)$/.exec(window.location.hash);
      saved.page = Math.max(1, Math.min(loaded.numPages, hash ? Number(hash[1]) : saved.page));
      const previous = doc.current;
      doc.current = loaded;
      setStorageKey(key); setProgress(saved); setFilename(typeof file === "string" ? BUILT_IN_BOOKS[book].name : file.name); setPdf(loaded); setZoom(1);
      if (previous) void previous.loadingTask.destroy();
      if (remember && typeof file !== "string") {
        try { await textbookFile(book, file); }
        catch { setNotice("Đã mở sách. Trình duyệt không đủ dung lượng để giữ file; lần sau bạn cần chọn lại PDF."); }
      }
    } catch {
      if (request === generation.current) setError("Không mở được PDF. Hãy chọn file PDF hợp lệ, không đặt mật khẩu, rồi thử lại.");
    } finally { if (request === generation.current) setLoading(false); }
  }, [book]);

  useEffect(() => {
    let active = true;
    textbookFile(book).then(file => {
      if (!active) return;
      void openFile(file ?? BUILT_IN_BOOKS[book].url, false);
    }).catch(() => { if (active) void openFile(BUILT_IN_BOOKS[book].url, false); });
    return () => { active = false; closeDocument(); };
  }, [book, openFile, closeDocument]);

  const go = useCallback((page: number) => {
    if (!pdf || !Number.isFinite(page)) return;
    setProgress(previous => ({ ...previous, page: Math.max(1, Math.min(pdf.numPages, Math.trunc(page))) }));
  }, [pdf]);

  useEffect(() => {
    if (!storageKey) return;
    try { localStorage.setItem(storageKey, JSON.stringify(progress)); }
    catch { setNotice("Không lưu được tiến độ. Hãy kiểm tra dung lượng hoặc quyền lưu trữ của trình duyệt."); }
    window.history.replaceState(null, "", `#page-${progress.page}`);
  }, [progress, storageKey]);

  useEffect(() => {
    const onHash = () => { const match = /^#page-(\d+)$/.exec(window.location.hash); if (match) go(Number(match[1])); };
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLElement && (event.target.closest("input, textarea, select, button, audio, dialog") || event.target.isContentEditable)) return;
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") { event.preventDefault(); go(progress.page + (event.key === "ArrowRight" ? 1 : -1)); }
    };
    window.addEventListener("hashchange", onHash); window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("hashchange", onHash); window.removeEventListener("keydown", onKey); };
  }, [go, progress.page]);

  useEffect(() => {
    if (!viewport.current) return;
    const observer = new ResizeObserver(entries => setWidth(Math.max(180, entries[0].contentRect.width - 48)));
    observer.observe(viewport.current); return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!pdf || !canvas.current) return;
    let cancelled = false;
    let render: RenderTask | undefined;
    setRendering(true);
    void (async () => {
      try {
        const page = await pdf.getPage(progress.page);
        if (cancelled || !canvas.current) return;
        const base = page.getViewport({ scale: 1 });
        const scale = Math.min(width, 900) / base.width * zoom;
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        const view = page.getViewport({ scale });
        const target = canvas.current;
        target.width = Math.floor(view.width * ratio); target.height = Math.floor(view.height * ratio);
        target.style.width = `${view.width}px`; target.style.height = `${view.height}px`;
        render = page.render({ canvas: target, viewport: view, transform: [ratio, 0, 0, ratio, 0, 0] });
        await render.promise;
      } catch (err) {
        if (!cancelled && !(err instanceof Error && err.name === "RenderingCancelledException")) setError("Không hiển thị được trang này. Thử chuyển trang hoặc mở lại PDF.");
      } finally { if (!cancelled) setRendering(false); }
    })();
    return () => { cancelled = true; render?.cancel(); };
  }, [pdf, progress.page, width, zoom, loading]);

  useEffect(() => { if (audio.current) audio.current.playbackRate = speed; }, [speed, track]);

  function toggleBookmark() {
    setProgress(previous => ({ ...previous, bookmarks: previous.bookmarks.includes(previous.page) ? previous.bookmarks.filter(p => p !== previous.page) : [...previous.bookmarks, previous.page].sort((a, b) => a - b) }));
  }

  return <div className="seoul-reader">
    <header className="reader-header">
      <Link href="/library" className="reader-back" aria-label="Về thư viện"><ArrowLeft size={18} /></Link>
      <div className="reader-brand"><span className="reader-brand-icon"><BookOpen size={19} /></span><div><strong>Seoul <span>1A</span></strong><small>{book === "workbook" ? "WORKBOOK" : "STUDENT’S BOOK"}</small></div></div>
      <span className="reader-header-divider" />
      <p className="reader-filename" title={filename}>{filename || "Không gian đọc sách của bạn"}</p>
      <button className="reader-open" onClick={() => input.current?.click()} disabled={loading}><FileUp size={16} /><span>Mở PDF</span></button>
      <button className="reader-icon" onClick={() => setPanel(p => !p)} aria-label={panel ? "Ẩn bảng học tập" : "Hiện bảng học tập"} aria-expanded={panel}>{panel ? <PanelRightClose size={19} /> : <PanelRightOpen size={19} />}</button>
      <input ref={input} type="file" accept="application/pdf,.pdf" className="sr-only" aria-label="Chọn file PDF" onChange={event => { const file = event.target.files?.[0]; if (file) void openFile(file, true); event.target.value = ""; }} />
    </header>

    <div className={`reader-layout ${panel ? "" : "reader-layout-wide"}`}>
      <section className="reader-main" aria-label="Trang sách">
        <div className="reader-toolbar">
          <div className="reader-toolbar-group"><span className="reader-mode"><BookOpen size={14} /> Đọc sách</span><span className="reader-page-total">{pdf ? `${pdf.numPages} trang` : "PDF cá nhân"}</span></div>
          <div className="reader-toolbar-group">
            <button className="reader-icon" disabled={!pdf || zoom <= 0.6} aria-label="Thu nhỏ" onClick={() => setZoom(z => Math.max(0.6, +(z - 0.2).toFixed(1)))}><Minus size={16} /></button>
            <button className="reader-zoom" disabled={!pdf} title="Vừa chiều rộng" onClick={() => setZoom(1)}>{Math.round(zoom * 100)}%</button>
            <button className="reader-icon" disabled={!pdf || zoom >= 2.4} aria-label="Phóng to" onClick={() => setZoom(z => Math.min(2.4, +(z + 0.2).toFixed(1)))}><Plus size={16} /></button>
            <span className="reader-tool-divider" />
            <button className="reader-icon" aria-label="Toàn màn hình" onClick={() => { if (document.fullscreenElement) void document.exitFullscreen().catch(() => setNotice("Không thể thoát toàn màn hình.")); else void document.documentElement.requestFullscreen?.().catch(() => setNotice("Trình duyệt không hỗ trợ toàn màn hình.")); }}><Expand size={16} /></button>
            <button className={`reader-icon ${progress.bookmarks.includes(progress.page) && pdf ? "is-marked" : ""}`} disabled={!pdf} onClick={toggleBookmark} aria-label="Đánh dấu trang" aria-pressed={!!pdf && progress.bookmarks.includes(progress.page)}><Bookmark size={16} /></button>
          </div>
        </div>
        {notice && <p className="reader-notice" role="status">{notice}</p>}
        {error && <p className="reader-error" role="alert">{error}<button aria-label="Đóng thông báo" onClick={() => setError("")}><X size={15} /></button></p>}
        <div className="reader-viewport" ref={viewport}>
          {loading ? <div className="reader-empty"><Loader2 className="animate-spin" size={30} /><h1>Đang mở sách…</h1><p>Chuẩn bị trang đọc cho bạn.</p></div> : pdf ? <div className="reader-paper"><canvas ref={canvas} aria-label={`Trang PDF ${progress.page}`} />{rendering && <span className="reader-rendering" role="status"><Loader2 className="animate-spin" size={16} /> Đang dựng trang…</span>}</div> :
            <div className="reader-empty"><div className="reader-book-art" aria-hidden="true"><span>서울대 한국어</span><strong>1A<span>.</span></strong><small>{book === "workbook" ? "WORKBOOK" : "STUDENT’S BOOK"}</small><BookOpen size={28} /></div><p className="reader-eyebrow">MỞ SÁCH · BẮT ĐẦU HÀNH TRÌNH</p><h1>Một chút tiếng Hàn mỗi ngày.</h1><p>Thêm PDF {book === "workbook" ? "Workbook" : "giáo trình"} Seoul 1A của bạn.<br />Không gian còn lại, cứ để dành cho việc học.</p><button className="reader-primary" onClick={() => input.current?.click()}><Plus size={17} /> Chọn PDF từ thiết bị <ArrowRight size={16} /></button><span className="reader-local"><Check size={13} /> File chỉ lưu trên trình duyệt này</span><div className="reader-empty-features"><span><Headphones size={15} /> Nghe cùng sách</span><span><Bookmark size={15} /> Lưu trang đang đọc</span><span><Highlighter size={15} /> Ghi chú riêng</span></div></div>}
        </div>
        <footer className="reader-footer"><span className="reader-key-hint">← → <span>để chuyển trang</span></span><div className="reader-pagination"><button className="reader-icon" aria-label="Trang trước" disabled={!pdf || progress.page <= 1} onClick={() => go(progress.page - 1)}><ChevronLeft size={18} /></button><form onSubmit={event => { event.preventDefault(); const data = new FormData(event.currentTarget); go(Number(data.get("page"))); }}><label htmlFor="reader-page">Trang</label><input key={`${storageKey}-${progress.page}`} id="reader-page" name="page" type="number" min={1} max={pdf?.numPages ?? 1} defaultValue={progress.page} disabled={!pdf} /><span>/ {pdf?.numPages ?? "—"}</span></form><button className="reader-icon" aria-label="Trang sau" disabled={!pdf || progress.page >= pdf.numPages} onClick={() => go(progress.page + 1)}><ChevronRight size={18} /></button></div><span className="reader-saved">{pdf ? "Đọc theo nhịp của bạn" : "SEOUL KOREAN 1A"}</span></footer>
      </section>

      {panel && <aside className="reader-panel" aria-label="Bảng học tập">
        <div className="reader-tabs" role="tablist" aria-label="Công cụ học tập"><button role="tab" id="audio-tab" aria-controls="audio-panel" aria-selected={tab === "audio"} onClick={() => setTab("audio")}><Headphones size={16} /> File nghe <span>88</span></button><button role="tab" id="notes-tab" aria-controls="notes-panel" aria-selected={tab === "notes"} onClick={() => setTab("notes")}><Highlighter size={16} /> Ghi chú & tra từ</button></div>
        {tab === "audio" ? <div className="reader-panel-content" role="tabpanel" id="audio-panel" aria-labelledby="audio-tab">
          <div className="reader-panel-heading"><span className="reader-eyebrow">LẮNG NGHE & THỰC HÀNH</span><h2>Tiếng Hàn, từng chút một.</h2><p>Audio Seoul 1A · Student’s Book</p></div>
          {book === "workbook" && <p className="reader-audio-note">Đây là audio sách giáo khoa, không phải bản thu Workbook. Số trang bên dưới thuộc Student’s Book.</p>}
          <label className="reader-label" htmlFor="reader-unit"><List size={14} /> Chọn chương</label><select id="reader-unit" value={group} onChange={event => setGroup(Number(event.target.value))}>{SEOUL_GROUPS.map((item, index) => <option key={index} value={index}>{index === 0 ? "Mở đầu" : `Bài ${index}`} · {item.title}</option>)}</select>
          <div className="reader-track-heading"><span>{SEOUL_GROUPS[group].lesson}</span><span>{SEOUL_GROUPS[group].tracks.length} tracks</span></div>
          <div className="reader-track-list">{SEOUL_GROUPS[group].tracks.map(item => <button key={item.track} className={`reader-track ${track === item.track ? "is-active" : ""}`} aria-pressed={track === item.track} onClick={() => setTrack(item.track)}><span className="reader-track-number">{track === item.track ? <Headphones size={15} /> : item.number}</span><span><strong>{item.section}</strong><small>Track {item.number} · SB trang {item.studentPage}</small></span>{track === item.track && <span className="reader-equalizer" aria-hidden="true"><i /><i /><i /></span>}</button>)}</div>
          <div className="reader-player"><div className="reader-now-playing"><span><Headphones size={13} /> ĐANG CHỌN</span><span>TRACK {current.number}</span></div><h3>{current.section}</h3><p>Student’s Book · Trang {current.studentPage}</p><audio ref={audio} controls preload="none" src={current.src} loop={repeat} aria-label={`Audio Seoul 1A Track ${current.number}`} onLoadedMetadata={() => { if (audio.current) audio.current.playbackRate = speed; }} /><div className="reader-player-options"><label>Tốc độ <select aria-label="Tốc độ nghe" value={speed} onChange={event => setSpeed(Number(event.target.value))}>{[0.75, 1, 1.25, 1.5].map(value => <option key={value} value={value}>{value}×</option>)}</select></label><button aria-pressed={repeat} onClick={() => setRepeat(r => !r)} className={repeat ? "is-marked" : ""}>Lặp lại {repeat && <Check size={12} />}</button></div></div>
          <p className="reader-tip"><span>MẸO NHỎ</span>Nghe một lần để hiểu ý, một lần để nhắc lại. Chậm một chút cũng không sao.</p>
        </div> : <div className="reader-panel-content" role="tabpanel" id="notes-panel" aria-labelledby="notes-tab"><div className="reader-panel-heading"><span className="reader-eyebrow">GÓC GHI NHỚ</span><h2>Giữ lại điều vừa học.</h2><p>Ghi chú và đánh dấu theo từng tài liệu.</p></div><form className="reader-dictionary" onSubmit={event => { event.preventDefault(); if (search.trim()) setLookup(search.trim()); }}><label className="reader-label" htmlFor="reader-search">Từ điển Hàn – Việt</label><div><input id="reader-search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Nhập từ cần tra…" maxLength={200} /><button type="submit" aria-label="Tra từ NAVER" disabled={!search.trim()}><Search size={17} /></button></div><p>Tra NAVER cần kết nối mạng.</p></form><label className="reader-label" htmlFor="reader-note">Ghi chú · Trang {progress.page}</label><textarea id="reader-note" placeholder={pdf ? "Từ mới, mẫu câu hay điều bạn muốn ôn lại…" : "Mở PDF để ghi chú theo trang sách."} disabled={!pdf} value={typeof progress.notes[progress.page] === "string" ? progress.notes[progress.page] : ""} maxLength={10000} onChange={event => setProgress(previous => ({ ...previous, notes: { ...previous.notes, [previous.page]: event.target.value } }))} /><p className="reader-note-hint">Tự lưu trên trình duyệt khi bạn viết.</p><div className="reader-bookmarks-heading"><label className="reader-label"><Bookmark size={14} /> Trang đã đánh dấu</label><button className="reader-icon" aria-label="Thêm hoặc bỏ đánh dấu trang" disabled={!pdf} onClick={toggleBookmark}><Plus size={16} /></button></div>{progress.bookmarks.length ? <div className="reader-bookmarks">{progress.bookmarks.map(page => <button key={page} onClick={() => go(page)}><Bookmark size={13} /> Trang {page}<ArrowRight size={13} /></button>)}</div> : <p className="reader-no-bookmarks">Bấm biểu tượng đánh dấu trên thanh công cụ để quay lại trang yêu thích.</p>}</div>}
        <div className="reader-panel-bottom"><span className="reader-status-dot" /> Không gian riêng của bạn <BookOpen size={14} /></div>
      </aside>}
    </div>
    {lookup && <NaverDialog word={lookup} onClose={() => setLookup("")} />}
  </div>;
}
