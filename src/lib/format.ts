/** 402 → "6:42" */
export function clock(seconds: number): string {
  const s = Math.round(seconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${r}` : `${m}:${r}`;
}

/** Minutes with one decimal, trailing .0 dropped: 37.5, 40 */
export function minutes(seconds: number): string {
  const v = Math.round((seconds / 60) * 10) / 10;
  return Number.isInteger(v) ? String(v) : v.toFixed(1);
}

/** 48213 → "48.2K" */
export function compact(n: number | null | undefined): string {
  if (n == null) return "–";
  return new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n);
}

export function ago(d: Date | null, now = new Date()): string {
  if (!d) return "never";
  const min = Math.round((now.getTime() - new Date(d).getTime()) / 60000);
  if (min < 1) return "just now";
  if (min < 60) return `${min} min ago`;
  const h = Math.round(min / 60);
  if (h < 24) return `${h} h ago`;
  return `${Math.round(h / 24)} d ago`;
}

export function shortDate(d: Date): string {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" })
    .format(new Date(d))
    .replace(/(\d+) (\w+)/, "$2 $1");
}
