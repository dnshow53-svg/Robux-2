import { useState } from 'react';
import { ArrowRight, ChevronDown, ShieldCheck, Star } from 'lucide-react';
import { useStore } from '../contexts/StoreContext';
import { ProductCard } from './ProductCard';
import { SafeImage } from './SafeImage';
import type { Product } from '../types/store';
import type { AppRoute } from './Navbar';

interface HomePageProps {
  onNavigate: (route: AppRoute) => void;
  onSelectProduct: (product: Product) => void;
}

type ShowcaseTab = 'Featured' | 'Best Seller' | 'Special Offer' | 'Bulk Vault';

export function HomePage({ onNavigate, onSelectProduct }: HomePageProps) {
  const { settings, products, loadingProducts, addToCart } = useStore();
  const [activeTab, setActiveTab] = useState<ShowcaseTab>('Featured');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const featuredList = products.filter((p) => p.isFeatured);
  const filteredShowcase =
    activeTab === 'Featured'
      ? featuredList.length > 0
        ? featuredList
        : products.slice(0, 6)
      : products.filter((p) => p.category === activeTab);

  return (
    <div className="space-y-20 pb-20">
      {/* 1. Asymmetric 2-Column Storefront Hero */}
      <section className="border-b border-white/10 bg-gradient-to-b from-[#0d101c] via-[#090b12] to-[#08090d]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <div className="flex items-center gap-2 text-xs font-medium text-indigo-300">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Verified Bangladesh Robux Store · BDT (৳) Pricing</span>
              </div>

              <h1
                className="font-display font-bold tracking-tight text-white leading-[1.08]"
                style={{
                  fontSize: 'clamp(2.25rem, 4vw, 3.6rem)',
                  textWrap: 'balance',
                }}
              >
                {settings.heroTitle}
              </h1>

              <p className="text-base sm:text-lg text-zinc-300 leading-relaxed max-w-xl">
                {settings.heroSubtitle}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('/products')}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 px-6 py-3.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-all duration-150"
                >
                  <span>{settings.heroCtaText}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/orders')}
                  className="inline-flex items-center rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 px-6 py-3.5 text-sm font-semibold text-zinc-100 whitespace-nowrap shrink-0 transition-colors"
                >
                  Track My Orders
                </button>
              </div>

              <div className="grid grid-cols-3 gap-3 sm:gap-6 border-t border-white/10 pt-6 max-w-xl">
                <div>
                  <div className="font-mono-num text-[15px] sm:text-xl font-bold text-white whitespace-nowrap">5–15 min</div>
                  <div className="text-[11px] sm:text-xs text-zinc-400">Payment Check</div>
                </div>
                <div>
                  <div className="font-display text-[15px] sm:text-xl font-bold text-white whitespace-nowrap">bKash / Nagad</div>
                  <div className="text-[11px] sm:text-xs text-zinc-400">&amp; Rocket Ready</div>
                </div>
                <div>
                  <div className="font-display text-[15px] sm:text-xl font-bold text-white whitespace-nowrap">No Password</div>
                  <div className="text-[11px] sm:text-xs text-zinc-400">Username Only</div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[300px] lg:min-h-[440px] rounded-2xl border border-white/10 overflow-hidden bg-[#0c0e15]">
                <SafeImage
                  src={settings.heroBannerUrl}
                  alt={`${settings.siteName} Featured Vault`}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured, Best Selling & Special Offer Robux Packs */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div className="space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Robux Packages in BDT
            </h2>
            <p className="text-sm text-zinc-400">
              Transparent Bangladeshi Taka (BDT ৳) bundles. Select any pack for details or instant checkout.
            </p>
          </div>

          <div
            className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-white/10 bg-[#10121b] p-1"
            role="tablist"
            aria-label="Filter Robux collections"
          >
            {(['Featured', 'Best Seller', 'Special Offer', 'Bulk Vault'] as ShowcaseTab[]).map(
              (tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab}
                  onClick={() => setActiveTab(tab)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    activeTab === tab
                      ? 'bg-indigo-600 text-white'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {tab === 'Featured' ? 'Featured Packs' : tab === 'Best Seller' ? 'Best Sellers' : tab === 'Special Offer' ? 'Special Offers' : 'Bulk Vault'}
                </button>
              )
            )}
          </div>
        </div>

        {loadingProducts ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-96 rounded-xl border border-white/10 bg-[#10121b] animate-pulse"
              />
            ))}
          </div>
        ) : filteredShowcase.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-[#10121b] p-12 text-center space-y-3">
            <p className="text-base font-medium text-white">
              No packs found in this category right now.
            </p>
            <button
              type="button"
              onClick={() => setActiveTab('Featured')}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
            >
              Show Featured Packs
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredShowcase.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelect={onSelectProduct}
                onAddToCart={(p) => addToCart(p, 1)}
              />
            ))}
          </div>
        )}

        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={() => onNavigate('/products')}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 px-6 py-3 text-sm font-semibold text-white transition-colors"
          >
            <span>Explore All Robux Packages</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* 3. Customer Reviews & FAQ */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Verified Reviews */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl font-bold text-white">
              Trusted by Bangladesh Players
            </h2>
            <p className="text-sm text-zinc-400">
              Verified buyer feedback from recent bKash, Nagad, and Rocket deliveries.
            </p>
          </div>

          <div className="space-y-4">
            {settings.reviews.map((review, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-white/10 bg-[#10121b] p-5 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-semibold text-white">{review.author}</div>
                    <div className="text-xs text-zinc-400">
                      @{review.robloxHandle} · {review.verifiedPack}
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 text-amber-400" aria-label={`${review.rating} out of 5 stars`}>
                    {Array.from({ length: Math.min(5, Math.max(1, review.rating)) }).map((_, s) => (
                      <Star key={s} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-zinc-300 leading-relaxed">{review.comment}</p>
              </div>
            ))}
          </div>
        </div>

        {/* FAQ Accordion */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl font-bold text-white">
              Frequently Asked Questions
            </h2>
            <p className="text-sm text-zinc-400">
              Everything about Robux delivery safety, payment verification, and timing.
            </p>
          </div>

          <div className="space-y-3">
            {settings.faqs.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={idx}
                  className="rounded-xl border border-white/10 bg-[#10121b] overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-white hover:bg-white/[0.03]"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-zinc-400 shrink-0 transition-transform duration-150 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen ? (
                    <div className="border-t border-white/10 px-5 py-4 text-sm text-zinc-300 leading-relaxed">
                      {faq.answer}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
