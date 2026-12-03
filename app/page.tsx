import Link from "next/link";
import { Image as ImgIcon, LayoutTemplate, Stamp, Download, Type, Smartphone } from "lucide-react";
import { WA_URL, PHONE_DISPLAY } from "@/lib/config";
import UrlBar from "@/components/UrlBar";
import Carousel from "@/components/Carousel";
import Pricing from "@/components/Pricing";
import ScaledCard from "@/components/ScaledCard";
import { defaultData } from "@/lib/defaults";
import { FEATURED_NAMES, findByName } from "@/lib/templates";

const STEPS = [
  { n: "১", t: "লিংক পেস্ট করুন", d: "যেকোনো বাংলা নিউজ পোর্টালের লিংক দিন। হেডলাইন আর ছবি নিজে থেকেই চলে আসবে।" },
  { n: "২", t: "টেমপ্লেট বাছুন", d: "১৩৭+ রেডি ডিজাইন থেকে আপনার পেজের স্টাইল অনুযায়ী একটি বেছে নিন।" },
  { n: "৩", t: "ডাউনলোড করুন", d: "এক ক্লিকে HD PNG বা JPG। সরাসরি ফেসবুকে পোস্ট করার জন্য তৈরি।" },
];

const FEATURES = [
  { i: ImgIcon, t: "অটো হেডলাইন ও ছবি", d: "লিংক থেকে শিরোনাম, ছবি আর সোর্স নিজে থেকেই বসে যায়।" },
  { i: LayoutTemplate, t: "১৩৭+ টেমপ্লেট", d: "ব্রেকিং, খেলা, রাজনীতি, বিনোদন — সব ধরনের নিউজের ডিজাইন।" },
  { i: Stamp, t: "নিজের লোগো", d: "একবার লোগো দিন, ক্রপ ও শেপ করে কার্ডের যেকোনো জায়গায় বসান।" },
  { i: Download, t: "PNG/JPG HD ডাউনলোড", d: "হাই-রেজোলিউশন PNG ও JPG, ঝকঝকে প্রিন্ট ও সোশ্যাল কোয়ালিটি।" },
  { i: Type, t: "বাংলা ফন্ট", d: "হিন্দ শিলিগুড়ি, কালপুরুষ, নোটোসহ সুন্দর বাংলা ফন্ট ও কাস্টম ফন্ট।" },
  { i: Smartphone, t: "মোবাইলে কাজ করে", d: "ফোন থেকেই সহজে কার্ড বানান, এডিট করুন আর শেয়ার করুন।" },
];

export default function Home() {
  const featured = FEATURED_NAMES.map(findByName).filter(Boolean) as NonNullable<ReturnType<typeof findByName>>[];
  return (
    <>
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 lg:grid-cols-2">
        <div className="text-center lg:text-left">
          <span className="inline-block rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-crimson">নতুন · ১৩৭+ প্রিমিয়াম টেমপ্লেট যুক্ত হয়েছে</span>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-5xl">নিউজ লিংক দিন, ৫ সেকেন্ডে ফটো কার্ড</h1>
          <p className="mt-4 text-gray-600">বাংলা নিউজ পেজ ও পোর্টালের জন্য সবচেয়ে সহজ ফটো কার্ড মেকার। কোনো ডিজাইন জ্ঞান লাগবে না — লিংক দিন, টেমপ্লেট বাছুন, ডাউনলোড করুন।</p>
          <div className="mt-6"><UrlBar /></div>
          <div className="mt-4 flex flex-wrap justify-center gap-2 lg:justify-start">
            {["প্রতিদিন ৫টি ফ্রি", "লগইন লাগবে না", "HD ডাউনলোড"].map((p) => (
              <span key={p} className="rounded-full border bg-white px-3 py-1 text-xs font-medium text-gray-700">{p}</span>
            ))}
          </div>
        </div>
        <Carousel />
      </section>

      <section className="bg-white py-14">
        <div className="mx-auto max-w-6xl px-4">
          <p className="text-center text-sm font-semibold text-crimson">মাত্র ৩টি ধাপ · কীভাবে কাজ করে</p>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {STEPS.map((s) => (
              <div key={s.n} className="rounded-2xl border p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-crimson text-lg font-bold text-white">{s.n}</div>
                <h3 className="mt-4 text-lg font-bold">{s.t}</h3>
                <p className="mt-1 text-sm text-gray-600">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <p className="text-center text-sm font-semibold text-crimson">ফিচার · নিউজ পেজের জন্য যা যা দরকার</p>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ i: Icon, t, d }) => (
            <div key={t} className="rounded-2xl border bg-white p-6">
              <Icon className="text-emerald2" />
              <h3 className="mt-3 font-bold">{t}</h3>
              <p className="mt-1 text-sm text-gray-600">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-6">
        <p className="text-center text-sm font-semibold text-crimson">জনপ্রিয় টেমপ্লেট · সবচেয়ে বেশি ব্যবহৃত ডিজাইনগুলো</p>
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {featured.map((t) => (
            <div key={t.id} className="overflow-hidden rounded-2xl border bg-white">
              <ScaledCard tpl={t} d={defaultData({ badge: t.category })} />
              <div className="p-3">
                <div className="truncate text-sm font-semibold">{t.name}</div>
                <div className="text-xs text-gray-500">{t.category}</div>
                <Link href={`/editor?template=${t.id}`} className="btn btn-ghost mt-2 w-full !py-1.5">এডিট</Link>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 text-center"><Link href="/templates" className="btn btn-primary">সব টেমপ্লেট দেখুন</Link></div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <p className="text-center text-sm font-semibold text-crimson">আপগ্রেড প্ল্যান · আপনার পেজের সেরা প্যাকেজ বেছে নিন</p>
        <p className="mx-auto mt-2 max-w-xl text-center text-sm text-gray-600">যেকোনো প্যাকেজ চালু করতে সরাসরি হোয়াটসঅ্যাপে যোগাযোগ করুন। পেমেন্টের পর আপনি একটি লাইসেন্স কী পাবেন।</p>
        <div className="mt-8"><Pricing /></div>
        <p className="mt-6 text-center text-sm text-gray-600">যেকোনো প্রশ্ন বা কাস্টম টেমপ্লেটের জন্য সরাসরি হোয়াটসঅ্যাপ করুন: <a className="font-semibold text-emerald2" href={WA_URL}>{PHONE_DISPLAY}</a></p>
      </section>

      <section className="mx-auto max-w-6xl px-4">
        <div className="rounded-3xl bg-ink px-6 py-12 text-center text-white">
          <h2 className="text-2xl font-extrabold sm:text-3xl">আজকের প্রথম কার্ডটা বানিয়ে ফেলুন</h2>
          <p className="mt-2 text-gray-300">কোনো অ্যাকাউন্ট ছাড়াই, প্রতিদিন ৫টি কার্ড ফ্রি।</p>
          <Link href="/templates" className="btn btn-primary mt-5">টেমপ্লেট দেখুন</Link>
        </div>
      </section>
    </>
  );
}
