import { NextResponse } from "next/server";

export async function GET() {
  const hasVapid = Boolean(
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY
  );
  const hasSupabase = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
  const hasCronAuth = Boolean(
    (process.env.PUSH_CRON_SECRET?.length ?? 0) >= 32 || process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  return NextResponse.json({
    configured: hasVapid && hasSupabase && hasCronAuth,
    hasVapid,
    hasSupabase,
    hasCronAuth,
    schedule: "0 * * * * (Asia/Ho_Chi_Minh)",
  });
}
