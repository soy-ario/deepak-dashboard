import { after } from "next/server";
import { revalidatePath } from "next/cache";
import { getProject, sql } from "@/lib/db";
import { deleteFile } from "@/lib/google";
import { FILE_KINDS, type FileKind } from "@/lib/types";

export const dynamic = "force-dynamic";

/**
 * Records a file the browser just uploaded to Drive. Safe to call twice with the same file
 * (the browser retries if a reply is slow). The replaced file is deleted after responding.
 */
export async function POST(req: Request) {
  const { projectId, kind, fileId, name, seconds } = await req.json();
  if (!FILE_KINDS.includes(kind as FileKind) || typeof fileId !== "string" || typeof name !== "string") {
    return Response.json({ error: "Bad request." }, { status: 400 });
  }
  const p = await getProject(projectId);
  if (!p) return Response.json({ error: "Video not found." }, { status: 404 });

  const k = kind as FileKind;
  const old = p[`${k}_file_id`];
  if (old === fileId) return Response.json({ ok: true });

  await sql`update projects set ${sql.id(`${k}_file_id`)} = ${fileId}, ${sql.id(`${k}_file_name`)} = ${name}
            where id = ${p.id}`;
  if (k === "voice") {
    // Newest voice replaces the old one: its length is what counts, and it needs a fresh listen.
    const secs = typeof seconds === "number" && Number.isFinite(seconds) ? seconds : null;
    await sql`update projects set voice_seconds = ${secs}, voice_approved_at = null where id = ${p.id}`;
  }
  if (k === "final") await sql`update projects set final_approved_at = null where id = ${p.id}`;

  if (old) after(() => deleteFile(old).catch((e) => console.error("delete replaced file", e)));
  revalidatePath("/");
  revalidatePath(`/v/${p.id}`);
  return Response.json({ ok: true });
}
