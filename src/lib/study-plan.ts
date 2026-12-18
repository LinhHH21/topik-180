import { daysBetween } from "./utils";

export function studyStreaks(studyDates: Record<string, number>, today: string) {
  const dates = Object.keys(studyDates)
    .filter((date) => date <= today && studyDates[date] > 0)
    .sort();
  let lastStudyDate: string | undefined;
  let streakCount = 0;
  let longestStreak = 0;
  for (const date of dates) {
    streakCount = lastStudyDate && daysBetween(lastStudyDate, date) === 1 ? streakCount + 1 : 1;
    longestStreak = Math.max(longestStreak, streakCount);
    lastStudyDate = date;
  }
  return { lastStudyDate, streakCount, longestStreak };
}

export function activeStreak(last: string | undefined, count: number, today: string) {
  if (!last) return 0;
  const gap = daysBetween(last, today);
  return gap === 0 || gap === 1 ? count : 0;
}

export function studyPlan(start: string, today: string, completed: number) {
  const elapsed = daysBetween(start, today);
  if (!Number.isFinite(elapsed)) return null;
  const finish = new Date(start + "T00:00:00Z");
  finish.setUTCDate(finish.getUTCDate() + 179);
  const deadline = finish.toISOString().slice(0, 10).split("-").reverse().join("/");
  const days = Math.max(0, Math.min(180, 180 - elapsed));
  const remaining = 180 - completed;
  // Only days that have already ended can be missed.
  const behind = Math.max(0, Math.min(elapsed, 180) - completed);
  const ahead = Math.max(0, completed - Math.max(0, elapsed + 1));
  let guidance = "Đúng tiến độ. Học một bài mỗi ngày.";
  if (!remaining) guidance = "Đã hoàn thành 180 bài. Hãy ôn lại các lỗi sai.";
  else if (elapsed < 0) guidance = `Còn ${-elapsed} ngày đến buổi đầu tiên.`;
  else if (!days) guidance = "Đã qua ngày đích. Tiếp tục từ bài chưa hoàn thành.";
  else if (behind) {
    const pace = Math.ceil(remaining / days);
    guidance = `Chậm ${behind} bài. ${pace <= 2
      ? "Học thêm một bài khi có thời gian."
      : "Cân nhắc đổi ngày bắt đầu trong Cài đặt để giãn lịch."}`;
  } else if (ahead) guidance = `Sớm ${ahead} bài. Dành thời gian ôn từ đến hạn.`;
  return { deadline, days, remaining, guidance };
}
