"use client";

import { startTransition, useEffect, useMemo, useRef, useState } from "react";
import { NaverDialog, NaverLookup } from "@/components/NaverDictionary";
import { preload } from "react-dom";
import Link from "next/link";
import {
  BookOpen,
  Check,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Volume2,
} from "lucide-react";
import type { RawVocabSeed } from "@/data/vocab-bank";
import { GRAMMAR_BANK as ALL_GRAMMAR, GRAMMAR_DUPLICATE_OF } from "@/data/grammar-bank";

import { playKoreanAudio } from "@/lib/audio";
import { analyzeKoreanWordPhonetics, toPhoneticHangul } from "@/lib/korean-phonetics";
import { romanizeHangul } from "@/lib/romanize";
import { useStore } from "@/lib/store";
import type { TopikLevel } from "@/types/curriculum";

type Entry = RawVocabSeed & { id?: string; search: string; romaja: string; keywords: string };
const pageSize = 8;
// Retired duplicates stay in the bank for old review cards but are not listed twice.
const GRAMMAR_BANK = ALL_GRAMMAR.filter((g) => !GRAMMAR_DUPLICATE_OF[g.id]);

type TabFilter = "vocab" | "grammar" | "custom";

function DictionarySearch({ onSearch }: { onSearch: (value: string) => void }) {
  const [lookup, setLookup] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <div className="mt-4 space-y-2">
      <form role="search" onSubmit={event => {
        event.preventDefault();
        const value = String(new FormData(event.currentTarget).get("word") ?? "").trim();
        if (value) setLookup(value);
      }} className="flex flex-col gap-2 sm:flex-row">
        <div className="relative min-w-0 flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            name="word"
            required
            pattern=".*\S.*"
            maxLength={300}
            enterKeyHint="search"
            type="text"
            aria-label="Tra từ điển"
            onChange={event => {
              const value = event.currentTarget.value;
              clearTimeout(timer.current);
              // Keep typing responsive and coalesce rapid edits, including Hangul composition.
              timer.current = setTimeout(() => startTransition(() => onSearch(value)), 80);
            }}
            placeholder="Nhập tiếng Hàn hoặc tiếng Việt…"
            className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-950 border border-slate-700 focus:border-sky-500 focus:outline-none text-sm text-white placeholder:text-slate-400"
          />
        </div>
        <button type="submit" aria-haspopup="dialog" className="rounded-xl bg-emerald-400 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-emerald-300">
          Tra NAVER Hàn–Việt
        </button>
      </form>
      <p className="text-xs leading-relaxed text-slate-400">
        Gõ tiếng Hàn, tiếng Việt hoặc romaja để lọc kho TOPIK. Nhấn Enter hoặc nút tra để gửi từ sang NAVER và xem kết quả tại đây.
      </p>
      {lookup && <NaverDialog word={lookup} onClose={() => setLookup("")} />}
    </div>
  );
}

export default function DictionaryPage() {
  preload("/api/dictionary", { as: "fetch", crossOrigin: "anonymous" });
  const { state, addCustomVocab, deleteCustomVocab, queueVocabForSrs } = useStore();
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<TabFilter>("vocab");
  const [levelFilter, setLevelFilter] = useState<"ALL" | TopikLevel>("ALL");
  const [showAddForm, setShowAddForm] = useState(false);

  // Add custom word form
  const [newKo, setNewKo] = useState("");
  const [newVi, setNewVi] = useState("");
  const [newLevel, setNewLevel] = useState<TopikLevel>("TOPIK_1");
  const [newExKo, setNewExKo] = useState("");
  const [newExVi, setNewExVi] = useState("");
  const [addedToast, setToastText] = useState("");
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // Each notice restarts the timer, so an earlier one can never clear a newer one.
  const setAddedToast = (message: string) => {
    clearTimeout(toastTimer.current);
    setToastText(message);
    toastTimer.current = setTimeout(() => setToastText(""), 3500);
  };
  useEffect(() => () => clearTimeout(toastTimer.current), []);
  const [queuedKeys, setQueuedKeys] = useState<Record<string, boolean>>({});

  const [words, setWords] = useState<Entry[]>([]);
  const [page, setPage] = useState(0);
  const [failed, setFailed] = useState(false);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setFailed(false);
    fetch("/api/dictionary", { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw Error();
        return response.json();
      })
      .then((data: Omit<Entry, "keywords">[]) => setWords(data.map(v => ({
        ...v, keywords: [v.korean, v.vietnamese, v.topic].join("\n").normalize("NFC").toLowerCase(),
      }))))
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [attempt]);
  const customVocab = useMemo(() => state.customVocab ?? [], [state.customVocab]);

  const normalizedQuery = query.trim().normalize("NFC").toLowerCase();
  const hasHangulInQuery = /[\uac00-\ud7a3]/.test(query);
  const isAsciiQuery = /^[a-z0-9\s-]+$/i.test(normalizedQuery);

  const levelCounts = useMemo(() => {
    let t1 = 0;
    let t2 = 0;
    let t3 = 0;
    for (const v of words) {
      if (v.level === "TOPIK_1") t1++;
      else if (v.level === "TOPIK_2") t2++;
      else t3++;
    }
    return { t1, t2, topikI: t1 + t2, t3, total: t1 + t2 + t3 };
  }, [words]);

  const livePhonetic = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed || !hasHangulInQuery) return null;
    const phonetic = toPhoneticHangul(trimmed);
    const romaja = romanizeHangul(phonetic, { hyphenate: true, raw: true });
    const rules = Array.from(
      new Set(
        trimmed
          .split(/\s+/)
          .flatMap((w) => analyzeKoreanWordPhonetics(w).rules)
      )
    );
    return { original: trimmed, phonetic, romaja, rules };
  }, [query, hasHangulInQuery]);

  const filteredVocab = useMemo(() => {
    const latin = normalizedQuery.replaceAll("-", "");
    return words.filter(v =>
      (levelFilter === "ALL" || v.level === levelFilter) &&
      (!normalizedQuery || v.keywords.includes(normalizedQuery) || (isAsciiQuery && latin && v.search.includes(latin)))
    );
  }, [words, isAsciiQuery, levelFilter, normalizedQuery]);

  const filteredGrammar = useMemo(() => {
    return GRAMMAR_BANK.filter((g) => {
      if (levelFilter !== "ALL" && g.level !== levelFilter) return false;
      if (!normalizedQuery) return true;
      return (
        g.pattern.toLowerCase().includes(normalizedQuery) ||
        g.meaningVi.toLowerCase().includes(normalizedQuery) ||
        g.quickSummaryVi.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [levelFilter, normalizedQuery]);

  const filteredCustom = useMemo(() => {
    return customVocab.filter((v) => {
      if (levelFilter !== "ALL" && v.level !== levelFilter) return false;
      if (!normalizedQuery) return true;
      return (
        v.korean.toLowerCase().includes(normalizedQuery) ||
        v.vietnamese.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [customVocab, levelFilter, normalizedQuery]);

  const handleAddCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKo.trim() || !newVi.trim()) return;
    const added = await addCustomVocab({
      korean: newKo,
      vietnamese: newVi,
      level: newLevel,
      exampleKo: newExKo,
      exampleVi: newExVi,
    });
    if (!added) {
      setAddedToast("Từ này với cùng nghĩa đã có trong Sổ từ.");
      return;
    }
    setAddedToast(`Đã thêm "${added.korean}" vào Sổ từ & hàng đợi ôn SRS!`);
    setNewKo("");
    setNewVi("");
    setNewExKo("");
    setNewExVi("");
    setShowAddForm(false);
    setTab("custom");
  };

  const handleQueueBuiltInWord = (korean: string, vietnamese: string, level: TopikLevel, exampleKo: string, exampleVi: string) => {
    const existing = words.find(v => v.korean === korean && v.id) ?? customVocab.find(v=>v.korean===korean && v.vietnamese===vietnamese);
    if (existing?.id) {
      queueVocabForSrs(existing.id);
    } else {
      addCustomVocab({ korean, vietnamese, level, exampleKo, exampleVi });
    }
    setQueuedKeys((prev) => ({ ...prev, [korean]: true }));
    setAddedToast(`Đã đưa "${korean}" vào hàng đợi ôn tập SRS hôm nay!`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1 basis-full">
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Search className="w-6 h-6 text-sky-400" /> Từ điển Hàn–Việt
          </h1>
          <DictionarySearch onSearch={value => { setQuery(value); setPage(0); }} />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition"
          >
            <Plus className="w-4 h-4" /> Thêm từ của riêng tôi
          </button>
          <Link
            prefetch={false} href="/review"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-300 text-xs font-semibold transition"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Ôn tập SRS →
          </Link>
        </div>
      </div>

      {/* TOPIK Vocabulary Coverage Stats & Official NIKL Attribution */}
      <div className="rounded-2xl bg-slate-900/70 border border-emerald-500/25 p-4 space-y-2.5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
          <div className="rounded-xl bg-slate-950/70 border border-slate-800 px-3 py-2">
            <div className="text-slate-400">TOPIK 1 (Sơ cấp 1)</div>
            <div className="text-base font-extrabold text-white mt-0.5">
              {levelCounts.t1.toLocaleString("vi-VN")} từ
            </div>
          </div>
          <div className="rounded-xl bg-slate-950/70 border border-slate-800 px-3 py-2">
            <div className="text-slate-400">TOPIK 2 (Sơ cấp 2)</div>
            <div className="text-base font-extrabold text-sky-300 mt-0.5">
              {levelCounts.t2.toLocaleString("vi-VN")} từ
            </div>
          </div>
          <div className="rounded-xl bg-emerald-950/30 border border-emerald-500/30 px-3 py-2">
            <div className="text-emerald-300">Tổng TOPIK I (1+2)</div>
            <div className="text-base font-extrabold text-emerald-200 mt-0.5">
              {levelCounts.topikI.toLocaleString("vi-VN")} từ ✓
            </div>
          </div>
          <div className="rounded-xl bg-indigo-950/35 border border-indigo-500/30 px-3 py-2">
            <div className="text-indigo-300">Tổng dồn TOPIK 1–3</div>
            <div className="text-base font-extrabold text-white mt-0.5">
              {levelCounts.total.toLocaleString("vi-VN")} từ ✓
            </div>
          </div>
        </div>
        <p className="text-[11px] text-slate-400">
          Nguồn kho từ vựng TOPIK: <strong>Viện Quốc ngữ Quốc gia Hàn Quốc (국립국어원 한국어기초사전 — KRDICT)</strong>, giấy phép mở CC BY-SA 2.0 KR, đối chiếu tần suất TOPIK I &amp; II.
        </p>
      </div>

      {addedToast && (
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/40 px-4 py-3 text-xs text-emerald-200 font-medium flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          {addedToast}
        </div>
      )}

      {/* Search Bar & Level Filter */}
      <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-4 space-y-3">
        <h2 className="font-semibold text-slate-100">Kho TOPIK và sổ từ cá nhân</h2>

        {/* Live Pronunciation Analyzer for ANY Korean text typed */}
        {livePhonetic && (
          <div className="rounded-xl bg-emerald-950/30 border border-emerald-500/35 p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="text-[11px] font-semibold text-emerald-300 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Phân tích cách đọc nối âm trực tiếp:
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span lang="ko" className="korean-text text-base font-bold text-white">
                  {livePhonetic.original}
                </span>
                <span className="text-slate-400">→</span>
                <span lang="ko" className="korean-text text-base font-bold text-emerald-300">
                  [{livePhonetic.phonetic}]
                </span>
                <span className="text-xs font-mono text-sky-300">/{livePhonetic.romaja}/</span>
              </div>
              {livePhonetic.rules.length > 0 && (
                <div className="text-[11px] text-amber-300">
                  ⚡ Quy tắc áp dụng: {livePhonetic.rules.join(" • ")}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => playKoreanAudio(livePhonetic.original, { rate: 0.85 })}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-white font-medium"
              >
                <Volume2 className="w-3.5 h-3.5 text-sky-400" /> Nghe phát âm
              </button>
              <button
                type="button"
                onClick={() => {
                  setNewKo(livePhonetic.original);
                  setShowAddForm(true);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs text-white font-semibold"
              >
                <Plus className="w-3.5 h-3.5" /> Lưu vào Sổ từ
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "vocab", label: `Từ vựng (${words.length})` },
                { id: "grammar", label: `Ngữ pháp (${GRAMMAR_BANK.length})` },
                { id: "custom", label: `Sổ từ của tôi (${customVocab.length})` },
              ] as { id: TabFilter; label: string }[]
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => { setTab(t.id); setPage(0); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  tab === t.id
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-950 border border-slate-800 text-slate-300 hover:text-white"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1">
            {(["ALL", "TOPIK_1", "TOPIK_2", "TOPIK_3"] as const).map((lv) => (
              <button
                key={lv}
                type="button"
                onClick={() => { setLevelFilter(lv); setPage(0); }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                  levelFilter === lv
                    ? "bg-sky-700 text-white"
                    : "bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-200"
                }`}
              >
                {lv === "ALL" ? "Mọi cấp" : lv.replace("_", " ")}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Add Custom Word Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddCustom}
          className="rounded-2xl bg-indigo-950/30 border border-indigo-500/40 p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-indigo-400" /> Thêm từ vựng cá nhân vào hàng đợi ôn SRS
            </h2>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-xs text-slate-400 hover:text-white"
            >
              Đóng
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-slate-300 mb-1">Từ tiếng Hàn *</label>
              <input lang="ko"
                type="text"
                required
                value={newKo}
                onChange={(e) => setNewKo(e.target.value)}
                placeholder="VD: 설레다, 단골집..."
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white korean-text"
              />
              {newKo.trim() && (
                <div className="text-[11px] text-emerald-300 mt-1">
                  Đọc thật: [{toPhoneticHangul(newKo.trim())}] • /{romanizeHangul(newKo.trim(), { hyphenate: true })}/
                </div>
              )}
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Nghĩa tiếng Việt *</label>
              <input
                type="text"
                required
                value={newVi}
                onChange={(e) => setNewVi(e.target.value)}
                placeholder="VD: Hồi hộp phấn khích / Quán quen"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Cấp độ mục tiêu</label>
              <select
                value={newLevel}
                onChange={(e) => setNewLevel(e.target.value as TopikLevel)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
              >
                <option value="TOPIK_1">TOPIK 1</option>
                <option value="TOPIK_2">TOPIK 2</option>
                <option value="TOPIK_3">TOPIK 3</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-300 mb-1">Câu ví dụ tiếng Hàn (tùy chọn)</label>
              <input lang="ko"
                type="text"
                value={newExKo}
                onChange={(e) => setNewExKo(e.target.value)}
                placeholder="VD: 내일 여행을 생각하니 설레요."
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white korean-text"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Dịch nghĩa câu ví dụ (tùy chọn)</label>
              <input
                type="text"
                value={newExVi}
                onChange={(e) => setNewExVi(e.target.value)}
                placeholder="VD: Nghĩ đến chuyến du lịch ngày mai thấy hồi hộp quá."
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
              />
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"
          >
            <Plus className="w-4 h-4" /> Lưu từ &amp; Đưa vào lịch ôn FSRS ngay
          </button>
        </form>
      )}

      {/* TAB 1: BUILT-IN VOCABULARY */}
      {tab === "vocab" && (
        <div className="space-y-3">
          <div className="text-xs text-slate-400">
            {failed ? <button onClick={() => retry(n => n + 1)}>Không tải được từ điển · Thử lại</button>
              : !words.length ? "Đang tải từ điển…" : <>Tìm thấy <strong>{filteredVocab.length}</strong> từ khớp</>}
            {filteredVocab.length > pageSize && (
              <div className="flex items-center gap-3 mt-2">
                <button disabled={!page} onClick={() => setPage(page - 1)} className="rounded-lg p-2 bg-slate-800 disabled:opacity-50">Trang trước</button>
                <span aria-live="polite">Trang {page + 1} / {Math.ceil(filteredVocab.length / pageSize)}</span>
                <button disabled={(page + 1) * pageSize >= filteredVocab.length} onClick={() => setPage(page + 1)} className="rounded-lg p-2 bg-slate-800 disabled:opacity-50">Trang sau</button>
              </div>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredVocab.slice(page * pageSize, (page + 1) * pageSize).map((v) => {
              const phonetic = v.pronunciation;
              const romaja = v.romaja;
              const isQueued = queuedKeys[v.korean];
              return (
                <div
                  key={`${v.level}-${v.korean}`}
                  className="rounded-2xl bg-slate-900/70 border border-slate-800 p-4 space-y-2 [content-visibility:auto] [contain-intrinsic-size:auto_190px]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span lang="ko" className="korean-text text-lg font-extrabold text-white">
                          {v.korean}
                        </span>
                        <span lang="ko" className="korean-text text-xs text-emerald-300 font-semibold">
                          [{phonetic}]
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 font-semibold">
                          {v.level.replace("_", " ")} • {v.topic}
                        </span>
                      </div>
                      <div className="text-xs text-sky-400/85 font-mono">/{romaja}/</div>
                      <div className="text-sm font-bold text-emerald-300 mt-1 mb-2">{v.vietnamese}</div>
                      <NaverLookup word={v.korean} />
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => playKoreanAudio(v.korean, { rate: 0.85 })}
                        className="p-2 rounded-lg bg-slate-800 hover:bg-indigo-600 text-slate-200 transition"
                        aria-label={`Nghe ${v.korean}`}
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleQueueBuiltInWord(
                            v.korean,
                            v.vietnamese,
                            v.level,
                            v.exampleKo,
                            v.exampleVi || "Giải thích nghĩa · " + v.definitionVi
                          )
                        }
                        className={`px-2.5 py-2 rounded-lg text-[11px] font-semibold transition ${
                          isQueued
                            ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                            : "bg-slate-800 hover:bg-sky-700 text-sky-300 hover:text-white"
                        }`}
                      >
                        {isQueued ? "Đã thêm SRS" : "+ Ôn SRS"}
                      </button>
                    </div>
                  </div>

                  <div className="rounded-xl bg-slate-950/70 border border-slate-800/80 px-3 py-2 text-xs flex items-center justify-between gap-2">
                    <div>
                      <div lang="ko" className="korean-text text-sky-200">{v.exampleKo}</div>
                      <div className="text-slate-400 mt-0.5">{v.exampleVi || (v.definitionVi && "Giải thích nghĩa · " + v.definitionVi)}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => playKoreanAudio(v.exampleKo, { rate: 0.85 })}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 shrink-0"
                      aria-label="Nghe câu ví dụ"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: GRAMMAR REFERENCE */}
      {tab === "grammar" && (
        <div className="space-y-3">
          <div className="text-xs text-slate-400">
            Tìm thấy <strong>{filteredGrammar.length}</strong> mẫu ngữ pháp TOPIK I–II
          </div>
          {filteredGrammar.map((g) => (
            <div
              key={g.id}
              className="rounded-2xl bg-slate-900/70 border border-slate-800 p-5 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-indigo-400" />
                  <span lang="ko" className="korean-text text-base font-extrabold text-white">
                    {g.pattern}
                  </span>
                </div>
                <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 font-semibold">
                  {g.level.replace("_", " ")}
                </span>
              </div>
              <div className="text-sm font-semibold text-emerald-300">{g.meaningVi}</div>
              <NaverLookup word={g.pattern} />
              <p className="text-xs text-slate-300 leading-relaxed">{g.quickSummaryVi}</p>
              {g.examples[0] && (
                <div className="rounded-xl bg-slate-950/80 border border-slate-800 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <div lang="ko" className="korean-text text-sky-200 font-medium">{g.examples[0].ko}</div>
                    <div className="text-slate-400 mt-0.5">{g.examples[0].vi}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => playKoreanAudio(g.examples[0].ko, { rate: 0.85 })}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-indigo-600 text-slate-200 shrink-0"
                    aria-label="Nghe ví dụ ngữ pháp"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: PERSONAL CUSTOM WORDBOOK */}
      {tab === "custom" && (
        <div className="space-y-3">
          {filteredCustom.length === 0 ? (
            <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-8 text-center space-y-3">
              <Sparkles className="w-9 h-9 text-indigo-400 mx-auto" />
              <div className="text-base font-bold text-white">Sổ từ cá nhân của bạn đang trống</div>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Mỗi khi gặp từ hay trên phim, TikTok hay ngoài đời, bấm{" "}
                <strong>&quot;Thêm từ của riêng tôi&quot;</strong> để lưu lại — app sẽ tự tính cách đọc nối âm, phát âm MP3 và đưa vào lịch ôn FSRS tự động!
              </p>
              <button
                type="button"
                onClick={() => setShowAddForm(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"
              >
                <Plus className="w-4 h-4" /> Thêm từ đầu tiên ngay
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredCustom.map((v) => (
                <div
                  key={v.id}
                  className="rounded-2xl bg-slate-900/70 border border-indigo-500/30 p-4 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span lang="ko" className="korean-text text-lg font-extrabold text-white">
                          {v.korean}
                        </span>
                        <span lang="ko" className="korean-text text-xs text-emerald-300 font-semibold">
                          [{v.pronunciation}]
                        </span>
                      </div>
                      <div className="text-xs text-sky-400/85 font-mono">
                        /{romanizeHangul(v.pronunciation, { hyphenate: true, raw: true })}/
                      </div>
                      <div className="text-sm font-bold text-emerald-300 mt-1 mb-2">{v.vietnamese}</div>
                      <NaverLookup word={v.korean} />
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => playKoreanAudio(v.korean, { rate: 0.85 })}
                        className="p-2 rounded-lg bg-slate-800 hover:bg-indigo-600 text-slate-200"
                        aria-label={`Nghe ${v.korean}`}
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteCustomVocab(v.id)}
                        className="p-2 rounded-lg bg-slate-800 hover:bg-rose-600 text-slate-400 hover:text-white"
                        aria-label={`Xóa ${v.korean}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {v.exampleKo && v.exampleKo !== `${v.korean}.` && (
                    <div className="text-xs text-slate-300 bg-slate-950/70 rounded-lg px-3 py-2">
                      <div lang="ko" className="korean-text text-sky-200">{v.exampleKo}</div>
                      <div className="text-slate-400">{v.exampleVi || (v.definitionVi && "Giải thích nghĩa · " + v.definitionVi)}</div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
