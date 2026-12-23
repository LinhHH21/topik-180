"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BarChart3, Flame, Sparkles, Target, TrendingUp } from "lucide-react";
import { historicalPoints } from "@/lib/exam-score";
import { useStore } from "@/lib/store";
import { weeklySpeeds } from "@/lib/reading-speed";
import type { LocalStoreState, MockExam, SkillType } from "@/types/curriculum";

const SKILL_META: { key: SkillType; label: string; color: string }[] = [
  { key: "vocab", label: "Từ vựng (어휘)", color: "bg-indigo-500" },
  { key: "grammar", label: "Ngữ pháp (문법)", color: "bg-sky-500" },
  { key: "listening", label: "Nghe (듣기)", color: "bg-emerald-500" },
  { key: "reading", label: "Đọc (읽기)", color: "bg-amber-500" },
  { key: "writing", label: "Viết (쓰기)", color: "bg-purple-500" },
];

function SpeakingAndReading({ state }: { state: LocalStoreState }) {
  const spoken = Object.values(state.speaking ?? {});
  const scored = spoken.filter((s) => s.best !== undefined);
  const weak = spoken.filter((s) => s.dueAt).sort((a, b) => (a.last ?? 0) - (b.last ?? 0));
  const weeks = weeklySpeeds(state.readingSpeed ?? []);
  const fastest = Math.max(1, ...weeks.map((w) => w.speed));
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <section className="rounded-2xl bg-slate-900/70 border border-slate-800 p-5 space-y-3">
        <h2 className="font-bold text-white text-sm">Nói (말하기)</h2>
        {spoken.length ? (
          <>
            <p className="text-sm text-slate-200">
              Đã đạt <strong className="text-emerald-300">{spoken.filter((s) => s.passed).length}/{spoken.length} câu</strong>
              {scored.length > 0 && <> · điểm cao nhất trung bình <strong>{Math.round(scored.reduce((sum, s) => sum + s.best!, 0) / scored.length)}%</strong></>}
            </p>
            {weak.length > 0 && (
              <>
                <p className="text-xs text-slate-400">Câu còn yếu, đang trong lịch ôn:</p>
                <ul className="space-y-1 text-sm">
                  {weak.slice(0, 3).map((s) => (
                    <li key={s.ko}>
                      <span lang="ko" className="korean-text text-white">{s.ko}</span>
                      {s.last !== undefined && <span className="text-amber-200"> · {s.last}%</span>}
                    </li>
                  ))}
                </ul>
                <Link className="text-sm text-sky-300" href="/review#speaking">Mở trang Ôn tập →</Link>
              </>
            )}
          </>
        ) : (
          <p className="text-sm text-slate-400">Chưa có câu nói nào được chấm.</p>
        )}
      </section>
      <section className="rounded-2xl bg-slate-900/70 border border-slate-800 p-5 space-y-3">
        <h2 className="font-bold text-white text-sm">Tốc độ đọc theo tuần (chữ/phút)</h2>
        {weeks.length ? (
          <ul className="space-y-2">
            {weeks.map((w) => (
              <li key={w.week} className="grid grid-cols-[4.5rem_1fr_3rem] items-center gap-2 text-xs text-slate-300">
                <span>Từ {w.week}</span>
                <span className="h-2.5 rounded-full bg-slate-800 overflow-hidden" aria-hidden="true">
                  <span className="block h-full bg-amber-500" style={{ width: Math.round((w.speed * 100) / fastest) + "%" }} />
                </span>
                <strong className="text-right text-white">{w.speed}</strong>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-400">Chưa có lần đọc bấm giờ nào. Mở phần Đọc của bài hôm nay để đo.</p>
        )}
      </section>
    </div>
  );
}

export default function AnalyticsPage() {
  const { state, completedDaysCount, dueSrsIds, currentStreak, today, hydrated } = useStore();

  const lastExam = state.attempts.filter(a => a.examId).sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))[0];
  const lastExamId = lastExam?.examId;
  // The exam bank is large, so load it only when there is a result to describe.
  const [loaded, setLoaded] = useState<{ id: string; paper?: MockExam }>();
  useEffect(() => {
    if (!lastExamId) return;
    let live = true;
    import("@/data/mock-exams").then(({ papers }) => {
      if (live) setLoaded({ id: lastExamId, paper: papers.find(p => p.id === lastExamId) });
    });
    return () => { live = false; };
  }, [lastExamId]);
  const paper = loaded?.id === lastExamId ? loaded?.paper : undefined;
  const points = lastExam && historicalPoints(lastExam, paper);

  const skillStats = useMemo(() => {
    const totals: Record<SkillType, { correct: number; total: number }> = {
      vocab: { correct: 0, total: 0 },
      grammar: { correct: 0, total: 0 },
      listening: { correct: 0, total: 0 },
      reading: { correct: 0, total: 0 },
      writing: { correct: 0, total: 0 },
    };

    for (const att of state.attempts) {
      for (const [k, v] of Object.entries(att.skillAccuracy)) {
        const key = k as SkillType;
        if (v && totals[key]) {
          totals[key].correct += v.correct;
          totals[key].total += v.total;
        }
      }
    }

    // Include writing submissions average in writing skill
    for (const wr of state.writingHistory) {
      if (!wr.questionNumber || wr.result.gradedBy !== "gemini") continue;
      totals.writing.correct += wr.result.estimatedScore;
      totals.writing.total += wr.result.maxScore;
    }

    return totals;
  }, [state.attempts, state.writingHistory]);

  const srsCards = Object.values(state.srs).filter(card => !card.vocabId.startsWith("grammar:"));
  const totalVocabLearned = srsCards.filter((card) => card.reps > 0).length;
  const matureCards = srsCards.filter((c) => c.scheduledDays >= 7).length;
  const retentionRate =
    srsCards.length > 0
      ? Math.round(
          (srsCards.reduce((acc, c) => acc + Math.max(0, c.reps - c.lapses), 0) /
            Math.max(1, srsCards.reduce((acc, c) => acc + c.reps, 0))) *
            100
        )
      : 0;

  // 7-day SRS due forecast
  const forecast = useMemo(() => {
    const midnight = Date.parse(today + "T00:00:00+07:00");
    return Array.from({ length: 7 }, (_, i) => {
      const start = midnight + i * 86400000;
      const end = start + 86400000;
      const count = srsCards.filter((c) => {
        const due = new Date(c.dueAt).getTime();
        return due < end && (i === 0 || due >= start);
      }).length;
      return { label: i === 0 ? "Hôm nay" : `+${i} ngày`, count };
    });
  }, [srsCards, today]);

  // Last 90 days heatmap cells aligned with Asia/Ho_Chi_Minh timezone
  const heatmapDays = useMemo(() => {
    const todayMs = Date.parse(today);
    return Array.from({ length: 90 }, (_, idx) => {
      const key = new Date(todayMs - (89 - idx) * 86400000).toISOString().slice(0, 10);
      const count = state.studyDates[key] ?? 0;
      return { key, count };
    });
  }, [state.studyDates, today]);

  // Readiness Predictor
  const avgQuiz =
    state.attempts.length > 0
      ? Math.round(
          state.attempts.reduce((a, b) => a + b.percentage, 0) / state.attempts.length
        )
      : 0;
  const dayFactor = Math.min(100, Math.round((completedDaysCount / 120) * 100));
  const readinessTopik2 = Math.min(100, Math.round(dayFactor * 0.55 + avgQuiz * 0.45));
  const writing = skillStats.writing;
  const writingPct = writing.total ? Math.round(100 * writing.correct / writing.total) : null;
  const priorities = SKILL_META.flatMap(({ key, label }) => {
    const stat = skillStats[key];
    const mistakes = Object.values(state.mistakes).filter((m) => !m.resolved && m.question.skill === key);
    const accuracy = stat.total ? Math.round(100 * stat.correct / stat.total) : null;
    if (!mistakes.length && (accuracy === null || accuracy >= 80)) return [];
    return [{
      key, label, accuracy, errors: mistakes.length,
      href: mistakes.length ? "/mistakes?skill=" + key
        : key === "writing" ? "/writing" : "/day/" + state.settings.currentDay + "?tab=" + key,
    }];
  }).sort((a, b) => (a.accuracy ?? 100) - (b.accuracy ?? 100) || b.errors - a.errors);
  const readinessTopik3 = Math.min(
    100,
    Math.round(
      Math.min(100, (completedDaysCount / 180) * 100) * 0.5 +
        avgQuiz * 0.35 +
        (writingPct ?? 0) * 0.15
    )
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-indigo-400" /> Tiến độ học & gợi ý ôn tập
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Theo dõi độ chính xác từng kỹ năng, tỷ lệ ghi nhớ SRS và mức độ sẵn sàng cho kỳ thi TOPIK 2–3.
        </p>
      </div>

      <section className="rounded-2xl border border-sky-500/30 bg-sky-950/20 p-5 space-y-3">
        <h2 className="font-bold text-white">Nên ôn gì hôm nay?</h2>
        <div className="flex flex-wrap gap-3">
          {dueSrsIds.length > 0 && (
            <Link href="/review" className="rounded-xl bg-sky-700 px-4 py-3 text-sm font-semibold text-white hover:bg-sky-600">
              Ôn {dueSrsIds.length} thẻ đến hạn →
            </Link>
          )}
          {priorities.slice(0, 3).map(({ key, label, accuracy, errors, href }) => (
            <Link key={key} href={href}
              className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-white hover:border-sky-400">
              <strong>{label}</strong>{accuracy !== null && " · " + accuracy + "%"}
              <span className="block text-xs mt-1 text-sky-300">
                {errors ? "Ôn " + errors + " lỗi chưa sửa" : "Luyện thêm"} →
              </span>
            </Link>
          ))}
          {!priorities.length && !dueSrsIds.length && (
            <Link href={state.attempts.length ? "/mock-exams" : "/day/" + state.settings.currentDay + "?tab=quiz"}
              className="text-sm text-sky-300">
              {state.attempts.length ? "Không còn bài ôn ưu tiên. Thử một đề bấm giờ →" : "Làm quiz ngày để xác định kỹ năng cần ôn →"}
            </Link>
          )}
        </div>
        {priorities.length > 0 && <p className="text-xs text-slate-400">
          Ưu tiên kỹ năng dưới 80% hoặc còn lỗi, xếp theo độ chính xác từ thấp đến cao.
        </p>}
      </section>

      {hydrated && <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-2">
        <h2 className="font-bold text-white">Kết quả thi thử gần nhất</h2>
        {lastExam ? <>
          <p>{paper?.title ?? lastExam.examId} · {new Date(lastExam.createdAt).toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })} · {lastExam.totalQuestions} câu trắc nghiệm</p>
          <p>{points ? "Nghe " + points.listening + "/100 · Đọc " + points.reading + "/100" : "Thiếu dữ liệu để tính điểm từng kỹ năng."}</p>
        </> : <p>Chưa có kết quả thi thử</p>}
        <Link className="text-sky-300" href="/mock-exams">Vào phòng thi →</Link>
      </section>}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-gradient-to-br from-emerald-950/50 to-slate-900 border border-emerald-500/30 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-emerald-300 flex items-center gap-1.5">
              <Target className="w-4 h-4" /> Tiến độ mục tiêu TOPIK 2
            </span>
            <span className="text-2xl font-black text-white">{readinessTopik2}%</span>
          </div>
          <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-emerald-500 transition-all"
              style={{ width: `${readinessTopik2}%` }}
            />
          </div>
          <p className="text-xs text-slate-400">
            55% từ tiến độ 120 ngày sơ cấp ({Math.min(120, completedDaysCount)}/120) và 45% từ điểm trung bình bài kiểm tra ({avgQuiz}%).
          </p>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-indigo-950/50 to-slate-900 border border-indigo-500/30 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-indigo-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" /> Mức sẵn sàng TOPIK 3
            </span>
            <span className="text-2xl font-black text-white">{writingPct === null || !state.attempts.length ? "—" : readinessTopik3 + "%"}</span>
          </div>
          <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-indigo-500 transition-all"
              style={{ width: `${writingPct === null || !state.attempts.length ? 0 : readinessTopik3}%` }}
            />
          </div>
          <p className="text-xs text-slate-400">
            Tiến độ 180 ngày chiếm 50%, điểm kiểm tra 35%, chất lượng bài viết 15%.{" "}
            {writingPct === null ? "Chưa có bài viết đã chấm." : "Điểm Viết " + writingPct + "%."}
            {!state.attempts.length && " Cần ít nhất một bài kiểm tra."}
            <Link className="text-sky-300" href="/writing"> Luyện Viết →</Link>
          </p>
        </div>
      </div>

      {/* 5-Skill Accuracy Breakdown */}
      <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-6 space-y-4">
        <h2 className="font-bold text-white flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-sky-400" /> Độ chính xác theo 5 kỹ năng
        </h2>
        <div className="space-y-3.5">
          {SKILL_META.map((s) => {
            const stat = skillStats[s.key];
            const pct =
              stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0;
            return (
              <div key={s.key} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-200">{s.label}</span>
                  <span className="text-slate-400">
                    {stat.total > 0 ? `${pct}% (${stat.correct}/${stat.total})` : "Chưa có dữ liệu"}
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full ${s.color} transition-all`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {hydrated && <SpeakingAndReading state={state} />}

      {/* SRS Stats & 7-Day Forecast */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-5 space-y-4">
          <h2 className="font-bold text-white text-sm">Hiệu quả ghi nhớ SRS</h2>
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3">
              <div className="text-[11px] text-slate-400">Đã học</div>
              <div className="text-xl font-bold text-white mt-0.5">{totalVocabLearned}</div>
            </div>
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3">
              <div className="text-[11px] text-slate-400">Nhớ sâu</div>
              <div className="text-xl font-bold text-emerald-400 mt-0.5">{matureCards}</div>
            </div>
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3">
              <div className="text-[11px] text-slate-400">Retention</div>
              <div className="text-xl font-bold text-sky-400 mt-0.5">{retentionRate}%</div>
            </div>
          </div>
          <div className="text-xs text-slate-400">
            Đến hạn ngay lúc này: <strong className="text-rose-300">{dueSrsIds.length} thẻ</strong>
          </div>
        </div>

        <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-5 space-y-4">
          <h2 className="font-bold text-white text-sm">Dự báo số thẻ cần ôn 7 ngày tới</h2>
          <div className="grid grid-cols-7 gap-2 items-end h-28 pt-2">
            {forecast.map((f) => {
              const max = Math.max(1, ...forecast.map((x) => x.count));
              const hPct = Math.round((f.count / max) * 100);
              return (
                <div key={f.label} className="flex flex-col items-center gap-1 h-full justify-end">
                  <span className="text-[10px] text-indigo-300 font-semibold">{f.count}</span>
                  <div className="w-full bg-slate-800 rounded-t-md h-16 flex items-end overflow-hidden">
                    <div
                      className="w-full bg-indigo-500 rounded-t-md transition-all"
                      style={{ height: `${hPct}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-slate-400 truncate">{f.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 90-Day Activity Heatmap */}
      <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-white text-sm flex items-center gap-2">
            <Flame className="w-4 h-4 text-amber-400" /> Biểu đồ chuyên cần 90 ngày gần nhất
          </h2>
          <span className="text-xs text-slate-400">
            Chuỗi ngày học hiện tại: <strong className="text-amber-300">{currentStreak} ngày</strong>
          </span>
        </div>
        <div className="grid grid-cols-[repeat(15,minmax(0,1fr))] sm:grid-cols-[repeat(30,minmax(0,1fr))] gap-1.5">
          {heatmapDays.map((cell) => {
            const cls =
              cell.count === 0
                ? "bg-slate-800/80"
                : cell.count <= 2
                  ? "bg-emerald-900"
                  : cell.count <= 5
                    ? "bg-emerald-600"
                    : "bg-emerald-400";
            return (
              <div
                key={cell.key}
                title={hydrated ? `${cell.key}: ${cell.count} hoạt động học` : undefined}
                className={`aspect-square rounded-sm ${cls}`}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
