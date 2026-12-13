import Link from "next/link";

/** Shared column grid for the published list's numbers on wider screens. */
export const COLS = "hidden sm:grid grid-cols-[repeat(4,5.5rem)] text-right shrink-0";

/** One line of the running order: title, dot leader, what sits at the right edge. */
export function RunRow({
  href,
  title,
  right,
  sub,
  cols,
  subWide,
}: {
  href: string;
  title: string;
  right: React.ReactNode;
  sub?: React.ReactNode;
  /** On wider screens these tabular columns replace `right`. */
  cols?: React.ReactNode[];
  /** On wider screens this replaces `sub` (the columns already carry the numbers). */
  subWide?: React.ReactNode;
}) {
  return (
    <li className="border-b border-rule">
      <Link href={href} className="group block py-4 hover:bg-surface/60 sm:-mx-3 sm:rounded-lg sm:px-3">
        <span className="flex items-baseline gap-2">
          <span className="min-w-0 truncate text-[17px] font-semibold group-hover:underline">{title}</span>
          <span className="leader" aria-hidden />
          <span className={`shrink-0 text-[15px] ${cols ? "sm:hidden" : ""}`}>{right}</span>
          {cols && (
            <span className={`${COLS} text-[15px]`}>
              {cols.map((c, i) => (
                <span key={i} className={i === 0 ? "font-semibold" : ""}>{c}</span>
              ))}
            </span>
          )}
        </span>
        {sub && (
          <span className={`mt-1 block text-[13px] text-muted ${subWide ? "sm:hidden" : ""}`}>{sub}</span>
        )}
        {subWide && <span className="mt-1 hidden text-[13px] text-muted sm:block">{subWide}</span>}
      </Link>
    </li>
  );
}

export function CallChip({ children }: { children: React.ReactNode }) {
  return <span className="rounded-md bg-call px-2 py-0.5 font-semibold text-call-ink">{children}</span>;
}
