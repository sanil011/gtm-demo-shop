"use client";

import { createContext, useContext, useLayoutEffect, useState } from "react";
import { TRACK_EVENT_NAME, type TrackLogEntry } from "./track";

const MAX_EVENTS = 8;

const EventsContext = createContext<TrackLogEntry[]>([]);

// Lives in the root layout, so the log survives page changes (home -> cart -> order)
export function EventsProvider({ children }: { children: React.ReactNode }) {
  const [events, setEvents] = useState<TrackLogEntry[]>([]);

  // useLayoutEffect, not useEffect: child effects run before parent effects, so on a fresh
  // load the order page would fire purchase before this listener exists. Layout effects
  // all run before any normal effect.
  useLayoutEffect(() => {
    function handlePush(e: Event) {
      const entry = (e as CustomEvent<TrackLogEntry>).detail;
      setEvents((current) => [entry, ...current].slice(0, MAX_EVENTS));
    }

    window.addEventListener(TRACK_EVENT_NAME, handlePush);
    return () => window.removeEventListener(TRACK_EVENT_NAME, handlePush);
  }, []);

  return <EventsContext.Provider value={events}>{children}</EventsContext.Provider>;
}

export function useEvents() {
  return useContext(EventsContext);
}
