# GTM Demo Shop: e-commerce tracking with GTM, server-side GTM & Google tag gateway

**Live demo:** https://gtm-demo-shop.vercel.app

A small Next.js shop I built to learn analytics tracking. It sends `add_to_cart`, `remove_from_cart` and `purchase` events through web GTM, then server-side GTM on Stape, and finally to GA4. The GTM script itself is loaded through Google tag gateway.

## Architecture

**Event data**

```
App dataLayer.push → Web GTM (GTM-XXXXXXX) → Server GTM on Stape (<your-stape-domain>) → GA4 (G-XXXXXXXXXX)
```

**GTM script**

```
/metrics on the shop domain → proxy.ts → gtm-xxxxxxx.fps.goog
```

<!-- ![Architecture](docs/screenshots/architecture.png) -->

## What's implemented

- **Typed dataLayer events:** [lib/track.ts](lib/track.ts) pushes `{ ecommerce: null }` before each event, then the event in GA4's recommended ecommerce format.
- **Web GTM:** Custom Event triggers, Data Layer Variables and GA4 Event tags.
- **Server-side GTM on Stape:** a GA4 client and a GA4 forward tag. The Google tag points to the server with `server_container_url`.
- **Google tag gateway:** [proxy.ts](proxy.ts) rewrites `/metrics` to `gtm-xxxxxxx.fps.goog` and passes the visitor's location headers from Vercel. [app/layout.tsx](app/layout.tsx) loads GTM from there using `gtmScriptUrl`.
- **Live events panel:** shows every dataLayer push on the page ([lib/events-context.tsx](lib/events-context.tsx), [components/EventsPanel.tsx](components/EventsPanel.tsx)).

## Event deduplication

- `add_to_cart` gets a `crypto.randomUUID()` as `event_id`, created once at click time, so the browser and server copies share it.
- `purchase` uses the order ID as both `event_id` and `transaction_id`. The order is marked as tracked, so refreshing the order page doesn't fire it again ([components/OrderView.tsx](components/OrderView.tsx), [lib/order.ts](lib/order.ts)).

## How I verified it

1. `dataLayer` in the browser console
2. GTM Preview mode
3. DevTools Network: `gtm.js` loads from `/metrics`, and `collect` requests go to the stape.io URL
4. Server container Preview
5. GA4 DebugView

![gtm.js loaded from /metrics](docs/screenshots/network-gtm-script.png)
![collect request to GA4](docs/screenshots/network-collect.png)

<!--
![GTM Preview](docs/screenshots/gtm-preview.png)
![Server Preview](docs/screenshots/server-preview.png)
![GA4 DebugView](docs/screenshots/debugview.png)
-->

## A bug I fixed

The GTM tags showed as "fired", but nothing reached GA4. I had used the data stream's Stream ID with "G-" in front (`G-1234567890`) instead of the Measurement ID (`G-XXXXXXXXXX`). Lesson: check the data at the destination, not only in GTM.

## Run locally

```bash
cp .env.example .env.local   # then set NEXT_PUBLIC_GTM_ID
npm install
npm run dev
```

## Tech stack

Next.js 16, TypeScript, Tailwind CSS v4, Google Tag Manager (web + server), Stape, GA4, Vercel.

## About

I built this to learn the basics of GTM and server-side tracking.
