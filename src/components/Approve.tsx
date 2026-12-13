"use client";

import { useTransition } from "react";
import { CheckCircle2 } from "lucide-react";
import { setApproval } from "@/app/actions";
import { btn } from "./ui";

/** The one big "yes" for the client. Approving never blocks the next step. */
export function Approve({ id, what, approvedAt, label }: { id: string; what: "script" | "voice" | "final"; approvedAt: Date | null; label: string }) {
  const [pending, start] = useTransition();
  if (approvedAt) {
    return (
      <p className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px]">
        <span className="inline-flex items-center gap-1.5 font-semibold text-ok">
          <CheckCircle2 size={18} aria-hidden /> Approved
        </span>
        <span className="text-muted">
          {new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }).format(new Date(approvedAt))}
        </span>
        <button className={btn.text} disabled={pending} onClick={() => start(() => setApproval(id, what, false))}>
          Undo
        </button>
      </p>
    );
  }
  return (
    <button
      className={`${btn.base} ${btn.call} mt-5 w-full sm:w-auto`}
      disabled={pending}
      onClick={() => start(() => setApproval(id, what, true))}
    >
      <CheckCircle2 size={20} aria-hidden />
      {pending ? "Approving…" : label}
    </button>
  );
}
