import { useRef, useState } from "react";
import { data, Form, Link, useActionData, useFetcher, useLoaderData, useNavigate, type ActionFunctionArgs, type LoaderFunctionArgs, type MetaArgs } from "react-router";
import { getUser, requireUser } from "../.server/auth";
import { forgetCatalog, getProduct } from "../.server/catalog";
import { attempt, db, UserError } from "../.server/db";
import { Field, Stepper } from "../components/Form";
import { DoorShape } from "../components/Pets";
import { buy, Crumbs, Price, ProductGrid, ProductPic, Stars } from "../components/Shop";
import { guides } from "../data/content";
import { worlds } from "../data/taxonomy";
import { useCart } from "../lib/cart";
import { pageMeta } from "../lib/meta";
import { categoryOf, defaultVariant, inStock, type ProductDetail } from "../lib/product";
import { PENDING, shopFrom, useShop } from "../lib/shop";
import { day, vnd } from "../lib/util";

/** Only someone whose order with this product was delivered may review it. */
const bought = `select 1 from orders o join order_items i on i.order_id = o.id
  where o.user_id = $1 and i.product_id = $2 and o.status = 'delivered' limit 1`;

export async function loader(args: LoaderFunctionArgs) {
  const product = await getProduct(args.params.slug!);
  if (!product) throw data(null, 404);
  const user = await getUser(args);
  const [reviews, delivered, mine] = await Promise.all([
    db.query<{ id: number; name: string; rating: number; body: string; at: Date }>(
      "select r.id, u.name, r.rating, r.body, r.created_at as at from reviews r join users u on u.id = r.user_id where r.product_id = $1 and r.visible order by r.id desc limit 50", [product.id]),
    user ? db.query(bought, [user.id, product.id]) : [],
    user ? db.query("select 1 from reviews where user_id = $1 and product_id = $2", [user.id, product.id]) : [],
  ]);
  return { product, reviews, canReview: delivered.length > 0 && !mine.length };
}

export async function action(args: ActionFunctionArgs) {
  const user = await requireUser(args);
  const form = await args.request.formData();
  return attempt(async () => {
    const product = await getProduct(args.params.slug!);
    const rating = Number(form.get("rating"));
    if (!product || ![1, 2, 3, 4, 5].includes(rating)) throw new UserError("Chọn số sao từ 1 đến 5.");
    if (!(await db.query(bought, [user.id, product.id])).length) throw new UserError("Bạn có thể đánh giá sau khi nhận được sản phẩm này.");
    await db.query("insert into reviews (product_id, user_id, rating, body) values ($1, $2, $3, $4) on conflict do nothing",
      [product.id, user.id, rating, String(form.get("body") ?? "").trim().slice(0, 2000)]);
    forgetCatalog();
    return { ok: true };
  });
}

export const meta = ({ loaderData, matches }: MetaArgs<typeof loader>) => {
  const p = loaderData?.product;
  if (!p) return [{ title: "Không tìm thấy sản phẩm" }];
  const w = worlds[p.species];
  const c = categoryOf(p);
  const { origin } = shopFrom(matches);
  return pageMeta(matches, p.name, `${p.short} ${p.variantLabel}: ${p.variants.map((v) => v.label).join("; ")}.`, `/san-pham/${p.slug}`, [
    { name: w.name, to: `/${w.slug}` },
    ...(c ? [{ name: c.name, to: `/${w.slug}/${c.slug}` }] : []),
    { name: p.name },
  ], {
    name: p.name, description: p.short, sku: p.id,
    ...(p.brand && { brand: { "@type": "Brand", name: p.brand } }),
    ...(p.images.length && { image: p.images.map((i) => `${origin}/anh/${i}`) }),
    ...(p.rating !== null && { aggregateRating: { "@type": "AggregateRating", ratingValue: p.rating, reviewCount: p.reviewsCount } }),
    offers: p.variants.map((v) => ({
      "@type": "Offer", sku: v.sku, name: v.label, price: v.price, priceCurrency: "VND", url: `${origin}/san-pham/${p.slug}`,
      availability: `https://schema.org/${v.stock ? "InStock" : "OutOfStock"}`,
    })),
  });
};

function Like({ id }: { id: string }) {
  const { user, wishlist } = useShop();
  const fetcher = useFetcher();
  if (!user) return null;
  const on = fetcher.formData ? fetcher.formData.get("on") === "1" : wishlist.includes(id);
  return (
    <fetcher.Form method="post" action="/api/yeu-thich">
      <input type="hidden" name="id" value={id} /><input type="hidden" name="on" value={on ? "0" : "1"} />
      <button className="text-button" aria-pressed={on}>{on ? "♥ Đã lưu vào yêu thích" : "♡ Lưu vào yêu thích"}</button>
    </fetcher.Form>
  );
}

export default function ProductPage() {
  const { product } = useLoaderData<typeof loader>();
  return <Detail key={product.slug} p={product} />;
}

function Detail({ p }: { p: ProductDetail }) {
  const { reviews, canReview } = useLoaderData<typeof loader>();
  const reviewed = useActionData<typeof action>();
  const { products, settings } = useShop();
  const [photo, setPhoto] = useState(p.images[0]);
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
        <Crumbs items={[{ name: w.name, to: `/${w.slug}` }, ...(c ? [{ name: c.name, to: `/${w.slug}/${c.slug}` }] : []), { name: p.name }]} />
        <div className="detail">
          <figure className="detail-stage">
            <DoorShape species={p.species} />
            <div ref={art} data-morph className="detail-art" style={{ viewTransitionName: "product-art" }}>
              <ProductPic product={p} image={photo} title={p.images.length ? p.name : `Hình minh họa ${p.name}`} />
            </div>
            <figcaption>{!p.images.length ? "Hình minh họa, chưa phải ảnh chụp sản phẩm." : p.images.length > 1 && (
              <span className="thumbs">{p.images.map((id, i) => <button key={id} type="button" aria-label={`Xem ảnh ${i + 1}`} aria-pressed={id === photo} onClick={() => setPhoto(id)}><img src={`/anh/${id}`} alt="" /></button>)}</span>
            )}</figcaption>
          </figure>
          <div className="detail-buy">
            <h1>{p.name}</h1>
            <p className="muted">Mã {variant.sku}. Thương hiệu: {p.brand ?? PENDING.toLowerCase()}</p>
            {p.rating !== null && <p><Stars value={p.rating} count={p.reviewsCount} /></p>}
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
            <Like id={p.id} />
            <p className="muted">
              {settings.homeFee !== null && settings.otherFee !== null ? `Phí giao từ ${vnd(Math.min(settings.homeFee, settings.otherFee))}${settings.freeFrom !== null ? `, miễn phí cho đơn từ ${vnd(settings.freeFrom)}` : ""}.` : "Phí giao được tính khi bạn nhập địa chỉ."} Xem <Link to="/chinh-sach/giao-hang" viewTransition>giao hàng</Link> và{" "}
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
            {(p.specs.some(([k]) => k === "Xuất xứ") ? p.specs : [...p.specs, ["Xuất xứ", null] as const]).map(([k, v]) => (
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
          {!reviews.length && <p>Chưa có đánh giá cho sản phẩm này.</p>}
          <ul className="reviews">{reviews.map((x) => <li key={x.id}><Stars value={x.rating} /><p>{x.body}</p><small>{x.name}, {day(x.at)}</small></li>)}</ul>
          {canReview && (
            <Form method="post" className="stack">
              <fieldset className="rate"><legend>Bạn đánh giá sản phẩm này thế nào?</legend>
                {[1, 2, 3, 4, 5].map((n) => <label key={n}><input type="radio" name="rating" value={n} required />{n} sao</label>)}
              </fieldset>
              <Field label="Nhận xét" name="body" area />
              <button className="button">Gửi đánh giá</button>
            </Form>
          )}
          {reviewed && <p role="status" className={"error" in reviewed ? "error" : "good"}>{"error" in reviewed ? reviewed.error : "Cảm ơn bạn đã đánh giá."}</p>}
        </section>
      </div>
      <section className="wrap section">
        <h2>Sản phẩm khác cho {w.pet}</h2>
        <ProductGrid products={related} />
      </section>
      {!settings.open && <p className="wrap muted after">Giá, quy cách và tồn kho trên trang này là dữ liệu mẫu.</p>}
    </div>
  );
}
