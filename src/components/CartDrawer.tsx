import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR, getEffectivePrice } from '../utils/format';
import { PartArtwork } from './PartArtwork';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    cartCount,
    cartSubtotal,
    cartDrawerOpen,
    setCartDrawerOpen,
    products,
    updateCartQuantity,
    removeFromCart,
  } = useStore();
  const navigate = useNavigate();

  if (!cartDrawerOpen) return null;

  const freeShippingThreshold = 1999;
  const deliveryFee = cartSubtotal === 0 || cartSubtotal >= freeShippingThreshold ? 0 : 149;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-[#060B18]/60 backdrop-blur-[1px]"
        onClick={() => setCartDrawerOpen(false)}
        aria-hidden="true"
      />
      <aside
        aria-label="Shopping Cart"
        className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col border-l border-slate-200 z-10"
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-orange-600" />
            <h2 className="text-lg font-bold text-slate-900">
              Your Cart <span className="text-sm font-normal text-slate-500">({cartCount})</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartDrawerOpen(false)}
            aria-label="Close cart"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {cart.length === 0 ? (
            <div className="text-center py-16">
              <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-base font-semibold text-slate-900 mb-1">Your cart is empty</p>
              <p className="text-sm text-slate-500 mb-6">
                Browse exterior and interior spare parts matched to your car.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCartDrawerOpen(false);
                  navigate('/products');
                }}
                className="px-5 py-2.5 rounded-lg bg-[#0B132B] text-white text-sm font-semibold hover:bg-orange-600 transition-colors cursor-pointer"
              >
                Explore Catalog
              </button>
            </div>
          ) : (
            cart.map((line) => {
              const product = products.find((p) => p.id === line.productId);
              if (!product) return null;
              const unitPrice = getEffectivePrice(product.price, product.discountPrice);

              return (
                <div
                  key={line.productId}
                  className="flex gap-4 pb-4 border-b border-slate-100 last:border-b-0"
                >
                  <div className="w-20 h-16 rounded-lg overflow-hidden bg-slate-100 shrink-0 border border-slate-200">
                    <PartArtwork
                      imageUrl={product.imageUrl}
                      imageKind={product.imageKind}
                      alt={product.name}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-slate-500 font-mono truncate">{product.sku}</p>
                    <h3 className="text-sm font-semibold text-slate-900 truncate">
                      {product.name}
                    </h3>
                    <p className="text-sm font-bold text-slate-900 tabular-nums font-mono mt-1">
                      {formatINR(unitPrice * line.quantity)}
                    </p>
                    <div className="flex items-center justify-between mt-2">
                      <div className="inline-flex items-center border border-slate-200 rounded-lg">
                        <button
                          type="button"
                          onClick={() => void updateCartQuantity(line.productId, line.quantity - 1)}
                          className="p-1.5 text-slate-600 hover:text-slate-900 cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2.5 text-xs font-semibold tabular-nums">
                          {line.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => void updateCartQuantity(line.productId, line.quantity + 1)}
                          className="p-1.5 text-slate-600 hover:text-slate-900 cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => void removeFromCart(line.productId)}
                        className="text-xs text-slate-400 hover:text-rose-600 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-6 border-t border-slate-200 bg-slate-50 space-y-3">
            <div className="flex items-center justify-between text-sm text-slate-600">
              <span>Subtotal</span>
              <span className="font-semibold text-slate-900 tabular-nums font-mono">
                {formatINR(cartSubtotal)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm text-slate-600">
              <span>Delivery (Free above ₹1,999)</span>
              <span className="font-semibold text-slate-900 tabular-nums font-mono">
                {deliveryFee === 0 ? 'Free' : formatINR(deliveryFee)}
              </span>
            </div>
            <div className="flex items-center justify-between text-base font-bold text-slate-900 pt-2 border-t border-slate-200">
              <span>Estimated Total</span>
              <span className="tabular-nums font-mono">
                {formatINR(cartSubtotal + deliveryFee)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setCartDrawerOpen(false);
                navigate('/checkout');
              }}
              className="w-full py-3 px-4 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              Proceed to Checkout
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
