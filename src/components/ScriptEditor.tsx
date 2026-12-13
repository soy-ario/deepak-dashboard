"use client";

import { useRef, useState, useTransition } from "react";
import { FileText } from "lucide-react";
import { saveScript } from "@/app/actions";
import { btn } from "./ui";

export function ScriptEditor({ id, text }: { id: string; text: string | null }) {
  const [editing, setEditing] = useState(!text);
  const [value, setValue] = useState(text ?? "");
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);
  const words = (text ?? "").trim().split(/\s+/).filter(Boolean).length;

  if (!editing && text) {
    return (
      <div>
        <p className="text-[13px] text-muted">
          {words.toLocaleString()} words · about {Math.max(1, Math.round(words / 150))} min read aloud
        </p>
        <div className={`relative mt-2 rounded-lg border border-rule bg-surface px-4 py-3 text-[15px] leading-relaxed whitespace-pre-wrap ${open ? "" : "max-h-44 overflow-hidden"}`}>
          {text}
          {!open && <span className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-linear-to-t from-surface" />}
        </div>
        <div className="mt-1 flex gap-4">
          <button className={btn.text} onClick={() => setOpen(!open)}>
            {open ? "Show less" : "Read full script"}
          </button>
          <button className={btn.text} onClick={() => setEditing(true)}>
            Edit
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await saveScript(id, value);
          setError(r?.error);
          if (!r?.error && value.trim()) setEditing(false);
        });
      }}
    >
      <label className="sr-only" htmlFor="script">Script</label>
      <textarea
        id="script"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Paste the script here"
        rows={10}
        className="w-full rounded-lg border border-rule bg-surface px-3.5 py-3 text-[16px] leading-relaxed text-ink placeholder:text-muted focus:border-ink focus:outline-none"
      />
      {error && <p className="mt-1 text-sm text-alert">{error}</p>}
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button className={`${btn.base} ${btn.primary}`} disabled={pending || !value.trim()}>
          {pending ? "Saving…" : "Save script"}
        </button>
        <button type="button" className={`${btn.base} ${btn.quiet}`} onClick={() => fileRef.current?.click()}>
          <FileText size={18} aria-hidden /> Load a .txt file
        </button>
        {text && (
          <button type="button" className={btn.text} onClick={() => (setValue(text), setEditing(false))}>
            Cancel
          </button>
        )}
        <input
          ref={fileRef}
          type="file"
          accept=".txt,text/plain"
          className="hidden"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (f) setValue(await f.text());
            e.target.value = "";
          }}
        />
      </div>
      {text && <p className="mt-2 text-[13px] text-muted">Saving changes asks for approval again.</p>}
    </form>
  );
}
