import { handleSchedule } from "@vercel/schedules";
import { createClient } from "@supabase/supabase-js";
import * as webpush from "web-push";
import { isAllowedPushEndpoint } from "@/lib/server/push-endpoint";

/** The RPC secret is exposed to the anon role's RPC surface, so it must be long and random. */
const MIN_CRON_SECRET_LENGTH = 32;
const PUSH_TIMEOUT_MS = 5000;

interface DueReminderRow {
  sub_id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  current_day: number;
  streak_count: number;
}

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
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const rawCronSecret = process.env.PUSH_CRON_SECRET;
  const cronSecret =
    rawCronSecret && rawCronSecret.length >= MIN_CRON_SECRET_LENGTH ? rawCronSecret : undefined;
  if (rawCronSecret && !cronSecret) {
    console.error(
      `[daily-reminder] PUSH_CRON_SECRET is shorter than ${MIN_CRON_SECRET_LENGTH} characters; ignoring it`
    );
  }

  if (!publicKey || !privateKey || !supabaseUrl) {
    console.log(`[daily-reminder] ${metadata.executionId}: skipping (missing VAPID or SUPABASE_URL)`);
    return;
  }

  const useRpc = Boolean(cronSecret && anonKey);
  if (!useRpc && !serviceRoleKey) {
    console.log(
      `[daily-reminder] ${metadata.executionId}: skipping (missing PUSH_CRON_SECRET and SUPABASE_SERVICE_ROLE_KEY)`
    );
    return;
  }

  webpush.setVapidDetails("mailto:topik180@vercel.app", publicKey, privateKey);

  const supabase = createClient(supabaseUrl, (useRpc ? anonKey : serviceRoleKey)!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const currentHour = getCurrentHanoiHour();
  const today = getTodayHanoi();

  let dueRows: DueReminderRow[] = [];

  if (useRpc && cronSecret) {
    const { data, error } = await supabase.rpc("get_due_push_reminders", {
      p_cron_secret: cronSecret,
      p_hour: currentHour,
      p_today: today,
    });
    if (error) {
      console.error(`[daily-reminder] RPC error:`, error.message);
      return;
    }
    dueRows = (data ?? []) as DueReminderRow[];
  } else {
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
    dueRows = subs
      .filter((s) => profileMap.get(s.user_id)?.last_study_date !== today)
      .map((s) => ({
        sub_id: s.id,
        endpoint: s.endpoint,
        p256dh: s.p256dh,
        auth: s.auth,
        current_day: profileMap.get(s.user_id)?.current_day ?? 1,
        streak_count: profileMap.get(s.user_id)?.streak_count ?? 0,
      }));
  }

  // Never POST to hosts outside the browser push services (SSRF guard for legacy rows).
  dueRows = dueRows.filter((row) => isAllowedPushEndpoint(row.endpoint));

  if (dueRows.length === 0) {
    console.log(`[daily-reminder] hour=${currentHour}: 0 due reminders`);
    return;
  }

  let sent = 0;
  for (const row of dueRows) {
    try {
      await webpush.sendNotification(
        {
          endpoint: row.endpoint,
          keys: { p256dh: row.p256dh, auth: row.auth },
        },
        JSON.stringify({
          title: `🇰🇷 Đến giờ học Ngày ${row.current_day}/180 — TOPIK 180`,
          body:
            row.streak_count > 0
              ? `Đừng để đứt chuỗi ${row.streak_count} ngày! Bấm mở app làm bài hôm nay nhé.`
              : "Dành 30–45 phút ôn SRS và bài học hôm nay để tiến gần TOPIK 2–3 nhé!",
          url: `/day/${row.current_day}`,
          tag: `topik180-day-${today}`,
        }),
        { timeout: PUSH_TIMEOUT_MS }
      );
      sent += 1;
    } catch (err: unknown) {
      const statusCode = (err as { statusCode?: number })?.statusCode;
      if (statusCode === 404 || statusCode === 410) {
        if (useRpc && cronSecret) {
          await supabase.rpc("delete_expired_push_subscription", {
            p_cron_secret: cronSecret,
            p_sub_id: row.sub_id,
          });
        } else {
          await supabase.from("push_subscriptions").delete().eq("id", row.sub_id);
        }
      }
    }
  }

  console.log(
    `[daily-reminder] ${metadata.executionId} hour=${currentHour}: sent ${sent}/${dueRows.length} push notifications`
  );
});
