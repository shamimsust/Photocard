"use client";
import { useEffect, useRef, useState } from "react";
import type { Template } from "@/lib/templates";
import type { CardData } from "@/lib/storage";
import CardRenderer from "./CardRenderer";

/** Renders a card scaled to fit its parent's width (used for thumbnails/previews). */
export default function ScaledCard({ tpl, d }: { tpl: Template; d: CardData }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.25);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(el.clientWidth / d.w));
    ro.observe(el);
    setScale(el.clientWidth / d.w);
    return () => ro.disconnect();
  }, [d.w]);
  return (
    <div ref={box} className="relative w-full overflow-hidden" style={{ height: d.h * scale }}>
      <div style={{ transform: `scale(${scale})`, transformOrigin: "top left", width: d.w, height: d.h }}>
        <CardRenderer tpl={tpl} d={d} />
      </div>
    </div>
  );
}
