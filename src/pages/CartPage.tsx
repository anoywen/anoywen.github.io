import { ArrowRight, Lock, ShoppingBag, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PartImage } from '../components/PartImage';
import { useAuth } from '../context/AuthContext';
import type { CartResponse } from '../types';
import { formatPhp } from '../utils/format';

export function CartPage() {
  const {
    user,
    guestCart,
    apiFetch,
    refreshCartCount,
    updateGuestCartQty,
    removeFromGuestCart,
  } = useAuth();

  const [cart, setCart] = useState<CartResponse>({ items: [], itemCount: 0, totalPhp: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadCart = useCallback(async () => {
    setLoading(true);
    try {
      if (!user) {
        if (guestCart.length === 0) {
          setCart({ items: [], itemCount: 0, totalPhp: 0 });
          return;
        }
        const res = await fetch('/api/cart/preview', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items: guestCart }),
        });
        if (res.ok) {
          const json = (await res.json()) as CartResponse;
          setCart(json);
        }
        return;
      }

      const res = await apiFetch('/api/cart');
      if (res.ok) {
        const json = (await res.json()) as CartResponse;
        setCart(json);
      }
    } finally {
      setLoading(false);
    }
  }, [apiFetch, guestCart, user]);

  useEffect(() => {
    void loadCart();
  }, [loadCart]);

  const updateQty = async (itemId: number, productId: number, nextQty: number, stock: number) => {
    setError('');
    if (!user) {
      const res = updateGuestCartQty(productId, nextQty, stock);
      if (!res.ok) {
        setError(res.error || 'Unable to update quantity.');
      }
      return;
    }

    const res = await apiFetch(`/api/cart/${itemId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quantity: nextQty }),
    });
    const json = await res.json();
    if (!res.ok) {
      setError(json.error || 'Unable to update quantity.');
      return;
    }
    setCart(json);
    await refreshCartCount();
  };

  const removeItem = async (itemId: number, productId: number) => {
    setError('');
    if (!user) {
      removeFromGuestCart(productId);
      return;
    }

    const res = await apiFetch(`/api/cart/${itemId}`, { method: 'DELETE' });
    if (res.ok) {
      const json = (await res.json()) as CartResponse;
      setCart(json);
      await refreshCartCount();
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 lg:px-6 py-8 space-y-6">
      <div className="flex items-baseline justify-between border-b border-[#252A36] pb-4">
        <h1 className="font-display text-3xl font-bold text-zinc-100">Shopping Cart</h1>
        <span className="text-xs text-zinc-400 font-mono-num">
          {cart.itemCount} item{cart.itemCount === 1 ? '' : 's'}
        </span>
      </div>

      {error && (
        <div
          role="alert"
          className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-xs text-red-300"
        >
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-zinc-400 py-8">Loading cart...</p>
      ) : cart.items.length === 0 ? (
        <div className="py-16 px-6 bg-[#171A21] border border-[#252A36] rounded-xl text-center space-y-4">
          <ShoppingBag className="w-10 h-10 text-zinc-500 mx-auto" aria-hidden="true" />
          <p className="text-base font-semibold text-zinc-200">Your cart is empty.</p>
          <p className="text-xs text-zinc-400">
            Browse OEM and aftermarket parts to build your order.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-amber-500 text-zinc-950 font-semibold text-sm rounded-lg"
          >
            <span>Back to Shop</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Items List */}
          <div className="lg:col-span-8 space-y-3">
            {cart.items.map((item) => (
              <div
                key={item.itemId}
                className="p-4 bg-[#171A21] border border-[#252A36] rounded-xl flex flex-col sm:flex-row gap-4 items-start sm:items-center"
              >
                <Link
                  to={`/products/${item.productId}`}
                  className="w-24 h-20 rounded-lg overflow-hidden bg-[#101217] shrink-0"
                >
                  <PartImage
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </Link>

                <div className="flex-1 min-w-0 space-y-1">
                  <Link
                    to={`/products/${item.productId}`}
                    className="text-sm font-semibold text-zinc-100 hover:text-amber-400 line-clamp-1"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-zinc-400">
                    Seller: {item.sellerName} · {item.condition} ·{' '}
                    <span className="font-mono-num">{item.stock} in stock</span>
                  </p>
                  <p className="text-xs text-zinc-300 font-mono-num">
                    {formatPhp(item.pricePhp)} each
                  </p>
                </div>

                <div className="flex items-center gap-4 self-end sm:self-center">
                  <div className="flex items-center border border-[#2B3140] bg-[#0F1115] rounded-lg">
                    <button
                      type="button"
                      aria-label={`Decrease quantity for ${item.name}`}
                      disabled={item.quantity <= 1}
                      onClick={() =>
                        updateQty(item.itemId, item.productId, item.quantity - 1, item.stock)
                      }
                      className="px-2.5 py-1.5 text-xs text-zinc-300 hover:text-white disabled:opacity-40 cursor-pointer"
                    >
                      −
                    </button>
                    <span className="px-2.5 py-1.5 text-xs font-mono-num text-zinc-100">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label={`Increase quantity for ${item.name}`}
                      disabled={item.quantity >= item.stock}
                      onClick={() =>
                        updateQty(item.itemId, item.productId, item.quantity + 1, item.stock)
                      }
                      className="px-2.5 py-1.5 text-xs text-zinc-300 hover:text-white disabled:opacity-40 cursor-pointer"
                    >
                      +
                    </button>
                  </div>

                  <div className="text-right min-w-[96px]">
                    <p className="text-sm font-semibold text-zinc-100 font-mono-num">
                      {formatPhp(item.subtotalPhp)}
                    </p>
                  </div>

                  <button
                    type="button"
                    aria-label={`Remove ${item.name} from cart`}
                    onClick={() => removeItem(item.itemId, item.productId)}
                    className="p-2 text-zinc-400 hover:text-red-400 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Summary Box */}
          <aside className="lg:col-span-4 bg-[#171A21] border border-[#252A36] rounded-xl p-5 space-y-4">
            <h2 className="font-display text-xl font-bold text-zinc-100">Order Summary</h2>
            <div className="space-y-2 text-sm border-b border-[#252A36] pb-4">
              <div className="flex justify-between text-zinc-300">
                <span>Items ({cart.itemCount})</span>
                <span className="font-mono-num">{formatPhp(cart.totalPhp)}</span>
              </div>
              <div className="flex justify-between text-zinc-400 text-xs">
                <span>Shipping (Simulated PH Courier)</span>
                <span className="text-emerald-400">Free</span>
              </div>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-sm font-semibold text-zinc-100">Total</span>
              <span className="text-xl font-bold text-amber-400 font-mono-num">
                {formatPhp(cart.totalPhp)}
              </span>
            </div>

            {user ? (
              <Link
                to="/checkout"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-sm rounded-lg transition-colors"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            ) : (
              <div className="space-y-3 pt-1">
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-[#222733] text-zinc-400 font-semibold text-sm rounded-lg opacity-70 cursor-not-allowed"
                >
                  <Lock className="w-4 h-4" aria-hidden="true" />
                  <span>Proceed to Checkout</span>
                </button>
                <p className="text-xs text-amber-300 leading-relaxed">
                  Please sign in or register an account before proceeding to checkout. Your cart
                  items will be saved automatically.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/login"
                    state={{ from: '/checkout' }}
                    className="inline-flex items-center justify-center py-2.5 px-3 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-xs rounded-lg transition-colors"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/login?mode=register"
                    state={{ from: '/checkout' }}
                    className="inline-flex items-center justify-center py-2.5 px-3 bg-[#1E232E] hover:bg-[#272D3B] border border-[#2E3545] text-zinc-100 font-semibold text-xs rounded-lg transition-colors"
                  >
                    Register
                  </Link>
                </div>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
