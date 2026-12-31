import type { ProductDetail, Product } from "../lib/product";
import { defaultSettings, type Settings } from "../lib/shop";
import { worlds, type Species } from "../data/taxonomy";
import { plain } from "../lib/util";
import { db, UserError, type Q } from "./db";

const columns = `p.id, p.slug, p.name, p.species, p.category, p.brand, p.art, p.short, p.variant_label as "variantLabel",
  p.facets, p.featured, p.consumable, p.added_at::text as "addedAt",
  (select coalesce(json_agg(json_build_object('sku', v.sku, 'label', v.label, 'price', v.price, 'compareAt', v.compare_at, 'stock', v.stock)
     order by v.position), '[]') from variants v where v.product_id = p.id) as variants,
  (select coalesce(json_agg(i.id order by i.position), '[]') from product_images i where i.product_id = p.id) as images,
  (select round(avg(r.rating), 1)::float8 from reviews r where r.product_id = p.id and r.visible) as rating,
  (select count(*)::int from reviews r where r.product_id = p.id and r.visible) as "reviewsCount"`;

// The catalogue is on every page, so it is kept in memory for a few seconds.
// Stock and price are always checked again in the database when an order is placed.
let cache: { at: number; value: Promise<{ products: Product[]; settings: Settings }> } | null = null;

export const forgetCatalog = () => void (cache = null);

export function getShopData() {
  if (!cache || Date.now() - cache.at > 10_000) {
    const value = Promise.all([
      db.query<Product>(`select ${columns} from products p where p.published and exists (select 1 from variants v where v.product_id = p.id) order by p.position`),
      getSettings(),
    ]).then(([products, settings]) => ({ products, settings }));
    value.catch(forgetCatalog);
    cache = { at: Date.now(), value };
  }
  return cache.value;
}

export async function getSettings(): Promise<Settings> {
  const [row] = await db.query<{ value: Partial<Settings> }>("select value from settings where id = 1");
  return { ...defaultSettings, ...row?.value };
}

export async function saveSettings(value: Settings) {
  await db.query("insert into settings values (1, $1::jsonb) on conflict (id) do update set value = excluded.value", [JSON.stringify(value)]);
  forgetCatalog();
}

const detail = `${columns}, p.specs, p.usage, p.caution, p.published`;

export async function getProduct(slug: string) {
  const [p] = await db.query<ProductDetail>(`select ${detail} from products p where p.slug = $1 and p.published`, [slug]);
  return p?.variants.length ? p : null;
}
export async function getProductForAdmin(id: string) {
  return (await db.query<ProductDetail>(`select ${detail} from products p where p.id = $1`, [id]))[0] ?? null;
}
export const listProductsForAdmin = () => db.query<ProductDetail>(`select ${detail} from products p order by p.position`);

/* ---------- Admin editing ---------- */

export interface ProductInput extends Omit<ProductDetail, "images" | "rating" | "reviewsCount" | "variants"> {
  /** stockWas is the number the form was opened with, so sales made meanwhile are not undone. */
  variants: { sku: string; label: string; price: number; compareAt: number | null; stock: number; stockWas: number }[];
}

export const slugify = (s: string) => plain(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export async function saveProduct(p: ProductInput, isNew: boolean) {
  await db.tx((q) => writeProduct(q, p, isNew));
  forgetCatalog();
}

export async function writeProduct(q: Q, p: ProductInput, isNew: boolean) {
  if (!/^[A-Z0-9-]{2,30}$/.test(p.id)) throw new UserError("Mã sản phẩm chỉ gồm chữ in hoa, số và dấu gạch ngang.");
  if (!p.name || !p.slug) throw new UserError("Nhập tên sản phẩm.");
  if (!worlds[p.species as Species]?.categories.some((c) => c.slug === p.category)) throw new UserError("Chọn danh mục thuộc đúng loài.");
  if (!p.variants.length) throw new UserError("Cần ít nhất một loại có mã SKU.");
  if (new Set(p.variants.map((v) => v.sku)).size !== p.variants.length) throw new UserError("Mã SKU bị trùng.");
  for (const v of p.variants) {
    if (!/^[A-Z0-9-]{2,40}$/.test(v.sku) || !v.label) throw new UserError("Mỗi loại cần mã SKU (chữ in hoa, số, gạch ngang) và tên.");
    if (![v.price, v.stock].every((n) => Number.isInteger(n) && n >= 0 && n < 2e9)) throw new UserError(`Giá và tồn kho của ${v.sku} phải là số nguyên không âm.`);
    if (v.compareAt !== null && !(v.compareAt > v.price)) throw new UserError(`Giá gốc của ${v.sku} phải cao hơn giá bán.`);
  }
  const taken = await q.query("select 1 from products where (slug = $1 and id <> $2) or (id = $2 and $3)", [p.slug, p.id, isNew]);
  if (taken.length) throw new UserError("Mã hoặc đường dẫn này đã có sản phẩm khác dùng.");
  const clash = await q.query<{ sku: string }>("select sku from variants where sku = any($1) and product_id <> $2", [p.variants.map((v) => v.sku), p.id]);
  if (clash.length) throw new UserError(`SKU ${clash[0].sku} thuộc sản phẩm khác.`);
  await q.query(
    `insert into products (id, slug, name, species, category, brand, art, short, variant_label, specs, usage, caution, facets, featured, consumable, published, added_at)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb,$11,$12,$13::jsonb,$14,$15,$16,$17::date)
     on conflict (id) do update set slug=$2, name=$3, species=$4, category=$5, brand=$6, art=$7, short=$8, variant_label=$9, specs=$10::jsonb,
       usage=$11, caution=$12, facets=$13::jsonb, featured=$14, consumable=$15, published=$16, added_at=$17::date, updated_at=now()`,
    [p.id, p.slug, p.name, p.species, p.category, p.brand, p.art, p.short, p.variantLabel, JSON.stringify(p.specs), p.usage, p.caution,
      JSON.stringify(p.facets), p.featured, p.consumable, p.published, p.addedAt],
  );
  await q.query("delete from variants where product_id = $1 and not (sku = any($2))", [p.id, p.variants.map((v) => v.sku)]);
  for (const [i, v] of p.variants.entries()) {
    await q.query(
      `insert into variants (sku, product_id, label, price, compare_at, stock, position) values ($1,$2,$3,$4,$5,$6,$7)
       on conflict (sku) do update set label=$3, price=$4, compare_at=$5, position=$7, stock = greatest(0, variants.stock + $6 - $8::int)`,
      [v.sku, p.id, v.label, v.price, v.compareAt, v.stock, i, v.stockWas],
    );
  }
}

export async function deleteProduct(id: string) {
  await db.query("delete from products where id = $1", [id]);
  forgetCatalog();
}

const imageKinds: [type: string, test: (b: Uint8Array) => boolean][] = [
  ["image/jpeg", (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff],
  ["image/png", (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47],
  ["image/webp", (b) => String.fromCharCode(...b.subarray(0, 4)) === "RIFF" && String.fromCharCode(...b.subarray(8, 12)) === "WEBP"],
];

export async function addImage(productId: string, file: File) {
  if (file.size > 2_000_000) throw new UserError("Ảnh cần nhỏ hơn 2 MB.");
  const bytes = Buffer.from(await file.arrayBuffer());
  // Trust the bytes, not the name or type the browser sent.
  const kind = imageKinds.find(([, test]) => test(bytes));
  if (!kind) throw new UserError("Chỉ nhận ảnh JPG, PNG hoặc WebP.");
  const [{ n }] = await db.query<{ n: number }>("select count(*)::int as n from product_images where product_id = $1", [productId]);
  if (n >= 8) throw new UserError("Mỗi sản phẩm có tối đa 8 ảnh.");
  await db.query("insert into product_images (product_id, type, data) values ($1, $2, $3)", [productId, kind[0], bytes]);
  forgetCatalog();
}

export async function deleteImage(productId: string, id: string) {
  await db.query("delete from product_images where id::text = $1 and product_id = $2", [id, productId]);
  forgetCatalog();
}

export async function getImage(id: string) {
  return (await db.query<{ type: string; data: Uint8Array }>("select type, data from product_images where id::text = $1", [id]))[0] ?? null;
}
