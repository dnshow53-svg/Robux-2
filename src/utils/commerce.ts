import type { CartItem, Coupon, OrderStatus, PaymentMethod } from '../types/store';

export function formatBDT(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `৳${safe.toLocaleString('en-BD')}`;
}

export function formatRobux(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `${safe.toLocaleString('en-US')} R$`;
}

export function generateOrderNumber(date = new Date(), suffix?: string): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const code =
    suffix ||
    String(Math.floor(1000 + Math.random() * 9000));
  return `RBD-${y}${m}${d}-${code}`;
}

export interface CartCalculation {
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  totalRobux: number;
  couponError: string | null;
  appliedCouponCode: string | null;
}

export function calculateCartTotals(
  items: CartItem[],
  coupon: Coupon | null,
  nowMs = Date.now()
): CartCalculation {
  const subtotal = items.reduce((sum, item) => {
    const unit = Number(item.product.discountPrice || item.product.originalPrice || 0);
    return sum + unit * Math.max(0, Math.floor(item.quantity));
  }, 0);

  const totalRobux = items.reduce((sum, item) => {
    return sum + Number(item.product.robuxAmount || 0) * Math.max(0, Math.floor(item.quantity));
  }, 0);

  if (!coupon) {
    return {
      subtotal,
      discountAmount: 0,
      totalAmount: subtotal,
      totalRobux,
      couponError: null,
      appliedCouponCode: null,
    };
  }

  if (!coupon.isActive) {
    return {
      subtotal,
      discountAmount: 0,
      totalAmount: subtotal,
      totalRobux,
      couponError: 'This coupon code is currently inactive.',
      appliedCouponCode: null,
    };
  }

  const expiryMs = Date.parse(coupon.expiresAt);
  if (!Number.isNaN(expiryMs) && expiryMs < nowMs) {
    return {
      subtotal,
      discountAmount: 0,
      totalAmount: subtotal,
      totalRobux,
      couponError: 'This coupon code has expired.',
      appliedCouponCode: null,
    };
  }

  if (subtotal < coupon.minOrderAmount) {
    return {
      subtotal,
      discountAmount: 0,
      totalAmount: subtotal,
      totalRobux,
      couponError: `Minimum order of ${formatBDT(coupon.minOrderAmount)} required for ${coupon.code}.`,
      appliedCouponCode: null,
    };
  }

  let discountAmount = Math.round((subtotal * coupon.discountPercent) / 100);
  if (typeof coupon.maxDiscount === 'number' && coupon.maxDiscount > 0) {
    discountAmount = Math.min(discountAmount, coupon.maxDiscount);
  }
  discountAmount = Math.min(discountAmount, Math.max(0, subtotal - 1));

  return {
    subtotal,
    discountAmount,
    totalAmount: Math.max(1, subtotal - discountAmount),
    totalRobux,
    couponError: null,
    appliedCouponCode: coupon.code,
  };
}

export interface CheckoutValidationInput {
  robloxUsername: string;
  paymentMethod: PaymentMethod;
  transactionId?: string;
  senderNumber?: string;
  paymentAmount?: number;
  expectedTotal: number;
  submitPaymentNow: boolean;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function validateRobloxUsername(username: string): string | null {
  const trimmed = username.trim();
  if (trimmed.length < 3 || trimmed.length > 20) {
    return 'Roblox username must be 3 to 20 characters.';
  }
  if (!/^[a-zA-Z0-9_]+$/.test(trimmed)) {
    return 'Only letters, numbers, and underscores are allowed.';
  }
  if (trimmed.startsWith('_') || trimmed.endsWith('_')) {
    return 'Username cannot start or end with an underscore.';
  }
  return null;
}

export function validateBdMobileNumber(phone: string): string | null {
  const cleaned = phone.replace(/[\s\-]/g, '');
  if (!/^(\+?88)?01[3-9]\d{8}$/.test(cleaned)) {
    return 'Enter a valid Bangladesh mobile number (e.g., 017XXXXXXXX).';
  }
  return null;
}

export function validateCheckoutInput(input: CheckoutValidationInput): ValidationResult {
  const errors: Record<string, string> = {};

  const usernameErr = validateRobloxUsername(input.robloxUsername);
  if (usernameErr) errors.robloxUsername = usernameErr;

  if (!['bKash', 'Nagad', 'Rocket'].includes(input.paymentMethod)) {
    errors.paymentMethod = 'Select a supported Bangladeshi payment method.';
  }

  if (input.submitPaymentNow) {
    const trx = (input.transactionId || '').trim();
    if (trx.length < 5 || trx.length > 40 || !/^[a-zA-Z0-9\-_]+$/.test(trx)) {
      errors.transactionId = 'Enter a valid Transaction ID (5–40 alphanumeric characters).';
    }
    const phoneErr = validateBdMobileNumber(input.senderNumber || '');
    if (phoneErr) errors.senderNumber = phoneErr;

    const amt = Number(input.paymentAmount || 0);
    if (!Number.isFinite(amt) || amt < input.expectedTotal) {
      errors.paymentAmount = `Sent amount must be at least ${formatBDT(input.expectedTotal)}.`;
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

const VALID_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  Pending: ['Paid', 'Processing', 'Completed', 'Cancelled', 'Refunded'],
  Paid: ['Processing', 'Completed', 'Cancelled', 'Refunded'],
  Processing: ['Completed', 'Cancelled', 'Refunded'],
  Completed: ['Refunded'],
  Cancelled: [],
  Refunded: [],
};

export function canTransitionOrderStatus(from: OrderStatus, to: OrderStatus): boolean {
  if (from === to) return true;
  return VALID_TRANSITIONS[from]?.includes(to) ?? false;
}

export function calcDiscountPercent(originalPrice: number, discountPrice: number): number {
  if (originalPrice <= 0 || discountPrice >= originalPrice) return 0;
  return Math.round(((originalPrice - discountPrice) / originalPrice) * 100);
}
