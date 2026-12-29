import { Link, useSearchParams } from "react-router";
import { SearchBox } from "../components/Shell";
import { Listing } from "../components/Shop";
import { pageMeta } from "../lib/meta";
import { search, suggestions } from "../lib/search";
import { useHydrated } from "../lib/util";

export const meta = () => pageMeta("Tìm kiếm", "Tìm sản phẩm, nhãn hiệu hoặc loại thú cưng.", "/tim-kiem");

export default function SearchPage() {
  const [params] = useSearchParams();
  const hydrated = useHydrated();
  const q = hydrated ? (params.get("q") ?? "").trim() : "";
  return (
    <div className="wrap page wide">
      <h1>{q ? <>Kết quả cho “{q}”</> : "Tìm kiếm"}</h1>
      <SearchBox key={`box-${q}`} initial={q} />
      {q && (
        <Listing
          key={q}
          products={search(q)}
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
