"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { CATEGORIES, TEMPLATES, type Template } from "@/lib/templates";
import { toBn } from "@/lib/bn";
import { defaultData } from "@/lib/defaults";
import ScaledCard from "@/components/ScaledCard";

const BATCH = 24;

export default function TemplatesPage() {
  const [cat, setCat] = useState("সব");
  const [sort, setSort] = useState<"pop" | "name">("pop");
  const [q, setQ] = useState("");
  const [shown, setShown] = useState(BATCH);
  const [preview, setPreview] = useState<Template | null>(null);

  const list = useMemo(() => {
    let l = TEMPLATES.filter((t) => (cat === "সব" || t.category === cat) && (!q || (t.name + t.category + t.style).includes(q)));
    l = [...l].sort((a, b) => (sort === "pop" ? b.popularity - a.popularity : a.name.localeCompare(b.name, "bn")));
    return l;
  }, [cat, sort, q]);

  const pills = [{ name: "সব", count: TEMPLATES.length }, ...CATEGORIES];
  const remaining = Math.max(0, list.length - shown);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-extrabold">সব টেমপ্লেট</h1>
      <p className="mt-1 text-sm text-gray-600">{toBn(TEMPLATES.length)}টি ডিজাইন থেকে বেছে নিন, তারপর “এডিট করুন” চাপুন</p>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input pl-9" placeholder="টেমপ্লেট খুঁজুন…" value={q} onChange={(e) => { setQ(e.target.value); setShown(BATCH); }} />
        </div>
        <select className="input sm:w-48" value={sort} onChange={(e) => setSort(e.target.value as "pop" | "name")}>
          <option value="pop">জনপ্রিয়</option>
          <option value="name">নাম অনুযায়ী</option>
        </select>
      </div>

      <div className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-2">
        {pills.map((p) => (
          <button key={p.name} onClick={() => { setCat(p.name); setShown(BATCH); }}
            className={`shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium ${cat === p.name ? "border-crimson bg-crimson text-white" : "bg-white text-gray-700"}`}>
            {p.name} ({toBn(p.count)})
          </button>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {list.slice(0, shown).map((t) => (
          <div key={t.id} className="overflow-hidden rounded-2xl border bg-white">
            <ScaledCard tpl={t} d={defaultData({ badge: t.category })} />
            <div className="p-3">
              <div className="truncate text-sm font-semibold">{t.name}</div>
              <div className="truncate text-xs text-gray-500">{t.category} · {t.style}</div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button className="btn btn-ghost !px-2 !py-1.5" onClick={() => setPreview(t)}>প্রিভিউ</button>
                <Link href={`/editor?template=${t.id}`} className="btn btn-primary !px-2 !py-1.5">এডিট করুন</Link>
              </div>
            </div>
          </div>
        ))}
      </div>
      {list.length === 0 && <p className="py-16 text-center text-gray-500">কোনো টেমপ্লেট পাওয়া যায়নি।</p>}
      {remaining > 0 && (
        <div className="mt-8 text-center">
          <button className="btn btn-ghost" onClick={() => setShown(shown + BATCH)}>আরও টেমপ্লেট দেখুন ({toBn(remaining)})</button>
        </div>
      )}

      {preview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setPreview(null)}>
          <div className="w-full max-w-lg rounded-2xl bg-white p-4" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between">
              <div className="font-bold">{preview.name}</div>
              <button onClick={() => setPreview(null)} aria-label="বন্ধ"><X /></button>
            </div>
            <ScaledCard tpl={preview} d={defaultData({ badge: preview.category, footer: "২ ডিসেম্বর ২০২৬", author: "লেখকের নাম, পদবি" })} />
            <Link href={`/editor?template=${preview.id}`} className="btn btn-primary mt-3 w-full">এডিট করুন</Link>
          </div>
        </div>
      )}
    </div>
  );
}
