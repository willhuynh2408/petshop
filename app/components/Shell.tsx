import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router";
import { PENDING, site } from "../config/site";
import { activeCategories, getSku } from "../data/products";
import { speciesOrder, worlds, type Species } from "../data/taxonomy";
import { useCart } from "../lib/cart";
import { search, suggestions } from "../lib/search";
import { createStore, send, vnd } from "../lib/util";
import { WorldLink } from "./Door";
import { DoorShape, Pet } from "./Pets";
import { ProductArt } from "./ProductArt";

/* ---------- Icons ---------- */

const icon = (d: ReactNode) => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);
const SearchIcon = () => icon(<><circle cx="11" cy="11" r="6.500" /><path d="M16 16l5 5" /></>);
const CartIcon = () => icon(<><path d="M3 9h18l-2 11H5L3 9Z" /><path d="M8 9l3-6M16 9l-3-6" /></>);
const UserIcon = () => icon(<><circle cx="12" cy="8" r="4" /><path d="M4 21c1-5 4-7 8-7s7 2 8 7" /></>);
const MenuIcon = () => icon(<path d="M3 7h18M3 12h18M3 17h18" />);
const CloseIcon = () => icon(<path d="M5 5l14 14M19 5L5 19" />);

export function Logo() {
  return (
    <span className="logo">
      <span className="logo-doors" aria-hidden="true">
        {speciesOrder.map((s) => <span key={s} data-world={s}><DoorShape species={s} /></span>)}
      </span>
      {site.name}
    </span>
  );
}

/* ---------- Toast ---------- */

interface Toast { text: string; id: number }
let toastStore: Toast | null = null;
const toastListeners = new Set<(t: Toast | null) => void>();
export function notify(text: string) {
  toastStore = { text, id: Date.now() };
  toastListeners.forEach((l) => l(toastStore));
}

export function Toaster() {
  const [toast, setToast] = useState<Toast | null>(null);
  useEffect(() => {
    toastListeners.add(setToast);
    return () => void toastListeners.delete(setToast);
  }, []);
  // Checkout has its own summary, so the message would only cover the form.
  const { pathname } = useLocation();
  useEffect(() => {
    if (/^\/(thanh-toan|dat-hang-thanh-cong)/.test(pathname)) setToast(null);
  }, [pathname]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(t);
  }, [toast]);
  return (
    <div className="toaster" role="status">
      {toast && (
        <div className="toast" key={toast.id}>
          <span>{toast.text}</span>
          <Link to="/gio-hang" onClick={() => setToast(null)}>Xem giỏ hàng</Link>
        </div>
      )}
    </div>
  );
}

/* ---------- Search ---------- */

export function SearchBox({ autoFocus, initial = "", onDone }: { autoFocus?: boolean; initial?: string; onDone?: () => void }) {
  const [q, setQ] = useState(initial);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const box = useRef<HTMLFormElement>(null);
  const id = useId();
  const results = search(q).slice(0, 5);

  const go = (term: string) => {
    if (!term.trim()) return;
    setQ(term);
    setOpen(false);
    onDone?.();
    navigate(`/tim-kiem?q=${encodeURIComponent(term.trim())}`);
  };

  return (
    <form
      ref={box} className="search" role="search" action="/tim-kiem"
      onSubmit={(e) => { e.preventDefault(); go(q); }}
      onFocus={() => setOpen(true)}
      onBlur={(e) => { if (!box.current?.contains(e.relatedTarget)) setOpen(false); }}
      onKeyDown={(e) => { if (e.key === "Escape" && open) { e.preventDefault(); setOpen(false); } }}
    >
      <label htmlFor={id} className="sr-only">Tìm sản phẩm</label>
      <input
        id={id} name="q" type="search" value={q} autoFocus={autoFocus} autoComplete="off"
        placeholder="Tìm thức ăn, đồ chơi, chuồng nuôi..."
        onChange={(e) => { setQ(e.target.value); setOpen(true); }}
      />
      <button type="submit" aria-label="Tìm kiếm"><SearchIcon /></button>
      {open && (
        <div className="search-panel">
          {q.trim() ? (
            results.length ? (
              <ul>
                {results.map((p) => (
                  <li key={p.id}>
                    <Link to={`/san-pham/${p.slug}`} onClick={() => { setOpen(false); onDone?.(); }}>
                      <ProductArt name={p.art} />
                      <span>{p.name}<small>{worlds[p.species].name}</small></span>
                      <b>{vnd(p.variants[0].price)}</b>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : <p>Chưa tìm thấy “{q.trim()}”. Hãy thử từ khóa ngắn hơn.</p>
          ) : (
            <>
              <p>Gợi ý tìm kiếm</p>
              <div className="chips">
                {suggestions.map((s) => <button type="button" key={s} onClick={() => go(s)}>{s}</button>)}
              </div>
            </>
          )}
        </div>
      )}
    </form>
  );
}

/* ---------- Header ---------- */

const plainNav = [["/thuong-hieu", "Thương hiệu"], ["/khuyen-mai", "Ưu đãi"], ["/cam-nang", "Cẩm nang"]] as const;

function WorldMenu({ species }: { species: Species }) {
  const w = worlds[species];
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const here = pathname === `/${w.slug}` || pathname.startsWith(`/${w.slug}/`);
  return (
    <li
      data-world={species} data-open={open}
      onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(true)}
      onPointerLeave={() => setOpen(false)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
      onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}
    >
      <WorldLink species={species} className="nav-link" aria-current={here ? "page" : undefined} onClick={() => setOpen(false)}>{w.name}</WorldLink>
      <button type="button" className="nav-more" aria-expanded={open} aria-label={`Danh mục cho ${w.pet}`} onClick={() => setOpen(!open)}>
        {icon(<path d="M7 10l5 5 5-5" />)}
      </button>
      <div className="nav-panel">
        <Pet species={species} />
        <ul>
          {activeCategories(species).map((c) => (
            <li key={c.slug}>
              <Link to={`/${w.slug}/${c.slug}`} viewTransition onClick={() => setOpen(false)}>
                {c.name}<small>{c.children.slice(0, 3).join(", ")}</small>
              </Link>
            </li>
          ))}
        </ul>
        <WorldLink species={species} className="button" onClick={() => setOpen(false)}>Xem tất cả đồ cho {w.pet}</WorldLink>
      </div>
    </li>
  );
}

function MobileMenu() {
  const ref = useRef<HTMLDialogElement>(null);
  const close = () => ref.current?.close();
  return (
    <>
      <button type="button" className="icon-button only-mobile" aria-label="Mở menu" onClick={() => ref.current?.showModal()}><MenuIcon /></button>
      <dialog ref={ref} className="mobile-menu" aria-label="Menu">
        <div className="mobile-menu-top"><Logo /><button type="button" className="icon-button" aria-label="Đóng menu" onClick={close}><CloseIcon /></button></div>
        <SearchBox onDone={close} />
        <div className="mobile-doors">
          {speciesOrder.map((s) => (
            <WorldLink key={s} species={s} data-world={s} onClick={close} from=".mini-door">
              <span className="mini-door"><DoorShape species={s} /><Pet species={s} /></span>
              {worlds[s].name}
            </WorldLink>
          ))}
        </div>
        <ul>
          {[...plainNav, ["/combo", "Combo"], ["/theo-doi-don-hang", "Tra cứu đơn"], ["/tai-khoan", "Tài khoản"], ["/lien-he", "Liên hệ"]].map(([to, label]) => (
            <li key={to}><Link to={to} viewTransition onClick={close}>{label}</Link></li>
          ))}
        </ul>
      </dialog>
    </>
  );
}

export function Header() {
  const { count } = useCart();
  return (
    <header className="site-header">
      {site.isDemo && <p className="demo-strip">Bản xem thử: sản phẩm, giá và tồn kho chỉ để minh họa.</p>}
      <div className="wrap header-row">
        <MobileMenu />
        <Link to="/" viewTransition aria-label={`${site.name}, trang chủ`}><Logo /></Link>
        <nav aria-label="Chính" className="only-desktop">
          <ul className="nav">
            {speciesOrder.map((s) => <WorldMenu key={s} species={s} />)}
            {plainNav.map(([to, label]) => <li key={to}><NavLink to={to} viewTransition className="nav-link">{label}</NavLink></li>)}
          </ul>
        </nav>
        <div className="header-tools">
          <div className="only-desktop"><SearchBox /></div>
          <Link to="/tai-khoan" viewTransition className="icon-button only-desktop" aria-label="Tài khoản"><UserIcon /></Link>
          <Link to="/gio-hang" viewTransition className="icon-button cart-button" data-cart-target aria-label={`Giỏ hàng, ${count} sản phẩm`}>
            <CartIcon />{count > 0 && <span key={count} className="count">{count}</span>}
          </Link>
        </div>
      </div>
    </header>
  );
}

/* ---------- Footer ---------- */

export function useSendForm(endpoint: string | null) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "failed" | "unavailable">("idle");
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setState("sending");
    try {
      await send(endpoint, Object.fromEntries(new FormData(form)));
      form.reset();
      setState("sent");
    } catch (err) {
      setState((err as Error).message === "not-configured" ? "unavailable" : "failed");
    }
  };
  return { state, submit };
}

function Newsletter() {
  const { state, submit } = useSendForm(site.endpoints.newsletter);
  return (
    <form className="newsletter" onSubmit={submit}>
      <label htmlFor="newsletter-email">Nhận thông tin sản phẩm mới và ưu đãi từ cửa hàng.</label>
      <div><input id="newsletter-email" name="email" type="email" required autoComplete="email" placeholder="Email của bạn" /><button className="button sun" disabled={state === "sending"}>Đăng ký</button></div>
      <p role="status">
        {state === "sent" ? "Đã đăng ký." : state === "failed" ? "Chưa đăng ký được. Kiểm tra kết nối rồi thử lại."
          : state === "unavailable" ? "Cửa hàng chưa mở đăng ký, email của bạn chưa được gửi đi."
          : "Bạn có thể từ chối nhận email bất cứ lúc nào."}
      </p>
    </form>
  );
}

const footerGroups: [string, [string, string][]][] = [
  ["Mua sắm", [["/cho", "Chó"], ["/meo", "Mèo"], ["/hamster", "Hamster"], ["/thuong-hieu", "Thương hiệu"], ["/combo", "Combo"], ["/khuyen-mai", "Ưu đãi"]]],
  ["Hỗ trợ", [["/faq", "Hướng dẫn mua hàng"], ["/theo-doi-don-hang", "Tra cứu đơn"], ["/chinh-sach/giao-hang", "Giao hàng"], ["/chinh-sach/doi-tra", "Đổi trả"], ["/chinh-sach/thanh-toan", "Thanh toán"], ["/faq", "Câu hỏi thường gặp"]]],
  ["Về cửa hàng", [["/gioi-thieu", "Giới thiệu"], ["/lien-he", "Liên hệ"], ["/dieu-khoan", "Điều khoản"], ["/chinh-sach/bao-mat", "Bảo mật"]]],
];

export function Footer() {
  const { legal, contact, social } = site;
  const links = ([["Facebook", social.facebook], ["Zalo", social.zalo], ["TikTok", social.tiktok]] as const).filter(([, u]) => u);
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div className="footer-intro">
          <Logo />
          <p>Mua sắm đồ dùng cho chó, mèo và hamster tại một nơi. Tìm sản phẩm phù hợp với nhu cầu của bé và nhận hỗ trợ khi cần.</p>
          <Newsletter />
        </div>
        {footerGroups.map(([title, items]) => (
          <nav key={title} aria-label={title}>
            <h2>{title}</h2>
            <ul>{items.map(([to, label]) => <li key={label}><Link to={to} viewTransition>{label}</Link></li>)}</ul>
          </nav>
        ))}
      </div>
      <div className="wrap footer-legal">
        <p>{legal.name ?? `Tên pháp lý: ${PENDING.toLowerCase()}`}{legal.businessId && `, mã số doanh nghiệp ${legal.businessId}`}</p>
        <p>Địa chỉ: {contact.address ?? PENDING.toLowerCase()}</p>
        <p>Hotline: {contact.hotline ?? PENDING.toLowerCase()}</p>
        <p>Email: {contact.email ?? PENDING.toLowerCase()}</p>
        {links.map(([name, url]) => <a key={name} href={url!}>{name}</a>)}
      </div>
    </footer>
  );
}
