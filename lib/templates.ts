import { toBn } from "./bn";

export type LayoutKind =
  | "bottom-bar"
  | "full-bleed"
  | "split"
  | "quote"
  | "top-badge"
  | "frame-card"
  | "spotlight"
  | "corner-tag";

export interface Template {
  id: string;
  name: string;
  category: string;
  style: string;
  isPsdOverlay: boolean;
  backgroundStyle: string; // CSS background
  frameOverlayUrl?: string;
  isQuote: boolean;
  popularity: number;
  layoutConfig: { layout: LayoutKind; overlay: number; radius: number };
  typographyConfig: { fontFamily: string; fontSize: number; lineHeight: number; weight: number; align: "left" | "center" | "right" };
  accentColors: { primary: string; secondary: string; text: string; bg: string };
}

export const CATEGORIES: { name: string; count: number }[] = [
  { name: "পিএসডি ডিফল্ট", count: 2 },
  { name: "মতামত ও উক্তি", count: 21 },
  { name: "জাতীয়", count: 14 },
  { name: "খবর", count: 10 },
  { name: "ব্রেকিং নিউজ", count: 10 },
  { name: "খেলাধুলা", count: 10 },
  { name: "প্রযুক্তি", count: 9 },
  { name: "আন্তর্জাতিক", count: 8 },
  { name: "সারা বাংলা", count: 7 },
  { name: "অর্থনীতি", count: 7 },
  { name: "শিক্ষাঙ্গন", count: 4 },
  { name: "নিউজফ্ল্যাশ", count: 4 },
  { name: "নাগরিক সংবাদ", count: 4 },
  { name: "প্রবাসে সিলেট", count: 3 },
  { name: "চাকরির খোঁজে", count: 3 },
  { name: "জীবনযাপন", count: 3 },
  { name: "ইসলাম", count: 3 },
  { name: "অর্থ-বাণিজ্য", count: 3 },
  { name: "শিল্প-সাহিত্য", count: 3 },
  { name: "গনমাধ্যম", count: 3 },
  { name: "মুখোমুখি", count: 3 },
  { name: "ভিডিও", count: 3 },
];

const PALETTES: { name: string; primary: string; secondary: string; text: string; bg: string }[] = [
  { name: "ক্রিমসন", primary: "#b4122b", secondary: "#facc15", text: "#ffffff", bg: "#ffffff" },
  { name: "ব্লু", primary: "#1d4ed8", secondary: "#fde047", text: "#ffffff", bg: "#eff6ff" },
  { name: "ডার্ক", primary: "#0b0b0f", secondary: "#f43f5e", text: "#ffffff", bg: "#111827" },
  { name: "গ্রিন", primary: "#0f766e", secondary: "#fde68a", text: "#ffffff", bg: "#ecfdf5" },
  { name: "ক্রিম", primary: "#f5ecd7", secondary: "#9a3412", text: "#1f2937", bg: "#fffbeb" },
  { name: "মেরুন", primary: "#7f1d1d", secondary: "#fbbf24", text: "#ffffff", bg: "#fef2f2" },
  { name: "ভায়োলেট", primary: "#6d28d9", secondary: "#a3e635", text: "#ffffff", bg: "#f5f3ff" },
  { name: "কমলা", primary: "#ea580c", secondary: "#111827", text: "#ffffff", bg: "#fff7ed" },
];

const LAYOUTS: { kind: LayoutKind; label: string }[] = [
  { kind: "bottom-bar", label: "বটম বার" },
  { kind: "full-bleed", label: "ফুল-ব্লিড" },
  { kind: "split", label: "স্প্লিট" },
  { kind: "top-badge", label: "টপ ব্যাজ" },
  { kind: "frame-card", label: "ফ্রেম কার্ড" },
  { kind: "spotlight", label: "স্পটলাইট" },
  { kind: "corner-tag", label: "কর্নার ট্যাগ" },
];

const QUOTE_NAMES = [
  "গ্রেডিয়েন্ট ড্রামা উক্তি", "হালফটোন আর্ক উক্তি", "ডার্ক গ্লাস ও রেটিং কার্ড", "ভায়োলেট-লাইম মডার্ন কোট",
  "ওয়েভ এডিটোরিয়াল উক্তি", "নিয়ন-ম্যাজেন্টা ডুয়োটোন কোট", "সাহিত্য ও বইয়ের উক্তি", "প্রেস হ্যালফটোন উক্তি কার্ড",
  "প্রশ্নোত্তর ও পডকাস্ট স্প্লিট", "এক্সিকিউটিভ গ্রিন বক্স উক্তি", "চ্যাম্ফার্ড জ্যামিতিক বক্তব্য কার্ড",
  "কর্পোরেট ওভারল্যাপ উক্তি কার্ড", "স্পিচ বাবল উক্তি পোস্টার",
];

// Named featured templates (landing page showcase), keyed by category.
const FEATURED: Record<string, string[]> = {
  "সারা বাংলা": ["সিলেট ভয়েস ব্লু কার্ড", "সিলেট ভয়েস ডার্ক ফুল-ব্লিড"],
  "খবর": ["প্রতিদিনের সিলেট ক্রিম কার্ড", "সিলেটভিউ২৪ রেড কার্ড"],
  "জাতীয়": ["ইমজা নিউজ ক্রিমসন কার্ড"],
  "ব্রেকিং নিউজ": ["সিলেটটুডে২৪ ব্ল্যাক স্পটলাইট"],
};

function bgFor(p: { primary: string; secondary: string; bg: string }, i: number): string {
  const mode = i % 3;
  if (mode === 0) return p.bg;
  if (mode === 1) return `linear-gradient(135deg, ${p.primary}, ${p.bg})`;
  return `linear-gradient(160deg, ${p.bg} 0%, ${p.secondary}33 100%)`;
}

function build(): Template[] {
  const list: Template[] = [];
  let seq = 0;

  const push = (t: Omit<Template, "id" | "popularity">) => {
    seq += 1;
    list.push({ ...t, id: `t${seq}`, popularity: 1000 - seq * 3 + ((seq * 37) % 11) });
  };

  for (const cat of CATEGORIES) {
    if (cat.name === "পিএসডি ডিফল্ট") {
      push({
        name: "সবুজ টেমপ্লেট", category: cat.name, style: "পিএসডি ফ্রেম", isPsdOverlay: true, isQuote: false,
        backgroundStyle: "#064e3b", frameOverlayUrl: "/frames/green.png",
        layoutConfig: { layout: "bottom-bar", overlay: 0.35, radius: 0 },
        typographyConfig: { fontFamily: "Hind Siliguri", fontSize: 64, lineHeight: 1.3, weight: 700, align: "left" },
        accentColors: { primary: "#047857", secondary: "#facc15", text: "#ffffff", bg: "#ecfdf5" },
      });
      push({
        name: "মেরুন টেমপ্লেট", category: cat.name, style: "পিএসডি ফ্রেম", isPsdOverlay: true, isQuote: false,
        backgroundStyle: "#450a0a", frameOverlayUrl: "/frames/maroon.png",
        layoutConfig: { layout: "bottom-bar", overlay: 0.35, radius: 0 },
        typographyConfig: { fontFamily: "Hind Siliguri", fontSize: 64, lineHeight: 1.3, weight: 700, align: "left" },
        accentColors: { primary: "#7f1d1d", secondary: "#fbbf24", text: "#ffffff", bg: "#fef2f2" },
      });
      continue;
    }

    const featured = FEATURED[cat.name] ?? [];
    for (let i = 0; i < cat.count; i++) {
      const isQuote = cat.name === "মতামত ও উক্তি";
      const p = PALETTES[(seq + i) % PALETTES.length];
      const l = isQuote ? { kind: "quote" as LayoutKind, label: "উক্তি" } : LAYOUTS[(seq + i) % LAYOUTS.length];
      let name: string;
      if (isQuote) name = QUOTE_NAMES[i] ?? `${p.name} উক্তি কার্ড ${toBn(i + 1)}`;
      else if (featured[i]) name = featured[i];
      else name = `${cat.name} ${p.name} ${l.label} ${toBn(i + 1)}`;

      const dark = p.name === "ডার্ক" || p.name === "মেরুন";
      push({
        name, category: cat.name, style: `${p.name} · ${l.label}`, isPsdOverlay: false, isQuote,
        backgroundStyle: bgFor(p, seq + i),
        layoutConfig: { layout: l.kind, overlay: dark ? 0.55 : 0.4, radius: (seq + i) % 4 === 0 ? 32 : 0 },
        typographyConfig: {
          fontFamily: (seq + i) % 5 === 0 ? "Noto Serif Bengali" : "Hind Siliguri",
          fontSize: isQuote ? 58 : 62, lineHeight: 1.3, weight: 700,
          align: isQuote || l.kind === "spotlight" ? "center" : "left",
        },
        accentColors: { primary: p.primary, secondary: p.secondary, text: p.text, bg: p.bg },
      });
    }
  }
  return list;
}

export const TEMPLATES: Template[] = build();

export function getTemplate(id?: string | null): Template {
  return TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[2];
}

export function findByName(name: string): Template | undefined {
  return TEMPLATES.find((t) => t.name === name);
}

export const FEATURED_NAMES = [
  "সবুজ টেমপ্লেট", "মেরুন টেমপ্লেট", "সিলেট ভয়েস ব্লু কার্ড", "প্রতিদিনের সিলেট ক্রিম কার্ড",
  "সিলেট ভয়েস ডার্ক ফুল-ব্লিড", "ইমজা নিউজ ক্রিমসন কার্ড", "সিলেটভিউ২৪ রেড কার্ড", "সিলেটটুডে২৪ ব্ল্যাক স্পটলাইট",
];

export const SIZES = [
  { label: "১০৮০×১০৮০ (স্কয়ার)", w: 1080, h: 1080 },
  { label: "১০৮০×১৩৫০ (৪:৫)", w: 1080, h: 1350 },
  { label: "১২০০×৬৩০ (লিংক শেয়ার)", w: 1200, h: 630 },
];
