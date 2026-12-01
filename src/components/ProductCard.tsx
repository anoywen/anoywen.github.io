import { Check, ShoppingCart, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { Product } from '../types';
import { formatPhp } from '../utils/format';
import { PartImage } from './PartImage';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const thumb = product.images[0]?.imageUrl ?? null;
  const { user, apiFetch, refreshCartCount, addToGuestCart } = useAuth();

  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [cartError, setCartError] = useState('');

  const isOwner = Boolean(user && user.id === product.sellerId);

  useEffect(() => {
    if (!added) return;
    const timer = window.setTimeout(() => setAdded(false), 1800);
    return () => window.clearTimeout(timer);
  }, [added]);

  const handleQuickAddToCart = async () => {
    setCartError('');
    if (isOwner || product.stock <= 0) return;

    if (!user) {
      const result = addToGuestCart(product.id, 1, product.stock);
      if (!result.ok) {
        setCartError(result.error || 'Could not add to cart.');
        return;
      }
      setAdded(true);
      return;
    }

    setAdding(true);
    try {
      const res = await apiFetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: product.id, quantity: 1 }),
      });
      const json = await res.json();
      if (!res.ok) {
        setCartError(json.error || 'Could not add to cart.');
        return;
      }
      await refreshCartCount();
      setAdded(true);
    } finally {
      setAdding(false);
    }
  };

  return (
    <article className="group flex flex-col bg-[#171A21] border border-[#252A36] hover:border-amber-500/50 rounded-xl overflow-hidden transition-all duration-150 hover:-translate-y-0.5">
      {/* 4:3 Uniform Product Image */}
      <Link
        to={`/products/${product.id}`}
        className="relative aspect-[4/3] w-full bg-[#111318] overflow-hidden block"
      >
        <PartImage
          src={thumb}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
        />
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <span className="text-xs font-semibold text-zinc-200 tracking-wide">Out of Stock</span>
          </div>
        )}
      </Link>

      {/* Card Body: Clean unboxed metadata + Title + Origin + Seller/Rating + Price & Add to Cart */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          {/* Plain-text Brand + Category + Condition metadata line */}
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-zinc-400">
            <span className="font-semibold text-zinc-200">{product.brandName}</span>
            <span aria-hidden="true">·</span>
            <span>{product.categoryName}</span>
            <span aria-hidden="true">·</span>
            <span className={product.condition === 'New' ? 'text-amber-400' : 'text-zinc-300'}>
              {product.condition}
            </span>
            {product.stock > 0 && product.stock <= 3 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-amber-300 font-mono-num">{product.stock} left</span>
              </>
            )}
          </div>

          <h3 className="text-[15px] font-semibold text-zinc-100 group-hover:text-amber-400 transition-colors line-clamp-2 leading-snug">
            <Link to={`/products/${product.id}`} className="hover:underline">
              {product.name}
            </Link>
          </h3>

          <p className="text-xs text-zinc-500 line-clamp-1">{product.compatibility}</p>

          {/* Made-in country flag badge + Unverified tag */}
          <div className="flex items-center gap-1.5 pt-0.5 text-[11px] text-zinc-300">
            <span aria-hidden="true">{product.flagEmoji}</span>
            <span>Made in: {product.countryName}</span>
            {!product.countryVerified && (
              <span className="text-[10px] text-zinc-400 border border-[#2D3445] px-1.5 py-0.5 rounded">
                Unverified
              </span>
            )}
          </div>
        </div>

        <div className="space-y-2">
          {/* Seller & Rating row */}
          <div className="flex items-center justify-between gap-2 text-xs text-zinc-400">
            <p className="truncate">Seller: {product.sellerName}</p>
            <div className="flex items-center gap-1 text-zinc-300 shrink-0 font-mono-num">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
              <span>{product.reviewCount > 0 ? product.avgRating.toFixed(1) : 'New'}</span>
              <span className="text-zinc-500">({product.reviewCount})</span>
            </div>
          </div>

          {/* Price per item + Add to Cart button beside price */}
          <div className="pt-2.5 border-t border-[#232834] flex items-center justify-between gap-2">
            <div className="flex items-baseline gap-1.5 min-w-0">
              <p className="text-lg font-semibold text-zinc-100 font-mono-num">
                {formatPhp(product.pricePhp)}
              </p>
              {product.priceEstimated && (
                <span className="text-[11px] text-zinc-400 shrink-0">est.</span>
              )}
            </div>

            {isOwner ? (
              <Link
                to="/my-listings"
                className="px-3 py-2 bg-[#222733] hover:bg-[#2B3140] text-xs font-medium text-zinc-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Your Listing
              </Link>
            ) : (
              <button
                type="button"
                disabled={product.stock === 0 || adding}
                onClick={handleQuickAddToCart}
                aria-label={`Add ${product.name} to cart`}
                className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                  added
                    ? 'bg-emerald-500 text-zinc-950'
                    : 'bg-amber-500 hover:bg-amber-400 text-zinc-950'
                }`}
              >
                {added ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Added</span>
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {product.stock === 0 ? 'Out of Stock' : adding ? 'Adding...' : 'Add to Cart'}
                    </span>
                  </>
                )}
              </button>
            )}
          </div>

          {cartError && (
            <p role="alert" className="text-[11px] text-red-400 leading-snug">
              {cartError}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

