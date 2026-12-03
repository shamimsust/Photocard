const DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
const MONTHS = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];

export function toBn(n: number | string): string {
  return String(n).replace(/\d/g, (d) => DIGITS[Number(d)]);
}

export function bnDate(d: Date = new Date()): string {
  return `${toBn(d.getDate())} ${MONTHS[d.getMonth()]} ${toBn(d.getFullYear())}`;
}

export function bnDateFromString(s?: string): string {
  if (!s) return bnDate();
  const d = new Date(s);
  return isNaN(d.getTime()) ? bnDate() : bnDate(d);
}
