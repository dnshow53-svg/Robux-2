import { useState } from 'react';
import { Edit3, Plus, Trash2, Upload } from 'lucide-react';
import { useStore } from '../../contexts/StoreContext';
import { SafeImage } from '../SafeImage';
import {
  ELITE_PACK_IMAGE,
  PRO_PACK_IMAGE,
  STARTER_PACK_IMAGE,
} from '../../data/seedDefaults';
import { formatBDT, formatRobux } from '../../utils/commerce';
import type { Product, ProductCategory, StockStatus } from '../../types/store';

const EMPTY_FORM = {
  name: '',
  robuxAmount: 100,
  imageUrl: STARTER_PACK_IMAGE,
  originalPrice: 140,
  discountPrice: 120,
  description: '',
  stockStatus: 'in_stock' as StockStatus,
  stockCount: 100,
  category: 'Standard' as ProductCategory,
  isFeatured: true,
  isActive: true,
  salesCount: 0,
};

export function AdminProducts() {
  const { allProducts, saveProduct, deleteProduct, uploadImageAsset, seedInitialStoreData } =
    useStore();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const openNew = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
    setFeedback(null);
    setErrorMsg(null);
  };

  const openEdit = (product: Product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      robuxAmount: product.robuxAmount,
      imageUrl: product.imageUrl,
      originalPrice: product.originalPrice,
      discountPrice: product.discountPrice,
      description: product.description,
      stockStatus: product.stockStatus,
      stockCount: product.stockCount,
      category: product.category,
      isFeatured: product.isFeatured,
      isActive: product.isActive,
      salesCount: product.salesCount,
    });
    setShowForm(true);
    setFeedback(null);
    setErrorMsg(null);
  };

  const handleImageUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    setErrorMsg(null);
    try {
      const url = await uploadImageAsset(file, 'products');
      setForm((prev) => ({ ...prev, imageUrl: url }));
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? `${err.message} You can also select a preset image or paste an image URL.`
          : 'Upload failed.'
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    setFeedback(null);
    try {
      await saveProduct(form, editingId || undefined);
      setFeedback(editingId ? 'Product changes saved to Firestore.' : 'New product published.');
      setShowForm(false);
      setEditingId(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed saving product.');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickToggle = async (
    product: Product,
    field: 'isActive' | 'isFeatured'
  ) => {
    await saveProduct(
      {
        ...product,
        [field]: !product[field],
      },
      product.id
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-white">Product Management</h2>
          <p className="text-xs text-zinc-400">
            Add, edit, price, upload images, or toggle visibility. Updates sync live to the storefront.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => void seedInitialStoreData().then(() => setFeedback('Default catalog synced.'))}
            className="rounded-lg border border-white/15 bg-zinc-900 hover:bg-zinc-800 px-3.5 py-2 text-xs font-medium text-zinc-200"
          >
            Seed Default Packs
          </button>
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-xs font-semibold text-white"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Product</span>
          </button>
        </div>
      </div>

      {feedback ? (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-950/30 px-4 py-2.5 text-xs text-emerald-300">
          {feedback}
        </div>
      ) : null}
      {errorMsg ? (
        <div className="rounded-lg border border-rose-500/30 bg-rose-950/30 px-4 py-2.5 text-xs text-rose-300">
          {errorMsg}
        </div>
      ) : null}

      {/* Add / Edit Product Form */}
      {showForm ? (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-indigo-500/30 bg-[#10121b] p-6 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="font-display text-lg font-semibold text-white">
              {editingId ? `Edit Product: ${form.name}` : 'Create New Robux Pack'}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-xs text-zinc-400 hover:text-white"
            >
              Close
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="prod-name" className="block text-xs font-medium text-zinc-300 mb-1">
                Product Name
              </label>
              <input
                id="prod-name"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. 200 Robux"
                className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white"
              />
            </div>

            <div>
              <label htmlFor="prod-robux" className="block text-xs font-medium text-zinc-300 mb-1">
                Robux Amount
              </label>
              <input
                id="prod-robux"
                type="number"
                required
                min={1}
                value={form.robuxAmount}
                onChange={(e) => setForm({ ...form, robuxAmount: Number(e.target.value) })}
                className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white font-mono-num"
              />
            </div>

            <div>
              <label htmlFor="prod-cat" className="block text-xs font-medium text-zinc-300 mb-1">
                Category
              </label>
              <select
                id="prod-cat"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as ProductCategory })}
                className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white"
              >
                <option value="Standard">Standard</option>
                <option value="Best Seller">Best Seller</option>
                <option value="Special Offer">Special Offer</option>
                <option value="Bulk Vault">Bulk Vault</option>
              </select>
            </div>

            <div>
              <label htmlFor="prod-orig" className="block text-xs font-medium text-zinc-300 mb-1">
                Original Price (BDT ৳)
              </label>
              <input
                id="prod-orig"
                type="number"
                required
                min={1}
                value={form.originalPrice}
                onChange={(e) => setForm({ ...form, originalPrice: Number(e.target.value) })}
                className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white font-mono-num"
              />
            </div>

            <div>
              <label htmlFor="prod-disc" className="block text-xs font-medium text-zinc-300 mb-1">
                Discount / Selling Price (BDT ৳)
              </label>
              <input
                id="prod-disc"
                type="number"
                required
                min={1}
                value={form.discountPrice}
                onChange={(e) => setForm({ ...form, discountPrice: Number(e.target.value) })}
                className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white font-mono-num"
              />
            </div>

            <div>
              <label htmlFor="prod-stock" className="block text-xs font-medium text-zinc-300 mb-1">
                Stock Count &amp; Status
              </label>
              <div className="flex gap-2">
                <input
                  id="prod-stock"
                  type="number"
                  required
                  min={0}
                  value={form.stockCount}
                  onChange={(e) => setForm({ ...form, stockCount: Number(e.target.value) })}
                  className="w-24 rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white font-mono-num"
                />
                <select
                  aria-label="Stock Status"
                  value={form.stockStatus}
                  onChange={(e) => setForm({ ...form, stockStatus: e.target.value as StockStatus })}
                  className="flex-1 rounded-lg border border-white/10 bg-zinc-900 px-2.5 py-2 text-xs text-white"
                >
                  <option value="in_stock">In Stock</option>
                  <option value="low_stock">Low Stock</option>
                  <option value="out_of_stock">Out of Stock</option>
                </select>
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="prod-desc" className="block text-xs font-medium text-zinc-300 mb-1">
              Product Description
            </label>
            <textarea
              id="prod-desc"
              rows={2}
              required
              minLength={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-zinc-300">
              Product Image (Upload to Firebase Storage, choose preset, or paste URL)
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-zinc-900 hover:bg-zinc-800 px-3 py-2 text-xs text-zinc-200 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => void handleImageUpload(e.target.files?.[0])}
                />
              </label>
              <button
                type="button"
                onClick={() => setForm({ ...form, imageUrl: STARTER_PACK_IMAGE })}
                className="rounded-lg border border-white/10 bg-zinc-900 px-2.5 py-2 text-xs text-zinc-300 hover:text-white"
              >
                Starter Art
              </button>
              <button
                type="button"
                onClick={() => setForm({ ...form, imageUrl: PRO_PACK_IMAGE })}
                className="rounded-lg border border-white/10 bg-zinc-900 px-2.5 py-2 text-xs text-zinc-300 hover:text-white"
              >
                Pro Crate Art
              </button>
              <button
                type="button"
                onClick={() => setForm({ ...form, imageUrl: ELITE_PACK_IMAGE })}
                className="rounded-lg border border-white/10 bg-zinc-900 px-2.5 py-2 text-xs text-zinc-300 hover:text-white"
              >
                Elite Chest Art
              </button>
              <input
                type="text"
                required
                aria-label="Product Image URL"
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                className="flex-1 min-w-[200px] rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-xs text-white"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <label className="inline-flex items-center gap-2 text-xs text-zinc-200 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                className="rounded border-zinc-700 bg-zinc-900 text-indigo-600"
              />
              <span>Active (Visible on Storefront)</span>
            </label>
            <label className="inline-flex items-center gap-2 text-xs text-zinc-200 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                className="rounded border-zinc-700 bg-zinc-900 text-indigo-600"
              />
              <span>Featured on Homepage</span>
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg border border-white/10 bg-zinc-900 px-4 py-2 text-xs font-medium text-zinc-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 px-5 py-2 text-xs font-semibold text-white"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      ) : null}

      {/* Products Table */}
      <div className="rounded-xl border border-white/10 bg-[#10121b] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 bg-zinc-950/60 text-zinc-400">
              <tr>
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">Robux</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium text-right">Original</th>
                <th className="px-4 py-3 font-medium text-right">Selling</th>
                <th className="px-4 py-3 font-medium text-right">Stock</th>
                <th className="px-4 py-3 font-medium">Visibility</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {allProducts.map((p) => (
                <tr key={p.id} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <SafeImage
                        src={p.imageUrl}
                        alt={p.name}
                        className="h-10 w-12 rounded object-cover shrink-0"
                      />
                      <div>
                        <div className="font-semibold text-white">{p.name}</div>
                        <div className="text-zinc-500 line-clamp-1 max-w-[200px]">
                          {p.description}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono-num text-indigo-300">
                    {formatRobux(p.robuxAmount)}
                  </td>
                  <td className="px-4 py-3 text-zinc-300">{p.category}</td>
                  <td className="px-4 py-3 font-mono-num text-right text-zinc-400">
                    {formatBDT(p.originalPrice)}
                  </td>
                  <td className="px-4 py-3 font-mono-num text-right font-bold text-white">
                    {formatBDT(p.discountPrice)}
                  </td>
                  <td className="px-4 py-3 font-mono-num text-right text-zinc-300">
                    {p.stockCount}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleQuickToggle(p, 'isActive')}
                        className={`rounded px-2 py-1 text-[11px] font-semibold ${
                          p.isActive
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-zinc-800 text-zinc-400'
                        }`}
                      >
                        {p.isActive ? 'Enabled' : 'Disabled'}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleQuickToggle(p, 'isFeatured')}
                        className={`rounded px-2 py-1 text-[11px] font-semibold ${
                          p.isFeatured
                            ? 'bg-indigo-500/20 text-indigo-300'
                            : 'bg-zinc-800 text-zinc-500'
                        }`}
                      >
                        {p.isFeatured ? 'Featured' : 'Standard'}
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        aria-label={`Edit ${p.name}`}
                        onClick={() => openEdit(p)}
                        className="rounded border border-white/10 bg-zinc-900 hover:bg-zinc-800 p-1.5 text-zinc-200"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${p.name}`}
                        onClick={() => void deleteProduct(p.id)}
                        className="rounded border border-white/10 bg-zinc-900 hover:bg-rose-950/60 p-1.5 text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
