"use client";

import { useState, useTransition } from "react";
import { ExternalLink } from "lucide-react";
import { setReference } from "@/app/actions";
import { btn, input } from "./ui";

export function ReferenceForm({ id, url }: { id: string; url: string | null }) {
  const [editing, setEditing] = useState(!url);
  const [value, setValue] = useState(url ?? "");
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();

  if (!editing && url) {
    return (
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <a href={url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 max-w-full items-center gap-1.5 font-semibold underline">
          <span className="truncate">Watch the reference video</span>
          <ExternalLink size={16} aria-hidden className="shrink-0" />
        </a>
        <button className={btn.text} onClick={() => setEditing(true)}>
          Change link
        </button>
      </div>
    );
  }
  return (
    <>
    <form
      className="flex flex-col gap-2 sm:flex-row"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await setReference(id, value);
          setError(r?.error);
          if (!r?.error && value.trim()) setEditing(false);
        });
      }}
    >
      <label className="sr-only" htmlFor="ref">Reference video link</label>
      <input id="ref" type="url" inputMode="url" required placeholder="Paste the reference video link" value={value} onChange={(e) => setValue(e.target.value)} className={input} />
      <button className={`${btn.base} ${btn.primary} shrink-0`} disabled={pending}>
        {pending ? "Saving…" : "Save"}
      </button>
    </form>
    {error && <p className="mt-2 text-sm text-alert">{error}</p>}
    </>
  );
}
