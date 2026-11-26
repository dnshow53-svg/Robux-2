/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Wrench } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { StoreProvider, useStore } from './contexts/StoreContext';
import { Navbar, type AppRoute } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { ProductsPage } from './components/ProductsPage';
import { OrdersPage } from './components/OrdersPage';
import { ContactPage } from './components/ContactPage';
import { AuthPage } from './components/AuthPage';
import { ProfilePage } from './components/ProfilePage';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { CartDrawer } from './components/CartDrawer';
import { ProductDetailModal } from './components/ProductDetailModal';
import type { Product } from './types/store';

function parseRoute(pathname: string): AppRoute {
  if (pathname.startsWith('/products')) return '/products';
  if (pathname.startsWith('/orders')) return '/orders';
  if (pathname.startsWith('/contact')) return '/contact';
  if (pathname.startsWith('/login')) return '/login';
  if (pathname.startsWith('/profile')) return '/profile';
  if (pathname.startsWith('/admin')) return '/admin';
  return '/';
}

function StoreShell() {
  const { isAdmin } = useAuth();
  const { settings, addToCart } = useStore();
  const [route, setRoute] = useState<AppRoute>(() => parseRoute(window.location.pathname));
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    document.documentElement.style.setProperty('--brand-bg', settings.backgroundColor || '#08090d');
    document.documentElement.style.setProperty('--brand-primary', settings.primaryColor || '#6366f1');
    document.documentElement.style.setProperty('--brand-secondary', settings.secondaryColor || '#8b5cf6');
  }, [settings.backgroundColor, settings.primaryColor, settings.secondaryColor]);

  const navigate = (nextRoute: AppRoute) => {
    if (nextRoute !== route) {
      window.history.pushState({}, '', nextRoute);
      setRoute(nextRoute);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (settings.maintenanceMode && !isAdmin && route !== '/admin') {
    return (
      <div
        className="min-h-screen flex items-center justify-center p-6 text-zinc-100"
        style={{ backgroundColor: settings.backgroundColor || '#08090d' }}
      >
        <div className="max-w-md w-full rounded-2xl border border-white/10 bg-[#10121b] p-8 text-center space-y-5">
          <Wrench className="w-10 h-10 text-amber-400 mx-auto" />
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-bold text-white">{settings.siteName}</h1>
            <p className="text-sm text-zinc-300 leading-relaxed">
              {settings.maintenanceMessage ||
                'Storefront maintenance is currently in progress. Please check back shortly.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/admin')}
            className="rounded-lg border border-white/15 bg-zinc-900 hover:bg-zinc-800 px-4 py-2 text-xs font-semibold text-zinc-200"
          >
            Admin Sign In
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex flex-col text-zinc-100"
      style={{ backgroundColor: settings.backgroundColor || '#08090d' }}
    >
      <Navbar currentRoute={route} onNavigate={navigate} />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={route}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            {route === '/' && (
              <HomePage onNavigate={navigate} onSelectProduct={setSelectedProduct} />
            )}
            {route === '/products' && (
              <ProductsPage onSelectProduct={setSelectedProduct} />
            )}
            {route === '/orders' && <OrdersPage onNavigate={navigate} />}
            {route === '/contact' && <ContactPage />}
            {route === '/login' && <AuthPage onNavigate={navigate} />}
            {route === '/profile' && <ProfilePage onNavigate={navigate} />}
            {route === '/admin' && <AdminDashboard onNavigate={navigate} />}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer onNavigate={navigate} />

      <CartDrawer onNavigate={navigate} />
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={addToCart}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <StoreProvider>
          <StoreShell />
        </StoreProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
