"use client";

import { useActionState } from "react";
import { createProject } from "@/app/actions";
import { btn, input } from "./ui";

export function NewVideoForm() {
  const [state, action, pending] = useActionState(createProject, undefined);
  return (
    <form action={action} className="flex max-w-md flex-col gap-3">
      <label htmlFor="title" className="text-[15px] font-semibold">
        Which book is this video about?
      </label>
      <input id="title" name="title" autoFocus required placeholder="e.g. Ikigai" className={input} autoComplete="off" />
      {state?.error && <p className="text-sm text-alert">{state.error}</p>}
      <button type="submit" disabled={pending} className={`${btn.base} ${btn.primary} mt-1`}>
        {pending ? "Starting…" : "Start video"}
      </button>
    </form>
  );
}
