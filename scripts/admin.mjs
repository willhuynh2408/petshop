// Gives an email address access to /quan-tri and prints a one-time link to choose a password.
//   npm run admin -- you@example.com                      database in .data (local)
//   npm run admin -- you@example.com https://my-shop.vn   live database, from DATABASE_URL in .env.local
import { createHash, randomBytes } from "node:crypto";
import { existsSync } from "node:fs";

const email = process.argv[2]?.trim().toLowerCase();
const live = process.argv[3]?.replace(/\/$/, "");
if (!email?.includes("@") || (live && !live.startsWith("https://"))) {
  console.error("Usage: npm run admin -- you@example.com [https://address-of-the-live-shop]");
  process.exit(1);
}
if (live && existsSync(".env.local")) process.loadEnvFile(".env.local");
if (live && !process.env.DATABASE_URL) {
  console.error("DATABASE_URL is missing. Run `npx vercel env pull .env.local --environment=production` first.");
  process.exit(1);
}

let query, close;
if (live) {
  const { default: pg } = await import("pg");
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  query = (sql, params) => client.query(sql, params);
  close = () => client.end();
} else {
  const { PGlite } = await import("@electric-sql/pglite");
  const lite = new PGlite(process.env.PGLITE_DIR ?? ".data");
  query = (sql, params) => lite.query(sql, params);
  close = () => lite.close();
}

try {
  const { rows } = await query(
    `insert into users (email, name, role) values ($1, $2, 'admin') on conflict (email) do update set role = 'admin' returning id`, [email, email.split("@")[0]]);
  const token = randomBytes(32).toString("base64url");
  await query("insert into reset_tokens values ($1, $2, now() + interval '24 hours')", [createHash("sha256").update(token).digest("hex"), rows[0].id]);
  console.log(`${email} is an admin. Open this link within 24 hours to choose a password:\n${live ?? "http://localhost:5173"}/dat-lai-mat-khau?ma=${token}`);
} catch (e) {
  console.error(/relation .* does not exist/.test(e.message) ? "The database is empty. Open the shop once in a browser, stop the local server, then run this again." : e.message);
  process.exitCode = 1;
} finally {
  await close();
}
