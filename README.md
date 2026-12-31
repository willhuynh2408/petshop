# Pet supplies shop

Online shop for dog, cat and hamster supplies: catalogue, accounts, checkout with MB Bank QR transfer or cash on delivery, and a back office at `/quan-tri`. The content comes from `content(1).md`. Design and technical decisions are in `IMPLEMENTATION_PLAN.md`.

## Run it on your computer

```
npm install
npm run dev                          # http://localhost:5173
npm run admin -- you@example.com     # makes you an admin (stop the server first)
npm run typecheck
npm run build && npm run preview     # the production build on http://localhost:4173
```

No database server is needed: locally, Postgres runs inside Node and keeps its data in `.data`. Delete that folder to start over.

## Settings on the server

Set these in Vercel under Project → Settings → Environment Variables, then redeploy.

| Name | Needed | What it does |
|---|---|---|
| `DATABASE_URL` | Yes | Postgres address. Added automatically by the Neon integration. |
| `APP_URL` | Recommended | The shop's address, such as `https://my-shop.vn`. Used in emails and Google sign-in. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | For Google sign-in | See below. |
| `ADMIN_EMAILS` | Optional | Addresses, separated by commas, that become admins when they sign in with Google. |
| `SEPAY_API_KEY` | For automatic payment confirmation | See below. |
| `RESEND_API_KEY`, `EMAIL_FROM` | For emails | Order emails and "forgot password". `EMAIL_FROM` looks like `Shop <no-reply@my-shop.vn>`. |

Everything else (shop name, bank account, delivery fees, policies, products) is edited at `/quan-tri`.

### First admin on the live shop

Open the live shop once so the tables are created, then:

```
npx vercel env pull .env.local --environment=production
npm run admin -- you@example.com https://address-of-the-shop
```

It prints a link, valid once within 24 hours, to choose a password.

### Google sign-in

1. Go to https://console.cloud.google.com, create a project, and fill in the OAuth consent screen (External, scopes `email`, `profile`, `openid`).
2. Under Credentials, create an OAuth client ID of type Web application.
3. Add the authorised redirect URI `https://address-of-the-shop/dang-nhap/google/ve`, and `http://localhost:5173/dang-nhap/google/ve` for local work.
4. Put the client ID and secret in the two variables above. The Google button appears once both are set.
5. Publish the consent screen. Until then only test users can sign in.

### Tự xác nhận chuyển khoản (automatic payment confirmation)

MB Bank does not tell a website about incoming transfers by itself. SePay watches the account and calls the shop.

1. Register at https://sepay.vn and link the MB Bank account.
2. Make up a long random key and save it as `SEPAY_API_KEY` in Vercel.
3. In SePay, add a webhook: address `https://address-of-the-shop/api/sepay`, event "money in", authentication "API Key" with the same key.
4. Send a small transfer for a test order. The order page changes to paid by itself.

Without SePay the shop still works: check the bank app, open the order in `/quan-tri`, and press "Ghi nhận đã nhận tiền".

## How orders move

- **Bank transfer:** the customer scans a QR that already holds the amount and order code. The order is confirmed when the full amount has arrived. Unpaid orders are cancelled after 24 hours and their stock is returned.
- **Cash on delivery:** off until enabled in settings. The admin confirms the order, then records the cash after delivery.
- **Refunds:** the admin sends the money back through the bank and records it. Orders that hold money they should not are on the to-do list.
- **Money with a wrong note** is listed under Thanh toán → Chưa khớp đơn, to be attached by hand.

## Opening the shop

The shop starts closed: only admins can place (test) orders, search engines are kept out, and a notice says prices are samples. In `/quan-tri/cai-dat`, fill in what the page lists as missing, replace the sample products, then press "Mở bán".

- **Policies:** "Điền bản nháp" fills the empty boxes with drafts that describe how the site works. Replace everything in [brackets]. The shop will not open while brackets remain.
- **Products:** under Sản phẩm → Nhập từ bảng tính, download the catalogue as CSV, replace it with your own goods, and upload it. Tick the box that hides everything not in the file to retire the samples. A file with a mistake changes nothing.

## What stays in code

Combos, care guides, FAQ and the category list are in `app/data`. The nine care guides need review by someone with pet-care expertise.

## Hosting

`vercel.json` builds the site and `scripts/vercel-output.mjs` packs it for Vercel, with the server in Singapore. Database changes go in the `migrations` list in `app/.server/db.ts`: add a step at the end, never edit an old one.
