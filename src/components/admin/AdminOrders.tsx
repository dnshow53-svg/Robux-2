import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useStore } from '../../contexts/StoreContext';
import { formatBDT, formatRobux } from '../../utils/commerce';
import type { Order, OrderStatus } from '../../types/store';

const STATUS_OPTIONS: OrderStatus[] = [
  'Pending',
  'Paid',
  'Processing',
  'Completed',
  'Cancelled',
  'Refunded',
];

export function AdminOrders() {
  const { orders, updateOrderAdmin } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | OrderStatus>('All');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [nextStatus, setNextStatus] = useState<OrderStatus>('Processing');
  const [adminNotes, setAdminNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((o) => {
      const matchStatus = statusFilter === 'All' || o.status === statusFilter;
      const matchQuery =
        !q ||
        o.orderNumber.toLowerCase().includes(q) ||
        o.robloxUsername.toLowerCase().includes(q) ||
        o.userEmail.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [orders, searchQuery, statusFilter]);

  const openInspector = (order: Order) => {
    setSelectedOrder(order);
    setNextStatus(order.status);
    setAdminNotes(order.adminNotes || '');
  };

  const handleSaveOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setSaving(true);
    try {
      await updateOrderAdmin(selectedOrder.id, nextStatus, adminNotes);
      setSelectedOrder(null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-white">Order Management</h2>
        <p className="text-xs text-zinc-400">
          Review customer Roblox usernames, filter orders by fulfillment status, and post admin notes.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            aria-label="Search orders"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Order ID, Roblox username, or email..."
            className="w-full rounded-lg border border-white/10 bg-[#10121b] pl-9 pr-3 py-2 text-xs text-white"
          />
        </div>
        <select
          aria-label="Filter orders by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'All' | OrderStatus)}
          className="rounded-lg border border-white/10 bg-[#10121b] px-3 py-2 text-xs text-white"
        >
          <option value="All">All Statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {selectedOrder ? (
        <form
          onSubmit={handleSaveOrder}
          className="rounded-xl border border-indigo-500/30 bg-[#10121b] p-5 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div>
              <h3 className="font-mono-num text-sm font-bold text-white">
                {selectedOrder.orderNumber} · @{selectedOrder.robloxUsername}
              </h3>
              <p className="text-xs text-zinc-400">
                {selectedOrder.userEmail} · {selectedOrder.paymentMethod} ({selectedOrder.paymentStatus})
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedOrder(null)}
              className="text-xs text-zinc-400 hover:text-white"
            >
              Close
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {selectedOrder.items.map((item, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-white/10 bg-zinc-950/60 px-3 py-2 flex justify-between"
              >
                <span>
                  {item.name} × {item.quantity} ({formatRobux(item.robuxAmount * item.quantity)})
                </span>
                <span className="font-mono-num font-semibold text-white">
                  {formatBDT(item.unitPrice * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="admin-order-status" className="block text-xs font-medium text-zinc-300 mb-1">
                Order Status
              </label>
              <select
                id="admin-order-status"
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value as OrderStatus)}
                className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white"
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="admin-order-notes" className="block text-xs font-medium text-zinc-300 mb-1">
                Admin Notes (Visible to Customer)
              </label>
              <input
                id="admin-order-notes"
                type="text"
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="e.g. Delivered via Gamepass ID #..."
                className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white"
              />
            </div>
          </div>

          <div className="flex flex-wrap justify-between items-center gap-3 pt-2">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void updateOrderAdmin(selectedOrder.id, 'Paid', adminNotes || 'Order approved').then(() => setSelectedOrder(null))}
                className="rounded-lg border border-emerald-500/30 bg-emerald-950/30 px-3 py-1.5 text-xs font-semibold text-emerald-300"
              >
                Approve (Paid)
              </button>
              <button
                type="button"
                onClick={() => void updateOrderAdmin(selectedOrder.id, 'Processing', adminNotes).then(() => setSelectedOrder(null))}
                className="rounded-lg border border-indigo-500/30 bg-indigo-950/30 px-3 py-1.5 text-xs font-semibold text-indigo-300"
              >
                Mark Processing
              </button>
              <button
                type="button"
                onClick={() => void updateOrderAdmin(selectedOrder.id, 'Completed', adminNotes || 'Robux delivered').then(() => setSelectedOrder(null))}
                className="rounded-lg border border-emerald-500/30 bg-emerald-600/20 px-3 py-1.5 text-xs font-semibold text-emerald-200"
              >
                Mark Completed
              </button>
              <button
                type="button"
                onClick={() => void updateOrderAdmin(selectedOrder.id, 'Cancelled', adminNotes || 'Cancelled by admin').then(() => setSelectedOrder(null))}
                className="rounded-lg border border-rose-500/30 bg-rose-950/30 px-3 py-1.5 text-xs font-semibold text-rose-300"
              >
                Reject / Cancel
              </button>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-xs font-semibold text-white"
            >
              {saving ? 'Updating...' : 'Save Order Update'}
            </button>
          </div>
        </form>
      ) : null}

      <div className="rounded-xl border border-white/10 bg-[#10121b] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 bg-zinc-950/60 text-zinc-400">
              <tr>
                <th className="px-4 py-3 font-medium">Order ID</th>
                <th className="px-4 py-3 font-medium">Roblox Username</th>
                <th className="px-4 py-3 font-medium">Method</th>
                <th className="px-4 py-3 font-medium">Payment</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Total</th>
                <th className="px-4 py-3 font-medium text-right">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-zinc-400">
                    No matching orders found.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-3 font-mono-num font-semibold text-white">
                      {order.orderNumber}
                    </td>
                    <td className="px-4 py-3 text-indigo-300">@{order.robloxUsername}</td>
                    <td className="px-4 py-3 text-zinc-300">{order.paymentMethod}</td>
                    <td className="px-4 py-3 text-zinc-300">{order.paymentStatus}</td>
                    <td className="px-4 py-3 font-semibold text-white">{order.status}</td>
                    <td className="px-4 py-3 font-mono-num text-right text-white">
                      {formatBDT(order.totalAmount)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => openInspector(order)}
                        className="rounded border border-white/15 bg-zinc-900 hover:bg-zinc-800 px-3 py-1.5 text-xs font-medium text-white"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
