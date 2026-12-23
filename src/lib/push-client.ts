"use client";

import { createClient } from "@/lib/supabase/client";
import { isAllowedPushEndpoint } from "@/lib/server/push-endpoint";

export function isWebPushSupported(): boolean {
  if (typeof window === "undefined") return false;
  return (
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window
  );
}

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; i++) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export async function getActivePushSubscription(): Promise<PushSubscription | null> {
  if (!isWebPushSupported()) return null;
  const reg = await navigator.serviceWorker.ready;
  return reg.pushManager.getSubscription();
}

export async function enableWebPushReminder(params: {
  userId: string;
  reminderTime: string;
}): Promise<{ ok: boolean; message: string; subscription?: PushSubscription }> {
  if (!isWebPushSupported()) {
    return {
      ok: false,
      message:
        "Trình duyệt này chưa hỗ trợ Web Push. Trên iPhone, hãy cài app ra Màn hình chính (PWA) trước rồi mở từ icon app để bật Push.",
    };
  }

  const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  if (!vapidPublicKey) {
    return { ok: false, message: "Thiếu cấu hình NEXT_PUBLIC_VAPID_PUBLIC_KEY." };
  }

  const permission = await Notification.requestPermission();
  if (permission !== "granted") {
    return {
      ok: false,
      message: "Bạn chưa cấp quyền Thông báo (Notifications) cho trình duyệt/ứng dụng.",
    };
  }

  const reg = await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  if (!sub) {
    sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
    });
  }

  const json = sub.toJSON();
  const p256dh = json.keys?.p256dh;
  const auth = json.keys?.auth;
  if (!json.endpoint || !p256dh || !auth) {
    return { ok: false, message: "Không lấy được khóa Push Subscription từ thiết bị." };
  }
  if (!isAllowedPushEndpoint(json.endpoint)) {
    return { ok: false, message: "Dịch vụ thông báo của trình duyệt này chưa được hỗ trợ." };
  }

  const sb = createClient();
  if (sb) {
    const deviceLabel = navigator.userAgent.includes("Mobile")
      ? "Mobile PWA"
      : "Desktop Browser";
    const { error } = await sb.from("push_subscriptions").upsert(
      {
        user_id: params.userId,
        endpoint: json.endpoint,
        p256dh,
        auth,
        reminder_time: params.reminderTime,
        timezone: "Asia/Ho_Chi_Minh",
        enabled: true,
        device_label: deviceLabel,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id,endpoint" }
    );
    if (error) {
      return { ok: false, message: `Lỗi lưu lịch nhắc lên Supabase: ${error.message}` };
    }
  }

  return {
    ok: true,
    message: `Đã bật nhắc học Web Push hằng ngày lúc ${params.reminderTime} (giờ Việt Nam)!`,
    subscription: sub,
  };
}

export async function disableWebPushReminder(userId: string | null): Promise<void> {
  if (!isWebPushSupported()) return;
  const reg = await navigator.serviceWorker.ready;
  const sub = await reg.pushManager.getSubscription();
  if (sub) {
    const endpoint = sub.endpoint;
    await sub.unsubscribe().catch(() => undefined);
    const sb = createClient();
    if (sb && userId) {
      await sb
        .from("push_subscriptions")
        .delete()
        .eq("user_id", userId)
        .eq("endpoint", endpoint);
    }
  }
}

export async function sendTestPushToThisDevice(): Promise<{ ok: boolean; message: string }> {
  const sub = await getActivePushSubscription();
  if (!sub) {
    return { ok: false, message: "Hãy bật Web Push trước khi gửi thông báo thử." };
  }
  const resp = await fetch("/api/push/test", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ subscription: sub.toJSON() }),
  });
  const data = (await resp.json().catch(() => ({}))) as { message?: string; error?: string };
  if (!resp.ok) {
    return { ok: false, message: data.error || "Không gửi được thông báo thử." };
  }
  return { ok: true, message: data.message || "Đã gửi thông báo đẩy tới thiết bị này!" };
}

export function downloadStudyCalendarIcs(params: {
  reminderTime: string;
  startDate: string;
  targetLevel: string;
}) {
  const [hhStr, mmStr] = (params.reminderTime || "20:00").split(":");
  const hh = String(Number(hhStr) || 20).padStart(2, "0");
  const mm = String(Number(mmStr) || 0).padStart(2, "0");
  const endHour = String((Number(hhStr) + 1) % 24).padStart(2, "0");
  const cleanDate = (params.startDate || new Date().toISOString().slice(0, 10)).replace(/-/g, "");
  const dtStamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const levelLabel = params.targetLevel.replace("_", " ");

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//TOPIK 180//Study Reminder//VI",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VTIMEZONE",
    "TZID:Asia/Ho_Chi_Minh",
    "BEGIN:STANDARD",
    "DTSTART:19700101T000000",
    "TZOFFSETFROM:+0700",
    "TZOFFSETTO:+0700",
    "TZNAME:+07",
    "END:STANDARD",
    "END:VTIMEZONE",
    "BEGIN:VEVENT",
    `UID:topik180-daily-${cleanDate}@topik-180.vercel.app`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART;TZID=Asia/Ho_Chi_Minh:${cleanDate}T${hh}${mm}00`,
    `DTEND;TZID=Asia/Ho_Chi_Minh:${cleanDate}T${endHour}${mm}00`,
    "RRULE:FREQ=DAILY;COUNT=180",
    `SUMMARY:🇰🇷 Học tiếng Hàn TOPIK 180 (Mục tiêu ${levelLabel})`,
    "DESCRIPTION:Hoàn thành Từ vựng SRS + Ngữ pháp + 4 kỹ năng + Quiz cuối ngày tại https://topik-180.vercel.app",
    "URL:https://topik-180.vercel.app",
    "BEGIN:VALARM",
    "TRIGGER:-PT5M",
    "ACTION:DISPLAY",
    "DESCRIPTION:Còn 5 phút nữa đến giờ học tiếng Hàn TOPIK 180!",
    "END:VALARM",
    "BEGIN:VALARM",
    "TRIGGER:PT0M",
    "ACTION:DISPLAY",
    "DESCRIPTION:Đến giờ học tiếng Hàn TOPIK 180 rồi — mở app giữ Streak nhé!",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "topik-180-lich-hoc-6-thang.ics";
  a.click();
  URL.revokeObjectURL(url);
}
