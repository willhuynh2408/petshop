import { Link, type MetaArgs } from "react-router";
import { ProductArt } from "../components/ProductArt";
import { Crumbs } from "../components/Shop";
import { guides } from "../data/content";
import { speciesOrder, worlds } from "../data/taxonomy";
import { pageMeta } from "../lib/meta";

export const meta = ({ matches }: MetaArgs) =>
  pageMeta(matches, "Cẩm nang đồ dùng thú cưng", "Tìm hiểu cách chọn và sử dụng vật dụng cho chó, mèo và hamster.", "/cam-nang", [{ name: "Cẩm nang" }]);

export default function GuidesPage() {
  return (
    <div className="wrap page wide">
      <Crumbs items={[{ name: "Cẩm nang" }]} />
      <h1>Cẩm nang</h1>
      <p>Từ bữa ăn đến không gian sống: tìm hiểu cách lựa chọn đồ dùng phù hợp.</p>
      {speciesOrder.map((s) => (
        <section key={s} data-world={s} className="guide-group">
          <h2>Cho {worlds[s].name.toLowerCase()}</h2>
          <ul>
            {guides.filter((g) => g.species === s).map((g) => (
              <li key={g.slug}>
                <Link to={`/cam-nang/${g.slug}`} viewTransition><ProductArt name={g.art} /><span><b>{g.title}</b>{g.lead}</span></Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
