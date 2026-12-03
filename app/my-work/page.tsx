"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Copy, Download, Pencil, Trash2 } from "lucide-react";
import { deleteWork, listWorks, saveWork, type SavedWork } from "@/lib/storage";

export default function MyWork() {
  const [works, setWorks] = useState<SavedWork[]>([]);
  const refresh = () => setWorks(listWorks());
  useEffect(refresh, []);

  const dl = (w: SavedWork) => {
    const a = document.createElement("a");
    a.href = w.thumb;
    a.download = `mxb-photocard-${w.id}.png`;
    a.click();
  };
  const dup = (w: SavedWork) => {
    saveWork({ ...w, id: Math.random().toString(36).slice(2, 10), createdAt: Date.now() });
    refresh();
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-2xl font-extrabold">আমার কাজ</h1>
      <p className="mt-1 text-sm text-gray-600">আপনার সেভ করা কার্ড এই ব্রাউজারে রাখা আছে।</p>
      {works.length === 0 ? (
        <div className="py-20 text-center text-gray-500">
          এখনো কিছু সেভ করা নেই।
          <div className="mt-4"><Link href="/templates" className="btn btn-primary">কার্ড বানান</Link></div>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {works.map((w) => (
            <div key={w.id} className="overflow-hidden rounded-2xl border bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={w.thumb} alt="" className="w-full" />
              <div className="grid grid-cols-4 gap-1 p-2">
                <Link href={`/editor?work=${w.id}`} className="btn btn-ghost !px-0 !py-1.5" title="এডিট"><Pencil size={15} /></Link>
                <button className="btn btn-ghost !px-0 !py-1.5" title="ডাউনলোড" onClick={() => dl(w)}><Download size={15} /></button>
                <button className="btn btn-ghost !px-0 !py-1.5" title="ডুপ্লিকেট" onClick={() => dup(w)}><Copy size={15} /></button>
                <button className="btn btn-ghost !px-0 !py-1.5 text-red-600" title="মুছুন" onClick={() => { deleteWork(w.id); refresh(); }}><Trash2 size={15} /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
