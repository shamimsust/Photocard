import { NextRequest, NextResponse } from "next/server";
import { PLAN_INFO, verify } from "@/lib/license";
import { db, ensureSchema } from "@/lib/db";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const { key, activate } = await req.json().catch(() => ({}));
  if (typeof key !== "string") return NextResponse.json({ valid: false, error: "কী দিন" }, { status: 400 });
  const r = verify(key);
  if (!r.ok) return NextResponse.json({ valid: false, error: r.reason });
  try {
    await ensureSchema();
    const row = await db().query(
      `update licenses set last_used_at = now(), activations = activations + $2 where id = $1 returning revoked, expires_at`,
      [r.p.id, activate ? 1 : 0]
    );
    if (row.rowCount === 0) return NextResponse.json({ valid: false, error: "কী পাওয়া যায়নি" });
    if (row.rows[0].revoked) return NextResponse.json({ valid: false, error: "এই কী বাতিল করা হয়েছে" });
  } catch {
    /* database unreachable: fall back to the signature check */
  }
  const info = PLAN_INFO[r.p.p];
  return NextResponse.json({ valid: true, id: r.p.id, name: r.p.n, plan: r.p.p, label: info.label, expiresAt: r.p.e, monthlyLimit: info.monthlyLimit });
}
