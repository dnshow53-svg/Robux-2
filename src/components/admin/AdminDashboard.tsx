import { useState } from 'react';
import {
  CreditCard,
  LayoutDashboard,
  LogOut,
  Package,
  Palette,
  ShieldAlert,
  ShoppingCart,
  Tag,
  Users,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { AuthPage } from '../AuthPage';
import { AdminOverview, type AdminTab } from './AdminOverview';
import { AdminProducts } from './AdminProducts';
import { AdminOrders } from './AdminOrders';
import { AdminPayments } from './AdminPayments';
import { AdminUsers } from './AdminUsers';
import { AdminCoupons } from './AdminCoupons';
import { AdminSettings } from './AdminSettings';
import type { AppRoute } from '../Navbar';

interface AdminDashboardProps {
  onNavigate: (route: AppRoute) => void;
}

export function AdminDashboard({ onNavigate }: AdminDashboardProps) {
  const { user, authReady, isAdmin, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  if (!authReady) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center text-sm text-zinc-400">
        Verifying admin session...
      </div>
    );
  }

  if (!user) {
    return (
      <AuthPage
        onNavigate={onNavigate}
        redirectAfter="/admin"
        headingOverride="Admin Portal Sign In"
        adminOnly
      />
    );
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center space-y-5">
        <div className="rounded-2xl border border-rose-500/30 bg-[#10121b] p-8 space-y-4">
          <ShieldAlert className="w-10 h-10 text-rose-400 mx-auto" />
          <h1 className="font-display text-2xl font-bold text-white">
            Administrator Access Required
          </h1>
          <p className="text-sm text-zinc-400 leading-relaxed">
            Signed in as <span className="text-white font-medium">{user.email}</span>. Only authorized store administrators can access <span className="font-mono-num text-zinc-200">/admin</span>.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="rounded-lg bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 text-xs font-semibold text-white"
            >
              Return to Storefront
            </button>
            <button
              type="button"
              onClick={() => void logout()}
              className="rounded-lg border border-white/15 bg-zinc-900 hover:bg-zinc-800 px-4 py-2.5 text-xs font-semibold text-zinc-200"
            >
              Switch Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  const navItems: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'orders', label: 'Orders', icon: ShoppingCart },
    { id: 'payments', label: 'Payments', icon: CreditCard },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'coupons', label: 'Coupons', icon: Tag },
    { id: 'settings', label: 'Customize Site', icon: Palette },
  ];

  const activeLabel = navItems.find((n) => n.id === activeTab)?.label || 'Overview';

  return (
    <div className="min-h-[calc(100vh-140px)] flex flex-col lg:flex-row">
      {/* 240px Sidebar Navigation */}
      <aside className="w-full lg:w-60 shrink-0 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#0b0d14] p-4 space-y-6">
        <div className="px-2">
          <div className="text-xs font-medium text-indigo-400">Admin Console</div>
          <div className="text-xs text-zinc-400 truncate mt-0.5">{user.email}</div>
        </div>

        <nav aria-label="Admin Sections" className="flex lg:flex-col gap-1 overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-indigo-600 text-white'
                    : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="hidden lg:block border-t border-white/10 pt-4">
          <button
            type="button"
            onClick={() => void logout().then(() => onNavigate('/'))}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-zinc-400 hover:bg-white/5 hover:text-white"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Viewport */}
      <div className="flex-1 min-w-0">
        <div className="border-b border-white/10 bg-[#0a0b10] px-6 py-4 flex items-center justify-between gap-4">
          <div className="text-xs text-zinc-400">
            Admin <span className="mx-1.5">/</span>{' '}
            <span className="text-white font-semibold">{activeLabel}</span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="rounded-lg border border-white/15 bg-zinc-900 hover:bg-zinc-800 px-3.5 py-1.5 text-xs font-semibold text-white whitespace-nowrap shrink-0"
          >
            View Live Storefront
          </button>
        </div>

        <div className="p-6 lg:p-8 max-w-6xl">
          {activeTab === 'overview' && <AdminOverview onSelectTab={setActiveTab} />}
          {activeTab === 'products' && <AdminProducts />}
          {activeTab === 'orders' && <AdminOrders />}
          {activeTab === 'payments' && <AdminPayments />}
          {activeTab === 'users' && <AdminUsers />}
          {activeTab === 'coupons' && <AdminCoupons />}
          {activeTab === 'settings' && <AdminSettings />}
        </div>
      </div>
    </div>
  );
}
