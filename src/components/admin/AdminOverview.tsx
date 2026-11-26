import { useStore } from '../../contexts/StoreContext';
import { formatBDT, formatRobux } from '../../utils/commerce';

export type AdminTab =
  | 'overview'
  | 'products'
  | 'orders'
  | 'payments'
  | 'users'
  | 'coupons'
  | 'settings';

interface AdminOverviewProps {
  onSelectTab: (tab: AdminTab) => void;
}

export function AdminOverview({ onSelectTab }: AdminOverviewProps) {
  const { allProducts, orders, payments, users, isStoreInitialized, seedInitialStoreData } = useStore();

  const validOrders = orders.filter((o) => o.status !== 'Cancelled' && o.status !== 'Refunded');
  const totalRevenue = validOrders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
  const totalRobuxSold = validOrders.reduce(
    (sum, o) =>
      sum + o.items.reduce((iSum, item) => iSum + item.robuxAmount * item.quantity, 0),
    0
  );
  const pendingOrders = orders.filter((o) => o.status === 'Pending').length;
  const completedOrders = orders.filter((o) => o.status === 'Completed').length;
  const pendingPayments = payments.filter((p) => p.status === 'pending');

  const kpis = [
    { label: 'Total Revenue', value: formatBDT(totalRevenue), sub: 'Verified & active orders' },
    { label: 'Total Sales (Robux)', value: formatRobux(totalRobuxSold), sub: `${validOrders.length} active orders` },
    { label: 'Total Orders', value: String(orders.length), sub: `${pendingOrders} pending · ${completedOrders} completed` },
    { label: 'Registered Users', value: String(users.length), sub: 'Firestore user records' },
    { label: 'Total Products', value: String(allProducts.length), sub: `${allProducts.filter((p) => p.isActive).length} active on storefront` },
    { label: 'Pending Payments', value: String(pendingPayments.length), sub: 'Awaiting TrxID review' },
  ];

  return (
    <div className="space-y-8">
      {!isStoreInitialized ? (
        <div className="rounded-xl border border-indigo-500/40 bg-indigo-950/30 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-base font-bold text-white">
              Initialize Live Store Catalog
            </h2>
            <p className="text-xs text-zinc-300">
              Publish the starter Robux packs, coupons, and website settings into Firestore so live edits reflect immediately.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void seedInitialStoreData()}
            className="rounded-lg bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0"
          >
            Publish Initial Catalog
          </button>
        </div>
      ) : null}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-xl border border-white/10 bg-[#10121b] p-5 space-y-1.5"
          >
            <div className="text-xs text-zinc-400">{kpi.label}</div>
            <div className="font-mono-num text-2xl font-bold text-white">{kpi.value}</div>
            <div className="text-xs text-zinc-500">{kpi.sub}</div>
          </div>
        ))}
      </div>

      {/* Pending Payments Quick Queue */}
      <div className="rounded-xl border border-white/10 bg-[#10121b] overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <h2 className="font-display text-base font-semibold text-white">
            Payments Awaiting Verification
          </h2>
          <button
            type="button"
            onClick={() => onSelectTab('payments')}
            className="text-xs font-semibold text-indigo-400 hover:text-indigo-300"
          >
            Open Payment Queue
          </button>
        </div>

        {pendingPayments.length === 0 ? (
          <div className="p-8 text-center text-sm text-zinc-400">
            All submitted payments have been reviewed.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/10 text-zinc-400 bg-zinc-950/50">
                <tr>
                  <th className="px-5 py-3 font-medium">Order</th>
                  <th className="px-5 py-3 font-medium">Method</th>
                  <th className="px-5 py-3 font-medium">TrxID</th>
                  <th className="px-5 py-3 font-medium text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {pendingPayments.slice(0, 5).map((pay) => (
                  <tr key={pay.id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-3 font-mono-num text-white">{pay.orderNumber}</td>
                    <td className="px-5 py-3 text-zinc-300">{pay.method}</td>
                    <td className="px-5 py-3 font-mono-num text-indigo-300">{pay.transactionId}</td>
                    <td className="px-5 py-3 font-mono-num text-right text-white">
                      {formatBDT(pay.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
