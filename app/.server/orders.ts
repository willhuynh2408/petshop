import { randomInt, randomUUID } from "node:crypto";
import {
  isEmail, isPhone, methods, nextStatuses, phoneDigits, statuses,
  type Method, type Order, type OrderSummary, type Status,
} from "../lib/orders";
import { provinces, shippingFee, type SessionUser } from "../lib/shop";
import { vnd } from "../lib/util";
import { OWED } from "./admin";
import { newToken } from "./auth";
import { forgetCatalog, getSettings } from "./catalog";
import { db, UserError, type Q } from "./db";
import { sendMail } from "./mail";

const summary = `o.code, o.access_key as "accessKey", o.created_at as "createdAt", o.status, o.payment_method as "paymentMethod",
  o.payment_status as "paymentStatus", o.total, o.name, o.phone, o.is_test as "isTest"`;
const full = `${summary}, o.id, o.user_id as "userId", o.email, o.province, o.address, o.note, o.subtotal, o.discount, o.shipping_fee as "shippingFee",
  o.paid_amount as "paidAmount", o.voucher_code as "voucherCode", o.carrier, o.tracking_code as "trackingCode", o.tracking_url as "trackingUrl", o.admin_note as "adminNote"`;

export async function getOrder(code: string): Promise<Order | null> {
  const [o] = await db.query<Order>(`select ${full} from orders o where o.code = $1`, [code.trim().toUpperCase()]);
  if (!o) return null;
  o.items = await db.query('select sku, product_id as "productId", name, variant, price, qty from order_items where order_id = $1 order by sku', [o.id]);
  o.events = await db.query('select id, message, actor, public, created_at as at from order_events where order_id = $1 order by id desc', [o.id]);
  return o;
}

export const ordersOf = (userId: string) =>
  db.query<OrderSummary>(`select ${summary} from orders o where o.user_id = $1 order by o.id desc limit 100`, [userId]);

export async function findOrder(code: string, phone: string) {
  const [o] = await db.query<{ code: string; accessKey: string }>(
    'select code, access_key as "accessKey" from orders where code = $1 and phone = $2', [code.trim().toUpperCase(), phoneDigits(phone)]);
  return o ?? null;
}

export const PAGE_SIZE = 30;
export async function searchOrders(f: { status: string; payment: string; q: string; page: number }) {
  const where = `($1 = '' or o.status = $1) and ($2 = '' or o.payment_status = $2 or ($2 = 'owed' and ${OWED}))
    and ($3 = '' or o.code ilike '%' || $3 || '%' or o.phone like '%' || $3 || '%' or o.name ilike '%' || $3 || '%')`;
  const args = [f.status, f.payment, f.q.replace(/[%_\\]/g, "")];
  const [{ n }] = await db.query<{ n: number }>(`select count(*)::int as n from orders o where ${where}`, args);
  const rows = await db.query<OrderSummary>(
    `select ${summary} from orders o where ${where} order by o.id desc limit ${PAGE_SIZE} offset $4::int`, [...args, (f.page - 1) * PAGE_SIZE]);
  return { rows, count: n };
}

const log = (q: Q, orderId: number, actor: string, message: string, isPublic = true) =>
  q.query("insert into order_events (order_id, actor, message, public) values ($1, $2, $3, $4)", [orderId, actor, message, isPublic]);

/* ---------- Vouchers ---------- */

export async function voucherDiscount(q: Q, code: string, subtotal: number, lock = false): Promise<number> {
  const [v] = await q.query<{ kind: string; value: number; max_discount: number | null; min_order: number; usage_limit: number | null; used: number; live: boolean }>(
    `select kind, value, max_discount, min_order, usage_limit, used, (active and (ends_at is null or ends_at > now())) as live
     from vouchers where code = $1 ${lock ? "for update" : ""}`, [code.trim().toUpperCase()]);
  if (!v?.live) throw new UserError("Mã ưu đãi không đúng hoặc đã hết hạn.");
  if (v.usage_limit !== null && v.used >= v.usage_limit) throw new UserError("Mã ưu đãi đã hết lượt dùng.");
  if (subtotal < v.min_order) throw new UserError(`Mã này dùng cho đơn từ ${vnd(v.min_order)}.`);
  const raw = v.kind === "percent" ? Math.floor((subtotal * v.value) / 100) : v.value;
  return Math.min(raw, v.max_discount ?? Infinity, subtotal);
}

/* ---------- Placing ---------- */

export interface OrderInput {
  requestId: string;
  lines: { sku: string; qty: number; price: number }[];
  name: string; phone: string; email: string; province: string; address: string; note: string;
  method: string;
  voucher: string;
}

/** Problems with the delivery fields, by field name. */
export function checkCustomer(o: OrderInput) {
  const errors: Record<string, string> = {};
  if (o.name.length < 2 || o.name.length > 100) errors.name = "Nhập họ tên người nhận.";
  if (!isPhone(o.phone)) errors.phone = "Nhập số điện thoại 10 chữ số, bắt đầu bằng 0.";
  if (o.email && !isEmail(o.email)) errors.email = "Email cần có dạng ten@vidu.com.";
  if (!provinces.includes(o.province)) errors.province = "Chọn tỉnh hoặc thành phố.";
  if (o.address.length < 8 || o.address.length > 300) errors.address = "Nhập đủ số nhà, đường và phường xã.";
  return errors;
}

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
/** Letters and digits only, because banks strip other characters from transfer notes. */
function orderCode() {
  const day = new Date(Date.now() + 7 * 3600_000).toISOString().slice(2, 10).replaceAll("-", "");
  return `BB${day}${Array.from({ length: 5 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("")}`;
}
export const codeIn = (text: string) => text.toUpperCase().replace(/[^A-Z0-9]/g, "").match(/BB\d{6}[A-HJ-NP-Z2-9]{5}/)?.[0] ?? null;

const HOURS_TO_PAY = 24;

/** Unpaid transfers give their stock back after a day. */
export async function expireUnpaid() {
  const freed = await db.tx(async (q) => {
    const stale = await q.query<{ id: number }>(
      `select id from orders where status = 'pending' and payment_method = 'bank' and paid_amount = 0
       and created_at < now() - ${HOURS_TO_PAY} * interval '1 hour' for update skip locked`);
    for (const { id } of stale) await cancel(q, id, "Hệ thống", `Tự hủy vì chưa nhận được chuyển khoản sau ${HOURS_TO_PAY} giờ`);
    return stale.length;
  });
  if (freed) forgetCatalog();
}

export async function placeOrder(input: OrderInput, user: SessionUser | null, origin: string) {
  const settings = await getSettings();
  const admin = user?.role === "admin";
  if (!settings.open && !admin) throw new UserError("Cửa hàng chưa mở bán nên chưa nhận đơn.");
  if (!(input.method in methods) || (input.method === "cod" && !settings.cod)) throw new UserError("Chọn phương thức thanh toán.");
  if (input.method === "bank" && !settings.bankAccount) throw new UserError("Cửa hàng chưa cài đặt tài khoản nhận tiền.");
  if (!/^[0-9a-f-]{36}$/i.test(input.requestId)) throw new UserError("Vui lòng tải lại trang rồi đặt hàng.");
  const wanted = new Map(input.lines.map((l) => [l.sku, l]));
  if (!wanted.size || wanted.size > 100) throw new UserError("Giỏ hàng đang trống.");
  await expireUnpaid();

  const placed = await db.tx(async (q) => {
    // Pressing the button twice must not make two orders: the second press waits for the first.
    await q.query("select pg_advisory_xact_lock(hashtextextended($1, 0))", [input.requestId]);
    const again = await q.query<{ code: string; access_key: string }>("select code, access_key from orders where request_id = $1", [input.requestId]);
    if (again[0]) return { ...again[0], total: 0, fresh: false };

    const rows = await q.query<{ sku: string; label: string; price: number; stock: number; product_id: string; name: string; published: boolean }>(
      `select v.sku, v.label, v.price, v.stock, v.product_id, p.name, p.published from variants v join products p on p.id = v.product_id
       where v.sku = any($1) order by v.sku for update of v`, [[...wanted.keys()]]);
    let subtotal = 0;
    for (const [sku, line] of wanted) {
      const row = rows.find((r) => r.sku === sku);
      if (!row?.published) throw new UserError("Một sản phẩm trong giỏ không còn bán. Hãy kiểm tra lại giỏ hàng.");
      if (!Number.isInteger(line.qty) || line.qty < 1) throw new UserError("Số lượng chưa đúng. Hãy kiểm tra lại giỏ hàng.");
      if (row.stock < line.qty) throw new UserError(row.stock ? `${row.name} chỉ còn ${row.stock} sản phẩm.` : `${row.name} vừa hết hàng.`);
      if (row.price !== line.price) throw new UserError(`Giá của ${row.name} vừa đổi thành ${vnd(row.price)}. Hãy kiểm tra lại giỏ hàng.`);
      subtotal += row.price * line.qty;
    }
    const voucher = input.voucher.trim().toUpperCase() || null;
    const discount = voucher ? await voucherDiscount(q, voucher, subtotal, true) : 0;
    const fee = shippingFee(settings, input.province, subtotal);
    if (fee === null) throw new UserError("Cửa hàng chưa cài đặt phí giao hàng nên chưa nhận đơn.");
    const total = subtotal - discount + fee;
    if (total < 1000 && input.method === "bank") throw new UserError("Tổng tiền quá nhỏ để chuyển khoản.");
    if (total > 499_999_999) throw new UserError("Đơn quá lớn để đặt trực tuyến. Hãy liên hệ cửa hàng.");

    const [o] = await q.query<{ id: number; code: string; access_key: string }>(
      `insert into orders (code, access_key, request_id, user_id, payment_method, name, phone, email, province, address, note, subtotal, discount, shipping_fee, total, voucher_code, is_test)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17) returning id, code, access_key`,
      [orderCode(), newToken(), input.requestId, user?.id ?? null, input.method, input.name, phoneDigits(input.phone), input.email || user?.email || null,
        input.province, input.address, input.note.slice(0, 500), subtotal, discount, fee, total, voucher, !settings.open]);
    for (const row of rows) {
      const { qty } = wanted.get(row.sku)!;
      await q.query("update variants set stock = stock - $2::int where sku = $1", [row.sku, qty]);
      await q.query("insert into order_items values ($1,$2,$3,$4,$5,$6,$7)", [o.id, row.sku, row.product_id, row.name, row.label, row.price, qty]);
    }
    if (voucher) await q.query("update vouchers set used = used + 1 where code = $1", [voucher]);
    await log(q, o.id, "Khách hàng", "Đã đặt hàng");
    return { code: o.code, access_key: o.access_key, total, fresh: true };
  });

  const path = `/dat-hang-thanh-cong?ma=${placed.code}&k=${placed.access_key}`;
  if (placed.fresh) {
    forgetCatalog();
    await sendMail(input.email || user?.email || null, `Đã nhận đơn ${placed.code}`,
      [`Cảm ơn bạn đã đặt hàng tại ${settings.name}.`, `Mã đơn: ${placed.code}. Tổng thanh toán: ${vnd(placed.total)}.`],
      { url: origin + path, label: "Xem đơn hàng và cách thanh toán" });
    await sendMail(settings.email, `Đơn mới ${placed.code}`, [`${input.name} vừa đặt đơn ${vnd(placed.total)}.`], { url: `${origin}/quan-tri/don-hang/${placed.code}`, label: "Mở đơn" });
  }
  return path;
}

/* ---------- Changing ---------- */

const lockOrder = async (q: Q, id: number) =>
  (await q.query<{ id: number; code: string; status: Status; payment_method: Method; payment_status: string; total: number; paid_amount: number; voucher_code: string | null; email: string | null; access_key: string }>(
    "select * from orders where id = $1 for update", [id]))[0];

const restock = (q: Q, id: number) =>
  q.query("update variants v set stock = v.stock + i.qty from order_items i where i.order_id = $1 and i.sku = v.sku", [id]);

async function cancel(q: Q, id: number, actor: string, message: string) {
  const [o] = await q.query<{ voucher_code: string | null }>("update orders set status = 'cancelled' where id = $1 returning voucher_code", [id]);
  await restock(q, id);
  if (o.voucher_code) await q.query("update vouchers set used = greatest(0, used - 1) where code = $1", [o.voucher_code]);
  await log(q, id, actor, message);
}

export async function customerCancel(id: number) {
  await db.tx(async (q) => {
    const o = await lockOrder(q, id);
    if (o.status !== "pending" || o.paid_amount > 0) throw new UserError("Đơn này đã được xử lý. Hãy liên hệ cửa hàng để hủy.");
    await cancel(q, id, "Khách hàng", "Khách đã hủy đơn");
  });
  forgetCatalog();
}

export async function moveOrder(id: number, to: string, admin: SessionUser, ship: { carrier: string; trackingCode: string; trackingUrl: string; restock: boolean }, origin: string) {
  const o = await db.tx(async (q) => {
    const o = await lockOrder(q, id);
    if (!nextStatuses[o.status].includes(to as Status)) throw new UserError(`Đơn đang ở trạng thái "${statuses[o.status]}". Hãy tải lại trang.`);
    const status = to as Status;
    if (["packing", "shipping"].includes(status) && o.payment_method === "bank" && o.payment_status !== "paid") {
      throw new UserError("Đơn chuyển khoản này chưa nhận đủ tiền. Xác nhận thanh toán trước khi chuẩn bị hàng.");
    }
    if (status === "cancelled") {
      await cancel(q, id, admin.name, "Cửa hàng đã hủy đơn");
      return o;
    }
    if (status === "shipping") {
      if (!ship.carrier) throw new UserError("Nhập đơn vị vận chuyển.");
      saveableUrl(ship.trackingUrl);
      await q.query("update orders set carrier = $2, tracking_code = $3, tracking_url = $4 where id = $1", [id, ship.carrier, ship.trackingCode || null, ship.trackingUrl || null]);
    }
    if (status === "returned" && ship.restock) await restock(q, id);
    await q.query("update orders set status = $2 where id = $1", [id, status]);
    await log(q, id, admin.name, status === "shipping" ? `Đã giao cho ${ship.carrier}${ship.trackingCode ? `, mã vận đơn ${ship.trackingCode}` : ""}` : statuses[status]);
    return o;
  });
  forgetCatalog();
  if (["shipping", "delivered", "cancelled"].includes(to)) {
    await sendMail(o.email, `Đơn ${o.code}: ${statuses[to as Status].toLowerCase()}`, [`Đơn ${o.code} của bạn: ${statuses[to as Status].toLowerCase()}.`],
      { url: `${origin}/don-hang/${o.code}?k=${o.access_key}`, label: "Xem đơn hàng" });
  }
}

const saveableUrl = (url: string) => {
  if (url && !/^https?:\/\//i.test(url)) throw new UserError("Đường dẫn theo dõi cần bắt đầu bằng https://.");
};

export async function updateShipment(id: number, admin: SessionUser, s: { carrier: string; trackingCode: string; trackingUrl: string }) {
  if (!s.carrier) throw new UserError("Nhập đơn vị vận chuyển.");
  saveableUrl(s.trackingUrl);
  await db.tx(async (q) => {
    await q.query("update orders set carrier = $2, tracking_code = $3, tracking_url = $4 where id = $1", [id, s.carrier, s.trackingCode || null, s.trackingUrl || null]);
    await log(q, id, admin.name, `Cập nhật vận chuyển: ${s.carrier}${s.trackingCode ? `, mã vận đơn ${s.trackingCode}` : ""}`);
  });
}

export const saveAdminNote = (id: number, note: string) => db.query("update orders set admin_note = $2 where id = $1", [id, note.slice(0, 2000)]);

/* ---------- Money ---------- */

/** Adds a sum to an order and marks it paid once the total is covered. Runs inside a transaction. */
async function credit(q: Q, orderId: number, amount: number, actor: string) {
  const o = await lockOrder(q, orderId);
  const paid = o.paid_amount + amount;
  await q.query("update orders set paid_amount = $2::int where id = $1", [orderId, paid]);
  if (amount < 0) {
    if (paid <= 0) await q.query("update orders set payment_status = 'refunded' where id = $1", [orderId]);
    await log(q, orderId, actor, `Đã hoàn ${vnd(-amount)}`);
    return null;
  }
  await log(q, orderId, actor, `Đã nhận ${vnd(amount)}${paid < o.total ? `, còn thiếu ${vnd(o.total - paid)}` : ""}`);
  if (paid < o.total || o.payment_status === "paid") return null;
  await q.query("update orders set payment_status = 'paid' where id = $1", [orderId]);
  if (o.status === "pending") {
    await q.query("update orders set status = 'confirmed' where id = $1", [orderId]);
    await log(q, orderId, actor, statuses.confirmed);
  }
  return o;
}

const paidMail = (o: Awaited<ReturnType<typeof credit>>, origin: string) =>
  o && sendMail(o.email, `Đã nhận thanh toán đơn ${o.code}`, [`Cửa hàng đã nhận đủ ${vnd(o.total)} cho đơn ${o.code}.`],
    { url: `${origin}/don-hang/${o.code}?k=${o.access_key}`, label: "Xem đơn hàng" });

/** A transfer reported by the bank. Safe to call again with the same id. */
export async function recordTransfer(t: { id: string; amount: number; content: string; reference: string; account: string }, origin: string) {
  const settings = await getSettings();
  const ours = t.account.replace(/\D/g, "") === settings.bankAccount;
  const code = ours ? codeIn(t.content) : null;
  const done = await db.tx(async (q) => {
    const [order] = code ? await q.query<{ id: number }>("select id from orders where code = $1", [code]) : [];
    const added = await q.query(
      `insert into payments (provider, provider_id, order_id, amount, content, reference, actor) values ('sepay', $1, $2, $3, $4, $5, 'SePay')
       on conflict (provider, provider_id) do nothing returning id`, [t.id, order?.id ?? null, t.amount, t.content.slice(0, 500), t.reference.slice(0, 100)]);
    return added.length && order ? credit(q, order.id, t.amount, "Ngân hàng") : null;
  });
  await paidMail(done, origin);
}

/** Money the owner has checked by hand: a transfer, cash on delivery, or a refund when negative. */
export async function recordManual(orderId: number, amount: number, reference: string, admin: SessionUser, origin: string) {
  if (!Number.isInteger(amount) || amount === 0 || Math.abs(amount) > 499_999_999) throw new UserError("Nhập số tiền lớn hơn 0.");
  const done = await db.tx(async (q) => {
    const o = await lockOrder(q, orderId);
    if (amount < 0 && -amount > o.paid_amount) throw new UserError(`Chỉ có thể hoàn tối đa ${vnd(o.paid_amount)}.`);
    await q.query("insert into payments (provider, provider_id, order_id, amount, reference, actor) values ('manual', $1, $2, $3, $4, $5)",
      [randomUUID(), orderId, amount, reference.slice(0, 100), admin.name]);
    return credit(q, orderId, amount, admin.name);
  });
  await paidMail(done, origin);
}

/** Ties a transfer with a wrong or missing note to its order. */
export async function matchPayment(paymentId: number, code: string, admin: SessionUser, origin: string) {
  const done = await db.tx(async (q) => {
    const [o] = await q.query<{ id: number }>("select id from orders where code = $1", [code.trim().toUpperCase()]);
    if (!o) throw new UserError("Không có đơn nào mang mã này.");
    const [p] = await q.query<{ amount: number }>("update payments set order_id = $2 where id = $1 and order_id is null returning amount", [paymentId, o.id]);
    if (!p) throw new UserError("Giao dịch này đã được gắn với một đơn.");
    return credit(q, o.id, p.amount, admin.name);
  });
  await paidMail(done, origin);
}

export interface Payment { id: number; provider: string; amount: number; content: string; reference: string; actor: string; at: Date; code: string | null }
const paymentRows = `select p.id, p.provider, p.amount, p.content, p.reference, p.actor, p.created_at as at, o.code from payments p left join orders o on o.id = p.order_id`;
export const listPayments = (onlyUnmatched: boolean) =>
  db.query<Payment>(`${paymentRows} ${onlyUnmatched ? "where p.order_id is null" : ""} order by p.id desc limit 200`);
export const paymentsOf = (orderId: number) => db.query<Payment>(`${paymentRows} where p.order_id = $1 order by p.id desc`, [orderId]);
