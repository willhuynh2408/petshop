import type { ActionFunctionArgs } from "react-router";
import { attempt, clientIp, db, limit, UserError } from "../.server/db";
import { isEmail } from "../lib/orders";

export async function action({ request }: ActionFunctionArgs) {
  const email = String((await request.formData()).get("email") ?? "").trim().toLowerCase();
  return attempt(async () => {
    await limit(`newsletter:${clientIp(request)}`, 10, 3600);
    if (!isEmail(email)) throw new UserError("Email cần có dạng ten@vidu.com.");
    await db.query("insert into subscribers (email) values ($1) on conflict do nothing", [email]);
    return { ok: true };
  });
}
