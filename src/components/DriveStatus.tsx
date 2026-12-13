import { CheckCircle2 } from "lucide-react";

export function DriveStatus({ connected }: { connected: boolean }) {
  return connected ? (
    <p className="inline-flex items-center gap-1.5">
      <CheckCircle2 size={14} aria-hidden className="text-ok" /> Google Drive connected
    </p>
  ) : (
    <p>
      Files can’t be uploaded until Google Drive is connected.{" "}
      {/* Plain link: this is a full-page redirect to Google, not an in-app route. */}
      <a href="/api/google/connect" className="font-semibold text-ink underline">
        Connect Google Drive
      </a>
    </p>
  );
}
