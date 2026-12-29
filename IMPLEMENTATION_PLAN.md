# Implementation plan: pet supplies storefront

Source brief: `content(1).md`. Audience: people in Vietnam who keep dogs, cats or hamsters, many of them first-time owners. The site's main job is to get each visitor into the right animal's shop, then to the right size and variant.

## 1. Design direction

**Idea: three doors in one painted wall.** The brief's hero line is "Mỗi bé một thế giới". So the home page opens on a yellow Vietnamese house wall with a cement-tile floor (gạch bông) and three openings at different scales: a kennel for the dog, an eared arch for the cat, a mouse-hole for the hamster. The doors are the species navigation. Choosing one makes that door grow until it fills the screen, and you arrive in that animal's shop.

The door shape then does a job everywhere else: each product stands in front of its species' door, so a mixed grid can be read at a glance.

### Tokens

| Token | Value | Use |
|---|---|---|
| Wall | `#FFC933` | Hero wall, highlights |
| Shutter | `#0D3B3E` | Text, primary buttons, footer |
| Dog | `#14805E` | /cho world |
| Cat | `#F4738F` | /meo world |
| Hamster | `#5566DB` | /hamster world |
| Plaster | `#FFFFFF` | Page background |

Each world also has a pale tint for doors behind products.

**Type.** Phudu for headlines: a typeface drawn from hand-painted Vietnamese shop signs, so diacritics are part of the design. Be Vietnam Pro for everything else.

**Layout.** Left-aligned. Products stand on a floor line instead of sitting in bordered cards.

```
 logo   Chó Mèo Hamster Thương hiệu Ưu đãi Cẩm nang   [search]  cart
 ┌ wall ───────────────────────────────────────────────────────────┐
 │ MỖI BÉ MỘT THẾ GIỚI,                 /\                          │
 │ MỖI MÓN MỘT NIỀM VUI.               /  \      /\__/\             │
 │ copy  [Mua sắm ngay]               | dog|     | cat |     __     │
 │ Bạn đang chăm bé nào?              |    |     |     |    (ham)   │
 ├ tile floor ─────────[Mua cho chó]──[Mua cho mèo]──[Mua cho ham…]─┤
```

### Reviewed against the brief

- First instinct was cream, a rounded font and pastel cards. That is every pet shop, so it was replaced by the painted wall and sign lettering.
- Paw prints, wavy dividers and fade-up on every section were cut. The door is the one bold device.

## 2. Motion

| Moment | Behaviour |
|---|---|
| Home load | Doors open in order, pets look out. Plays once |
| Pointer on hero | Pets' eyes follow it |
| Choosing a species | Door grows to fill the screen, then retracts into the shop header |
| Product card to detail | The illustration morphs into place (View Transitions) |
| Add to cart | The item flies to the cart, the count bumps |
| Switching combo | Items drop onto the floor one by one |
| Filtering | Products glide to their new places |

`prefers-reduced-motion` turns all of these into instant changes.

## 3. Engineering

- React Router 8 (framework mode), TypeScript, Vite. Every known route is **prerendered to static HTML** so titles, descriptions and breadcrumbs are in the page source, as section 18 needs.
- Motion for layout animation, plain CSS with custom properties, self-hosted fonts.
- `app/config/site.ts` holds every business placeholder. Empty fields show "Đang cập nhật", never an invented value.
- `app/data/*` holds taxonomy, products, combos, guides, FAQ and policies.
- `app/lib/orders.ts` is the seam for a real backend. Today it stores test orders in the browser.

## 4. Content rules carried into code

- No invented ratings, brands, discounts, certifications or delivery promises.
- "Hàng mới", brands and offers appear only when the data has them.
- Demo prices and stock are labelled as such across the site.
- Contact and newsletter forms report failure until an endpoint is configured.
- Food, sizing and housing advice points to the label or manufacturer.

## 5. Build order

1. Scaffold, tokens, data layer
2. Illustrations: three pets, product set
3. Shell: header, search, footer, door transition
4. Home
5. Species, category, search and filtering
6. Product detail, cart, checkout, confirmation, tracking
7. Combos, guides, FAQ, contact, about, policies
8. Checks: types, build, every route, purchase flow, mobile, reduced motion

## 6. Outside this build

Admin for products, stock and orders, plus payment and shipping integrations. These need a backend and decisions from the shop owner.
