import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
vi.mock("@vercel/functions", () => ({ attachDatabasePool: () => {} }));
const { parseDbUrl } = await import("../db");

describe("parseDbUrl", () => {
  it("reads a Supabase pooler URL", () => {
    expect(parseDbUrl("postgresql://postgres.abc:pw@aws-0-ap-south-1.pooler.supabase.com:6543/postgres")).toEqual({
      user: "postgres.abc", password: "pw", host: "aws-0-ap-south-1.pooler.supabase.com", port: 6543, database: "postgres",
    });
  });
  it("survives @ # / ? in the password", () => {
    const p = parseDbUrl("postgresql://postgres.abc:p@ss#w/o?rd@db.host.com:6543/postgres");
    expect(p.password).toBe("p@ss#w/o?rd");
    expect(p.host).toBe("db.host.com");
  });
  it("decodes an encoded password and drops query options", () => {
    const p = parseDbUrl("postgres://u:p%40ss@h:5432/d?sslmode=require");
    expect(p).toEqual({ user: "u", password: "p@ss", host: "h", port: 5432, database: "d" });
  });
  it("keeps a raw % that isn't an escape", () => {
    expect(parseDbUrl("postgres://u:100%pure@h:5432/d").password).toBe("100%pure");
  });
});
