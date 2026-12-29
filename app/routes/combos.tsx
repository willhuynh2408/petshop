import type { MetaArgs } from "react-router";
import { comboComplete, ComboStage, Crumbs } from "../components/Shop";
import { combos } from "../data/content";
import { pageMeta } from "../lib/meta";
import { useShop } from "../lib/shop";

export const meta = ({ matches }: MetaArgs) =>
  pageMeta(matches, "Combo theo nhu cầu", "Các bộ đồ dùng cho cún, mèo và hamster mới về nhà, cùng những món thường mua lại.", "/combo", [{ name: "Combo" }]);

export default function CombosPage() {
  const { products } = useShop();
  return (
    <>
      <div className="wrap page">
        <Crumbs items={[{ name: "Combo" }]} />
        <h1>Combo theo nhu cầu</h1>
        <p>
          Chuẩn bị đồ dùng cho bé mới về nhà hoặc mua gọn những món thường dùng. Mỗi bộ thêm vào giỏ thành từng món, nên
          bạn có thể bỏ bớt hoặc đổi số lượng.
        </p>
      </div>
      <div className="combo-list">
        {combos.filter((c) => comboComplete(c, products)).map((c) => (
          <section key={c.slug} id={c.slug} className="combo-band">
            <div className="wrap section"><ComboStage combo={c} heading="h2" /></div>
          </section>
        ))}
      </div>
    </>
  );
}
