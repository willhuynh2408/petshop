# Pet supplies storefront

Storefront for dog, cat and hamster supplies, built from `content(1).md`. Design and technical decisions are in `IMPLEMENTATION_PLAN.md`.

```
npm install
npm run dev        # development
npm run build      # static site in build/client
npm run preview    # serve that build at http://localhost:4173
npm run typecheck
```

## Before opening the shop

| What | Where |
|---|---|
| Brand name, contacts, legal details, social links, payment methods | `app/config/site.ts` |
| Real products, prices, stock, brands, dates | `app/data/products.ts` |
| Combos, guides, FAQ, policies | `app/data/content.ts` |
| Orders: replace the browser-only version with your API | `app/lib/orders.ts` |
| Contact and newsletter endpoints | `endpoints` in `app/config/site.ts` |
| Remove the demo notices and allow search engines | `isDemo: false` in `app/config/site.ts` |

A field left as `null` shows "Đang cập nhật". Sections for new arrivals, brands and offers appear once the data contains them. "Ba Bé" is a working name.

## Hosting

Any static host works. Serve `build/client`, and answer unknown paths with `__spa-fallback.html`.
