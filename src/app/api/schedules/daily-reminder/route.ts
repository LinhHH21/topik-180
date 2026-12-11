import { handleSchedule } from "@vercel/schedules";
import { createClient } from "@supabase/supabase-js";
import * as webpush from "web-push";

function getCurrentHanoiHour(): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Ho_Chi_Minh",
    hour: "2-digit",
    hour12: false,
  }).formatToParts(new Date());
  return parts.find((p) => p.type === "hour")?.value ?? "20";
}

function getTodayHanoi(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export const POST = handleSchedule(async (metadata) => {
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!publicKey || !privateKey || !supabaseUrl || !serviceRoleKey) {
    console.log(
      `[daily-reminder] ${metadata.executionId}: skipping (missing VAPID or SUPABASE_SERVICE_ROLE_KEY)`
    );
    return;
  }

  webpush.setVapidDetails("mailto:topik180@vercel.app", publicKey, privateKey);

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const currentHour = getCurrentHanoiHour();
  const today = getTodayHanoi();

  const { data: subs, error } = await supabase
    .from("push_subscriptions")
    .select("id, user_id, endpoint, p256dh, auth, reminder_time")
    .eq("enabled", true)
    .like("reminder_time", `${currentHour}:%`);

  if (error || !subs?.length) {
    console.log(`[daily-reminder] hour=${currentHour}: 0 due subscriptions`);
    return;
  }

  const userIds = Array.from(new Set(subs.map((s) => s.user_id)));
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, current_day, streak_count, last_study_date")
    .in("id", userIds);

  const profileMap = new Map((profiles ?? []).map((p) => [p.id, p]));

  let sent = 0;
  for (const sub of subs) {
    const profile = profileMap.get(sub.user_id);
    // Skip if learner already completed today's lesson
    if (profile?.last_study_date === today) continue;

    const dayNum = profile?.current_day ?? 1;
    const streak = profile?.streak_count ?? 0;

    try {
      await webpush.sendNotification(
        {
          endpoint: sub.endpoint,
          keys: { p256dh: sub.p256dh, auth: sub.auth },
        },
        JSON.stringify({
          title: `🇰🇷 Đến giờ học Ngày ${dayNum}/180 — TOPIK 180`,
          body:
            streak > 0
              ? `Đừng để đứt chuỗi ${streak} ngày! Bấm mở app làm bài hôm nay nhé.`
              : "Dành 30–45 phút ôn SRS và bài học hôm nay để tiến gần TOPIK 2–3 nhé!",
          url: `/day/${dayNum}`,
          tag: `topik180-day-${today}`,
        })
      );
      sent += 1;
    } catch (err: unknown) {
      const statusCode = (err as { statusCode?: number })?.statusCode;
      if (statusCode === 404 || statusCode === 410) {
        await supabase.from("push_subscriptions").delete().eq("id", sub.id);
      }
    }
  }

  console.log(
    `[daily-reminder] ${metadata.executionId} hour=${currentHour}: sent ${sent}/${subs.length} push notifications`
  );
});
