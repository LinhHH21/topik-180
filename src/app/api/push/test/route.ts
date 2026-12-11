import { NextResponse } from "next/server";
import * as webpush from "web-push";

export async function POST(req: Request) {
  try {
    const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
    const privateKey = process.env.VAPID_PRIVATE_KEY;

    if (!publicKey || !privateKey) {
      return NextResponse.json(
        { error: "Chưa cấu hình VAPID keys trên server." },
        { status: 500 }
      );
    }

    const body = (await req.json()) as {
      subscription?: webpush.PushSubscription;
    };
    if (!body.subscription?.endpoint) {
      return NextResponse.json(
        { error: "Thiếu dữ liệu Push Subscription." },
        { status: 400 }
      );
    }

    webpush.setVapidDetails(
      "mailto:topik180@vercel.app",
      publicKey,
      privateKey
    );

    await webpush.sendNotification(
      body.subscription,
      JSON.stringify({
        title: "TOPIK 180 — Thông báo nhắc học hoạt động!",
        body: "Tuyệt vời! Điện thoại của bạn đã sẵn sàng nhận lịch nhắc học tiếng Hàn mỗi ngày.",
        url: "/",
        tag: "topik180-test-push",
      })
    );

    return NextResponse.json({
      ok: true,
      message: "Đã bắn thông báo đẩy từ server tới thiết bị của bạn!",
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Push failed";
    return NextResponse.json({ error: `Lỗi gửi Push: ${msg}` }, { status: 500 });
  }
}
