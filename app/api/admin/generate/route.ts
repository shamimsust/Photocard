import { NextRequest, NextResponse } from "next/server";
import { randomBytes, timingSafeEqual } from "crypto";
import { db, ensureSchema } from "@/lib/db";
import { PLAN_INFO, sign, type PlanId } from "@/lib/license";

export const runtime = "nodejs";

function passOk(given: string) {
  const real = process.env.ADMIN_PASSWORD;
  if (!real) return false;
  const a = Buffer.from(given), b = Buffer.from(real);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(req: NextRequest) {
  const { password, name, plan, phone } = await req.json().catch(() => ({}));
  if (!process.env.ADMIN_PASSWORD || !process.env.LICENSE_SECRET)
    return NextResponse.json({ error: "Vercel-এ ADMIN_PASSWORD ও LICENSE_SECRET সেট করুন" }, { status: 500 });
  if (typeof password !== "string" || !passOk(password)) return NextResponse.json({ error: "পাসওয়ার্ড ভুল" }, { status: 401 });
  if (!(plan in PLAN_INFO)) return NextResponse.json({ error: "প্ল্যান ঠিক নয়" }, { status: 400 });
  const days = PLAN_INFO[plan as PlanId].days;
  const now = Date.now();
  const id = randomBytes(4).toString("hex");
  const key = sign({ id, n: String(name || "গ্রাহক").slice(0, 60), p: plan, c: now, e: days ? now + days * 86400000 : 0 });
  const exp = days ? new Date(now + days * 86400000) : null;
  try {
    await ensureSchema();
    await db().query("insert into licenses (id,name,plan,phone,expires_at) values ($1,$2,$3,$4,$5)", [id, String(name || "গ্রাহক").slice(0, 60), plan, phone ? String(phone).slice(0, 20) : null, exp]);
  } catch {
    return NextResponse.json({ error: "ডাটাবেসে সেভ করা যায়নি। Supabase সংযোগ যাচাই করুন।" }, { status: 500 });
  }
  return NextResponse.json({ key, id, expiresAt: exp ? exp.getTime() : 0 });
}
