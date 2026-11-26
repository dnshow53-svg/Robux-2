import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useStore } from '../contexts/StoreContext';
import { ProductCard } from './ProductCard';
import type { Product, ProductCategory } from '../types/store';

interface ProductsPageProps {
  onSelectProduct: (product: Product) => void;
}

type CategoryFilter = 'All' | ProductCategory;
type SortOption = 'robux-asc' | 'price-asc' | 'price-desc' | 'popular';

export function ProductsPage({ onSelectProduct }: ProductsPageProps) {
  const { products, loadingProducts, addToCart } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('All');
  const [sortBy, setSortBy] = useState<SortOption>('robux-asc');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchCat = category === 'All' || p.category === category;
      const matchQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        String(p.robuxAmount).includes(q);
      return matchCat && matchQuery;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.discountPrice - b.discountPrice;
      if (sortBy === 'price-desc') return b.discountPrice - a.discountPrice;
      if (sortBy === 'popular') return b.salesCount - a.salesCount;
      return a.robuxAmount - b.robuxAmount;
    });
  }, [products, searchQuery, category, sortBy]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-3xl font-bold text-white">All Robux Packages</h1>
        <p className="text-sm text-zinc-400">
          Browse every active Robux bundle priced in Bangladeshi Taka (BDT ৳).
        </p>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col lg:flex-row gap-4 lg:items-center justify-between border-y border-white/10 py-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            aria-label="Search Robux packages"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Robux amount or pack name..."
            className="w-full rounded-lg border border-white/10 bg-[#10121b] pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-white/10 bg-[#10121b] p-1">
            {(['All', 'Standard', 'Best Seller', 'Special Offer', 'Bulk Vault'] as CategoryFilter[]).map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    category === cat
                      ? 'bg-indigo-600 text-white'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              )
            )}
          </div>

          <select
            aria-label="Sort products"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="rounded-lg border border-white/10 bg-[#10121b] px-3 py-2 text-xs font-medium text-zinc-200 focus:border-indigo-500 focus:outline-none"
          >
            <option value="robux-asc">Robux: Low to High</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="popular">Best Selling</option>
          </select>
        </div>
      </div>

      {loadingProducts ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-96 rounded-xl border border-white/10 bg-[#10121b] animate-pulse"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-[#10121b] p-12 text-center space-y-3">
          <p className="text-base font-medium text-white">No matching Robux packs found.</p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setCategory('All');
            }}
            className="rounded-lg bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-xs font-semibold text-white"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={onSelectProduct}
              onAddToCart={(p) => addToCart(p, 1)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
