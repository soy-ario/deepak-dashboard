import "server-only";
import { getSetting, setSetting } from "./db";

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const API = "https://www.googleapis.com/drive/v3";
const UPLOAD = "https://www.googleapis.com/upload/drive/v3";
export const DRIVE_SCOPE = "https://www.googleapis.com/auth/drive.file";

export class DriveNotConnected extends Error {
  constructor() {
    super("Google Drive is not connected");
  }
}

export function redirectUri(origin: string) {
  return `${origin}/api/google/callback`;
}

export function authUrl(origin: string) {
  const p = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: redirectUri(origin),
    response_type: "code",
    scope: DRIVE_SCOPE,
    access_type: "offline",
    prompt: "consent",
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${p}`;
}

export async function exchangeCode(code: string, origin: string) {
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: redirectUri(origin),
      grant_type: "authorization_code",
    }),
  });
  const json = await res.json();
  if (!res.ok || !json.refresh_token) throw new Error(`Google sign-in failed: ${JSON.stringify(json)}`);
  await setSetting("google_refresh_token", json.refresh_token);
}

let cached: { token: string; expires: number } | null = null;

export async function driveConnected() {
  return !!(await getSetting("google_refresh_token"));
}

async function accessToken(): Promise<string> {
  if (cached && cached.expires > Date.now() + 60_000) return cached.token;
  const refresh = await getSetting("google_refresh_token");
  if (!refresh) throw new DriveNotConnected();
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    signal: AbortSignal.timeout(15_000),
    body: new URLSearchParams({
      refresh_token: refresh,
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      grant_type: "refresh_token",
    }),
  });
  const json = await res.json();
  if (!res.ok) {
    if (json.error === "invalid_grant") throw new DriveNotConnected();
    throw new Error(`Google token refresh failed: ${JSON.stringify(json)}`);
  }
  cached = { token: json.access_token, expires: Date.now() + json.expires_in * 1000 };
  return cached.token;
}

async function drive(path: string, init: RequestInit = {}, base = API) {
  const token = await accessToken();
  return fetch(`${base}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, ...(init.headers ?? {}) },
    cache: "no-store",
    signal: init.signal ?? AbortSignal.timeout(25_000),
  });
}

export async function createFolder(name: string, parent?: string): Promise<string> {
  const res = await drive("/files?fields=id", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name,
      mimeType: "application/vnd.google-apps.folder",
      ...(parent ? { parents: [parent] } : {}),
    }),
  });
  if (!res.ok) throw new Error(`Drive folder create failed: ${res.status} ${await res.text()}`);
  return (await res.json()).id;
}

async function folderExists(id: string) {
  const res = await drive(`/files/${id}?fields=id,trashed`);
  if (!res.ok) return false;
  return !(await res.json()).trashed;
}

/** The app's own top folder, "Dashboard", in the connected Drive. */
export async function rootFolder(): Promise<string> {
  const existing = await getSetting("drive_root_id");
  if (existing && (await folderExists(existing))) return existing;
  const id = await createFolder("Dashboard");
  await setSetting("drive_root_id", id);
  return id;
}

/** Starts a resumable upload the browser finishes itself, so big files skip our server. */
export async function startResumableUpload(opts: {
  name: string;
  mimeType: string;
  size: number;
  parent: string;
  origin: string;
}): Promise<string> {
  const res = await drive(
    "/files?uploadType=resumable&fields=id,name",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=UTF-8",
        "X-Upload-Content-Type": opts.mimeType || "application/octet-stream",
        "X-Upload-Content-Length": String(opts.size),
        Origin: opts.origin,
      },
      body: JSON.stringify({ name: opts.name, parents: [opts.parent] }),
    },
    UPLOAD,
  );
  const location = res.headers.get("location");
  if (!res.ok || !location) throw new Error(`Drive upload start failed: ${res.status} ${await res.text()}`);
  return location;
}

export async function uploadText(name: string, text: string, parent: string): Promise<string> {
  const boundary = "dashboard" + Math.random().toString(36).slice(2);
  const body =
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n` +
    JSON.stringify({ name, parents: [parent], mimeType: "text/plain" }) +
    `\r\n--${boundary}\r\nContent-Type: text/plain; charset=UTF-8\r\n\r\n${text}\r\n--${boundary}--`;
  const res = await drive(
    "/files?uploadType=multipart&fields=id",
    { method: "POST", headers: { "Content-Type": `multipart/related; boundary=${boundary}` }, body },
    UPLOAD,
  );
  if (!res.ok) throw new Error(`Drive text upload failed: ${res.status} ${await res.text()}`);
  return (await res.json()).id;
}

/** Deletes a file or folder; a file that's already gone counts as deleted. */
export async function deleteFile(id: string | null | undefined) {
  if (!id) return;
  const res = await drive(`/files/${id}`, { method: "DELETE" });
  if (!res.ok && res.status !== 404) throw new Error(`Drive delete failed: ${res.status} ${await res.text()}`);
}

/** Reads (part of) a file. Drive occasionally stalls or briefly 404s, so try twice, 10 s each. */
export async function fileStream(id: string, range: string | null) {
  const headers = { "Accept-Encoding": "identity", ...(range ? { Range: range } : {}) };
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await drive(`/files/${id}?alt=media`, { headers, signal: AbortSignal.timeout(10_000) });
      if (res.ok || attempt === 2 || (res.status !== 404 && res.status < 500)) return res;
    } catch (e) {
      if (attempt === 2) throw e;
    }
    await new Promise((r) => setTimeout(r, 800));
  }
}
