import { useRef, useState } from "react";
import { Link, useNavigate, useParams, type MetaArgs } from "react-router";
import { Stepper } from "../components/Form";
import { DoorShape } from "../components/Pets";
import { ProductArt } from "../components/ProductArt";
import { buy, Crumbs, Price, ProductGrid } from "../components/Shop";
import { PENDING, site } from "../config/site";
import { guides } from "../data/content";
import { categoryOf, defaultVariant, getProduct, inStock, products, type Product } from "../data/products";
import { worlds } from "../data/taxonomy";
import { useCart } from "../lib/cart";
import { pageMeta } from "../lib/meta";
import NotFound from "./not-found";

export const meta = ({ params }: MetaArgs) => {
  const p = getProduct(params.slug);
  if (!p) return [{ title: "Không tìm thấy sản phẩm" }];
  const w = worlds[p.species];
  const c = categoryOf(p);
  return pageMeta(p.name, `${p.short} ${p.variantLabel}: ${p.variants.map((v) => v.label).join("; ")}.`, `/san-pham/${p.slug}`, [
    { name: w.name, to: `/${w.slug}` },
    { name: c.name, to: `/${w.slug}/${c.slug}` },
    { name: p.name },
  ]);
};

export default function ProductPage() {
  const p = getProduct(useParams().slug);
  return p ? <Detail key={p.slug} p={p} /> : <NotFound />;
}

function Detail({ p }: { p: Product }) {
  const w = worlds[p.species];
  const c = categoryOf(p);
  const navigate = useNavigate();
  const art = useRef<HTMLDivElement>(null);
  const { lines } = useCart();
  const [sku, setSku] = useState(defaultVariant(p).sku);
  const [qty, setQty] = useState(1);
  const variant = p.variants.find((v) => v.sku === sku)!;
  const left = variant.stock - (lines.find((l) => l.sku === sku)?.qty ?? 0);
  const guide = guides.find((g) => g.related.includes(p.slug));
  const related = products
    .filter((x) => x.species === p.species && x.id !== p.id && inStock(x))
    .sort((a, b) => Number(b.category === p.category) - Number(a.category === p.category))
    .slice(0, 4);
  const stockText = !variant.stock ? "Hết hàng"
    : left < 1 ? `Giỏ của bạn đã có cả ${variant.stock} sản phẩm còn lại`
    : variant.stock <= 5 ? `Còn ${variant.stock} sản phẩm`
    : "Còn hàng";

  return (
    <div data-world={p.species}>
      <div className="wrap page wide">
        <Crumbs items={[{ name: w.name, to: `/${w.slug}` }, { name: c.name, to: `/${w.slug}/${c.slug}` }, { name: p.name }]} />
        <div className="detail">
          <figure className="detail-stage">
            <DoorShape species={p.species} />
            <div ref={art} data-morph className="detail-art" style={{ viewTransitionName: "product-art" }}>
              <ProductArt name={p.art} title={`Hình minh họa ${p.name}`} />
            </div>
            <figcaption>Hình minh họa, chưa phải ảnh chụp sản phẩm.</figcaption>
          </figure>
          <div className="detail-buy">
            <h1>{p.name}</h1>
            <p className="muted">Mã {variant.sku}. Thương hiệu: {p.brand ?? PENDING.toLowerCase()}</p>
            <p>{p.short}</p>
            <p className="detail-price"><Price variant={variant} /></p>
            <fieldset className="variants">
              <legend>{p.variantLabel}</legend>
              {p.variants.map((v) => (
                <label key={v.sku} data-out={!v.stock || undefined}>
                  <input type="radio" name="variant" value={v.sku} checked={v.sku === sku} onChange={() => { setSku(v.sku); setQty(1); }} />
                  <span>{v.label}{!v.stock && <small>Hết hàng</small>}</span>
                </label>
              ))}
            </fieldset>
            <p className="stock" data-ok={variant.stock > 0} role="status">{stockText}</p>
            {variant.stock > 0 ? (
              <div className="buy-row">
                <Stepper value={qty} max={Math.max(1, left)} onChange={setQty} label={`Số lượng ${p.name}`} />
                <button className="button big" disabled={left < 1} onClick={() => { buy(p, variant, qty, art.current?.firstElementChild); setQty(1); }}>
                  Thêm vào giỏ hàng
                </button>
                <button className="button big sun" onClick={() => { if (left > 0) buy(p, variant, qty); navigate("/thanh-toan", { viewTransition: true }); }}>
                  Mua ngay
                </button>
              </div>
            ) : (
              <p><Link to="/lien-he" viewTransition>Hỏi cửa hàng khi nào có hàng lại</Link></p>
            )}
            <p className="muted">
              Phí và thời gian giao được tính sau khi bạn nhập địa chỉ. Xem <Link to="/chinh-sach/giao-hang" viewTransition>giao hàng</Link> và{" "}
              <Link to="/chinh-sach/doi-tra" viewTransition>đổi trả</Link>.
            </p>
          </div>
        </div>
      </div>
      <div className="wrap detail-info">
        <section>
          <h2>Thông số</h2>
          <dl>
            <div><dt>Dành cho</dt><dd>{w.name}</dd></div>
            {[...p.specs, ["Xuất xứ", null] as const].map(([k, v]) => (
              <div key={k}><dt>{k}</dt><dd className={v ? undefined : "muted"}>{v ?? PENDING}</dd></div>
            ))}
          </dl>
        </section>
        <section>
          <h2>Cách dùng</h2>
          <p>{p.usage}</p>
          <h3>Lưu ý an toàn</h3>
          <p>{p.caution}</p>
          {guide && <p>Đọc thêm: <Link to={`/cam-nang/${guide.slug}`} viewTransition>{guide.title}</Link></p>}
        </section>
        <section>
          <h2>Đánh giá</h2>
          <p>Chưa có đánh giá cho sản phẩm này.</p>
        </section>
      </div>
      <section className="wrap section">
        <h2>Sản phẩm khác cho {w.pet}</h2>
        <ProductGrid products={related} />
      </section>
      {site.isDemo && <p className="wrap muted after">Giá, quy cách và tồn kho trên trang này là dữ liệu mẫu.</p>}
    </div>
  );
}
