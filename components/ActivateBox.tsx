"use client";
import { useEffect, useState } from "react";
import { BadgeCheck } from "lucide-react";
import { activate, clearPremium, getPremium, type PremiumState } from "@/lib/premium";

export default function ActivateBox() {
  const [key, setKey] = useState("");
  const [state, setState] = useState<PremiumState | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => setState(getPremium()), []);

  async function go(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr("");
    const r = await activate(key);
    if (r.ok && r.state) setState(r.state); else setErr(r.error || "ব্যর্থ");
    setBusy(false);
  }

  if (state) {
    return (
      <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-5">
        <div className="flex items-center gap-2 font-bold text-emerald2"><BadgeCheck /> প্রিমিয়াম চালু আছে</div>
        <p className="mt-1 text-sm text-gray-700">{state.name} · {state.label}</p>
        <p className="text-xs text-gray-500">{state.expiresAt ? `মেয়াদ: ${new Date(state.expiresAt).toLocaleDateString("bn-BD")} পর্যন্ত` : "মেয়াদ: আজীবন"}</p>
        <button className="mt-2 text-xs text-red-600 underline" onClick={() => { clearPremium(); setState(null); }}>এই ডিভাইস থেকে সরান</button>
      </div>
    );
  }
  return (
    <form onSubmit={go} className="rounded-2xl border bg-white p-5">
      <h2 className="font-bold">প্রিমিয়াম চালু করুন</h2>
      <p className="mt-1 text-sm text-gray-600">পেমেন্টের পর হোয়াটসঅ্যাপে পাওয়া লাইসেন্স কী এখানে বসান।</p>
      <textarea className="input mt-3 font-mono text-xs" rows={3} placeholder="PM-…" value={key} onChange={(e) => setKey(e.target.value)} required />
      {err && <p className="mt-1 text-sm text-red-600">{err}</p>}
      <button className="btn btn-primary mt-3" disabled={busy}>চালু করুন</button>
    </form>
  );
}
