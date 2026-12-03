"use client";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { toPng, toJpeg } from "html-to-image";
import { Download, Loader2, Save, Share2, Upload } from "lucide-react";
import CardRenderer from "@/components/CardRenderer";
import { defaultData } from "@/lib/defaults";
import ScaledCard from "@/components/ScaledCard";
import { TEMPLATES, SIZES, getTemplate } from "@/lib/templates";
import { bnDate, bnDateFromString } from "@/lib/bn";
import Link from "next/link";
import { canExport, getPremium, recordExport, remaining, revalidate, type PremiumState } from "@/lib/premium";
import { getFont, getLogo, getWork, saveWork, setFont, setLogo, type CardData } from "@/lib/storage";

const FONTS = ["Hind Siliguri", "Kalpurush", "Noto Sans Bengali", "Noto Serif Bengali"];
const TABS = ["কন্টেন্ট", "ছবি", "লেখা", "লোগো", "টেমপ্লেট"] as const;
const LOGO_POS = [
  ["tl", "উপরে-বামে"], ["tc", "উপরে-মাঝে"], ["tr", "উপরে-ডানে"],
  ["bl", "নিচে-বামে"], ["bc", "নিচে-মাঝে"], ["br", "নিচে-ডানে"],
];

const readFile = (f: File) =>
  new Promise<string>((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result as string);
    r.onerror = rej;
    r.readAsDataURL(f);
  });

function Slider({ label, v, min, max, step, on }: { label: string; v: number; min: number; max: number; step: number; on: (n: number) => void }) {
  return (
    <div>
      <label className="label">{label}</label>
      <input type="range" className="w-full accent-crimson" min={min} max={max} step={step} value={v} onChange={(e) => on(Number(e.target.value))} />
    </div>
  );
}

function Editor() {
  const sp = useSearchParams();
  const [tplId, setTplId] = useState(sp.get("template") ?? "t3");
  const [d, setD] = useState<CardData>(() => defaultData({ footer: bnDate() }));
  const [tab, setTab] = useState<(typeof TABS)[number]>("কন্টেন্ট");
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [workId, setWorkId] = useState<string>(() => Math.random().toString(36).slice(2, 10));
  const [prem, setPrem] = useState<PremiumState | null>(null);
  const [left, setLeft] = useState(0);
  const refreshQuota = (p: PremiumState | null) => setLeft(remaining(p));
  const exportRef = useRef<HTMLDivElement>(null);
  const tpl = getTemplate(tplId);
  const set = <K extends keyof CardData>(k: K, v: CardData[K]) => setD((p) => ({ ...p, [k]: v }));

  const fetchInfo = useCallback(async (link: string) => {
    if (!link.trim()) return;
    setBusy(true);
    setMsg("");
    try {
      const r = await fetch(`/api/scrape?url=${encodeURIComponent(link.trim())}`);
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "ব্যর্থ");
      setD((p) => ({
        ...p,
        headline: j.title || p.headline,
        image: j.image || p.image,
        badge: j.section || p.badge,
        footer: `${bnDateFromString(j.date)} · ${j.source}`,
      }));
      setMsg("তথ্য এসেছে ✓");
    } catch (e: any) {
      setMsg(e.message || "তথ্য আনা যায়নি");
    } finally {
      setBusy(false);
    }
  }, []);

  // init: logo, custom font, saved work, url param
  useEffect(() => {
    const p0 = getPremium();
    setPrem(p0); refreshQuota(p0);
    revalidate().then((p) => { setPrem(p); refreshQuota(p); });
    const logo = getLogo();
    if (logo) setD((p) => ({ ...p, logo }));
    const f = getFont();
    if (f) {
      new FontFace(f.name, `url(${f.data})`).load().then((ff) => { document.fonts.add(ff); setD((p) => ({ ...p, customFontName: f.name })); }).catch(() => {});
    }
    const wid = sp.get("work");
    if (wid) {
      const w = getWork(wid);
      if (w) { setD(w.data); setTplId(w.templateId); setWorkId(w.id); }
    }
    const u = sp.get("url");
    if (u) { setUrl(u); fetchInfo(u); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onImage = async (e: React.ChangeEvent<HTMLInputElement>, key: "image" | "image2" | "logo") => {
    const f = e.target.files?.[0];
    if (!f) return;
    const data = await readFile(f);
    set(key, data);
    if (key === "logo") setLogo(data);
  };

  const onFont = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const data = await readFile(f);
    const name = "Custom-" + f.name.replace(/\.[^.]+$/, "");
    try {
      const ff = await new FontFace(name, `url(${data})`).load();
      document.fonts.add(ff);
      setFont({ name, data });
      setD((p) => ({ ...p, customFontName: name, fontFamily: name }));
    } catch {
      setMsg("ফন্ট লোড হয়নি");
    }
  };

  const render = async (type: "png" | "jpg") => {
    if (!exportRef.current) throw new Error("no node");
    await document.fonts.ready;
    const opts = { pixelRatio: 2, cacheBust: true, backgroundColor: "#ffffff", width: d.w, height: d.h };
    // run twice: first pass warms up images/fonts in some browsers
    await toPng(exportRef.current, opts);
    return type === "png" ? toPng(exportRef.current, opts) : toJpeg(exportRef.current, { ...opts, quality: 0.95 });
  };

  const gate = () => {
    if (canExport(prem)) return true;
    setMsg(prem ? "এই প্যাকেজের কার্ড সীমা শেষ। আপগ্রেড করুন।" : "আজকের ফ্রি সীমা শেষ। সীমাহীন ব্যবহারের জন্য আপগ্রেড করুন।");
    return false;
  };

  const download = async (type: "png" | "jpg") => {
    if (!gate()) return;
    setBusy(true);
    try {
      const url = await render(type);
      const a = document.createElement("a");
      a.href = url;
      a.download = `photocard-${Date.now()}.${type}`;
      a.click();
      recordExport(); refreshQuota(prem);
    } catch {
      setMsg("ডাউনলোড ব্যর্থ। ছবি আবার আপলোড করে চেষ্টা করুন।");
    } finally {
      setBusy(false);
    }
  };

  const share = async () => {
    if (!gate()) return;
    setBusy(true);
    try {
      const url = await render("png");
      const blob = await (await fetch(url)).blob();
      const file = new File([blob], "photocard.png", { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title: "Photocard Maker" }); recordExport(); refreshQuota(prem); }
      else setMsg("এই ডিভাইসে শেয়ার সাপোর্ট নেই, ডাউনলোড করুন।");
    } catch {
      /* cancelled */
    } finally {
      setBusy(false);
    }
  };

  const save = async () => {
    setBusy(true);
    try {
      const url = await render("png");
      // small thumbnail to keep localStorage light
      const img = new Image();
      img.src = url;
      await img.decode();
      const c = document.createElement("canvas");
      const s = 520 / img.width;
      c.width = 520;
      c.height = img.height * s;
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      const thumb = c.toDataURL("image/jpeg", 0.8);
      const ok = saveWork({ id: workId, templateId: tplId, data: { ...d, logo: "" , image2: d.image2.startsWith("data:") ? "" : d.image2, image: d.image.startsWith("data:") ? "" : d.image }, thumb, createdAt: Date.now() });
      setMsg(ok ? "আমার কাজে সেভ হয়েছে ✓ (আপলোড করা ছবি সেভ হয় না, শুধু লিংকের ছবি)" : "সেভ করা যায়নি (স্টোরেজ ভরা)");
    } catch {
      setMsg("সেভ ব্যর্থ");
    } finally {
      setBusy(false);
    }
  };

  const allFonts = d.customFontName ? [...FONTS, d.customFontName] : FONTS;

  return (
    <div className="mx-auto max-w-7xl px-4 py-4 lg:grid lg:grid-cols-[1fr_420px] lg:gap-6">
      {/* Canvas */}
      <div className="sticky top-[88px] z-20 self-start bg-[#fafaf9] pb-2 lg:top-24">
        <div className="mx-auto max-w-[560px] overflow-hidden rounded-xl border bg-white shadow">
          <ScaledCard tpl={tpl} d={d} />
        </div>
        <div className="mx-auto mt-3 grid max-w-[560px] grid-cols-2 gap-2 sm:grid-cols-4">
          <button className="btn btn-primary" disabled={busy} onClick={() => download("png")}><Download size={15} />PNG (HD)</button>
          <button className="btn btn-primary" disabled={busy} onClick={() => download("jpg")}><Download size={15} />JPG (HD)</button>
          <button className="btn btn-ghost" disabled={busy} onClick={save}><Save size={15} />সেভ</button>
          <button className="btn btn-ghost" disabled={busy} onClick={share}><Share2 size={15} />শেয়ার</button>
        </div>
        <p className="mx-auto mt-2 max-w-[560px] text-center text-xs text-gray-500">{prem ? `প্রিমিয়াম · ${prem.label}` : "ফ্রি প্ল্যান"}{left === Infinity ? "" : ` · বাকি: ${left}টি`} {!prem && <Link href="/upgrade" className="font-semibold text-crimson underline">আপগ্রেড</Link>}</p>
        {msg && <p className="mx-auto mt-2 max-w-[560px] text-center text-xs text-gray-600">{busy && <Loader2 className="mr-1 inline animate-spin" size={12} />}{msg}</p>}
      </div>

      {/* Controls */}
      <div className="mt-4 rounded-2xl border bg-white p-4 lg:mt-0">
        <div className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto">
          {TABS.map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`shrink-0 rounded-lg px-3 py-1.5 text-sm font-semibold ${tab === t ? "bg-crimson text-white" : "text-gray-600 hover:bg-gray-100"}`}>{t}</button>
          ))}
        </div>

        <div className="mt-4 space-y-4">
          {tab === "কন্টেন্ট" && (
            <>
              <div>
                <label className="label">নিউজ লিংক</label>
                <div className="flex gap-2">
                  <input className="input" placeholder="https://…" value={url} onChange={(e) => setUrl(e.target.value)} />
                  <button className="btn btn-primary shrink-0" disabled={busy} onClick={() => fetchInfo(url)}>তথ্য আনুন</button>
                </div>
              </div>
              <div>
                <label className="label">শিরোনাম (*শব্দ* দিলে হাইলাইট হবে)</label>
                <textarea className="input" rows={4} value={d.headline} onChange={(e) => set("headline", e.target.value)} />
              </div>
              <div>
                <label className="label">ক্যাটাগরি ব্যাজ</label>
                <input className="input" value={d.badge} onChange={(e) => set("badge", e.target.value)} />
                <div className="mt-2 flex flex-wrap gap-1">
                  {["ব্রেকিং নিউজ", "জাতীয়", "খেলাধুলা", "আন্তর্জাতিক"].map((b) => (
                    <button key={b} className="rounded-full border px-2.5 py-0.5 text-xs" onClick={() => set("badge", b)}>{b}</button>
                  ))}
                </div>
              </div>
              <div>
                <label className="label">তারিখ / সোর্স লাইন</label>
                <input className="input" value={d.footer} onChange={(e) => set("footer", e.target.value)} />
              </div>
              {tpl.isQuote && (
                <div>
                  <label className="label">বক্তার নাম ও পদবি</label>
                  <input className="input" value={d.author} onChange={(e) => set("author", e.target.value)} />
                </div>
              )}
              <div>
                <label className="label">সাইজ</label>
                <select className="input" value={`${d.w}x${d.h}`} onChange={(e) => { const [w, h] = e.target.value.split("x").map(Number); setD((p) => ({ ...p, w, h })); }}>
                  {SIZES.map((s) => <option key={s.label} value={`${s.w}x${s.h}`}>{s.label}</option>)}
                </select>
              </div>
            </>
          )}

          {tab === "ছবি" && (
            <>
              <label className="btn btn-ghost w-full cursor-pointer"><Upload size={15} />ছবি আপলোড<input hidden type="file" accept="image/*" onChange={(e) => onImage(e, "image")} /></label>
              <Slider label={`জুম (${d.zoom.toFixed(2)}x)`} v={d.zoom} min={1} max={3} step={0.01} on={(n) => set("zoom", n)} />
              <Slider label="X পজিশন" v={d.panX} min={-40} max={40} step={1} on={(n) => set("panX", n)} />
              <Slider label="Y পজিশন" v={d.panY} min={-40} max={40} step={1} on={(n) => set("panY", n)} />
              <Slider label="ব্রাইটনেস" v={d.brightness} min={40} max={160} step={1} on={(n) => set("brightness", n)} />
              <Slider label="কনট্রাস্ট" v={d.contrast} min={50} max={160} step={1} on={(n) => set("contrast", n)} />
              <Slider label="ওভারলে গাঢ়তা" v={d.overlay} min={0} max={0.9} step={0.01} on={(n) => set("overlay", n)} />
              {tpl.isQuote && (
                <label className="btn btn-ghost w-full cursor-pointer"><Upload size={15} />দ্বিতীয় (ইনসেট) ছবি<input hidden type="file" accept="image/*" onChange={(e) => onImage(e, "image2")} /></label>
              )}
            </>
          )}

          {tab === "লেখা" && (
            <>
              <div>
                <label className="label">ফন্ট</label>
                <select className="input" value={d.fontFamily} onChange={(e) => set("fontFamily", e.target.value)}>
                  {allFonts.map((f) => <option key={f}>{f}</option>)}
                </select>
                <label className="btn btn-ghost mt-2 w-full cursor-pointer">+ কাস্টম ফন্ট আপলোড (.ttf/.otf)<input hidden type="file" accept=".ttf,.otf" onChange={onFont} /></label>
              </div>
              <Slider label={`ফন্ট সাইজ (${d.fontSize})`} v={d.fontSize} min={30} max={110} step={1} on={(n) => set("fontSize", n)} />
              <Slider label={`লাইন হাইট (${d.lineHeight})`} v={d.lineHeight} min={1} max={2} step={0.05} on={(n) => set("lineHeight", n)} />
              <div>
                <label className="label">অ্যালাইনমেন্ট</label>
                <div className="grid grid-cols-3 gap-2">
                  {(["left", "center", "right"] as const).map((a) => (
                    <button key={a} onClick={() => set("align", a)} className={`btn ${d.align === a ? "btn-primary" : "btn-ghost"}`}>{a === "left" ? "বামে" : a === "center" ? "মাঝে" : "ডানে"}</button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">লেখার রং</label><input type="color" className="h-10 w-full rounded-lg border" value={d.textColor || tpl.accentColors.text} onChange={(e) => set("textColor", e.target.value)} /></div>
                <div><label className="label">হাইলাইট রং</label><input type="color" className="h-10 w-full rounded-lg border" value={d.highlightColor} onChange={(e) => set("highlightColor", e.target.value)} /></div>
              </div>
            </>
          )}

          {tab === "লোগো" && (
            <>
              <label className="btn btn-ghost w-full cursor-pointer"><Upload size={15} />পোর্টাল লোগো আপলোড<input hidden type="file" accept="image/*" onChange={(e) => onImage(e, "logo")} /></label>
              {d.logo && <button className="text-xs text-red-600 underline" onClick={() => { set("logo", ""); setLogo(""); }}>লোগো সরান</button>}
              <div>
                <label className="label">শেপ</label>
                <div className="grid grid-cols-2 gap-2">
                  {([["original", "অরিজিনাল"], ["circle", "গোল"], ["rounded", "রাউন্ডেড স্কয়ার"], ["pill", "পিল ব্যাজ"]] as const).map(([k, l]) => (
                    <button key={k} onClick={() => set("logoShape", k)} className={`btn ${d.logoShape === k ? "btn-primary" : "btn-ghost"}`}>{l}</button>
                  ))}
                </div>
              </div>
              <Slider label="সাইজ" v={d.logoScale} min={0.4} max={3} step={0.05} on={(n) => set("logoScale", n)} />
              <Slider label="স্বচ্ছতা" v={d.logoOpacity} min={0.2} max={1} step={0.05} on={(n) => set("logoOpacity", n)} />
              <div>
                <label className="label">অবস্থান</label>
                <div className="grid grid-cols-3 gap-2">
                  {LOGO_POS.map(([k, l]) => (
                    <button key={k} onClick={() => set("logoPos", k)} className={`btn !px-1 text-xs ${d.logoPos === k ? "btn-primary" : "btn-ghost"}`}>{l}</button>
                  ))}
                </div>
              </div>
            </>
          )}

          {tab === "টেমপ্লেট" && (
            <div className="grid max-h-[60vh] grid-cols-2 gap-3 overflow-y-auto pr-1">
              {TEMPLATES.map((t) => (
                <button key={t.id} onClick={() => setTplId(t.id)} className={`overflow-hidden rounded-xl border text-left ${t.id === tplId ? "ring-2 ring-crimson" : ""}`}>
                  <ScaledCard tpl={t} d={{ ...d, w: 1080, h: 1080, logo: "" }} />
                  <div className="truncate px-2 py-1 text-xs font-medium">{t.name}</div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Hidden full-size node used for crisp export */}
      <div style={{ position: "fixed", left: -99999, top: 0, pointerEvents: "none" }} aria-hidden>
        <CardRenderer ref={exportRef} tpl={tpl} d={d} />
      </div>
    </div>
  );
}

export default function EditorPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center">লোড হচ্ছে…</div>}>
      <Editor />
    </Suspense>
  );
}
