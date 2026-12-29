import { Link } from "react-router";
import { faqs } from "../data/content";
import { pageMeta } from "../lib/meta";

export const meta = () =>
  pageMeta("Câu hỏi thường gặp", "Cách chọn sản phẩm, đặt hàng, giao hàng, thanh toán và đổi trả.", "/faq", [{ name: "Câu hỏi thường gặp" }]);

export default function FaqPage() {
  return (
    <div className="wrap page">
      <h1>Câu hỏi thường gặp</h1>
      <div className="faq">{faqs.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}</div>
      <p>Chưa thấy câu trả lời? <Link to="/lien-he" viewTransition>Gửi câu hỏi cho cửa hàng</Link></p>
    </div>
  );
}
