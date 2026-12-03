import { NextRequest } from "next/server";

export const runtime = "nodejs";

function isPrivateHost(h: string) {
  return /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|0\.|\[?::1)/i.test(h);
}

export async function GET(req: NextRequest) {
  const url = req.nextUrl.searchParams.get("url");
  if (!url) return new Response("missing url", { status: 400 });
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return new Response("bad url", { status: 400 });
  }
  if (!/^https?:$/.test(u.protocol) || isPrivateHost(u.hostname)) return new Response("blocked", { status: 400 });

  try {
    const r = await fetch(u.toString(), {
      headers: { "user-agent": "Mozilla/5.0 (compatible; PhotocardMaker/1.0)", referer: u.origin },
      signal: AbortSignal.timeout(15000),
    });
    const type = r.headers.get("content-type") || "image/jpeg";
    if (!r.ok || !type.startsWith("image/")) return new Response("not an image", { status: 415 });
    const buf = await r.arrayBuffer();
    if (buf.byteLength > 15 * 1024 * 1024) return new Response("too large", { status: 413 });
    return new Response(buf, {
      headers: {
        "content-type": type,
        "access-control-allow-origin": "*",
        "cache-control": "public, max-age=86400",
      },
    });
  } catch {
    return new Response("fetch failed", { status: 502 });
  }
}
