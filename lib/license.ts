import { createHmac, timingSafeEqual } from "crypto";

export type PlanId = "monthly" | "quarterly" | "lifetime";

export const PLAN_INFO: Record<PlanId, { label: string; days: number; monthlyLimit: number }> = {
  monthly: { label: "মাসিক (১ মাস · ২৫০টি কার্ড)", days: 30, monthlyLimit: 250 },
  quarterly: { label: "৩ মাস (আনলিমিটেড)", days: 90, monthlyLimit: 0 },
  lifetime: { label: "লাইফটাইম (আনলিমিটেড)", days: 0, monthlyLimit: 0 },
};

export interface LicensePayload { id: string; n: string; p: PlanId; e: number; c: number }

const b64 = (b: Buffer) => b.toString("base64url");

function secret() {
  const s = process.env.LICENSE_SECRET;
  if (!s || s.length < 16) throw new Error("LICENSE_SECRET সেট করা নেই");
  return s;
}

export function sign(p: LicensePayload): string {
  const body = b64(Buffer.from(JSON.stringify(p)));
  const sig = b64(createHmac("sha256", secret()).update(body).digest());
  return `PM-${body}.${sig}`;
}

export function verify(key: string): { ok: true; p: LicensePayload } | { ok: false; reason: string } {
  try {
    const k = key.trim().replace(/^PM-/, "");
    const [body, sig] = k.split(".");
    if (!body || !sig) return { ok: false, reason: "কী সঠিক নয়" };
    const expect = createHmac("sha256", secret()).update(body).digest();
    const got = Buffer.from(sig, "base64url");
    if (got.length !== expect.length || !timingSafeEqual(got, expect)) return { ok: false, reason: "কী সঠিক নয়" };
    const p = JSON.parse(Buffer.from(body, "base64url").toString()) as LicensePayload;
    const revoked = (process.env.REVOKED_LICENSES || "").split(",").map((s) => s.trim()).filter(Boolean);
    if (revoked.includes(p.id)) return { ok: false, reason: "এই কী বাতিল করা হয়েছে" };
    if (p.e && Date.now() > p.e) return { ok: false, reason: "মেয়াদ শেষ হয়ে গেছে" };
    return { ok: true, p };
  } catch (e: any) {
    return { ok: false, reason: e?.message?.includes("LICENSE_SECRET") ? "সার্ভার সেটআপ অসম্পূর্ণ" : "কী সঠিক নয়" };
  }
}
