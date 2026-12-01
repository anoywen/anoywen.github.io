import { ArrowLeft, Check, Edit3, ShieldCheck, ShoppingCart, Star, Wrench } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PartImage } from '../components/PartImage';
import { ReviewSection } from '../components/ReviewSection';
import { StarDisplay } from '../components/StarRating';
import { useAuth } from '../context/AuthContext';
import type { Product } from '../types';
import { formatPhp } from '../utils/format';

export function ProductDetailPage() {
  const { id } = useParams();
  const productId = Number(id);
  const { user, apiFetch, refreshCartCount, addToGuestCart } = useAuth();

  const [product, setProduct] = useState<Product | null>(null);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cartFeedback, setCartFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setSelectedImageIdx(0);
    setQty(1);

    fetch(`/api/products/${productId}`)
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Part not found.');
        return json.product as Product;
      })
      .then((prod) => {
        if (active) setProduct(prod);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load part.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [productId]);

  const handleAddToCart = async () => {
    if (!product) return;
    if (!user) {
      const result = addToGuestCart(product.id, qty, product.stock);
      if (!result.ok) {
        setCartFeedback({ type: 'err', text: result.error || 'Could not add to cart.' });
        return;
      }
      setCartFeedback({
        type: 'ok',
        text: `Added ${qty} item${qty > 1 ? 's' : ''} to your cart.`,
      });
      return;
    }

    setAdding(true);
    setCartFeedback(null);
    try {
      const res = await apiFetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: product.id, quantity: qty }),
      });
      const json = await res.json();
      if (!res.ok) {
        setCartFeedback({ type: 'err', text: json.error || 'Could not add to cart.' });
        return;
      }
      await refreshCartCount();
      setCartFeedback({
        type: 'ok',
        text: `Added ${qty} item${qty > 1 ? 's' : ''} to your cart.`,
      });
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 lg:px-6 py-12">
        <div className="h-96 bg-[#171A21] border border-[#252A36] rounded-xl animate-pulse" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 lg:px-6 py-16 text-center space-y-4">
        <p className="text-lg font-semibold text-zinc-200">{error || 'Part listing not found.'}</p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500 text-zinc-950 font-semibold text-sm rounded-lg"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Catalog</span>
        </Link>
      </div>
    );
  }

  const isOwner = Boolean(user && user.id === product.sellerId);
  const activeImg = product.images[selectedImageIdx]?.imageUrl ?? null;
  const specEntries = Object.entries(product.specs ?? {});

  return (
    <div className="max-w-[1280px] mx-auto px-4 lg:px-6 py-8 space-y-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-zinc-400">
        <Link to="/" className="hover:text-amber-400 transition-colors">
          Catalog
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          to={`/?category=${product.categorySlug}`}
          className="hover:text-amber-400 transition-colors"
        >
          {product.categoryName}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-zinc-200 truncate max-w-xs">{product.name}</span>
      </nav>

      {/* Contiguous Product Gallery + Purchase Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left: Image Gallery */}
        <div className="lg:col-span-7 space-y-3">
          <div className="aspect-[4/3] w-full bg-[#171A21] border border-[#252A36] rounded-xl overflow-hidden">
            <PartImage src={activeImg} alt={product.name} className="w-full h-full object-cover" />
          </div>

          {product.images.length > 1 && (
            <div className="flex flex-wrap gap-2.5">
              {product.images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  aria-label={`View image ${idx + 1}`}
                  className={`w-20 h-16 rounded-lg overflow-hidden border transition-colors cursor-pointer ${
                    idx === selectedImageIdx
                      ? 'border-amber-500 ring-1 ring-amber-500'
                      : 'border-[#252A36] opacity-70 hover:opacity-100'
                  }`}
                >
                  <PartImage
                    src={img.imageUrl}
                    alt={`${product.name} thumbnail ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Purchase & Spec Module */}
        <div className="lg:col-span-5 bg-[#171A21] border border-[#252A36] rounded-xl p-6 space-y-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
              <span>{product.categoryName}</span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-amber-400">{product.condition}</span>
              <span aria-hidden="true">·</span>
              <span
                className={`font-mono-num ${
                  product.stock > 0 ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                {product.stock > 0 ? `In Stock (${product.stock} available)` : 'Out of Stock'}
              </span>
            </div>

            <h1 className="font-display text-3xl font-bold text-zinc-100 leading-tight">
              {product.name}
            </h1>

            {/* Brand & Country of Origin inline metadata */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-300 pt-0.5">
              <span>
                Brand:{' '}
                <Link
                  to={`/?brand=${encodeURIComponent(product.brandName)}`}
                  className="font-semibold text-zinc-100 hover:text-amber-400 transition-colors"
                >
                  {product.brandName}
                </Link>
              </span>
              <span aria-hidden="true" className="text-zinc-600">
                |
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span aria-hidden="true">{product.flagEmoji}</span>
                <span>Made in: {product.countryName}</span>
                {!product.countryVerified && (
                  <span className="text-[10px] text-zinc-400 border border-[#2D3445] px-1.5 py-0.5 rounded">
                    Unverified
                  </span>
                )}
              </span>
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <StarDisplay rating={product.avgRating} size="sm" />
              <a
                href="#reviews"
                className="text-xs text-zinc-300 hover:text-amber-400 font-mono-num"
              >
                {product.reviewCount > 0
                  ? `${product.avgRating.toFixed(1)} (${product.reviewCount} reviews)`
                  : 'No reviews yet'}
              </a>
            </div>
          </div>

          <div className="py-4 border-y border-[#252A36]">
            <div className="flex items-baseline gap-2.5">
              <p className="text-3xl font-bold text-zinc-100 font-mono-num">
                {formatPhp(product.pricePhp)}
              </p>
              {product.priceEstimated && (
                <span className="text-xs text-zinc-400">Estimated price</span>
              )}
            </div>
            <p className="text-xs text-zinc-400 mt-1">
              Simulated COD, GCash, &amp; Card checkout supported
            </p>
          </div>

          {/* Motorcycle Compatibility */}
          <div className="p-3.5 bg-[#12151B] rounded-lg space-y-1">
            <p className="text-xs font-semibold text-amber-400 flex items-center gap-1.5">
              <Wrench className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Motorcycle Compatibility</span>
            </p>
            <p className="text-sm text-zinc-200">{product.compatibility}</p>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <h2 className="text-xs font-semibold text-zinc-300">Part Description</h2>
            <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-line">
              {product.description}
            </p>
          </div>

          {/* Key-Value Specifications Table */}
          {specEntries.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-xs font-semibold text-zinc-300">Specifications</h2>
              <dl className="divide-y divide-[#232834] border border-[#252A36] rounded-lg bg-[#12151B]">
                {specEntries.map(([specKey, specVal]) => (
                  <div
                    key={specKey}
                    className="grid grid-cols-5 gap-3 px-3.5 py-2 text-xs"
                  >
                    <dt className="col-span-2 text-zinc-400 font-medium">{specKey}</dt>
                    <dd className="col-span-3 text-zinc-200">{specVal}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {/* Seller Info with Aggregated Seller Rating */}
          <div className="pt-4 border-t border-[#252A36] flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-zinc-400">Sold by</p>
              <p className="text-sm font-semibold text-zinc-100">{product.sellerName}</p>
            </div>
            <div className="text-right">
              <div className="inline-flex items-center gap-1 text-xs font-semibold text-amber-400 font-mono-num">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                <span>
                  {product.sellerReviewCount > 0
                    ? `${product.sellerRating.toFixed(1)} seller rating`
                    : 'New seller'}
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 font-mono-num">
                {product.sellerReviewCount} total seller review
                {product.sellerReviewCount === 1 ? '' : 's'}
              </p>
            </div>
          </div>

          {/* Purchase Actions */}
          {isOwner ? (
            <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-lg space-y-3">
              <p className="text-xs text-amber-200">
                You listed this part. Sellers cannot purchase or review their own listings.
              </p>
              <Link
                to={`/sell/${product.id}`}
                className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500 text-zinc-950 font-semibold text-xs rounded-lg"
              >
                <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Edit Listing</span>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex items-center border border-[#2B3140] bg-[#0F1115] rounded-lg">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    disabled={qty <= 1 || product.stock === 0}
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="px-3 py-2 text-sm text-zinc-300 hover:text-white disabled:opacity-40 cursor-pointer"
                  >
                    −
                  </button>
                  <span
                    aria-label="Selected quantity"
                    className="px-3 py-2 text-sm font-mono-num text-zinc-100"
                  >
                    {qty}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    disabled={qty >= product.stock || product.stock === 0}
                    onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                    className="px-3 py-2 text-sm text-zinc-300 hover:text-white disabled:opacity-40 cursor-pointer"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  disabled={product.stock === 0 || adding}
                  onClick={handleAddToCart}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-5 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-zinc-950 font-semibold text-sm rounded-lg transition-colors cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {product.stock === 0
                      ? 'Out of Stock'
                      : adding
                      ? 'Adding...'
                      : 'Add to cart'}
                  </span>
                </button>
              </div>

              {cartFeedback && (
                <div
                  className={`p-3 rounded-lg text-xs flex items-center justify-between gap-2 ${
                    cartFeedback.type === 'ok'
                      ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-300'
                      : 'bg-red-500/10 border border-red-500/30 text-red-300'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    {cartFeedback.type === 'ok' && <Check className="w-4 h-4" aria-hidden="true" />}
                    {cartFeedback.text}
                  </span>
                  {cartFeedback.type === 'ok' && (
                    <Link to="/cart" className="font-semibold underline whitespace-nowrap">
                      View Cart
                    </Link>
                  )}
                </div>
              )}

              <p className="text-[11px] text-zinc-400 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                <span>Verified-buyer reviews &amp; real-time stock reservation at checkout</span>
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Reviews Section */}
      <ReviewSection
        productId={product.id}
        onRatingUpdated={(avgRating, reviewCount) => {
          setProduct((prev) => (prev ? { ...prev, avgRating, reviewCount } : prev));
        }}
      />
    </div>
  );
}
