import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useStore } from '../../contexts/StoreContext';
import { formatBDT } from '../../utils/commerce';
import type { UserProfile, UserRole } from '../../types/store';

export function AdminUsers() {
  const { user: currentUser } = useAuth();
  const { users, orders, updateUserAdminControls } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [inspectingUser, setInspectingUser] = useState<UserProfile | null>(null);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter(
      (u) =>
        !q ||
        u.displayName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.robloxUsername || '').toLowerCase().includes(q)
    );
  }, [users, searchQuery]);

  const userOrdersMap = useMemo(() => {
    const map = new Map<string, { count: number; total: number }>();
    for (const o of orders) {
      const prev = map.get(o.userId) || { count: 0, total: 0 };
      map.set(o.userId, {
        count: prev.count + 1,
        total:
          o.status !== 'Cancelled' && o.status !== 'Refunded'
            ? prev.total + o.totalAmount
            : prev.total,
      });
    }
    return map;
  }, [orders]);

  const inspectedOrders = inspectingUser
    ? orders.filter((o) => o.userId === inspectingUser.uid)
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-white">User Management</h2>
        <p className="text-xs text-zinc-400">
          Search customer profiles, inspect user order history, toggle block status, and assign roles.
        </p>
      </div>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          aria-label="Search users"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by name, email, or Roblox username..."
          className="w-full rounded-lg border border-white/10 bg-[#10121b] pl-9 pr-3 py-2 text-xs text-white"
        />
      </div>

      {inspectingUser ? (
        <div className="rounded-xl border border-indigo-500/30 bg-[#10121b] p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div>
              <h3 className="font-display text-base font-bold text-white">
                {inspectingUser.displayName} ({inspectingUser.email})
              </h3>
              <p className="text-xs text-zinc-400">
                Roblox: {inspectingUser.robloxUsername || 'Not set'} · Phone:{' '}
                {inspectingUser.phone || 'Not set'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setInspectingUser(null)}
              className="text-xs text-zinc-400 hover:text-white"
            >
              Close
            </button>
          </div>
          {inspectedOrders.length === 0 ? (
            <p className="text-xs text-zinc-400">No orders placed by this user yet.</p>
          ) : (
            <div className="space-y-2 text-xs">
              {inspectedOrders.map((o) => (
                <div
                  key={o.id}
                  className="flex justify-between rounded-lg border border-white/10 bg-zinc-950/60 px-3.5 py-2"
                >
                  <span className="font-mono-num text-white">{o.orderNumber}</span>
                  <span className="text-zinc-300">@{o.robloxUsername}</span>
                  <span className="text-indigo-300">{o.status}</span>
                  <span className="font-mono-num text-white">{formatBDT(o.totalAmount)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}

      <div className="rounded-xl border border-white/10 bg-[#10121b] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 bg-zinc-950/60 text-zinc-400">
              <tr>
                <th className="px-4 py-3 font-medium">User</th>
                <th className="px-4 py-3 font-medium">Roblox</th>
                <th className="px-4 py-3 font-medium text-right">Orders</th>
                <th className="px-4 py-3 font-medium text-right">Total Spend</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Access</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredUsers.map((u) => {
                const stats = userOrdersMap.get(u.uid) || { count: 0, total: 0 };
                const isSelf = currentUser?.uid === u.uid;
                return (
                  <tr key={u.uid} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-white">{u.displayName}</div>
                      <div className="text-zinc-400">{u.email}</div>
                    </td>
                    <td className="px-4 py-3 text-zinc-300">{u.robloxUsername || '—'}</td>
                    <td className="px-4 py-3 font-mono-num text-right text-zinc-200">
                      {stats.count}
                    </td>
                    <td className="px-4 py-3 font-mono-num text-right text-white">
                      {formatBDT(stats.total)}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        aria-label={`Role for ${u.email}`}
                        disabled={isSelf}
                        value={u.role}
                        onChange={(e) =>
                          void updateUserAdminControls(u.uid, {
                            role: e.target.value as UserRole,
                          })
                        }
                        className="rounded border border-white/10 bg-zinc-900 px-2 py-1 text-xs text-white disabled:opacity-50"
                      >
                        <option value="customer">Customer</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`font-semibold ${
                          u.isBlocked ? 'text-rose-400' : 'text-emerald-400'
                        }`}
                      >
                        {u.isBlocked ? 'Blocked' : 'Active'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setInspectingUser(u)}
                          className="rounded border border-white/15 bg-zinc-900 hover:bg-zinc-800 px-2.5 py-1 text-xs text-zinc-200"
                        >
                          History
                        </button>
                        <button
                          type="button"
                          disabled={isSelf}
                          onClick={() =>
                            void updateUserAdminControls(u.uid, { isBlocked: !u.isBlocked })
                          }
                          className={`rounded px-2.5 py-1 text-xs font-semibold disabled:opacity-40 ${
                            u.isBlocked
                              ? 'bg-emerald-600/20 text-emerald-300'
                              : 'bg-rose-600/20 text-rose-300'
                          }`}
                        >
                          {u.isBlocked ? 'Unblock' : 'Block'}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
