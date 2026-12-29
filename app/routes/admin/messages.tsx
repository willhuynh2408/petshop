import { Form, useLoaderData, type ActionFunctionArgs } from "react-router";
import { listMessages, listSubscribers } from "../../.server/admin";
import { db } from "../../.server/db";
import { Head } from "../../components/Admin";
import { Copy } from "../../components/OrderView";
import { when } from "../../lib/util";

export const loader = async () => ({ messages: await listMessages(), subscribers: await listSubscribers() });

export async function action({ request }: ActionFunctionArgs) {
  await db.query("update messages set handled = not handled where id = $1::int", [Number((await request.formData()).get("id")) || 0]);
  return null;
}

export default function MessagesPage() {
  const { messages, subscribers } = useLoaderData<typeof loader>();
  return (
    <>
      <Head title="Tin nhắn" />
      {!messages.length && <p>Chưa có tin nhắn nào từ trang liên hệ.</p>}
      <ul className="stacked">{messages.map((m) => (
        <li key={m.id} data-off={m.handled || undefined}>
          <h2>{m.topic}</h2><p className="lines">{m.body}</p>
          <small>{m.name}, {m.reply}, {when(m.at)}</small>
          <div className="buy-row"><Copy value={m.reply} label="cách liên lạc" /><Form method="post"><input type="hidden" name="id" value={m.id} /><button className="text-button">{m.handled ? "Đánh dấu chưa trả lời" : "Đánh dấu đã trả lời"}</button></Form></div>
        </li>
      ))}</ul>
      <section className="panel"><h2>Đăng ký nhận tin</h2>
        <p>{subscribers.length} email đã đăng ký. {subscribers.length > 0 && <Copy value={subscribers.join(", ")} label="danh sách email" />}</p>
        <p className="muted">Mỗi email quảng cáo cần có cách từ chối nhận tin.</p></section>
    </>
  );
}
