"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getProject, sql } from "@/lib/db";
import { createFolder, deleteFile, DriveNotConnected, rootFolder, uploadText } from "@/lib/google";
import { cleanupDrive, refreshYoutube } from "@/lib/jobs";
import { detectKind, detectPlatform } from "@/lib/youtube";
import { FILE_KINDS, type FileKind } from "@/lib/types";

// No login by design (see PRODUCT.md): anyone with the link can do everything.

export type ActionResult = { error?: string } | undefined;

function done(id?: string) {
  revalidatePath("/");
  if (id) revalidatePath(`/v/${id}`);
}

export async function createProject(_: ActionResult, form: FormData): Promise<ActionResult> {
  const title = String(form.get("title") ?? "").trim();
  if (!title) return { error: "Give the video a name first." };
  const [p] = await sql<{ id: string }[]>`insert into projects (title) values (${title.slice(0, 200)}) returning id`;
  done();
  redirect(`/v/${p.id}`);
}

export async function renameProject(id: string, title: string) {
  const t = title.trim();
  if (!t) return;
  await sql`update projects set title = ${t.slice(0, 200)} where id = ${id}`;
  done(id);
}

export async function deleteProject(id: string) {
  const p = await getProject(id);
  if (!p) return;
  try {
    await deleteFile(p.drive_folder_id);
  } catch (e) {
    if (!(e instanceof DriveNotConnected)) console.error(e);
  }
  await sql`delete from projects where id = ${id}`;
  done();
  redirect("/");
}

export async function setReference(id: string, url: string): Promise<ActionResult> {
  const u = url.trim();
  if (u && !/^https?:\/\/\S+$/i.test(u)) return { error: "That doesn't look like a link. Paste the full address." };
  await sql`update projects set reference_url = ${u || null} where id = ${id}`;
  done(id);
}

export async function saveScript(id: string, text: string): Promise<ActionResult> {
  const p = await getProject(id);
  if (!p) return { error: "Video not found." };
  const t = text.trim();
  if (t === (p.script_text ?? "").trim()) return;
  // A changed script needs approving again.
  await sql`update projects set script_text = ${t || null}, script_approved_at = null where id = ${id}`;
  // Keep a .txt copy in the project's Drive folder too. Drive being off never blocks saving.
  try {
    let folder = p.drive_folder_id;
    if (!folder) {
      folder = await createFolder(p.title, await rootFolder());
      await sql`update projects set drive_folder_id = ${folder} where id = ${id}`;
    }
    await deleteFile(p.script_file_id);
    const fileId = t ? await uploadText(`${p.title} - script.txt`, t, folder) : null;
    await sql`update projects set script_file_id = ${fileId} where id = ${id}`;
  } catch (e) {
    if (!(e instanceof DriveNotConnected)) console.error(e);
  }
  done(id);
}

const APPROVAL = { script: "script_approved_at", voice: "voice_approved_at", final: "final_approved_at" } as const;

export async function setApproval(id: string, what: keyof typeof APPROVAL, approved: boolean) {
  const col = APPROVAL[what];
  if (!col) return;
  await sql`update projects set ${sql(col)} = ${approved ? new Date() : null} where id = ${id}`;
  done(id);
}

/** Records a file the browser just uploaded to Drive, replacing (and deleting) the old one. */
export async function attachFile(
  id: string,
  kind: FileKind,
  fileId: string,
  name: string,
  seconds?: number,
): Promise<ActionResult> {
  if (!FILE_KINDS.includes(kind)) return { error: "Unknown file type." };
  const p = await getProject(id);
  if (!p) return { error: "Video not found." };
  const old = p[`${kind}_file_id` as `${FileKind}_file_id`];
  await sql`update projects set ${sql(`${kind}_file_id`)} = ${fileId}, ${sql(`${kind}_file_name`)} = ${name}
            where id = ${id}`;
  if (kind === "voice") {
    // Newest voice replaces the old one: its length is what counts, and it needs a fresh listen.
    await sql`update projects set voice_seconds = ${seconds ?? null}, voice_approved_at = null where id = ${id}`;
  }
  if (kind === "final") await sql`update projects set final_approved_at = null where id = ${id}`;
  if (old && old !== fileId) {
    try {
      await deleteFile(old);
    } catch (e) {
      console.error(e);
    }
  }
  done(id);
}

export async function addLink(id: string, url: string): Promise<ActionResult> {
  const u = url.trim();
  const platform = detectPlatform(u);
  if (!platform) return { error: "Paste a YouTube, Instagram or Facebook link." };
  const dup = await sql`select 1 from links where project_id = ${id} and url = ${u}`;
  if (dup.length) return { error: "That link is already added." };
  await sql`insert into links (project_id, platform, kind, url) values (${id}, ${platform}, ${detectKind(u)}, ${u})`;
  if (platform === "youtube") await refreshYoutube().catch(console.error);
  done(id);
}

export async function toggleLinkKind(linkId: string, projectId: string) {
  await sql`update links set kind = case kind when 'long' then 'short' else 'long' end where id = ${linkId}`;
  done(projectId);
}

export async function removeLink(linkId: string, projectId: string) {
  await sql`delete from links where id = ${linkId}`;
  done(projectId);
}

/** Instagram and Facebook numbers are typed in by hand. */
export async function setLinkNumbers(
  linkId: string,
  projectId: string,
  n: { views: number | null; likes: number | null; comments: number | null },
) {
  await sql`update links set views = ${n.views}, likes = ${n.likes}, comments = ${n.comments}, updated_at = now()
            where id = ${linkId} and platform <> 'youtube'`;
  done(projectId);
}

export async function publish(id: string): Promise<ActionResult> {
  const links = await sql`select 1 from links where project_id = ${id}`;
  if (!links.length) return { error: "Add at least one published link first." };
  await sql`update projects set published_at = coalesce(published_at, now()) where id = ${id}`;
  await cleanupDrive().catch(console.error);
  done(id);
}

export async function refreshNow() {
  await refreshYoutube().catch(console.error);
  done();
}
