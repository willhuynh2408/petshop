import { getSku } from "../data/products";
import type { CartLine } from "./cart";
import { createStore } from "./util";

/**
 * The seam for a real order backend. This version keeps test orders in the
 * visitor's browser and sends nothing to the shop. To go live, replace the
 * bodies of placeOrder and findOrder with API calls and keep the signatures.
 */

export const statuses = {
  pending: "Chờ xác nhận",
  confirmed: "Đã xác nhận",
  packing: "Đang chuẩn bị",
  shipping: "Đang giao",
  delivered: "Giao thành công",
  cancelled: "Đã hủy",
  returning: "Đang xử lý đổi trả",
} as const;

/** The normal path of an order. Cancelled and returning sit outside it. */
export const journey = ["pending", "confirmed", "packing", "shipping", "delivered"] as const;

export interface Customer {
  name: string;
  phone: string;
  email: string;
  address: string;
  note: string;
}

export interface Order {
  code: string;
  createdAt: string;
  status: keyof typeof statuses;
  customer: Customer;
  payment: string | null;
  lines: { sku: string; name: string; variant: string; price: number; qty: number }[];
  total: number;
}

const isOrders = (v: unknown): v is Order[] => Array.isArray(v) && v.every((o) => typeof o?.code === "string" && Array.isArray(o.lines));
const store = createStore<Order[]>("petshop.orders", [], isOrders);

export const useOrders = store.use;

const digits = (s: string) => s.replace(/\D/g, "").replace(/^84/, "0");

export async function placeOrder(cart: Pick<CartLine, "sku" | "qty">[], customer: Customer, payment: string | null): Promise<Order> {
  const lines = cart.map(({ sku, qty }) => {
    const found = getSku(sku);
    if (!found || found.variant.stock < qty) throw new Error("stock");
    return { sku, name: found.product.name, variant: found.variant.label, price: found.variant.price, qty };
  });
  if (!lines.length) throw new Error("empty");

  const now = new Date();
  const day = `${now.getFullYear() % 100}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  const tail = Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[b % 32]).join("");
  const order: Order = {
    code: `BB${day}${tail}`,
    createdAt: now.toISOString(),
    status: "pending",
    customer,
    payment,
    lines,
    total: lines.reduce((n, l) => n + l.price * l.qty, 0),
  };
  if (!store.set([order, ...store.get()])) throw new Error("storage");
  return order;
}

export async function findOrder(code: string, phone: string): Promise<Order | null> {
  const wanted = code.trim().toUpperCase();
  return store.get().find((o) => o.code === wanted && digits(o.customer.phone) === digits(phone)) ?? null;
}

export const isPhone = (s: string) => /^0\d{9}$/.test(digits(s));