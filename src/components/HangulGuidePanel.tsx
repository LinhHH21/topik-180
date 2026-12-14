"use client";

import { useState } from "react";
import {
  BookMarked,
  CheckCircle2,
  HelpCircle,
  Layers,
  RotateCcw,
  Sparkles,
  Volume2,
  XCircle,
} from "lucide-react";
import {
  BUILDER_FINALS,
  BUILDER_INITIALS,
  BUILDER_VOWELS,
  CONFUSED_PAIRS,
  CONSONANTS_BASIC,
  CONSONANTS_TENSE,
  QUICK_BUILDER_FINALS,
  RULE_MINI_QUIZ,
  SEVEN_PATCHIM_SOUNDS,
  SEVEN_PRONUNCIATION_RULES,
  VOWELS_BASIC,
  VOWELS_COMPOUND,
  composeSyllableByIndices,
  decomposeKoreanWordToSyllables,
  getPatchimSoundLabel,
} from "@/data/hangul-guide";
import { playKoreanAudio } from "@/lib/audio";
import { romanizeHangul } from "@/lib/romanize";

type GuideTab = "alphabet" | "builder" | "rules" | "quiz";

export function HangulGuidePanel({ compact = false }: { compact?: boolean }) {
  const [tab, setTab] = useState<GuideTab>("rules");

  // Syllable builder state (default: 한 = ㅎ + ㅏ + ㄴ)
  const [choIdx, setChoIdx] = useState(18); // ㅎ
  const [jungIdx, setJungIdx] = useState(0); // ㅏ
  const [jongIdx, setJongIdx] = useState(4); // ㄴ

  // Selected alphabet letter tip
  const [selectedTip, setSelectedTip] = useState<{
    char: string;
    nameKo: string;
    romaja: string;
    viCue: string;
    tipVi: string;
    sampleSyllable: string;
  } | null>(null);

  // Mini-test state
  const [quizIdx, setQuizIdx] = useState(0);
  const [pickedOption, setPickedOption] = useState<string | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  const composedChar = composeSyllableByIndices(choIdx, jungIdx, jongIdx);
  const composedRomaja = romanizeHangul(composedChar, { raw: true });
  const composedMeta = decomposeKoreanWordToSyllables(composedChar)[0];
  const activePatchim = BUILDER_FINALS[jongIdx];

  const currentQuiz = RULE_MINI_QUIZ[quizIdx];

  const handlePickQuiz = (opt: string) => {
    if (pickedOption !== null || !currentQuiz) return;
    setPickedOption(opt);
    playKoreanAudio(currentQuiz.word, { rate: 0.85 });
    if (opt === currentQuiz.answer) {
      setQuizScore((s) => s + 1);
    }
  };

  const handleNextQuiz = () => {
    if (quizIdx + 1 >= RULE_MINI_QUIZ.length) {
      setQuizDone(true);
    } else {
      setQuizIdx((i) => i + 1);
      setPickedOption(null);
    }
  };

  const handleResetQuiz = () => {
    setQuizIdx(0);
    setPickedOption(null);
    setQuizScore(0);
    setQuizDone(false);
  };

  return (
    <div className="space-y-4">
      {/* Tab Navigation */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 rounded-2xl bg-slate-900/90 border border-slate-800 p-1.5">
        {[
          { id: "rules" as const, label: "7 Quy tắc biến âm", icon: Sparkles },
          { id: "builder" as const, label: "Ghép chữ & 7 Patchim", icon: Layers },
          { id: "alphabet" as const, label: "40 Chữ cái Hangul", icon: BookMarked },
          { id: "quiz" as const, label: "Mini-test 1 phút", icon: HelpCircle },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition ${
                active
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* ==================== TAB 1: 7 PRONUNCIATION RULES ==================== */}
      {tab === "rules" && (
        <div className="space-y-3">
          <div className="rounded-xl bg-sky-950/35 border border-sky-500/30 p-3.5 text-xs text-sky-100">
            <strong>Quên quy tắc lúc đang học?</strong> Bấm vào bất kỳ ví dụ màu xanh nào bên dưới để nghe cách người Hàn đọc thực tế so với mặt chữ!
          </div>

          <div className="space-y-3">
            {SEVEN_PRONUNCIATION_RULES.map((rule) => (
              <div
                key={rule.id}
                className="rounded-2xl bg-slate-900/75 border border-slate-800 p-4 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-indigo-500/20 border border-indigo-400/40 text-indigo-300 text-xs font-black flex items-center justify-center">
                      {rule.number}
                    </span>
                    <h3 className="text-sm sm:text-base font-bold text-white">
                      {rule.nameVi}{" "}
                      <span className="korean-text text-sky-300 font-semibold text-xs">
                        ({rule.nameKo})
                      </span>
                    </h3>
                  </div>
                  <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-200 border border-amber-500/30 font-medium">
                    {rule.formula}
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  💡 <strong className="text-emerald-300">Mẹo nhớ:</strong> {rule.memoryTipVi}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {rule.examples.map((ex) => (
                    <button
                      key={ex.written}
                      type="button"
                      onClick={() => playKoreanAudio(ex.written, { rate: 0.8 })}
                      className="flex items-center justify-between gap-2 rounded-xl bg-slate-950/80 hover:bg-slate-800 border border-slate-800 hover:border-sky-500/40 px-3 py-2 text-left transition"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="korean-text text-sm font-bold text-white">
                            {ex.written}
                          </span>
                          <span className="text-slate-500 text-xs">→</span>
                          <span className="korean-text text-sm font-bold text-amber-300">
                            [{ex.spoken}]
                          </span>
                        </div>
                        <div className="text-[11px] text-sky-300/80 italic">/{ex.romaja}/</div>
                        <div className="text-[11px] text-slate-400 truncate">{ex.meaningVi}</div>
                      </div>
                      <Volume2 className="w-4 h-4 text-sky-400 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================== TAB 2: SYLLABLE BUILDER + 7 PATCHIM ==================== */}
      {tab === "builder" && (
        <div className="space-y-5">
          {/* Interactive Syllable Composer */}
          <div className="rounded-2xl bg-gradient-to-b from-indigo-950/35 to-slate-900/90 border border-indigo-500/35 p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-white">
                  Máy thử ghép chữ Hangul trực quan
                </h3>
                <p className="text-xs text-slate-400">
                  Chọn lần lượt <strong>1. Phụ âm đầu</strong> + <strong>2. Nguyên âm</strong> + <strong>3. Patchim (tầng đáy)</strong> để xem chữ ghép ra và nghe đọc.
                </p>
              </div>
            </div>

            {/* Live Result Display */}
            <div className="rounded-2xl bg-slate-950/90 border border-slate-800 p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => playKoreanAudio(composedChar, { rate: 0.8 })}
                  className="w-20 h-20 rounded-2xl bg-indigo-600/20 hover:bg-indigo-600/35 border-2 border-indigo-400/50 flex items-center justify-center korean-text text-5xl font-black text-white transition shadow-lg"
                  title="Bấm để nghe âm tiết này"
                >
                  {composedChar}
                </button>
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-sm font-bold">
                    <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-200 korean-text">
                      {BUILDER_INITIALS[choIdx]}
                    </span>
                    <span className="text-slate-500">+</span>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-200 korean-text">
                      {BUILDER_VOWELS[jungIdx]}
                    </span>
                    {activePatchim && (
                      <>
                        <span className="text-slate-500">+</span>
                        <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-200 korean-text">
                          {activePatchim}
                        </span>
                      </>
                    )}
                  </div>
                  <div className="text-xs text-sky-300 font-semibold">
                    Romaja: /{composedRomaja}/ • {getPatchimSoundLabel(activePatchim)}
                  </div>
                  {composedMeta && (
                    <div className="text-[11px] text-slate-400">
                      Cấu trúc khối: <strong className="text-slate-200">{composedMeta.layoutVi}</strong>
                    </div>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => playKoreanAudio(composedChar, { rate: 0.8 })}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shrink-0"
              >
                <Volume2 className="w-4 h-4" /> Nghe chữ &ldquo;{composedChar}&rdquo;
              </button>
            </div>

            {/* Pickers */}
            <div className="space-y-3">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-300 mb-1.5">
                  1. Phụ âm đầu (trên / trái)
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {BUILDER_INITIALS.map((c, idx) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => {
                        setChoIdx(idx);
                        playKoreanAudio(composeSyllableByIndices(idx, jungIdx, jongIdx), { rate: 0.85 });
                      }}
                      className={`korean-text w-9 h-9 rounded-lg text-base font-bold border transition ${
                        choIdx === idx
                          ? "bg-indigo-600 border-indigo-400 text-white"
                          : "bg-slate-950 border-slate-800 text-slate-200 hover:border-indigo-400"
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-300 mb-1.5">
                  2. Nguyên âm (bên phải hoặc nằm ngang ở giữa)
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {BUILDER_VOWELS.map((v, idx) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => {
                        setJungIdx(idx);
                        playKoreanAudio(composeSyllableByIndices(choIdx, idx, jongIdx), { rate: 0.85 });
                      }}
                      className={`korean-text w-9 h-9 rounded-lg text-base font-bold border transition ${
                        jungIdx === idx
                          ? "bg-emerald-600 border-emerald-400 text-white"
                          : "bg-slate-950 border-slate-800 text-slate-200 hover:border-emerald-400"
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300 mb-1.5">
                  3. Patchim — Tầng đáy (không bắt buộc)
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_BUILDER_FINALS.map((f) => (
                    <button
                      key={f.idx}
                      type="button"
                      onClick={() => {
                        setJongIdx(f.idx);
                        playKoreanAudio(composeSyllableByIndices(choIdx, jungIdx, f.idx), { rate: 0.85 });
                      }}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition ${
                        jongIdx === f.idx
                          ? "bg-amber-500/25 border-amber-400 text-amber-200"
                          : "bg-slate-950 border-slate-800 text-slate-300 hover:border-amber-400"
                      }`}
                    >
                      <span className="korean-text">{f.label}</span>{" "}
                      <span className="text-[10px] opacity-75">({f.soundVi})</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 7 Representative Patchim Sounds */}
          <div className="space-y-3">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white">
                7 Âm đại diện Patchim (nhớ 7 dòng này là đọc chuẩn 100% âm cuối!)
              </h3>
              <p className="text-xs text-slate-400">
                Tiếng Hàn có 27 phụ âm đáy nhưng khi đứng cuối từ chỉ phát ra đúng <strong>7 âm</strong> này (mẹo nhớ: <strong>가느다란 물방울</strong> = ㄱ, ㄴ, ㄷ, ㄹ, ㅁ, ㅂ, ㅇ).
              </p>
            </div>

            <div className={`grid grid-cols-1 ${compact ? "" : "md:grid-cols-2"} gap-3`}>
              {SEVEN_PATCHIM_SOUNDS.map((group) => (
                <div
                  key={group.sound}
                  className="rounded-2xl bg-slate-900/75 border border-slate-800 p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/50 korean-text text-2xl font-black text-amber-200 flex items-center justify-center">
                        {group.sound}
                      </span>
                      <div>
                        <div className="text-xs font-bold text-white">{group.viClosing}</div>
                        <div className="text-[11px] text-slate-400">
                          Gồm chữ đáy:{" "}
                          <span className="korean-text text-sky-300 font-bold">
                            {group.members.join(", ")}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-300">{group.tipVi}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {group.examples.map((ex) => (
                      <button
                        key={ex.ko}
                        type="button"
                        onClick={() => playKoreanAudio(ex.ko, { rate: 0.8 })}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs transition"
                      >
                        <span className="korean-text font-bold text-white">{ex.ko}</span>
                        <span className="text-amber-300 text-[11px]">{ex.pron}</span>
                        <span className="text-slate-400 text-[11px]">({ex.vi})</span>
                        <Volume2 className="w-3 h-3 text-sky-400" />
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 3: 40 HANGUL LETTERS ==================== */}
      {tab === "alphabet" && (
        <div className="space-y-5">
          {/* Active letter detail banner */}
          {selectedTip && (
            <div className="rounded-2xl bg-indigo-950/50 border border-indigo-500/40 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-xl bg-indigo-600/25 border border-indigo-400/50 flex items-center justify-center korean-text text-3xl font-black text-white">
                  {selectedTip.char}
                </div>
                <div>
                  <div className="text-sm font-bold text-white">
                    <span className="korean-text text-sky-300">{selectedTip.nameKo}</span> • Romaja:{" "}
                    <span className="text-amber-300">{selectedTip.romaja}</span> • Gần tiếng Việt:{" "}
                    <span className="text-emerald-300">{selectedTip.viCue}</span>
                  </div>
                  <p className="text-xs text-slate-300 mt-0.5">{selectedTip.tipVi}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => playKoreanAudio(selectedTip.sampleSyllable, { rate: 0.8 })}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white"
              >
                <Volume2 className="w-3.5 h-3.5" /> Nghe ({selectedTip.sampleSyllable})
              </button>
            </div>
          )}

          {/* 14 Basic Consonants */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-300">
              14 Phụ âm cơ bản (bấm từng ô để nghe & xem mẹo đọc)
            </h3>
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
              {CONSONANTS_BASIC.map((c) => (
                <button
                  key={c.char}
                  type="button"
                  onClick={() => {
                    setSelectedTip(c);
                    playKoreanAudio(c.sampleSyllable, { rate: 0.8 });
                  }}
                  className={`rounded-xl border p-2.5 text-center transition ${
                    selectedTip?.char === c.char
                      ? "bg-indigo-600/25 border-indigo-400"
                      : "bg-slate-900/80 border-slate-800 hover:border-indigo-400/60"
                  }`}
                >
                  <div className="korean-text text-2xl font-black text-white">{c.char}</div>
                  <div className="text-[11px] font-semibold text-sky-300">{c.romaja}</div>
                  <div className="text-[10px] text-slate-400 truncate">{c.viCue}</div>
                </button>
              ))}
            </div>
          </div>

          {/* 5 Tense Consonants */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-rose-300">
              5 Phụ âm căng (đọc chắc, không bật hơi)
            </h3>
            <div className="grid grid-cols-5 gap-2">
              {CONSONANTS_TENSE.map((c) => (
                <button
                  key={c.char}
                  type="button"
                  onClick={() => {
                    setSelectedTip(c);
                    playKoreanAudio(c.sampleSyllable, { rate: 0.8 });
                  }}
                  className={`rounded-xl border p-2.5 text-center transition ${
                    selectedTip?.char === c.char
                      ? "bg-rose-600/25 border-rose-400"
                      : "bg-slate-900/80 border-slate-800 hover:border-rose-400/60"
                  }`}
                >
                  <div className="korean-text text-2xl font-black text-white">{c.char}</div>
                  <div className="text-[11px] font-semibold text-rose-300">{c.romaja}</div>
                  <div className="text-[10px] text-slate-400 truncate">{c.viCue}</div>
                </button>
              ))}
            </div>
          </div>

          {/* 10 Basic Vowels */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-300">
              10 Nguyên âm cơ bản (chú ý nét ngang ㅗ/ㅛ/ㅜ/ㅠ/ㅡ nằm DƯỚI phụ âm)
            </h3>
            <div className="grid grid-cols-5 gap-2">
              {VOWELS_BASIC.map((v) => (
                <button
                  key={v.char}
                  type="button"
                  onClick={() => {
                    setSelectedTip(v);
                    playKoreanAudio(v.sampleSyllable, { rate: 0.8 });
                  }}
                  className={`rounded-xl border p-2.5 text-center transition ${
                    selectedTip?.char === v.char
                      ? "bg-emerald-600/25 border-emerald-400"
                      : "bg-slate-900/80 border-slate-800 hover:border-emerald-400/60"
                  }`}
                >
                  <div className="korean-text text-2xl font-black text-white">{v.char}</div>
                  <div className="text-[11px] font-semibold text-emerald-300">{v.romaja}</div>
                  <div className="text-[10px] text-slate-400 truncate">{v.viCue}</div>
                </button>
              ))}
            </div>
          </div>

          {/* 11 Compound Vowels */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300">
              11 Nguyên âm ghép (rất hay quên — bấm nghe để nhớ lại!)
            </h3>
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
              {VOWELS_COMPOUND.map((v) => (
                <button
                  key={v.char}
                  type="button"
                  onClick={() => {
                    setSelectedTip(v);
                    playKoreanAudio(v.sampleSyllable, { rate: 0.8 });
                  }}
                  className={`rounded-xl border p-2.5 text-center transition ${
                    selectedTip?.char === v.char
                      ? "bg-amber-600/25 border-amber-400"
                      : "bg-slate-900/80 border-slate-800 hover:border-amber-400/60"
                  }`}
                >
                  <div className="korean-text text-2xl font-black text-white">{v.char}</div>
                  <div className="text-[11px] font-semibold text-amber-300">{v.romaja}</div>
                  <div className="text-[10px] text-slate-400">{v.components}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Confused pairs comparison */}
          <div className="space-y-2.5 pt-2 border-t border-slate-800">
            <h3 className="text-sm font-bold text-white">
              So sánh 5 nhóm âm người Việt hay lẫn nhất
            </h3>
            <div className="space-y-2.5">
              {CONFUSED_PAIRS.map((pair) => (
                <div
                  key={pair.id}
                  className="rounded-xl bg-slate-900/75 border border-slate-800 p-3.5 space-y-2"
                >
                  <div className="text-xs font-bold text-sky-300">{pair.title}</div>
                  <p className="text-[11px] text-slate-300">{pair.tipVi}</p>
                  <div className="flex flex-wrap gap-2">
                    {pair.items.map((it) => (
                      <button
                        key={it.ko}
                        type="button"
                        onClick={() => playKoreanAudio(it.ko, { rate: 0.75 })}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs transition"
                      >
                        <span className="korean-text font-bold text-white">{it.ko}</span>
                        <span className="text-sky-300 text-[11px]">/{it.romaja}/</span>
                        <span className="text-slate-400 text-[11px]">• {it.viCue}</span>
                        <Volume2 className="w-3.5 h-3.5 text-sky-400" />
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 4: 1-MINUTE PRONUNCIATION RULES QUIZ ==================== */}
      {tab === "quiz" && (
        <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-5 space-y-4">
          {quizDone ? (
            <div className="text-center py-4 space-y-3">
              <CheckCircle2 className="w-11 h-11 text-emerald-400 mx-auto" />
              <div className="text-xl font-black text-white">
                Bạn đúng {quizScore} / {RULE_MINI_QUIZ.length} câu quy tắc phát âm!
              </div>
              <p className="text-xs text-slate-300 max-w-md mx-auto">
                {quizScore >= 7
                  ? "Quá đỉnh! Bạn đã nắm cực chắc 7 quy tắc biến âm & Patchim quan trọng nhất tiếng Hàn."
                  : "Làm thêm 1 vòng nữa (chỉ mất 1 phút) là não sẽ tự nhớ mặt chữ biến âm ngay khi gặp trong bài học!"}
              </p>
              <button
                type="button"
                onClick={handleResetQuiz}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Làm lại Mini-test 8 câu
              </button>
            </div>
          ) : (
            currentQuiz && (
              <>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-indigo-300">
                    Mini-test 1 phút • Câu {quizIdx + 1}/{RULE_MINI_QUIZ.length}
                  </span>
                  <span className="text-emerald-300 font-semibold">Đúng: {quizScore}</span>
                </div>

                <div className="rounded-xl bg-slate-950/90 border border-slate-800 p-5 text-center space-y-2">
                  <div className="korean-text text-4xl font-black text-white">
                    {currentQuiz.word}
                  </div>
                  <div className="text-xs text-slate-400">
                    Nghĩa: <strong className="text-slate-200">{currentQuiz.meaningVi}</strong>
                  </div>
                  <button
                    type="button"
                    onClick={() => playKoreanAudio(currentQuiz.word, { rate: 0.8 })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-800 hover:bg-indigo-600 text-xs text-slate-200 transition"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> Nghe gợi ý cách đọc
                  </button>
                </div>

                <p className="text-sm font-semibold text-white">{currentQuiz.questionVi}</p>

                <div className="grid grid-cols-2 gap-2.5">
                  {currentQuiz.options.map((opt) => {
                    const isPicked = pickedOption === opt;
                    const isRight = opt === currentQuiz.answer;
                    let cls = "bg-slate-950 border-slate-800 text-slate-200 hover:border-indigo-400";
                    if (pickedOption !== null) {
                      if (isRight) cls = "bg-emerald-500/20 border-emerald-400 text-emerald-200";
                      else if (isPicked) cls = "bg-rose-500/20 border-rose-500 text-rose-200";
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={pickedOption !== null}
                        onClick={() => handlePickQuiz(opt)}
                        className={`korean-text px-4 py-3 rounded-xl border text-base font-bold transition ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {pickedOption !== null && (
                  <div className="space-y-3">
                    <div
                      className={`rounded-xl p-3.5 text-xs flex items-start gap-2 ${
                        pickedOption === currentQuiz.answer
                          ? "bg-emerald-500/15 border border-emerald-500/30 text-emerald-200"
                          : "bg-rose-500/15 border border-rose-500/30 text-rose-200"
                      }`}
                    >
                      {pickedOption === currentQuiz.answer ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <div className="font-bold">{currentQuiz.ruleNameVi}</div>
                        <p className="mt-0.5">{currentQuiz.explanationVi}</p>
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={handleNextQuiz}
                        className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white"
                      >
                        {quizIdx + 1 >= RULE_MINI_QUIZ.length ? "Xem kết quả" : "Câu tiếp theo →"}
                      </button>
                    </div>
                  </div>
                )}
              </>
            )
          )}
        </div>
      )}
    </div>
  );
}
