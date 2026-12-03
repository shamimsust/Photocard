"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Link2, Loader2 } from "lucide-react";

export default function UrlBar() {
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const router = useRouter();

  async function go(e: React.FormEvent) {
    e.preventDefault();
    if (!url.trim()) return;
    setBusy(true);
    setErr("");
    router.push(`/editor?url=${encodeURIComponent(url.trim())}`);
  }

  return (
    <form onSubmit={go} className="mx-auto flex w-full max-w-2xl flex-col gap-2 sm:flex-row">
      <div className="relative flex-1">
        <Link2 size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input className="input pl-10" placeholder="নিউজ লিংক পেস্ট করুন…" value={url} onChange={(e) => setUrl(e.target.value)} />
      </div>
      <button className="btn btn-primary" disabled={busy}>
        {busy && <Loader2 className="animate-spin" size={16} />} কার্ড বানান
      </button>
      {err && <p className="text-sm text-red-600">{err}</p>}
    </form>
  );
}
