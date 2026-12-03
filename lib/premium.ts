export interface PremiumState {
  key: string; name: string; plan: string; label: string; expiresAt: number; monthlyLimit: number;
}
const KEY = "pm_license_v1";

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
    const r = await fetch("/api/license/verify", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ key, activate: true }) });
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

/** remaining: -1 = unlimited */
async function usageCall(action: "check" | "consume", p: PremiumState | null): Promise<{ ok: boolean; remaining: number }> {
  try {
    const r = await fetch("/api/usage", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action, key: p?.key }) });
    return await r.json();
  } catch {
    return { ok: true, remaining: -1 };
  }
}
export const fetchRemaining = async (p: PremiumState | null) => (await usageCall("check", p)).remaining;
export const consumeExport = (p: PremiumState | null) => usageCall("consume", p);
