import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

// Enforced: only directives that cannot break Next.js inline scripts or styles.
// frame-ancestors is ignored in Report-Only mode, so it must live here (X-Frame-Options covers old browsers).
const enforcedCsp = ["frame-ancestors 'none'", "object-src 'none'", "base-uri 'self'"].join("; ");

// Full policy shipped as Report-Only first: violations show in the browser console without
// blocking anything. Promote to Content-Security-Policy once production runs clean.
const reportOnlyCsp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://vercel.live`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob: https:",
  "media-src 'self' blob: data:",
  `connect-src 'self' https://*.supabase.co wss://*.supabase.co https://vercel.live${isDev ? " ws:" : ""}`,
  "frame-src https://korean.dict.naver.com https://vercel.live",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "form-action 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), geolocation=(), payment=(), microphone=(self)" },
  { key: "Content-Security-Policy", value: enforcedCsp },
  { key: "Content-Security-Policy-Report-Only", value: reportOnlyCsp },
];

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
