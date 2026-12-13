"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { clock } from "@/lib/format";

/** A big play button and a running-time bar, so listening is one obvious tap. */
export function VoicePlayer({ src, seconds }: { src: string; seconds: number | null }) {
  const ref = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [duration, setDuration] = useState(seconds ?? 0);

  useEffect(() => {
    const a = ref.current!;
    const on = (e: string, f: () => void) => (a.addEventListener(e, f), () => a.removeEventListener(e, f));
    const offs = [
      on("timeupdate", () => setTime(a.currentTime)),
      on("play", () => setPlaying(true)),
      on("pause", () => setPlaying(false)),
      on("ended", () => setPlaying(false)),
      on("waiting", () => setLoading(true)),
      on("playing", () => setLoading(false)),
      on("loadedmetadata", () => Number.isFinite(a.duration) && setDuration(a.duration)),
      on("error", () => (setFailed(true), setLoading(false))),
    ];
    return () => offs.forEach((f) => f());
  }, []);

  const pct = duration ? Math.min(100, (time / duration) * 100) : 0;

  return (
    <div className="flex items-center gap-4 rounded-xl border border-rule bg-surface p-3 pr-4">
      <audio ref={ref} src={src} preload="none" />
      <button
        aria-label={playing ? "Pause voice" : "Play voice"}
        onClick={() => {
          const a = ref.current!;
          setFailed(false);
          if (a.paused) {
            setLoading(true);
            a.play().catch(() => (setFailed(true), setLoading(false)));
          } else a.pause();
        }}
        className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-band text-band-ink transition-transform duration-150 hover:opacity-90 active:scale-95"
      >
        {playing ? <Pause size={22} fill="currentColor" aria-hidden /> : <Play size={22} fill="currentColor" className="ml-0.5" aria-hidden />}
      </button>
      <div className="min-w-0 flex-1">
        <div className="relative h-2.5 rounded-[2px] bg-rule">
          <div className="absolute inset-y-0 left-0 rounded-[2px] bg-band" style={{ width: `${pct}%` }} />
          <input
            type="range"
            aria-label="Position in voice"
            min={0}
            max={duration || 0}
            step={0.1}
            value={time}
            onChange={(e) => {
              const v = Number(e.target.value);
              ref.current!.currentTime = v;
              setTime(v);
            }}
            className="absolute -inset-y-3 inset-x-0 w-full cursor-pointer opacity-0"
          />
        </div>
        <p className="mt-2 flex justify-between text-[13px] text-muted">
          <span>{failed ? <span className="text-alert">Couldn’t play. Tap to try again.</span> : loading ? "Loading…" : clock(time)}</span>
          <span>{duration ? clock(duration) : "–"}</span>
        </p>
      </div>
    </div>
  );
}
