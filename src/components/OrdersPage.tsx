import { useState } from 'react';
import { Bell, CheckCircle2, Clock, CreditCard, Upload, XCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useStore } from '../contexts/StoreContext';
import { formatBDT, formatRobux, validateCheckoutInput } from '../utils/commerce';
import type { Order, PaymentMethod } from '../types/store';
import type { AppRoute } from './Navbar';

interface OrdersPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function OrdersPage({ onNavigate }: OrdersPageProps) {
  const { user } = useAuth();
  const {
    orders,
    payments,
    notifications,
    settings,
    submitOrderPayment,
    cancelMyOrder,
    markNotificationRead,
    uploadImageAsset,
  } = useStore();

  const [payingOrder, setPayingOrder] = useState<Order | null>(null);
  const [payMethod, setPayMethod] = useState<PaymentMethod>('bKash');
  const [trxId, setTrxId] = useState('');
  const [senderPhone, setSenderPhone] = useState('');
  const [payAmount, setPayAmount] = useState('');
  const [screenshotUrl, setScreenshotUrl] = useState('');
  const [payError, setPayError] = useState<string | null>(null);
  const [submittingPay, setSubmittingPay] = useState(false);

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-white">Track Your Orders</h1>
        <p className="text-sm text-zinc-400">
          Sign in to view your Robux order history, live verification status, and submit bKash/Nagad/Rocket TrxID details.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('/login')}
          className="rounded-xl bg-indigo-600 hover:bg-indigo-500 px-6 py-2.5 text-sm font-semibold text-white"
        >
          Sign In to View Orders
        </button>
      </div>
    );
  }

  const myOrders = orders.filter((o) => o.userId === user.uid);
  const myPayments = payments.filter((p) => p.userId === user.uid);

  const handleOpenPayModal = (order: Order) => {
    setPayingOrder(order);
    setPayMethod(order.paymentMethod);
    setPayAmount(String(order.totalAmount));
    setTrxId('');
    setSenderPhone('');
    setScreenshotUrl('');
    setPayError(null);
  };

  const handlePaySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingOrder) return;
    setPayError(null);

    const validation = validateCheckoutInput({
      robloxUsername: payingOrder.robloxUsername,
      paymentMethod: payMethod,
      transactionId: trxId,
      senderNumber: senderPhone,
      paymentAmount: Number(payAmount),
      expectedTotal: payingOrder.totalAmount,
      submitPaymentNow: true,
    });

    if (!validation.valid) {
      const firstErr = Object.values(validation.errors)[0];
      setPayError(firstErr);
      return;
    }

    setSubmittingPay(true);
    try {
      await submitOrderPayment({
        order: payingOrder,
        method: payMethod,
        transactionId: trxId,
        senderNumber: senderPhone,
        amount: Number(payAmount),
        screenshotUrl,
      });
      setPayingOrder(null);
    } catch (err) {
      setPayError(err instanceof Error ? err.message : 'Failed to submit payment.');
    } finally {
      setSubmittingPay(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">My Orders &amp; Notifications</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Live order progress and payment verification status synced from Firestore.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('/products')}
          className="rounded-lg bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-xs font-semibold text-white self-start sm:self-auto"
        >
          Buy More Robux
        </button>
      </div>

      {/* Notifications */}
      {notifications.length > 0 ? (
        <div className="rounded-xl border border-white/10 bg-[#10121b] p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Bell className="w-4 h-4 text-indigo-400" />
            <span>Recent Account Updates</span>
          </div>
          <div className="space-y-2">
            {notifications.slice(0, 4).map((n) => (
              <div
                key={n.id}
                className={`flex items-start justify-between gap-4 rounded-lg border px-4 py-2.5 text-xs ${
                  n.isRead
                    ? 'border-white/5 bg-zinc-950/40 text-zinc-400'
                    : 'border-indigo-500/30 bg-indigo-950/20 text-zinc-200'
                }`}
              >
                <div>
                  <span className="font-semibold text-white">{n.title}: </span>
                  <span>{n.message}</span>
                </div>
                {!n.isRead ? (
                  <button
                    type="button"
                    onClick={() => void markNotificationRead(n.id)}
                    className="text-indigo-400 hover:text-indigo-300 shrink-0 font-semibold"
                  >
                    Mark Read
                  </button>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* Order History List */}
      {myOrders.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-[#10121b] p-12 text-center space-y-3">
          <p className="text-base font-medium text-white">No orders found yet.</p>
          <p className="text-sm text-zinc-400">Add a Robux pack to your cart to place your first order.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {myOrders.map((order) => {
            const linkedPayments = myPayments.filter((p) => p.orderId === order.id);
            const canSubmitPayment =
              order.status === 'Pending' &&
              (order.paymentStatus === 'unpaid' || order.paymentStatus === 'rejected');

            return (
              <article
                key={order.id}
                className="rounded-xl border border-white/10 bg-[#10121b] p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5 text-sm">
                      <span className="font-mono-num font-bold text-white">
                        {order.orderNumber}
                      </span>
                      <span aria-hidden="true" className="text-zinc-600">·</span>
                      <span className="text-zinc-300">Roblox: @{order.robloxUsername}</span>
                      <span aria-hidden="true" className="text-zinc-600">·</span>
                      <span className="text-zinc-400">{order.paymentMethod}</span>
                    </div>
                    <div className="text-xs text-zinc-400">
                      Order Status:{' '}
                      <span className="font-semibold text-indigo-300">{order.status}</span> ·
                      Payment:{' '}
                      <span
                        className={`font-semibold ${
                          order.paymentStatus === 'verified'
                            ? 'text-emerald-400'
                            : order.paymentStatus === 'rejected'
                            ? 'text-rose-400'
                            : 'text-amber-300'
                        }`}
                      >
                        {order.paymentStatus}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono-num text-xl font-bold text-white">
                      {formatBDT(order.totalAmount)}
                    </span>
                    {canSubmitPayment ? (
                      <button
                        type="button"
                        onClick={() => handleOpenPayModal(order)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 px-3.5 py-2 text-xs font-semibold text-white"
                      >
                        <CreditCard className="w-3.5 h-3.5" />
                        <span>Submit Payment TrxID</span>
                      </button>
                    ) : null}
                    {order.status === 'Pending' ? (
                      <button
                        type="button"
                        onClick={() => void cancelMyOrder(order.id)}
                        className="rounded-lg border border-white/15 bg-zinc-900 hover:bg-zinc-800 px-3 py-2 text-xs font-medium text-zinc-300"
                      >
                        Cancel Order
                      </button>
                    ) : null}
                  </div>
                </div>

                {/* Items */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {order.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between rounded-lg border border-white/5 bg-zinc-950/50 px-3.5 py-2.5 text-xs"
                    >
                      <div>
                        <div className="font-semibold text-white">
                          {item.name} × {item.quantity}
                        </div>
                        <div className="text-indigo-300 font-mono-num">
                          {formatRobux(item.robuxAmount * item.quantity)}
                        </div>
                      </div>
                      <div className="font-mono-num font-semibold text-zinc-200">
                        {formatBDT(item.unitPrice * item.quantity)}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Linked Payment Submissions */}
                {linkedPayments.length > 0 ? (
                  <div className="space-y-2 text-xs">
                    {linkedPayments.map((pay) => (
                      <div
                        key={pay.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-zinc-900/60 px-3.5 py-2"
                      >
                        <div className="flex items-center gap-2">
                          {pay.status === 'verified' ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          ) : pay.status === 'rejected' ? (
                            <XCircle className="w-4 h-4 text-rose-400" />
                          ) : (
                            <Clock className="w-4 h-4 text-amber-400" />
                          )}
                          <span className="font-mono-num text-white">
                            {pay.method} TrxID: {pay.transactionId}
                          </span>
                          <span className="text-zinc-400">({pay.senderNumber})</span>
                        </div>
                        <div className="text-zinc-300">
                          {pay.status.toUpperCase()} · {formatBDT(pay.amount)}
                          {pay.adminNote ? ` — ${pay.adminNote}` : ''}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : null}

                {order.adminNotes ? (
                  <div className="text-xs text-zinc-300 border-t border-white/10 pt-3">
                    <span className="font-semibold text-indigo-300">Admin Note: </span>
                    {order.adminNotes}
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      )}

      {/* Submit Payment Modal */}
      {payingOrder ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Submit Payment Verification"
        >
          <form
            onSubmit={handlePaySubmit}
            className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0d0f17] p-6 space-y-4"
          >
            <h2 className="font-display text-xl font-bold text-white">
              Submit Payment for {payingOrder.orderNumber}
            </h2>
            <div className="grid grid-cols-3 gap-2">
              {(['bKash', 'Nagad', 'Rocket'] as PaymentMethod[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setPayMethod(m)}
                  className={`rounded-lg border py-2 text-xs font-semibold ${
                    payMethod === m
                      ? 'border-indigo-500 bg-indigo-600/20 text-white'
                      : 'border-white/10 bg-zinc-900 text-zinc-400'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
            <div className="rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-xs text-zinc-300">
              Send <span className="font-mono-num font-bold text-white">{formatBDT(payingOrder.totalAmount)}</span> to{' '}
              <span className="font-mono-num text-indigo-300">
                {payMethod === 'bKash'
                  ? settings.bkashNumber
                  : payMethod === 'Nagad'
                  ? settings.nagadNumber
                  : settings.rocketNumber}
              </span>
            </div>

            <div>
              <label htmlFor="pay-modal-trx" className="block text-xs font-medium text-zinc-300 mb-1">
                Transaction ID (TrxID)
              </label>
              <input
                id="pay-modal-trx"
                type="text"
                required
                value={trxId}
                onChange={(e) => setTrxId(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white font-mono-num"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="pay-modal-sender" className="block text-xs font-medium text-zinc-300 mb-1">
                  Sender Number
                </label>
                <input
                  id="pay-modal-sender"
                  type="tel"
                  required
                  value={senderPhone}
                  onChange={(e) => setSenderPhone(e.target.value)}
                  placeholder="017XXXXXXXX"
                  className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white font-mono-num"
                />
              </div>
              <div>
                <label htmlFor="pay-modal-amt" className="block text-xs font-medium text-zinc-300 mb-1">
                  Amount (BDT)
                </label>
                <input
                  id="pay-modal-amt"
                  type="number"
                  required
                  min={1}
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white font-mono-num"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Payment Screenshot (Optional)
              </label>
              <div className="flex items-center gap-2">
                <label className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-zinc-900 px-3 py-2 text-xs text-zinc-200 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        void uploadImageAsset(f, 'payments')
                          .then(setScreenshotUrl)
                          .catch((err) => setPayError(err.message));
                      }
                    }}
                  />
                </label>
                <input
                  type="url"
                  value={screenshotUrl}
                  onChange={(e) => setScreenshotUrl(e.target.value)}
                  placeholder="Screenshot URL"
                  className="flex-1 rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-xs text-white"
                />
              </div>
            </div>

            {payError ? <p className="text-xs text-rose-400">{payError}</p> : null}

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setPayingOrder(null)}
                className="rounded-lg border border-white/10 bg-zinc-900 px-4 py-2 text-xs font-medium text-zinc-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submittingPay}
                className="rounded-lg bg-indigo-600 hover:bg-indigo-500 px-5 py-2 text-xs font-semibold text-white"
              >
                {submittingPay ? 'Submitting...' : 'Submit Payment'}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
