import type { ArtName } from "../components/ProductArt";
import { worlds, type Species } from "../data/taxonomy";

export interface Variant {
  sku: string;
  label: string;
  price: number;
  compareAt: number | null;
  stock: number;
}

/** What every page knows about a product. */
export interface Product {
  id: string;
  slug: string;
  name: string;
  species: Species;
  category: string;
  brand: string | null;
  /** Drawing shown until the shop uploads photos. */
  art: ArtName;
  /** Photo ids, served from /anh/:id. */
  images: string[];
  short: string;
  variantLabel: string;
  variants: Variant[];
  facets: Record<string, string[]>;
  featured: boolean;
  consumable: boolean;
  addedAt: string | null;
  rating: number | null;
  reviewsCount: number;
}

/** The rest, loaded on the product page. */
export interface ProductDetail extends Product {
  specs: [label: string, value: string | null][];
  usage: string;
  caution: string;
  published: boolean;
}

export const inStock = (p: Product) => p.variants.some((v) => v.stock > 0);
export const minPrice = (p: Product) => Math.min(...p.variants.map((v) => v.price));
export const isOnOffer = (p: Product) => p.variants.some((v) => v.compareAt !== null && v.compareAt > v.price);
export const defaultVariant = (p: Product) => p.variants.find((v) => v.stock > 0) ?? p.variants[0];
export const categoryOf = (p: Product) => worlds[p.species].categories.find((c) => c.slug === p.category);

/** Categories that hold at least one product. Empty ones stay out of navigation. */
export const activeCategories = (products: Product[], s: Species) =>
  worlds[s].categories.filter((c) => products.some((p) => p.species === s && p.category === c.slug));

export const brandsOf = (products: Product[]) => [...new Set(products.flatMap((p) => p.brand ?? []))].sort();
export const newArrivals = (products: Product[]) =>
  products.filter((p) => p.addedAt).sort((a, b) => b.addedAt!.localeCompare(a.addedAt!));
