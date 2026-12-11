import { NextResponse } from "next/server";

const MAX_TEXT_LENGTH = 650;
const CHUNK_LIMIT = 170;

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
        // Hard wrap very long sentences by word boundaries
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

async function fetchTtsChunk(chunk: string, lang: string): Promise<Uint8Array> {
  const url = `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=${encodeURIComponent(
    lang
  )}&q=${encodeURIComponent(chunk)}`;

  const res = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
      Referer: "https://translate.google.com/",
    },
    cache: "force-cache",
  });

  if (!res.ok) {
    throw new Error(`Upstream TTS returned ${res.status}`);
  }
  const buf = await res.arrayBuffer();
  return new Uint8Array(buf);
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const rawText = (searchParams.get("text") ?? "").trim();
  const lang = (searchParams.get("lang") ?? "ko").slice(0, 5);

  if (!rawText) {
    return NextResponse.json({ error: "Missing text parameter" }, { status: 400 });
  }

  const text = rawText.slice(0, MAX_TEXT_LENGTH);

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

    return new NextResponse(merged, {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Content-Length": String(merged.byteLength),
        "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
      },
    });
  } catch {
    return NextResponse.json({ error: "TTS synthesis unavailable" }, { status: 502 });
  }
}
