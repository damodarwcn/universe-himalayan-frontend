"use client";

import React, { createContext, useContext } from "react";
import { useWishlist } from "@/hooks/use-wishlist";

interface WishlistContextType {
  ids: number[];
  toggle: (tripId: number) => void;
  add: (tripId: number) => void;
  remove: (tripId: number) => void;
  has: (tripId: number) => boolean;
  count: number;
  hydrated: boolean;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const wishlist = useWishlist();
  return (
    <WishlistContext.Provider value={wishlist}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlistContext() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlistContext must be used within WishlistProvider");
  return ctx;
}
