"use client";
import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { TEMPLATES } from "@/lib/templates";
import { toBn } from "@/lib/bn";
import { defaultData } from "@/lib/defaults";
import ScaledCard from "./ScaledCard";

export default function Carousel() {
  const items = TEMPLATES.slice(0, 10);
  const [i, setI] = useState(0);
  const t = items[i];
  const d = defaultData({ headline: "রাজধানীতে *নতুন সেতু* উদ্বোধন, যান চলাচল শুরু আজ থেকে", badge: t.category, footer: "২ ডিসেম্বর ২০২৬" });
  return (
    <div className="mx-auto w-full max-w-sm">
      <div className="overflow-hidden rounded-2xl border bg-white shadow-lg"><ScaledCard tpl={t} d={d} /></div>
      <div className="mt-3 flex items-center justify-between">
        <button className="btn btn-ghost" onClick={() => setI((i + items.length - 1) % items.length)} aria-label="আগের"><ChevronLeft size={18} /></button>
        <div className="text-center">
          <div className="text-sm font-semibold">{t.name}</div>
          <div className="text-xs text-gray-500">{toBn(i + 1)}/{toBn(items.length)}</div>
        </div>
        <button className="btn btn-ghost" onClick={() => setI((i + 1) % items.length)} aria-label="পরের"><ChevronRight size={18} /></button>
      </div>
      <Link href={`/editor?template=${t.id}`} className="btn btn-primary mt-3 w-full">এডিট করুন</Link>
    </div>
  );
}
