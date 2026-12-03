import { NextRequest, NextResponse } from "next/server";
import * as cheerio from "cheerio";

export const runtime = "nodejs";

function isPrivateHost(h: string) {
  return /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|0\.|\[?::1)/i.test(h);
}

function pickJsonLd($: cheerio.CheerioAPI) {
  let out: { headline?: string; image?: string; date?: string; publisher?: string } = {};
  $('script[type="application/ld+json"]').each((_, el) => {
    try {
      const raw = JSON.parse($(el).contents().text());
      const items: any[] = Array.isArray(raw) ? raw : raw["@graph"] ? raw["@graph"] : [raw];
      for (const it of items) {
        const t = String(it["@type"] ?? "");
        if (/Article|NewsArticle|BlogPosting/i.test(t)) {
          const img = Array.isArray(it.image) ? it.image[0] : it.image;
          out = {
            headline: it.headline || it.name,
            image: typeof img === "string" ? img : img?.url,
            date: it.datePublished,
            publisher: it.publisher?.name,
          };
        }
      }
    } catch {}
  });
  return out;
}

export async function GET(req: NextRequest) {
  const raw = req.nextUrl.searchParams.get("url");
  if (!raw) return NextResponse.json({ error: "লিংক দিন" }, { status: 400 });
  let u: URL;
  try {
    u = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return NextResponse.json({ error: "লিংকটি সঠিক নয়" }, { status: 400 });
  }
  if (isPrivateHost(u.hostname)) return NextResponse.json({ error: "এই লিংক ব্যবহার করা যাবে না" }, { status: 400 });

  try {
    const r = await fetch(u.toString(), {
      headers: {
        "user-agent": "Mozilla/5.0 (compatible; MXBPhotocard/1.0; +https://mxb-photocard.vercel.app)",
        "accept-language": "bn,en;q=0.8",
      },
      signal: AbortSignal.timeout(15000),
      redirect: "follow",
    });
    if (!r.ok) return NextResponse.json({ error: `পেজ লোড হয়নি (${r.status})` }, { status: 502 });
    const html = await r.text();
    const $ = cheerio.load(html);
    const ld = pickJsonLd($);
    const meta = (p: string) => $(`meta[property="${p}"]`).attr("content") || $(`meta[name="${p}"]`).attr("content");

    const title = (ld.headline || meta("og:title") || meta("twitter:title") || $("title").text() || "").trim();
    let image = ld.image || meta("og:image") || meta("twitter:image") || "";
    if (image) {
      try { image = new URL(image, u).toString(); } catch {}
    }
    const date = ld.date || meta("article:published_time") || "";
    const site = (ld.publisher || meta("og:site_name") || u.hostname.replace(/^www\./, "")).trim();
    const section = meta("article:section") || "";

    return NextResponse.json({
      title,
      image,
      imageProxied: image ? `/api/proxy-image?url=${encodeURIComponent(image)}` : "",
      date,
      source: site,
      domain: u.hostname.replace(/^www\./, ""),
      section,
      url: u.toString(),
    });
  } catch {
    return NextResponse.json({ error: "তথ্য আনা যায়নি। লিংকটি যাচাই করে আবার চেষ্টা করুন।" }, { status: 502 });
  }
}
