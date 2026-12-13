import { MONTHLY_MINUTES } from "@/lib/billing";

export type Segment = { id: string; title: string; seconds: number; pending?: boolean };

/**
 * The month's voice minutes drawn to scale: one segment per video, in-progress ones dashed.
 * Past 100 minutes a tick marks the limit and segments beyond it turn brick.
 */
export function MinutesBar({ segments }: { segments: Segment[] }) {
  const budget = MONTHLY_MINUTES * 60;
  const total = segments.reduce((a, s) => a + s.seconds, 0);
  const scale = Math.max(budget, total);
  const used = segments.filter((s) => !s.pending).reduce((a, s) => a + s.seconds, 0);
  const ends = segments.map((_, i) => segments.slice(0, i + 1).reduce((a, s) => a + s.seconds, 0));
  return (
    <div className="relative mt-4" role="img" aria-label={`${Math.round(used / 6) / 10} of ${MONTHLY_MINUTES} voice minutes used`}>
      <div className="flex h-2.5 gap-[3px]">
        {segments.map((s, i) => {
          // Split a segment at the 100-minute mark so only the real overage is brick.
          const from = ends[i] - s.seconds;
          const within = Math.max(0, Math.min(ends[i], budget) - from);
          const parts = [
            { sec: within, over: false },
            { sec: s.seconds - within, over: true },
          ].filter((x) => x.sec > 0);
          return (
            <span key={s.id} title={s.title} className="flex min-w-1" style={{ width: `${(s.seconds / scale) * 100}%` }}>
              {parts.map((x, j) => (
                <span
                  key={j}
                  style={{ width: `${(x.sec / s.seconds) * 100}%` }}
                  className={`${parts.length === 1 ? "rounded-[2px]" : j === 0 ? "rounded-l-[2px]" : "rounded-r-[2px]"} ${
                    s.pending
                      ? `border-[1.5px] border-dashed ${x.over ? "border-band-over" : "border-band-muted"} ${parts.length > 1 && j === 0 ? "border-r-0" : ""} ${parts.length > 1 && j === 1 ? "border-l-0" : ""}`
                      : x.over
                        ? "bg-band-over"
                        : "bg-band-ink"
                  }`}
                />
              ))}
            </span>
          );
        })}
        {total < budget && <span className="flex-1 rounded-[2px] bg-band-track" />}
      </div>
      {total > budget && (
        <span className="absolute -top-1 -bottom-1 w-0.5 rounded-full bg-band-ink" style={{ left: `${(budget / scale) * 100}%` }} aria-hidden />
      )}
    </div>
  );
}
