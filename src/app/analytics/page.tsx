"use client";

import { useMemo } from "react";
import { BarChart3, Flame, Sparkles, Target, TrendingUp } from "lucide-react";
import { useStore } from "@/lib/store";
import type { SkillType } from "@/types/curriculum";

const SKILL_META: { key: SkillType; label: string; color: string }[] = [
  { key: "vocab", label: "Từ vựng (어휘)", color: "bg-indigo-500" },
  { key: "grammar", label: "Ngữ pháp (문법)", color: "bg-sky-500" },
  { key: "listening", label: "Nghe (듣기)", color: "bg-emerald-500" },
  { key: "reading", label: "Đọc (읽기)", color: "bg-amber-500" },
  { key: "writing", label: "Viết (쓰기)", color: "bg-purple-500" },
];

export default function AnalyticsPage() {
  const { state, completedDaysCount, dueSrsIds } = useStore();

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
      totals.writing.correct += wr.result.estimatedScore;
      totals.writing.total += wr.result.maxScore;
    }

    return totals;
  }, [state.attempts, state.writingHistory]);

  const srsCards = Object.values(state.srs);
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
    const now = Date.now();
    return Array.from({ length: 7 }, (_, i) => {
      const start = now + i * 86400000;
      const end = start + 86400000;
      const count = srsCards.filter((c) => {
        const due = new Date(c.dueAt).getTime();
        return i === 0 ? due <= end : due > start && due <= end;
      }).length;
      return { label: i === 0 ? "Hôm nay" : `+${i} ngày`, count };
    });
  }, [srsCards]);

  // Last 90 days heatmap cells aligned with Asia/Ho_Chi_Minh timezone
  const heatmapDays = useMemo(() => {
    const fmt = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Ho_Chi_Minh",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    const nowMs = Date.now();
    return Array.from({ length: 90 }, (_, idx) => {
      const d = new Date(nowMs - (89 - idx) * 86400000);
      const key = fmt.format(d);
      const count = state.studyDates[key] ?? 0;
      return { key, count };
    });
  }, [state.studyDates]);

  // Readiness Predictor
  const avgQuiz =
    state.attempts.length > 0
      ? Math.round(
          state.attempts.reduce((a, b) => a + b.percentage, 0) / state.attempts.length
        )
      : 0;
  const dayFactor = Math.min(100, Math.round((completedDaysCount / 120) * 100));
  const readinessTopik2 = Math.min(100, Math.round(dayFactor * 0.55 + avgQuiz * 0.45));
  const readinessTopik3 = Math.min(
    100,
    Math.round(
      Math.min(100, (completedDaysCount / 180) * 100) * 0.5 +
        avgQuiz * 0.35 +
        Math.min(100, state.writingHistory.length * 10) * 0.15
    )
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-indigo-400" /> Phân tích tiến độ & Dự đoán điểm TOPIK
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Theo dõi độ chính xác từng kỹ năng, tỷ lệ ghi nhớ SRS và mức độ sẵn sàng cho kỳ thi TOPIK 2–3.
        </p>
      </div>

      {/* Readiness Predictor Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-gradient-to-br from-emerald-950/50 to-slate-900 border border-emerald-500/30 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-emerald-300 flex items-center gap-1.5">
              <Target className="w-4 h-4" /> Mức sẵn sàng TOPIK 2
            </span>
            <span className="text-2xl font-black text-white">{readinessTopik2}%</span>
          </div>
          <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-emerald-500 transition-all"
              style={{ width: `${Math.max(4, readinessTopik2)}%` }}
            />
          </div>
          <p className="text-xs text-slate-400">
            Tính từ tiến độ 120 ngày sơ cấp ({completedDaysCount}/120) và điểm trung bình bài kiểm tra ({avgQuiz}%).
          </p>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-indigo-950/50 to-slate-900 border border-indigo-500/30 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-indigo-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" /> Mức sẵn sàng TOPIK 3
            </span>
            <span className="text-2xl font-black text-white">{readinessTopik3}%</span>
          </div>
          <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-indigo-500 transition-all"
              style={{ width: `${Math.max(4, readinessTopik3)}%` }}
            />
          </div>
          <p className="text-xs text-slate-400">
            Tính từ trọn lộ trình 180 ngày, điểm trung bình ({avgQuiz}%) và số bài luyện Viết Q51–53 ({state.writingHistory.length} bài).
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
            Cần ôn hôm nay: <strong className="text-rose-300">{dueSrsIds.length} thẻ</strong>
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
                      style={{ height: `${Math.max(8, hPct)}%` }}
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
            Streak hiện tại: <strong className="text-amber-300">{state.settings.streakCount} ngày</strong>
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
                title={`${cell.key}: ${cell.count} hoạt động học`}
                className={`aspect-square rounded-sm ${cls}`}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
