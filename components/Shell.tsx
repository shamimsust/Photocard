"use client";
import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";

const LINKS = [
  { href: "/", label: "হোম" },
  { href: "/templates", label: "টেমপ্লেট" },
  { href: "/my-work", label: "আমার কাজ" },
  { href: "/learn", label: "শিখুন" },
  { href: "/upgrade", label: "আপগ্রেড" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [banner, setBanner] = useState(true);
  return (
    <header className="sticky top-0 z-40">
      {banner && (
        <div className="flex items-center justify-center gap-3 bg-crimson px-3 py-2 text-center text-xs text-white sm:text-sm">
          <span>৩ ডিসেম্বর পর্যন্ত সম্পূর্ণ ফ্রি ব্যবহার করুন · এরপর নিরবচ্ছিন্ন ব্যবহারের জন্য পছন্দের প্যাকেজে আপগ্রেড করুন</span>
          <Link href="/upgrade" className="shrink-0 rounded-full bg-white px-3 py-1 font-semibold text-crimson">আপগ্রেড দেখুন</Link>
          <button aria-label="বন্ধ করুন" onClick={() => setBanner(false)}><X size={16} /></button>
        </div>
      )}
      <nav className="border-b bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link href="/" className="leading-tight">
            <div className="text-xl font-extrabold text-crimson">MXB ফটোকার্ড</div>
            <div className="text-[11px] text-gray-500">নিউজ ফটো কার্ড জেনারেটর</div>
          </Link>
          <div className="hidden items-center gap-6 md:flex">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="text-sm font-medium text-gray-700 hover:text-crimson">{l.label}</Link>
            ))}
            <Link href="/templates" className="btn btn-primary">শুরু করুন</Link>
          </div>
          <button className="md:hidden" aria-label="মেনু" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
        </div>
        {open && (
          <div className="flex flex-col gap-1 border-t px-4 py-3 md:hidden">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-gray-100">{l.label}</Link>
            ))}
            <Link href="/templates" onClick={() => setOpen(false)} className="btn btn-primary mt-1">শুরু করুন</Link>
          </div>
        )}
      </nav>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mt-16 border-t bg-white py-8 text-center text-sm text-gray-500">
      MXB ফটোকার্ড | © ২০২৬ · বাংলা নিউজের জন্য তৈরি
    </footer>
  );
}
