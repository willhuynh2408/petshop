import { isEmail } from "../lib/orders";
import { db, UserError } from "./db";

/** Orders holding money the shop should send back. Kept in one place for the to-do list and the filter. */
export const OWED = `((o.status in ('cancelled', 'returned') and o.paid_amount > 0
    and not exists (select 1 from payments r where r.order_id = o.id and r.amount < 0))
  or (o.status not in ('cancelled', 'returned') and o.paid_amount > o.total))`;

export interface Todo {
  pending: number; toPack: number; toShip: number; shipping: number; returning: number;
  owed: number; codDue: number; unmatched: number; messages: number; lowStock: number;
}

export async function todo(): Promise<Todo> {
  const [row] = await db.query<Todo>(`select
    count(*) filter (where o.status = 'pending')::int as pending,
    count(*) filter (where o.status = 'confirmed' and (o.payment_method = 'cod' or o.payment_status = 'paid'))::int as "toPack",
    count(*) filter (where o.status = 'packing')::int as "toShip",
    count(*) filter (where o.status = 'shipping')::int as shipping,
    count(*) filter (where o.status = 'returning')::int as returning,
    count(*) filter (where ${OWED})::int as owed,
    count(*) filter (where o.status = 'delivered' and o.payment_status = 'unpaid')::int as "codDue",
    (select count(*)::int from payments where order_id is null) as unmatched,
    (select count(*)::int from messages where not handled) as messages,
    (select count(*)::int from variants v join products p on p.id = v.product_id where p.published and v.stock <= 3) as "lowStock"
    from orders o`);
  return row;
}

/** Orders placed and money received on each of the last seven days, Vietnam time. Test orders are left out. */
export const lastWeek = () =>
  db.query<{ day: string; orders: number; received: number }>(`
    with days as (select generate_series(0, 6) as ago),
    d as (select ((now() at time zone 'UTC') + interval '7 hours')::date - ago as day from days)
    select d.day::text as day,
      (select count(*)::int from orders o where not o.is_test and o.status <> 'cancelled' and ((o.created_at at time zone 'UTC') + interval '7 hours')::date = d.day) as orders,
      (select coalesce(sum(p.amount), 0)::float8 from payments p join orders o on o.id = p.order_id
        where not o.is_test and ((p.created_at at time zone 'UTC') + interval '7 hours')::date = d.day) as received
    from d order by d.day desc`);

export interface Voucher {
  code: string; kind: "percent" | "fixed"; value: number; maxDiscount: number | null; minOrder: number;
  usageLimit: number | null; used: number; endsAt: Date | null; active: boolean;
}
export const listVouchers = () =>
  db.query<Voucher>(`select code, kind, value, max_discount as "maxDiscount", min_order as "minOrder", usage_limit as "usageLimit", used, ends_at as "endsAt", active
    from vouchers order by active desc, code`);

export async function addVoucher(v: Omit<Voucher, "used" | "active" | "endsAt"> & { endDay: string }) {
  if (!/^[A-Z0-9]{3,20}$/.test(v.code)) throw new UserError("Mã gồm 3 đến 20 chữ cái không dấu hoặc số.");
  const whole = (n: number | null) => n === null || (Number.isInteger(n) && n >= 0 && n < 5e8);
  if (!whole(v.value) || v.value < 1 || ![v.maxDiscount, v.minOrder, v.usageLimit].every(whole)) throw new UserError("Các số cần là số nguyên lớn hơn 0.");
  if (v.kind === "percent" && v.value > 100) throw new UserError("Giảm theo phần trăm tối đa là 100.");
  if (v.endDay && !/^\d{4}-\d{2}-\d{2}$/.test(v.endDay)) throw new UserError("Ngày kết thúc chưa đúng.");
  const added = await db.query(
    `insert into vouchers (code, kind, value, max_discount, min_order, usage_limit, ends_at) values ($1,$2,$3,$4,$5,$6,$7::timestamptz)
     on conflict (code) do nothing returning code`,
    [v.code, v.kind, v.value, v.maxDiscount, v.minOrder, v.usageLimit, v.endDay ? `${v.endDay}T23:59:59+07:00` : null]);
  if (!added.length) throw new UserError("Mã này đã có.");
}

export interface Customer { id: string; name: string; email: string; phone: string | null; role: string; google: boolean; at: Date; orders: number; spent: number }
export const listCustomers = (search: string) =>
  db.query<Customer>(`select u.id, u.name, u.email, u.phone, u.role, u.google_id is not null as google, u.created_at as at,
      (select count(*)::int from orders o where o.user_id = u.id and not o.is_test) as orders,
      (select coalesce(sum(o.paid_amount), 0)::float8 from orders o where o.user_id = u.id and not o.is_test) as spent
    from users u where $1 = '' or u.name ilike '%' || $1 || '%' or u.email like '%' || lower($1) || '%' or u.phone like '%' || $1 || '%'
    order by u.created_at desc limit 200`, [search.replace(/[%_\\]/g, "")]);

export async function setRole(id: string, role: string, byAdmin: string) {
  if (!["admin", "customer"].includes(role)) throw new UserError("Vui lòng tải lại trang rồi thử lại.");
  if (id === byAdmin) throw new UserError("Bạn không thể đổi quyền của chính mình.");
  await db.query("update users set role = $2 where id = $1", [id, role]);
  // A changed role should not live on in an old sign-in.
  await db.query("delete from sessions where user_id = $1", [id]);
}

export const listReviews = () =>
  db.query<{ id: number; product: string; slug: string; name: string; rating: number; body: string; visible: boolean; at: Date }>(
    `select r.id, p.name as product, p.slug, u.name, r.rating, r.body, r.visible, r.created_at as at
     from reviews r join products p on p.id = r.product_id join users u on u.id = r.user_id order by r.id desc limit 200`);

export const listMessages = () =>
  db.query<{ id: number; name: string; reply: string; topic: string; body: string; handled: boolean; at: Date }>(
    "select id, name, reply, topic, body, handled, created_at as at from messages order by handled, id desc limit 200");

export const listSubscribers = async () => (await db.query<{ email: string }>("select email from subscribers order by created_at desc")).map((s) => s.email).filter(isEmail);
