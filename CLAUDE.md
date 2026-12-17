# CLAUDE.md: GTM Demo Shop

## What this project is
A small fake e-commerce shop that demonstrates analytics tracking:
web GTM → server-side GTM (sGTM on Stape) → GA4 and Meta (Pixel + Conversions API),
with event deduplication for `add_to_cart` and `purchase`.

The UI is deliberately simple. The tracking is the point of the project.
I'm learning GTM while building this: when you write or change tracking code,
explain in 2–3 lines what it does and why.

## Stack
- Next.js (App Router) + TypeScript (strict)
- Tailwind CSS v4 (tokens live in `app/globals.css` under `@theme`)
- `lucide-react` for icons
- `@next/third-parties` for GTM (`<GoogleTagManager gtmId=... />` in `app/layout.tsx`)
- Fonts via `next/font/google`: Inter (body), Space Grotesk (headings), JetBrains Mono (code/events)
- Deployed on Vercel

## Screens (3 pages)
1. `/` Products: header (logo "Demo Shop", "GTM tracking demo" badge, Cart link with count badge),
   grid of 3 product cards (Basic tee ₹799 SKU_TEE, Ceramic mug ₹449 SKU_MUG, Art poster ₹599 SKU_POSTER),
   each with an "Add to cart" button. Right side: dark "dataLayer events" panel.
2. `/cart` Cart: line items (each with a quantity stepper and a "Remove" button), total,
   "Place order" button, "Continue shopping" link. Empty state when the cart has no items.
   Side panel shows the purchase dataLayer push that will fire.
3. `/order/[id]` Order confirmed: order ID, the pushed purchase event,
   and a panel explaining Pixel + CAPI deduplication.

Layout: header full width; main is `max-w-7xl mx-auto p-8`, a `flex flex-wrap gap-6` row:
content `flex-[999_1_560px] min-w-0`, events panel `flex-[1_1_320px] self-start`.
Must work at phone width (panel stacks under content).

## Design tokens (use these classes, never raw hex)
- Surfaces: `bg-page`, `bg-surface`, `border-line`
- Text: `text-ink`, `text-muted`
- Brand: `bg-primary`, `hover:bg-primary-dark`, `bg-primary-soft`, `text-primary-dark`
- Events panel: `bg-panel`, `bg-panel-inner`, `text-panel-text`, `text-panel-muted`, `text-event`
- Status: `text-success`, `bg-success-soft`, `bg-success-dark`
- Fonts: `font-sans` (default), `font-display` (headings), `font-mono` (events/code)
- Radius: cards `rounded-2xl`, buttons `rounded-lg`. Buttons/links at least `min-h-11` (44px).

## File structure
```
app/
  layout.tsx          # fonts, GTM, CartProvider, Header
  globals.css         # Tailwind v4 @theme tokens
  page.tsx            # Products
  cart/page.tsx
  order/[id]/page.tsx
components/
  Header.tsx
  ProductCard.tsx
  EventsPanel.tsx     # live list of dataLayer pushes
lib/
  products.ts         # the 3 products
  track.ts            # the ONLY place that touches window.dataLayer
  cart-context.tsx    # cart state (React context + localStorage)
```

## Tracking rules (important)
- All tracking goes through `lib/track.ts`. Components never touch `window.dataLayer` directly.
- Never add gtag.js or the Meta Pixel directly in code. GTM loads every vendor tag.
- Follow GA4's recommended e-commerce format exactly:
  - `add_to_cart`: `{ event, event_id, ecommerce: { currency: "INR", value, items: [{ item_id, item_name, price, quantity }] } }`
  - `remove_from_cart`: same shape as `add_to_cart`; `value` and `quantity` are for the removed amount only
  - `purchase`: same, plus `ecommerce.transaction_id`
- Quantity changes: increasing fires `add_to_cart` (quantity 1), decreasing fires `remove_from_cart` (quantity 1).
  "Remove" fires `remove_from_cart` with the item's full quantity.
- `remove_from_cart` goes to GA4 only (Meta has no standard remove event), so no Meta dedup is needed for it;
  it still gets an `event_id` for consistency.
- Always push `{ ecommerce: null }` before each e-commerce event (clears the previous object).
- event_id rules (used for Meta Pixel + CAPI deduplication):
  - `add_to_cart` / `remove_from_cart` → `crypto.randomUUID()`, created once and reused for both browser and server copies
  - `purchase` → the order ID (e.g. `order_<timestamp>`); `transaction_id` is the same order number
- Fire `purchase` once per order: guard against re-firing on refresh of the order page.
- `track()` also emits a small in-app event (e.g. a `CustomEvent` on `window`) so `EventsPanel`
  can show each push live: event name, event_id, item/value, time. Newest first, max ~8.
- `track.ts` must be typed: a discriminated union of allowed events, no `any`.

## Conventions
- Client components only where needed (`"use client"` for buttons, cart, panel).
- Accessible: real `<button>` for actions, `next/link` for navigation, `aria-hidden` on decorative icons,
  visible focus styles, text contrast ≥ 4.5:1.
- Keep components small; no UI libraries beyond lucide-react.
- Prices formatted with `Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" })`.

## Don't
- Don't add analytics SDKs, a backend, auth, or a database.
- Don't invent extra pages or features beyond the 3 screens.
- Don't put API keys, Meta tokens or GTM server URLs with secrets in code; GTM IDs go in `.env.local`
  as `NEXT_PUBLIC_GTM_ID`.

## How I check tracking
1. DevTools console: `dataLayer` shows the pushes.
2. GTM Preview mode: trigger matched, tag fired, variable values.
3. Network tab, filter `collect`: request goes to GA4 (later to the sGTM URL).
4. GA4 DebugView, then Meta Events Manager → Test Events (deduplicated).