import { Link, type MetaArgs } from "react-router";
import { WorldLink } from "../components/Door";
import { DoorShape, Pet } from "../components/Pets";
import { speciesOrder, worlds } from "../data/taxonomy";
import { pageMeta } from "../lib/meta";
import { useShop } from "../lib/shop";

export const meta = ({ matches }: MetaArgs) => pageMeta(matches, "Giới thiệu", "Cửa hàng đồ dùng cho chó, mèo và hamster.", "/gioi-thieu", [{ name: "Giới thiệu" }]);

export default function AboutPage() {
  const { settings: site } = useShop();
  return (
    <div className="wrap page">
      <h1>{site.tagline}</h1>
      <p className="lead">
        {site.name} được xây dựng để giúp người nuôi chó, mèo và hamster tìm đồ dùng phù hợp một cách thuận tiện. Chúng tôi
        phân loại sản phẩm theo từng loại thú cưng, cung cấp thông tin quy cách rõ ràng và hỗ trợ bạn khi cần lựa chọn.
      </p>
      <div className="mobile-doors">
        {speciesOrder.map((s) => (
          <WorldLink key={s} species={s} data-world={s} from=".mini-door">
            <span className="mini-door"><DoorShape species={s} /><Pet species={s} /></span>
            Đồ cho {worlds[s].name.toLowerCase()}
          </WorldLink>
        ))}
      </div>
      <p>Bạn cần hỏi thêm? <Link to="/lien-he" viewTransition>Liên hệ cửa hàng</Link></p>
    </div>
  );
}
