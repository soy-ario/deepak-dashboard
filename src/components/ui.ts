// One button vocabulary for the whole app.
export const btn = {
  base: "inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-[background-color,opacity,transform] duration-150 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none",
  call: "bg-call text-call-ink hover:brightness-95 min-h-12 px-5 text-[15px]",
  primary: "bg-band text-band-ink hover:opacity-90 min-h-11 px-4 text-[15px]",
  quiet: "border border-rule bg-surface text-ink hover:bg-paper min-h-11 px-4 text-[15px]",
  text: "text-muted hover:text-ink underline-offset-4 hover:underline min-h-11 px-1 text-sm font-medium",
};
export const input =
  "w-full rounded-lg border border-rule bg-surface px-3.5 min-h-12 text-[16px] text-ink placeholder:text-muted focus:outline-none focus:border-ink";
