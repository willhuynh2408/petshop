import { Form, Link, useActionData, useNavigation, type ActionFunctionArgs } from "react-router";
import { attempt, UserError } from "../../.server/db";
import { importCatalog } from "../../.server/sheet";
import { Head, Result } from "../../components/Admin";

export const loader = () => null;

export async function action({ request }: ActionFunctionArgs): Promise<{ ok?: string; error?: string }> {
  const form = await request.formData();
  return attempt(async () => {
    const file = form.get("file");
    if (!(file instanceof File) || !file.size) throw new UserError("Chọn tệp CSV.");
    const hide = form.has("hide");
    const n = await importCatalog(file, hide);
    return { ok: `Đã lưu ${n} sản phẩm.${hide ? " Các sản phẩm không có trong tệp đã được ẩn." : ""}` };
  });
}

export default function SheetPage() {
  const result = useActionData<typeof action>();
  const busy = useNavigation().formMethod === "POST";
  return (
    <>
      <Head title="Nhập từ bảng tính"><Link to="/quan-tri/san-pham">Về danh sách sản phẩm</Link></Head>
      <Result data={result} />
      <section className="panel">
        <h2>Tải danh sách hiện tại</h2>
        <p>Mỗi dòng là một SKU. Sản phẩm có nhiều loại thì dùng nhiều dòng cùng mã sản phẩm. Sửa giá, tồn kho hoặc thay bằng hàng của bạn, rồi tải lên bên dưới.</p>
        <p className="buy-row"><a className="button" href="/quan-tri/san-pham.csv">Tải tệp CSV</a><a className="button quiet" href="/quan-tri/san-pham.csv?cham-phay">Tải bản cho Excel dùng dấu chấm phẩy</a></p>
        <p className="muted">Google Sheets mở được cả hai bản. Nếu Excel dồn mọi thứ vào một cột, hãy dùng bản dấu chấm phẩy.</p>
      </section>
      <Form method="post" encType="multipart/form-data" className="panel stack">
        <h2>Tải tệp lên</h2>
        <div className="field"><label htmlFor="sheet">Tệp CSV</label><input id="sheet" type="file" name="file" accept=".csv,text/csv,text/tab-separated-values" required /></div>
        <label className="check"><input type="checkbox" name="hide" />Ẩn các sản phẩm không có trong tệp, gồm cả hàng mẫu</label>
        <p className="muted">Tồn kho trong tệp thay thế tồn kho hiện tại. Nếu có dòng sai, không sản phẩm nào bị thay đổi. Ảnh được thêm ở trang từng sản phẩm.</p>
        <button className="button" disabled={busy}>{busy ? "Đang lưu…" : "Lưu vào cửa hàng"}</button>
      </Form>
    </>
  );
}
