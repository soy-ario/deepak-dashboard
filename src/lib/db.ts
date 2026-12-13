import "server-only";
import { Pool } from "pg";
import { attachDatabasePool } from "@vercel/functions";
import type { Link, Project } from "./types";

// node-postgres sends one query per connection at a time, which Supabase's transaction pooler
// (port 6543) handles reliably. attachDatabasePool closes idle clients before Vercel pauses the
// function, so no dead socket survives a pause. Every query gives up after 15 s instead of hanging.
/**
 * Reads postgres://user:password@host:port/db by hand. The password may hold characters such as
 * @ # / that trip URL parsers, so the host is taken from after the LAST "@".
 */
export function parseDbUrl(raw: string) {
  const m = raw.trim().match(/^postgres(?:ql)?:\/\/([^:]+):(.*)@([^@/:]+)(?::(\d+))?\/([^?]*)(?:\?.*)?$/);
  if (!m) throw new Error("DATABASE_URL is not a postgres:// connection string");
  const dec = (v: string) => {
    try {
      return decodeURIComponent(v);
    } catch {
      return v;
    }
  };
  return { user: dec(m[1]), password: dec(m[2]), host: m[3], port: Number(m[4] ?? 5432), database: m[5] || "postgres" };
}

function makePool() {
  const conn = parseDbUrl(process.env.DATABASE_URL!);
  const local = ["localhost", "127.0.0.1"].includes(conn.host);
  const pool = new Pool({
    ...conn,
    ssl: local ? false : { rejectUnauthorized: false },
    max: 5,
    idleTimeoutMillis: 5_000,
    connectionTimeoutMillis: 10_000,
    query_timeout: 15_000,
  });
  pool.on("error", (e) => console.error("pg pool error", e));
  attachDatabasePool(pool);
  return pool;
}

const g = globalThis as unknown as { __pool?: Pool };
const pool = () => (g.__pool ??= makePool());

class Ident {
  constructor(readonly name: string) {}
}

/**
 * Tagged-template queries: values become $1, $2… parameters; sql.id("column") marks an identifier.
 *   await sql<Project[]>`select * from projects where id = ${id}`
 */
function sqlTag<R extends readonly unknown[] = Record<string, unknown>[]>(
  strings: TemplateStringsArray,
  ...values: unknown[]
): Promise<R> {
  let text = strings[0];
  const params: unknown[] = [];
  values.forEach((v, i) => {
    if (v instanceof Ident) text += `"${v.name.replace(/"/g, '""')}"`;
    else {
      params.push(v);
      text += `$${params.length}`;
    }
    text += strings[i + 1];
  });
  const started = Date.now();
  return pool()
    .query(text, params)
    .then((r) => r.rows as unknown as R)
    .finally(() => {
      const ms = Date.now() - started;
      if (ms > 2000) console.warn(`slow query ${ms}ms: ${text.slice(0, 80)}`, poolStats());
    });
}

export function poolStats() {
  const p = g.__pool;
  return p ? { total: p.totalCount, idle: p.idleCount, waiting: p.waitingCount } : null;
}

export const sql = Object.assign(sqlTag, { id: (name: string) => new Ident(name) });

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
