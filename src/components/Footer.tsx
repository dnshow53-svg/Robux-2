import { useStore } from '../contexts/StoreContext';
import type { AppRoute } from './Navbar';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const { settings } = useStore();

  return (
    <footer className="border-t border-white/10 bg-[#06070a] text-zinc-400">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-2 space-y-3">
            <div className="font-display text-lg font-bold text-white">{settings.siteName}</div>
            <p className="text-sm leading-relaxed text-zinc-400 max-w-md">
              {settings.footerText}
            </p>
            <div className="text-xs text-zinc-500">
              Accepted Payments: bKash · Nagad · Rocket (BDT ৳)
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-white">Store Links</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href="/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/');
                  }}
                  className="hover:text-white transition-colors"
                >
                  Home
                </a>
              </li>
              <li>
                <a
                  href="/products"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/products');
                  }}
                  className="hover:text-white transition-colors"
                >
                  All Robux Packs
                </a>
              </li>
              <li>
                <a
                  href="/orders"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/orders');
                  }}
                  className="hover:text-white transition-colors"
                >
                  Track My Orders
                </a>
              </li>
              <li>
                <a
                  href="/contact"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/contact');
                  }}
                  className="hover:text-white transition-colors"
                >
                  Contact Support
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-white">Connect & Admin</h3>
            <ul className="space-y-2 text-sm">
              {settings.socialFacebook ? (
                <li>
                  <a
                    href={settings.socialFacebook}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    Facebook Page
                  </a>
                </li>
              ) : null}
              {settings.socialDiscord ? (
                <li>
                  <a
                    href={settings.socialDiscord}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    Discord Community
                  </a>
                </li>
              ) : null}
              {settings.socialYoutube ? (
                <li>
                  <a
                    href={settings.socialYoutube}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    YouTube Channel
                  </a>
                </li>
              ) : null}
              <li>
                <a
                  href="/admin"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/admin');
                  }}
                  className="text-indigo-400 hover:text-indigo-300 transition-colors"
                >
                  Admin Portal
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <span>
            © {new Date().getFullYear()} {settings.siteName}. All rights reserved.
          </span>
          <span>Serving Bangladesh Gamers · Support: {settings.contactEmail || 'support@robuxbd.store'}</span>
        </div>
      </div>
    </footer>
  );
}
