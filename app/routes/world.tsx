import { useRef } from "react";
import { Link, useLocation, type MetaArgs } from "react-router";
import { Pet, useWatchPointer } from "../components/Pets";
import { ProductArt } from "../components/ProductArt";
import { Listing } from "../components/Shop";
import { activeCategories, products } from "../data/products";
import { worldBySlug } from "../data/taxonomy";
import { pageMeta } from "../lib/meta";
import NotFound from "./not-found";

const worldOf = (pathname: string) => worldBySlug(pathname.split("/")[1]);

export const meta = ({ location }: MetaArgs) => {
  const w = worldOf(location.pathname);
  return w ? pageMeta(w.metaTitle, w.metaDescription, `/${w.slug}`, [{ name: w.name }]) : [];
};

export default function WorldPage() {
  const { pathname } = useLocation();
  const hero = useRef<HTMLElement>(null);
  useWatchPointer(hero);
  const w = worldOf(pathname);
  if (!w) return <NotFound />;
  return (
    <div data-world={w.id} key={w.id}>
      <section className="world-hero" data-world-hero ref={hero}>
        <div className="wrap">
          <div className="world-copy">
            <h1>Cửa hàng cho {w.name.toLowerCase()}</h1>
            <p>{w.intro}</p>
          </div>
          <div className="world-scene" aria-hidden="true">
            <ProductArt name={w.props[0]} />
            <ProductArt name={w.props[1]} />
            <Pet species={w.id} />
            <ProductArt name={w.props[2]} />
          </div>
        </div>
      </section>
      <nav className="wrap world-cats" aria-label={`Danh mục cho ${w.pet}`}>
        <ul>
          {activeCategories(w.id).map((c) => (
            <li key={c.slug}>
              <Link to={`/${w.slug}/${c.slug}`} viewTransition>
                <ProductArt name={products.find((p) => p.species === w.id && p.category === c.slug)!.art} />
                <span>{c.name}<small>{c.children.slice(0, 3).join(", ")}</small></span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <section className="wrap section">
        <h2>Tất cả đồ cho {w.pet}</h2>
        <Listing products={products.filter((p) => p.species === w.id)} />
      </section>
    </div>
  );
}
