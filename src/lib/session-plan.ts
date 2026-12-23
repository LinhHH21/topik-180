import type { LocalStoreState, SkillType, StudyTab } from "@/types/curriculum";
import { dueSpeaking } from "@/lib/speaking-review";

const skills: Record<SkillType, string> = {
  vocab: "Từ vựng",
  grammar: "Ngữ pháp",
  reading: "Đọc",
  listening: "Nghe",
  writing: "Viết",
};
export function recommendation(state: LocalStoreState) {
  const hits = (Object.keys(skills) as SkillType[])
    .map((skill) => {
      const errors = Object.values(state.mistakes).filter(
        (m) => !m.resolved && m.question.skill === skill,
      );
      const scores = state.attempts.slice(0, 10).map((a) => a.skillAccuracy[skill]);
      let total = scores.reduce((n, s) => n + (s?.total || 0), 0);
      let correct = scores.reduce((n, s) => n + (s?.correct || 0), 0);
      if (skill === "writing")
        for (const w of state.writingHistory.slice(0, 5)) {
          if (w.questionNumber && w.result.gradedBy === "gemini") {
            total += w.result.maxScore;
            correct += w.result.estimatedScore;
          }
        }
      const accuracy = total ? Math.round((correct * 100) / total) : 100;
      return { skill, errors, accuracy };
    })
    .filter((h) => h.errors.length || h.accuracy < 80)
    .sort((a, b) => b.errors.length - a.errors.length || a.accuracy - b.accuracy);
  const first = hits[0];
  if (!first) {
    const pending = Object.values(state.progress).flatMap(day =>
      (["reading", "listening"] as const).flatMap(skill => {
        const score = skill === "reading" ? day.readingResult : day.listeningResult;
        return score && score.correct < score.total ? [{ day: day.dayNumber, skill, score }] : [];
      })
    ).sort((a, b) => b.score.updatedAt - a.score.updatedAt)[0];
    if (!pending) return null;
    return {
      label: "Ôn lại " + skills[pending.skill] + " ngày " + pending.day + " · đúng " + pending.score.correct + "/" + pending.score.total,
      href: "/day/" + pending.day + "?tab=" + pending.skill,
    };
  }
  const { skill, errors, accuracy } = first;
  return {
    label:
      skills[skill] +
      " · " +
      (errors.length ? errors.length + " lỗi cần sửa" : accuracy + "% đúng gần đây"),
    href: errors.length
      ? "/mistakes?skill=" + skill
      : skill === "writing"
        ? "/writing"
        : "/day/" + state.settings.currentDay + "?tab=" + skill,
  };
}

export type Task = { label: string; href: string; minutes: number };
export function sessionPlan(state: LocalStoreState, due: number, remaining: number, budget: number) {
  const tasks: Task[] = [];
  const day = state.settings.currentDay;
  const progress = state.progress[day];
  const tip = recommendation(state);
  function add(label: string, href: string, minutes: number) {
    if (!budget || tasks.some((t) => t.href === href)) return;
    const duration = Math.min(minutes, budget);
    tasks.push({ label, href, minutes: duration });
    budget -= duration;
  }
  if (due) add("Ôn " + due + " thẻ đến hạn", "/review", 5);
  const spoken = dueSpeaking(state.speaking).length;
  if (spoken) add("Đọc lại " + spoken + " câu nói chưa đạt", "/review#speaking", 5);
  if (tip) add(tip.label, tip.href, 5);
  const lesson = (tab: StudyTab, label: string, time: number) =>
    add(label, "/day/" + day + "?tab=" + tab, time);
  for (const skill of ["reading", "listening"] as const) {
    const score = skill === "reading" ? progress?.readingResult : progress?.listeningResult;
    if (score && score.correct < score.total) lesson(skill, "Ôn lại " + skills[skill] + " · đúng " + score.correct + "/" + score.total, 5);
  }
  if (remaining) lesson("vocab", remaining + " thẻ còn lại", Math.min(15, Math.ceil(remaining / 2) * 2));
  if (!progress?.grammarDone) lesson("grammar", "Ngữ pháp", 10);
  if (!progress?.listeningDone) lesson("listening", "Nghe · Seoul 1A", 10);
  if (!progress?.readingDone) lesson("reading", "Đọc hiểu", 5);
  if (!progress?.speakingDone) lesson("speaking", "Nói theo mẫu", 5);
  if (!progress?.writingDone) lesson("writing", "Luyện viết", 5);
  if (!progress?.completedAt) lesson("quiz", day % 7 ? "Quiz ngày" : "Thi tuần", 5);
  return tasks;
}

export function weeklyDays(state: LocalStoreState, today: string) {
  const end = Date.parse(today);
  const start = end - ((new Date(end).getUTCDay() + 6) % 7) * 86400000;
  return Object.entries(state.studyDates).filter(
    ([date, n]) => n > 0 && Date.parse(date) >= start && date <= today,
  ).length;
}
