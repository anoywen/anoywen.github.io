import { ArrowRight, Filter, RotateCcw } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PartImage } from '../components/PartImage';
import { ProductCard } from '../components/ProductCard';
import type { Brand, Category, Country, Product } from '../types';

interface HomePageProps {
  categories: Category[];
}

export function HomePage({ categories }: HomePageProps) {
  const [searchParams, setSearchParams] = useSearchParams();

  const category = searchParams.get('category') || 'all';
  const brand = searchParams.get('brand') || 'all';
  const country = searchParams.get('country') || 'all';
  const q = searchParams.get('q') || '';
  const condition = searchParams.get('condition') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const minRating = searchParams.get('minRating') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = Math.max(1, Number(searchParams.get('page')) || 1);

  const [priceMinInput, setPriceMinInput] = useState(minPrice);
  const [priceMaxInput, setPriceMaxInput] = useState(maxPrice);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [countries, setCountries] = useState<Country[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setPriceMinInput(minPrice);
    setPriceMaxInput(maxPrice);
  }, [minPrice, maxPrice]);

  useEffect(() => {
    fetch('/api/brands')
      .then((res) => res.json())
      .then((json) => setBrands(json.brands ?? []))
      .catch(() => {});

    fetch('/api/countries')
      .then((res) => res.json())
      .then((json) => setCountries(json.countries ?? []))
      .catch(() => {});
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (category && category !== 'all') params.set('category', category);
      if (brand && brand !== 'all') params.set('brand', brand);
      if (country && country !== 'all') params.set('country', country);
      if (q) params.set('q', q);
      if (condition) params.set('condition', condition);
      if (minPrice) params.set('minPrice', minPrice);
      if (maxPrice) params.set('maxPrice', maxPrice);
      if (minRating) params.set('minRating', minRating);
      if (sort) params.set('sort', sort);
      params.set('page', String(page));
      params.set('limit', '12');

      const res = await fetch(`/api/products?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to load motorcycle parts.');
      const data = await res.json();
      setProducts(data.products ?? []);
      setTotal(data.total ?? 0);
      setTotalPages(data.totalPages ?? 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load catalog.');
    } finally {
      setLoading(false);
    }
  }, [category, brand, country, q, condition, minPrice, maxPrice, minRating, sort, page]);

  useEffect(() => {
    void fetchProducts();
  }, [fetchProducts]);

  const updateFilter = (updates: Record<string, string>) => {
    const next = new URLSearchParams(searchParams);
    for (const [key, val] of Object.entries(updates)) {
      if (!val || val === 'all') next.delete(key);
      else next.set(key, val);
    }
    if (!('page' in updates)) next.delete('page');
    setSearchParams(next);
  };

  const applyPriceRange = (e: React.FormEvent) => {
    e.preventDefault();
    updateFilter({ minPrice: priceMinInput.trim(), maxPrice: priceMaxInput.trim() });
  };

  const resetAllFilters = () => {
    setPriceMinInput('');
    setPriceMaxInput('');
    setSearchParams({});
  };

  const activeCategoryName =
    category === 'all'
      ? 'All Motorcycle Parts'
      : categories.find((c) => c.slug === category)?.name || 'Filtered Parts';

  const hasActiveFilters = Boolean(
    (category && category !== 'all') ||
      (brand && brand !== 'all') ||
      (country && country !== 'all') ||
      q ||
      condition ||
      minPrice ||
      maxPrice ||
      minRating
  );

  return (
    <div className="space-y-10 pb-16">
      {/* Dark Garage Storefront Hero */}
      <section className="relative border-b border-[#252A36] bg-[#12151B] overflow-hidden">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 px-4 lg:px-8 py-10 lg:py-16 flex flex-col justify-center space-y-5 z-10">
            <p className="text-xs font-semibold tracking-wider text-amber-400">
              Philippine Rider &amp; Mechanic Marketplace
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-zinc-100 leading-[1.02] [text-wrap:balance]">
              Genuine OEM &amp; Aftermarket Parts, Ready to Wrench.
            </h1>
            <p className="text-sm sm:text-base text-zinc-300 max-w-xl leading-relaxed">
              Browse motorcycle parts across 19 Southeast Asian &amp; Taiwanese brands in PHP with
              compatibility notes, or list your extra garage parts in minutes.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#catalog"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-sm rounded-lg transition-colors"
              >
                <span>Browse Parts Catalog</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <Link
                to="/sell"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1B1F29] hover:bg-[#232836] border border-[#2E3545] text-zinc-100 font-semibold text-sm rounded-lg transition-colors"
              >
                <span>List a Part to Sell</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 relative min-h-[240px] lg:min-h-[380px]">
            <PartImage
              src="/src/assets/images/hero_moto_garage_1795680665322.jpg"
              alt="Motorcycle mechanic working on a sportbike in a dark Manila garage"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#12151B] via-[#12151B]/35 to-transparent lg:block hidden" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#12151B] via-transparent to-transparent lg:hidden" />
          </div>
        </div>
      </section>

      {/* Main Catalog Workspace */}
      <section id="catalog" className="max-w-[1440px] mx-auto px-4 lg:px-6">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left Filter Rail */}
          <aside aria-label="Catalog filters" className="lg:w-64 shrink-0 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-zinc-100 flex items-center gap-2">
                <Filter className="w-4 h-4 text-amber-400" aria-hidden="true" />
                <span>Filter Parts</span>
              </h2>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="inline-flex items-center gap-1 text-xs text-amber-400 hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            {/* Brand Filter */}
            <div className="p-4 bg-[#171A21] border border-[#252A36] rounded-xl space-y-2">
              <label htmlFor="filter-brand" className="block text-xs font-semibold text-zinc-200">
                Brand
              </label>
              <select
                id="filter-brand"
                value={brand}
                onChange={(e) => updateFilter({ brand: e.target.value })}
                className="w-full bg-[#0F1115] border border-[#2B3140] rounded-lg px-2.5 py-2 text-xs text-zinc-100 focus:outline-none focus:border-amber-500 cursor-pointer"
              >
                <option value="all">All Brands</option>
                {brands
                  .filter((b) => b.productCount > 0)
                  .map((b) => (
                    <option key={b.id} value={b.name}>
                      {b.name} ({b.productCount})
                    </option>
                  ))}
              </select>
            </div>

            {/* Made In (Country of Origin) Filter */}
            <div className="p-4 bg-[#171A21] border border-[#252A36] rounded-xl space-y-2">
              <label htmlFor="filter-country" className="block text-xs font-semibold text-zinc-200">
                Made in (Origin)
              </label>
              <select
                id="filter-country"
                value={country}
                onChange={(e) => updateFilter({ country: e.target.value })}
                className="w-full bg-[#0F1115] border border-[#2B3140] rounded-lg px-2.5 py-2 text-xs text-zinc-100 focus:outline-none focus:border-amber-500 cursor-pointer"
              >
                <option value="all">All Countries</option>
                {countries
                  .filter((co) => co.productCount > 0)
                  .map((co) => (
                    <option key={co.id} value={co.name}>
                      {co.flagEmoji} {co.name} ({co.productCount})
                    </option>
                  ))}
              </select>
              <p className="text-[11px] text-zinc-500">
                Directory brands show verified origin; custom seller listings may show Unverified.
              </p>
            </div>

            {/* Condition Filter */}
            <div className="p-4 bg-[#171A21] border border-[#252A36] rounded-xl space-y-2.5">
              <p className="text-xs font-semibold text-zinc-200">Condition</p>
              <div className="flex gap-1.5">
                {[
                  { label: 'All', value: '' },
                  { label: 'New', value: 'New' },
                  { label: 'Used', value: 'Used' },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => updateFilter({ condition: opt.value })}
                    className={`flex-1 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                      condition === opt.value
                        ? 'bg-amber-500 border-amber-500 text-zinc-950 font-semibold'
                        : 'bg-[#101217] border-[#292F3D] text-zinc-300 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range Filter (PHP) */}
            <form
              onSubmit={applyPriceRange}
              className="p-4 bg-[#171A21] border border-[#252A36] rounded-xl space-y-3"
            >
              <p className="text-xs font-semibold text-zinc-200">Price Range (PHP ₱)</p>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="filter-min-price" className="sr-only">
                    Minimum price in PHP
                  </label>
                  <input
                    id="filter-min-price"
                    type="number"
                    min="0"
                    placeholder="Min ₱"
                    value={priceMinInput}
                    onChange={(e) => setPriceMinInput(e.target.value)}
                    className="w-full bg-[#0F1115] border border-[#2B3140] rounded-lg px-2.5 py-1.5 text-xs text-zinc-100 font-mono-num focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label htmlFor="filter-max-price" className="sr-only">
                    Maximum price in PHP
                  </label>
                  <input
                    id="filter-max-price"
                    type="number"
                    min="0"
                    placeholder="Max ₱"
                    value={priceMaxInput}
                    onChange={(e) => setPriceMaxInput(e.target.value)}
                    className="w-full bg-[#0F1115] border border-[#2B3140] rounded-lg px-2.5 py-1.5 text-xs text-zinc-100 font-mono-num focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-1.5 bg-[#222733] hover:bg-[#2C3342] text-xs font-semibold text-zinc-100 rounded-md transition-colors cursor-pointer"
              >
                Apply Price
              </button>
            </form>

            {/* Minimum Rating Filter */}
            <div className="p-4 bg-[#171A21] border border-[#252A36] rounded-xl space-y-2">
              <p className="text-xs font-semibold text-zinc-200">Minimum Rating</p>
              <div className="space-y-1">
                {[
                  { label: 'Any rating', value: '' },
                  { label: '4★ & above', value: '4' },
                  { label: '3★ & above', value: '3' },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => updateFilter({ minRating: opt.value })}
                    className={`w-full text-left px-2.5 py-1.5 text-xs rounded-md transition-colors cursor-pointer ${
                      minRating === opt.value
                        ? 'bg-amber-500/15 text-amber-300 font-semibold'
                        : 'text-zinc-300 hover:bg-[#1E222B]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Right Product Grid Area */}
          <div className="flex-1 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#252A36]">
              <div>
                <h2 className="font-display text-2xl font-bold text-zinc-100">
                  {activeCategoryName}
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5 font-mono-num">
                  {loading
                    ? 'Loading parts...'
                    : `${total} part${total === 1 ? '' : 's'} available${
                        brand !== 'all' ? ` · Brand: ${brand}` : ''
                      }${country !== 'all' ? ` · Origin: ${country}` : ''}${
                        q ? ` · Search: "${q}"` : ''
                      }`}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <label htmlFor="catalog-sort" className="text-xs text-zinc-400">
                  Sort by
                </label>
                <select
                  id="catalog-sort"
                  value={sort}
                  onChange={(e) => updateFilter({ sort: e.target.value })}
                  className="bg-[#171A21] border border-[#2B3140] rounded-lg px-3 py-1.5 text-xs text-zinc-100 focus:outline-none focus:border-amber-500 cursor-pointer"
                >
                  <option value="newest">Newest listings</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="rating">Highest rated</option>
                </select>
              </div>
            </div>

            {error ? (
              <div className="p-6 bg-red-500/10 border border-red-500/30 rounded-xl text-sm text-red-300">
                {error}
              </div>
            ) : loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div
                    key={n}
                    className="h-80 bg-[#171A21] border border-[#252A36] rounded-xl animate-pulse"
                  />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="py-16 px-6 bg-[#171A21] border border-[#252A36] rounded-xl text-center space-y-3">
                <p className="text-base font-semibold text-zinc-200">
                  No motorcycle parts matched your filters.
                </p>
                <p className="text-xs text-zinc-400">
                  Try clearing your search terms, brand/origin selection, or PHP price range.
                </p>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="px-4 py-2 bg-amber-500 text-zinc-950 font-semibold text-xs rounded-lg cursor-pointer"
                >
                  View All Parts
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="flex items-center justify-between pt-4 border-t border-[#252A36]">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => updateFilter({ page: String(page - 1) })}
                      className="px-4 py-2 text-xs font-medium bg-[#171A21] border border-[#2B3140] rounded-lg text-zinc-200 disabled:opacity-40 cursor-pointer"
                    >
                      Previous
                    </button>
                    <span className="text-xs text-zinc-400 font-mono-num">
                      Page {page} of {totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={page >= totalPages}
                      onClick={() => updateFilter({ page: String(page + 1) })}
                      className="px-4 py-2 text-xs font-medium bg-[#171A21] border border-[#2B3140] rounded-lg text-zinc-200 disabled:opacity-40 cursor-pointer"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
