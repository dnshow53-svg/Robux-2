import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useStore } from '../contexts/StoreContext';

export type AppRoute =
  | '/'
  | '/products'
  | '/orders'
  | '/contact'
  | '/login'
  | '/profile'
  | '/admin';

interface NavbarProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
}

export function Navbar({ currentRoute, onNavigate }: NavbarProps) {
  const { user, isAdmin } = useAuth();
  const { settings, cart, setIsCartOpen } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const navItems: Array<{ label: string; route: AppRoute }> = [
    { label: 'Home', route: '/' },
    { label: 'All Products', route: '/products' },
    { label: 'My Orders', route: '/orders' },
    { label: 'Contact Us', route: '/contact' },
    user
      ? isAdmin
        ? { label: 'Admin', route: '/admin' }
        : { label: 'Profile', route: '/profile' }
      : { label: 'Login', route: '/login' },
  ];

  const handleLinkClick = (route: AppRoute) => {
    onNavigate(route);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#08090d]/90 backdrop-blur-md">
      {settings.announcementText ? (
        <div className="border-b border-white/5 bg-indigo-950/40 px-4 py-1.5 text-center text-xs text-zinc-300 truncate">
          {settings.announcementText}
        </div>
      ) : null}

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('/');
          }}
          className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded"
        >
          {settings.logoUrl ? (
            <img
              src={settings.logoUrl}
              alt={settings.siteName}
              referrerPolicy="no-referrer"
              className="h-7 w-7 rounded object-cover"
            />
          ) : null}
          <span>{settings.siteName}</span>
        </a>

        {/* Zone 2: Clean single-line text nav links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium" aria-label="Primary Navigation">
          {navItems.map((item) => {
            const active = currentRoute === item.route;
            return (
              <a
                key={item.route}
                href={item.route}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.route);
                }}
                className={`whitespace-nowrap shrink-0 transition-colors duration-150 py-1 border-b-2 ${
                  active
                    ? 'text-white border-indigo-500'
                    : 'text-zinc-400 border-transparent hover:text-white hover:border-white/20'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action (Cart) + Mobile Menu Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label={`Open shopping cart with ${cartCount} items`}
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Cart</span>
            <span className="font-mono-num">({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center rounded-lg border border-white/10 bg-zinc-900 p-2 text-zinc-200 hover:bg-zinc-800"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen ? (
        <nav
          aria-label="Mobile Navigation"
          className="md:hidden border-t border-white/10 bg-[#0b0d14] px-4 py-3 space-y-1"
        >
          {navItems.map((item) => {
            const active = currentRoute === item.route;
            return (
              <a
                key={item.route}
                href={item.route}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.route);
                }}
                className={`block rounded-lg px-3 py-2.5 text-sm font-medium ${
                  active ? 'bg-indigo-600/20 text-white' : 'text-zinc-300 hover:bg-white/5'
                }`}
              >
                {item.label}
              </a>
            );
          })}
          {user && isAdmin ? (
            <a
              href="/profile"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('/profile');
              }}
              className="block rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-300 hover:bg-white/5"
            >
              My Profile
            </a>
          ) : null}
        </nav>
      ) : null}
    </header>
  );
}
