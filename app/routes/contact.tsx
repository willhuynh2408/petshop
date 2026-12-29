import { Field } from "../components/Form";
import { useSendForm } from "../components/Shell";
import { PENDING, site } from "../config/site";
import { pageMeta } from "../lib/meta";

export const meta = () => pageMeta("Liên hệ", "Hỏi về sản phẩm, quy cách hoặc đơn hàng.", "/lien-he", [{ name: "Liên hệ" }]);

export default function ContactPage() {
  const { state, submit } = useSendForm(site.endpoints.contact);
  const c = site.contact;
  const rows: [string, string | null][] = [
    ["Hotline", c.hotline], ["Email", c.email], ["Zalo", c.zalo], ["Địa chỉ", c.address], ["Thời gian hỗ trợ", c.hours],
  ];
  return (
    <div className="wrap page wide">
      <h1>Liên hệ</h1>
      <p>Bạn cần hỏi về sản phẩm, quy cách hoặc đơn hàng? Hãy liên hệ với chúng tôi qua các kênh bên dưới.</p>
      <div className="contact">
        <dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd className={v ? undefined : "muted"}>{v ?? PENDING}</dd></div>)}</dl>
        <form className="stack" onSubmit={submit}>
          <Field label="Họ tên" name="name" required autoComplete="name" />
          <Field label="Email hoặc điện thoại" name="reply" required />
          <Field label="Chủ đề" name="topic" required />
          <Field label="Nội dung" name="message" required area />
          <button className="button big" disabled={state === "sending"}>{state === "sending" ? "Đang gửi…" : "Gửi yêu cầu"}</button>
          <div role="status">
            {state === "sent" && <p className="alert">Yêu cầu của bạn đã được tiếp nhận.</p>}
            {state === "failed" && <p className="error">Chưa gửi được. Kiểm tra kết nối rồi thử lại, nội dung bạn nhập vẫn còn.</p>}
            {state === "unavailable" && <p className="error">Cửa hàng chưa kết nối hộp thư nhận yêu cầu, nên nội dung này chưa được gửi.</p>}
          </div>
        </form>
      </div>
    </div>
  );
}
