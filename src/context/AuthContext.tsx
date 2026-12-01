import React, { createContext, useCallback, useContext, useState } from 'react';
import type { User } from '../types';

export interface GuestCartItem {
  productId: number;
  quantity: number;
}

const GUEST_CART_KEY = 'motoparts_guest_cart_v1';

function readGuestCart(): GuestCartItem[] {
  try {
    const raw = window.localStorage.getItem(GUEST_CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is GuestCartItem =>
        Boolean(x) &&
        Number.isInteger(x.productId) &&
        x.productId > 0 &&
        Number.isInteger(x.quantity) &&
        x.quantity > 0
    );
  } catch {
    return [];
  }
}

function writeGuestCart(items: GuestCartItem[]) {
  try {
    if (items.length === 0) {
      window.localStorage.removeItem(GUEST_CART_KEY);
    } else {
      window.localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
    }
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

function countGuestItems(items: GuestCartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

interface AuthContextValue {
  user: User | null;
  token: string | null;
  cartCount: number;
  guestCart: GuestCartItem[];
  setSession: (user: User, token: string) => Promise<void>;
  logout: () => void;
  refreshCartCount: (overrideToken?: string | null) => Promise<void>;
  addToGuestCart: (
    productId: number,
    quantity: number,
    availableStock: number
  ) => { ok: boolean; error?: string };
  updateGuestCartQty: (
    productId: number,
    nextQuantity: number,
    availableStock: number
  ) => { ok: boolean; error?: string };
  removeFromGuestCart: (productId: number) => void;
  apiFetch: (url: string, options?: RequestInit) => Promise<Response>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // Hold JWT strictly in React memory rather than localStorage/sessionStorage
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [guestCart, setGuestCart] = useState<GuestCartItem[]>(() => readGuestCart());
  const [cartCount, setCartCount] = useState<number>(() => countGuestItems(readGuestCart()));

  const refreshCartCount = useCallback(
    async (overrideToken?: string | null) => {
      const activeToken = overrideToken !== undefined ? overrideToken : token;
      if (!activeToken) {
        const localItems = readGuestCart();
        setGuestCart(localItems);
        setCartCount(countGuestItems(localItems));
        return;
      }
      try {
        const res = await fetch('/api/cart', {
          headers: { Authorization: `Bearer ${activeToken}` },
        });
        if (res.ok) {
          const data = await res.json();
          setCartCount(typeof data.itemCount === 'number' ? data.itemCount : 0);
        }
      } catch {
        // Ignore transient network errors
      }
    },
    [token]
  );

  const addToGuestCart = useCallback(
    (productId: number, quantity: number, availableStock: number) => {
      if (availableStock <= 0) {
        return { ok: false, error: 'This part is currently out of stock.' };
      }
      const current = readGuestCart();
      const existing = current.find((i) => i.productId === productId);
      const nextQty = (existing?.quantity ?? 0) + quantity;
      if (nextQty > availableStock) {
        return {
          ok: false,
          error: `Only ${availableStock} unit(s) available in stock${
            existing ? ` (you already have ${existing.quantity} in your cart)` : ''
          }.`,
        };
      }
      const next = existing
        ? current.map((i) => (i.productId === productId ? { ...i, quantity: nextQty } : i))
        : [...current, { productId, quantity: nextQty }];
      writeGuestCart(next);
      setGuestCart(next);
      setCartCount(countGuestItems(next));
      return { ok: true };
    },
    []
  );

  const updateGuestCartQty = useCallback(
    (productId: number, nextQuantity: number, availableStock: number) => {
      if (nextQuantity < 1) {
        return { ok: false, error: 'Quantity must be at least 1.' };
      }
      if (nextQuantity > availableStock) {
        return { ok: false, error: `Cannot exceed seller stock (${availableStock} available).` };
      }
      const current = readGuestCart();
      const next = current.map((i) =>
        i.productId === productId ? { ...i, quantity: nextQuantity } : i
      );
      writeGuestCart(next);
      setGuestCart(next);
      setCartCount(countGuestItems(next));
      return { ok: true };
    },
    []
  );

  const removeFromGuestCart = useCallback((productId: number) => {
    const current = readGuestCart();
    const next = current.filter((i) => i.productId !== productId);
    writeGuestCart(next);
    setGuestCart(next);
    setCartCount(countGuestItems(next));
  }, []);

  const setSession = useCallback(
    async (nextUser: User, nextToken: string) => {
      setUser(nextUser);
      setToken(nextToken);
      const pendingGuest = readGuestCart();
      if (pendingGuest.length > 0) {
        try {
          const res = await fetch('/api/cart/merge', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${nextToken}`,
            },
            body: JSON.stringify({ items: pendingGuest }),
          });
          if (res.ok) {
            const merged = await res.json();
            writeGuestCart([]);
            setGuestCart([]);
            setCartCount(typeof merged.itemCount === 'number' ? merged.itemCount : 0);
            return;
          }
        } catch {
          // Fall through to refreshCartCount
        }
      }
      await refreshCartCount(nextToken);
    },
    [refreshCartCount]
  );

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    const localItems = readGuestCart();
    setGuestCart(localItems);
    setCartCount(countGuestItems(localItems));
  }, []);

  const apiFetch = useCallback(
    (url: string, options: RequestInit = {}) => {
      const headers = new Headers(options.headers);
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return fetch(url, { ...options, headers });
    },
    [token]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        cartCount,
        guestCart,
        setSession,
        logout,
        refreshCartCount,
        addToGuestCart,
        updateGuestCartQty,
        removeFromGuestCart,
        apiFetch,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
