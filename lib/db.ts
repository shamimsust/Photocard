import { Pool } from "pg";

let pool: Pool | null = null;
let ready: Promise<void> | null = null;

export function db(): Pool {
  if (!pool) {
    const raw = process.env.POSTGRES_URL || process.env.POSTGRES_URL_NON_POOLING || process.env.DATABASE_URL;
    if (!raw) throw new Error("DB_NOT_CONFIGURED");
    const local = /@(localhost|127\.0\.0\.1)/.test(raw);
    const conn = raw.split("?")[0]; // drop sslmode/supa params; ssl is set below
    pool = new Pool({ connectionString: conn, ssl: local ? false : { rejectUnauthorized: false }, max: 3, idleTimeoutMillis: 10000 });
  }
  return pool;
}

export function ensureSchema(): Promise<void> {
  if (!ready) {
    ready = (async () => {
      const p = db();
      await p.query(`create table if not exists licenses (
        id text primary key,
        name text not null,
        plan text not null,
        phone text,
        created_at timestamptz not null default now(),
        expires_at timestamptz,
        revoked boolean not null default false,
        activations int not null default 0,
        last_used_at timestamptz
      )`);
      await p.query(`create table if not exists usage (
        subject text not null,
        period text not null,
        count int not null default 0,
        updated_at timestamptz not null default now(),
        primary key (subject, period)
      )`);
      // Server-only tables: block Supabase's public API from reading them.
      await p.query(`alter table licenses enable row level security`);
      await p.query(`alter table usage enable row level security`);
    })().catch((e) => { ready = null; throw e; });
  }
  return ready;
}
