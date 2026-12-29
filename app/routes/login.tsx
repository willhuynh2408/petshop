import { Form, Link, redirect, useActionData, useLoaderData, useLocation, useNavigation, type ActionFunctionArgs, type LoaderFunctionArgs, type MetaArgs } from "react-router";
import { getUser, googleReady, register, safeNext, signIn } from "../.server/auth";
import { attempt } from "../.server/db";
import { Field } from "../components/Form";
import { privateMeta } from "../lib/meta";

export const meta = ({ matches, location }: MetaArgs) => privateMeta(matches, location.pathname === "/dang-ky" ? "Tạo tài khoản" : "Đăng nhập");

export async function loader(args: LoaderFunctionArgs) {
  const params = new URL(args.request.url).searchParams;
  const next = safeNext(params.get("tiep"));
  if (await getUser(args)) throw redirect(next);
  return { next, google: googleReady(), googleFailed: params.has("loi") };
}

export async function action({ request }: ActionFunctionArgs) {
  const form = await request.formData();
  return attempt(() => (new URL(request.url).pathname.startsWith("/dang-ky") ? register : signIn)(request, form));
}

export default function LoginPage() {
  const { next, google, googleFailed } = useLoaderData<typeof loader>();
  const result = useActionData<typeof action>();
  const { pathname, search } = useLocation();
  const busy = useNavigation().formMethod === "POST";
  const isNew = pathname === "/dang-ky";
  return (
    <div className="wrap page">
      <h1>{isNew ? "Tạo tài khoản" : "Đăng nhập"}</h1>
      <p>{isNew ? "Lưu địa chỉ, xem lại đơn hàng và mua lại nhanh hơn." : "Xem đơn hàng, địa chỉ đã lưu và các món bạn yêu thích."}</p>
      {google && (
        <>
          <a className="button quiet big google" href={`/dang-nhap/google?tiep=${encodeURIComponent(next)}`}>
            <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#EA4335" d="M24 9.500c3.500 0 6.700 1.200 9.200 3.600l6.900-6.900C35.900 2.400 30.500 0 24 0 14.600 0 6.500 5.400 2.600 13.200l8 6.200C12.400 13.700 17.700 9.500 24 9.500z" /><path fill="#4285F4" d="M47 24.500c0-1.600-.2-3.100-.4-4.500H24v9h12.900c-.6 3-2.200 5.500-4.800 7.200l7.700 6C44.400 38 47 31.800 47 24.500z" /><path fill="#FBBC05" d="M10.500 28.600A14.500 14.500 0 0 1 9.500 24c0-1.600.3-3.100.8-4.600l-8-6.200A24 24 0 0 0 0 24c0 3.900.9 7.500 2.600 10.800z" /><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.500-4.900 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-8 6.200C6.500 42.600 14.600 48 24 48z" /></svg>
            Tiếp tục với Google
          </a>
          <p className="muted">Hoặc dùng email và mật khẩu:</p>
        </>
      )}
      {googleFailed && !result && <p className="error" role="alert">Chưa đăng nhập được bằng Google. Hãy thử lại.</p>}
      <Form className="stack" method="post" key={pathname}>
        <input type="hidden" name="next" value={next} />
        {isNew && <Field label="Họ tên" name="name" required autoComplete="name" />}
        <Field label="Email" name="email" type="email" required autoComplete="email" />
        <Field label="Mật khẩu" name="password" type="password" required minLength={isNew ? 8 : undefined} autoComplete={isNew ? "new-password" : "current-password"} hint={isNew ? "Ít nhất 8 ký tự." : undefined} />
        {result && "error" in result && <p className="error" role="alert">{result.error}</p>}
        <button className="button big" disabled={busy}>{isNew ? "Tạo tài khoản" : "Đăng nhập"}</button>
      </Form>
      {isNew
        ? <p>Đã có tài khoản? <Link to={`/dang-nhap${search}`}>Đăng nhập</Link></p>
        : <p>Chưa có tài khoản? <Link to={`/dang-ky${search}`}>Tạo tài khoản</Link>. Quên mật khẩu? <Link to="/quen-mat-khau">Đặt lại mật khẩu</Link></p>}
    </div>
  );
}
