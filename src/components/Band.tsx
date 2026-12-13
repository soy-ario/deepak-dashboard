import Link from "next/link";
import { ChevronLeft, Plus } from "lucide-react";

/** The bottle-green programme cover that tops every screen. */
export function Band({ children, back }: { children?: React.ReactNode; back?: boolean }) {
  return (
    <header className="bg-band text-band-ink">
      <div className="mx-auto max-w-3xl px-5 pt-5 pb-6 sm:px-8 sm:pt-7">
        <div className="flex min-h-11 items-center justify-between gap-3">
          {back ? (
            <Link href="/" className="-ml-2 inline-flex min-h-11 items-center gap-1 rounded-lg pr-3 pl-1 text-[15px] font-medium text-band-muted hover:text-band-ink">
              <ChevronLeft size={20} strokeWidth={2} aria-hidden />
              Dashboard
            </Link>
          ) : (
            <h1 className="text-xl font-semibold tracking-[-0.01em]">Dashboard</h1>
          )}
          {!back && (
            <Link
              href="/new"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-call px-4 text-[15px] font-semibold text-call-ink hover:brightness-95 active:scale-[0.98]"
            >
              <Plus size={18} strokeWidth={2.25} aria-hidden />
              New video
            </Link>
          )}
        </div>
        {children}
      </div>
    </header>
  );
}
