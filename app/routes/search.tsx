import { Link, useSearchParams, type MetaArgs } from "react-router";
import { SearchBox } from "../components/Shell";
import { Listing } from "../components/Shop";
import { pageMeta } from "../lib/meta";
import { search, suggestions } from "../lib/search";
import { useShop } from "../lib/shop";

export const meta = ({ matches }: MetaArgs) => pageMeta(matches, "Tìm kiếm", "Tìm sản phẩm, nhãn hiệu hoặc loại thú cưng.", "/tim-kiem");

export default function SearchPage() {
  const [params] = useSearchParams();
  const { products } = useShop();
  const q = (params.get("q") ?? "").trim();
  return (
    <div className="wrap page wide">
      <h1>{q ? <>Kết quả cho “{q}”</> : "Tìm kiếm"}</h1>
      <SearchBox key={`box-${q}`} initial={q} />
      {q && (
        <Listing
          key={q}
          products={search(products, q)}
          askSpecies
          empty={
            <div className="empty">
              <p>Chưa tìm thấy sản phẩm phù hợp. Hãy thử tìm bằng từ khóa khác.</p>
              <div className="chips">
                {suggestions.map((s) => <Link key={s} to={`/tim-kiem?q=${encodeURIComponent(s)}`}>{s}</Link>)}
              </div>
            </div>
          }
        />
      )}
    </div>
  );
}
