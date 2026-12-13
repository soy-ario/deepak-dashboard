import { getProject, sql } from "@/lib/db";
import { createFolder, DriveNotConnected, rootFolder, startResumableUpload } from "@/lib/google";
import { FILE_KINDS, type FileKind } from "@/lib/types";

export const dynamic = "force-dynamic";

/** Hands the browser a Drive upload URL for one file of a project. */
export async function POST(req: Request) {
  const { projectId, kind, name, mimeType, size } = await req.json();
  if (!FILE_KINDS.includes(kind as FileKind) || typeof name !== "string" || !(size > 0)) {
    return Response.json({ error: "Bad upload request" }, { status: 400 });
  }
  const project = await getProject(projectId);
  if (!project) return Response.json({ error: "Video not found" }, { status: 404 });
  try {
    let folder = project.drive_folder_id;
    if (!folder) {
      folder = await createFolder(project.title, await rootFolder());
      await sql`update projects set drive_folder_id = ${folder} where id = ${project.id}`;
    }
    const ext = name.includes(".") ? name.slice(name.lastIndexOf(".")) : "";
    const uploadUrl = await startResumableUpload({
      name: `${project.title} - ${kind}${ext}`,
      mimeType,
      size,
      parent: folder,
      origin: req.headers.get("origin") ?? new URL(req.url).origin,
    });
    return Response.json({ uploadUrl });
  } catch (e) {
    if (e instanceof DriveNotConnected) {
      return Response.json({ error: "Connect Google Drive first (button at the bottom of the home screen)." }, { status: 409 });
    }
    console.error(e);
    return Response.json({ error: "Couldn't start the upload. Try again." }, { status: 502 });
  }
}
