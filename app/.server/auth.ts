import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { createContext, createCookie, redirect, type RouterContextProvider } from "react-router";
import { isEmail } from "../lib/orders";
import type { SessionUser } from "../lib/shop";
import { clientIp, db, limit, UserError } from "./db";

type Args = { request: Request; context: Readonly<RouterContextProvider> };

const SESSION_DAYS = 30;
export const newToken = () => randomBytes(32).toString("base64url");
export const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");
export const sameSecret = (a: string, b: string) => timingSafeEqual(Buffer.from(sha256(a)), Buffer.from(sha256(b)));

const secure = !!process.env.VERCEL;
const cookie = (name: string, maxAge: number) =>
  createCookie(secure ? `__Host-${name}` : name, { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge });
const sessionCookie = cookie("phien", SESSION_DAYS * 86400);
const oauthCookie = cookie("google", 600);

/* ---------- Passwords ---------- */

const derive = (password: string, salt: Buffer) =>
  new Promise<Buffer>((resolve, reject) =>
    scrypt(password.normalize("NFKC"), salt, 32, { N: 2 ** 15, r: 8, p: 3, maxmem: 2 ** 26 }, (e, key) => (e ? reject(e) : resolve(key))));

async function hashPassword(password: string) {
  if (password.length < 8) throw new UserError("Mật khẩu cần ít nhất 8 ký tự.");
  if (password.length > 200) throw new UserError("Mật khẩu quá dài.");
  const salt = randomBytes(16);
  return `${salt.toString("base64")}.${(await derive(password, salt)).toString("base64")}`;
}

async function checkPassword(password: string, stored: string | null | undefined) {
  // Do the same work when there is no account, so timing does not reveal which emails exist.
  const [salt, key] = (stored ?? `${"A".repeat(22)}==.${"A".repeat(43)}=`).split(".");
  return timingSafeEqual(await derive(password.slice(0, 200), Buffer.from(salt, "base64")), Buffer.from(key, "base64")) && !!stored;
}

/* ---------- Session ---------- */

const userColumns = "u.id, u.name, u.email, u.phone, u.role";
/** One lookup per request, shared by every loader. */
export const userContext = createContext<() => Promise<SessionUser | null>>();

export function lazyUser(request: Request) {
  let found: Promise<SessionUser | null> | undefined;
  return () => (found ??= (async () => {
    const token = await sessionCookie.parse(request.headers.get("Cookie"));
    if (typeof token !== "string") return null;
    const [user] = await db.query<SessionUser>(
      `select ${userColumns} from sessions s join users u on u.id = s.user_id where s.id_hash = $1 and s.expires_at > now()`, [sha256(token)]);
    return user ?? null;
  })());
}

export const getUser = ({ context }: Pick<Args, "context">) => context.get(userContext)();

const here = (request: Request) => {
  const u = new URL(request.url);
  return u.pathname + u.search;
};

export async function requireUser(args: Args) {
  const user = await getUser(args);
  if (!user) throw redirect(`/dang-nhap?tiep=${encodeURIComponent(here(args.request))}`);
  return user;
}

export async function requireAdmin(args: Args) {
  const user = await requireUser(args);
  if (user.role !== "admin") throw new Response("Not found", { status: 404 });
  return user;
}

async function startSession(userId: string, to: string) {
  const token = newToken();
  await db.query("delete from sessions where expires_at < now()");
  await db.query("insert into sessions values ($1, $2, now() + $3::int * interval '1 day')", [sha256(token), userId, SESSION_DAYS]);
  return redirect(to, { headers: { "Set-Cookie": await sessionCookie.serialize(token) } });
}

export async function signOut(request: Request) {
  const token = await sessionCookie.parse(request.headers.get("Cookie"));
  if (typeof token === "string") await db.query("delete from sessions where id_hash = $1", [sha256(token)]);
  return redirect("/", { headers: { "Set-Cookie": await sessionCookie.serialize("", { maxAge: 0 }) } });
}

/** Only paths on this site, never another website. */
export const safeNext = (to: unknown) => (typeof to === "string" && /^\/(?![/\\])/.test(to) ? to : "/tai-khoan");

/* ---------- Email and password ---------- */

export async function register(request: Request, form: FormData) {
  await limit(`register:${clientIp(request)}`, 10, 3600);
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const name = String(form.get("name") ?? "").trim().slice(0, 100);
  if (!isEmail(email)) throw new UserError("Email cần có dạng ten@vidu.com.");
  if (name.length < 2) throw new UserError("Nhập họ tên của bạn.");
  const hash = await hashPassword(String(form.get("password") ?? ""));
  const [user] = await db.query<{ id: string }>(
    "insert into users (email, name, password_hash) values ($1, $2, $3) on conflict (email) do nothing returning id", [email, name, hash]);
  if (!user) throw new UserError("Email này đã có tài khoản. Hãy đăng nhập.");
  return startSession(user.id, safeNext(form.get("next")));
}

export async function signIn(request: Request, form: FormData) {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  await limit(`login:${clientIp(request)}`, 30, 900);
  await limit(`login:${email.slice(0, 200)}`, 10, 900);
  const [user] = await db.query<{ id: string; password_hash: string | null }>("select id, password_hash from users where email = $1", [email]);
  if (!(await checkPassword(String(form.get("password") ?? ""), user?.password_hash))) throw new UserError("Email hoặc mật khẩu chưa đúng.");
  await db.query("delete from rate_limits where key = $1", [`login:${email.slice(0, 200)}`]);
  return startSession(user.id, safeNext(form.get("next")));
}

export async function changePassword(userId: string, current: string, next: string) {
  await limit(`password:${userId}`, 10, 900);
  const [user] = await db.query<{ password_hash: string | null }>("select password_hash from users where id = $1", [userId]);
  if (user.password_hash && !(await checkPassword(current, user.password_hash))) throw new UserError("Mật khẩu hiện tại chưa đúng.");
  await db.query("update users set password_hash = $2 where id = $1", [userId, await hashPassword(next)]);
}

/** Makes a one-time link to choose a password. */
export async function resetLink(userId: string, origin: string, hours = 1) {
  const token = newToken();
  await db.query("delete from reset_tokens where expires_at < now()");
  await db.query("insert into reset_tokens values ($1, $2, now() + $3::int * interval '1 hour')", [sha256(token), userId, hours]);
  return `${origin}/dat-lai-mat-khau?ma=${token}`;
}

export async function resetPassword(request: Request, token: string, password: string) {
  await limit(`reset:${clientIp(request)}`, 20, 3600);
  const hash = await hashPassword(password);
  const userId = await db.tx(async (q) => {
    const [row] = await q.query<{ user_id: string }>("delete from reset_tokens where id_hash = $1 and expires_at > now() returning user_id", [sha256(token)]);
    if (!row) throw new UserError("Liên kết đã hết hạn hoặc đã được dùng. Hãy yêu cầu liên kết mới.");
    await q.query("update users set password_hash = $2 where id = $1", [row.user_id, hash]);
    await q.query("delete from sessions where user_id = $1", [row.user_id]);
    await q.query("delete from reset_tokens where user_id = $1", [row.user_id]);
    return row.user_id;
  });
  return startSession(userId, "/tai-khoan");
}

/* ---------- Google ---------- */

const google = () => {
  const id = process.env.GOOGLE_CLIENT_ID, secret = process.env.GOOGLE_CLIENT_SECRET;
  return id && secret ? { id, secret } : null;
};
export const googleReady = () => !!google();
export const originOf = (request: Request) => process.env.APP_URL?.replace(/\/$/, "") ?? new URL(request.url).origin;
const callback = (request: Request) => `${originOf(request)}/dang-nhap/google/ve`;

export async function googleStart(request: Request) {
  const g = google();
  if (!g) throw redirect("/dang-nhap");
  const flow = { state: newToken(), verifier: newToken(), nonce: newToken(), next: safeNext(new URL(request.url).searchParams.get("tiep")) };
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: g.id, redirect_uri: callback(request), response_type: "code", scope: "openid email profile",
    state: flow.state, nonce: flow.nonce, code_challenge_method: "S256",
    code_challenge: createHash("sha256").update(flow.verifier).digest("base64url"), prompt: "select_account",
  }).toString();
  return redirect(url.href, { headers: { "Set-Cookie": await oauthCookie.serialize(flow) } });
}

export interface GoogleClaims { iss: string; aud: string; exp: number; nonce: string; sub: string; email: string; email_verified: boolean; name?: string }

export async function googleFinish(request: Request) {
  const g = google();
  const params = new URL(request.url).searchParams;
  const flow = await oauthCookie.parse(request.headers.get("Cookie"));
  const code = params.get("code");
  if (!g || !code || !flow?.state || params.get("state") !== flow.state) throw redirect("/dang-nhap?loi=google");
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({ code, client_id: g.id, client_secret: g.secret, redirect_uri: callback(request), grant_type: "authorization_code", code_verifier: flow.verifier }),
  });
  if (!res.ok) throw redirect("/dang-nhap?loi=google");
  const { id_token } = (await res.json()) as { id_token: string };
  // The token came straight from Google over TLS, so its claims are checked but not its signature.
  const claims = JSON.parse(Buffer.from(id_token.split(".")[1], "base64url").toString()) as GoogleClaims;
  const valid = ["https://accounts.google.com", "accounts.google.com"].includes(claims.iss) && claims.aud === g.id
    && claims.exp * 1000 > Date.now() && claims.nonce === flow.nonce && claims.email_verified === true;
  if (!valid) throw redirect("/dang-nhap?loi=google");
  return startSession(await googleUser(claims), safeNext(flow.next));
}

/** Finds or creates the account for a Google identity whose email Google has verified. */
export async function googleUser(claims: Pick<GoogleClaims, "sub" | "email" | "name">) {
  const email = claims.email.toLowerCase();
  const admin = (process.env.ADMIN_EMAILS ?? "").toLowerCase().split(",").map((s) => s.trim()).includes(email);
  return db.tx(async (q) => {
    const [known] = await q.query<{ id: string }>("select id from users where google_id = $1", [claims.sub]);
    let id = known?.id;
    if (!id) {
      const [byEmail] = await q.query<{ id: string; email_verified: boolean }>("select id, email_verified from users where email = $1 for update", [email]);
      if (byEmail) {
        id = byEmail.id;
        // Someone else could have registered this email without owning it. Lock them out.
        if (!byEmail.email_verified) {
          await q.query("update users set password_hash = null where id = $1", [id]);
          await q.query("delete from sessions where user_id = $1", [id]);
          await q.query("delete from reset_tokens where user_id = $1", [id]);
        }
        await q.query("update users set google_id = $2, email_verified = true where id = $1", [id, claims.sub]);
      } else {
        const [made] = await q.query<{ id: string }>(
          "insert into users (email, name, google_id, email_verified) values ($1, $2, $3, true) returning id", [email, (claims.name || email.split("@")[0]).slice(0, 100), claims.sub]);
        id = made.id;
      }
    }
    if (admin) await q.query("update users set role = 'admin' where id = $1", [id]);
    return id;
  });
}
