export interface CardData {
  headline: string;
  badge: string;
  footer: string;
  author: string;
  image: string;
  image2: string;
  logo: string;
  zoom: number;
  panX: number;
  panY: number;
  brightness: number;
  contrast: number;
  overlay: number;
  fontFamily: string;
  customFontName: string;
  fontSize: number;
  lineHeight: number;
  align: "left" | "center" | "right";
  textColor: string;
  highlightColor: string;
  logoShape: "original" | "circle" | "rounded" | "pill";
  logoScale: number;
  logoOpacity: number;
  logoPos: string;
  w: number;
  h: number;
}

export interface SavedWork {
  id: string;
  templateId: string;
  data: CardData;
  thumb: string;
  createdAt: number;
}

const WORK_KEY = "mxb_works_v1";
const LOGO_KEY = "mxb_logo_v1";
const FONT_KEY = "mxb_font_v1";

function read<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const listWorks = (): SavedWork[] => read<SavedWork[]>(WORK_KEY, []);

export function saveWork(w: SavedWork): boolean {
  try {
    const all = listWorks().filter((x) => x.id !== w.id);
    all.unshift(w);
    localStorage.setItem(WORK_KEY, JSON.stringify(all.slice(0, 40)));
    return true;
  } catch {
    return false;
  }
}

export function deleteWork(id: string) {
  localStorage.setItem(WORK_KEY, JSON.stringify(listWorks().filter((x) => x.id !== id)));
}

export const getWork = (id: string) => listWorks().find((w) => w.id === id);

export const getLogo = (): string => read<string>(LOGO_KEY, "");
export function setLogo(v: string) {
  try { localStorage.setItem(LOGO_KEY, JSON.stringify(v)); } catch {}
}

export const getFont = (): { name: string; data: string } | null => read(FONT_KEY, null);
export function setFont(v: { name: string; data: string }) {
  try { localStorage.setItem(FONT_KEY, JSON.stringify(v)); } catch {}
}

export const proxied = (url: string) =>
  !url || url.startsWith("data:") || url.startsWith("blob:") || url.startsWith("/") ? url : `/api/proxy-image?url=${encodeURIComponent(url)}`;
