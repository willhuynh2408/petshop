import { Link, type MetaArgs } from "react-router";
import { faqs } from "../data/content";
import { pageMeta } from "../lib/meta";
import { useShop } from "../lib/shop";

export const meta = ({ matches }: MetaArgs) =>
  pageMeta(matches, "Câu hỏi thường gặp", "Cách chọn sản phẩm, đặt hàng, giao hàng, thanh toán và đổi trả.", "/faq", [{ name: "Câu hỏi thường gặp" }]);

export default function FaqPage() {
  return (
    <div className="wrap page">
      <h1>Câu hỏi thường gặp</h1>
      <div className="faq">{faqs(useShop().settings).map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}</div>
      <p>Chưa thấy câu trả lời? <Link to="/lien-he" viewTransition>Gửi câu hỏi cho cửa hàng</Link></p>
    </div>
  );
}
