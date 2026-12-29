import { Form, Link, useActionData, useLoaderData, type ActionFunctionArgs, type LoaderFunctionArgs, type MetaArgs } from "react-router";
import { resetPassword } from "../.server/auth";
import { attempt } from "../.server/db";
import { Field } from "../components/Form";
import { privateMeta } from "../lib/meta";

export const meta = ({ matches }: MetaArgs) => privateMeta(matches, "Chọn mật khẩu mới");
export const loader = ({ request }: LoaderFunctionArgs) => ({ token: new URL(request.url).searchParams.get("ma") ?? "" });

export async function action({ request }: ActionFunctionArgs) {
  const form = await request.formData();
  return attempt(() => resetPassword(request, String(form.get("token") ?? ""), String(form.get("password") ?? "")));
}

export default function ResetPage() {
  const { token } = useLoaderData<typeof loader>();
  const result = useActionData<typeof action>();
  return (
    <div className="wrap page">
      <h1>Chọn mật khẩu mới</h1>
      <Form className="stack" method="post">
        <input type="hidden" name="token" value={token} />
        <Field label="Mật khẩu mới" name="password" type="password" required minLength={8} autoComplete="new-password" hint="Ít nhất 8 ký tự." />
        {result && "error" in result && <p className="error" role="alert">{result.error} <Link to="/quen-mat-khau">Yêu cầu liên kết mới</Link></p>}
        <button className="button big">Lưu mật khẩu</button>
      </Form>
    </div>
  );
}
