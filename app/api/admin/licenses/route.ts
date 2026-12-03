import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { db, ensureSchema } from "@/lib/db";

export const runtime = "nodejs";

function passOk(given: unknown) {
  const real = process.env.ADMIN_PASSWORD;
  if (!real || typeof given !== "string") return false;
  const a = Buffer.from(given), b = Buffer.from(real);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(req: NextRequest) {
  const { password, action, id } = await req.json().catch(() => ({}));
  if (!process.env.ADMIN_PASSWORD) return NextResponse.json({ error: "ADMIN_PASSWORD সেট করুন" }, { status: 500 });
  if (!passOk(password)) return NextResponse.json({ error: "পাসওয়ার্ড ভুল" }, { status: 401 });
  try {
    await ensureSchema();
    const q = db();
    if (action === "revoke" || action === "unrevoke") {
      await q.query("update licenses set revoked=$2 where id=$1", [String(id), action === "revoke"]);
    }
    const r = await q.query("select id,name,plan,phone,created_at,expires_at,revoked,activations,last_used_at from licenses order by created_at desc limit 300");
    return NextResponse.json({ licenses: r.rows });
  } catch {
    return NextResponse.json({ error: "ডাটাবেস সংযোগ ব্যর্থ" }, { status: 500 });
  }
}
