import { useState } from 'react';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { useStore } from '../../contexts/StoreContext';
import { formatBDT } from '../../utils/commerce';
import type { Coupon } from '../../types/store';

const EMPTY_COUPON = {
  code: '',
  discountPercent: 10,
  maxDiscount: 150,
  minOrderAmount: 200,
  expiresAt: '2027-12-31',
  isActive: true,
  usageCount: 0,
};

export function AdminCoupons() {
  const { coupons, saveCoupon, deleteCoupon } = useStore();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_COUPON);
  const [saving, setSaving] = useState(false);

  const openNew = () => {
    setEditingId(null);
    setForm(EMPTY_COUPON);
    setShowForm(true);
  };

  const openEdit = (c: Coupon) => {
    setEditingId(c.id);
    setForm({
      code: c.code,
      discountPercent: c.discountPercent,
      maxDiscount: c.maxDiscount ?? 0,
      minOrderAmount: c.minOrderAmount,
      expiresAt: c.expiresAt,
      isActive: c.isActive,
      usageCount: c.usageCount,
    });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveCoupon(form, editingId || undefined);
      setShowForm(false);
      setEditingId(null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-white">Coupon Management</h2>
          <p className="text-xs text-zinc-400">
            Create, edit, enable/disable, or expire promotional discount codes.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-xs font-semibold text-white"
        >
          <Plus className="w-4 h-4" />
          <span>Create Coupon</span>
        </button>
      </div>

      {showForm ? (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-indigo-500/30 bg-[#10121b] p-5 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <label htmlFor="coupon-code" className="block text-xs font-medium text-zinc-300 mb-1">
                Code
              </label>
              <input
                id="coupon-code"
                type="text"
                required
                disabled={Boolean(editingId)}
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                placeholder="EID20"
                className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white font-mono-num disabled:opacity-60"
              />
            </div>

            <div>
              <label htmlFor="coupon-pct" className="block text-xs font-medium text-zinc-300 mb-1">
                Discount %
              </label>
              <input
                id="coupon-pct"
                type="number"
                required
                min={1}
                max={90}
                value={form.discountPercent}
                onChange={(e) => setForm({ ...form, discountPercent: Number(e.target.value) })}
                className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white font-mono-num"
              />
            </div>

            <div>
              <label htmlFor="coupon-max" className="block text-xs font-medium text-zinc-300 mb-1">
                Max Discount (৳)
              </label>
              <input
                id="coupon-max"
                type="number"
                min={0}
                value={form.maxDiscount}
                onChange={(e) => setForm({ ...form, maxDiscount: Number(e.target.value) })}
                className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white font-mono-num"
              />
            </div>

            <div>
              <label htmlFor="coupon-min" className="block text-xs font-medium text-zinc-300 mb-1">
                Min Order (৳)
              </label>
              <input
                id="coupon-min"
                type="number"
                min={0}
                value={form.minOrderAmount}
                onChange={(e) => setForm({ ...form, minOrderAmount: Number(e.target.value) })}
                className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white font-mono-num"
              />
            </div>

            <div>
              <label htmlFor="coupon-exp" className="block text-xs font-medium text-zinc-300 mb-1">
                Expiry Date
              </label>
              <input
                id="coupon-exp"
                type="date"
                required
                value={form.expiresAt}
                onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
                className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white font-mono-num"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <label className="inline-flex items-center gap-2 text-xs text-zinc-200 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                className="rounded border-zinc-700 bg-zinc-900 text-indigo-600"
              />
              <span>Coupon Active</span>
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-lg border border-white/10 bg-zinc-900 px-4 py-2 text-xs text-zinc-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-xs font-semibold text-white"
              >
                {saving ? 'Saving...' : 'Save Coupon'}
              </button>
            </div>
          </div>
        </form>
      ) : null}

      <div className="rounded-xl border border-white/10 bg-[#10121b] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 bg-zinc-950/60 text-zinc-400">
              <tr>
                <th className="px-4 py-3 font-medium">Code</th>
                <th className="px-4 py-3 font-medium text-right">Discount</th>
                <th className="px-4 py-3 font-medium text-right">Min Order</th>
                <th className="px-4 py-3 font-medium">Expiry</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {coupons.map((c) => (
                <tr key={c.id} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3 font-mono-num font-bold text-indigo-300">{c.code}</td>
                  <td className="px-4 py-3 font-mono-num text-right text-white">
                    {c.discountPercent}%
                  </td>
                  <td className="px-4 py-3 font-mono-num text-right text-zinc-300">
                    {formatBDT(c.minOrderAmount)}
                  </td>
                  <td className="px-4 py-3 font-mono-num text-zinc-300">{c.expiresAt}</td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => void saveCoupon({ ...c, isActive: !c.isActive }, c.id)}
                      className={`rounded px-2 py-1 text-[11px] font-semibold ${
                        c.isActive
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-zinc-800 text-zinc-400'
                      }`}
                    >
                      {c.isActive ? 'Enabled' : 'Disabled'}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-2">
                      <button
                        type="button"
                        aria-label={`Edit coupon ${c.code}`}
                        onClick={() => openEdit(c)}
                        className="rounded border border-white/10 bg-zinc-900 p-1.5 text-zinc-200"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete coupon ${c.code}`}
                        onClick={() => void deleteCoupon(c.id)}
                        className="rounded border border-white/10 bg-zinc-900 p-1.5 text-rose-400"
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
