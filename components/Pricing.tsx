import { Check } from "lucide-react";

import { WA_URL, SITE_NAME } from "@/lib/config";

const WA = WA_URL;

export const PLANS = [
  { name: "মাসিক প্যাকেজ", period: "১ মাস", price: "৮০০ টাকা", desc: "২৫০টি ফটোকার্ড তৈরি করতে পারবেন।", popular: false },
  { name: "জনপ্রিয় পছন্দ", period: "৩ মাস", price: "১,০০০ টাকা", desc: "আনলিমিটেড ফটোকার্ড তৈরি করতে পারবেন।", popular: true },
  { name: "এককালীন পেমেন্ট", period: "লাইফটাইম (Lifetime)", price: "৩,০০০ টাকা", desc: "আনলিমিটেড ফটোকার্ড তৈরি করতে পারবেন। চাইলে আপনার নিজস্ব ফটোকার্ডও অ্যাড (যুক্ত) করে দেওয়া হবে।", popular: false },
];

export function waLink(plan: { name: string; period: string; price: string }) {
  const msg = `আসসালামু আলাইকুম, আমি ${SITE_NAME}-এর "${plan.name}" (${plan.period} · ${plan.price}) প্যাকেজটি চালু করতে চাই।`;
  return `${WA}?text=${encodeURIComponent(msg)}`;
}

export default function Pricing() {
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {PLANS.map((p) => (
        <div key={p.name} className={`relative flex flex-col rounded-2xl border bg-white p-6 ${p.popular ? "border-crimson shadow-lg ring-2 ring-crimson/20" : ""}`}>
          {p.popular && <span className="absolute -top-3 left-6 rounded-full bg-crimson px-3 py-1 text-xs font-bold text-white">জনপ্রিয়</span>}
          <div className="text-sm font-semibold text-gray-500">{p.name}</div>
          <div className="mt-1 text-sm text-emerald2">{p.period}</div>
          <div className="mt-3 text-3xl font-extrabold">{p.price}</div>
          <p className="mt-3 flex-1 text-sm text-gray-600"><Check size={14} className="mr-1 inline text-emerald2" />{p.desc}</p>
          <a href={waLink(p)} target="_blank" rel="noreferrer" className={`btn mt-5 ${p.popular ? "btn-primary" : "btn-ghost"}`}>আপগ্রেড করুন</a>
        </div>
      ))}
    </div>
  );
}
