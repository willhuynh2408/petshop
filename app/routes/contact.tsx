import { Form, useActionData, useNavigation, type ActionFunctionArgs, type MetaArgs } from "react-router";
import { attempt, clientIp, db, limit, UserError } from "../.server/db";
import { Field } from "../components/Form";
import { pageMeta } from "../lib/meta";
import { PENDING, useShop } from "../lib/shop";

export const meta = ({ matches }: MetaArgs) => pageMeta(matches, "Liên hệ", "Hỏi về sản phẩm, quy cách hoặc đơn hàng.", "/lien-he", [{ name: "Liên hệ" }]);

export async function action({ request }: ActionFunctionArgs) {
  const form = await request.formData();
  return attempt(async () => {
    await limit(`contact:${clientIp(request)}`, 5, 3600);
    const [name, reply, topic, body] = ["name", "reply", "topic", "message"].map((k) => String(form.get(k) ?? "").trim());
    if (!name || !reply || !topic || !body) throw new UserError("Vui lòng điền đủ các ô.");
    await db.query("insert into messages (name, reply, topic, body) values ($1, $2, $3, $4)", [name.slice(0, 100), reply.slice(0, 200), topic.slice(0, 200), body.slice(0, 4000)]);
    return { ok: true };
  });
}

export default function ContactPage() {
  const result = useActionData<typeof action>();
  const busy = useNavigation().formMethod === "POST";
  const { settings: s, user } = useShop();
  const rows: [string, string | null][] = [["Hotline", s.hotline], ["Email", s.email], ["Zalo", s.zalo], ["Địa chỉ", s.address], ["Thời gian hỗ trợ", s.hours]];
  return (
    <div className="wrap page wide">
      <h1>Liên hệ</h1>
      <p>Bạn cần hỏi về sản phẩm, quy cách hoặc đơn hàng? Hãy liên hệ với chúng tôi qua các kênh bên dưới.</p>
      <div className="contact">
        <dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd className={v ? undefined : "muted"}>{v ?? PENDING}</dd></div>)}</dl>
        {result && "ok" in result ? <p className="alert" role="status">Yêu cầu của bạn đã được tiếp nhận.</p> : (
          <Form className="stack" method="post">
            <Field label="Họ tên" name="name" required autoComplete="name" defaultValue={user?.name} />
            <Field label="Email hoặc điện thoại" name="reply" required defaultValue={user?.email} />
            <Field label="Chủ đề" name="topic" required />
            <Field label="Nội dung" name="message" required area />
            {result && "error" in result && <p className="error" role="alert">{result.error}</p>}
            <button className="button big" disabled={busy}>{busy ? "Đang gửi…" : "Gửi yêu cầu"}</button>
          </Form>
        )}
      </div>
    </div>
  );
}
