import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCartTotals,
  calcDiscountPercent,
  canTransitionOrderStatus,
  formatBDT,
  generateOrderNumber,
  validateBdMobileNumber,
  validateCheckoutInput,
  validateRobloxUsername,
} from './commerce';
import type { CartItem, Coupon, Product } from '../types/store';

const sampleProduct: Product = {
  id: 'prod-270',
  name: '270 Robux',
  robuxAmount: 270,
  imageUrl: '/src/assets/images/product_robux_starter_1795697652286.jpg',
  originalPrice: 250,
  discountPrice: 200,
  description: 'Instant digital delivery to your Roblox account.',
  stockStatus: 'in_stock',
  stockCount: 500,
  category: 'Best Seller',
  isFeatured: true,
  isActive: true,
  salesCount: 42,
};

test('formatBDT formats numbers with taka symbol cleanly', () => {
  assert.equal(formatBDT(120), '৳120');
  assert.equal(formatBDT(1250), '৳1,250');
});

test('generateOrderNumber builds consistent RBD format', () => {
  const num = generateOrderNumber(new Date('2026-11-26T00:00:00Z'), '4821');
  assert.equal(num, 'RBD-20261126-4821');
});

test('calculateCartTotals computes subtotal, coupon discount, and total Robux', () => {
  const items: CartItem[] = [{ product: sampleProduct, quantity: 2 }];
  const coupon: Coupon = {
    id: 'c1',
    code: 'DHAKA10',
    discountPercent: 10,
    maxDiscount: 100,
    minOrderAmount: 200,
    expiresAt: '2028-12-31',
    isActive: true,
    usageCount: 0,
  };

  const result = calculateCartTotals(items, coupon, Date.parse('2026-11-26T00:00:00Z'));
  assert.equal(result.subtotal, 400);
  assert.equal(result.discountAmount, 40);
  assert.equal(result.totalAmount, 360);
  assert.equal(result.totalRobux, 540);
  assert.equal(result.appliedCouponCode, 'DHAKA10');
  assert.equal(result.couponError, null);
});

test('calculateCartTotals rejects expired or minimum-unmet coupons', () => {
  const items: CartItem[] = [{ product: sampleProduct, quantity: 1 }];
  const expiredCoupon: Coupon = {
    id: 'c2',
    code: 'OLD20',
    discountPercent: 20,
    minOrderAmount: 100,
    expiresAt: '2020-01-01',
    isActive: true,
    usageCount: 0,
  };

  const res1 = calculateCartTotals(items, expiredCoupon, Date.parse('2026-11-26T00:00:00Z'));
  assert.equal(res1.discountAmount, 0);
  assert.ok(res1.couponError?.includes('expired'));

  const minCoupon: Coupon = {
    ...expiredCoupon,
    expiresAt: '2028-01-01',
    minOrderAmount: 500,
  };
  const res2 = calculateCartTotals(items, minCoupon, Date.parse('2026-11-26T00:00:00Z'));
  assert.equal(res2.discountAmount, 0);
  assert.ok(res2.couponError?.includes('Minimum order'));
});

test('validateRobloxUsername and validateBdMobileNumber enforce strict formats', () => {
  assert.equal(validateRobloxUsername('DhakaGamer99'), null);
  assert.ok(validateRobloxUsername('_badname') !== null);
  assert.ok(validateRobloxUsername('ab') !== null);

  assert.equal(validateBdMobileNumber('01712345678'), null);
  assert.equal(validateBdMobileNumber('+8801812345678'), null);
  assert.ok(validateBdMobileNumber('01212345678') !== null);
});

test('validateCheckoutInput rejects missing payment proof when submitPaymentNow is true', () => {
  const invalid = validateCheckoutInput({
    robloxUsername: 'DhakaPlayer',
    paymentMethod: 'bKash',
    transactionId: '12',
    senderNumber: '123',
    paymentAmount: 50,
    expectedTotal: 200,
    submitPaymentNow: true,
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.transactionId);
  assert.ok(invalid.errors.senderNumber);
  assert.ok(invalid.errors.paymentAmount);

  const valid = validateCheckoutInput({
    robloxUsername: 'DhakaPlayer',
    paymentMethod: 'Nagad',
    transactionId: 'TRX99887766',
    senderNumber: '01712345678',
    paymentAmount: 200,
    expectedTotal: 200,
    submitPaymentNow: true,
  });
  assert.equal(valid.valid, true);
});

test('canTransitionOrderStatus and calcDiscountPercent behave accurately', () => {
  assert.equal(canTransitionOrderStatus('Pending', 'Paid'), true);
  assert.equal(canTransitionOrderStatus('Completed', 'Pending'), false);
  assert.equal(calcDiscountPercent(250, 200), 20);
});
