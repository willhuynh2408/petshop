import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router";
import type { Combo } from "../data/content";
import { defaultVariant, getProductById, inStock, minPrice, type Product, type Variant } from "../data/products";
import { speciesOrder, worlds } from "../data/taxonomy";
import { addToCart } from "../lib/cart";
import type { Crumb } from "../lib/meta";
import { flyToCart, markMorph } from "../lib/motion";
import { useHydrated, vnd } from "../lib/util";
import { DoorShape } from "./Pets";
import { ProductArt } from "./ProductArt";
import { notify } from "./Shell";

export function Crumbs({ items }: { items: Crumb[] }) {
  return (
    <nav className="crumbs" aria-label="Đường dẫn">
      <ol>
        <li><Link to="/" viewTransition>Trang chủ</Link></li>
        {items.map((c) => <li key={c.name}>{c.to ? <Link to={c.to} viewTransition>{c.name}</Link> : <span aria-current="page">{c.name}</span>}</li>)}
      </ol>
    </nav>
  );
}

export function Price({ variant, from }: { variant: Variant; from?: boolean }) {
  const cut = variant.compareAt && variant.compareAt > variant.price ? variant.compareAt : null;
  return (
    <span className="price">
      {from && <small>Từ </small>}{vnd(variant.price)}
      {cut && <><s>{vnd(cut)}</s><em>Giảm {Math.round((1 - variant.price / cut) * 100)}%</em></>}
    </span>
  );
}

/** Adds, animates and tells the customer what happened. */
export function buy(product: Product, variant: Variant, qty: number, art?: Element | null) {
  const added = addToCart(variant.sku, qty);
  if (added) flyToCart(art);
  notify(
    !added ? `Giỏ đã có đủ số lượng còn lại của ${product.name}.`
      : added < qty ? `Chỉ còn ${added} sản phẩm, đã thêm hết vào giỏ.`
      : `Đã thêm ${product.name} vào giỏ.`,
  );
  return added;
}

/* ---------- Card ---------- */

export function ProductCard({ product, action }: { product: Product; action?: string }) {
  const art = useRef<HTMLDivElement>(null);
  const to = `/san-pham/${product.slug}`;
  const available = inStock(product);
  const variant = defaultVariant(product);
  const choose = product.variants.length > 1;
  const cheapest = product.variants.find((v) => v.price === minPrice(product))!;
  return (
    <article className="card" data-world={product.species} data-out={!available || undefined}>
      <div className="card-stage">
        <DoorShape species={product.species} className="card-door" />
        <div ref={art} data-morph className="card-art"><ProductArt name={product.art} /></div>
      </div>
      <h3><Link to={to} viewTransition onClick={() => markMorph(art.current)}>{product.name}</Link></h3>
      <p className="card-variant">
        {product.brand && <>{product.brand}, </>}
        {choose ? `${product.variants.length} loại: ${product.variants.map((v) => v.label.split(", ")[0]).join("; ")}` : variant.label}
      </p>
      <Price variant={cheapest} from={choose && product.variants.some((v) => v.price !== cheapest.price)} />
      {!available ? <button className="button quiet" disabled>Hết hàng</button>
        : choose ? <Link className="button quiet" to={to} viewTransition aria-label={`Chọn loại ${product.name}`} onClick={() => markMorph(art.current)}>Chọn loại</Link>
        : <button className="button quiet" aria-label={`Thêm ${product.name} vào giỏ`} onClick={() => buy(product, variant, 1, art.current?.firstElementChild)}>{action ?? "Thêm vào giỏ"}</button>}
    </article>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  return <ul className="grid">{products.map((p) => <li key={p.id}><ProductCard product={p} /></li>)}</ul>;
}

/* ---------- Listing with filters ---------- */

const priceBands: Record<string, [label: string, min: number, max: number]> = {
  "duoi-100": ["Dưới 100.000 ₫", 0, 100000],
  "100-300": ["100.000 – 300.000 ₫", 100000, 300000],
  "tren-300": ["Trên 300.000 ₫", 300000, Infinity],
};

const sorts: Record<string, [label: string, fn: (a: Product, b: Product) => number]> = {
  "gia-tang": ["Giá thấp đến cao", (a, b) => minPrice(a) - minPrice(b)],
  "gia-giam": ["Giá cao đến thấp", (a, b) => minPrice(b) - minPrice(a)],
  "moi-nhat": ["Mới nhất", (a, b) => (b.addedAt ?? "").localeCompare(a.addedAt ?? "")],
};

const PAGE = 12;

export function Listing({ products, empty, askSpecies }: { products: Product[]; empty?: ReactNode; askSpecies?: boolean }) {
  const [urlParams, setUrlParams] = useSearchParams();
  // Shows the choice at once, before the router has updated the URL.
  const [pending, setPending] = useState<URLSearchParams | null>(null);
  useEffect(() => setPending(null), [urlParams]);
  const params = pending ?? urlParams;
  const setParams = (next: URLSearchParams) => {
    setPending(next);
    setUrlParams(next, { replace: true, preventScrollReset: true });
  };
  const hydrated = useHydrated();
  const [shown, setShown] = useState(PAGE);
  const filters = useRef<HTMLDetailsElement>(null);
  // Open beside the grid, folded above it on small screens.
  useEffect(() => {
    if (filters.current && !matchMedia("(min-width: 60rem)").matches) filters.current.open = false;
  }, []);
  // Prerendered HTML has no query, so filters apply only after hydration.
  const q = hydrated ? params : new URLSearchParams();

  const facets = new Map<string, Set<string>>();
  products.forEach((p) => Object.entries(p.facets).forEach(([k, vs]) => vs.forEach((v) => facets.set(k, (facets.get(k) ?? new Set()).add(v)))));
  if (new Set(products.map((p) => p.brand).filter(Boolean)).size > 1) facets.set("Thương hiệu", new Set(products.flatMap((p) => p.brand ?? [])));
  // A filter with one possible answer is no choice. Mixed-species lists filter by pet instead.
  const useful = askSpecies ? [] : [...facets].filter(([, vs]) => vs.size > 1);

  const toggle = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    const has = next.getAll(key);
    next.delete(key);
    (has.includes(value) ? has.filter((v) => v !== value) : [...has, value]).forEach((v) => next.append(key, v));
    setParams(next);
    setShown(PAGE);
  };
  const setOne = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next);
    setShown(PAGE);
  };

  const pets = askSpecies ? q.getAll("be") : [];
  const band = priceBands[q.get("gia") ?? ""];
  const onlyStock = q.get("con-hang") === "1";
  const picked = useful.map(([k]) => [k, q.getAll(k)] as const).filter(([, vs]) => vs.length);
  const active = pets.length + picked.reduce((n, [, vs]) => n + vs.length, 0) + (band ? 1 : 0) + (onlyStock ? 1 : 0);

  const matches = products.filter((p) =>
    (!pets.length || pets.includes(worlds[p.species].slug)) &&
    (!onlyStock || inStock(p)) &&
    (!band || p.variants.some((v) => v.price >= band[1] && v.price < band[2])) &&
    picked.every(([k, vs]) => vs.some((v) => (k === "Thương hiệu" ? p.brand === v : p.facets[k]?.includes(v)))));
  const sort = sorts[q.get("sap-xep") ?? ""];
  if (sort) matches.sort(sort[1]);

  const reset = () => {
    const next = new URLSearchParams();
    for (const keep of ["q", "sap-xep"]) if (params.get(keep)) next.set(keep, params.get(keep)!);
    setParams(next);
  };

  if (!products.length) return <>{empty}</>;
  const hasDates = products.some((p) => p.addedAt);
  const counted = (n: number) => <span className="muted">{n}</span>;

  return (
    <div className="listing">
      <details className="filters" open ref={filters}>
        <summary>Bộ lọc{active > 0 && ` (${active})`}</summary>
        {askSpecies && (
          <fieldset><legend>Thú cưng</legend>
            {speciesOrder.map((s) => {
              const n = products.filter((p) => p.species === s).length;
              return n > 0 && <label key={s}><input type="checkbox" checked={pets.includes(worlds[s].slug)} onChange={() => toggle("be", worlds[s].slug)} />{worlds[s].name}{counted(n)}</label>;
            })}
          </fieldset>
        )}
        <fieldset><legend>Giá</legend>
          <label><input type="radio" name="gia" checked={!band} onChange={() => setOne("gia", null)} />Mọi mức giá</label>
          {Object.entries(priceBands).map(([k, [label]]) => (
            <label key={k}><input type="radio" name="gia" checked={band === priceBands[k]} onChange={() => setOne("gia", k)} />{label}</label>
          ))}
        </fieldset>
        {useful.map(([k, vs]) => (
          <fieldset key={k}><legend>{k}</legend>
            {[...vs].map((v) => <label key={v}><input type="checkbox" checked={q.getAll(k).includes(v)} onChange={() => toggle(k, v)} />{v}</label>)}
          </fieldset>
        ))}
        <fieldset><legend>Tình trạng</legend>
          <label><input type="checkbox" checked={onlyStock} onChange={() => setOne("con-hang", onlyStock ? null : "1")} />Còn hàng</label>
        </fieldset>
      </details>

      <div className="results">
        <div className="results-bar">
          <p role="status">{matches.length} sản phẩm</p>
          {active > 0 && <button type="button" className="text-button" onClick={reset}>Xóa bộ lọc</button>}
          <label>Sắp xếp
            <select value={sort ? q.get("sap-xep")! : ""} onChange={(e) => setOne("sap-xep", e.target.value || null)}>
              <option value="">Liên quan</option>
              {Object.entries(sorts).filter(([k]) => k !== "moi-nhat" || hasDates).map(([k, [label]]) => <option key={k} value={k}>{label}</option>)}
            </select>
          </label>
        </div>
        {matches.length ? (
          <MotionConfig reducedMotion="user" transition={{ type: "spring", stiffness: 420, damping: 38 }}>
            <ul className="grid">
              <AnimatePresence mode="popLayout" initial={false}>
                {matches.slice(0, shown).map((p) => (
                  <motion.li key={p.id} layout="position" initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.14 } }}>
                    <ProductCard product={p} />
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </MotionConfig>
        ) : (
          <div className="empty"><p>Chưa tìm thấy sản phẩm phù hợp. Hãy thử bỏ bớt bộ lọc hoặc tìm bằng từ khóa khác.</p><button className="button" onClick={reset}>Xóa bộ lọc</button></div>
        )}
        {matches.length > shown && <button className="button quiet more" onClick={() => setShown(shown + PAGE)}>Xem thêm {Math.min(PAGE, matches.length - shown)} sản phẩm</button>}
      </div>
    </div>
  );
}

/* ---------- Combo ---------- */

export function ComboStage({ combo, heading: H = "h3" }: { combo: Combo; heading?: "h2" | "h3" }) {
  const stage = useRef<HTMLDivElement>(null);
  const parts = combo.items.map((id) => {
    const product = getProductById(id)!;
    return { product, variant: defaultVariant(product) };
  });
  const missing = parts.filter((p) => !inStock(p.product));
  const total = parts.reduce((n, p) => n + p.variant.price, 0);

  const addAll = () => {
    const arts = stage.current?.querySelectorAll("svg");
    let added = 0;
    parts.forEach((p, i) => {
      if (!addToCart(p.variant.sku)) return;
      added++;
      setTimeout(() => flyToCart(arts?.[i]), i * 90);
    });
    notify(added === parts.length ? `Đã thêm ${added} món của bộ ${combo.name} vào giỏ.` : `Đã thêm ${added} trên ${parts.length} món. Các món còn lại đã đủ số lượng trong giỏ.`);
  };

  return (
    <div className="combo" data-world={combo.species ?? "all"}>
      <MotionConfig reducedMotion="user">
        <div className="combo-stage" data-count={parts.length} ref={stage}>
          {parts.map((p, i) => (
            <div key={combo.slug + p.product.id} className="combo-shelf"><motion.div className="combo-item"
              initial={{ y: -260, opacity: 0, rotate: i % 2 ? 9 : -9 }} animate={{ y: 0, opacity: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 19, delay: i * 0.07, opacity: { duration: 0.15, delay: i * 0.07 } }}>
              <ProductArt name={p.product.art} />
            </motion.div></div>
          ))}
        </div>
      </MotionConfig>
      <div className="combo-info">
        <H>{combo.name}</H>
        <p>{combo.description}{combo.note && ` ${combo.note}`}</p>
        <ul>
          {parts.map(({ product, variant }) => (
            <li key={product.id}><Link to={`/san-pham/${product.slug}`} viewTransition>{product.name}</Link><span>{variant.label}</span><b>{vnd(variant.price)}</b></li>
          ))}
        </ul>
        <div className="combo-buy">
          <p>Tổng giá từng món<strong>{vnd(total)}</strong></p>
          {missing.length ? <button className="button" disabled>Bộ này đang thiếu hàng</button> : <button className="button sun" onClick={addAll}>Thêm cả bộ vào giỏ</button>}
        </div>
      </div>
    </div>
  );
}
