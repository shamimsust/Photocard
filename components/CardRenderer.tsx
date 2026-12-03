"use client";
import React, { forwardRef } from "react";
import type { Template } from "@/lib/templates";
import type { CardData } from "@/lib/storage";
import { proxied } from "@/lib/storage";

function Headline({ text, hl }: { text: string; hl: string }) {
  const parts = text.split(/(\*[^*]+\*)/g).filter(Boolean);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith("*") && p.endsWith("*") && p.length > 2 ? (
          <span key={i} style={{ color: hl }}>{p.slice(1, -1)}</span>
        ) : (
          <React.Fragment key={i}>{p}</React.Fragment>
        )
      )}
    </>
  );
}

function Photo({ d, style }: { d: CardData; style: React.CSSProperties }) {
  return (
    <div style={{ position: "absolute", overflow: "hidden", background: "#374151", ...style }}>
      {d.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={proxied(d.image)}
          alt=""
          crossOrigin="anonymous"
          draggable={false}
          style={{
            width: "100%", height: "100%", objectFit: "cover",
            transform: `translate(${d.panX}%, ${d.panY}%) scale(${d.zoom})`,
            filter: `brightness(${d.brightness}%) contrast(${d.contrast}%)`,
          }}
        />
      )}
    </div>
  );
}

const POS: Record<string, React.CSSProperties> = {
  tl: { top: 40, left: 40 },
  tr: { top: 40, right: 40 },
  bl: { bottom: 40, left: 40 },
  br: { bottom: 40, right: 40 },
  tc: { top: 40, left: "50%", transform: "translateX(-50%)" },
  bc: { bottom: 40, left: "50%", transform: "translateX(-50%)" },
};

const CardRenderer = forwardRef<HTMLDivElement, { tpl: Template; d: CardData }>(function CardRenderer({ tpl, d }, ref) {
  const { w, h } = d;
  const k = Math.min(w, h * 1.4) / 1080;
  const A = tpl.accentColors;
  const L = tpl.layoutConfig.layout;
  const dark = tpl.layoutConfig.overlay;
  const font = d.fontFamily;
  const fs = d.fontSize * k;
  const textColor = d.textColor || A.text;
  const pad = 56 * k;

  const headStyle: React.CSSProperties = {
    fontFamily: `"${font}", "Hind Siliguri", sans-serif`,
    fontSize: fs, lineHeight: d.lineHeight, fontWeight: tpl.typographyConfig.weight,
    textAlign: d.align, color: textColor, margin: 0, wordBreak: "break-word",
  };

  const badge = d.badge ? (
    <div style={{
      display: "inline-block", background: A.secondary, color: "#111827", fontWeight: 700,
      fontSize: 34 * k, padding: `${8 * k}px ${22 * k}px`, borderRadius: tpl.layoutConfig.radius ? 999 : 6,
      fontFamily: `"${font}", sans-serif`,
    }}>{d.badge}</div>
  ) : null;

  const footer = d.footer ? (
    <div style={{ fontSize: 28 * k, opacity: 0.9, fontFamily: `"${font}", sans-serif`, color: textColor, textAlign: d.align }}>{d.footer}</div>
  ) : null;

  const gradient = `linear-gradient(to top, rgba(0,0,0,${Math.min(0.95, d.overlay + 0.35)}) 0%, rgba(0,0,0,${d.overlay * 0.4}) 55%, rgba(0,0,0,0) 100%)`;

  let body: React.ReactNode;

  if (L === "quote") {
    body = (
      <>
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(145deg, ${A.primary}, ${A.bg === "#ffffff" ? "#111827" : A.bg})`, opacity: 1 }} />
        <div style={{ position: "absolute", top: 20 * k, left: pad, fontSize: 320 * k, lineHeight: 1, color: A.secondary, opacity: 0.9, fontFamily: "serif" }}>“</div>
        {d.image2 || d.image ? (
          <Photo d={{ ...d, image: d.image2 || d.image }} style={{ width: 230 * k, height: 230 * k, borderRadius: "50%", top: pad, right: pad, border: `${8 * k}px solid ${A.secondary}` }} />
        ) : null}
        <div style={{ position: "absolute", left: pad, right: pad, top: "34%", bottom: 150 * k, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <p style={headStyle}><Headline text={d.headline} hl={d.highlightColor} /></p>
        </div>
        <div style={{ position: "absolute", left: pad, right: pad, bottom: pad, borderTop: `${3 * k}px solid ${A.secondary}`, paddingTop: 14 * k, color: textColor, fontFamily: `"${font}", sans-serif`, fontSize: 34 * k, fontWeight: 700, textAlign: d.align }}>
          {d.author || "—"}
          {d.footer ? <div style={{ fontSize: 26 * k, fontWeight: 400, opacity: 0.85 }}>{d.footer}</div> : null}
        </div>
      </>
    );
  } else if (L === "full-bleed" || L === "spotlight") {
    const center = L === "spotlight";
    body = (
      <>
        <Photo d={d} style={{ inset: 0 }} />
        <div style={{ position: "absolute", inset: 0, background: center ? `radial-gradient(circle at 50% 40%, rgba(0,0,0,${d.overlay * 0.3}) 0%, rgba(0,0,0,${Math.min(0.92, d.overlay + 0.4)}) 100%)` : gradient }} />
        <div style={{ position: "absolute", left: pad, right: pad, bottom: pad + 20 * k, top: center ? pad * 2 : undefined, display: "flex", flexDirection: "column", justifyContent: center ? "center" : "flex-end", gap: 18 * k, alignItems: center ? "center" : "flex-start" }}>
          {badge}
          <p style={headStyle}><Headline text={d.headline} hl={d.highlightColor} /></p>
          {footer}
        </div>
      </>
    );
  } else if (L === "split") {
    body = (
      <>
        <div style={{ position: "absolute", inset: 0, background: A.primary }} />
        <Photo d={d} style={{ left: 0, top: 0, width: "50%", height: "100%" }} />
        <div style={{ position: "absolute", left: "50%", right: 0, top: 0, bottom: 0, padding: pad * 0.8, display: "flex", flexDirection: "column", justifyContent: "center", gap: 18 * k }}>
          {badge}
          <p style={{ ...headStyle, fontSize: fs * 0.82 }}><Headline text={d.headline} hl={d.highlightColor} /></p>
          {footer}
        </div>
      </>
    );
  } else if (L === "frame-card") {
    body = (
      <>
        <div style={{ position: "absolute", inset: 0, background: tpl.backgroundStyle }} />
        <Photo d={d} style={{ left: pad * 0.6, right: pad * 0.6, top: pad * 0.6, height: "56%", borderRadius: tpl.layoutConfig.radius * k }} />
        <div style={{ position: "absolute", left: pad, right: pad, top: `calc(56% + ${pad * 1.1}px)`, bottom: pad * 0.6, display: "flex", flexDirection: "column", gap: 14 * k }}>
          <div>{badge}</div>
          <p style={{ ...headStyle, color: d.textColor || "#111827", fontSize: fs * 0.92 }}><Headline text={d.headline} hl={d.highlightColor} /></p>
          {d.footer ? <div style={{ fontSize: 28 * k, color: "#4b5563", fontFamily: `"${font}", sans-serif` }}>{d.footer}</div> : null}
        </div>
      </>
    );
  } else if (L === "top-badge") {
    body = (
      <>
        <Photo d={d} style={{ inset: 0 }} />
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(to bottom, rgba(0,0,0,${d.overlay * 0.6}), transparent 30%)` }} />
        <div style={{ position: "absolute", top: pad * 0.7, left: pad }}>{badge}</div>
        <div style={{ position: "absolute", left: pad * 0.6, right: pad * 0.6, bottom: pad * 0.6, background: A.primary, padding: `${28 * k}px ${34 * k}px`, borderRadius: tpl.layoutConfig.radius * k, borderTop: `${8 * k}px solid ${A.secondary}` }}>
          <p style={headStyle}><Headline text={d.headline} hl={d.highlightColor} /></p>
          {d.footer ? <div style={{ marginTop: 10 * k, fontSize: 26 * k, opacity: 0.9, color: textColor, fontFamily: `"${font}", sans-serif` }}>{d.footer}</div> : null}
        </div>
      </>
    );
  } else if (L === "corner-tag") {
    body = (
      <>
        <Photo d={d} style={{ inset: 0 }} />
        <div style={{ position: "absolute", inset: 0, background: gradient, opacity: 0.8 }} />
        <div style={{ position: "absolute", top: 0, left: 0, background: A.secondary, color: "#111827", padding: `${14 * k}px ${40 * k}px`, fontWeight: 800, fontSize: 36 * k, fontFamily: `"${font}", sans-serif`, borderBottomRightRadius: 28 * k }}>{d.badge || "খবর"}</div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, background: A.primary, padding: `${34 * k}px ${pad}px`, borderTopRightRadius: 48 * k, marginRight: pad * 0.8 }}>
          <p style={headStyle}><Headline text={d.headline} hl={d.highlightColor} /></p>
          {d.footer ? <div style={{ marginTop: 10 * k, fontSize: 26 * k, opacity: 0.9, color: textColor, fontFamily: `"${font}", sans-serif` }}>{d.footer}</div> : null}
        </div>
      </>
    );
  } else {
    // bottom-bar (default, also PSD overlays)
    body = (
      <>
        <div style={{ position: "absolute", inset: 0, background: A.primary }} />
        <Photo d={d} style={{ left: 0, top: 0, right: 0, height: "62%" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: "62%", height: 10 * k, background: A.secondary }} />
        <div style={{ position: "absolute", left: pad, right: pad, top: `calc(62% + ${28 * k}px)`, bottom: pad * 0.5, display: "flex", flexDirection: "column", justifyContent: "center", gap: 12 * k }}>
          {badge && <div>{badge}</div>}
          <p style={{ ...headStyle, fontSize: fs * 0.95 }}><Headline text={d.headline} hl={d.highlightColor} /></p>
          {footer}
        </div>
      </>
    );
  }

  const logoSize = 150 * k * d.logoScale;
  const shape: React.CSSProperties =
    d.logoShape === "circle" ? { borderRadius: "50%", aspectRatio: "1", objectFit: "cover" } :
    d.logoShape === "rounded" ? { borderRadius: 24 * k, aspectRatio: "1", objectFit: "cover" } :
    d.logoShape === "pill" ? { borderRadius: 999, objectFit: "cover", height: logoSize * 0.55 } : {};

  return (
    <div ref={ref} style={{ position: "relative", width: w, height: h, overflow: "hidden", background: tpl.backgroundStyle, fontFamily: `"${font}", "Hind Siliguri", sans-serif` }}>
      {body}
      {tpl.isPsdOverlay && tpl.frameOverlayUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={tpl.frameOverlayUrl} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }} />
      )}
      {d.logo && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={d.logo}
          alt=""
          style={{ position: "absolute", width: d.logoShape === "pill" ? logoSize * 1.4 : logoSize, opacity: d.logoOpacity, ...(POS[d.logoPos] ?? POS.tr), ...shape }}
        />
      )}
    </div>
  );
});

export default CardRenderer;

