"use client";

import { useSyncExternalStore } from "react";

/**
 * Enquiry list: engines a visitor wants to ask about together.
 * Stored in localStorage. NOT a cart: no quantities, totals or payment.
 */
export type ListItem = {
  id: string;
  title: string;
  brand: string;
  hp: number;
  path: string;
  image?: string | null;
};

const KEY = "coe-enquiry-list";
const EVENT = "coe-enquiry-list-change";
const MAX = 10;
const EMPTY: ListItem[] = [];

let cache: ListItem[] | null = null;

function read(): ListItem[] {
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as ListItem[]) : [];
    cache = Array.isArray(parsed) ? parsed.filter((i) => i && typeof i.id === "string").slice(0, MAX) : [];
  } catch {
    cache = [];
  }
  return cache;
}

function write(items: ListItem[]) {
  cache = items.slice(0, MAX);
  try {
    window.localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    // Storage unavailable (private mode). The list still works for this page view.
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(cb: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      cb();
    }
  };
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useEnquiryList() {
  const items = useSyncExternalStore(subscribe, read, () => EMPTY);
  return {
    items,
    has: (id: string) => items.some((i) => i.id === id),
    add: (item: ListItem) => {
      const cur = read();
      if (cur.some((i) => i.id === item.id)) return true;
      if (cur.length >= MAX) return false;
      write([...cur, item]);
      return true;
    },
    remove: (id: string) => write(read().filter((i) => i.id !== id)),
    clear: () => write([]),
  };
}
