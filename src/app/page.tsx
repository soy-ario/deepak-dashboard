import { Band } from "@/components/Band";
import { MinutesBar, type Segment } from "@/components/MinutesBar";
import { CallChip, COLS, RunRow } from "@/components/RunRow";
import { DriveStatus } from "@/components/DriveStatus";
import { MONTHLY_MINUTES, periodFor, periodLabel, resetLabel } from "@/lib/billing";
import { getLinks, getProjects } from "@/lib/db";
import { ago, clock, compact, minutes, shortDate } from "@/lib/format";
import { driveConnected } from "@/lib/google";
import { doneCount, getSteps, nextStep } from "@/lib/steps";

export const dynamic = "force-dynamic";

export default async function Home({ searchParams }: PageProps<"/">) {
  const [projects, links, connected, sp] = await Promise.all([
    getProjects(),
    getLinks(),
    driveConnected().catch(() => false),
    searchParams,
  ]);
  const period = periodFor(new Date());
  const inPeriod = (d: Date | null) => !!d && d >= period.start && d < period.end;

  const published = projects.filter((p) => p.published_at);
  const inProgress = projects.filter((p) => !p.published_at);

  const segments: Segment[] = [
    ...published
      .filter((p) => inPeriod(p.published_at) && p.voice_seconds)
      .sort((a, b) => +a.published_at! - +b.published_at!)
      .map((p) => ({ id: p.id, title: p.title, seconds: p.voice_seconds! })),
    ...inProgress
      .filter((p) => p.voice_seconds)
      .map((p) => ({ id: p.id, title: `${p.title} (in progress)`, seconds: p.voice_seconds!, pending: true })),
  ];
  const usedSec = segments.filter((s) => !s.pending).reduce((a, s) => a + s.seconds, 0);
  const pendingSec = segments.filter((s) => s.pending).reduce((a, s) => a + s.seconds, 0);
  const leftSec = MONTHLY_MINUTES * 60 - usedSec;

  const byProject = new Map<string, typeof links>();
  for (const l of links) byProject.set(l.project_id, [...(byProject.get(l.project_id) ?? []), l]);
  const sum = (k: "views" | "likes" | "comments", ls = links) => ls.reduce((a, l) => a + (l[k] ?? 0), 0);
  const lastUpdate = links.reduce<Date | null>((a, l) => (l.updated_at && (!a || l.updated_at > a) ? l.updated_at : a), null);

  return (
    <>
      <Band>
        <p className="mt-6 text-[13px] text-band-muted">Voice minutes · {periodLabel(period)}</p>
        <p className="mt-1 flex items-baseline gap-2">
          <span className="text-[44px] leading-none font-semibold tracking-[-0.03em]">{minutes(usedSec)}</span>
          <span className="text-base text-band-muted">of {MONTHLY_MINUTES} min</span>
        </p>
        <MinutesBar segments={segments} />
        <p className="mt-2.5 flex justify-between gap-4 text-[13px] text-band-muted">
          <span>
            {minutes(usedSec)} published
            {pendingSec > 0 && <> · {minutes(pendingSec)} in progress</>}
          </span>
          {leftSec >= 0 ? (
            <span>
              {minutes(leftSec)} left · resets {resetLabel(period)}
            </span>
          ) : (
            <span className="font-semibold text-band-over">{minutes(-leftSec)} over the plan</span>
          )}
        </p>
        <dl className="mt-5 grid grid-cols-3 border-t border-band-rule pt-4">
          {[
            ["videos live", published.length],
            ["views", sum("views")],
            ["likes", sum("likes")],
          ].map(([label, value]) => (
            <div key={label}>
              <dd className="text-xl font-semibold">{compact(value as number)}</dd>
              <dt className="text-[13px] text-band-muted">{label}</dt>
            </div>
          ))}
        </dl>
      </Band>

      <main className="mx-auto max-w-3xl px-5 pt-3 pb-16 sm:px-8">
        {sp.drive === "connected" && <Notice>Google Drive is connected. Uploads go to the “Dashboard” folder.</Notice>}
        {sp.drive === "failed" && <Notice alert>Couldn’t connect Google Drive. Try again.</Notice>}

        {projects.length === 0 ? (
          <div className="py-14 text-center">
            <p className="text-lg font-semibold">No videos yet</p>
            <p className="mx-auto mt-1 max-w-xs text-[15px] text-muted">
              Tap “New video” to start one. Each video walks you through its steps, from reference link to published.
            </p>
          </div>
        ) : (
          <>
            {inProgress.length > 0 && (
              <section className="mt-6">
                <h2 className="text-[13px] font-semibold text-muted">In progress</h2>
                <ul className="mt-1">
                  {inProgress.map((p) => {
                    const steps = getSteps(p);
                    const next = nextStep(steps);
                    return (
                      <RunRow
                        key={p.id}
                        href={`/v/${p.id}`}
                        title={p.title}
                        right={next?.state === "review" ? <CallChip>{next.action}</CallChip> : <span className="text-muted">{next?.action}</span>}
                        sub={
                          <>
                            {doneCount(steps)} of 7
                            {p.voice_seconds ? <> · voice {clock(p.voice_seconds)}</> : null}
                          </>
                        }
                      />
                    );
                  })}
                </ul>
              </section>
            )}
            {published.length > 0 && (
              <section className="mt-8">
                <h2 className="flex items-baseline gap-2 text-[13px] font-semibold text-muted">
                  <span className="flex-1">Published</span>
                  <span className={`${COLS} font-medium`} aria-hidden>
                    <span>views</span>
                    <span>likes</span>
                    <span>comments</span>
                    <span>links</span>
                  </span>
                </h2>
                <ul className="mt-1">
                  {[...published]
                    .sort((a, b) => +b.published_at! - +a.published_at!)
                    .map((p) => {
                      const ls = byProject.get(p.id) ?? [];
                      return (
                        <RunRow
                          key={p.id}
                          href={`/v/${p.id}`}
                          title={p.title}
                          right={<span className="font-medium">{compact(sum("views", ls))} views</span>}
                          sub={
                            <>
                              {shortDate(p.published_at!)} · {compact(sum("likes", ls))} likes · {ls.length}{" "}
                              {ls.length === 1 ? "link" : "links"}
                            </>
                          }
                          cols={[compact(sum("views", ls)), compact(sum("likes", ls)), compact(sum("comments", ls)), ls.length]}
                          subWide={<>Published {shortDate(p.published_at!)}</>}
                        />
                      );
                    })}
                </ul>
              </section>
            )}
          </>
        )}

        <footer className="mt-12 flex flex-col gap-1 text-[13px] text-muted">
          {links.some((l) => l.platform === "youtube") && <p>YouTube numbers update every hour · last {ago(lastUpdate)}</p>}
          <DriveStatus connected={connected} />
        </footer>
      </main>
    </>
  );
}

function Notice({ children, alert }: { children: React.ReactNode; alert?: boolean }) {
  return (
    <p role="status" className={`rise mt-4 rounded-lg border px-4 py-3 text-[15px] ${alert ? "border-alert text-alert" : "border-rule bg-surface"}`}>
      {children}
    </p>
  );
}
