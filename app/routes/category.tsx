import { data, Link, NavLink, useLocation, type LoaderFunctionArgs, type MetaArgs } from "react-router";
import { WorldLink } from "../components/Door";
import { Crumbs, Listing } from "../components/Shop";
import { worldBySlug } from "../data/taxonomy";
import { pageMeta } from "../lib/meta";
import { activeCategories } from "../lib/product";
import { useShop } from "../lib/shop";
import NotFound from "./not-found";

const find = (pathname: string) => {
  const [, world, slug] = pathname.split("/");
  const w = worldBySlug(world);
  const c = w?.categories.find((x) => x.slug === slug);
  return w && c ? { w, c } : null;
};

/** Unknown addresses answer with a real 404. */
export function loader({ request }: LoaderFunctionArgs) {
  if (!find(new URL(request.url).pathname)) throw data(null, 404);
  return null;
}

export const meta = ({ location, matches }: MetaArgs) => {
  const hit = find(location.pathname);
  if (!hit) return [{ title: "Không tìm thấy trang" }];
  const { w, c } = hit;
  const name = `${c.name} cho ${w.name.toLowerCase()}`;
  return pageMeta(matches, name, `${name}: ${c.children.join(", ").toLowerCase()}.`, `/${w.slug}/${c.slug}`, [
    { name: w.name, to: `/${w.slug}` },
    { name: c.name },
  ]);
};

export default function CategoryPage() {
  const { pathname } = useLocation();
  const { products } = useShop();
  const hit = find(pathname);
  if (!hit) return <NotFound />;
  const { w, c } = hit;
  return (
    <div data-world={w.id} key={pathname}>
      <div className="page-band">
        <div className="wrap">
          <Crumbs items={[{ name: w.name, to: `/${w.slug}` }, { name: c.name }]} />
          <h1>{c.name} cho {w.name.toLowerCase()}</h1>
          <p>Gồm {c.children.join(", ").toLowerCase()}.</p>
          <ul className="siblings">
            {activeCategories(products, w.id).map((x) => (
              <li key={x.slug}><NavLink to={`/${w.slug}/${x.slug}`} viewTransition>{x.name}</NavLink></li>
            ))}
          </ul>
        </div>
      </div>
      <div className="wrap section">
        <Listing
          products={products.filter((p) => p.species === w.id && p.category === c.slug)}
          empty={
            <div className="empty">
              <p>Nhóm này chưa có sản phẩm.</p>
              <WorldLink species={w.id} className="button">Xem đồ khác cho {w.pet}</WorldLink>
            </div>
          }
        />
        <p className="after"><Link to="/lien-he" viewTransition>Chưa chắc nên chọn loại nào? Hỏi cửa hàng</Link></p>
      </div>
    </div>
  );
}
