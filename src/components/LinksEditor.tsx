"use client";

import { useState, useTransition } from "react";
import { ExternalLink, X } from "lucide-react";
import { addLink, publish, removeLink, setLinkNumbers, toggleLinkKind } from "@/app/actions";
import { ago, compact } from "@/lib/format";
import type { Link } from "@/lib/types";
import { btn, input } from "./ui";

const PLATFORM = { youtube: "YouTube", instagram: "Instagram", facebook: "Facebook" };

export function LinksEditor({ id, links, published }: { id: string; links: Link[]; published: boolean }) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();

  return (
    <div>
      {links.length > 0 && (
        <ul className="mb-5 flex flex-col gap-3">
          {links.map((l) => (
            <LinkRow key={l.id} link={l} projectId={id} published={published} />
          ))}
        </ul>
      )}

      <form
        className="flex flex-col gap-2 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault();
          start(async () => {
            const r = await addLink(id, url);
            setError(r?.error);
            if (!r?.error) setUrl("");
          });
        }}
      >
        <label htmlFor="link" className="sr-only">Published link</label>
        <input
          id="link"
          type="url"
          inputMode="url"
          required
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder={links.length ? "Add another link (shorts too)" : "Paste the YouTube, Instagram or Facebook link"}
          className={input}
        />
        <button className={`${btn.base} ${btn.quiet} shrink-0`} disabled={pending}>
          {pending ? "Adding…" : "Add link"}
        </button>
      </form>
      {error && <p className="mt-2 text-sm text-alert">{error}</p>}

      {!published && (
        <>
          <button
            className={`${btn.base} ${btn.call} mt-5 w-full sm:w-auto`}
            disabled={pending || links.length === 0}
            onClick={() =>
              start(async () => {
                const r = await publish(id);
                setError(r?.error);
              })
            }
          >
            Mark as published
          </button>
          <p className="mt-2 text-[13px] text-muted">
            {links.length === 0
              ? "Add the published links first."
              : "Publishing removes the script, intro, outro and voice files from Drive. The final video stays 3 more days."}
          </p>
        </>
      )}
    </div>
  );
}

function LinkRow({ link: l, projectId, published }: { link: Link; projectId: string; published: boolean }) {
  const [pending, start] = useTransition();
  const [editing, setEditing] = useState(false);
  const manual = l.platform !== "youtube";
  const [n, setN] = useState({ views: l.views ?? "", likes: l.likes ?? "", comments: l.comments ?? "" });

  return (
    <li className="rounded-lg border border-rule bg-surface px-4 py-3">
      <div className="flex items-center gap-2">
        <a href={l.url} target="_blank" rel="noreferrer" className="inline-flex min-h-8 items-center gap-1.5 font-semibold hover:underline">
          {PLATFORM[l.platform]}
          <ExternalLink size={14} aria-hidden />
        </a>
        <button
          title="Switch between long video and short"
          className="rounded-md border border-rule px-2 py-0.5 text-[13px] text-muted hover:text-ink"
          disabled={pending}
          onClick={() => start(() => toggleLinkKind(l.id, projectId))}
        >
          {l.kind === "short" ? "Short" : "Long video"}
        </button>
        <span className="flex-1" />
        <button
          aria-label={`Remove ${PLATFORM[l.platform]} link`}
          className="-mr-2 inline-flex size-10 items-center justify-center rounded-lg text-muted hover:bg-paper hover:text-alert"
          disabled={pending}
          onClick={() => start(() => removeLink(l.id, projectId))}
        >
          <X size={18} aria-hidden />
        </button>
      </div>

      {published && !editing && (
        <div className="mt-1 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-[15px]">
          <span><b className="font-semibold">{compact(l.views)}</b> <span className="text-muted">views</span></span>
          <span><b className="font-semibold">{compact(l.likes)}</b> <span className="text-muted">likes</span></span>
          <span><b className="font-semibold">{compact(l.comments)}</b> <span className="text-muted">comments</span></span>
          <span className="text-[13px] text-muted">
            {manual ? (
              <button className="underline underline-offset-4 hover:text-ink" onClick={() => setEditing(true)}>
                {l.updated_at ? `Typed in ${ago(l.updated_at)} · update` : "Type in numbers"}
              </button>
            ) : (
              <>auto · {ago(l.updated_at)}</>
            )}
          </span>
        </div>
      )}

      {published && editing && (
        <form
          className="mt-2 grid grid-cols-3 gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const num = (v: string | number) => (v === "" ? null : Math.max(0, Math.round(Number(v))));
            start(async () => {
              await setLinkNumbers(l.id, projectId, { views: num(n.views), likes: num(n.likes), comments: num(n.comments) });
              setEditing(false);
            });
          }}
        >
          {(["views", "likes", "comments"] as const).map((k) => (
            <label key={k} className="text-[13px] text-muted">
              {k}
              <input
                type="number"
                inputMode="numeric"
                min={0}
                value={n[k]}
                onChange={(e) => setN({ ...n, [k]: e.target.value })}
                className={`${input} mt-1 px-2.5`}
              />
            </label>
          ))}
          <div className="col-span-3 flex gap-2">
            <button className={`${btn.base} ${btn.primary}`} disabled={pending}>Save numbers</button>
            <button type="button" className={btn.text} onClick={() => setEditing(false)}>Cancel</button>
          </div>
        </form>
      )}
    </li>
  );
}
