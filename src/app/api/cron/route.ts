import { cleanupDrive, refreshYoutube } from "@/lib/jobs";

export const dynamic = "force-dynamic";

/** Called hourly by Supabase pg_cron: refresh YouTube numbers, then tidy Drive. */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  const updated = await refreshYoutube().catch((e) => (console.error(e), -1));
  const cleaned = await cleanupDrive().catch((e) => (console.error(e), -1));
  return Response.json({ updated, cleaned });
}
