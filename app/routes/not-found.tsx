import { data, Link, type MetaArgs } from "react-router";
import { Pet } from "../components/Pets";
import { SearchBox } from "../components/Shell";
import { privateMeta } from "../lib/meta";

/** Unknown addresses answer with a real 404 status. */
export const loader = () => data(null, 404);

export const meta = ({ matches }: MetaArgs) => privateMeta(matches, "Không tìm thấy trang");

export default function NotFound() {
  return (
    <div className="wrap page">
      <div className="thanks" aria-hidden="true"><Pet species="hamster" /></div>
      <h1>Trang này không có ở đây</h1>
      <p>Đường dẫn có thể đã đổi hoặc gõ nhầm. Bạn hãy thử tìm sản phẩm, hoặc quay về trang chủ.</p>
      <SearchBox />
      <Link className="button" to="/" viewTransition>Về trang chủ</Link>
    </div>
  );
}
