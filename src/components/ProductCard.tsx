import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Heart, ShoppingCart, Star, AlertCircle } from 'lucide-react';
import type { Product } from '../types';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { calcDiscountPercent, formatINR, getEffectivePrice } from '../utils/format';
import { PartArtwork } from './PartArtwork';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { profile, toggleWishlist } = useAuth();
  const { addToCart, selectedVehicle, matchesSelectedVehicle } = useStore();
  const navigate = useNavigate();

  const effectivePrice = getEffectivePrice(product.price, product.discountPrice);
  const discountPct = calcDiscountPercent(product.price, product.discountPrice);
  const isWishlisted = Boolean(profile?.wishlist?.includes(product.id));
  const vehicleActive = Boolean(selectedVehicle.make);
  const fitsVehicle = matchesSelectedVehicle(product);

  const handleBuyNow = async () => {
    await addToCart(product.id, 1, false);
    navigate('/checkout');
  };

  return (
    <article className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
        <Link to={`/product/${product.id}`} className="block w-full h-full">
          <PartArtwork
            imageUrl={product.imageUrl}
            imageKind={product.imageKind}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.03]"
          />
        </Link>
        <button
          type="button"
          onClick={() => void toggleWishlist(product.id)}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-3 right-3 w-9 h-9 rounded-lg flex items-center justify-center border transition-colors cursor-pointer ${
            isWishlisted
              ? 'bg-orange-600 border-orange-600 text-white'
              : 'bg-white/95 border-slate-200 text-slate-600 hover:text-orange-600'
          }`}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-1.5">
          <span className="truncate font-medium text-slate-600">
            {product.brand} · <span className="font-mono">{product.sku}</span>
          </span>
          {discountPct > 0 && (
            <span className="text-orange-600 font-semibold shrink-0 tabular-nums">
              {discountPct}% off
            </span>
          )}
        </div>

        <Link
          to={`/product/${product.id}`}
          className="text-base font-semibold text-slate-900 hover:text-orange-600 transition-colors line-clamp-2 mb-2 leading-snug"
        >
          {product.name}
        </Link>

        <div className="flex items-center gap-2 text-xs text-slate-600 mb-3">
          <span className="inline-flex items-center gap-1 font-medium text-slate-800 tabular-nums">
            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            {product.rating.toFixed(1)}
          </span>
          <span aria-hidden="true">·</span>
          <span className={product.stock > 0 ? 'text-emerald-700 font-medium' : 'text-rose-600 font-medium'}>
            {product.stock > 0 ? `In Stock (${product.stock})` : 'Out of Stock'}
          </span>
          {product.isSampleData && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-slate-400">Sample</span>
            </>
          )}
        </div>

        {/* Vehicle Compatibility Readout */}
        <div className="text-xs mb-4">
          {vehicleActive ? (
            fitsVehicle && product.compatibilityVerified ? (
              <span className="inline-flex items-center gap-1.5 text-emerald-700 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                Fits {selectedVehicle.make} {selectedVehicle.model}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-amber-700 font-medium">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                Verify fitment for {selectedVehicle.make}
              </span>
            )
          ) : product.compatibilityVerified ? (
            <span className="text-slate-500">
              Verified fitment · {product.compatibility?.length || 0} models
            </span>
          ) : (
            <span className="text-amber-700 font-medium">
              Compatibility check required
            </span>
          )}
        </div>

        <div className="mt-auto pt-3 border-t border-slate-100">
          <div className="flex items-baseline gap-2 mb-3">
            <span className="text-lg font-bold text-slate-900 tabular-nums font-mono">
              {formatINR(effectivePrice)}
            </span>
            {discountPct > 0 && (
              <span className="text-xs text-slate-400 line-through tabular-nums font-mono">
                {formatINR(product.price)}
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={() => void addToCart(product.id, 1, true)}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:border-[#0B132B] hover:text-[#0B132B] disabled:opacity-50 text-xs font-semibold text-slate-800 transition-colors whitespace-nowrap cursor-pointer"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              Add to Cart
            </button>
            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={() => void handleBuyNow()}
              className="inline-flex items-center justify-center px-3 py-2 rounded-lg bg-[#0B132B] hover:bg-orange-600 disabled:opacity-50 text-xs font-semibold text-white transition-colors whitespace-nowrap cursor-pointer"
            >
              Buy Now
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
