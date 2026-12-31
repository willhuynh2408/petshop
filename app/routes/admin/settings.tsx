import { Form, useActionData, useLoaderData, useNavigation, type ActionFunctionArgs } from "react-router";
import { googleReady } from "../../.server/auth";
import { getSettings, saveSettings } from "../../.server/catalog";
import { attempt, UserError } from "../../.server/db";
import { mailReady } from "../../.server/mail";
import { Head, Result } from "../../components/Admin";
import { Field, Select } from "../../components/Form";
import { policies } from "../../data/content";
import { isFinished, policyDrafts } from "../../data/policy-drafts";
import { missingToOpen, provinces, type Settings } from "../../lib/shop";
import { wholeNumber } from "../../lib/util";

/** Fills only the boxes that are still empty. Nothing is saved until the owner presses save. */
function fillDrafts(form: HTMLFormElement) {
  policies.forEach((p, i) => p.fields.forEach((f, j) => {
    const box = form.elements.namedItem(`p-${i}-${j}`) as HTMLTextAreaElement;
    if (!box.value.trim()) box.value = policyDrafts[p.path]?.[f] ?? "";
  }));
  form.querySelectorAll<HTMLDetailsElement>("details").forEach((d) => (d.open = true));
}

export const loader = async () => ({
  s: await getSettings(),
  services: { google: googleReady(), sepay: !!process.env.SEPAY_API_KEY, mail: mailReady() },
});

const texts = ["legalName", "businessId", "hotline", "email", "zalo", "address", "hours", "facebook", "zaloUrl", "tiktok", "deliveryArea", "returnTerms"] as const;

export async function action({ request }: ActionFunctionArgs) {
  const form = await request.formData();
  const get = (k: string) => String(form.get(k) ?? "").trim();
  return attempt(async () => {
    const s: Settings = await getSettings();
    if (get("intent") === "open") {
      const missing = missingToOpen(s);
      if (missing.length) throw new UserError(`Còn thiếu: ${missing.join(", ")}.`);
      if (!form.has("real")) throw new UserError("Xác nhận sản phẩm, giá và tồn kho là thật trước khi mở bán.");
      await saveSettings({ ...s, open: true });
      return { ok: "Cửa hàng đã mở bán." };
    }
    if (get("intent") === "close") {
      await saveSettings({ ...s, open: false });
      return { ok: "Đã tạm đóng cửa hàng. Đơn đang có không bị ảnh hưởng." };
    }
    const fee = (k: string) => {
      if (!get(k)) return null;
      const n = wholeNumber(get(k));
      if (!Number.isInteger(n) || n < 0 || n > 1e8) throw new UserError("Phí giao hàng cần là số tiền nguyên, ví dụ 25000.");
      return n;
    };
    for (const k of ["facebook", "zaloUrl", "tiktok"]) if (get(k) && !/^https:\/\//.test(get(k))) throw new UserError("Đường dẫn mạng xã hội cần bắt đầu bằng https://.");
    const account = get("bankAccount").replace(/\s/g, "");
    if (account && !/^\d{6,19}$/.test(account)) throw new UserError("Số tài khoản chỉ gồm 6 đến 19 chữ số.");
    if (!/^\d{6}$/.test(get("bankBin"))) throw new UserError("Mã ngân hàng VietQR gồm 6 chữ số. MB Bank là 970422.");
    const next: Settings = {
      ...s,
      ...(Object.fromEntries(texts.map((k) => [k, get(k) || null])) as Pick<Settings, (typeof texts)[number]>),
      name: get("name") || s.name, tagline: get("tagline"),
      bankName: get("bankName") || s.bankName, bankBin: get("bankBin"), bankAccount: account || null, bankHolder: get("bankHolder").toUpperCase() || null,
      cod: form.has("cod"),
      homeProvince: provinces.includes(get("homeProvince")) ? get("homeProvince") : null, homeFee: fee("homeFee"), otherFee: fee("otherFee"), freeFrom: fee("freeFrom"),
      policies: Object.fromEntries(policies.map((p, i) => [p.path, Object.fromEntries(p.fields.map((f, j) => [f, get(`p-${i}-${j}`)]).filter(([, v]) => v))])),
    };
    if (next.open && missingToOpen(next).length) throw new UserError(`Cửa hàng đang mở nên không thể để trống: ${missingToOpen(next).join(", ")}.`);
    await saveSettings(next);
    return { ok: "Đã lưu cài đặt." };
  });
}

export default function SettingsPage() {
  const { s, services } = useLoaderData<typeof loader>();
  const result = useActionData<typeof action>();
  const busy = useNavigation().state !== "idle";
  const missing = missingToOpen(s);
  const text = (label: string, name: (typeof texts)[number], extra = {}) => <Field label={label} name={name} defaultValue={s[name] ?? ""} {...extra} />;
  return (
    <>
      <Head title="Cài đặt" />
      <Result data={result} />
      <section className="panel stack">
        <h2>{s.open ? "Cửa hàng đang mở bán" : "Mở bán"}</h2>
        {s.open ? <Form method="post"><input type="hidden" name="intent" value="close" /><button className="button quiet" disabled={busy}>Tạm đóng cửa hàng</button></Form>
          : missing.length ? <><p>Điền các mục sau rồi lưu cài đặt. Trong lúc này chỉ quản trị viên đặt được đơn thử.</p><ul className="bullets">{missing.map((m) => <li key={m}>{m}</li>)}</ul></>
          : <Form method="post" className="stack"><input type="hidden" name="intent" value="open" /><label className="check"><input type="checkbox" name="real" required />Sản phẩm, giá và tồn kho hiện tại là thật, không còn hàng mẫu</label><button className="button" disabled={busy}>Mở bán</button></Form>}
      </section>
      <section className="panel"><h2>Dịch vụ kết nối</h2>
        <ul className="bullets">
          <li>Đăng nhập bằng Google: {services.google ? "đã bật" : "chưa bật"}</li>
          <li>Tự xác nhận chuyển khoản qua SePay: {services.sepay ? "đã bật" : "chưa bật, bạn xác nhận bằng tay"}</li>
          <li>Gửi email tự động: {services.mail ? "đã bật" : "chưa bật"}</li>
        </ul></section>
      <Form method="post" className="editor">
        <section className="panel stack"><h2>Cửa hàng</h2>
          <Field label="Tên cửa hàng" name="name" required defaultValue={s.name} />
          <Field label="Câu giới thiệu" name="tagline" defaultValue={s.tagline} />
          {text("Hotline", "hotline")}{text("Email", "email", { type: "email", hint: "Cũng nhận báo đơn mới khi đã bật gửi email." })}{text("Zalo", "zalo")}{text("Địa chỉ", "address")}{text("Thời gian hỗ trợ", "hours")}
          {text("Tên pháp lý", "legalName")}{text("Mã số doanh nghiệp hoặc hộ kinh doanh", "businessId")}
          {text("Đường dẫn Facebook", "facebook")}{text("Đường dẫn Zalo", "zaloUrl")}{text("Đường dẫn TikTok", "tiktok")}
        </section>
        <section className="panel stack"><h2>Nhận tiền</h2>
          <Field label="Ngân hàng" name="bankName" required defaultValue={s.bankName} />
          <Field label="Mã ngân hàng VietQR" name="bankBin" required defaultValue={s.bankBin} hint="MB Bank là 970422." />
          <Field label="Số tài khoản" name="bankAccount" defaultValue={s.bankAccount ?? ""} inputMode="numeric" />
          <Field label="Tên chủ tài khoản" name="bankHolder" defaultValue={s.bankHolder ?? ""} hint="Viết đúng như trên ứng dụng ngân hàng để khách đối chiếu." />
          <label className="check"><input type="checkbox" name="cod" defaultChecked={s.cod} />Cho phép thanh toán khi nhận hàng</label>
        </section>
        <section className="panel stack"><h2>Giao hàng</h2>
          <Select label="Cửa hàng ở" name="homeProvince" defaultValue={s.homeProvince ?? ""}><option value="">Chọn tỉnh, thành phố</option>{provinces.map((p) => <option key={p}>{p}</option>)}</Select>
          <Field label="Phí giao trong tỉnh, thành phố của cửa hàng" name="homeFee" inputMode="numeric" defaultValue={s.homeFee ?? ""} />
          <Field label="Phí giao đến nơi khác" name="otherFee" inputMode="numeric" defaultValue={s.otherFee ?? ""} />
          <Field label="Miễn phí giao cho đơn từ" name="freeFrom" inputMode="numeric" defaultValue={s.freeFrom ?? ""} />
          {text("Khu vực giao hàng", "deliveryArea", { hint: "Hiện trong phần câu hỏi thường gặp." })}{text("Điều kiện đổi trả tóm tắt", "returnTerms", { hint: "Hiện trong phần câu hỏi thường gặp." })}
        </section>
        <section className="panel stack"><h2>Chính sách</h2>
          <p>Viết theo cách cửa hàng thật sự làm. Khách được đọc các mục này trước khi đặt hàng.</p>
          <button type="button" className="button quiet" onClick={(e) => fillDrafts(e.currentTarget.form!)}>Điền bản nháp vào các ô trống</button>
          <p className="muted">Bản nháp mô tả cách website đang hoạt động. Thay mọi phần trong [ngoặc vuông] bằng quy định của bạn, sửa những gì chưa đúng rồi lưu. Bản nháp chưa được luật sư kiểm tra.</p>
          {policies.map((p, i) => (
            <details key={p.path}><summary>{p.title}{p.fields.every((f) => isFinished(s.policies[p.path]?.[f])) ? "" : " (chưa xong)"}</summary><div className="stack">
              {p.fields.map((f, j) => <Field key={f} label={f} name={`p-${i}-${j}`} area defaultValue={s.policies[p.path]?.[f] ?? ""} />)}
            </div></details>
          ))}
        </section>
        <button className="button big" disabled={busy}>{busy ? "Đang lưu…" : "Lưu cài đặt"}</button>
      </Form>
    </>
  );
}
