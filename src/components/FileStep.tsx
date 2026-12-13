"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Upload } from "lucide-react";
import { attachFile } from "@/app/actions";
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

/** Sends the file straight from the browser to Google Drive, with progress. */
function putToDrive(url: string, file: File, onProgress: (f: number) => void): Promise<{ id: string }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    xhr.onload = () => {
      if (xhr.status === 200 || xhr.status === 201) {
        try {
          resolve(JSON.parse(xhr.responseText));
        } catch {
          reject(new Error("Drive sent an unexpected reply."));
        }
      } else reject(new Error(`Upload failed (${xhr.status}).`));
    };
    xhr.onerror = () => reject(new Error("Upload interrupted. Check your connection and try again."));
    xhr.send(file);
  });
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
      const r = await attachFile(id, kind, drive.id, file.name, secs);
      if (r?.error) throw new Error(r.error);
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
            <VoicePlayer src={`/api/files/${fileId}`} seconds={seconds ?? null} />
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
