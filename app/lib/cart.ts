import type { Product, Variant } from "./product";
import { useShop } from "./shop";
import { createStore } from "./util";

export interface CartLine {
  sku: string;
  qty: number;
  /** Price when added, to tell the customer if it changed. */
  priceSeen: number;
}

const isCart = (v: unknown): v is CartLine[] =>
  Array.isArray(v) && v.every((l) => typeof l?.sku === "string" && l.qty > 0 && typeof l.priceSeen === "number");

const cart = createStore<CartLine[]>("petshop.cart", [], isCart);

export function useCart() {
  const raw = cart.use();
  const { products } = useShop();
  const bySku = new Map<string, { product: Product; variant: Variant }>();
  if (raw.length) products.forEach((product) => product.variants.forEach((variant) => bySku.set(variant.sku, { product, variant })));
  const lines = raw.flatMap((l) => {
    const found = bySku.get(l.sku);
    if (!found) return [];
    const { product, variant } = found;
    return [{
      ...l, product, variant,
      subtotal: variant.price * l.qty,
      short: l.qty > variant.stock,
      priceChanged: l.priceSeen !== variant.price,
    }];
  });
  return {
    lines,
    count: lines.reduce((n, l) => n + l.qty, 0),
    total: lines.reduce((n, l) => n + l.subtotal, 0),
    hasProblem: lines.some((l) => l.short),
  };
}

/** Adds up to the stock available. Returns how many were really added. */
export function addToCart(variant: Variant, qty = 1): number {
  const lines = cart.get();
  const have = lines.find((l) => l.sku === variant.sku)?.qty ?? 0;
  const added = Math.max(0, Math.min(qty, variant.stock - have));
  if (!added) return 0;
  cart.set(
    have
      ? lines.map((l) => (l.sku === variant.sku ? { ...l, qty: l.qty + added } : l))
      : [...lines, { sku: variant.sku, qty: added, priceSeen: variant.price }],
  );
  return added;
}

export function setQty(sku: string, qty: number) {
  const lines = cart.get();
  cart.set(qty < 1 ? lines.filter((l) => l.sku !== sku) : lines.map((l) => (l.sku === sku ? { ...l, qty } : l)));
}

export const acceptPrices = (current: { sku: string; variant: Variant }[]) =>
  cart.set(cart.get().map((l) => ({ ...l, priceSeen: current.find((c) => c.sku === l.sku)?.variant.price ?? l.priceSeen })));

/** Removes what was just ordered. */
export const removeOrdered = (skus: string[]) => {
  const left = cart.get().filter((l) => !skus.includes(l.sku));
  if (left.length !== cart.get().length) cart.set(left);
};
