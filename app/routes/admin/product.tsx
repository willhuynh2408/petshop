import { useState } from "react";
import { data, Form, Link, redirect, useActionData, useFetcher, useLoaderData, useNavigation, type ActionFunctionArgs, type LoaderFunctionArgs } from "react-router";
import { addImage, deleteImage, deleteProduct, getProductForAdmin, saveProduct, slugify, type ProductInput } from "../../.server/catalog";
import { attempt, UserError } from "../../.server/db";
import { confirmFirst, Head, Result } from "../../components/Admin";
import { Field, Select } from "../../components/Form";
import { artNames, ProductArt, type ArtName } from "../../components/ProductArt";
import { speciesOrder, worlds, type Species } from "../../data/taxonomy";

export async function loader({ params, request }: LoaderFunctionArgs) {
  const saved = new URL(request.url).searchParams.has("da-luu");
  if (params.id === "moi") return { product: null, saved };
  const product = await getProductForAdmin(params.id!);
  if (!product) throw data(null, 404);
  return { product, saved };
}

const wholeNumber = (s: unknown) => (String(s ?? "").trim() ? Number(String(s).replace(/[.\s₫]/g, "")) : NaN);
const linesOf = (s: string) => s.split("\n").map((l) => l.trim()).filter(Boolean);
/** "Nhãn: nội dung" on each line. */
const pair = (line: string): [string, string] => {
  const i = line.indexOf(":");
  return i < 0 ? [line, ""] : [line.slice(0, i).trim(), line.slice(i + 1).trim()];
};

export async function action({ request, params }: ActionFunctionArgs) {
  const form = await request.formData();
  const get = (k: string) => String(form.get(k) ?? "").trim();
  const isNew = params.id === "moi";
  return attempt(async () => {
    const intent = get("intent");
    if (intent === "image") {
      const file = form.get("file");
      if (!(file instanceof File) || !file.size) throw new UserError("Chọn một ảnh.");
      await addImage(params.id!, file);
      return { ok: "Đã thêm ảnh." };
    }
    if (intent === "remove-image") {
      await deleteImage(params.id!, get("image"));
      return { ok: "Đã xóa ảnh." };
    }
    if (intent === "delete") {
      await deleteProduct(params.id!);
      return redirect("/quan-tri/san-pham");
    }
    const [species, category] = get("place").split("/");
    const art = get("art") as ArtName;
    const all = (k: string) => form.getAll(k).map((v) => String(v).trim());
    const [labels, prices, compare, stock, was] = ["v-label", "v-price", "v-compare", "v-stock", "v-was"].map(all);
    const input: ProductInput = {
      id: isNew ? get("id").toUpperCase() : params.id!,
      name: get("name").slice(0, 150), slug: slugify(get("slug") || get("name")),
      species: species as Species, category, brand: get("brand") || null,
      art: artNames.includes(art) ? art : artNames[0], short: get("short").slice(0, 300), variantLabel: get("variantLabel") || "Loại",
      variants: all("v-sku").map((sku, i) => ({
        sku: sku.toUpperCase(), label: labels[i], price: wholeNumber(prices[i]), compareAt: compare[i] ? wholeNumber(compare[i]) : null,
        stock: wholeNumber(stock[i]), stockWas: wholeNumber(was[i]) || 0,
      })).filter((v) => v.sku || v.label),
      specs: linesOf(get("specs")).map(pair).map(([k, v]) => [k, v || null]),
      facets: Object.fromEntries(linesOf(get("facets")).map(pair).filter(([, v]) => v).map(([k, v]) => [k, v.split(";").map((x) => x.trim()).filter(Boolean)])),
      usage: get("usage"), caution: get("caution"),
      featured: form.has("featured"), consumable: form.has("consumable"), published: form.has("published"),
      addedAt: /^\d{4}-\d{2}-\d{2}$/.test(get("addedAt")) ? get("addedAt") : null,
    };
    await saveProduct(input, isNew);
    return redirect(`/quan-tri/san-pham/${input.id}?da-luu`);
  });
}

/** Photos from a phone are far larger than the page needs. */
async function shrink(file: File) {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/webp", 0.86));
  return new File([blob ?? file], "anh.webp");
}

function Photos({ images }: { images: string[] }) {
  const upload = useFetcher<typeof action>();
  const [problem, setProblem] = useState("");
  const add = async (files: FileList | null) => {
    setProblem("");
    for (const file of files ?? []) {
      try {
        const body = new FormData();
        body.set("intent", "image");
        body.set("file", await shrink(file));
        await upload.submit(body, { method: "post", encType: "multipart/form-data" });
      } catch {
        setProblem(`Không đọc được ảnh ${file.name}. Hãy dùng ảnh JPG, PNG hoặc WebP.`);
      }
    }
  };
  return (
    <section className="panel">
      <h2>Ảnh sản phẩm</h2>
      <ul className="photos">{images.map((id) => (
        <li key={id}><img src={`/anh/${id}`} alt="" /><Form method="post" onSubmit={confirmFirst("Xóa ảnh này?")}><input type="hidden" name="intent" value="remove-image" /><input type="hidden" name="image" value={id} /><button className="text-button">Xóa</button></Form></li>
      ))}</ul>
      <label className="button quiet file">{upload.state === "idle" ? "Thêm ảnh" : "Đang tải lên…"}<input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(e) => { void add(e.target.files); e.target.value = ""; }} /></label>
      <p className="muted">Ảnh đầu tiên hiện ở danh sách. Tối đa 8 ảnh.</p>
      {(problem || (upload.data && "error" in upload.data)) && <p className="error" role="alert">{problem || (upload.data as { error: string }).error}</p>}
    </section>
  );
}

const textOf = (rows: [string, string | null][]) => rows.map(([k, v]) => `${k}: ${v ?? ""}`).join("\n");

export default function ProductAdmin() {
  const { product: p, saved } = useLoaderData<typeof loader>();
  const result = useActionData<typeof action>();
  return (
    <>
      <Head title={p ? p.name : "Thêm sản phẩm"}>{p?.published && <Link to={`/san-pham/${p.slug}`}>Xem trên cửa hàng</Link>}</Head>
      <Result data={result ?? (saved ? { ok: "Đã lưu sản phẩm." } : undefined)} />
      {p ? <Photos images={p.images} /> : <p>Lưu sản phẩm trước, sau đó bạn có thể thêm ảnh.</p>}
      <Editor key={p ? JSON.stringify(p) : "moi"} p={p} />
      {p && <Form method="post" onSubmit={confirmFirst(`Xóa hẳn ${p.name}? Đơn cũ vẫn giữ tên và giá. Nếu chỉ muốn ngừng bán, hãy bỏ chọn "Đang bán".`)}><input type="hidden" name="intent" value="delete" /><button className="text-button error">Xóa sản phẩm</button></Form>}
    </>
  );
}

function Editor({ p }: { p: Awaited<ReturnType<typeof loader>>["product"] }) {
  const busy = useNavigation().state !== "idle";
  const [art, setArt] = useState<ArtName>(p?.art ?? "treats");
  const [rows, setRows] = useState(() => (p?.variants ?? []).map((v, i) => ({ key: i, ...v })) as { key: number; sku?: string; label?: string; price?: number; compareAt?: number | null; stock?: number }[]);
  const addRow = () => setRows([...rows, { key: Math.max(-1, ...rows.map((r) => r.key)) + 1 }]);
  return (
    <Form method="post" className="editor">
      <section className="panel stack">
        <h2>Thông tin</h2>
        <Field label="Tên sản phẩm" name="name" required defaultValue={p?.name} />
        {p ? <p className="muted">Mã sản phẩm: {p.id}</p> : <Field label="Mã sản phẩm" name="id" required hint="Chữ in hoa, số và dấu gạch ngang, ví dụ DOG-020. Không đổi được sau khi lưu." />}
        <Select label="Danh mục" name="place" required defaultValue={p ? `${p.species}/${p.category}` : ""}>
          <option value="">Chọn danh mục</option>
          {speciesOrder.map((s) => <optgroup key={s} label={worlds[s].name}>{worlds[s].categories.map((c) => <option key={c.slug} value={`${s}/${c.slug}`}>{c.name}</option>)}</optgroup>)}
        </Select>
        <Field label="Thương hiệu" name="brand" defaultValue={p?.brand ?? ""} />
        <Field label="Mô tả ngắn" name="short" required defaultValue={p?.short} />
        <Field label="Đường dẫn" name="slug" defaultValue={p?.slug} hint="Để trống để tự tạo từ tên." />
        <label className="check"><input type="checkbox" name="published" defaultChecked={p?.published ?? true} />Đang bán</label>
        <label className="check"><input type="checkbox" name="consumable" defaultChecked={p?.consumable} />Hàng dùng hết phải mua lại (hiện ở mục mua lại trên trang chủ)</label>
        <label className="check"><input type="checkbox" name="featured" defaultChecked={p?.featured} />Ưu tiên khi sắp xếp</label>
        <Field label="Ngày bắt đầu bán" name="addedAt" type="date" defaultValue={p?.addedAt ?? ""} hint="Điền để sản phẩm hiện ở mục Hàng mới." />
      </section>
      <section className="panel">
        <h2>Loại, giá và tồn kho</h2>
        <Field label="Khách chọn theo" name="variantLabel" required defaultValue={p?.variantLabel ?? "Loại"} hint="Ví dụ: Khối lượng, Kích thước, Vị." />
        <div className="table"><table className="variants-table">
          <thead><tr><th>SKU</th><th>Tên loại</th><th>Giá bán</th><th>Giá gốc</th><th>Tồn kho</th><th><span className="sr-only">Xóa</span></th></tr></thead>
          <tbody>{rows.map((v, i) => (
            <tr key={v.key}>
              <td><input name="v-sku" aria-label={`SKU loại ${i + 1}`} required defaultValue={v.sku} readOnly={!!v.sku} /></td>
              <td><input name="v-label" aria-label={`Tên loại ${i + 1}`} required defaultValue={v.label} /></td>
              <td><input name="v-price" aria-label={`Giá bán loại ${i + 1}`} inputMode="numeric" required defaultValue={v.price} /></td>
              <td><input name="v-compare" aria-label={`Giá gốc loại ${i + 1}`} inputMode="numeric" defaultValue={v.compareAt ?? ""} /></td>
              <td><input name="v-stock" aria-label={`Tồn kho loại ${i + 1}`} inputMode="numeric" required defaultValue={v.stock} /><input type="hidden" name="v-was" value={v.stock ?? 0} /></td>
              <td><button type="button" className="text-button" aria-label={`Xóa loại ${i + 1}`} onClick={() => setRows(rows.filter((r) => r.key !== v.key))}>Xóa</button></td>
            </tr>
          ))}</tbody>
        </table></div>
        <button type="button" className="button quiet" onClick={addRow}>Thêm loại</button>
        <p className="muted">Chỉ điền giá gốc khi sản phẩm thật sự từng bán giá đó và đang giảm.</p>
      </section>
      <section className="panel stack">
        <h2>Chi tiết</h2>
        <Field label="Thông số" name="specs" area defaultValue={p ? textOf(p.specs) : ""} hint='Mỗi dòng một mục, ví dụ "Trọng lượng: 375 g". Mục để trống sẽ hiện "Đang cập nhật".' />
        <Field label="Bộ lọc" name="facets" area defaultValue={p ? Object.entries(p.facets).map(([k, v]) => `${k}: ${v.join("; ")}`).join("\n") : ""} hint='Mỗi dòng một bộ lọc, các giá trị cách nhau bằng dấu chấm phẩy, ví dụ "Vị: Bò; Gà".' />
        <Field label="Cách dùng" name="usage" area defaultValue={p?.usage} />
        <Field label="Lưu ý" name="caution" area defaultValue={p?.caution} />
        <div className="art-pick"><Select label="Hình vẽ khi chưa có ảnh" name="art" value={art} onChange={(e) => setArt(e.target.value as ArtName)}>{artNames.map((a) => <option key={a}>{a}</option>)}</Select><ProductArt name={art} /></div>
      </section>
      <button className="button big" disabled={busy}>{busy ? "Đang lưu…" : "Lưu sản phẩm"}</button>
    </Form>
  );
}
