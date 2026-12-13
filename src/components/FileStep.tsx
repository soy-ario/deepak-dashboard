"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Upload } from "lucide-react";
import { clock } from "@/lib/format";
import type { FileKind } from "@/lib/types";
import { btn } from "./ui";
import { VoicePlayer } from "./VoicePlayer";

const LABEL: Record<FileKind, string> = { intro: "intro", outro: "outro", voice: "voice", final: "final video" };

function audioLength(file: File): Promise<number | undefined> {
  return new Promise((resolve) => {
    const el = document.createElement("audio");
    const url = URL.createObjectURL(file);
    el.preload = "metadata";
    el.onloadedmetadata = () => (URL.revokeObjectURL(url), resolve(Number.isFinite(el.duration) ? el.duration : undefined));
    el.onerror = () => (URL.revokeObjectURL(url), resolve(undefined));
    el.src = url;
  });
}

/**
 * Sends the file straight from the browser to Google Drive, with progress. If Google's final
 * reply doesn't arrive within 20 s of the last byte, ask Drive whether the upload finished.
 */
function putToDrive(url: string, file: File, onProgress: (f: number) => void): Promise<{ id: string }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    let watchdog: ReturnType<typeof setTimeout> | undefined;
    let settled = false;
    const finish = (fn: () => void) => {
      if (settled) return;
      settled = true;
      clearTimeout(watchdog);
      fn();
    };
    xhr.open("PUT", url);
    xhr.upload.onprogress = (e) => {
      if (!e.lengthComputable) return;
      onProgress(e.loaded / e.total);
      if (e.loaded === e.total && !watchdog) {
        watchdog = setTimeout(async () => {
          xhr.abort();
          try {
            const done = await uploadStatus(url, file.size);
            finish(() => resolve(done));
          } catch (err) {
            finish(() => reject(err));
          }
        }, 20_000);
      }
    };
    xhr.onload = () =>
      finish(() => {
        if (xhr.status === 200 || xhr.status === 201) {
          try {
            resolve(JSON.parse(xhr.responseText));
          } catch {
            reject(new Error("Drive sent an unexpected reply."));
          }
        } else reject(new Error(`Upload failed (${xhr.status}).`));
      });
    xhr.onerror = () => finish(() => reject(new Error("Upload interrupted. Check your connection and try again.")));
    xhr.send(file);
  });
}

/** Asks a resumable upload session whether all bytes arrived, and returns the file if so. */
async function uploadStatus(url: string, size: number): Promise<{ id: string }> {
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(url, { method: "PUT", headers: { "Content-Range": `bytes */${size}` } });
    if (res.ok) return res.json();
    await new Promise((r) => setTimeout(r, 3000));
  }
  throw new Error("Drive didn’t confirm the upload. Try again.");
}

/** Records the uploaded file; retries once if the reply is slow (recording twice is harmless). */
async function recordFile(body: object) {
  let last: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch("/api/attach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(20_000),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "Couldn’t save the upload.");
      return;
    } catch (e) {
      last = e;
      if (e instanceof Error && e.name !== "TimeoutError" && e.name !== "TypeError") break;
    }
  }
  throw last instanceof Error && last.name === "TimeoutError" ? new Error("Saving took too long. Try again.") : last;
}

export function FileStep({
  id,
  kind,
  fileId,
  fileName,
  removed,
  seconds,
  keepUntil,
}: {
  id: string;
  kind: FileKind;
  fileId: string | null;
  fileName: string | null;
  removed: boolean;
  seconds?: number | null;
  keepUntil?: string | null;
}) {
  const router = useRouter();
  const ref = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string>();
  const audio = kind === "voice";

  async function upload(file: File) {
    setError(undefined);
    setProgress(0);
    try {
      const secs = audio ? await audioLength(file) : undefined;
      if (audio && !secs) throw new Error("Couldn’t read this audio file’s length. Try an MP3 or WAV.");
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId: id, kind, name: file.name, mimeType: file.type, size: file.size }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Couldn’t start the upload.");
      const drive = await putToDrive(json.uploadUrl, file, setProgress);
      await recordFile({ projectId: id, kind, fileId: drive.id, name: file.name, seconds: secs });
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setProgress(null);
    }
  }

  const picker = (
    <input
      ref={ref}
      type="file"
      accept={audio ? "audio/*" : "video/*"}
      className="hidden"
      onChange={(e) => {
        const f = e.target.files?.[0];
        if (f) upload(f);
        e.target.value = "";
      }}
    />
  );

  if (progress !== null) {
    return (
      <div aria-live="polite">
        <p className="flex justify-between text-[15px] font-semibold">
          <span>Uploading {LABEL[kind]}…</span>
          <span>{Math.round(progress * 100)}%</span>
        </p>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-rule">
          <div className="h-full rounded-full bg-band transition-[width] duration-200" style={{ width: `${progress * 100}%` }} />
        </div>
        <p className="mt-2 text-[13px] text-muted">Keep this page open until it finishes.</p>
      </div>
    );
  }

  if (fileId && removed) {
    return (
      <p className="text-[15px] text-muted">
        {fileName ?? `The ${LABEL[kind]}`} was removed from Drive after publishing.
        {seconds ? <> Voice length: {clock(seconds)}.</> : null}
      </p>
    );
  }

  return (
    <div>
      {picker}
      {fileId ? (
        <>
          {audio ? (
            <VoicePlayer key={fileId} src={`/api/files/${fileId}`} seconds={seconds ?? null} />
          ) : (
            <video controls playsInline preload="metadata" src={`/api/files/${fileId}`} className="aspect-video w-full rounded-lg bg-black" />
          )}
          <p className="mt-2 flex flex-wrap items-center gap-x-3 text-[13px] text-muted">
            <span className="min-w-0 truncate">
              {fileName}
              {keepUntil ? <> · kept until {keepUntil}</> : null}
            </span>
            <button className={btn.text} onClick={() => ref.current?.click()}>
              Replace
            </button>
          </p>
        </>
      ) : (
        <button className={`${btn.base} ${btn.primary}`} onClick={() => ref.current?.click()}>
          <Upload size={18} aria-hidden /> Upload {LABEL[kind]}
        </button>
      )}
      {audio && !fileId && <p className="mt-2 text-[13px] text-muted">Upload the full narration. Its length counts toward the 100 monthly minutes.</p>}
      {error && <p className="mt-2 text-sm text-alert">{error}</p>}
    </div>
  );
}
