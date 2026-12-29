import schema from "./schema.sql?raw";
import { seeds } from "./seed";

export interface Q {
  query<T = Record<string, any>>(sql: string, params?: unknown[]): Promise<T[]>;
}
interface Db extends Q {
  exec(sql: string): Promise<void>;
  tx<T>(fn: (q: Q & { exec(sql: string): Promise<void> }) => Promise<T>): Promise<T>;
}

async function connect(): Promise<Db> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const { default: pg } = await import("pg");
    const pool = new pg.Pool({ connectionString: url, max: 5, idleTimeoutMillis: 20_000 });
    pool.on("error", (e) => console.error("database connection lost", e.message));
    const wrap = (c: { query: (s: string, p?: unknown[]) => Promise<{ rows: any[] }> }) => ({
      query: async (s: string, p?: unknown[]) => (await c.query(s, p)).rows,
      exec: async (s: string) => void (await c.query(s)),
    });
    return {
      ...wrap(pool),
      tx: async (fn) => {
        const client = await pool.connect();
        try {
          await client.query("begin");
          const out = await fn(wrap(client));
          await client.query("commit");
          return out;
        } catch (e) {
          await client.query("rollback").catch(() => {});
          throw e;
        } finally {
          client.release();
        }
      },
    };
  }
  if (process.env.VERCEL) throw new Error("DATABASE_URL is not set");

  // Local development needs no database server: Postgres runs inside Node.
  const { PGlite } = await import("@electric-sql/pglite");
  const lite = new PGlite(process.env.PGLITE_DIR ?? ".data");
  const wrap = (c: Pick<typeof lite, "query" | "exec">) => ({
    query: async (s: string, p?: unknown[]) => (await c.query<any>(s, p)).rows,
    exec: async (s: string) => void (await c.exec(s)),
  });
  return { ...wrap(lite), tx: (fn) => lite.transaction((t) => fn(wrap(t as never))) as never };
}

/** Numbered steps, each applied once. Append only. */
const migrations: ((q: Q & { exec(sql: string): Promise<void> }) => Promise<void>)[] = [
  async (q) => {
    await q.exec(schema);
    for (const p of seeds) {
      await q.query(
        `insert into products (id, slug, name, species, category, art, short, variant_label, specs, usage, caution, facets, featured, consumable, published)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10,$11,$12::jsonb,$13,$14,true)`,
        [p.id, p.slug, p.name, p.species, p.category, p.art, p.short, p.variantLabel, JSON.stringify(p.specs), p.usage, p.caution,
          JSON.stringify(p.facets), !!p.featured, !!p.consumable],
      );
      for (const [i, [label, price, stock]] of p.variants.entries()) {
        await q.query("insert into variants (sku, product_id, label, price, stock, position) values ($1,$2,$3,$4,$5,$6)",
          [`${p.id}-${i + 1}`, p.id, label, price, stock, i]);
      }
    }
  },
];

async function versionOf(q: Q) {
  const [{ made }] = await q.query<{ made: boolean }>("select to_regclass('schema_version') is not null as made");
  if (!made) return 0;
  return (await q.query<{ version: number }>("select version from schema_version where id = 1"))[0]?.version ?? 0;
}

async function open(): Promise<Db> {
  const db = await connect();
  if ((await versionOf(db)) < migrations.length) {
    await db.tx(async (q) => {
      // Two servers starting together must not both migrate.
      await q.query("select pg_advisory_xact_lock(727401)");
      await q.exec("create table if not exists schema_version (id int primary key, version int not null)");
      for (const step of migrations.slice(await versionOf(q))) await step(q);
      await q.query("insert into schema_version values (1, $1) on conflict (id) do update set version = excluded.version", [migrations.length]);
    });
  }
  return db;
}

// Kept on globalThis so dev reloads reuse the one connection.
const store = globalThis as { __db?: Promise<Db> };
const ready = () =>
  (store.__db ??= open().catch((e) => {
    store.__db = undefined;
    throw e;
  }));

export const db: Q & Pick<Db, "tx"> = {
  query: async (sql, params) => (await ready()).query(sql, params),
  tx: async (fn) => (await ready()).tx(fn),
};

/** A problem to show to the person using the site, in their words. */
export class UserError extends Error {}

/** Runs an action and turns a UserError into { error }. */
export async function attempt<T>(fn: () => Promise<T>): Promise<T | { error: string }> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof UserError) return { error: e.message };
    throw e;
  }
}

/** Counts a try and throws once there are too many in the window. */
export async function limit(key: string, max: number, seconds: number) {
  const [row] = await db.query<{ count: number }>(
    `insert into rate_limits (key, count, reset_at) values ($1, 1, now() + $2::int * interval '1 second')
     on conflict (key) do update set
       count = case when rate_limits.reset_at < now() then 1 else rate_limits.count + 1 end,
       reset_at = case when rate_limits.reset_at < now() then excluded.reset_at else rate_limits.reset_at end
     returning count`,
    [key, seconds],
  );
  if (row.count > max) throw new UserError("Bạn đã thử quá nhiều lần. Vui lòng đợi ít phút rồi thử lại.");
}

export const clientIp = (request: Request) => request.headers.get("x-real-ip") ?? "local";
