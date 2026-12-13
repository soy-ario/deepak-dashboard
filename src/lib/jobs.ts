import "server-only";
import { sql } from "./db";
import { deleteFile, DriveNotConnected } from "./google";
import { fetchYoutubeStats, youtubeId } from "./youtube";
import type { Project } from "./types";

export const FINAL_KEEP_DAYS = 3;

/** Pull fresh YouTube numbers for every YouTube link. */
export async function refreshYoutube(): Promise<number> {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) return 0;
  const links = await sql<{ id: string; url: string }[]>`select id, url from links where platform = 'youtube'`;
  const byVideo = new Map<string, string[]>();
  for (const l of links) {
    const vid = youtubeId(l.url);
    if (vid) byVideo.set(vid, [...(byVideo.get(vid) ?? []), l.id]);
  }
  if (!byVideo.size) return 0;
  const stats = await fetchYoutubeStats([...byVideo.keys()], key);
  let n = 0;
  for (const [vid, s] of stats) {
    for (const linkId of byVideo.get(vid) ?? []) {
      await sql`update links set views = ${s.views}, likes = ${s.likes}, comments = ${s.comments},
                updated_at = now() where id = ${linkId}`;
      n++;
    }
  }
  return n;
}

/**
 * After publishing: script, intro, outro and voice files go right away;
 * the final video stays FINAL_KEEP_DAYS days, then it and the folder go.
 * The script text stays in the database.
 */
export async function cleanupDrive(): Promise<number> {
  const due = await sql<Project[]>`
    select * from projects where published_at is not null
      and (assets_deleted_at is null
           or (final_deleted_at is null and published_at < now() - make_interval(days => ${FINAL_KEEP_DAYS})))`;
  let n = 0;
  try {
    for (const p of due) {
      if (!p.assets_deleted_at) {
        for (const id of [p.script_file_id, p.intro_file_id, p.outro_file_id, p.voice_file_id]) await deleteFile(id);
        await sql`update projects set assets_deleted_at = now() where id = ${p.id}`;
        n++;
      }
      if (!p.final_deleted_at && p.published_at!.getTime() < Date.now() - FINAL_KEEP_DAYS * 86_400_000) {
        await deleteFile(p.final_file_id);
        await deleteFile(p.drive_folder_id);
        await sql`update projects set final_deleted_at = now() where id = ${p.id}`;
        n++;
      }
    }
  } catch (e) {
    if (!(e instanceof DriveNotConnected)) throw e;
  }
  return n;
}
