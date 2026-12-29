import type { ActionFunctionArgs } from "react-router";
import { requireUser } from "../.server/auth";
import { db } from "../.server/db";

export async function action(args: ActionFunctionArgs) {
  const user = await requireUser(args);
  const form = await args.request.formData();
  const id = String(form.get("id") ?? "");
  if (form.get("on") === "1") {
    await db.query("insert into wishlist select $1, id from products where id = $2 on conflict do nothing", [user.id, id]);
  } else {
    await db.query("delete from wishlist where user_id = $1 and product_id = $2", [user.id, id]);
  }
  return { ok: true };
}
