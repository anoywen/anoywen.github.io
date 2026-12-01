import { Edit3, ExternalLink, PlusCircle, Star, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { PartImage } from '../components/PartImage';
import { useAuth } from '../context/AuthContext';
import type { Product } from '../types';
import { formatPhp } from '../utils/format';

export function MyListingsPage() {
  const { user, apiFetch } = useAuth();
  const location = useLocation();

  const [listings, setListings] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [error, setError] = useState('');

  const loadListings = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await apiFetch('/api/my/products');
      if (res.ok) {
        const json = await res.json();
        setListings(json.products ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, [apiFetch, user]);

  useEffect(() => {
    void loadListings();
  }, [loadListings]);

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  const handleDelete = async (productId: number) => {
    setError('');
    const res = await apiFetch(`/api/products/${productId}`, { method: 'DELETE' });
    if (!res.ok) {
      const json = await res.json();
      setError(json.error || 'Failed to delete listing.');
      return;
    }
    setConfirmDeleteId(null);
    await loadListings();
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 lg:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#252A36] pb-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-zinc-100">My Listings</h1>
          <p className="text-xs text-zinc-400 mt-0.5">
            Manage stock, pricing, and ratings for parts you sell.
          </p>
        </div>
        <Link
          to="/sell"
          className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-xs rounded-lg"
        >
          <PlusCircle className="w-4 h-4" aria-hidden="true" />
          <span>New Listing</span>
        </Link>
      </div>

      {error && (
        <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-xs text-red-300">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-zinc-400 py-8">Loading your listings...</p>
      ) : listings.length === 0 ? (
        <div className="py-16 px-6 bg-[#171A21] border border-[#252A36] rounded-xl text-center space-y-3">
          <p className="text-base font-semibold text-zinc-200">
            You haven&apos;t listed any motorcycle parts yet.
          </p>
          <Link
            to="/sell"
            className="inline-block px-5 py-2.5 bg-amber-500 text-zinc-950 font-semibold text-sm rounded-lg"
          >
            Create Your First Listing
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {listings.map((item) => (
            <div
              key={item.id}
              className="p-4 bg-[#171A21] border border-[#252A36] rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-24 h-18 rounded-lg overflow-hidden bg-[#101217] shrink-0">
                  <PartImage
                    src={item.images[0]?.imageUrl}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 space-y-1">
                  <p className="text-xs text-zinc-400">
                    {item.categoryName} · {item.condition}
                  </p>
                  <Link
                    to={`/products/${item.id}`}
                    className="text-sm font-semibold text-zinc-100 hover:text-amber-400 line-clamp-1 flex items-center gap-1.5"
                  >
                    <span>{item.name}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                  </Link>
                  <div className="flex flex-wrap items-center gap-3 text-xs font-mono-num">
                    <span className="text-amber-400 font-semibold">
                      {formatPhp(item.pricePhp)}
                    </span>
                    <span className="text-zinc-300">Stock: {item.stock}</span>
                    <span className="inline-flex items-center gap-1 text-zinc-300">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                      {item.reviewCount > 0
                        ? `${item.avgRating.toFixed(1)} (${item.reviewCount})`
                        : 'No reviews'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                <Link
                  to={`/sell/${item.id}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#1F242F] hover:bg-[#2A3140] text-xs font-medium text-zinc-100 rounded-lg"
                >
                  <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </Link>

                {confirmDeleteId === item.id ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white text-xs font-semibold rounded-lg cursor-pointer"
                    >
                      Confirm Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-2.5 py-1.5 text-xs text-zinc-400 hover:text-white cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    aria-label={`Delete ${item.name}`}
                    onClick={() => setConfirmDeleteId(item.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-xs font-medium text-red-300 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
