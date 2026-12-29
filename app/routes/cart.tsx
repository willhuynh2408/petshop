import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { Link, type MetaArgs } from "react-router";
import { Stepper } from "../components/Form";
import { ProductPic } from "../components/Shop";
import { acceptPrices, setQty, useCart } from "../lib/cart";
import { pageMeta } from "../lib/meta";
import { useHydrated, vnd } from "../lib/util";

export const meta = ({ matches }: MetaArgs) => pageMeta(matches, "Giỏ hàng", "Các sản phẩm bạn đã chọn.", "/gio-hang");

export default function CartPage() {
  const hydrated = useHydrated();
  const { lines, total, hasProblem } = useCart();
  if (!hydrated) return <div className="wrap page loading"><h1>Giỏ hàng</h1></div>;
  if (!lines.length) {
    return (
      <div className="wrap page">
        <h1>Giỏ hàng</h1>
        <div className="empty">
          <p>Giỏ hàng chưa có sản phẩm. Khám phá những món đồ dành cho bé nhé!</p>
          <Link className="button" to="/san-pham" viewTransition>Tiếp tục mua sắm</Link>
        </div>
      </div>
    );
  }
  return (
    <div className="wrap page wide">
      <h1>Giỏ hàng</h1>
      {lines.some((l) => l.priceChanged) && (
        <div className="alert" role="alert">
          <p>Giá một số sản phẩm đã thay đổi từ lúc bạn thêm vào giỏ. Tổng tiền bên dưới tính theo giá mới.</p>
          <button className="button quiet" onClick={() => acceptPrices(lines)}>Đã hiểu</button>
        </div>
      )}
      <div className="checkout">
        <MotionConfig reducedMotion="user">
          <ul className="cart-lines">
            <AnimatePresence initial={false} mode="popLayout">
              {lines.map((l) => (
                <motion.li key={l.sku} layout exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.22 }} data-world={l.product.species}>
                  <span className="refill-art"><ProductPic product={l.product} /></span>
                  <div className="cart-name">
                    <Link to={`/san-pham/${l.product.slug}`} viewTransition>{l.product.name}</Link>
                    <p className="muted">{l.variant.label}, {vnd(l.variant.price)}</p>
                    {l.priceChanged && <p className="error">Giá cũ {vnd(l.priceSeen)}</p>}
                    {l.short && (
                      <p className="error">
                        {l.variant.stock ? `Chỉ còn ${l.variant.stock} sản phẩm. Hãy giảm số lượng.` : "Đã hết hàng. Hãy xóa khỏi giỏ."}
                      </p>
                    )}
                  </div>
                  <Stepper value={l.qty} max={l.variant.stock} onChange={(n) => setQty(l.sku, n)} label={`Số lượng ${l.product.name}`} />
                  <b>{vnd(l.subtotal)}</b>
                  <button className="text-button" aria-label={`Xóa ${l.product.name}, ${l.variant.label}`} onClick={() => setQty(l.sku, 0)}>Xóa</button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </MotionConfig>
        <aside className="summary">
          <h2>Tạm tính</h2>
          <dl>
            <div><dt>Tiền hàng</dt><dd>{vnd(total)}</dd></div>
            <div><dt>Phí giao hàng</dt><dd>Tính sau</dd></div>
            <div className="total"><dt>Tổng tạm tính</dt><dd>{vnd(total)}</dd></div>
          </dl>
          {hasProblem ? <button className="button big" disabled>Đặt hàng</button> : <Link className="button big" to="/thanh-toan" viewTransition>Đặt hàng</Link>}
          <Link to="/san-pham" viewTransition>Tiếp tục mua sắm</Link>
        </aside>
      </div>
    </div>
  );
}
