import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { db, ensureSchema } from "@/lib/db";
import { verify, PLAN_INFO } from "@/lib/license";
import { FREE_DAILY_LIMIT } from "@/lib/config";

export const runtime = "nodejs";

/** POST { action: "check" | "consume", key? } -> { ok, remaining } (remaining -1 = unlimited) */
export async function POST(req: NextRequest) {
  const { action, key } = await req.json().catch(() => ({}));
  let device = req.cookies.get("pm_dev")?.value;
  const isNew = !device;
  if (!device) device = randomUUID();

  let subject = `dev:${device}`;
  let period = new Date().toISOString().slice(0, 10);
  let limit = FREE_DAILY_LIMIT;

  if (typeof key === "string" && key) {
    const v = verify(key);
    if (v.ok) {
      const info = PLAN_INFO[v.p.p];
      subject = `lic:${v.p.id}`;
      if (info.monthlyLimit) {
        limit = info.monthlyLimit;
        period = `m${Math.floor((Date.now() - v.p.c) / (30 * 86400000))}`;
      } else {
        limit = -1;
        period = "all";
      }
    }
  }

  let remaining = limit;
  let ok = true;
  try {
    await ensureSchema();
    if (limit === -1) {
      remaining = -1;
    } else if (action === "consume") {
      const r = await db().query(
        `insert into usage (subject, period, count) values ($1,$2,1)
         on conflict (subject, period) do update set count = usage.count + 1, updated_at = now()
         where usage.count < $3 returning count`,
        [subject, period, limit]
      );
      ok = (r.rowCount ?? 0) > 0;
      remaining = ok ? limit - r.rows[0].count : 0;
    } else {
      const r = await db().query("select count from usage where subject=$1 and period=$2", [subject, period]);
      remaining = Math.max(0, limit - (r.rows[0]?.count ?? 0));
    }
  } catch {
    // Database unavailable: don't block the user's export.
    remaining = limit === -1 ? -1 : limit;
  }
  const res = NextResponse.json({ ok, remaining });
  if (isNew) res.cookies.set("pm_dev", device, { httpOnly: true, sameSite: "lax", secure: true, maxAge: 60 * 60 * 24 * 365, path: "/" });
  return res;
}
