import { NextResponse } from "next/server";
import * as webpush from "web-push";
import { z } from "zod";
import { isAllowedPushEndpoint } from "@/lib/server/push-endpoint";
import { guardApiRequest, readJsonBody } from "@/lib/server/request-guard";

const PUSH_TIMEOUT_MS = 5000;
const base64Url = z.string().regex(/^[A-Za-z0-9_-]+={0,2}$/);

const requestSchema = z.object({
  subscription: z.object({
    endpoint: z.string().refine(isAllowedPushEndpoint),
    expirationTime: z.number().nullable().optional(),
    keys: z.object({
      p256dh: base64Url.min(80).max(100),
      auth: base64Url.min(16).max(32),
    }),
  }),
});

function withDeadline<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("push timeout")), ms);
  });
  return Promise.race([promise, deadline]).finally(() => clearTimeout(timer));
}

export async function POST(req: Request) {
  const blocked = guardApiRequest(req, {
    name: "push-test",
    windows: [
      { limit: 3, windowMs: 60_000 },
      { limit: 20, windowMs: 3_600_000 },
    ],
  });
  if (blocked) return blocked;

  const body = await readJsonBody(req, 4096);
  if (!body.ok) return body.response;
  const parsed = requestSchema.safeParse(body.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Đăng ký Push không hợp lệ hoặc không thuộc dịch vụ thông báo được hỗ trợ." },
      { status: 400 },
    );
  }

  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  if (!publicKey || !privateKey) {
    return NextResponse.json({ error: "Chưa cấu hình VAPID keys trên server." }, { status: 500 });
  }

  try {
    webpush.setVapidDetails("mailto:topik180@vercel.app", publicKey, privateKey);
    await withDeadline(
      webpush.sendNotification(
        parsed.data.subscription,
        JSON.stringify({
          title: "TOPIK 180 — Thông báo nhắc học hoạt động!",
          body: "Tuyệt vời! Điện thoại của bạn đã sẵn sàng nhận lịch nhắc học tiếng Hàn mỗi ngày.",
          url: "/",
          tag: "topik180-test-push",
        }),
        { timeout: PUSH_TIMEOUT_MS, TTL: 60 },
      ),
      PUSH_TIMEOUT_MS + 1000,
    );
    return NextResponse.json({
      ok: true,
      message: "Đã bắn thông báo đẩy từ server tới thiết bị của bạn!",
    });
  } catch (err) {
    const statusCode = (err as { statusCode?: number })?.statusCode;
    console.error("[push/test] send failed", statusCode ?? "network/timeout");
    if (statusCode === 404 || statusCode === 410) {
      return NextResponse.json(
        { error: "Đăng ký Push trên thiết bị đã hết hạn. Hãy tắt rồi bật lại nhắc học." },
        { status: 410 },
      );
    }
    return NextResponse.json(
      { error: "Không gửi được thông báo thử lúc này. Vui lòng thử lại sau." },
      { status: 502 },
    );
  }
}
