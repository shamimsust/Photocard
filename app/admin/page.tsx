"use client";
import { useState } from "react";
import { Copy, KeyRound, MessageCircle } from "lucide-react";

type Issued = { id: string; name: string; plan: string; key: string; at: number; expiresAt: number };
type Row = { id: string; name: string; plan: string; phone: string | null; created_at: string; expires_at: string | null; revoked: boolean; activations: number; last_used_at: string | null };
const PLANS = [
  { id: "monthly", label: "মাসিক — ৮০০ টাকা (২৫০টি কার্ড)" },
  { id: "quarterly", label: "৩ মাস — ১,০০০ টাকা (আনলিমিটেড)" },
  { id: "lifetime", label: "লাইফটাইম — ৩,০০০ টাকা (আনলিমিটেড)" },
];

export default function Admin() {
  const [pw, setPw] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [plan, setPlan] = useState("monthly");
  const [out, setOut] = useState<Issued | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [rows, setRows] = useState<Row[]>([]);

  async function load(action?: string, id?: string) {
    const r = await fetch("/api/admin/licenses", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ password: pw, action, id }) });
    const j = await r.json();
    if (!r.ok) { setErr(j.error || "ব্যর্থ"); return; }
    setErr(""); setRows(j.licenses);
  }

  async function gen(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr("");
    try {
      const r = await fetch("/api/admin/generate", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ password: pw, name, plan, phone }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      const item: Issued = { id: j.id, name: name || "গ্রাহক", plan, key: j.key, at: Date.now(), expiresAt: j.expiresAt };
      setOut(item);
      await load();
    } catch (e: any) { setErr(e.message || "ব্যর্থ"); } finally { setBusy(false); }
  }

  const msg = (i: Issued) => `আপনার Photocard Maker প্রিমিয়াম লাইসেন্স কী:\n\n${i.key}\n\nকীভাবে চালু করবেন: ${location.origin}/upgrade → “প্রিমিয়াম চালু করুন” বক্সে কী বসান।`;
  const wa = (i: Issued) => `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(msg(i))}`;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="flex items-center gap-2 text-2xl font-extrabold"><KeyRound /> অ্যাডমিন — লাইসেন্স কী</h1>
      <p className="mt-1 text-sm text-gray-600">গ্রাহক পেমেন্ট করলে এখান থেকে কী বানিয়ে হোয়াটসঅ্যাপে পাঠান।</p>

      <form onSubmit={gen} className="mt-6 space-y-4 rounded-2xl border bg-white p-5">
        <div><label className="label">অ্যাডমিন পাসওয়ার্ড</label><input type="password" className="input" value={pw} onChange={(e) => setPw(e.target.value)} required /></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label">গ্রাহকের নাম / পেজ</label><input className="input" value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div><label className="label">হোয়াটসঅ্যাপ নম্বর (ঐচ্ছিক, 8801…)</label><input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
        </div>
        <div><label className="label">প্যাকেজ</label>
          <select className="input" value={plan} onChange={(e) => setPlan(e.target.value)}>{PLANS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}</select>
        </div>
        {err && <p className="text-sm text-red-600">{err}</p>}
        <button className="btn btn-primary" disabled={busy}>কী তৈরি করুন</button>
      </form>

      {out && (
        <div className="mt-6 rounded-2xl border border-emerald-300 bg-emerald-50 p-5">
          <div className="text-sm font-semibold">{out.name} — কী তৈরি হয়েছে (ID: {out.id})</div>
          <textarea readOnly className="input mt-2 h-24 break-all font-mono text-xs" value={out.key} />
          <div className="mt-3 flex flex-wrap gap-2">
            <button className="btn btn-ghost" onClick={() => navigator.clipboard.writeText(msg(out))}><Copy size={15} />মেসেজসহ কপি</button>
            {phone && <a className="btn btn-primary" target="_blank" rel="noreferrer" href={wa(out)}><MessageCircle size={15} />হোয়াটসঅ্যাপে পাঠান</a>}
          </div>
        </div>
      )}

      <div className="mt-10 flex items-center justify-between">
        <h2 className="text-lg font-bold">সব লাইসেন্স</h2>
        <button className="btn btn-ghost" onClick={() => load()} disabled={!pw}>তালিকা লোড করুন</button>
      </div>
      <div className="mt-3 overflow-x-auto rounded-2xl border bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50"><tr><th className="p-2">নাম</th><th className="p-2">প্যাকেজ</th><th className="p-2">ID</th><th className="p-2">মেয়াদ</th><th className="p-2">চালু</th><th className="p-2">অবস্থা</th></tr></thead>
          <tbody>
            {rows.map((i) => (
              <tr key={i.id} className="border-t">
                <td className="p-2">{i.name}</td><td className="p-2">{i.plan}</td><td className="p-2 font-mono">{i.id}</td>
                <td className="p-2">{i.expires_at ? new Date(i.expires_at).toLocaleDateString("bn-BD") : "আজীবন"}</td>
                <td className="p-2">{i.activations} বার</td>
                <td className="p-2">
                  {i.revoked
                    ? <button className="text-emerald2 underline" onClick={() => load("unrevoke", i.id)}>বাতিল (ফিরিয়ে দিন)</button>
                    : <button className="text-red-600 underline" onClick={() => load("revoke", i.id)}>বাতিল করুন</button>}
                </td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td className="p-3 text-gray-500" colSpan={6}>পাসওয়ার্ড দিয়ে “তালিকা লোড করুন” চাপুন</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
