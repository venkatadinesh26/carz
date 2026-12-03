import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Heart,
  Minus,
  Plus,
  ShoppingCart,
  Star,
} from 'lucide-react';
import {
  addDoc,
  collection,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { PartArtwork } from '../components/PartArtwork';
import { calcDiscountPercent, formatINR, formatTimestamp, getEffectivePrice } from '../utils/format';
import type { Review } from '../types';

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, profile, toggleWishlist, signInWithGoogle } = useAuth();
  const { products, vehicles, addToCart, selectedVehicle, showToast } = useStore();

  const product = useMemo(() => products.find((p) => p.id === id), [products, id]);
  const [quantity, setQuantity] = useState(1);
  const [checkMake, setCheckMake] = useState(selectedVehicle.make || '');
  const [checkModel, setCheckModel] = useState(selectedVehicle.model || '');

  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (!id) return;
    const unsub = onSnapshot(
      query(collection(db, 'reviews'), where('productId', '==', id), orderBy('createdAt', 'desc')),
      (snap) => {
        setReviews(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Review, 'id'>) })));
      },
      (err) => {
        console.warn('Reviews query notice:', err.message);
      }
    );
    return () => unsub();
  }, [id]);

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-900 mb-3">Spare Part Not Found</h1>
        <p className="text-sm text-slate-500 mb-6">
          This item may have been removed or updated in the catalog.
        </p>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0B132B] text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Catalog
        </Link>
      </div>
    );
  }

  const effectivePrice = getEffectivePrice(product.price, product.discountPrice);
  const discountPct = calcDiscountPercent(product.price, product.discountPrice);
  const isWishlisted = Boolean(profile?.wishlist?.includes(product.id));

  const makes = Array.from(new Set(vehicles.map((v) => v.make))).sort();
  const modelsForMake = vehicles
    .filter((v) => !checkMake || v.make === checkMake)
    .map((v) => v.model)
    .sort();

  const vehicleMatched = checkMake
    ? (product.compatibility || []).some((entry) =>
        entry.toLowerCase().includes(`${checkMake} ${checkModel}`.trim().toLowerCase())
      )
    : false;

  const handleBuyNow = async () => {
    await addToCart(product.id, quantity, false);
    navigate('/checkout');
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      await signInWithGoogle();
      return;
    }
    if (reviewTitle.trim().length < 2 || reviewComment.trim().length < 5) {
      showToast('Please enter a review title and comment.');
      return;
    }
    setSubmittingReview(true);
    try {
      await addDoc(collection(db, 'reviews'), {
        productId: product.id,
        userId: user.uid,
        userName: (profile?.displayName || user.displayName || 'Customer').slice(0, 120),
        rating: reviewRating,
        title: reviewTitle.trim().slice(0, 120),
        comment: reviewComment.trim().slice(0, 1000),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setReviewTitle('');
      setReviewComment('');
      showToast('Thank you! Your review has been published.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'reviews');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center gap-2 text-xs text-slate-500">
          <Link to="/" className="hover:text-slate-900">
            Home
          </Link>
          <span>/</span>
          <Link
            to={product.portal === 'exterior' ? '/exterior' : '/interior'}
            className="hover:text-slate-900 capitalize"
          >
            {product.portal} Parts
          </Link>
          <span>/</span>
          <span className="text-slate-900 font-medium truncate">{product.name}</span>
        </div>

        {/* Sticky Gallery Left + Contiguous Purchase Module Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 lg:sticky lg:top-24">
            <div className="aspect-[4/3] bg-white border border-slate-200 rounded-xl overflow-hidden">
              <PartArtwork
                imageUrl={product.imageUrl}
                imageKind={product.imageKind}
                alt={product.name}
              />
            </div>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-2">
                <span className="font-semibold text-orange-600">{product.brand}</span>
                <span>·</span>
                <span className="font-mono">SKU: {product.sku}</span>
                <span>·</span>
                <span>{product.categoryName}</span>
                {product.isSampleData && (
                  <>
                    <span>·</span>
                    <span className="text-slate-400">Sample Demonstration Data</span>
                  </>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-3">
                {product.name}
              </h1>

              <div className="flex items-center gap-3 text-sm mb-6">
                <span className="inline-flex items-center gap-1 font-semibold text-slate-900 tabular-nums">
                  <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                  {product.rating.toFixed(1)}
                </span>
                <span className="text-slate-400">·</span>
                <span className="text-slate-600">
                  {product.reviewCount + reviews.length} reviews
                </span>
                <span className="text-slate-400">·</span>
                <span
                  className={
                    product.stock > 0 ? 'text-emerald-700 font-semibold' : 'text-rose-600 font-semibold'
                  }
                >
                  {product.stock > 0 ? `In Stock (${product.stock} units)` : 'Out of Stock'}
                </span>
              </div>

              <div className="flex items-baseline gap-3 pb-6 border-b border-slate-200">
                <span className="text-3xl font-bold text-slate-900 font-mono tabular-nums">
                  {formatINR(effectivePrice)}
                </span>
                {discountPct > 0 && (
                  <>
                    <span className="text-base text-slate-400 line-through font-mono tabular-nums">
                      {formatINR(product.price)}
                    </span>
                    <span className="text-sm font-semibold text-orange-600">
                      Save {discountPct}%
                    </span>
                  </>
                )}
              </div>

              <p className="text-sm text-slate-700 leading-relaxed py-5">
                {product.description}
              </p>

              {/* Quantity & Purchase Controls */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <div className="inline-flex items-center border border-slate-300 rounded-lg h-11">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="px-3 h-full text-slate-600 hover:text-slate-900 cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-4 text-sm font-semibold tabular-nums">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))}
                    className="px-3 h-full text-slate-600 hover:text-slate-900 cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={product.stock <= 0}
                  onClick={() => void addToCart(product.id, quantity, true)}
                  className="flex-1 min-w-[140px] h-11 px-5 rounded-lg border border-[#0B132B] bg-white hover:bg-slate-50 text-[#0B132B] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4" />
                  Add to Cart
                </button>

                <button
                  type="button"
                  disabled={product.stock <= 0}
                  onClick={() => void handleBuyNow()}
                  className="flex-1 min-w-[140px] h-11 px-5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer"
                >
                  Buy Now
                </button>

                <button
                  type="button"
                  onClick={() => void toggleWishlist(product.id)}
                  aria-label="Toggle wishlist"
                  className={`h-11 w-11 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                    isWishlisted
                      ? 'bg-orange-600 border-orange-600 text-white'
                      : 'border-slate-300 text-slate-600 hover:border-orange-600 hover:text-orange-600'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
                </button>
              </div>
            </div>

            {/* Vehicle Compatibility Section */}
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="text-lg font-bold text-slate-900 mb-2">Vehicle Compatibility Check</h2>
              {!product.compatibilityVerified && (
                <div className="mb-4 p-3.5 rounded-lg bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold mb-0.5">Compatibility Not Universally Verified</p>
                    <p className="text-amber-800">
                      {product.compatibilityNote ||
                        'Exact fitment depends on chassis variant. Contact AUTOHUB support to verify before ordering.'}{' '}
                      <Link to="/contact" className="underline font-semibold">
                        Contact Support
                      </Link>
                    </p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                <select
                  value={checkMake}
                  onChange={(e) => {
                    setCheckMake(e.target.value);
                    setCheckModel('');
                  }}
                  className="h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="">Select Manufacturer</option>
                  {makes.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
                <select
                  value={checkModel}
                  disabled={!checkMake}
                  onChange={(e) => setCheckModel(e.target.value)}
                  className="h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white disabled:bg-slate-100"
                >
                  <option value="">Select Model</option>
                  {modelsForMake.map((model) => (
                    <option key={model} value={model}>
                      {model}
                    </option>
                  ))}
                </select>
              </div>

              {checkMake && (
                <div
                  className={`p-3 rounded-lg text-xs font-medium flex items-center gap-2 mb-4 ${
                    vehicleMatched && product.compatibilityVerified
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-slate-100 text-slate-700 border border-slate-200'
                  }`}
                >
                  {vehicleMatched && product.compatibilityVerified ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>
                        Confirmed compatible with {checkMake} {checkModel}.
                      </span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>
                        Fitment for {checkMake} {checkModel || '(model)'} is unverified.{' '}
                        <Link to="/contact" className="underline font-semibold text-orange-600">
                          Ask a parts specialist
                        </Link>
                      </span>
                    </>
                  )}
                </div>
              )}

              <p className="text-xs font-semibold text-slate-500 mb-2">Listed Vehicle Models:</p>
              <p className="text-xs text-slate-700 leading-relaxed">
                {product.compatibility && product.compatibility.length > 0
                  ? product.compatibility.join(' · ')
                  : 'Compatibility list not specified — contact support for chassis check.'}
              </p>
            </div>

            {/* Technical Specifications */}
            {product.specifications && product.specifications.length > 0 && (
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <h2 className="text-lg font-bold text-slate-900 mb-3">Part Specifications</h2>
                <ul className="divide-y divide-slate-100 text-sm">
                  {product.specifications.map((spec) => (
                    <li key={spec} className="py-2 text-slate-700">
                      {spec}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Customer Reviews Section */}
        <section className="mt-12 bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5">
              <h2 className="text-xl font-bold text-slate-900 mb-2">Write a Product Review</h2>
              <p className="text-xs text-slate-500 mb-4">
                Share fitment feedback and installation quality with fellow drivers.
              </p>
              <form onSubmit={handleSubmitReview} className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Rating</label>
                  <select
                    value={reviewRating}
                    onChange={(e) => setReviewRating(Number(e.target.value))}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    {[5, 4, 3, 2, 1].map((r) => (
                      <option key={r} value={r}>
                        {r} Stars
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Review Title</label>
                  <input
                    type="text"
                    required
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                    placeholder="e.g. Clean OEM fitment on 2022 Creta"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Comment</label>
                  <textarea
                    required
                    rows={3}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Describe build quality and installation..."
                    className="w-full p-3 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="px-5 py-2.5 rounded-lg bg-[#0B132B] hover:bg-orange-600 text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
                >
                  {user ? (submittingReview ? 'Submitting...' : 'Post Review') : 'Sign In to Review'}
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <h3 className="text-lg font-bold text-slate-900">
                Verified Reviews ({reviews.length})
              </h3>
              {reviews.length === 0 ? (
                <p className="text-sm text-slate-500 py-6 border-t border-slate-100">
                  No customer-submitted reviews yet on this database listing. Be the first to share your experience.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {reviews.map((rev) => (
                    <div key={rev.id} className="py-4">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-sm font-bold text-slate-900">{rev.title}</span>
                        <span className="text-xs text-slate-400">
                          {formatTimestamp(rev.createdAt)}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 mb-2">
                        {Array.from({ length: rev.rating }).map((_, idx) => (
                          <Star key={idx} className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                        ))}
                        <span className="text-xs text-slate-500 ml-1">by {rev.userName}</span>
                      </div>
                      <p className="text-sm text-slate-600">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
