import { CheckCircle2, CreditCard, ShieldCheck, Smartphone, Truck } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { CartResponse } from '../types';
import { formatPhp } from '../utils/format';

interface PlacedOrderConfirmation {
  id: number;
  orderRef: string;
  totalPhp: number;
  paymentMethod: string;
  status: string;
  shippingName: string;
  shippingAddress: string;
  shippingPhone: string;
  items: Array<{ productId: number; name: string; quantity: number; unitPricePhp: number }>;
}

export function CheckoutPage() {
  const { user, apiFetch, refreshCartCount } = useAuth();
  const location = useLocation();

  const [cart, setCart] = useState<CartResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [shippingName, setShippingName] = useState(user?.name || '');
  const [shippingAddress, setShippingAddress] = useState('');
  const [shippingPhone, setShippingPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'GCash' | 'Card'>('COD');
  const [payLater, setPayLater] = useState(false);
  const [error, setError] = useState('');
  const [placing, setPlacing] = useState(false);
  const [confirmation, setConfirmation] = useState<PlacedOrderConfirmation | null>(null);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    apiFetch('/api/cart')
      .then((res) => res.json())
      .then((json: CartResponse) => setCart(json))
      .finally(() => setLoading(false));
  }, [apiFetch, user]);

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (shippingName.trim().length < 2) {
      setError('Please enter the recipient full name.');
      return;
    }
    if (shippingAddress.trim().length < 10) {
      setError('Please enter your complete Philippine delivery address.');
      return;
    }
    if (!/^[0-9+\-\s()]{7,20}$/.test(shippingPhone.trim())) {
      setError('Please enter a valid contact phone number (e.g., 0917 555 0142).');
      return;
    }

    setPlacing(true);
    try {
      const res = await apiFetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shippingName,
          shippingAddress,
          shippingPhone,
          paymentMethod,
          payLater: paymentMethod !== 'COD' && payLater,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Could not place order.');
        return;
      }
      setConfirmation(json.order);
      await refreshCartCount();
    } finally {
      setPlacing(false);
    }
  };

  if (confirmation) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="bg-[#171A21] border border-[#252A36] rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-8 h-8 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h1 className="font-display text-3xl font-bold text-zinc-100">
                {confirmation.status === 'to_pay' ? 'Order Placed — To Pay' : 'Order Confirmed'}
              </h1>
              <p className="text-sm text-zinc-400 mt-1">
                Reference Number:{' '}
                <span className="font-mono-num font-semibold text-amber-400">
                  {confirmation.orderRef}
                </span>
              </p>
            </div>
          </div>

          <div className="p-4 bg-[#12151B] rounded-lg space-y-2 text-xs text-zinc-300">
            <p>
              <span className="text-zinc-500">Recipient:</span> {confirmation.shippingName} (
              {confirmation.shippingPhone})
            </p>
            <p>
              <span className="text-zinc-500">Delivery Address:</span>{' '}
              {confirmation.shippingAddress}
            </p>
            <p>
              <span className="text-zinc-500">Payment Method:</span>{' '}
              <span className="text-amber-400 font-semibold">
                {confirmation.paymentMethod} (Simulated
                {confirmation.status === 'to_pay' ? ' · Awaiting Payment' : ''})
              </span>
            </p>
          </div>

          <div className="space-y-2 border-t border-[#252A36] pt-4">
            <h2 className="text-xs font-semibold text-zinc-300">Items Ordered</h2>
            {confirmation.items.map((item) => (
              <div
                key={item.productId}
                className="flex justify-between text-sm text-zinc-200 py-1"
              >
                <span>
                  {item.name} × {item.quantity}
                </span>
                <span className="font-mono-num">
                  {formatPhp(item.unitPricePhp * item.quantity)}
                </span>
              </div>
            ))}
            <div className="flex justify-between pt-3 border-t border-[#252A36] text-base font-bold">
              <span className="text-zinc-100">
                {confirmation.status === 'to_pay' ? 'Total Due' : 'Total Paid'}
              </span>
              <span className="text-amber-400 font-mono-num">
                {formatPhp(confirmation.totalPhp)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to={confirmation.status === 'to_pay' ? '/my-orders?tab=to_pay' : '/my-orders?tab=to_ship'}
              className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-sm rounded-lg"
            >
              {confirmation.status === 'to_pay' ? 'Go to To Pay' : 'Track in My Orders'}
            </Link>
            <Link
              to="/"
              className="px-5 py-2.5 bg-[#1F242F] hover:bg-[#282E3C] text-zinc-100 font-semibold text-sm rounded-lg"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-[1100px] mx-auto px-4 py-12">
        <p className="text-sm text-zinc-400">Preparing checkout...</p>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-zinc-100">Checkout</h1>
        <p className="text-sm text-zinc-400">Your cart is empty. Add parts before checking out.</p>
        <Link
          to="/"
          className="inline-block px-5 py-2.5 bg-amber-500 text-zinc-950 font-semibold text-sm rounded-lg"
        >
          Browse Parts
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1100px] mx-auto px-4 lg:px-6 py-8 space-y-6">
      <div className="border-b border-[#252A36] pb-4">
        <h1 className="font-display text-3xl font-bold text-zinc-100">Simulated Checkout</h1>
        <p className="text-xs text-zinc-400 mt-1">
          Demo environment — no real payment is charged. Placing an order updates real SQLite stock.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-xs text-red-300"
        >
          {error}
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Shipping & Payment */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-6 bg-[#171A21] border border-[#252A36] rounded-xl space-y-4">
            <h2 className="font-display text-xl font-bold text-zinc-100">
              1. Shipping Information (Philippines)
            </h2>

            <div>
              <label htmlFor="ship-name" className="block text-xs font-medium text-zinc-300 mb-1.5">
                Recipient Full Name
              </label>
              <input
                id="ship-name"
                type="text"
                required
                value={shippingName}
                onChange={(e) => setShippingName(e.target.value)}
                placeholder="e.g., Juan Dela Cruz"
                className="w-full bg-[#0F1115] border border-[#2B3140] rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label
                htmlFor="ship-phone"
                className="block text-xs font-medium text-zinc-300 mb-1.5"
              >
                Mobile Phone Number
              </label>
              <input
                id="ship-phone"
                type="tel"
                required
                value={shippingPhone}
                onChange={(e) => setShippingPhone(e.target.value)}
                placeholder="e.g., 0917 555 0142"
                className="w-full bg-[#0F1115] border border-[#2B3140] rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label
                htmlFor="ship-address"
                className="block text-xs font-medium text-zinc-300 mb-1.5"
              >
                Complete Street, Barangay, City / Province
              </label>
              <textarea
                id="ship-address"
                rows={3}
                required
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="e.g., 128 Banawe St, Brgy. Lourdes, Quezon City, Metro Manila"
                className="w-full bg-[#0F1115] border border-[#2B3140] rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div className="p-6 bg-[#171A21] border border-[#252A36] rounded-xl space-y-4">
            <h2 className="font-display text-xl font-bold text-zinc-100">
              2. Payment Method (Simulated)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                {
                  id: 'COD' as const,
                  label: 'Cash on Delivery',
                  sub: 'Pay courier in PHP',
                  icon: Truck,
                },
                {
                  id: 'GCash' as const,
                  label: 'GCash',
                  sub: 'Simulated e-wallet',
                  icon: Smartphone,
                },
                {
                  id: 'Card' as const,
                  label: 'Credit / Debit Card',
                  sub: 'Simulated card auth',
                  icon: CreditCard,
                },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = paymentMethod === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPaymentMethod(opt.id)}
                    aria-pressed={active}
                    className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-amber-500/15 border-amber-500 text-zinc-100'
                        : 'bg-[#101217] border-[#292F3D] text-zinc-300 hover:border-zinc-500'
                    }`}
                  >
                    <Icon
                      className={`w-5 h-5 mb-2 ${active ? 'text-amber-400' : 'text-zinc-400'}`}
                      aria-hidden="true"
                    />
                    <p className="text-xs font-semibold">{opt.label}</p>
                    <p className="text-[11px] text-zinc-400 mt-0.5">{opt.sub}</p>
                  </button>
                );
              })}
            </div>

            {paymentMethod !== 'COD' && (
              <label className="flex items-center gap-2.5 pt-2 text-xs text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={payLater}
                  onChange={(e) => setPayLater(e.target.checked)}
                  className="accent-amber-500 rounded cursor-pointer"
                />
                <span>
                  Save order under <strong>To Pay</strong> (complete {paymentMethod} payment later
                  from My Orders)
                </span>
              </label>
            )}
          </div>
        </div>

        {/* Right: Order Summary */}
        <aside className="lg:col-span-5 bg-[#171A21] border border-[#252A36] rounded-xl p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-zinc-100">Order Summary</h2>
          <div className="space-y-3 border-b border-[#252A36] pb-4">
            {cart.items.map((item) => (
              <div key={item.itemId} className="flex justify-between gap-3 text-xs">
                <span className="text-zinc-300 line-clamp-1">
                  {item.name} × {item.quantity}
                </span>
                <span className="font-mono-num text-zinc-100 shrink-0">
                  {formatPhp(item.subtotalPhp)}
                </span>
              </div>
            ))}
          </div>

          <div className="flex justify-between items-baseline">
            <span className="text-sm font-semibold text-zinc-100">Total Amount</span>
            <span className="text-2xl font-bold text-amber-400 font-mono-num">
              {formatPhp(cart.totalPhp)}
            </span>
          </div>

          <button
            type="submit"
            disabled={placing}
            className="w-full py-3 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-zinc-950 font-semibold text-sm rounded-lg transition-colors cursor-pointer"
          >
            {placing ? 'Placing Order...' : 'Place order'}
          </button>

          <p className="text-[11px] text-zinc-400 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
            <span>Stock is verified atomically on the server when placing your order.</span>
          </p>
        </aside>
      </form>
    </div>
  );
}
