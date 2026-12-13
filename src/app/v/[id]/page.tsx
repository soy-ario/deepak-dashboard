import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { Band } from "@/components/Band";
import { CallChip } from "@/components/RunRow";
import { Approve } from "@/components/Approve";
import { FileStep } from "@/components/FileStep";
import { LinksEditor } from "@/components/LinksEditor";
import { ReferenceForm } from "@/components/ReferenceForm";
import { ScriptEditor } from "@/components/ScriptEditor";
import { VideoSettings } from "@/components/VideoSettings";
import { getLinks, getProject } from "@/lib/db";
import { clock, compact, shortDate } from "@/lib/format";
import { FINAL_KEEP_DAYS } from "@/lib/jobs";
import { doneCount, getSteps, nextStep, type Step } from "@/lib/steps";
import type { Project } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function VideoPage({ params }: PageProps<"/v/[id]">) {
  const { id } = await params;
  const [p, links] = await Promise.all([getProject(id), getLinks(id)]);
  if (!p) notFound();

  const steps = getSteps(p);
  const next = nextStep(steps);
  const total = (k: "views" | "likes" | "comments") => links.reduce((a, l) => a + (l[k] ?? 0), 0);

  return (
    <>
      <Band back>
        <h1 className="mt-5 text-[28px] leading-tight font-semibold tracking-[-0.02em] text-balance">{p.title}</h1>
        {p.published_at ? (
          <>
            <p className="mt-1 text-[15px] text-band-muted">Published {shortDate(p.published_at)}</p>
            <dl className="mt-5 grid grid-cols-3 border-t border-band-rule pt-4">
              {(["views", "likes", "comments"] as const).map((k) => (
                <div key={k}>
                  <dd className="text-xl font-semibold">{compact(total(k))}</dd>
                  <dt className="text-[13px] text-band-muted">{k}</dt>
                </div>
              ))}
            </dl>
          </>
        ) : (
          <>
            <p className="mt-1 text-[15px] text-band-muted">
              {doneCount(steps)} of 7 done{next && <> · next: {next.action.toLowerCase()}</>}
            </p>
            <div className="mt-4 flex gap-[3px]" aria-hidden>
              {steps.map((s) => (
                <span
                  key={s.key}
                  className={`h-2 flex-1 rounded-[2px] ${
                    s.state === "done" ? "bg-band-ink" : s.state === "review" ? "bg-call" : "bg-band-track"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </Band>

      <main className="mx-auto max-w-3xl px-5 pt-2 pb-16 sm:px-8">
        <ol>
          {steps.map((s, i) => (
            <StepRow key={s.key} n={i + 1} step={s} isNext={s.key === next?.key || (!next && s.key === "publish")} summary={summary(s, p, links.length)}>
              {body(s, p, links)}
            </StepRow>
          ))}
        </ol>
        <VideoSettings id={p.id} title={p.title} />
      </main>
    </>
  );
}

function StepRow({ n, step, isNext, summary, children }: { n: number; step: Step; isNext: boolean; summary: React.ReactNode; children: React.ReactNode }) {
  return (
    <li className="border-b border-rule">
      <details open={isNext} className="group">
        <summary className="flex min-h-14 cursor-pointer items-baseline gap-2 py-4 select-none">
          <span className={`w-5 shrink-0 text-[13px] ${step.state === "done" ? "text-muted" : "text-ink"}`}>{n}</span>
          <span className={`text-[17px] font-semibold ${step.state === "done" && !isNext ? "text-muted" : ""}`}>{step.name}</span>
          <span className="leader group-open:invisible" aria-hidden />
          <span className="shrink-0 text-[15px] group-open:hidden">
            {step.state === "review" ? (
              <CallChip>{step.action}</CallChip>
            ) : step.state === "done" ? (
              <span className="inline-flex items-center gap-1 text-muted">
                {summary ?? "Done"}
                <Check size={16} strokeWidth={2.5} className="text-ok" aria-label="done" />
              </span>
            ) : (
              <span className={isNext ? "font-semibold" : "text-muted"}>{step.action}</span>
            )}
          </span>
        </summary>
        <div className="rise pb-6 pl-7">{children}</div>
      </details>
    </li>
  );
}

function summary(s: Step, p: Project, linkCount: number): React.ReactNode {
  if (s.key === "voice" && p.voice_seconds) return clock(p.voice_seconds);
  if (s.key === "publish" && p.published_at) return `${linkCount} ${linkCount === 1 ? "link" : "links"}`;
  if (s.state === "done" && (s.key === "script" || s.key === "voice" || s.key === "final")) return "Approved";
  return null;
}

function body(s: Step, p: Project, links: Awaited<ReturnType<typeof getLinks>>) {
  const assetsGone = !!p.assets_deleted_at;
  const finalGoneOn = p.published_at ? new Date(p.published_at.getTime() + FINAL_KEEP_DAYS * 86_400_000) : null;
  switch (s.key) {
    case "reference":
      return <ReferenceForm id={p.id} url={p.reference_url} />;
    case "script":
      return (
        <>
          <ScriptEditor id={p.id} text={p.script_text} />
          {p.script_text && (
            <Approve id={p.id} what="script" approvedAt={p.script_approved_at} label="Script looks good, approved" />
          )}
        </>
      );
    case "intro":
    case "outro":
      return <FileStep id={p.id} kind={s.key} fileId={p[`${s.key}_file_id`]} fileName={p[`${s.key}_file_name`]} removed={assetsGone} />;
    case "voice":
      return (
        <>
          <FileStep id={p.id} kind="voice" fileId={p.voice_file_id} fileName={p.voice_file_name} removed={assetsGone} seconds={p.voice_seconds} />
          {p.voice_file_id && (
            <Approve id={p.id} what="voice" approvedAt={p.voice_approved_at} label="Sounds good, approved" />
          )}
        </>
      );
    case "final":
      return (
        <>
          <FileStep
            id={p.id}
            kind="final"
            fileId={p.final_file_id}
            fileName={p.final_file_name}
            removed={!!p.final_deleted_at}
            keepUntil={!p.final_deleted_at && finalGoneOn ? shortDate(finalGoneOn) : null}
          />
          {p.final_file_id && !p.final_deleted_at && (
            <Approve id={p.id} what="final" approvedAt={p.final_approved_at} label="Looks great, ready to publish" />
          )}
        </>
      );
    case "publish":
      return <LinksEditor id={p.id} links={links} published={!!p.published_at} />;
  }
}
