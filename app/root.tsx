import "@fontsource-variable/phudu/index.css";
import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/500.css";
import "@fontsource/be-vietnam-pro/700.css";
import "./styles/app.css";
import "./styles/pages.css";
import "./styles/shop.css";

import type { ReactNode } from "react";
import {
  isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration, useLocation, useRouteError,
  type LoaderFunctionArgs, type MiddlewareFunction, type ShouldRevalidateFunctionArgs,
} from "react-router";
import { getUser, lazyUser, originOf, userContext } from "./.server/auth";
import { getShopData } from "./.server/catalog";
import { db } from "./.server/db";
import { DoorProvider } from "./components/Door";
import { Footer, Header, Toaster } from "./components/Shell";
import type { Shop } from "./lib/shop";
import NotFound from "./routes/not-found";

export const middleware: MiddlewareFunction<Response>[] = [
  async ({ request, context }, next) => {
    // Forms may only be sent from our own pages. The bank webhook has its own secret instead.
    const origin = request.headers.get("Origin");
    const url = new URL(request.url);
    if (request.method !== "GET" && request.method !== "HEAD" && !url.pathname.startsWith("/api/sepay") && origin !== url.origin) {
      throw new Response("Forbidden", { status: 403 });
    }
    context.set(userContext, lazyUser(request));
    const res = await next();
    res.headers.set("X-Content-Type-Options", "nosniff");
    res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    res.headers.set("Content-Security-Policy", "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'");
    if (!res.headers.has("Cache-Control")) res.headers.set("Cache-Control", "private, no-cache");
    return res;
  },
];

export async function loader(args: LoaderFunctionArgs): Promise<Shop> {
  const [data, user] = await Promise.all([getShopData(), getUser(args)]);
  const saved = user ? await db.query<{ id: string }>("select product_id as id from wishlist where user_id = $1", [user.id]) : [];
  return { ...data, user, wishlist: saved.map((s) => s.id), origin: originOf(args.request) };
}

// Moving between pages reuses the catalogue for a minute, so navigation feels instant.
// Prices and stock are checked again on the server when an order is placed.
let refreshed = Date.now();
export function shouldRevalidate({ currentUrl, nextUrl, formMethod, defaultShouldRevalidate }: ShouldRevalidateFunctionArgs) {
  if (!formMethod && currentUrl.href !== nextUrl.href && Date.now() - refreshed < 60_000) return false;
  refreshed = Date.now();
  return defaultShouldRevalidate;
}

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#FFC933" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

function Frame({ children }: { children: ReactNode }) {
  return (
    <DoorProvider>
      <a className="skip" href="#noi-dung">Bỏ qua menu</a>
      <Header />
      <main id="noi-dung">{children}</main>
      <Footer />
      <Toaster />
    </DoorProvider>
  );
}

export default function App() {
  const { pathname } = useLocation();
  return pathname.startsWith("/quan-tri") ? <Outlet /> : <Frame><Outlet /></Frame>;
}

export function ErrorBoundary() {
  const error = useRouteError();
  if (isRouteErrorResponse(error) && error.status === 404) return <Frame><NotFound /></Frame>;
  return (
    <Frame>
      <div className="wrap page">
        <h1>Trang này đang gặp lỗi</h1>
        <p>Tải lại trang để thử lần nữa. Giỏ hàng của bạn vẫn được giữ nguyên.</p>
        <button className="button" onClick={() => location.reload()}>Tải lại trang</button>
      </div>
    </Frame>
  );
}
