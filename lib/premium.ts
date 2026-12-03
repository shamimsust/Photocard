import { FREE_DAILY_LIMIT } from "./config";

export interface PremiumState {
  key: string; name: string; plan: string; label: string; expiresAt: number; monthlyLimit: number;
}
const KEY = "pm_license_v1";
const USE = "pm_usage_v1";

const rd = <T,>(k: string, f: T): T => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : f; } catch { return f; } };
const wr = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

export const getPremium = (): PremiumState | null => {
  const p = rd<PremiumState | null>(KEY, null);
  if (p && p.expiresAt && Date.now() > p.expiresAt) return null;
  return p;
};
export const clearPremium = () => { try { localStorage.removeItem(KEY); } catch {} };

export async function activate(key: string): Promise<{ ok: boolean; error?: string; state?: PremiumState }> {
  try {
    const r = await fetch("/api/license/verify", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ key }) });
    const j = await r.json();
    if (!j.valid) return { ok: false, error: j.error || "কী সঠিক নয়" };
    const state: PremiumState = { key: key.trim(), name: j.name, plan: j.plan, label: j.label, expiresAt: j.expiresAt, monthlyLimit: j.monthlyLimit };
    wr(KEY, state);
    return { ok: true, state };
  } catch { return { ok: false, error: "সংযোগ ব্যর্থ" }; }
}

/** Re-check the stored key with the server so revoked keys stop working. */
export async function revalidate(): Promise<PremiumState | null> {
  const p = getPremium();
  if (!p) return null;
  try {
    const r = await fetch("/api/license/verify", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ key: p.key }) });
    const j = await r.json();
    if (!j.valid) { clearPremium(); return null; }
  } catch {}
  return p;
}

interface Usage { day: string; dayCount: number; periodStart: number; periodCount: number }
const today = () => new Date().toISOString().slice(0, 10);

function usage(): Usage {
  const u = rd<Usage>(USE, { day: today(), dayCount: 0, periodStart: Date.now(), periodCount: 0 });
  if (u.day !== today()) { u.day = today(); u.dayCount = 0; }
  if (Date.now() - u.periodStart > 30 * 86400000) { u.periodStart = Date.now(); u.periodCount = 0; }
  return u;
}

export function remaining(p: PremiumState | null): number {
  const u = usage();
  if (!p) return Math.max(0, FREE_DAILY_LIMIT - u.dayCount);
  if (p.monthlyLimit) return Math.max(0, p.monthlyLimit - u.periodCount);
  return Infinity;
}

export const canExport = (p: PremiumState | null) => remaining(p) > 0;

export function recordExport() {
  const u = usage();
  u.dayCount += 1; u.periodCount += 1;
  wr(USE, u);
}
