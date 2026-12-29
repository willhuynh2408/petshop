import "@fontsource-variable/phudu/index.css";
import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/500.css";
import "@fontsource/be-vietnam-pro/700.css";
import "./styles/app.css";
import "./styles/pages.css";

import type { ReactNode } from "react";
import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration, useRouteError } from "react-router";
import { DoorProvider } from "./components/Door";
import { Footer, Header, Toaster } from "./components/Shell";
import NotFound from "./routes/not-found";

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
  return <Frame><Outlet /></Frame>;
}

export function HydrateFallback() {
  return <Frame><div className="wrap page loading" role="status">Đang mở trang…</div></Frame>;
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
