// Billing months run from the 13th to the 12th, in India time (UTC+5:30, no DST).
const OFFSET_MS = 330 * 60_000;
export const ANCHOR_DAY = 13;
export const MONTHLY_MINUTES = 100;

export type Period = { start: Date; end: Date };

export function periodFor(date: Date): Period {
  const local = new Date(date.getTime() + OFFSET_MS);
  let y = local.getUTCFullYear();
  let m = local.getUTCMonth();
  if (local.getUTCDate() < ANCHOR_DAY) {
    m -= 1;
    if (m < 0) {
      m = 11;
      y -= 1;
    }
  }
  return {
    start: new Date(Date.UTC(y, m, ANCHOR_DAY) - OFFSET_MS),
    end: new Date(Date.UTC(y, m + 1, ANCHOR_DAY) - OFFSET_MS),
  };
}

const fmt = (d: Date) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" })
    .format(d)
    .replace(/(\d+) (\w+)/, "$2 $1");

/** "Dec 13 – Jan 12" */
export function periodLabel(p: Period): string {
  return `${fmt(p.start)} – ${fmt(new Date(p.end.getTime() - 1))}`;
}

/** "Jan 13" */
export function resetLabel(p: Period): string {
  return fmt(p.end);
}
