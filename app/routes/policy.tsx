import { data, Link, useLocation, type LoaderFunctionArgs, type MetaArgs } from "react-router";
import { policies } from "../data/content";
import { isFinished } from "../data/policy-drafts";
import { pageMeta } from "../lib/meta";
import { PENDING, useShop } from "../lib/shop";
import NotFound from "./not-found";

const find = (pathname: string) => policies.find((p) => p.path === pathname.replace(/\/$/, ""));

/** Unknown addresses answer with a real 404. */
export function loader({ request }: LoaderFunctionArgs) {
  if (!find(new URL(request.url).pathname)) throw data(null, 404);
  return null;
}

export const meta = ({ location, matches }: MetaArgs) => {
  const p = find(location.pathname);
  return p ? pageMeta(matches, p.title, `${p.title} của cửa hàng.`, p.path, [{ name: p.title }]) : [{ title: "Không tìm thấy trang" }];
};

export default function PolicyPage() {
  const p = find(useLocation().pathname);
  const texts = useShop().settings.policies[p?.path ?? ""] ?? {};
  if (!p) return <NotFound />;
  return (
    <div className="wrap page">
      <h1>{p.title}</h1>
      {p.fields.some((k) => !isFinished(texts[k])) && <p className="alert">Chính sách này chưa có hiệu lực. Cửa hàng đang hoàn thiện các mục bên dưới.</p>}
      <dl className="policy">
        {p.fields.map((k) => <div key={k}><dt>{k}</dt><dd className={isFinished(texts[k]) ? "lines" : "muted"}>{isFinished(texts[k]) ? texts[k] : PENDING}</dd></div>)}
      </dl>
      <ul className="siblings">
        {policies.filter((x) => x !== p).map((x) => <li key={x.path}><Link to={x.path} viewTransition>{x.title}</Link></li>)}
      </ul>
    </div>
  );
}
