import { PHONE_DISPLAY } from "@/lib/config";
import ActivateBox from "@/components/ActivateBox";
import Pricing, { PLANS, waLink } from "@/components/Pricing";

const FAQ = [
  { q: "ফ্রি ব্যবহারে কী সীমা আছে?", a: "ফ্রিতে প্রতিদিন ৫টি কার্ড ডাউনলোড করা যায়। সীমাহীন ব্যবহারের জন্য একটি প্যাকেজ নিন।" },
  { q: "কীভাবে প্যাকেজ চালু করব?", a: "হোয়াটসঅ্যাপে মেসেজ করুন। পেমেন্টের পর আপনাকে একটি লাইসেন্স কী দেওয়া হবে, সেটি এই পেজের “প্রিমিয়াম চালু করুন” বক্সে বসালেই চালু হবে।" },
  { q: "নিজস্ব টেমপ্লেট পাওয়া যাবে?", a: "হ্যাঁ। লাইফটাইম প্যাকেজে চাইলে আপনার নিজস্ব ফটোকার্ড ডিজাইন যুক্ত করে দেওয়া হবে। অন্যদের জন্য কাস্টম টেমপ্লেট নিয়ে হোয়াটসঅ্যাপে কথা বলুন।" },
  { q: "অ্যাকাউন্ট বা লগইন লাগবে?", a: "না, কোনো লগইন ছাড়াই ব্যবহার করা যায়। আপনার লোগো ও কাজ আপনার ব্রাউজারেই সংরক্ষিত থাকে।" },
];

export default function Upgrade() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-2xl font-extrabold">আপগ্রেড</h1>
      <p className="mt-1 text-sm text-gray-600">আপনার পেজের জন্য সেরা প্যাকেজ বেছে নিন। পেমেন্টের পর লাইসেন্স কী দিয়ে প্রিমিয়াম চালু করুন।</p>
      <div className="mt-8"><Pricing /></div>

      <div className="mt-10"><ActivateBox /></div>

      <h2 className="mt-12 text-lg font-bold">প্যাকেজ তুলনা</h2>
      <div className="mt-3 overflow-x-auto rounded-2xl border bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50"><tr><th className="p-3">প্যাকেজ</th><th className="p-3">মেয়াদ</th><th className="p-3">মূল্য</th><th className="p-3">সুবিধা</th></tr></thead>
          <tbody>
            {PLANS.map((p) => (
              <tr key={p.name} className="border-t"><td className="p-3 font-semibold">{p.name}</td><td className="p-3">{p.period}</td><td className="p-3">{p.price}</td><td className="p-3">{p.desc}</td></tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="mt-12 text-lg font-bold">প্রশ্নোত্তর</h2>
      <div className="mt-3 space-y-2">
        {FAQ.map((f) => (
          <details key={f.q} className="rounded-xl border bg-white p-4">
            <summary className="cursor-pointer font-semibold">{f.q}</summary>
            <p className="mt-2 text-sm text-gray-600">{f.a}</p>
          </details>
        ))}
      </div>

      <div className="mt-12 rounded-2xl bg-emerald-50 p-6 text-center">
        <h2 className="text-lg font-bold">কাস্টম টেমপ্লেট বা অন্য প্রশ্ন?</h2>
        <p className="mt-1 text-sm text-gray-600">আপনার পেজের নিজস্ব ডিজাইন চাইলে হোয়াটসঅ্যাপে জানান।</p>
        <a className="btn btn-primary mt-4" target="_blank" rel="noreferrer" href={waLink({ name: "কাস্টম/প্যাকেজ জিজ্ঞাসা", period: "—", price: "—" })}>হোয়াটসঅ্যাপে যোগাযোগ: {PHONE_DISPLAY}</a>
      </div>
    </div>
  );
}
