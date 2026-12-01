import {
  ChevronDown,
  LogOut,
  Menu,
  Package,
  PlusCircle,
  Search,
  ShoppingCart,
  Store,
  User as UserIcon,
  Wrench,
  X,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { Category } from '../types';

interface HeaderProps {
  categories: Category[];
}

export function Header({ categories }: HeaderProps) {
  const { user, cartCount, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const activeCategory = location.pathname === '/' ? searchParams.get('category') || 'all' : '';
  const initialQuery = searchParams.get('q') || '';

  const [query, setQuery] = useState(initialQuery);
  const [searchCategory, setSearchCategory] = useState(activeCategory || 'all');
  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQuery(searchParams.get('q') || '');
    const cat = searchParams.get('category');
    if (cat) setSearchCategory(cat);
    else if (location.pathname === '/') setSearchCategory('all');
  }, [searchParams, location.pathname]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const applyCatalogSearch = (nextCategory: string, nextQuery: string) => {
    const params = new URLSearchParams();
    if (nextCategory && nextCategory !== 'all') params.set('category', nextCategory);
    if (nextQuery.trim()) params.set('q', nextQuery.trim());
    const qs = params.toString();
    navigate(qs ? `/?${qs}` : '/');
    setMobileMenuOpen(false);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    applyCatalogSearch(searchCategory, query);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#12151B]/95 backdrop-blur-md border-b border-[#252A36]">
      {/* Top Amazon-style utility bar */}
      <div className="max-w-[1440px] mx-auto px-3 sm:px-4 lg:px-6 h-14 flex items-center justify-between gap-2 sm:gap-3 md:gap-6">
        {/* Brand mark */}
        <Link
          to="/"
          onClick={() => {
            setQuery('');
            setSearchCategory('all');
          }}
          className="flex items-center gap-1.5 sm:gap-2 text-zinc-100 hover:text-amber-400 transition-colors whitespace-nowrap shrink-0"
        >
          <Wrench className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500" aria-hidden="true" />
          <span className="font-display text-lg sm:text-xl font-bold tracking-tight">
            MotoParts Hub
          </span>
        </Link>

        {/* Desktop unified search bar with category scope */}
        <form
          onSubmit={handleSearchSubmit}
          className="hidden md:flex flex-1 max-w-2xl items-center bg-[#0B0D11] border border-[#2B3140] rounded-lg overflow-hidden focus-within:border-amber-500 transition-colors"
          role="search"
          aria-label="Search motorcycle parts"
        >
          <label htmlFor="header-category-select" className="sr-only">
            Search category
          </label>
          <select
            id="header-category-select"
            value={searchCategory}
            onChange={(e) => setSearchCategory(e.target.value)}
            className="bg-[#181C24] text-zinc-300 text-xs font-medium px-3 py-2.5 border-r border-[#2B3140] focus:outline-none cursor-pointer"
          >
            <option value="all">All Parts</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>

          <label htmlFor="header-search-input" className="sr-only">
            Search part name or motorcycle model
          </label>
          <input
            id="header-search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search parts, brands, specs, or bike model (e.g., NMAX, KOSO, SP522)..."
            className="flex-1 bg-transparent px-3.5 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
          />

          <button
            type="submit"
            aria-label="Search parts"
            className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-sm transition-colors cursor-pointer shrink-0 flex items-center gap-1.5"
          >
            <Search className="w-4 h-4" aria-hidden="true" />
            <span>Search</span>
          </button>
        </form>

        {/* Actions: Sell, Account, Cart, Mobile Toggle */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <Link
            to="/sell"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-amber-400 border border-amber-500/40 hover:bg-amber-500/10 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <PlusCircle className="w-4 h-4" aria-hidden="true" />
            <span>Sell Part</span>
          </Link>

          {/* Account Menu */}
          <div className="relative" ref={accountRef}>
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => setAccountOpen((prev) => !prev)}
                  aria-expanded={accountOpen}
                  aria-haspopup="menu"
                  className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-2 text-xs font-medium text-zinc-200 hover:text-white bg-[#1A1E27] border border-[#2B3140] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <UserIcon className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
                  <span className="max-w-[72px] sm:max-w-[115px] truncate">{user.name}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-zinc-400 shrink-0" aria-hidden="true" />
                </button>

                {accountOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-52 bg-[#171A21] border border-[#2B3140] rounded-lg shadow-xl py-1.5 z-50"
                  >
                    <div className="px-3.5 py-2 border-b border-[#252A36]">
                      <p className="text-xs font-semibold text-zinc-100 truncate">{user.name}</p>
                      <p className="text-[11px] text-zinc-400 truncate">{user.email}</p>
                    </div>
                    <Link
                      to="/my-listings"
                      role="menuitem"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-zinc-200 hover:bg-[#222733] hover:text-amber-400 transition-colors"
                    >
                      <Store className="w-4 h-4" aria-hidden="true" />
                      <span>My Listings</span>
                    </Link>
                    <Link
                      to="/my-orders"
                      role="menuitem"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-zinc-200 hover:bg-[#222733] hover:text-amber-400 transition-colors"
                    >
                      <Package className="w-4 h-4" aria-hidden="true" />
                      <span>My Orders</span>
                    </Link>
                    <Link
                      to="/sell"
                      role="menuitem"
                      onClick={() => setAccountOpen(false)}
                      className="flex sm:hidden items-center gap-2.5 px-3.5 py-2 text-sm text-zinc-200 hover:bg-[#222733] hover:text-amber-400 transition-colors"
                    >
                      <PlusCircle className="w-4 h-4" aria-hidden="true" />
                      <span>Sell a Part</span>
                    </Link>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setAccountOpen(false);
                        logout();
                        navigate('/');
                      }}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-red-400 hover:bg-[#222733] transition-colors cursor-pointer text-left"
                    >
                      <LogOut className="w-4 h-4" aria-hidden="true" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </>
            ) : (
              <Link
                to="/login"
                state={{ from: location.pathname + location.search }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-200 hover:text-white bg-[#1A1E27] border border-[#2B3140] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <UserIcon className="w-4 h-4 text-zinc-400" aria-hidden="true" />
                <span>Sign In</span>
              </Link>
            )}
          </div>

          {/* Cart Button */}
          <Link
            to="/cart"
            aria-label={`Shopping cart with ${cartCount} item${cartCount === 1 ? '' : 's'}`}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-2 text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-zinc-950 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <ShoppingCart className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Cart</span>
            <span className="font-mono-num bg-zinc-950/20 px-1.5 py-0.5 rounded text-[11px]">
              {cartCount}
            </span>
          </Link>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close search and categories' : 'Open search and categories'}
            className="md:hidden p-2 rounded-lg text-zinc-300 hover:text-white hover:bg-[#1E222B] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Desktop Category Row */}
      <nav
        aria-label="Part categories"
        className="hidden md:block bg-[#161922] border-t border-[#212632]"
      >
        <div className="max-w-[1440px] mx-auto px-4 lg:px-6 flex items-center gap-1 overflow-x-auto no-scrollbar py-1.5">
          <button
            type="button"
            onClick={() => applyCatalogSearch('all', query)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeCategory === 'all'
                ? 'bg-amber-500/15 text-amber-400'
                : 'text-zinc-400 hover:text-zinc-100'
            }`}
          >
            All Parts
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => applyCatalogSearch(cat.slug, query)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeCategory === cat.slug
                  ? 'bg-amber-500/15 text-amber-400'
                  : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </nav>

      {/* Mobile Collapsible Search & Categories Panel */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#161922] border-t border-[#252A36] px-4 py-3 space-y-3">
          <form onSubmit={handleSearchSubmit} className="flex gap-2">
            <label htmlFor="mobile-search-input" className="sr-only">
              Search motorcycle parts
            </label>
            <input
              id="mobile-search-input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search parts or bike model..."
              className="flex-1 bg-[#0B0D11] border border-[#2B3140] rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-amber-500"
            />
            <button
              type="submit"
              className="px-3.5 py-2 bg-amber-500 text-zinc-950 font-semibold text-sm rounded-lg"
            >
              Go
            </button>
          </form>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => applyCatalogSearch('all', query)}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md ${
                activeCategory === 'all'
                  ? 'bg-amber-500 text-zinc-950 font-semibold'
                  : 'bg-[#1E222B] text-zinc-300'
              }`}
            >
              All Parts
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => applyCatalogSearch(cat.slug, query)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md ${
                  activeCategory === cat.slug
                    ? 'bg-amber-500 text-zinc-950 font-semibold'
                    : 'bg-[#1E222B] text-zinc-300'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <Link
            to="/sell"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center justify-center gap-2 w-full py-2 text-xs font-semibold text-amber-400 border border-amber-500/40 rounded-lg"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Sell a Motorcycle Part</span>
          </Link>
        </div>
      )}
    </header>
  );
}
