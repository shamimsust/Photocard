"use client";
import { useEffect, useState } from "react";
import { Copy, KeyRound, MessageCircle } from "lucide-react";

type Issued = { id: string; name: string; plan: string; key: string; at: number; expiresAt: number };
const PLANS = [
  { id: "monthly", label: "মাসিক — ৮০০ টাকা (২৫০টি কার্ড)" },
  { id: "quarterly", label: "৩ মাস — ১,০০০ টাকা (আনলিমিটেড)" },
  { id: "lifetime", label: "লাইফটাইম — ৩,০০০ টাকা (আনলিমিটেড)" },
];
const LOG = "pm_admin_log_v1";

export default function Admin() {
  const [pw, setPw] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [plan, setPlan] = useState("monthly");
  const [out, setOut] = useState<Issued | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState<Issued[]>([]);

  useEffect(() => { try { setLog(JSON.parse(localStorage.getItem(LOG) || "[]")); } catch {} }, []);

  async function gen(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr("");
    try {
      const r = await fetch("/api/admin/generate", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ password: pw, name, plan }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      const item: Issued = { id: j.id, name: name || "গ্রাহক", plan, key: j.key, at: Date.now(), expiresAt: j.expiresAt };
      setOut(item);
      const next = [item, ...log].slice(0, 200);
      setLog(next);
      localStorage.setItem(LOG, JSON.stringify(next));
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

      <h2 className="mt-10 text-lg font-bold">এই ব্রাউজারে তৈরি কী-এর তালিকা</h2>
      <p className="text-xs text-gray-500">কী বাতিল করতে ID টি Vercel-এর <code>REVOKED_LICENSES</code> ভেরিয়েবলে কমা দিয়ে যোগ করে রিডিপ্লয় করুন।</p>
      <div className="mt-3 overflow-x-auto rounded-2xl border bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50"><tr><th className="p-2">নাম</th><th className="p-2">প্যাকেজ</th><th className="p-2">ID</th><th className="p-2">মেয়াদ</th></tr></thead>
          <tbody>
            {log.map((i) => (
              <tr key={i.id} className="border-t"><td className="p-2">{i.name}</td><td className="p-2">{i.plan}</td><td className="p-2 font-mono">{i.id}</td>
                <td className="p-2">{i.expiresAt ? new Date(i.expiresAt).toLocaleDateString("bn-BD") : "আজীবন"}</td></tr>
            ))}
            {log.length === 0 && <tr><td className="p-3 text-gray-500" colSpan={4}>কিছু নেই</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
