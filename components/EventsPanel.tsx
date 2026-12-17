"use client";

import { useEvents } from "@/lib/events-context";

export default function EventsPanel() {
  const events = useEvents();

  return (
    <aside className="min-w-0 rounded-2xl bg-panel p-5 text-panel-text">
      <h2 className="font-display text-base font-semibold text-white">dataLayer events</h2>
      <p className="mb-3 mt-1 text-sm text-panel-muted">
        Newest first. The same event_id is sent to the Meta Pixel and to CAPI, so Meta counts it once.
      </p>

      {events.length === 0 ? (
        <p className="border-t border-panel-inner py-3 text-sm text-panel-muted">
          No events yet. Add a product to the cart to see one.
        </p>
      ) : (
        <ul>
          {events.map((entry) => (
            <li
              key={entry.event_id}
              className="border-t border-panel-inner py-2.5 font-mono text-sm leading-relaxed"
            >
              <div className="font-medium text-event">{entry.event}</div>
              <div className="break-all">event_id: {entry.event_id}</div>
              <div className="text-panel-muted">
                {entry.detail} · {entry.time}
              </div>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
