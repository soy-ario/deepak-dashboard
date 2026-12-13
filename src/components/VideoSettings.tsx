"use client";

import { useState, useTransition } from "react";
import { deleteProject, renameProject } from "@/app/actions";
import { btn, input } from "./ui";

export function VideoSettings({ id, title }: { id: string; title: string }) {
  const [value, setValue] = useState(title);
  const [pending, start] = useTransition();
  return (
    <details className="mt-10 text-[15px]">
      <summary className={`${btn.text} inline-flex cursor-pointer items-center`}>Rename or delete this video</summary>
      <div className="mt-3 flex flex-col gap-4 rounded-lg border border-rule p-4">
        <form
          className="flex flex-col gap-2 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault();
            start(() => renameProject(id, value));
          }}
        >
          <label htmlFor="rename" className="sr-only">Video name</label>
          <input id="rename" value={value} onChange={(e) => setValue(e.target.value)} className={input} />
          <button className={`${btn.base} ${btn.quiet} shrink-0`} disabled={pending || !value.trim() || value === title}>
            Rename
          </button>
        </form>
        <div>
          <button className={`${btn.base} min-h-11 border border-alert px-4 text-[15px] text-alert hover:bg-alert hover:text-paper`} disabled={pending} onClick={() => start(() => deleteProject(id))}>
            Delete video
          </button>
          <p className="mt-2 text-[13px] text-muted">Removes the video, its links and its Drive folder.</p>
        </div>
      </div>
    </details>
  );
}
