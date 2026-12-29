import { Link, useLocation, type MetaArgs } from "react-router";
import { PENDING } from "../config/site";
import { policies } from "../data/content";
import { pageMeta } from "../lib/meta";
import NotFound from "./not-found";

const find = (pathname: string) => policies.find((p) => p.path === pathname.replace(/\/$/, ""));

export const meta = ({ location }: MetaArgs) => {
  const p = find(location.pathname);
  return p ? pageMeta(p.title, `${p.title} của cửa hàng.`, p.path, [{ name: p.title }]) : [{ title: "Không tìm thấy trang" }];
};

export default function PolicyPage() {
  const p = find(useLocation().pathname);
  if (!p) return <NotFound />;
  return (
    <div className="wrap page">
      <h1>{p.title}</h1>
      {p.fields.some(([, v]) => !v) && <p className="alert">Chính sách này chưa có hiệu lực. Cửa hàng đang hoàn thiện các mục bên dưới.</p>}
      <dl className="policy">
        {p.fields.map(([k, v]) => <div key={k}><dt>{k}</dt><dd className={v ? undefined : "muted"}>{v ?? PENDING}</dd></div>)}
      </dl>
      <ul className="siblings">
        {policies.filter((x) => x !== p).map((x) => <li key={x.path}><Link to={x.path} viewTransition>{x.title}</Link></li>)}
      </ul>
    </div>
  );
}
