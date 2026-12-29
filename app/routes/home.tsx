import { useRef, useState } from "react";
import { Link, type MetaArgs } from "react-router";
import { WorldLink } from "../components/Door";
import { DoorShape, Pet, useWatchPointer } from "../components/Pets";
import { ProductArt } from "../components/ProductArt";
import { buy, comboComplete, ComboStage, ProductGrid, ProductPic } from "../components/Shop";
import { combos, guides } from "../data/content";
import { shelf, speciesOrder, worlds } from "../data/taxonomy";
import { pageMeta } from "../lib/meta";
import { activeCategories, brandsOf, defaultVariant, inStock, newArrivals, type Product } from "../lib/product";
import { useShop } from "../lib/shop";
import { vnd } from "../lib/util";

export const meta = ({ matches }: MetaArgs) =>
  pageMeta(matches, "Đồ dùng cho chó, mèo và hamster", "Tìm thức ăn, vật dụng vệ sinh, đồ chơi và phụ kiện theo từng loại thú cưng.", "/");

function Hero() {
  const ref = useRef<HTMLElement>(null);
  useWatchPointer(ref);
  return (
    <section className="hero" ref={ref}>
      <div className="wrap hero-in">
        <div className="hero-copy">
          <h1><span>Mỗi bé một thế giới, </span><span>mỗi món một niềm vui.</span></h1>
          <p>Khám phá thức ăn, đồ chơi và phụ kiện cho chó, mèo và hamster.</p>
          <Link to="/san-pham" viewTransition className="button big">Mua sắm ngay</Link>
        </div>
        <div className="hero-ask">
          <h2>Bạn đang chăm bé nào?</h2>
          <p>Chọn chó, mèo hoặc hamster để tìm đúng đồ dùng.</p>
        </div>
        <div className="doors">
          {speciesOrder.map((s) => (
            <WorldLink key={s} species={s} aria-label={`Mua cho ${worlds[s].name.toLowerCase()}`} className="door" data-world={s} from=".doorway" prefetch="intent">
              <span className="doorway">
                <DoorShape species={s} className="door-frame" />
                <DoorShape species={s} className="door-inside" />
                <span className="door-pet"><Pet species={s} /></span>
                <span className="door-leaf"><DoorShape species={s} /></span>
              </span>
              <span className="mat"><span><span className="extra">Mua cho </span><span className="mat-name">{worlds[s].name.toLowerCase()}</span></span></span>
            </WorldLink>
          ))}
        </div>
      </div>
      <div className="tiles" aria-hidden="true" />
    </section>
  );
}

function Shelf() {
  const { products } = useShop();
  return (
    <section className="wrap section">
      <div className="section-head"><h2>Danh mục phổ biến</h2><Link to="/san-pham" viewTransition>Xem tất cả sản phẩm</Link></div>
      <ul className="shelf">
        {shelf.map((group) => (
          <li key={group.name}>
            <ProductArt name={group.art} />
            <h3>{group.name}</h3>
            <p>
              {speciesOrder.map((s) => {
                const slug = group.links[s];
                if (!slug || !activeCategories(products, s).some((c) => c.slug === slug)) return null;
                return <Link key={s} data-world={s} to={`/${worlds[s].slug}/${slug}`} viewTransition><DoorShape species={s} />Cho {worlds[s].name.toLowerCase()}</Link>;
              })}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Refill({ product }: { product: Product }) {
  const art = useRef<HTMLSpanElement>(null);
  const variant = defaultVariant(product);
  return (
    <li data-world={product.species}>
      <span ref={art} className="refill-art"><ProductPic product={product} /></span>
      <div><Link to={`/san-pham/${product.slug}`} viewTransition>{product.name}</Link><p>{variant.label}</p></div>
      <b>{vnd(variant.price)}</b>
      <button className="button quiet" aria-label={`Mua thêm ${product.name}, ${variant.label}`} onClick={() => buy(product, variant, 1, art.current?.firstElementChild)}>Mua thêm</button>
    </li>
  );
}

function Combos() {
  const [current, setCurrent] = useState(0);
  const { products } = useShop();
  const sets = combos.filter((c) => comboComplete(c, products));
  if (!sets.length) return null;
  return (
    <section className="combo-band">
      <div className="wrap section">
        <div className="section-head">
          <div><h2>Combo theo nhu cầu</h2><p>Chuẩn bị đồ dùng cho bé mới về nhà hoặc mua gọn những món thường dùng.</p></div>
          <Link to="/combo" viewTransition>Xem combo</Link>
        </div>
        <div className="combo-tabs" role="group" aria-label="Chọn bộ">
          {sets.map((c, i) => <button key={c.slug} aria-pressed={i === current} onClick={() => setCurrent(i)}>{c.name}</button>)}
        </div>
        <ComboStage key={sets[current].slug} combo={sets[current]} />
      </div>
    </section>
  );
}

export default function Home() {
  const { products } = useShop();
  const fresh = newArrivals(products);
  // One of each pet in turn, so no species crowds out the others.
  const byPet = speciesOrder.map((s) => products.filter((p) => p.featured && p.species === s));
  const featured = [0, 1, 2].flatMap((i) => byPet.flatMap((list) => list[i] ?? [])).slice(0, 8);
  const often = speciesOrder.map((s) => products.filter((p) => p.consumable && p.species === s && inStock(p)));
  const refills = [0, 1].flatMap((i) => often.flatMap((list) => list[i] ?? []));
  return (
    <>
      <Hero />
      <Shelf />
      <section className="wrap section">
        <div className="section-head">
          <div><h2>Sản phẩm nổi bật</h2><p>Những lựa chọn đáng khám phá cho việc chăm sóc hằng ngày.</p></div>
          <Link to="/san-pham" viewTransition>Xem tất cả</Link>
        </div>
        <ProductGrid products={featured} />
      </section>
      {fresh.length > 0 && (
        <section className="wrap section">
          <div className="section-head"><div><h2>Hàng mới</h2><p>Khám phá những sản phẩm vừa được cập nhật tại cửa hàng.</p></div><Link to="/san-pham?sap-xep=moi-nhat">Xem hàng mới</Link></div>
          <ProductGrid products={fresh.slice(0, 4)} />
        </section>
      )}
      <section className="wrap section refill">
        <div><h2>Sản phẩm mua thường xuyên</h2><p>Thức ăn, cát vệ sinh và vật liệu lót chuồng.</p></div>
        <ul>{refills.map((p) => <Refill key={p.id} product={p} />)}</ul>
      </section>
      <Combos />
      {brandsOf(products).length > 0 && (
        <section className="wrap section">
          <div className="section-head"><div><h2>Thương hiệu</h2><p>Tìm sản phẩm theo nhãn hiệu bạn quan tâm.</p></div><Link to="/thuong-hieu">Xem thương hiệu</Link></div>
        </section>
      )}
      <section className="wrap section">
        <div className="section-head">
          <div><h2>Cẩm nang</h2><p>Từ bữa ăn đến không gian sống: tìm hiểu cách lựa chọn đồ dùng phù hợp.</p></div>
          <Link to="/cam-nang" viewTransition>Đọc bài viết</Link>
        </div>
        <div className="guide-trio">
          {speciesOrder.map((s) => {
            const [first, ...others] = guides.filter((g) => g.species === s);
            return (
              <div key={s} data-world={s}>
                <Link className="guide-lead" to={`/cam-nang/${first.slug}`} viewTransition><ProductArt name={first.art} /><h3>{first.title}</h3></Link>
                <ul>{others.map((g) => <li key={g.slug}><Link to={`/cam-nang/${g.slug}`} viewTransition>{g.title}</Link></li>)}</ul>
              </div>
            );
          })}
        </div>
      </section>
      <section className="help">
        <div className="wrap">
          <div className="help-pets" aria-hidden="true">{speciesOrder.map((s) => <Pet key={s} species={s} />)}</div>
          <div><h2>Bạn chưa biết chọn loại nào?</h2><p>Hãy gửi câu hỏi cho cửa hàng.</p><Link to="/lien-he" viewTransition className="button big">Liên hệ hỗ trợ</Link></div>
        </div>
      </section>
    </>
  );
}
