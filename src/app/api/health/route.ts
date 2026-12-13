import { parseDbUrl, poolStats, sql } from "@/lib/db";

export const dynamic = "force-dynamic";

/** Quick check that the database answers, and how busy the connection pool is. */
export async function GET() {
  const started = Date.now();
  try {
    await sql`select 1`;
    const host = parseDbUrl(process.env.DATABASE_URL!).host;
    // Only the region part of the pooler address (e.g. "aws-0-us-east-1"), never credentials.
    const dbRegion = host.endsWith("pooler.supabase.com") ? host.split(".")[0] : "direct";
    return Response.json({ db: "ok", ms: Date.now() - started, pool: poolStats(), dbRegion, fnRegion: process.env.VERCEL_REGION });
  } catch (e) {
    return Response.json({ db: "error", ms: Date.now() - started, error: String(e), pool: poolStats() }, { status: 503 });
  }
}
