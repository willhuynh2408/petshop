import { Form, Link, useActionData, useLoaderData, type ActionFunctionArgs, type MetaArgs } from "react-router";
import { originOf, resetLink } from "../.server/auth";
import { attempt, clientIp, db, limit } from "../.server/db";
import { mailReady, sendMail } from "../.server/mail";
import { Field } from "../components/Form";
import { privateMeta } from "../lib/meta";

export const meta = ({ matches }: MetaArgs) => privateMeta(matches, "Quên mật khẩu");
export const loader = () => ({ canMail: mailReady() });

export async function action({ request }: ActionFunctionArgs) {
  const email = String((await request.formData()).get("email") ?? "").trim().toLowerCase();
  return attempt(async () => {
    await limit(`forgot:${clientIp(request)}`, 10, 3600);
    await limit(`forgot:${email.slice(0, 200)}`, 3, 3600);
    const [user] = await db.query<{ id: string }>("select id from users where email = $1", [email]);
    if (user && mailReady()) {
      await sendMail(email, "Đặt lại mật khẩu", ["Bấm vào liên kết bên dưới để chọn mật khẩu mới. Liên kết dùng được một lần trong 1 giờ.", "Nếu bạn không yêu cầu, hãy bỏ qua email này."],
        { url: await resetLink(user.id, originOf(request)), label: "Chọn mật khẩu mới" });
    }
    return { sent: true };
  });
}

export default function ForgotPage() {
  const { canMail } = useLoaderData<typeof loader>();
  const result = useActionData<typeof action>();
  return (
    <div className="wrap page">
      <h1>Quên mật khẩu</h1>
      {!canMail ? <p>Cửa hàng chưa bật gửi email tự động. Hãy <Link to="/lien-he">liên hệ cửa hàng</Link> để nhận liên kết đặt lại mật khẩu.</p>
        : result && "sent" in result ? <p className="alert" role="status">Nếu email này có tài khoản, bạn sẽ nhận được liên kết đặt lại mật khẩu trong vài phút.</p>
        : (
          <Form className="stack" method="post">
            <Field label="Email của tài khoản" name="email" type="email" required autoComplete="email" />
            {result && "error" in result && <p className="error" role="alert">{result.error}</p>}
            <button className="button big">Gửi liên kết</button>
          </Form>
        )}
    </div>
  );
}
