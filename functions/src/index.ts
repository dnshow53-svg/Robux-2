import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { onDocumentCreated, onDocumentUpdated } from 'firebase-functions/v2/firestore';
import * as admin from 'firebase-admin';

admin.initializeApp();
const db = admin.firestore();

/**
 * Server-side price verification & order creation callable function.
 * Prevents client-side price manipulation by recalculating totals from Firestore products & coupons.
 */
export const createVerifiedOrder = onCall(async (request) => {
  if (!request.auth || !request.auth.token.email_verified) {
    throw new HttpsError('unauthenticated', 'Verified authentication is required to place an order.');
  }

  const uid = request.auth.uid;
  const userDoc = await db.collection('users').doc(uid).get();
  if (userDoc.exists && userDoc.data()?.isBlocked) {
    throw new HttpsError('permission-denied', 'Your account is currently suspended.');
  }

  const { robloxUsername, paymentMethod, items, couponCode } = request.data as {
    robloxUsername: string;
    paymentMethod: 'bKash' | 'Nagad' | 'Rocket';
    items: Array<{ productId: string; quantity: number }>;
    couponCode?: string;
  };

  if (!robloxUsername || typeof robloxUsername !== 'string' || !/^[a-zA-Z0-9_]{3,20}$/.test(robloxUsername)) {
    throw new HttpsError('invalid-argument', 'Invalid Roblox username.');
  }
  if (!['bKash', 'Nagad', 'Rocket'].includes(paymentMethod)) {
    throw new HttpsError('invalid-argument', 'Invalid payment method.');
  }
  if (!Array.isArray(items) || items.length === 0 || items.length > 10) {
    throw new HttpsError('invalid-argument', 'Order must include between 1 and 10 items.');
  }

  let subtotal = 0;
  const verifiedItems = [];

  for (const item of items) {
    if (!item.productId || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 100) {
      throw new HttpsError('invalid-argument', 'Invalid cart item quantity.');
    }
    const prodSnap = await db.collection('products').doc(item.productId).get();
    if (!prodSnap.exists || !prodSnap.data()?.isActive || prodSnap.data()?.stockStatus === 'out_of_stock') {
      throw new HttpsError('failed-precondition', `Product ${item.productId} is unavailable.`);
    }
    const p = prodSnap.data()!;
    const unitPrice = Number(p.discountPrice || p.originalPrice);
    subtotal += unitPrice * item.quantity;
    verifiedItems.push({
      productId: item.productId,
      name: p.name,
      robuxAmount: p.robuxAmount,
      unitPrice,
      quantity: item.quantity,
      imageUrl: p.imageUrl,
    });
  }

  let discountAmount = 0;
  let appliedCoupon = '';
  if (couponCode) {
    const couponSnap = await db.collection('coupons').where('code', '==', couponCode.trim().toUpperCase()).limit(1).get();
    if (!couponSnap.empty) {
      const coupon = couponSnap.docs[0].data();
      const notExpired = new Date(coupon.expiresAt).getTime() >= Date.now();
      if (coupon.isActive && notExpired && subtotal >= Number(coupon.minOrderAmount || 0)) {
        discountAmount = Math.round((subtotal * Number(coupon.discountPercent)) / 100);
        if (coupon.maxDiscount && discountAmount > Number(coupon.maxDiscount)) {
          discountAmount = Number(coupon.maxDiscount);
        }
        appliedCoupon = coupon.code;
        await couponSnap.docs[0].ref.update({ usageCount: admin.firestore.FieldValue.increment(1) });
      }
    }
  }

  const totalAmount = Math.max(1, subtotal - discountAmount);
  const now = admin.firestore.FieldValue.serverTimestamp();
  const orderNumber = `RBD-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;

  const orderRef = db.collection('orders').doc();
  await orderRef.set({
    orderNumber,
    userId: uid,
    userEmail: request.auth.token.email || '',
    robloxUsername,
    items: verifiedItems,
    subtotal,
    discountAmount,
    ...(appliedCoupon ? { couponCode: appliedCoupon } : {}),
    totalAmount,
    paymentMethod,
    paymentStatus: 'unpaid',
    status: 'Pending',
    adminNotes: '',
    createdAt: now,
    updatedAt: now,
  });

  return { orderId: orderRef.id, orderNumber, totalAmount };
});

/**
 * Sync payment verification with parent order and send user notification.
 */
export const onPaymentUpdated = onDocumentUpdated('payments/{paymentId}', async (event) => {
  const before = event.data?.before.data();
  const after = event.data?.after.data();
  if (!before || !after || before.status === after.status) return;

  const orderRef = db.collection('orders').doc(after.orderId);
  if (after.status === 'verified') {
    await orderRef.update({
      paymentStatus: 'verified',
      status: 'Paid',
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    await db.collection('notifications').add({
      userId: after.userId,
      title: `Payment Verified (${after.orderNumber})`,
      message: `Your ${after.method} payment of BDT ${after.amount} has been verified. Your Robux order is now queued for processing.`,
      type: 'payment',
      orderId: after.orderId,
      isRead: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  } else if (after.status === 'rejected') {
    await orderRef.update({
      paymentStatus: 'rejected',
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    await db.collection('notifications').add({
      userId: after.userId,
      title: `Payment Rejected (${after.orderNumber})`,
      message: after.adminNote || 'Your payment submission could not be verified. Please resubmit valid TrxID details.',
      type: 'payment',
      orderId: after.orderId,
      isRead: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  }
});

/**
 * Increment product sales count when an order reaches Completed.
 */
export const onOrderCompleted = onDocumentUpdated('orders/{orderId}', async (event) => {
  const before = event.data?.before.data();
  const after = event.data?.after.data();
  if (!before || !after || before.status === after.status) return;

  if (after.status === 'Completed' && Array.isArray(after.items)) {
    const batch = db.batch();
    for (const item of after.items) {
      if (item.productId) {
        const prodRef = db.collection('products').doc(item.productId);
        batch.update(prodRef, {
          salesCount: admin.firestore.FieldValue.increment(Number(item.quantity || 1)),
          stockCount: admin.firestore.FieldValue.increment(-Number(item.quantity || 1)),
        });
      }
    }
    await batch.commit();
  }
});

/**
 * Secure one-time CLI/server admin bootstrap helper (run only by project owner via Firebase Auth).
 */
export const onOrderCreatedNotification = onDocumentCreated('orders/{orderId}', async (event) => {
  const order = event.data?.data();
  if (!order) return;
  await db.collection('notifications').add({
    userId: order.userId,
    title: `Order Placed (${order.orderNumber})`,
    message: `Order for ${order.robloxUsername} created. Please complete your ${order.paymentMethod} payment.`,
    type: 'order',
    orderId: event.params.orderId,
    isRead: false,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  });
});
