import { NextResponse } from "next/server";
import { guardApiRequest } from "@/lib/server/request-guard";

// Run closest to Vietnam & Korea (Singapore / Hong Kong / Seoul) instead of US East
export const preferredRegion = ["sin1", "hkg1", "icn1"];

const MAX_TEXT_LENGTH = 650;
const CHUNK_LIMIT = 170;
const UPSTREAM_TIMEOUT_MS = 4500;
const MAX_MEM_CACHE = 300;
const ALLOWED_LANGS = new Set(["ko", "vi"]);

const memCache = new Map<string, Uint8Array>();

function setMemCache(key: string, data: Uint8Array) {
  if (memCache.size >= MAX_MEM_CACHE) {
    const oldestKey = memCache.keys().next().value;
    if (oldestKey) memCache.delete(oldestKey);
  }
  memCache.set(key, data);
}

function splitTextIntoChunks(text: string): string[] {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (cleaned.length <= CHUNK_LIMIT) return [cleaned];

  const sentences = cleaned.split(/(?<=[.?!。])\s+/);
  const chunks: string[] = [];
  let current = "";

  for (const s of sentences) {
    if ((current + " " + s).trim().length <= CHUNK_LIMIT) {
      current = (current + " " + s).trim();
    } else {
      if (current) chunks.push(current);
      if (s.length <= CHUNK_LIMIT) {
        current = s;
      } else {
        const words = s.split(" ");
        let buf = "";
        for (const w of words) {
          if ((buf + " " + w).trim().length <= CHUNK_LIMIT) {
            buf = (buf + " " + w).trim();
          } else {
            if (buf) chunks.push(buf);
            buf = w.slice(0, CHUNK_LIMIT);
          }
        }
        current = buf;
      }
    }
  }
  if (current) chunks.push(current);
  return chunks.filter(Boolean);
}

async function fetchUpstream(url: string): Promise<Uint8Array> {
  const res = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
      Referer: "https://translate.google.com/",
      Accept: "audio/mpeg, audio/*;q=0.9, */*;q=0.5",
    },
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
  });

  if (!res.ok) {
    throw new Error(`Upstream TTS returned ${res.status}`);
  }
  const buf = await res.arrayBuffer();
  if (buf.byteLength < 100) {
    throw new Error("Upstream TTS returned empty audio");
  }
  return new Uint8Array(buf);
}

async function fetchTtsChunk(chunk: string, lang: string): Promise<Uint8Array> {
  const primary = `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=${encodeURIComponent(
    lang
  )}&q=${encodeURIComponent(chunk)}`;

  try {
    return await fetchUpstream(primary);
  } catch {
    // Fast secondary client endpoint fallback if primary throttles
    const secondary = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(
      lang
    )}&q=${encodeURIComponent(chunk)}`;
    return await fetchUpstream(secondary);
  }
}

function buildAudioResponse(data: Uint8Array, rangeHeader: string | null): NextResponse {
  const total = data.byteLength;
  const baseHeaders: Record<string, string> = {
    "Content-Type": "audio/mpeg",
    "Accept-Ranges": "bytes",
    "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
  };

  if (rangeHeader) {
    const match = /bytes=(\d*)-(\d*)/.exec(rangeHeader);
    if (match) {
      const start = match[1] ? parseInt(match[1], 10) : 0;
      const end = match[2] ? Math.min(parseInt(match[2], 10), total - 1) : total - 1;

      if (Number.isFinite(start) && Number.isFinite(end) && start <= end && start < total) {
        const slice = data.subarray(start, end + 1);
        return new NextResponse(Buffer.from(slice), {
          status: 206,
          headers: {
            ...baseHeaders,
            "Content-Range": `bytes ${start}-${end}/${total}`,
            "Content-Length": String(slice.byteLength),
          },
        });
      }

      return new NextResponse(null, {
        status: 416,
        headers: {
          "Content-Range": `bytes */${total}`,
        },
      });
    }
  }

  return new NextResponse(Buffer.from(data), {
    status: 200,
    headers: {
      ...baseHeaders,
      "Content-Length": String(total),
    },
  });
}

export async function GET(req: Request) {
  // <audio> and the prefetcher send Sec-Fetch-Site: same-origin; opening the URL directly sends "none".
  const blocked = guardApiRequest(req, {
    name: "tts",
    allowDirect: true,
    windows: [
      { limit: 120, windowMs: 60_000 },
      { limit: 1500, windowMs: 3_600_000 },
    ],
  });
  if (blocked) return blocked;

  const { searchParams } = new URL(req.url);
  const rawText = (searchParams.get("text") ?? "").trim();
  const lang = searchParams.get("lang") ?? "ko";

  if (!rawText) {
    return NextResponse.json(
      { error: "Missing text parameter" },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }
  if (!ALLOWED_LANGS.has(lang)) {
    return NextResponse.json(
      { error: "Ngôn ngữ đọc không được hỗ trợ (chỉ ko hoặc vi)." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const text = rawText.slice(0, MAX_TEXT_LENGTH);
  const cacheKey = `${lang}::${text}`;
  const rangeHeader = req.headers.get("range");

  const cached = memCache.get(cacheKey);
  if (cached) {
    return buildAudioResponse(cached, rangeHeader);
  }

  try {
    const chunks = splitTextIntoChunks(text);
    const buffers = await Promise.all(chunks.map((c) => fetchTtsChunk(c, lang)));
    const totalLength = buffers.reduce((sum, b) => sum + b.byteLength, 0);
    const merged = new Uint8Array(totalLength);
    let offset = 0;
    for (const b of buffers) {
      merged.set(b, offset);
      offset += b.byteLength;
    }

    setMemCache(cacheKey, merged);
    return buildAudioResponse(merged, rangeHeader);
  } catch {
    return NextResponse.json(
      { error: "TTS synthesis unavailable" },
      { status: 502, headers: { "Cache-Control": "no-store" } }
    );
  }
}
