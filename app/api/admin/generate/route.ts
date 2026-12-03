import { NextRequest, NextResponse } from "next/server";
import { randomBytes, timingSafeEqual } from "crypto";
import { PLAN_INFO, sign, type PlanId } from "@/lib/license";

export const runtime = "nodejs";

function passOk(given: string) {
  const real = process.env.ADMIN_PASSWORD;
  if (!real) return false;
  const a = Buffer.from(given), b = Buffer.from(real);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(req: NextRequest) {
  const { password, name, plan } = await req.json().catch(() => ({}));
  if (!process.env.ADMIN_PASSWORD || !process.env.LICENSE_SECRET)
    return NextResponse.json({ error: "Vercel-এ ADMIN_PASSWORD ও LICENSE_SECRET সেট করুন" }, { status: 500 });
  if (typeof password !== "string" || !passOk(password)) return NextResponse.json({ error: "পাসওয়ার্ড ভুল" }, { status: 401 });
  if (!(plan in PLAN_INFO)) return NextResponse.json({ error: "প্ল্যান ঠিক নয়" }, { status: 400 });
  const days = PLAN_INFO[plan as PlanId].days;
  const now = Date.now();
  const id = randomBytes(4).toString("hex");
  const key = sign({ id, n: String(name || "গ্রাহক").slice(0, 60), p: plan, c: now, e: days ? now + days * 86400000 : 0 });
  return NextResponse.json({ key, id, expiresAt: days ? now + days * 86400000 : 0 });
}
