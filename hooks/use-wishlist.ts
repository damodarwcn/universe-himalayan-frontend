"use client";

import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "wishlist_trip_ids";

function readWishlist(): number[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeWishlist(ids: number[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
}

export function useWishlist() {
  const [ids, setIds] = useState<number[]>([]);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate from localStorage after mount (avoids SSR mismatch)
  useEffect(() => {
    setIds(readWishlist());
    setHydrated(true);
  }, []);

  const toggle = useCallback((tripId: number) => {
    setIds((prev) => {
      const next = prev.includes(tripId)
        ? prev.filter((id) => id !== tripId)
        : [...prev, tripId];
      writeWishlist(next);
      return next;
    });
  }, []);

  const add = useCallback((tripId: number) => {
    setIds((prev) => {
      if (prev.includes(tripId)) return prev;
      const next = [...prev, tripId];
      writeWishlist(next);
      return next;
    });
  }, []);

  const remove = useCallback((tripId: number) => {
    setIds((prev) => {
      const next = prev.filter((id) => id !== tripId);
      writeWishlist(next);
      return next;
    });
  }, []);

  const has = useCallback(
    (tripId: number) => ids.includes(tripId),
    [ids],
  );

  return { ids, toggle, add, remove, has, count: ids.length, hydrated };
}
