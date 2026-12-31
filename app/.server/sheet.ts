import { speciesOrder, worlds } from "../data/taxonomy";
import type { ProductDetail } from "../lib/product";
import { plain, wholeNumber } from "../lib/util";
import { db, UserError } from "./db";
import { forgetCatalog, listProductsForAdmin, slugify, writeProduct, type ProductInput } from "./catalog";

/* The whole catalogue as a spreadsheet: one row for each SKU. */

const COLUMNS = [
  "Mã sản phẩm", "Tên sản phẩm", "Loài", "Danh mục", "Thương hiệu", "Mô tả ngắn", "Đang bán", "Hàng mua lại", "Khách chọn theo",
  "SKU", "Tên loại", "Giá bán", "Giá gốc", "Tồn kho", "Thông số", "Bộ lọc", "Cách dùng", "Lưu ý",
] as const;
type Column = (typeof COLUMNS)[number];
const REQUIRED: Column[] = ["Mã sản phẩm", "Tên sản phẩm", "Loài", "Danh mục", "SKU", "Tên loại", "Giá bán", "Tồn kho"];

/** "Nhãn: nội dung" on each line. Shared with the product form. */
export const linesOf = (s: string) => s.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
const pair = (line: string): [string, string] => {
  const i = line.indexOf(":");
  return i < 0 ? [line, ""] : [line.slice(0, i).trim(), line.slice(i + 1).trim()];
};
export const readSpecs = (s: string): ProductDetail["specs"] => linesOf(s).map(pair).map(([k, v]) => [k, v || null]);
export const readFacets = (s: string): ProductDetail["facets"] =>
  Object.fromEntries(linesOf(s).map(pair).filter(([, v]) => v).map(([k, v]) => [k, v.split(";").map((x) => x.trim()).filter(Boolean)]));

export async function exportCatalog(separator: "," | ";") {
  const cell = (v: string | number) => (/["\n\r,;]/.test(String(v)) ? `"${String(v).replaceAll('"', '""')}"` : String(v));
  const yes = (b: boolean) => (b ? "có" : "không");
  const rows = (await listProductsForAdmin()).flatMap((p) => p.variants.map((v) => [
    p.id, p.name, worlds[p.species].name, worlds[p.species].categories.find((c) => c.slug === p.category)?.name ?? "", p.brand ?? "", p.short,
    yes(p.published), yes(p.consumable), p.variantLabel, v.sku, v.label, v.price, v.compareAt ?? "", v.stock,
    p.specs.map(([k, x]) => `${k}: ${x ?? ""}`).join("\n"), Object.entries(p.facets).map(([k, x]) => `${k}: ${x.join("; ")}`).join("\n"), p.usage, p.caution,
  ]));
  // The mark at the start tells Excel that the file is UTF-8.
  return "\uFEFF" + [[...COLUMNS], ...rows].map((r) => r.map(cell).join(separator)).join("\r\n");
}

/** Reads comma, semicolon or tab separated text with quoted cells. */
export function parseSheet(text: string): string[][] {
  const src = text.replace(/^\uFEFF/, "");
  const head = src.slice(0, src.search(/[\r\n]|$/));
  const separator = ["\t", ";", ","].sort((a, b) => head.split(b).length - head.split(a).length)[0];
  const rows: string[][] = [[]];
  let cell = "", quoted = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quoted) {
      if (c !== '"') cell += c;
      else if (src[i + 1] === '"') { cell += '"'; i++; } else quoted = false;
    } else if (c === '"' && !cell) quoted = true;
    else if (c === separator) { rows.at(-1)!.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && src[i + 1] === "\n") i++;
      rows.at(-1)!.push(cell); cell = ""; rows.push([]);
    } else cell += c;
  }
  rows.at(-1)!.push(cell);
  return rows.map((r) => r.map((x) => x.trim())).filter((r) => r.some(Boolean));
}

/** Saves every product in the file, or none of them. */
export async function importCatalog(file: File, hideOthers: boolean) {
  if (file.size > 3_000_000) throw new UserError("Tệp cần nhỏ hơn 3 MB.");
  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer());
  } catch {
    throw new UserError('Tệp bị lỗi dấu tiếng Việt. Trong Excel, hãy lưu dạng "CSV UTF-8".');
  }
  const [head = [], ...rows] = parseSheet(text);
  const at = Object.fromEntries(COLUMNS.map((c) => [c, head.findIndex((h) => plain(h) === plain(c))])) as Record<Column, number>;
  const lost = REQUIRED.filter((c) => at[c] < 0);
  if (lost.length) throw new UserError(`Tệp thiếu cột: ${lost.join(", ")}. Hãy bắt đầu từ tệp tải về ở trang này.`);
  if (!rows.length) throw new UserError("Tệp chưa có sản phẩm nào.");
  if (rows.length > 2000) throw new UserError("Mỗi tệp có tối đa 2000 dòng.");

  const groups = new Map<string, { row: number; get: (c: Column) => string }[]>();
  rows.forEach((r, i) => {
    const line = { row: i + 2, get: (c: Column) => (at[c] < 0 ? "" : (r[at[c]] ?? "")) };
    const id = line.get("Mã sản phẩm").toUpperCase();
    if (!id) throw new UserError(`Dòng ${line.row}: thiếu mã sản phẩm.`);
    groups.set(id, [...(groups.get(id) ?? []), line]);
  });

  const existing = await listProductsForAdmin();
  const slugs = new Map(existing.map((p) => [p.slug, p.id]));
  const flag = (s: string, otherwise: boolean) => (s ? ["co", "x", "1", "yes", "true"].includes(plain(s)) : otherwise);

  await db.tx(async (q) => {
    for (const [id, lines] of groups) {
      const [first] = lines, { get } = first;
      const old = existing.find((p) => p.id === id);
      const fail = (why: string) => { throw new UserError(`Dòng ${first.row} (${id}): ${why}`); };
      const species = speciesOrder.find((s) => [plain(worlds[s].name), s].includes(plain(get("Loài")))) ?? fail("cột Loài cần là Chó, Mèo hoặc Hamster.");
      const names = worlds[species].categories;
      const category = names.find((c) => plain(c.name) === plain(get("Danh mục"))) ?? fail(`danh mục cần là một trong: ${names.map((c) => c.name).join(", ")}.`);
      const stock = await q.query<{ sku: string; stock: number }>("select sku, stock from variants where product_id = $1 for update", [id]);
      // A column that is not in the file leaves what is saved.
      const keep = (c: Column, saved: string | undefined) => (at[c] < 0 ? saved ?? "" : get(c));
      let slug = old?.slug ?? slugify(get("Tên sản phẩm"));
      if ((slugs.get(slug) ?? id) !== id) slug = `${slug}-${slugify(id)}`;
      slugs.set(slug, id);
      const input: ProductInput = {
        id, slug, species, category: category.slug, name: get("Tên sản phẩm").slice(0, 150),
        brand: keep("Thương hiệu", old?.brand ?? "") || null, short: keep("Mô tả ngắn", old?.short).slice(0, 300),
        art: old?.art ?? existing.find((p) => p.species === species && p.category === category.slug)?.art ?? "treats",
        variantLabel: get("Khách chọn theo") || old?.variantLabel || "Loại",
        published: flag(get("Đang bán"), old?.published ?? true), consumable: flag(get("Hàng mua lại"), old?.consumable ?? false),
        featured: old?.featured ?? false, addedAt: old?.addedAt ?? null,
        specs: at["Thông số"] < 0 ? old?.specs ?? [] : readSpecs(get("Thông số")),
        facets: at["Bộ lọc"] < 0 ? old?.facets ?? {} : readFacets(get("Bộ lọc")),
        usage: keep("Cách dùng", old?.usage), caution: keep("Lưu ý", old?.caution),
        variants: lines.map((l) => {
          const sku = l.get("SKU").toUpperCase();
          return {
            sku, label: l.get("Tên loại"), price: wholeNumber(l.get("Giá bán")), compareAt: l.get("Giá gốc") ? wholeNumber(l.get("Giá gốc")) : null,
            // The number in the file replaces the one in the shop.
            stock: wholeNumber(l.get("Tồn kho")), stockWas: stock.find((s) => s.sku === sku)?.stock ?? 0,
          };
        }),
      };
      try {
        await writeProduct(q, input, !old);
      } catch (e) {
        if (e instanceof UserError) fail(e.message);
        throw e;
      }
    }
    if (hideOthers) await q.query("update products set published = false where not (id = any($1))", [[...groups.keys()]]);
  });
  forgetCatalog();
  return groups.size;
}
