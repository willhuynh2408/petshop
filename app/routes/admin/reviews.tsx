import { Form, Link, useLoaderData, type ActionFunctionArgs } from "react-router";
import { listReviews } from "../../.server/admin";
import { forgetCatalog } from "../../.server/catalog";
import { db } from "../../.server/db";
import { Head } from "../../components/Admin";
import { Stars } from "../../components/Shop";
import { day } from "../../lib/util";

export const loader = async () => ({ reviews: await listReviews() });

export async function action({ request }: ActionFunctionArgs) {
  await db.query("update reviews set visible = not visible where id = $1::int", [Number((await request.formData()).get("id")) || 0]);
  forgetCatalog();
  return null;
}

export default function ReviewsPage() {
  const { reviews } = useLoaderData<typeof loader>();
  return (
    <>
      <Head title="Đánh giá" />
      <p>Chỉ khách đã nhận hàng mới viết được đánh giá. Hãy ẩn nội dung xúc phạm hoặc lộ thông tin cá nhân, không ẩn chỉ vì điểm thấp.</p>
      {!reviews.length && <p>Chưa có đánh giá nào.</p>}
      <ul className="stacked">{reviews.map((r) => (
        <li key={r.id} data-off={!r.visible || undefined}>
          <Stars value={r.rating} /><p>{r.body || "Không có nhận xét."}</p>
          <small>{r.name}, {day(r.at)}, <Link to={`/san-pham/${r.slug}`}>{r.product}</Link></small>
          <Form method="post"><input type="hidden" name="id" value={r.id} /><button className="text-button">{r.visible ? "Ẩn" : "Hiện lại"}</button></Form>
        </li>
      ))}</ul>
    </>
  );
}
