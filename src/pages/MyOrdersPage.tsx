import {
  CheckCircle2,
  Clock,
  CreditCard,
  History,
  MessageSquarePlus,
  Package,
  RotateCcw,
  Truck,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useLocation, useSearchParams } from 'react-router-dom';
import { PartImage } from '../components/PartImage';
import { useAuth } from '../context/AuthContext';
import type { OrderRecord } from '../types';
import { formatPhp, formatShortDate } from '../utils/format';

type BuyerOrderTab = 'history' | 'to_pay' | 'to_ship' | 'to_receive' | 'to_review' | 'return';
type SellerOrderTab = 'all' | 'to_ship' | 'shipped' | 'delivered' | 'return';

const VALID_BUYER_TABS: BuyerOrderTab[] = [
  'history',
  'to_pay',
  'to_ship',
  'to_receive',
  'to_review',
  'return',
];

export function MyOrdersPage() {
  const { user, apiFetch } = useAuth();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialView = searchParams.get('view') === 'sold' ? 'sold' : 'bought';
  const rawTab = searchParams.get('tab') as BuyerOrderTab | null;
  const initialBuyerTab: BuyerOrderTab =
    rawTab && VALID_BUYER_TABS.includes(rawTab) ? rawTab : 'history';

  const [view, setView] = useState<'bought' | 'sold'>(initialView);
  const [buyerTab, setBuyerTab] = useState<BuyerOrderTab>(initialBuyerTab);
  const [sellerTab, setSellerTab] = useState<SellerOrderTab>('all');

  const [boughtOrders, setBoughtOrders] = useState<OrderRecord[]>([]);
  const [soldOrders, setSoldOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');
  const [busyOrderId, setBusyOrderId] = useState<number | null>(null);

  const [returnOpenOrderId, setReturnOpenOrderId] = useState<number | null>(null);
  const [returnReasonInput, setReturnReasonInput] = useState('');

  useEffect(() => {
    const paramView = searchParams.get('view');
    if (paramView === 'sold' || paramView === 'bought') {
      setView(paramView);
    }
    const paramTab = searchParams.get('tab') as BuyerOrderTab | null;
    if (paramTab && VALID_BUYER_TABS.includes(paramTab)) {
      setBuyerTab(paramTab);
    }
  }, [searchParams]);

  const loadOrders = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [bRes, sRes] = await Promise.all([
        apiFetch('/api/orders/bought'),
        apiFetch('/api/orders/sold'),
      ]);
      if (bRes.ok) {
        const bJson = await bRes.json();
        setBoughtOrders(bJson.orders ?? []);
      }
      if (sRes.ok) {
        const sJson = await sRes.json();
        setSoldOrders(sJson.orders ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, [apiFetch, user]);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  const buyerCounts = useMemo(() => {
    return {
      history: boughtOrders.length,
      to_pay: boughtOrders.filter((o) => o.status === 'to_pay').length,
      to_ship: boughtOrders.filter((o) => o.status === 'pending').length,
      to_receive: boughtOrders.filter((o) => o.status === 'shipped').length,
      to_review: boughtOrders.filter(
        (o) => o.status === 'delivered' && o.items.some((item) => !item.hasReviewed)
      ).length,
      return: boughtOrders.filter(
        (o) => o.status === 'return_requested' || o.status === 'returned'
      ).length,
    };
  }, [boughtOrders]);

  const sellerCounts = useMemo(() => {
    return {
      all: soldOrders.length,
      to_ship: soldOrders.filter((o) => o.status === 'pending').length,
      shipped: soldOrders.filter((o) => o.status === 'shipped').length,
      delivered: soldOrders.filter((o) => o.status === 'delivered').length,
      return: soldOrders.filter(
        (o) => o.status === 'return_requested' || o.status === 'returned'
      ).length,
    };
  }, [soldOrders]);

  const filteredBoughtOrders = useMemo(() => {
    switch (buyerTab) {
      case 'to_pay':
        return boughtOrders.filter((o) => o.status === 'to_pay');
      case 'to_ship':
        return boughtOrders.filter((o) => o.status === 'pending');
      case 'to_receive':
        return boughtOrders.filter((o) => o.status === 'shipped');
      case 'to_review':
        return boughtOrders.filter(
          (o) => o.status === 'delivered' && o.items.some((item) => !item.hasReviewed)
        );
      case 'return':
        return boughtOrders.filter(
          (o) => o.status === 'return_requested' || o.status === 'returned'
        );
      case 'history':
      default:
        return boughtOrders;
    }
  }, [boughtOrders, buyerTab]);

  const filteredSoldOrders = useMemo(() => {
    switch (sellerTab) {
      case 'to_ship':
        return soldOrders.filter((o) => o.status === 'pending');
      case 'shipped':
        return soldOrders.filter((o) => o.status === 'shipped');
      case 'delivered':
        return soldOrders.filter((o) => o.status === 'delivered');
      case 'return':
        return soldOrders.filter(
          (o) => o.status === 'return_requested' || o.status === 'returned'
        );
      case 'all':
      default:
        return soldOrders;
    }
  }, [soldOrders, sellerTab]);

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />;
  }

  const selectView = (nextView: 'bought' | 'sold') => {
    setView(nextView);
    setActionError('');
    setActionSuccess('');
    const next = new URLSearchParams(searchParams);
    next.set('view', nextView);
    setSearchParams(next, { replace: true });
  };

  const selectBuyerTab = (nextTab: BuyerOrderTab) => {
    setBuyerTab(nextTab);
    setActionError('');
    setActionSuccess('');
    const next = new URLSearchParams(searchParams);
    next.set('view', 'bought');
    next.set('tab', nextTab);
    setSearchParams(next, { replace: true });
  };

  const runOrderAction = async (
    orderId: number,
    url: string,
    options: RequestInit,
    successMsg: string
  ) => {
    setActionError('');
    setActionSuccess('');
    setBusyOrderId(orderId);
    try {
      const res = await apiFetch(url, options);
      const json = await res.json();
      if (!res.ok) {
        setActionError(json.error || 'Could not update order.');
        return false;
      }
      setActionSuccess(successMsg);
      await loadOrders();
      return true;
    } finally {
      setBusyOrderId(null);
    }
  };

  const handlePayNow = async (orderId: number, paymentMethod: OrderRecord['paymentMethod']) => {
    await runOrderAction(
      orderId,
      `/api/orders/${orderId}/pay`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentMethod }),
      },
      'Simulated payment completed. Your order moved to To Ship.'
    );
  };

  const handleConfirmReceived = async (orderId: number) => {
    await runOrderAction(
      orderId,
      `/api/orders/${orderId}/receive`,
      { method: 'POST' },
      'Order marked as received. You can now write a review!'
    );
  };

  const handleCancelOrder = async (orderId: number) => {
    await runOrderAction(
      orderId,
      `/api/orders/${orderId}/cancel`,
      { method: 'POST' },
      'Order cancelled and item stock restored.'
    );
  };

  const handleSubmitReturn = async (orderId: number) => {
    if (returnReasonInput.trim().length < 4) {
      setActionError('Please enter a brief reason for your return request.');
      return;
    }
    const ok = await runOrderAction(
      orderId,
      `/api/orders/${orderId}/return`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: returnReasonInput.trim() }),
      },
      'Return request submitted to the seller.'
    );
    if (ok) {
      setReturnOpenOrderId(null);
      setReturnReasonInput('');
    }
  };

  const updateSellerOrderStatus = async (
    orderId: number,
    status: 'shipped' | 'delivered' | 'returned'
  ) => {
    const labelMap = {
      shipped: 'Order marked as shipped.',
      delivered: 'Order marked as delivered.',
      returned: 'Return approved and stock restored.',
    };
    await runOrderAction(
      orderId,
      `/api/orders/${orderId}/status`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      },
      labelMap[status]
    );
  };

  const renderStatusText = (status: OrderRecord['status']) => {
    switch (status) {
      case 'to_pay':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300">
            <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />
            <span>To Pay</span>
          </span>
        );
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-200">
            <Package className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
            <span>To Ship</span>
          </span>
        );
      case 'shipped':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-400">
            <Truck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>To Receive</span>
          </span>
        );
      case 'delivered':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Delivered</span>
          </span>
        );
      case 'return_requested':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-orange-400">
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Return Requested</span>
          </span>
        );
      case 'returned':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-300">
            <RotateCcw className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
            <span>Returned &amp; Refunded</span>
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-500">
            <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Cancelled</span>
          </span>
        );
    }
  };

  const activeList = view === 'bought' ? filteredBoughtOrders : filteredSoldOrders;

  const buyerTabs: Array<{
    id: BuyerOrderTab;
    label: string;
    count: number;
    icon: typeof History;
  }> = [
    { id: 'history', label: 'Purchase History', count: buyerCounts.history, icon: History },
    { id: 'to_pay', label: 'To Pay', count: buyerCounts.to_pay, icon: CreditCard },
    { id: 'to_ship', label: 'To Ship', count: buyerCounts.to_ship, icon: Package },
    { id: 'to_receive', label: 'To Receive', count: buyerCounts.to_receive, icon: Truck },
    { id: 'to_review', label: 'To Review', count: buyerCounts.to_review, icon: MessageSquarePlus },
    { id: 'return', label: 'Return', count: buyerCounts.return, icon: RotateCcw },
  ];

  const sellerTabs: Array<{ id: SellerOrderTab; label: string; count: number }> = [
    { id: 'all', label: 'All Received', count: sellerCounts.all },
    { id: 'to_ship', label: 'To Ship', count: sellerCounts.to_ship },
    { id: 'shipped', label: 'In Transit', count: sellerCounts.shipped },
    { id: 'delivered', label: 'Delivered', count: sellerCounts.delivered },
    { id: 'return', label: 'Returns', count: sellerCounts.return },
  ];

  const emptyMessageMap: Record<BuyerOrderTab, string> = {
    history: 'You have not placed any orders yet.',
    to_pay: 'No unpaid orders waiting in To Pay.',
    to_ship: 'No orders currently waiting for seller shipment.',
    to_receive: 'No parcels currently in transit.',
    to_review: 'All delivered parts have been reviewed.',
    return: 'No return or refund requests on your account.',
  };

  return (
    <div className="max-w-[1140px] mx-auto px-4 lg:px-6 py-8 space-y-6">
      {/* Page Header & Buyer/Seller Switch */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#252A36] pb-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-zinc-100">My Orders</h1>
          <p className="text-xs text-zinc-400 mt-0.5">
            Track payments, shipments, deliveries, reviews, returns, and purchase history.
          </p>
        </div>

        <div className="flex p-1 bg-[#171A21] border border-[#252A36] rounded-lg">
          <button
            type="button"
            onClick={() => selectView('bought')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              view === 'bought' ? 'bg-amber-500 text-zinc-950' : 'text-zinc-300 hover:text-white'
            }`}
          >
            My Purchases ({boughtOrders.length})
          </button>
          <button
            type="button"
            onClick={() => selectView('sold')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              view === 'sold' ? 'bg-amber-500 text-zinc-950' : 'text-zinc-300 hover:text-white'
            }`}
          >
            Orders Received ({soldOrders.length})
          </button>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      {view === 'bought' ? (
        <div
          role="tablist"
          aria-label="Purchase lifecycle tabs"
          className="flex items-center gap-1.5 p-1.5 bg-[#14171E] border border-[#252A36] rounded-xl overflow-x-auto no-scrollbar"
        >
          {buyerTabs.map((t) => {
            const Icon = t.icon;
            const active = buyerTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => selectBuyerTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-amber-500 text-zinc-950'
                    : 'text-zinc-300 hover:text-white hover:bg-[#1E232E]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.label}</span>
                <span
                  className={`font-mono-num text-[11px] ${
                    active ? 'text-zinc-900' : 'text-zinc-500'
                  }`}
                >
                  ({t.count})
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <div
          role="tablist"
          aria-label="Seller order status tabs"
          className="flex items-center gap-1.5 p-1.5 bg-[#14171E] border border-[#252A36] rounded-xl overflow-x-auto no-scrollbar"
        >
          {sellerTabs.map((t) => {
            const active = sellerTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSellerTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-amber-500 text-zinc-950'
                    : 'text-zinc-300 hover:text-white hover:bg-[#1E232E]'
                }`}
              >
                <span>{t.label}</span>
                <span
                  className={`font-mono-num text-[11px] ${
                    active ? 'text-zinc-900' : 'text-zinc-500'
                  }`}
                >
                  ({t.count})
                </span>
              </button>
            );
          })}
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-xs text-red-300"
        >
          {actionError}
        </div>
      )}

      {actionSuccess && (
        <div
          role="status"
          className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-xs text-emerald-300"
        >
          {actionSuccess}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-zinc-400 py-8">Loading orders...</p>
      ) : activeList.length === 0 ? (
        <div className="py-14 px-6 bg-[#171A21] border border-[#252A36] rounded-xl text-center space-y-3">
          <p className="text-sm text-zinc-300">
            {view === 'bought'
              ? emptyMessageMap[buyerTab]
              : 'No customer orders in this status right now.'}
          </p>
          <Link
            to={view === 'bought' ? '/' : '/sell'}
            className="inline-block px-4 py-2 bg-amber-500 text-zinc-950 font-semibold text-xs rounded-lg"
          >
            {view === 'bought' ? 'Browse Parts' : 'List a Part to Sell'}
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {activeList.map((order) => {
            const isBusy = busyOrderId === order.id;
            const isReturning = returnOpenOrderId === order.id;
            return (
              <div
                key={order.id}
                className="bg-[#171A21] border border-[#252A36] rounded-xl overflow-hidden"
              >
                {/* Order Header */}
                <div className="px-5 py-3.5 bg-[#12151B] border-b border-[#242935] flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono-num font-semibold text-amber-400">
                      {order.orderRef}
                    </span>
                    <span aria-hidden="true" className="text-zinc-600">
                      ·
                    </span>
                    <span className="text-zinc-400">{formatShortDate(order.createdAt)}</span>
                    <span aria-hidden="true" className="text-zinc-600">
                      ·
                    </span>
                    <span className="text-zinc-300">{order.paymentMethod}</span>
                  </div>

                  <div className="flex items-center gap-4">
                    {renderStatusText(order.status)}
                    <span className="font-mono-num font-semibold text-zinc-100">
                      {formatPhp(
                        view === 'bought' ? order.totalPhp ?? 0 : order.sellerSubtotalPhp ?? 0
                      )}
                    </span>
                  </div>
                </div>

                {/* Shipping Info */}
                <div className="px-5 py-3 border-b border-[#212632] text-xs text-zinc-400 flex flex-wrap gap-x-6 gap-y-1">
                  <span>
                    {view === 'sold' ? 'Buyer' : 'Recipient'}:{' '}
                    <strong className="text-zinc-200">{order.shippingName}</strong> (
                    {order.shippingPhone})
                  </span>
                  <span>Ship to: {order.shippingAddress}</span>
                </div>

                {/* Return Reason Banner if applicable */}
                {(order.status === 'return_requested' || order.status === 'returned') &&
                  order.returnReason && (
                    <div className="px-5 py-2.5 bg-[#14171E] border-b border-[#212632] text-xs text-zinc-300">
                      <span className="text-orange-400 font-semibold">Return Reason: </span>
                      <span>{order.returnReason}</span>
                    </div>
                  )}

                {/* Order Items */}
                <div className="p-5 space-y-3">
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Link
                          to={`/products/${item.productId}`}
                          className="w-16 h-14 rounded-lg overflow-hidden bg-[#101217] shrink-0"
                        >
                          <PartImage
                            src={item.imageUrl}
                            alt={item.productName}
                            className="w-full h-full object-cover"
                          />
                        </Link>
                        <div className="min-w-0">
                          <Link
                            to={`/products/${item.productId}`}
                            className="text-sm font-semibold text-zinc-100 hover:text-amber-400 line-clamp-1"
                          >
                            {item.productName}
                          </Link>
                          <p className="text-xs text-zinc-400 font-mono-num">
                            Qty {item.quantity} × {formatPhp(item.unitPricePhp)}
                            {item.sellerName ? ` · Seller: ${item.sellerName}` : ''}
                          </p>
                        </div>
                      </div>

                      {view === 'bought' && order.status === 'delivered' && (
                        <div className="shrink-0">
                          {item.hasReviewed ? (
                            <Link
                              to={`/products/${item.productId}#reviews`}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#1E222B] text-xs text-zinc-300 hover:text-amber-400 rounded-lg whitespace-nowrap"
                            >
                              <span>View Your Review</span>
                            </Link>
                          ) : (
                            <Link
                              to={`/products/${item.productId}#reviews`}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-semibold rounded-lg whitespace-nowrap"
                            >
                              <MessageSquarePlus className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Write a review</span>
                            </Link>
                          )}
                        </div>
                      )}
                    </div>
                  ))}

                  {/* Buyer Actions Footer */}
                  {view === 'bought' && order.status === 'to_pay' && (
                    <div className="pt-3 border-t border-[#212632] flex flex-wrap items-center justify-between gap-3">
                      <p className="text-xs text-zinc-400 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                        <span>
                          Awaiting simulated {order.paymentMethod} payment before seller ships.
                        </span>
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleCancelOrder(order.id)}
                          className="px-3.5 py-1.5 bg-[#222733] hover:bg-[#2C3342] text-xs font-medium text-zinc-300 rounded-lg cursor-pointer disabled:opacity-50"
                        >
                          Cancel Order
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handlePayNow(order.id, order.paymentMethod)}
                          className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-semibold rounded-lg cursor-pointer disabled:opacity-50"
                        >
                          {isBusy ? 'Processing...' : `Pay Now (${order.paymentMethod})`}
                        </button>
                      </div>
                    </div>
                  )}

                  {view === 'bought' && order.status === 'pending' && (
                    <div className="pt-3 border-t border-[#212632] flex flex-wrap items-center justify-between gap-3">
                      <p className="text-xs text-zinc-400">
                        Seller is preparing your parts for shipment.
                      </p>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleCancelOrder(order.id)}
                        className="px-3.5 py-1.5 bg-[#222733] hover:bg-[#2C3342] text-xs font-medium text-zinc-300 rounded-lg cursor-pointer disabled:opacity-50"
                      >
                        Cancel Order
                      </button>
                    </div>
                  )}

                  {view === 'bought' && order.status === 'shipped' && (
                    <div className="pt-3 border-t border-[#212632] flex flex-wrap items-center justify-between gap-3">
                      <p className="text-xs text-zinc-400">
                        Parcel is on the way. Confirm once delivered so you can review the parts.
                      </p>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleConfirmReceived(order.id)}
                        className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-semibold rounded-lg cursor-pointer disabled:opacity-50"
                      >
                        {isBusy ? 'Updating...' : 'Order Received'}
                      </button>
                    </div>
                  )}

                  {view === 'bought' && order.status === 'delivered' && (
                    <div className="pt-3 border-t border-[#212632] space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-xs text-zinc-400">
                          Need to return an item? Submit a return/refund request to the seller.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setActionError('');
                            setReturnOpenOrderId(isReturning ? null : order.id);
                            setReturnReasonInput('');
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#222733] hover:bg-[#2C3342] text-xs font-medium text-zinc-200 rounded-lg cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{isReturning ? 'Close Return Form' : 'Request Return'}</span>
                        </button>
                      </div>

                      {isReturning && (
                        <div className="p-3.5 bg-[#12151B] border border-[#282F3D] rounded-lg space-y-2.5">
                          <label
                            htmlFor={`return-reason-${order.id}`}
                            className="block text-xs font-medium text-zinc-200"
                          >
                            Reason for Return / Refund
                          </label>
                          <input
                            id={`return-reason-${order.id}`}
                            type="text"
                            value={returnReasonInput}
                            onChange={(e) => setReturnReasonInput(e.target.value)}
                            placeholder="e.g., Wrong fitment size, damaged packaging, or defective item"
                            className="w-full bg-[#0F1115] border border-[#2B3140] rounded-lg px-3 py-2 text-xs text-zinc-100 focus:outline-none focus:border-amber-500"
                          />
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setReturnOpenOrderId(null)}
                              className="px-3 py-1.5 text-xs text-zinc-400 hover:text-zinc-200 cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleSubmitReturn(order.id)}
                              className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-semibold rounded-lg cursor-pointer disabled:opacity-50"
                            >
                              {isBusy ? 'Submitting...' : 'Submit Return Request'}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Seller Fulfillment & Return Controls */}
                  {view === 'sold' &&
                    (order.status === 'pending' ||
                      order.status === 'shipped' ||
                      order.status === 'return_requested') && (
                      <div className="pt-3 border-t border-[#212632] flex flex-wrap items-center justify-between gap-3">
                        <p className="text-xs text-zinc-400">
                          {order.status === 'return_requested'
                            ? 'Buyer requested a return. Approving marks it refunded and restores listing stock.'
                            : 'Update shipping progress so the buyer can track delivery and leave a review:'}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {order.status === 'pending' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => updateSellerOrderStatus(order.id, 'shipped')}
                              className="px-3.5 py-1.5 bg-[#222733] hover:bg-[#2C3342] text-xs font-semibold text-zinc-100 rounded-lg cursor-pointer disabled:opacity-50"
                            >
                              Mark as Shipped
                            </button>
                          )}
                          {(order.status === 'pending' || order.status === 'shipped') && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => updateSellerOrderStatus(order.id, 'delivered')}
                              className="px-3.5 py-1.5 bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-xs font-semibold text-emerald-300 rounded-lg cursor-pointer disabled:opacity-50"
                            >
                              Mark as Delivered
                            </button>
                          )}
                          {order.status === 'return_requested' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => updateSellerOrderStatus(order.id, 'returned')}
                              className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-semibold rounded-lg cursor-pointer disabled:opacity-50"
                            >
                              Approve Return &amp; Refund
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

