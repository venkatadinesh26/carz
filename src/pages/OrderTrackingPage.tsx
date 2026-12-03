import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Package,
  Search,
  Truck,
  XCircle,
} from 'lucide-react';
import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { formatINR, formatTimestamp } from '../utils/format';
import type { Order, OrderStatus } from '../types';

const TRACKING_STEPS: OrderStatus[] = [
  'Order Placed',
  'Order Confirmed',
  'Processing',
  'Shipped',
  'Out for Delivery',
  'Delivered',
];

export const OrderTrackingPage: React.FC = () => {
  const { user, isAdmin, signInWithGoogle } = useAuth();
  const { showToast } = useStore();
  const [searchParams] = useSearchParams();

  const [orders, setOrders] = useState<Order[]>([]);
  const [searchNumber, setSearchNumber] = useState(searchParams.get('order') || '');
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [cancellingId, setCancellingId] = useState('');

  useEffect(() => {
    if (!user) {
      setOrders([]);
      return;
    }

    const q = isAdmin
      ? query(collection(db, 'orders'), orderBy('createdAt', 'desc'))
      : query(
          collection(db, 'orders'),
          where('userId', '==', user.uid),
          orderBy('createdAt', 'desc')
        );

    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Order, 'id'>),
        }));
        setOrders(list);
        if (list.length > 0 && !selectedOrderId) {
          const targetParam = searchParams.get('order');
          const match = targetParam
            ? list.find((o) => o.orderNumber === targetParam)
            : list[0];
          setSelectedOrderId((match || list[0]).id);
        }
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'orders')
    );

    return () => unsub();
  }, [user, isAdmin, searchParams]);

  const activeOrder = useMemo(() => {
    if (searchNumber.trim()) {
      const byNum = orders.find(
        (o) => o.orderNumber.toLowerCase() === searchNumber.trim().toLowerCase()
      );
      if (byNum) return byNum;
    }
    return orders.find((o) => o.id === selectedOrderId) || orders[0] || null;
  }, [orders, searchNumber, selectedOrderId]);

  const handleCancelOrder = async (order: Order) => {
    if (!['Order Placed', 'Order Confirmed'].includes(order.status)) {
      showToast('Only newly placed or confirmed orders can be cancelled.');
      return;
    }
    setCancellingId(order.id);
    const nextHistory = [
      ...(order.statusHistory || []),
      {
        status: 'Cancelled' as OrderStatus,
        note: 'Cancelled by customer prior to shipment.',
        timestamp: new Date().toISOString(),
      },
    ].slice(0, 10);
    try {
      await updateDoc(doc(db, 'orders', order.id), {
        status: 'Cancelled',
        statusHistory: nextHistory,
        updatedAt: serverTimestamp(),
      });
      showToast(`Order ${order.orderNumber} cancelled.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${order.id}`);
    } finally {
      setCancellingId('');
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-orange-600 mb-1">
            Dispatch & Fulfillment
          </p>
          <h1 className="text-3xl font-bold text-slate-900">Order Tracking</h1>
          <p className="text-sm text-slate-500 mt-1">
            Monitor live 7-stage fulfillment progress across all spare part shipments.
          </p>
        </div>

        {!user ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
            <Truck className="w-12 h-12 text-orange-600 mx-auto mb-3" />
            <h2 className="text-xl font-bold text-slate-900 mb-2">
              Sign in to view and track your orders
            </h2>
            <p className="text-sm text-slate-500 max-w-md mx-auto mb-6">
              For customer privacy, order details and delivery addresses are protected and accessible only to the account holder.
            </p>
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="px-6 py-2.5 rounded-lg bg-[#0B132B] hover:bg-orange-600 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Sign In with Google
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
            <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h2 className="text-xl font-bold text-slate-900 mb-2">No orders placed yet</h2>
            <p className="text-sm text-slate-500 mb-6">
              Once you place an order, you can track every step from placement to doorstep delivery here.
            </p>
            <Link
              to="/products"
              className="inline-flex px-6 py-2.5 rounded-lg bg-orange-600 text-white text-sm font-semibold"
            >
              Browse Spare Parts
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Order List & Lookup */}
            <div className="lg:col-span-4 space-y-4">
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Lookup by Order ID
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchNumber}
                    onChange={(e) => setSearchNumber(e.target.value)}
                    placeholder="e.g. AH-2026-104212"
                    className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
                <div className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Your Orders ({orders.length})
                </div>
                {orders.map((order) => (
                  <button
                    key={order.id}
                    type="button"
                    onClick={() => {
                      setSearchNumber('');
                      setSelectedOrderId(order.id);
                    }}
                    className={`w-full text-left p-4 transition-colors cursor-pointer ${
                      activeOrder?.id === order.id ? 'bg-orange-50/70' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-sm font-bold font-mono text-slate-900">
                        {order.orderNumber}
                      </span>
                      <span className="text-xs font-semibold text-orange-600">{order.status}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>{formatTimestamp(order.createdAt)}</span>
                      <span className="font-mono font-semibold text-slate-800 tabular-nums">
                        {formatINR(order.totalAmount)}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Active Order Details & Stepper */}
            {activeOrder && (
              <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-8">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-slate-200">
                  <div>
                    <p className="text-xs text-slate-500 font-mono">
                      Placed on {formatTimestamp(activeOrder.createdAt)}
                    </p>
                    <h2 className="text-2xl font-bold text-slate-900 font-mono mt-1">
                      {activeOrder.orderNumber}
                    </h2>
                    <p className="text-xs text-slate-600 mt-1">
                      Payment: {activeOrder.paymentMethod} · Status:{' '}
                      <span className="font-mono">{activeOrder.paymentStatus}</span>
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-slate-500">Order Total</p>
                    <p className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
                      {formatINR(activeOrder.totalAmount)}
                    </p>
                    {['Order Placed', 'Order Confirmed'].includes(activeOrder.status) && (
                      <button
                        type="button"
                        disabled={cancellingId === activeOrder.id}
                        onClick={() => void handleCancelOrder(activeOrder)}
                        className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        {cancellingId === activeOrder.id ? 'Cancelling...' : 'Cancel Order'}
                      </button>
                    )}
                  </div>
                </div>

                {/* 7-Stage Status Stepper */}
                {activeOrder.status === 'Cancelled' ? (
                  <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-center gap-3 text-rose-800">
                    <XCircle className="w-6 h-6 shrink-0" />
                    <div>
                      <p className="text-sm font-bold">Order Cancelled</p>
                      <p className="text-xs">
                        This order has been cancelled and will not be dispatched.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 mb-4">Fulfillment Progress</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                      {TRACKING_STEPS.map((step, index) => {
                        const currentIndex = TRACKING_STEPS.indexOf(activeOrder.status);
                        const completed = index <= currentIndex;
                        const current = index === currentIndex;
                        return (
                          <div
                            key={step}
                            className={`p-3 rounded-lg border text-center ${
                              current
                                ? 'border-orange-600 bg-orange-50'
                                : completed
                                ? 'border-emerald-200 bg-emerald-50/50'
                                : 'border-slate-200 bg-slate-50'
                            }`}
                          >
                            <div className="flex justify-center mb-1.5">
                              {completed ? (
                                <CheckCircle2
                                  className={`w-5 h-5 ${
                                    current ? 'text-orange-600' : 'text-emerald-600'
                                  }`}
                                />
                              ) : (
                                <Clock className="w-5 h-5 text-slate-300" />
                              )}
                            </div>
                            <p
                              className={`text-xs font-semibold ${
                                completed ? 'text-slate-900' : 'text-slate-400'
                              }`}
                            >
                              {step}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Items Ordered */}
                <div>
                  <h3 className="text-sm font-bold text-slate-900 mb-3">Ordered Spare Parts</h3>
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                    {activeOrder.items.map((item) => (
                      <div key={item.productId} className="p-4 flex items-center justify-between gap-4 text-sm">
                        <div>
                          <p className="font-semibold text-slate-900">{item.name}</p>
                          <p className="text-xs text-slate-500 font-mono">
                            {item.sku} · Qty {item.quantity}
                          </p>
                        </div>
                        <span className="font-mono font-semibold text-slate-900 tabular-nums">
                          {formatINR(item.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Shipping Info & Timeline */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                  <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1">
                    <p className="font-bold text-slate-900 text-sm mb-2">Delivery Address</p>
                    <p className="font-semibold text-slate-800">
                      {activeOrder.shippingAddress.fullName}
                    </p>
                    <p className="text-slate-600">{activeOrder.shippingAddress.line1}</p>
                    {activeOrder.shippingAddress.line2 && (
                      <p className="text-slate-600">{activeOrder.shippingAddress.line2}</p>
                    )}
                    <p className="text-slate-600">
                      {activeOrder.shippingAddress.city}, {activeOrder.shippingAddress.state} -{' '}
                      {activeOrder.shippingAddress.pincode}
                    </p>
                    <p className="text-slate-600 font-mono pt-1">
                      Phone: {activeOrder.shippingAddress.phone}
                    </p>
                  </div>

                  <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                    <p className="font-bold text-slate-900 text-sm mb-2">Status Log</p>
                    <ul className="space-y-2">
                      {(activeOrder.statusHistory || []).map((entry, idx) => (
                        <li key={idx} className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-semibold text-slate-800">{entry.status}</p>
                            <p className="text-slate-500">{entry.note}</p>
                          </div>
                          <span className="text-slate-400 shrink-0">
                            {formatTimestamp(entry.timestamp)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
