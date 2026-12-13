export type Platform = "youtube" | "instagram" | "facebook";

export function detectPlatform(url: string): Platform | null {
  let host: string;
  try {
    host = new URL(url.trim()).hostname.replace(/^www\.|^m\./, "");
  } catch {
    return null;
  }
  if (host === "youtube.com" || host === "youtu.be" || host === "music.youtube.com") return "youtube";
  if (host === "instagram.com") return "instagram";
  if (host === "facebook.com" || host === "fb.watch" || host === "fb.com") return "facebook";
  return null;
}

/** Shorts and reels count as short clips; everything else is the long video. */
export function detectKind(url: string): "long" | "short" {
  return /\/(shorts|reels?)\//i.test(url) ? "short" : "long";
}

export function youtubeId(url: string): string | null {
  let u: URL;
  try {
    u = new URL(url.trim());
  } catch {
    return null;
  }
  const host = u.hostname.replace(/^www\.|^m\./, "");
  let id: string | null = null;
  if (host === "youtu.be") id = u.pathname.slice(1).split("/")[0];
  else if (host.endsWith("youtube.com")) {
    id = u.searchParams.get("v");
    if (!id) {
      const m = u.pathname.match(/^\/(shorts|live|embed|v)\/([^/?#]+)/);
      if (m) id = m[2];
    }
  }
  return id && /^[\w-]{11}$/.test(id) ? id : null;
}

export type YtStats = { views: number; likes: number | null; comments: number | null };

export async function fetchYoutubeStats(ids: string[], apiKey: string): Promise<Map<string, YtStats>> {
  const out = new Map<string, YtStats>();
  for (let i = 0; i < ids.length; i += 50) {
    const batch = ids.slice(i, i + 50);
    const res = await fetch(
      `https://www.googleapis.com/youtube/v3/videos?part=statistics&id=${batch.join(",")}&key=${apiKey}`,
      { cache: "no-store", signal: AbortSignal.timeout(20_000) },
    );
    if (!res.ok) throw new Error(`YouTube API ${res.status}: ${await res.text()}`);
    const json = (await res.json()) as { items?: { id: string; statistics: Record<string, string> }[] };
    for (const item of json.items ?? []) {
      const s = item.statistics;
      out.set(item.id, {
        views: Number(s.viewCount ?? 0),
        likes: s.likeCount != null ? Number(s.likeCount) : null,
        comments: s.commentCount != null ? Number(s.commentCount) : null,
      });
    }
  }
  return out;
}
