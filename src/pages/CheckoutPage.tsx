import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  CreditCard,
  Info,
  Lock,
  ShieldCheck,
  Smartphone,
  Tag,
  Truck,
} from 'lucide-react';
import {
  collection,
  doc,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { formatINR, getEffectivePrice } from '../utils/format';
import type { Coupon, OrderItem, PaymentMethod, PaymentStatus } from '../types';

export const CheckoutPage: React.FC = () => {
  const { user, profile, addresses, signInWithGoogle } = useAuth();
  const {
    cart,
    cartSubtotal,
    products,
    coupons,
    isCatalogSeeded,
    clearCart,
    showToast,
  } = useStore();
  const navigate = useNavigate();

  const [selectedAddressId, setSelectedAddressId] = useState<string>('new');
  const [fullName, setFullName] = useState(profile?.displayName || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [line1, setLine1] = useState('');
  const [line2, setLine2] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pincode, setPincode] = useState('');

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState('');

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('COD');
  const [upiId, setUpiId] = useState('');
  const [upiRef, setUpiRef] = useState('');
  const [placingOrder, setPlacingOrder] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    id: string;
    orderNumber: string;
    total: number;
    paymentMethod: PaymentMethod;
    paymentStatus: PaymentStatus;
  } | null>(null);

  const cartProducts = useMemo(
    () =>
      cart
        .map((line) => {
          const product = products.find((p) => p.id === line.productId);
          return product ? { line, product } : null;
        })
        .filter((x): x is NonNullable<typeof x> => x !== null),
    [cart, products]
  );

  const discountAmount = useMemo(() => {
    if (!appliedCoupon) return 0;
    if (cartSubtotal < appliedCoupon.minOrderAmount) return 0;
    const pctDiscount = Math.round((cartSubtotal * appliedCoupon.discountPercent) / 100);
    return Math.min(appliedCoupon.maxDiscount, pctDiscount);
  }, [appliedCoupon, cartSubtotal]);

  const deliveryCharge = cartSubtotal === 0 || cartSubtotal >= 1999 ? 0 : 149;
  const finalAmount = Math.max(0, cartSubtotal - discountAmount + deliveryCharge);

  const handleApplyCoupon = () => {
    setCouponError('');
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    const found = coupons.find((c) => c.code === code && c.active);
    if (!found) {
      setCouponError('Invalid or inactive coupon code.');
      setAppliedCoupon(null);
      return;
    }
    if (cartSubtotal < found.minOrderAmount) {
      setCouponError(`Minimum order amount of ${formatINR(found.minOrderAmount)} required for ${found.code}.`);
      setAppliedCoupon(null);
      return;
    }
    setAppliedCoupon(found);
    showToast(`Coupon ${found.code} applied!`);
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      await signInWithGoogle();
      return;
    }
    if (cartProducts.length === 0) {
      showToast('Your cart is empty.');
      return;
    }

    const chosenAddress =
      selectedAddressId !== 'new'
        ? addresses.find((a) => a.id === selectedAddressId)
        : null;

    const shipAddress = chosenAddress
      ? {
          fullName: chosenAddress.fullName,
          phone: chosenAddress.phone,
          line1: chosenAddress.line1,
          line2: chosenAddress.line2 || '',
          city: chosenAddress.city,
          state: chosenAddress.state,
          pincode: chosenAddress.pincode,
        }
      : {
          fullName: fullName.trim(),
          phone: phone.trim(),
          line1: line1.trim(),
          line2: line2.trim(),
          city: city.trim(),
          state: stateName.trim(),
          pincode: pincode.trim(),
        };

    if (
      shipAddress.fullName.length < 2 ||
      shipAddress.phone.length < 6 ||
      shipAddress.line1.length < 3 ||
      shipAddress.city.length < 2 ||
      shipAddress.state.length < 2 ||
      shipAddress.pincode.length < 4
    ) {
      showToast('Please complete all required delivery address fields.');
      return;
    }

    if (paymentMethod === 'UPI' && (!upiId.includes('@') || upiRef.trim().length < 6)) {
      showToast('Please enter a valid UPI ID and 6+ character transaction reference.');
      return;
    }

    setPlacingOrder(true);
    const orderRef = doc(collection(db, 'orders'));
    const orderNumber = `AH-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;

    let paymentStatus: PaymentStatus = 'pending_cod';
    let paymentReference = 'Cash on Delivery';

    if (paymentMethod === 'UPI') {
      paymentStatus = 'awaiting_upi_verification';
      paymentReference = `UPI:${upiId.trim()} | UTR:${upiRef.trim()}`;
    } else if (paymentMethod === 'GATEWAY_SANDBOX') {
      paymentStatus = 'sandbox_authorized';
      paymentReference = `SANDBOX-TXN-${Date.now()}`;
    }

    const orderItems: OrderItem[] = cartProducts.map(({ line, product }) => ({
      productId: product.id,
      name: product.name,
      sku: product.sku,
      price: getEffectivePrice(product.price, product.discountPrice),
      quantity: line.quantity,
      imageUrl: product.imageUrl || '',
      imageKind: product.imageKind || '',
    }));

    try {
      const batch = writeBatch(db);
      batch.set(orderRef, {
        orderNumber,
        userId: user.uid,
        customerName: shipAddress.fullName.slice(0, 120),
        customerEmail: (user.email || 'customer@autohub.in').slice(0, 200),
        customerPhone: shipAddress.phone.slice(0, 20),
        shippingAddress: shipAddress,
        items: orderItems,
        subtotal: cartSubtotal,
        discountAmount,
        couponCode: appliedCoupon?.code || '',
        deliveryCharge,
        totalAmount: finalAmount,
        paymentMethod,
        paymentStatus,
        paymentReference: paymentReference.slice(0, 120),
        status: 'Order Placed',
        statusHistory: [
          {
            status: 'Order Placed',
            note:
              paymentMethod === 'COD'
                ? 'Order placed with Cash on Delivery.'
                : paymentMethod === 'UPI'
                ? 'Order placed; awaiting merchant UPI verification.'
                : 'Order placed with Test Sandbox gateway authorization (non-production).',
            timestamp: new Date().toISOString(),
          },
        ],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      // Atomic stock decrement on Firestore products when catalog is persisted in Firestore
      if (isCatalogSeeded) {
        for (const { line, product } of cartProducts) {
          if (product.stock >= line.quantity) {
            batch.update(doc(db, 'products', product.id), {
              stock: product.stock - line.quantity,
              lastOrderId: orderRef.id,
              updatedAt: serverTimestamp(),
            });
          }
        }
      }

      await batch.commit();
      await clearCart();
      setConfirmedOrder({
        id: orderRef.id,
        orderNumber,
        total: finalAmount,
        paymentMethod,
        paymentStatus,
      });
      showToast(`Order ${orderNumber} placed successfully.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `orders/${orderRef.id}`);
    } finally {
      setPlacingOrder(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="bg-slate-50 min-h-screen py-14">
        <div className="max-w-2xl mx-auto px-4">
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center shadow-sm">
            <CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto mb-4" />
            <p className="text-xs font-semibold uppercase tracking-wider text-orange-600 mb-1">
              Order Confirmation
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2">
              Order {confirmedOrder.orderNumber} Placed
            </h1>
            <p className="text-sm text-slate-600 mb-6">
              Thank you for shopping with AUTOHUB. Total payable:{' '}
              <span className="font-bold font-mono tabular-nums text-slate-900">
                {formatINR(confirmedOrder.total)}
              </span>{' '}
              ({confirmedOrder.paymentMethod === 'COD'
                ? 'Cash on Delivery'
                : confirmedOrder.paymentMethod === 'UPI'
                ? 'UPI — Awaiting Verification'
                : 'Sandbox Test Authorization'}
              ).
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => navigate(`/track-order?order=${encodeURIComponent(confirmedOrder.orderNumber)}`)}
                className="px-6 py-2.5 rounded-lg bg-[#0B132B] hover:bg-orange-600 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Track This Order
              </button>
              <Link
                to="/products"
                className="px-6 py-2.5 rounded-lg border border-slate-300 text-slate-800 hover:bg-slate-50 text-sm font-semibold"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Checkout & Delivery</h1>
        <p className="text-sm text-slate-500 mb-8">
          Complete your shipping details, apply promotional codes, and choose your Indian payment option.
        </p>

        {!user && (
          <div className="mb-6 bg-[#0B132B] text-white rounded-xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold">Sign in to confirm your order</h2>
              <p className="text-xs text-slate-300 mt-0.5">
                Orders are linked to your verified customer account for real-time tracking.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="px-5 py-2.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold whitespace-nowrap cursor-pointer"
            >
              Sign In with Google
            </button>
          </div>
        )}

        {cartProducts.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
            <h2 className="text-xl font-bold text-slate-900 mb-2">Your cart is empty</h2>
            <p className="text-sm text-slate-500 mb-6">
              Add spare parts to your cart before checking out.
            </p>
            <Link
              to="/products"
              className="inline-flex px-6 py-2.5 rounded-lg bg-[#0B132B] text-white text-sm font-semibold"
            >
              Browse Spare Parts
            </Link>
          </div>
        ) : (
          <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-6">
              {/* Shipping Address */}
              <section className="bg-white border border-slate-200 rounded-xl p-6">
                <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <Truck className="w-5 h-5 text-orange-600" />
                  Delivery Address
                </h2>

                {addresses.length > 0 && (
                  <div className="space-y-2.5 mb-5">
                    {addresses.map((addr) => (
                      <label
                        key={addr.id}
                        className={`flex items-start gap-3 p-3.5 rounded-lg border cursor-pointer ${
                          selectedAddressId === addr.id
                            ? 'border-orange-600 bg-orange-50/40'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <input
                          type="radio"
                          name="addressChoice"
                          checked={selectedAddressId === addr.id}
                          onChange={() => setSelectedAddressId(addr.id || 'new')}
                          className="mt-1 accent-orange-600"
                        />
                        <div className="text-sm">
                          <p className="font-semibold text-slate-900">
                            {addr.fullName} · {addr.phone}
                          </p>
                          <p className="text-slate-600 text-xs mt-0.5">
                            {addr.line1}
                            {addr.line2 ? `, ${addr.line2}` : ''}, {addr.city}, {addr.state} - {addr.pincode}
                          </p>
                        </div>
                      </label>
                    ))}
                    <label
                      className={`flex items-center gap-3 p-3.5 rounded-lg border cursor-pointer ${
                        selectedAddressId === 'new'
                          ? 'border-orange-600 bg-orange-50/40'
                          : 'border-slate-200'
                      }`}
                    >
                      <input
                        type="radio"
                        name="addressChoice"
                        checked={selectedAddressId === 'new'}
                        onChange={() => setSelectedAddressId('new')}
                        className="accent-orange-600"
                      />
                      <span className="text-sm font-semibold text-slate-900">
                        Use a new delivery address
                      </span>
                    </label>
                  </div>
                )}

                {selectedAddressId === 'new' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Full Name *</label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Phone Number *</label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-slate-700 mb-1">Address Line 1 *</label>
                      <input
                        type="text"
                        required
                        value={line1}
                        onChange={(e) => setLine1(e.target.value)}
                        placeholder="House / Workshop No, Street, Sector"
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-slate-700 mb-1">Landmark / Line 2</label>
                      <input
                        type="text"
                        value={line2}
                        onChange={(e) => setLine2(e.target.value)}
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">City *</label>
                      <input
                        type="text"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">State *</label>
                      <input
                        type="text"
                        required
                        value={stateName}
                        onChange={(e) => setStateName(e.target.value)}
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">PIN Code *</label>
                      <input
                        type="text"
                        required
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value)}
                        placeholder="560001"
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono"
                      />
                    </div>
                  </div>
                )}
              </section>

              {/* Payment Options */}
              <section className="bg-white border border-slate-200 rounded-xl p-6">
                <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <Lock className="w-5 h-5 text-orange-600" />
                  Payment Method (India)
                </h2>

                <div className="space-y-3">
                  <label
                    className={`flex items-start gap-3 p-4 rounded-lg border cursor-pointer ${
                      paymentMethod === 'COD'
                        ? 'border-orange-600 bg-orange-50/40'
                        : 'border-slate-200'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'COD'}
                      onChange={() => setPaymentMethod('COD')}
                      className="mt-1 accent-orange-600"
                    />
                    <div className="text-sm">
                      <p className="font-semibold text-slate-900">Cash on Delivery (COD)</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Pay {formatINR(finalAmount)} by cash or QR at doorstep delivery.
                      </p>
                    </div>
                  </label>

                  <label
                    className={`flex items-start gap-3 p-4 rounded-lg border cursor-pointer ${
                      paymentMethod === 'UPI'
                        ? 'border-orange-600 bg-orange-50/40'
                        : 'border-slate-200'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'UPI'}
                      onChange={() => setPaymentMethod('UPI')}
                      className="mt-1 accent-orange-600"
                    />
                    <div className="flex-1 text-sm">
                      <p className="font-semibold text-slate-900 flex items-center gap-1.5">
                        <Smartphone className="w-4 h-4 text-orange-600" />
                        UPI Transfer (Manual Reference Verification)
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Order is marked <span className="font-mono">awaiting_upi_verification</span> until verified by AUTOHUB billing.
                      </p>
                      {paymentMethod === 'UPI' && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                          <input
                            type="text"
                            required
                            value={upiId}
                            onChange={(e) => setUpiId(e.target.value)}
                            placeholder="yourname@okaxis"
                            className="h-9 px-3 rounded-lg border border-slate-300 text-xs bg-white"
                          />
                          <input
                            type="text"
                            required
                            value={upiRef}
                            onChange={(e) => setUpiRef(e.target.value)}
                            placeholder="12-digit UPI UTR Reference"
                            className="h-9 px-3 rounded-lg border border-slate-300 text-xs bg-white font-mono"
                          />
                        </div>
                      )}
                    </div>
                  </label>

                  <label
                    className={`flex items-start gap-3 p-4 rounded-lg border cursor-pointer ${
                      paymentMethod === 'GATEWAY_SANDBOX'
                        ? 'border-orange-600 bg-orange-50/40'
                        : 'border-slate-200'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'GATEWAY_SANDBOX'}
                      onChange={() => setPaymentMethod('GATEWAY_SANDBOX')}
                      className="mt-1 accent-orange-600"
                    />
                    <div className="text-sm">
                      <p className="font-semibold text-slate-900 flex items-center gap-1.5">
                        <CreditCard className="w-4 h-4 text-orange-600" />
                        Online Payment Gateway (Test Sandbox Mode)
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Simulates sandbox authorization (<span className="font-mono">sandbox_authorized</span>) without charging a real card. Configure live Razorpay/Cashfree merchant keys in production before enabling live settlements.
                      </p>
                    </div>
                  </label>
                </div>
              </section>
            </div>

            {/* Order Summary */}
            <aside className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5 sticky top-24">
              <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>

              <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
                {cartProducts.map(({ line, product }) => {
                  const unit = getEffectivePrice(product.price, product.discountPrice);
                  return (
                    <div key={product.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 truncate">{product.name}</p>
                        <p className="text-xs text-slate-500 font-mono">
                          {product.sku} × {line.quantity}
                        </p>
                      </div>
                      <span className="font-semibold font-mono tabular-nums text-slate-900 shrink-0">
                        {formatINR(unit * line.quantity)}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Coupon Box */}
              <div className="pt-3 border-t border-slate-200">
                <label className="block text-xs font-semibold text-slate-600 mb-1.5 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-orange-600" />
                  Apply Coupon (Try AUTOHUB10 or FIRSTORDER15)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Enter promo code"
                    className="flex-1 h-10 px-3 rounded-lg border border-slate-300 text-xs font-mono uppercase"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    className="px-4 h-10 rounded-lg bg-[#0B132B] hover:bg-orange-600 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
                {couponError && <p className="text-xs text-rose-600 mt-1.5">{couponError}</p>}
                {appliedCoupon && (
                  <p className="text-xs text-emerald-700 font-medium mt-1.5">
                    Applied {appliedCoupon.code}: -{formatINR(discountAmount)}
                  </p>
                )}
              </div>

              <div className="space-y-2 pt-3 border-t border-slate-200 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums font-semibold text-slate-900">
                    {formatINR(cartSubtotal)}
                  </span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Coupon Discount</span>
                    <span className="font-mono tabular-nums font-semibold">
                      -{formatINR(discountAmount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span>Delivery Charge</span>
                  <span className="font-mono tabular-nums font-semibold text-slate-900">
                    {deliveryCharge === 0 ? 'Free' : formatINR(deliveryCharge)}
                  </span>
                </div>
                <div className="flex justify-between text-lg font-bold text-slate-900 pt-3 border-t border-slate-200">
                  <span>Final Total</span>
                  <span className="font-mono tabular-nums">{formatINR(finalAmount)}</span>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-start gap-2 text-xs text-slate-600">
                <Info className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                <span>
                  Stock quantities update automatically upon order confirmation when connected to persisted catalog inventory.
                </span>
              </div>

              <button
                type="submit"
                disabled={placingOrder}
                className="w-full py-3.5 px-5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                {placingOrder ? 'Confirming Order...' : `Confirm Order · ${formatINR(finalAmount)}`}
              </button>
            </aside>
          </form>
        )}
      </div>
    </div>
  );
};
