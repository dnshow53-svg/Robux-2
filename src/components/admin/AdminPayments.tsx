import { useState } from 'react';
import { CheckCircle2, ExternalLink, XCircle } from 'lucide-react';
import { useStore } from '../../contexts/StoreContext';
import { formatBDT } from '../../utils/commerce';
import type { PaymentSubmission } from '../../types/store';

export function AdminPayments() {
  const { payments, verifyOrRejectPayment } = useStore();
  const [notesById, setNotesById] = useState<Record<string, string>>({});
  const [processingId, setProcessingId] = useState<string | null>(null);

  const handleDecision = async (
    payment: PaymentSubmission,
    decision: 'verified' | 'rejected'
  ) => {
    setProcessingId(payment.id);
    try {
      await verifyOrRejectPayment(payment, decision, notesById[payment.id] || '');
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-white">Payment Verification Queue</h2>
        <p className="text-xs text-zinc-400">
          Inspect bKash, Nagad, and Rocket Transaction IDs before marking orders as Paid.
        </p>
      </div>

      {payments.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-[#10121b] p-10 text-center text-sm text-zinc-400">
          No payment submissions recorded yet.
        </div>
      ) : (
        <div className="space-y-4">
          {payments.map((pay) => (
            <div
              key={pay.id}
              className="rounded-xl border border-white/10 bg-[#10121b] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5 text-sm">
                  <span className="font-mono-num font-bold text-white">{pay.orderNumber}</span>
                  <span className="text-zinc-500">·</span>
                  <span className="font-semibold text-indigo-300">{pay.method}</span>
                  <span className="text-zinc-500">·</span>
                  <span className="font-mono-num text-white font-semibold">
                    {formatBDT(pay.amount)}
                  </span>
                </div>
                <div className="text-xs text-zinc-400 space-y-0.5">
                  <div>
                    TrxID: <span className="font-mono-num text-zinc-200">{pay.transactionId}</span>{' '}
                    · Sender: <span className="font-mono-num text-zinc-200">{pay.senderNumber}</span>
                  </div>
                  <div>
                    Customer: {pay.userEmail} · Status:{' '}
                    <span
                      className={`font-semibold ${
                        pay.status === 'verified'
                          ? 'text-emerald-400'
                          : pay.status === 'rejected'
                          ? 'text-rose-400'
                          : 'text-amber-300'
                      }`}
                    >
                      {pay.status.toUpperCase()}
                    </span>
                  </div>
                </div>
                {pay.screenshotUrl ? (
                  <a
                    href={pay.screenshotUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 pt-1"
                  >
                    <span>View Payment Screenshot</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ) : null}
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <input
                  type="text"
                  aria-label={`Admin note for ${pay.transactionId}`}
                  value={notesById[pay.id] ?? pay.adminNote ?? ''}
                  onChange={(e) =>
                    setNotesById((prev) => ({ ...prev, [pay.id]: e.target.value }))
                  }
                  placeholder="Verification note..."
                  className="rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-xs text-white min-w-[200px]"
                />
                <button
                  type="button"
                  disabled={processingId === pay.id || pay.status === 'verified'}
                  onClick={() => void handleDecision(pay, 'verified')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 px-3.5 py-2 text-xs font-semibold text-white"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Verify</span>
                </button>
                <button
                  type="button"
                  disabled={processingId === pay.id || pay.status === 'rejected'}
                  onClick={() => void handleDecision(pay, 'rejected')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 disabled:opacity-40 px-3.5 py-2 text-xs font-semibold text-white"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Reject</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
