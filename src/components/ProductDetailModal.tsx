import { useState } from 'react';
import { Minus, Plus, ShieldCheck, ShoppingBag, X } from 'lucide-react';
import { SafeImage } from './SafeImage';
import { calcDiscountPercent, formatBDT, formatRobux } from '../utils/commerce';
import type { Product } from '../types/store';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
}

export function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  const [quantity, setQuantity] = useState(1);

  if (!product) return null;

  const discountPct = calcDiscountPercent(product.originalPrice, product.discountPrice);
  const isOutOfStock = product.stockStatus === 'out_of_stock' || product.stockCount <= 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-detail-title"
    >
      <div className="relative w-full max-w-3xl rounded-2xl border border-white/10 bg-[#0d0f17] overflow-hidden shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute right-4 top-4 z-10 rounded-lg border border-white/10 bg-zinc-900/90 p-2 text-zinc-300 hover:text-white hover:bg-zinc-800"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 items-stretch">
          <div className="bg-[#08090d] aspect-[4/3] md:aspect-auto">
            <SafeImage
              src={product.imageUrl}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </div>

          {/* Contiguous Purchase Module */}
          <div className="p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                <span className="font-medium text-indigo-300">{formatRobux(product.robuxAmount)}</span>
                <span aria-hidden="true">·</span>
                <span>{product.category}</span>
                <span aria-hidden="true">·</span>
                <span className={isOutOfStock ? 'text-rose-400' : 'text-emerald-400'}>
                  {isOutOfStock ? 'Out of Stock' : `${product.stockCount} available`}
                </span>
              </div>

              <h2 id="product-detail-title" className="font-display text-2xl font-bold text-white">
                {product.name}
              </h2>

              <div className="flex items-baseline gap-3">
                <span className="font-mono-num text-3xl font-bold text-white">
                  {formatBDT(product.discountPrice)}
                </span>
                {discountPct > 0 ? (
                  <>
                    <span className="font-mono-num text-sm text-zinc-500 line-through">
                      {formatBDT(product.originalPrice)}
                    </span>
                    <span className="text-xs font-semibold text-emerald-400">
                      Save {discountPct}%
                    </span>
                  </>
                ) : null}
              </div>

              <p className="text-sm text-zinc-300 leading-relaxed">{product.description}</p>

              <div className="flex items-center gap-2 text-xs text-zinc-400 pt-1">
                <ShieldCheck className="w-4 h-4 text-indigo-400 shrink-0" />
                <span>No Roblox password required · Delivered directly via username</span>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-white/10">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-zinc-300">Quantity</span>
                <div className="inline-flex items-center rounded-lg border border-white/10 bg-zinc-900">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-2 text-zinc-300 hover:text-white"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="font-mono-num w-10 text-center text-sm font-semibold text-white">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQuantity((q) => Math.min(50, q + 1))}
                    className="p-2 text-zinc-300 hover:text-white"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <button
                type="button"
                disabled={isOutOfStock}
                onClick={() => {
                  onAddToCart(product, quantity);
                  onClose();
                }}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-40 py-3 px-5 text-sm font-semibold text-white transition-all"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>
                  {isOutOfStock
                    ? 'Currently Out of Stock'
                    : `Add ${formatRobux(product.robuxAmount * quantity)} · ${formatBDT(
                        product.discountPrice * quantity
                      )}`}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
