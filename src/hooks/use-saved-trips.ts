"use client";

import { useCallback, useSyncExternalStore } from "react";
import { readStorage, writeStorage } from "@/lib/storage";

const KEY = "bt-saved";
const EVENT = "bt:saved-change";
let cache: string[] | null = null;

function read(): string[] {
  if (cache === null) {
    const v = readStorage<unknown>(KEY, []);
    cache = Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  }
  return cache;
}

function subscribe(cb: () => void) {
  const onChange = () => {
    cache = null;
    cb();
  };
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange); // drugi tabovi
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

const EMPTY: string[] = [];

/** Sačuvana putovanja (slugovi) u localStorage, sinhronizovano između komponenti i tabova. */
export function useSavedTrips() {
  const saved = useSyncExternalStore(subscribe, read, () => EMPTY);
  const toggle = useCallback((slug: string) => {
    const current = read();
    const next = current.includes(slug) ? current.filter((s) => s !== slug) : [...current, slug];
    const ok = writeStorage(KEY, next);
    cache = next;
    window.dispatchEvent(new Event(EVENT));
    return { saved: next.includes(slug), persisted: ok };
  }, []);
  return { saved, toggle, isSaved: (slug: string) => saved.includes(slug) };
}
