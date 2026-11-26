import { ShoppingCart } from 'lucide-react';
import { SafeImage } from './SafeImage';
import { calcDiscountPercent, formatBDT, formatRobux } from '../utils/commerce';
import type { Product } from '../types/store';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

export function ProductCard({ product, onSelect, onAddToCart }: ProductCardProps) {
  const discountPct = calcDiscountPercent(product.originalPrice, product.discountPrice);
  const isOutOfStock = product.stockStatus === 'out_of_stock' || product.stockCount <= 0;
  const stockLabel =
    isOutOfStock
      ? 'Out of Stock'
      : product.stockStatus === 'low_stock'
      ? 'Low Stock'
      : 'In Stock';

  return (
    <article
      className="group flex flex-col rounded-xl border border-white/10 bg-[#10121b] overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 hover:border-indigo-500/40"
      data-testid={`product-card-${product.id}`}
    >
      <button
        type="button"
        onClick={() => onSelect(product)}
        aria-label={`View details for ${product.name}`}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#0c0e15] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
      >
        <SafeImage
          src={product.imageUrl}
          alt={product.name}
          fallbackLabel={formatRobux(product.robuxAmount)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </button>

      <div className="flex flex-1 flex-col p-5 space-y-3">
        {/* Zero-pill clean unboxed metadata */}
        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <span className="font-medium text-indigo-300">{formatRobux(product.robuxAmount)}</span>
          <span aria-hidden="true">·</span>
          <span>{product.category}</span>
          <span aria-hidden="true">·</span>
          <span className={isOutOfStock ? 'text-rose-400' : 'text-emerald-400'}>{stockLabel}</span>
        </div>

        <div>
          <button
            type="button"
            onClick={() => onSelect(product)}
            className="text-left font-display text-lg font-semibold text-white hover:text-indigo-300 transition-colors"
          >
            {product.name}
          </button>
          <p className="mt-1 text-sm text-zinc-400 line-clamp-2">{product.description}</p>
        </div>

        <div className="mt-auto pt-3 border-t border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-2">
            <span className="font-mono-num text-xl font-bold text-white">
              {formatBDT(product.discountPrice)}
            </span>
            {discountPct > 0 ? (
              <span className="font-mono-num text-xs text-zinc-400 line-through">
                {formatBDT(product.originalPrice)}
              </span>
            ) : null}
          </div>

          <button
            type="button"
            disabled={isOutOfStock}
            onClick={() => onAddToCart(product)}
            aria-label={`Add ${product.name} to cart`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-40 disabled:cursor-not-allowed px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>{isOutOfStock ? 'Sold Out' : 'Add to Cart'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
