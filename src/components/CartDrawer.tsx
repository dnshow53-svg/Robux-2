import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useStore } from '../contexts/StoreContext';
import { SafeImage } from './SafeImage';
import {
  calculateCartTotals,
  formatBDT,
  formatRobux,
  validateCheckoutInput,
} from '../utils/commerce';
import type { Coupon, PaymentMethod } from '../types/store';
import type { AppRoute } from './Navbar';

interface CartDrawerProps {
  onNavigate: (route: AppRoute) => void;
}

export function CartDrawer({ onNavigate }: CartDrawerProps) {
  const { user, profile, resendVerificationEmail, refreshUserVerification } = useAuth();
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    updateCartQuantity,
    removeFromCart,
    coupons,
    settings,
    placeOrderAndSubmitPayment,
    uploadImageAsset,
  } = useStore();

  const [robloxUsername, setRobloxUsername] = useState(profile?.robloxUsername || '');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('bKash');
  const [couponCodeInput, setCouponCodeInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponFeedback, setCouponFeedback] = useState<string | null>(null);

  const [submitPaymentNow, setSubmitPaymentNow] = useState(true);
  const [transactionId, setTransactionId] = useState('');
  const [senderNumber, setSenderNumber] = useState(profile?.phone || '');
  const [paymentAmount, setPaymentAmount] = useState('');
  const [screenshotUrl, setScreenshotUrl] = useState('');
  const [uploadingProof, setUploadingProof] = useState(false);

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderId: string;
    orderNumber: string;
    totalAmount: number;
  } | null>(null);

  if (!isCartOpen) return null;

  const totals = calculateCartTotals(cart, appliedCoupon);
  const activeMerchantNumber =
    paymentMethod === 'bKash'
      ? settings.bkashNumber
      : paymentMethod === 'Nagad'
      ? settings.nagadNumber
      : settings.rocketNumber;

  const handleApplyCoupon = () => {
    const clean = couponCodeInput.trim().toUpperCase();
    if (!clean) {
      setAppliedCoupon(null);
      setCouponFeedback('Enter a coupon code.');
      return;
    }
    const found = coupons.find((c) => c.code.toUpperCase() === clean);
    if (!found) {
      setAppliedCoupon(null);
      setCouponFeedback('Coupon code not found.');
      return;
    }
    const testCalc = calculateCartTotals(cart, found);
    if (testCalc.couponError) {
      setAppliedCoupon(null);
      setCouponFeedback(testCalc.couponError);
      return;
    }
    setAppliedCoupon(found);
    setCouponFeedback(`Applied ${found.code} (${found.discountPercent}% off)`);
  };

  const handleUploadScreenshot = async (file: File | undefined) => {
    if (!file) return;
    setUploadingProof(true);
    setSubmitError(null);
    try {
      const url = await uploadImageAsset(file, 'payments');
      setScreenshotUrl(url);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? `${err.message} You can also paste an image link directly.`
          : 'Screenshot upload failed.'
      );
    } finally {
      setUploadingProof(false);
    }
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!user) {
      setIsCartOpen(false);
      onNavigate('/login');
      return;
    }

    if (!user.emailVerified) {
      setSubmitError('Verify your email first before submitting an order.');
      return;
    }

    const parsedAmount = paymentAmount ? Number(paymentAmount) : totals.totalAmount;
    const validation = validateCheckoutInput({
      robloxUsername,
      paymentMethod,
      transactionId,
      senderNumber,
      paymentAmount: parsedAmount,
      expectedTotal: totals.totalAmount,
      submitPaymentNow,
    });

    setFormErrors(validation.errors);
    if (!validation.valid) return;

    setSubmitting(true);
    try {
      const result = await placeOrderAndSubmitPayment({
        robloxUsername,
        paymentMethod,
        coupon: appliedCoupon,
        submitPaymentNow,
        transactionId,
        senderNumber,
        paymentAmount: parsedAmount,
        screenshotUrl,
      });
      setConfirmedOrder({ ...result, totalAmount: totals.totalAmount });
      setTransactionId('');
      setScreenshotUrl('');
      setAppliedCoupon(null);
      setCouponCodeInput('');
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Checkout failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart and Checkout"
    >
      <div className="flex h-full w-full max-w-lg flex-col border-l border-white/10 bg-[#0b0d14] text-zinc-100 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-indigo-400" />
            <h2 className="font-display text-lg font-bold text-white">Your Cart & Checkout</h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setConfirmedOrder(null);
              setIsCartOpen(false);
            }}
            aria-label="Close cart drawer"
            className="rounded-lg border border-white/10 p-2 text-zinc-400 hover:text-white hover:bg-white/5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {confirmedOrder ? (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-6 space-y-4">
              <div className="flex items-center gap-3 text-emerald-400">
                <CheckCircle2 className="w-6 h-6 shrink-0" />
                <div>
                  <h3 className="font-display text-lg font-bold text-white">Order Placed</h3>
                  <p className="font-mono-num text-xs text-emerald-300">
                    Order ID: {confirmedOrder.orderNumber}
                  </p>
                </div>
              </div>
              <p className="text-sm text-zinc-300 leading-relaxed">
                Your order totaling{' '}
                <span className="font-mono-num font-semibold text-white">
                  {formatBDT(confirmedOrder.totalAmount)}
                </span>{' '}
                has been recorded in Firestore. Track live verification & delivery status in My Orders.
              </p>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmedOrder(null);
                    setIsCartOpen(false);
                    onNavigate('/orders');
                  }}
                  className="flex-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 py-2.5 px-4 text-sm font-semibold text-white"
                >
                  View My Orders
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmedOrder(null)}
                  className="rounded-lg border border-white/10 bg-zinc-900 hover:bg-zinc-800 py-2.5 px-4 text-sm font-medium text-zinc-200"
                >
                  Continue
                </button>
              </div>
            </div>
          ) : cart.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <ShoppingBag className="w-10 h-10 text-zinc-600 mx-auto" />
              <div className="space-y-1">
                <p className="font-display text-base font-semibold text-white">Your cart is empty</p>
                <p className="text-sm text-zinc-400">
                  Add a Robux pack from our catalog to begin checkout.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  onNavigate('/products');
                }}
                className="inline-flex items-center rounded-lg bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white"
              >
                Browse Robux Packs
              </button>
            </div>
          ) : (
            <>
              {/* Cart Line Items */}
              <div className="space-y-3">
                {cart.map((item) => (
                  <div
                    key={item.product.id}
                    className="flex items-center gap-3.5 rounded-xl border border-white/10 bg-[#121520] p-3"
                  >
                    <SafeImage
                      src={item.product.imageUrl}
                      alt={item.product.name}
                      className="h-16 w-20 rounded-lg object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm text-white truncate">
                        {item.product.name}
                      </div>
                      <div className="text-xs text-zinc-400">
                        {formatRobux(item.product.robuxAmount)} ·{' '}
                        <span className="font-mono-num text-zinc-200">
                          {formatBDT(item.product.discountPrice)}
                        </span>
                      </div>
                      <div className="mt-2 flex items-center gap-2">
                        <div className="inline-flex items-center rounded border border-white/10 bg-zinc-900">
                          <button
                            type="button"
                            aria-label={`Decrease quantity of ${item.product.name}`}
                            onClick={() =>
                              updateCartQuantity(item.product.id, item.quantity - 1)
                            }
                            className="p-1 text-zinc-300 hover:text-white"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="font-mono-num px-2.5 text-xs font-semibold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase quantity of ${item.product.name}`}
                            onClick={() =>
                              updateCartQuantity(item.product.id, item.quantity + 1)
                            }
                            className="p-1 text-zinc-300 hover:text-white"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <button
                          type="button"
                          aria-label={`Remove ${item.product.name}`}
                          onClick={() => removeFromCart(item.product.id)}
                          className="p-1.5 text-zinc-500 hover:text-rose-400"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="font-mono-num text-sm font-bold text-white shrink-0">
                      {formatBDT(item.product.discountPrice * item.quantity)}
                    </div>
                  </div>
                ))}
              </div>

              {/* Coupon Input */}
              <div className="space-y-2 border-t border-white/10 pt-4">
                <label htmlFor="cart-coupon-input" className="block text-xs font-medium text-zinc-300">
                  Promo Coupon Code
                </label>
                <div className="flex gap-2">
                  <input
                    id="cart-coupon-input"
                    type="text"
                    value={couponCodeInput}
                    onChange={(e) => setCouponCodeInput(e.target.value.toUpperCase())}
                    placeholder="e.g. WELCOME10"
                    className="flex-1 rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-indigo-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    className="rounded-lg border border-white/15 bg-zinc-800 hover:bg-zinc-700 px-4 py-2 text-xs font-semibold text-white"
                  >
                    Apply
                  </button>
                </div>
                {couponFeedback ? (
                  <p
                    className={`text-xs ${
                      appliedCoupon ? 'text-emerald-400' : 'text-amber-400'
                    }`}
                  >
                    {couponFeedback}
                  </p>
                ) : null}
              </div>

              {/* Summary */}
              <div className="rounded-xl border border-white/10 bg-[#121520] p-4 space-y-2 text-sm">
                <div className="flex justify-between text-zinc-400">
                  <span>Total Robux</span>
                  <span className="font-mono-num text-indigo-300 font-semibold">
                    {formatRobux(totals.totalRobux)}
                  </span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Subtotal</span>
                  <span className="font-mono-num text-zinc-200">{formatBDT(totals.subtotal)}</span>
                </div>
                {totals.discountAmount > 0 ? (
                  <div className="flex justify-between text-emerald-400">
                    <span>Discount ({totals.appliedCouponCode})</span>
                    <span className="font-mono-num">-{formatBDT(totals.discountAmount)}</span>
                  </div>
                ) : null}
                <div className="flex justify-between border-t border-white/10 pt-2 text-base font-bold text-white">
                  <span>Total Payable</span>
                  <span className="font-mono-num">{formatBDT(totals.totalAmount)}</span>
                </div>
              </div>

              {/* Checkout Form */}
              <form onSubmit={handleCheckout} className="space-y-4 border-t border-white/10 pt-4">
                {user && !user.emailVerified ? (
                  <div className="rounded-xl border border-amber-500/30 bg-amber-950/30 p-3.5 text-xs text-amber-200 space-y-2">
                    <p>Verify your email ({user.email}) before submitting orders.</p>
                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => void resendVerificationEmail()}
                        className="underline font-semibold"
                      >
                        Resend Email
                      </button>
                      <button
                        type="button"
                        onClick={() => void refreshUserVerification()}
                        className="underline font-semibold"
                      >
                        Refresh Status
                      </button>
                    </div>
                  </div>
                ) : null}

                <div>
                  <label htmlFor="checkout-roblox-username" className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Roblox Username
                  </label>
                  <input
                    id="checkout-roblox-username"
                    type="text"
                    required
                    value={robloxUsername}
                    onChange={(e) => setRobloxUsername(e.target.value)}
                    placeholder="Enter exact Roblox username"
                    className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-indigo-500 focus:outline-none"
                  />
                  {formErrors.robloxUsername ? (
                    <p className="mt-1 text-xs text-rose-400">{formErrors.robloxUsername}</p>
                  ) : null}
                </div>

                <div>
                  <span className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Bangladeshi Payment Method
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {(['bKash', 'Nagad', 'Rocket'] as PaymentMethod[]).map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className={`rounded-lg border py-2.5 text-xs font-semibold transition-colors ${
                          paymentMethod === method
                            ? 'border-indigo-500 bg-indigo-600/20 text-white'
                            : 'border-white/10 bg-zinc-900 text-zinc-400 hover:text-white'
                        }`}
                      >
                        {method}
                      </button>
                    ))}
                  </div>
                  <div className="mt-2 rounded-lg border border-white/10 bg-zinc-900/80 px-3 py-2 text-xs text-zinc-300">
                    Send <span className="font-mono-num font-bold text-white">{formatBDT(totals.totalAmount)}</span> to{' '}
                    <span className="font-semibold text-indigo-300">{paymentMethod}</span>:{' '}
                    <span className="font-mono-num text-white">{activeMerchantNumber}</span>
                  </div>
                </div>

                <label className="flex items-center gap-2.5 text-xs text-zinc-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={submitPaymentNow}
                    onChange={(e) => setSubmitPaymentNow(e.target.checked)}
                    className="rounded border-zinc-700 bg-zinc-900 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span>I have sent the payment and want to submit TrxID now</span>
                </label>

                {submitPaymentNow ? (
                  <div className="space-y-3 rounded-xl border border-white/10 bg-[#121520] p-4">
                    <div>
                      <label htmlFor="checkout-trx-id" className="block text-xs font-medium text-zinc-300 mb-1">
                        Transaction ID (TrxID)
                      </label>
                      <input
                        id="checkout-trx-id"
                        type="text"
                        required
                        value={transactionId}
                        onChange={(e) => setTransactionId(e.target.value)}
                        placeholder="e.g. BL98A7C21X"
                        className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white font-mono-num"
                      />
                      {formErrors.transactionId ? (
                        <p className="mt-1 text-xs text-rose-400">{formErrors.transactionId}</p>
                      ) : null}
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="checkout-sender-number" className="block text-xs font-medium text-zinc-300 mb-1">
                          Sender Mobile
                        </label>
                        <input
                          id="checkout-sender-number"
                          type="tel"
                          required
                          value={senderNumber}
                          onChange={(e) => setSenderNumber(e.target.value)}
                          placeholder="017XXXXXXXX"
                          className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white font-mono-num"
                        />
                        {formErrors.senderNumber ? (
                          <p className="mt-1 text-xs text-rose-400">{formErrors.senderNumber}</p>
                        ) : null}
                      </div>
                      <div>
                        <label htmlFor="checkout-paid-amount" className="block text-xs font-medium text-zinc-300 mb-1">
                          Amount Sent (BDT)
                        </label>
                        <input
                          id="checkout-paid-amount"
                          type="number"
                          min={1}
                          value={paymentAmount || totals.totalAmount}
                          onChange={(e) => setPaymentAmount(e.target.value)}
                          className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white font-mono-num"
                        />
                        {formErrors.paymentAmount ? (
                          <p className="mt-1 text-xs text-rose-400">{formErrors.paymentAmount}</p>
                        ) : null}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1">
                        Payment Screenshot (Optional)
                      </label>
                      <div className="flex items-center gap-2">
                        <label className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-zinc-900 hover:bg-zinc-800 px-3 py-2 text-xs font-medium text-zinc-200 cursor-pointer">
                          <Upload className="w-3.5 h-3.5" />
                          <span>{uploadingProof ? 'Uploading...' : 'Upload Image'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => void handleUploadScreenshot(e.target.files?.[0])}
                          />
                        </label>
                        <input
                          type="url"
                          value={screenshotUrl}
                          onChange={(e) => setScreenshotUrl(e.target.value)}
                          placeholder="Or paste screenshot URL"
                          className="flex-1 rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-xs text-white"
                        />
                      </div>
                    </div>
                  </div>
                ) : null}

                {submitError ? (
                  <div className="flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-950/30 p-3 text-xs text-rose-300">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{submitError}</span>
                  </div>
                ) : null}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 py-3 px-5 text-sm font-semibold text-white transition-all"
                >
                  {!user
                    ? 'Sign In to Complete Checkout'
                    : submitting
                    ? 'Submitting Order...'
                    : `Confirm Order · ${formatBDT(totals.totalAmount)}`}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
