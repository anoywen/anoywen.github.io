import { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Header } from './components/Header';
import { AuthProvider } from './context/AuthContext';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { HomePage } from './pages/HomePage';
import { LoginRegisterPage } from './pages/LoginRegisterPage';
import { MyListingsPage } from './pages/MyListingsPage';
import { MyOrdersPage } from './pages/MyOrdersPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { SellPage } from './pages/SellPage';
import type { Category } from './types';

function AppShell() {
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    fetch('/api/categories')
      .then((res) => res.json())
      .then((json) => setCategories(json.categories ?? []))
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#0F1115] text-[#F4F4F5]">
      <Header categories={categories} />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage categories={categories} />} />
          <Route path="/products/:id" element={<ProductDetailPage />} />
          <Route path="/login" element={<LoginRegisterPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/sell" element={<SellPage categories={categories} />} />
          <Route path="/sell/:id" element={<SellPage categories={categories} />} />
          <Route path="/my-listings" element={<MyListingsPage />} />
          <Route path="/my-orders" element={<MyOrdersPage />} />
        </Routes>
      </main>
      <footer className="border-t border-[#222733] bg-[#12151B] py-6 px-4 text-center text-xs text-zinc-400">
        MotoParts Hub — Demo project. Not affiliated with any brand shown. Prices and details are examples.
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </BrowserRouter>
  );
}
