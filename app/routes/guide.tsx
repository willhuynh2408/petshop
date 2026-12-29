import { data, useParams, type LoaderFunctionArgs, type MetaArgs } from "react-router";
import { DoorShape } from "../components/Pets";
import { ProductArt } from "../components/ProductArt";
import { Crumbs, ProductGrid } from "../components/Shop";
import { getGuide } from "../data/content";
import { pageMeta } from "../lib/meta";
import { useShop } from "../lib/shop";
import NotFound from "./not-found";

/** Unknown addresses answer with a real 404. */
export function loader({ params }: LoaderFunctionArgs) {
  if (!getGuide(params.slug)) throw data(null, 404);
  return null;
}

export const meta = ({ params, matches }: MetaArgs) => {
  const g = getGuide(params.slug);
  if (!g) return [{ title: "Không tìm thấy bài viết" }];
  return pageMeta(matches, g.title, g.lead, `/cam-nang/${g.slug}`, [{ name: "Cẩm nang", to: "/cam-nang" }, { name: g.title }]);
};

export default function GuidePage() {
  const g = getGuide(useParams().slug);
  const { products } = useShop();
  const related = products.filter((p) => g?.related.includes(p.slug));
  if (!g) return <NotFound />;
  return (
    <div data-world={g.species}>
      <article>
        <header className="page-band guide-head">
          <div className="wrap">
            <div>
              <Crumbs items={[{ name: "Cẩm nang", to: "/cam-nang" }, { name: g.title }]} />
              <h1>{g.title}</h1>
              <p>{g.lead}</p>
            </div>
            <div className="guide-art" aria-hidden="true"><DoorShape species={g.species} /><ProductArt name={g.art} /></div>
          </div>
        </header>
        <div className="wrap prose">
          {g.sections.map((s) => <section key={s.heading}><h2>{s.heading}</h2><p>{s.body}</p></section>)}
          <p className="muted">Bài viết giúp chọn đồ dùng, không thay cho tư vấn thú y. Đây là bản nháp, chưa được người có chuyên môn kiểm tra.</p>
        </div>
      </article>
      {related.length > 0 && <section className="wrap section">
        <h2>Đồ dùng trong bài</h2>
        <ProductGrid products={related} />
      </section>}
    </div>
  );
}
