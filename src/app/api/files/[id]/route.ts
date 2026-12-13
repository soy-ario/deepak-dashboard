import { sql } from "@/lib/db";
import { fileStream } from "@/lib/google";

export const dynamic = "force-dynamic";

const CHUNK = 8 * 1024 * 1024;

/** Streams a project's Drive file to the browser's player, in 8 MB ranges. */
export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const known = await sql`select 1 from projects where ${id} in
    (intro_file_id, outro_file_id, voice_file_id, final_file_id) limit 1`;
  if (!known.length) return new Response("Not found", { status: 404 });

  // Bound open-ended ranges so one request never streams a whole 1 GB file.
  let range = req.headers.get("range");
  const m = range?.match(/^bytes=(\d+)-(\d*)$/);
  const start = m ? Number(m[1]) : 0;
  const end = m && m[2] ? Math.min(Number(m[2]), start + CHUNK - 1) : start + CHUNK - 1;
  range = `bytes=${start}-${end}`;

  const res = await fileStream(id, range);
  if (!res.ok && res.status !== 206) return new Response("File unavailable", { status: res.status === 404 ? 404 : 502 });
  const headers = new Headers({
    "Content-Type": res.headers.get("content-type") ?? "application/octet-stream",
    "Accept-Ranges": "bytes",
    "Cache-Control": "private, max-age=3600",
  });
  for (const h of ["content-length", "content-range"]) {
    const v = res.headers.get(h);
    if (v) headers.set(h, v);
  }
  return new Response(res.body, { status: res.status, headers });
}
