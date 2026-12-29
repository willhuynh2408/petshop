import { worlds } from "../data/taxonomy";
import { categoryOf, type Product } from "./product";
import { plain } from "./util";

export const suggestions = ["hạt chó", "pate mèo", "cát mèo", "lót chuồng hamster", "bánh chạy"];

/** Everyday words that do not appear in product names. */
const alias: Record<string, string> = { dog: "chó cún", cat: "mèo", hamster: "hamster chuột" };

const accented = (s: string) => s.toLowerCase().normalize("NFC").replace(/[,./]/g, " ").trim();
const spaced = (s: string) => ` ${s} `;

const build = (products: Product[]) =>
  products.map((product) => {
    const category = categoryOf(product);
    const rest = [
      worlds[product.species].name, alias[product.species], category?.name ?? "", category?.children.join(" ") ?? "",
      product.brand ?? "", product.short, ...product.variants.map((v) => v.label),
    ].join(" ");
    return {
      product,
      codes: [product.id, ...product.variants.map((v) => v.sku)].map((c) => c.toLowerCase()),
      marked: { name: spaced(accented(product.name)), rest: spaced(accented(rest)) },
      bare: { name: spaced(plain(accented(product.name))), rest: spaced(plain(accented(rest))) },
    };
  });
type Index = ReturnType<typeof build>;

const built = new WeakMap<Product[], Index>();
const indexOf = (products: Product[]) => {
  let index = built.get(products);
  if (!index) built.set(products, (index = build(products)));
  return index;
};

function rank(index: Index, words: string[], strict: boolean): Product[] {
  return index
    .map(({ product, marked, bare }) => {
      let score = 0;
      for (const w of words) {
        // A word typed with tone marks means exactly that word: "chó" is not "cho".
        const text = strict && plain(w) !== w ? marked : bare;
        const term = text === marked ? w : plain(w);
        if (text.name.includes(` ${term} `)) score += 4;
        else if (text.name.includes(` ${term}`)) score += 3;
        else if (text.rest.includes(` ${term}`)) score += 1;
        else return null;
      }
      if (bare.name.includes(` ${plain(words.join(" "))}`)) score += 3;
      return { product, score };
    })
    .filter((r) => r !== null)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.product);
}

/** Every word must match the start of a word. Falls back to ignoring tone marks. */
export function search(products: Product[], query: string): Product[] {
  const words = accented(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const index = indexOf(products);
  const code = query.trim().toLowerCase();
  const byCode = index.filter((e) => e.codes.includes(code)).map((e) => e.product);
  if (byCode.length) return byCode;
  const strict = rank(index, words, true);
  return strict.length ? strict : rank(index, words, false);
}
