import { NextRequest, NextResponse } from "next/server";
import { PLAN_INFO, verify } from "@/lib/license";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const { key } = await req.json().catch(() => ({}));
  if (typeof key !== "string") return NextResponse.json({ valid: false, error: "কী দিন" }, { status: 400 });
  const r = verify(key);
  if (!r.ok) return NextResponse.json({ valid: false, error: r.reason });
  const info = PLAN_INFO[r.p.p];
  return NextResponse.json({ valid: true, id: r.p.id, name: r.p.n, plan: r.p.p, label: info.label, expiresAt: r.p.e, monthlyLimit: info.monthlyLimit });
}
