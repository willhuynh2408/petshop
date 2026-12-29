import { Link } from "react-router";
import { Pet } from "../components/Pets";
import { SearchBox } from "../components/Shell";
import { pageMeta } from "../lib/meta";

export const meta = () => pageMeta("Không tìm thấy trang", "Trang bạn tìm không có ở đây.", "/");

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
