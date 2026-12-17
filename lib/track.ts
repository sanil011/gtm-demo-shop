type Item = {
  item_id: string;
  item_name: string;
  price: number;
  quantity: number;
};

export type TrackEvent =
  | {
      event: "add_to_cart";
      ecommerce: { currency: string; value: number; items: Item[] };
    }
  | {
      event: "remove_from_cart";
      ecommerce: { currency: string; value: number; items: Item[] };
    }
  | {
      event: "purchase";
      ecommerce: {
        transaction_id: string;
        currency: string;
        value: number;
        items: Item[];
      };
    };

// What the EventsPanel needs to show one push
export type TrackLogEntry = {
  event: string;
  event_id: string;
  detail: string;
  time: string;
};

export const TRACK_EVENT_NAME = "datalayer-push";

/*
  Pushes one e-commerce event to the dataLayer, and GTM picks it up from there.
  - { ecommerce: null } goes first so GTM doesn't merge it with the previous event's items.
  - event_id is what Meta uses to dedupe the Pixel (browser) and CAPI (server) copies.
*/
export function track(data: TrackEvent, eventId: string) {
  // @next/third-parties already declares window.dataLayer (optional), so we just default it
  const dataLayer = (window.dataLayer ??= []);
  dataLayer.push({ ecommerce: null });
  dataLayer.push({ ...data, event_id: eventId });

  const firstItem = data.ecommerce.items[0];
  const entry: TrackLogEntry = {
    event: data.event,
    event_id: eventId,
    detail: `${firstItem?.item_name ?? "-"} · ₹${data.ecommerce.value}`,
    time: new Date().toLocaleTimeString("en-GB"),
  };
  window.dispatchEvent(new CustomEvent<TrackLogEntry>(TRACK_EVENT_NAME, { detail: entry }));
}
