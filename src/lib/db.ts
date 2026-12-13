import "server-only";
import postgres from "postgres";
import type { Link, Project } from "./types";

const g = globalThis as unknown as { __sql?: postgres.Sql };

// Supabase's pooled connection string (port 6543) needs prepare: false.
export const sql =
  g.__sql ??
  (g.__sql = postgres(process.env.DATABASE_URL!, { prepare: false, max: 3, idle_timeout: 20 }));

export async function getSetting(key: string): Promise<string | null> {
  const rows = await sql<{ value: string }[]>`select value from settings where key = ${key}`;
  return rows[0]?.value ?? null;
}

export async function setSetting(key: string, value: string) {
  await sql`insert into settings (key, value) values (${key}, ${value})
            on conflict (key) do update set value = excluded.value`;
}

export async function getProjects(): Promise<Project[]> {
  return sql<Project[]>`select * from projects order by created_at desc`;
}

export async function getProject(id: string): Promise<Project | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const rows = await sql<Project[]>`select * from projects where id = ${id}`;
  return rows[0] ?? null;
}

export async function getLinks(projectId?: string): Promise<Link[]> {
  return projectId
    ? sql<Link[]>`select * from links where project_id = ${projectId} order by kind, created_at`
    : sql<Link[]>`select * from links order by created_at`;
}
