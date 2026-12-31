import { Form, Link, useLoaderData, type LoaderFunctionArgs } from "react-router";
import { listProductsForAdmin } from "../../.server/catalog";
import { Head } from "../../components/Admin";
import { ProductPic } from "../../components/Shop";
import { worlds } from "../../data/taxonomy";
import { plain, vnd } from "../../lib/util";

export async function loader({ request }: LoaderFunctionArgs) {
  const p = new URL(request.url).searchParams;
  const q = p.get("q") ?? "", filter = p.get("loc") ?? "";
  const all = await listProductsForAdmin();
  const tests: Record<string, (x: (typeof all)[number]) => boolean> = {
    "sap-het": (x) => x.variants.some((v) => v.stock <= 3),
    "dang-an": (x) => !x.published,
    dog: (x) => x.species === "dog", cat: (x) => x.species === "cat", hamster: (x) => x.species === "hamster",
  };
  const products = all.filter((x) => (tests[filter]?.(x) ?? true) && plain(`${x.name} ${x.id} ${x.variants.map((v) => v.sku).join(" ")}`).includes(plain(q)));
  return { q, filter, products };
}

export default function ProductsAdmin() {
  const { q, filter, products } = useLoaderData<typeof loader>();
  return (
    <>
      <Head title="Sản phẩm"><Link to="/quan-tri/san-pham/bang-tinh">Nhập từ bảng tính</Link><Link className="button" to="/quan-tri/san-pham/moi">Thêm sản phẩm</Link></Head>
      <Form className="bar" key={`${q}|${filter}`} onChange={(e) => e.target instanceof HTMLSelectElement && e.currentTarget.requestSubmit()}>
        <label>Tìm<input type="search" name="q" defaultValue={q} placeholder="Tên hoặc mã" /></label>
        <label>Lọc<select name="loc" defaultValue={filter}><option value="">Tất cả</option><option value="sap-het">Sắp hết hàng</option><option value="dang-an">Đang ẩn</option><option value="dog">Cho chó</option><option value="cat">Cho mèo</option><option value="hamster">Cho hamster</option></select></label>
        <button className="button quiet">Tìm</button>
      </Form>
      {!products.length ? <p>Không có sản phẩm nào khớp.</p> : (
        <div className="table"><table>
          <thead><tr><th>Sản phẩm</th><th>Danh mục</th><th className="num">Giá</th><th className="num">Tồn kho</th><th>Hiển thị</th></tr></thead>
          <tbody>{products.map((p) => {
            const prices = p.variants.map((v) => v.price);
            return (
              <tr key={p.id} data-world={p.species}>
                <td><Link className="product-cell" to={`/quan-tri/san-pham/${p.id}`}><span className="refill-art"><ProductPic product={p} /></span><span><b>{p.name}</b><small>{p.id}</small></span></Link></td>
                <td>{worlds[p.species].name}<small>{worlds[p.species].categories.find((c) => c.slug === p.category)?.name}</small></td>
                <td className="num">{prices.length ? vnd(Math.min(...prices)) : ""}{Math.max(...prices) > Math.min(...prices) && <small>đến {vnd(Math.max(...prices))}</small>}</td>
                <td className="num">{p.variants.map((v) => <small key={v.sku} data-low={v.stock <= 3 || undefined}>{v.label}: {v.stock}</small>)}</td>
                <td>{p.published ? "Đang bán" : <span className="tag">Đang ẩn</span>}</td>
              </tr>
            );
          })}</tbody>
        </table></div>
      )}
    </>
  );
}
