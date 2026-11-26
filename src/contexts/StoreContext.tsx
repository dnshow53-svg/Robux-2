import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { db, storage } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreError';
import { useAuth } from './AuthContext';
import {
  DEFAULT_WEBSITE_SETTINGS,
  INITIAL_SEED_COUPONS,
  INITIAL_SEED_PRODUCTS,
} from '../data/seedDefaults';
import { calculateCartTotals, generateOrderNumber } from '../utils/commerce';
import type {
  AppNotification,
  CartItem,
  Coupon,
  Order,
  OrderStatus,
  PaymentMethod,
  PaymentSubmission,
  Product,
  UserProfile,
  UserRole,
  WebsiteSettings,
} from '../types/store';

interface PlaceOrderPayload {
  robloxUsername: string;
  paymentMethod: PaymentMethod;
  coupon: Coupon | null;
  submitPaymentNow: boolean;
  transactionId?: string;
  senderNumber?: string;
  paymentAmount?: number;
  screenshotUrl?: string;
}

interface StoreContextValue {
  settings: WebsiteSettings;
  isStoreInitialized: boolean;
  loadingProducts: boolean;
  products: Product[];
  allProducts: Product[];
  coupons: Coupon[];
  orders: Order[];
  payments: PaymentSubmission[];
  notifications: AppNotification[];
  users: UserProfile[];
  cart: CartItem[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (product: Product, quantity?: number) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  seedInitialStoreData: () => Promise<void>;
  placeOrderAndSubmitPayment: (payload: PlaceOrderPayload) => Promise<{ orderId: string; orderNumber: string }>;
  submitOrderPayment: (payload: {
    order: Order;
    method: PaymentMethod;
    transactionId: string;
    senderNumber: string;
    amount: number;
    screenshotUrl?: string;
  }) => Promise<void>;
  cancelMyOrder: (orderId: string) => Promise<void>;
  markNotificationRead: (notificationId: string) => Promise<void>;
  saveProduct: (data: Omit<Product, 'id' | 'createdAt' | 'updatedAt' | 'salesCount'> & { salesCount?: number }, existingId?: string) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  updateOrderAdmin: (orderId: string, status: OrderStatus, adminNotes: string) => Promise<void>;
  verifyOrRejectPayment: (payment: PaymentSubmission, decision: 'verified' | 'rejected', adminNote: string) => Promise<void>;
  saveCoupon: (data: Omit<Coupon, 'id' | 'createdAt' | 'updatedAt' | 'usageCount'> & { usageCount?: number }, existingId?: string) => Promise<void>;
  deleteCoupon: (couponId: string) => Promise<void>;
  saveWebsiteSettings: (next: WebsiteSettings) => Promise<void>;
  updateUserAdminControls: (targetUid: string, updates: { role?: UserRole; isBlocked?: boolean }) => Promise<void>;
  uploadImageAsset: (file: File, folder: 'products' | 'branding' | 'payments') => Promise<string>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const { user, isAdmin, isBootstrapAdmin, authReady } = useAuth();

  const [settings, setSettings] = useState<WebsiteSettings>(DEFAULT_WEBSITE_SETTINGS);
  const [isStoreInitialized, setIsStoreInitialized] = useState(false);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [payments, setPayments] = useState<PaymentSubmission[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // 1. Live Website Settings Listener
  useEffect(() => {
    const settingsRef = doc(db, 'website_settings', 'general');
    const unsub = onSnapshot(
      settingsRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as WebsiteSettings;
          setSettings({ ...DEFAULT_WEBSITE_SETTINGS, ...data });
          setIsStoreInitialized(Boolean(data.initialized));
          if (data.siteName) {
            document.title = `${data.siteName} — Instant Robux Store`;
          }
          if (data.faviconUrl) {
            let link = document.querySelector<HTMLLinkElement>("link[rel~='icon']");
            if (!link) {
              link = document.createElement('link');
              link.rel = 'icon';
              document.head.appendChild(link);
            }
            link.href = data.faviconUrl;
          }
        } else {
          setSettings(DEFAULT_WEBSITE_SETTINGS);
          setIsStoreInitialized(false);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'website_settings/general');
      }
    );
    return () => unsub();
  }, []);

  // 2. Live Active Products Listener (and All Products for Bootstrap Admin)
  useEffect(() => {
    const q = isBootstrapAdmin
      ? query(collection(db, 'products'))
      : query(collection(db, 'products'), where('isActive', '==', true));

    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: Product[] = snap.docs.map((d) => ({
          ...(d.data() as Omit<Product, 'id'>),
          id: d.id,
        }));
        list.sort((a, b) => a.robuxAmount - b.robuxAmount);
        setAllProducts(list);
        setProducts(list.filter((p) => p.isActive));
        setLoadingProducts(false);
      },
      (error) => {
        setLoadingProducts(false);
        handleFirestoreError(error, OperationType.LIST, 'products');
      }
    );
    return () => unsub();
  }, [isBootstrapAdmin]);

  // 3. Live Coupons Listener
  useEffect(() => {
    const q = isBootstrapAdmin
      ? query(collection(db, 'coupons'))
      : query(collection(db, 'coupons'), where('isActive', '==', true));

    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: Coupon[] = snap.docs.map((d) => ({
          ...(d.data() as Omit<Coupon, 'id'>),
          id: d.id,
        }));
        setCoupons(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'coupons');
      }
    );
    return () => unsub();
  }, [isBootstrapAdmin]);

  // 4. Live Orders & Payments & Notifications (authenticated only)
  useEffect(() => {
    if (!authReady || !user) {
      setOrders([]);
      setPayments([]);
      setNotifications([]);
      setUsers([]);
      return;
    }

    const ordersQuery = isBootstrapAdmin
      ? query(collection(db, 'orders'), orderBy('createdAt', 'desc'))
      : query(collection(db, 'orders'), where('userId', '==', user.uid));

    const unsubOrders = onSnapshot(
      ordersQuery,
      (snap) => {
        const list = snap.docs.map((d) => ({ ...(d.data() as Omit<Order, 'id'>), id: d.id }));
        list.sort((a, b) => {
          const tA = (a.createdAt as { seconds?: number })?.seconds || 0;
          const tB = (b.createdAt as { seconds?: number })?.seconds || 0;
          return tB - tA;
        });
        setOrders(list);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'orders')
    );

    const paymentsQuery = isBootstrapAdmin
      ? query(collection(db, 'payments'), orderBy('createdAt', 'desc'))
      : query(collection(db, 'payments'), where('userId', '==', user.uid));

    const unsubPayments = onSnapshot(
      paymentsQuery,
      (snap) => {
        const list = snap.docs.map((d) => ({ ...(d.data() as Omit<PaymentSubmission, 'id'>), id: d.id }));
        list.sort((a, b) => {
          const tA = (a.createdAt as { seconds?: number })?.seconds || 0;
          const tB = (b.createdAt as { seconds?: number })?.seconds || 0;
          return tB - tA;
        });
        setPayments(list);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'payments')
    );

    const notifQuery = query(collection(db, 'notifications'), where('userId', '==', user.uid));
    const unsubNotifs = onSnapshot(
      notifQuery,
      (snap) => {
        const list = snap.docs.map((d) => ({ ...(d.data() as Omit<AppNotification, 'id'>), id: d.id }));
        list.sort((a, b) => {
          const tA = (a.createdAt as { seconds?: number })?.seconds || 0;
          const tB = (b.createdAt as { seconds?: number })?.seconds || 0;
          return tB - tA;
        });
        setNotifications(list);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'notifications')
    );

    let unsubUsers = () => {};
    if (isBootstrapAdmin) {
      unsubUsers = onSnapshot(
        collection(db, 'users'),
        (snap) => {
          setUsers(snap.docs.map((d) => d.data() as UserProfile));
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'users')
      );
    }

    return () => {
      unsubOrders();
      unsubPayments();
      unsubNotifs();
      unsubUsers();
    };
  }, [authReady, user, isBootstrapAdmin]);

  const seedInitialStoreData = useCallback(async () => {
    if (!isAdmin) throw new Error('Admin privileges required to initialize store.');
    const batch = writeBatch(db);
    const now = serverTimestamp();

    for (const prod of INITIAL_SEED_PRODUCTS) {
      batch.set(doc(db, 'products', prod.id), {
        ...prod,
        createdAt: now,
        updatedAt: now,
      });
    }
    for (const coupon of INITIAL_SEED_COUPONS) {
      batch.set(doc(db, 'coupons', coupon.id), {
        code: coupon.code,
        discountPercent: coupon.discountPercent,
        maxDiscount: coupon.maxDiscount ?? 0,
        minOrderAmount: coupon.minOrderAmount,
        expiresAt: coupon.expiresAt,
        isActive: coupon.isActive,
        usageCount: coupon.usageCount,
        createdAt: now,
        updatedAt: now,
      });
    }
    batch.set(doc(db, 'website_settings', 'general'), {
      ...DEFAULT_WEBSITE_SETTINGS,
      initialized: true,
      updatedAt: now,
    });

    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'seedInitialStoreData');
    }
  }, [isAdmin]);

  // Auto-seed once when Admin signs in to a brand-new uninitialized DB
  useEffect(() => {
    if (authReady && isAdmin && !loadingProducts && !isStoreInitialized && allProducts.length === 0) {
      void seedInitialStoreData();
    }
  }, [authReady, isAdmin, loadingProducts, isStoreInitialized, allProducts.length, seedInitialStoreData]);

  // Cart Actions
  const addToCart = (product: Product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id
            ? { ...i, quantity: Math.min(100, i.quantity + quantity) }
            : i
        );
      }
      return [...prev, { product, quantity: Math.min(100, Math.max(1, quantity)) }];
    });
    setIsCartOpen(true);
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((i) => i.product.id !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.product.id === productId ? { ...i, quantity: Math.min(100, quantity) } : i
      )
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const clearCart = () => setCart([]);

  const placeOrderAndSubmitPayment = async (
    payload: PlaceOrderPayload
  ): Promise<{ orderId: string; orderNumber: string }> => {
    if (!user) throw new Error('Please sign in to place an order.');
    if (!user.emailVerified) {
      throw new Error('Please verify your email address before placing an order.');
    }
    if (!isStoreInitialized) {
      throw new Error(
        'The live Firestore catalog has not been published yet. Sign in as the Store Admin to initialize products.'
      );
    }
    if (cart.length === 0) throw new Error('Your cart is empty.');

    const calc = calculateCartTotals(cart, payload.coupon);
    const orderNumber = generateOrderNumber();
    const orderRef = doc(collection(db, 'orders'));
    const now = serverTimestamp();

    const orderDocData = {
      orderNumber,
      userId: user.uid,
      userEmail: user.email || '',
      robloxUsername: payload.robloxUsername.trim(),
      items: cart.map((c) => ({
        productId: c.product.id,
        name: c.product.name,
        robuxAmount: Math.round(c.product.robuxAmount),
        unitPrice: Number(c.product.discountPrice || c.product.originalPrice),
        quantity: Math.round(c.quantity),
        imageUrl: c.product.imageUrl,
      })),
      subtotal: calc.subtotal,
      discountAmount: calc.discountAmount,
      ...(calc.appliedCouponCode ? { couponCode: calc.appliedCouponCode } : {}),
      totalAmount: calc.totalAmount,
      paymentMethod: payload.paymentMethod,
      paymentStatus: payload.submitPaymentNow ? 'submitted' : 'unpaid',
      status: 'Pending',
      adminNotes: '',
      createdAt: now,
      updatedAt: now,
    };

    try {
      await setDoc(orderRef, orderDocData);

      if (payload.submitPaymentNow && payload.transactionId && payload.senderNumber) {
        const payRef = doc(collection(db, 'payments'));
        await setDoc(payRef, {
          orderId: orderRef.id,
          orderNumber,
          userId: user.uid,
          userEmail: user.email || '',
          method: payload.paymentMethod,
          transactionId: payload.transactionId.trim(),
          senderNumber: payload.senderNumber.trim(),
          amount: Number(payload.paymentAmount || calc.totalAmount),
          ...(payload.screenshotUrl ? { screenshotUrl: payload.screenshotUrl.trim() } : {}),
          status: 'pending',
          adminNote: '',
          createdAt: now,
          updatedAt: now,
        });
      }

      await addDoc(collection(db, 'notifications'), {
        userId: user.uid,
        title: `Order Placed (${orderNumber})`,
        message: payload.submitPaymentNow
          ? `Order for ${payload.robloxUsername} submitted with ${payload.paymentMethod} TrxID. Verification pending.`
          : `Order for ${payload.robloxUsername} created. Submit your ${payload.paymentMethod} TrxID in My Orders.`,
        type: 'order',
        orderId: orderRef.id,
        isRead: false,
        createdAt: now,
      });

      clearCart();
      return { orderId: orderRef.id, orderNumber };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'orders');
    }
  };

  const submitOrderPayment = async (payload: {
    order: Order;
    method: PaymentMethod;
    transactionId: string;
    senderNumber: string;
    amount: number;
    screenshotUrl?: string;
  }) => {
    if (!user) throw new Error('Sign in required.');
    const now = serverTimestamp();
    try {
      await addDoc(collection(db, 'payments'), {
        orderId: payload.order.id,
        orderNumber: payload.order.orderNumber,
        userId: user.uid,
        userEmail: user.email || '',
        method: payload.method,
        transactionId: payload.transactionId.trim(),
        senderNumber: payload.senderNumber.trim(),
        amount: Number(payload.amount),
        ...(payload.screenshotUrl ? { screenshotUrl: payload.screenshotUrl.trim() } : {}),
        status: 'pending',
        adminNote: '',
        createdAt: now,
        updatedAt: now,
      });

      await updateDoc(doc(db, 'orders', payload.order.id), {
        paymentMethod: payload.method,
        paymentStatus: 'submitted',
        updatedAt: now,
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'payments');
    }
  };

  const cancelMyOrder = async (orderId: string) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status: 'Cancelled',
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const markNotificationRead = async (notificationId: string) => {
    try {
      await updateDoc(doc(db, 'notifications', notificationId), { isRead: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `notifications/${notificationId}`);
    }
  };

  // Admin Operations
  const saveProduct = async (
    data: Omit<Product, 'id' | 'createdAt' | 'updatedAt' | 'salesCount'> & { salesCount?: number },
    existingId?: string
  ) => {
    const id =
      existingId ||
      `pack-${data.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 40)}-${Date.now().toString(36)}`;

    const originalPrice = Math.max(1, Number(data.originalPrice));
    const discountPrice = Math.min(originalPrice, Math.max(1, Number(data.discountPrice)));
    const payload = {
      id,
      name: data.name.trim().slice(0, 100),
      robuxAmount: Math.max(1, Math.round(Number(data.robuxAmount))),
      imageUrl: data.imageUrl.trim().slice(0, 500),
      originalPrice,
      discountPrice,
      description: data.description.trim().slice(0, 1000),
      stockStatus: data.stockStatus,
      stockCount: Math.max(0, Math.round(Number(data.stockCount))),
      category: data.category,
      isFeatured: Boolean(data.isFeatured),
      isActive: Boolean(data.isActive),
      salesCount: Math.max(0, Math.round(Number(data.salesCount ?? 0))),
      updatedAt: serverTimestamp(),
    };

    try {
      if (existingId) {
        await updateDoc(doc(db, 'products', existingId), payload);
      } else {
        await setDoc(doc(db, 'products', id), {
          ...payload,
          createdAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `products/${id}`);
    }
  };

  const deleteProduct = async (productId: string) => {
    try {
      await deleteDoc(doc(db, 'products', productId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `products/${productId}`);
    }
  };

  const updateOrderAdmin = async (orderId: string, status: OrderStatus, adminNotes: string) => {
    try {
      const targetOrder = orders.find((o) => o.id === orderId);
      await updateDoc(doc(db, 'orders', orderId), {
        status,
        adminNotes: adminNotes.trim().slice(0, 500),
        updatedAt: serverTimestamp(),
      });

      if (targetOrder) {
        await addDoc(collection(db, 'notifications'), {
          userId: targetOrder.userId,
          title: `Order ${targetOrder.orderNumber}: ${status}`,
          message:
            adminNotes.trim() ||
            `Your order for ${targetOrder.robloxUsername} status is now ${status}.`,
          type: 'order',
          orderId,
          isRead: false,
          createdAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const verifyOrRejectPayment = async (
    payment: PaymentSubmission,
    decision: 'verified' | 'rejected',
    adminNote: string
  ) => {
    if (!user) throw new Error('Admin login required.');
    const now = serverTimestamp();
    try {
      await updateDoc(doc(db, 'payments', payment.id), {
        status: decision,
        adminNote: adminNote.trim().slice(0, 500),
        verifiedBy: user.email || user.uid,
        updatedAt: now,
      });

      await updateDoc(doc(db, 'orders', payment.orderId), {
        paymentStatus: decision,
        ...(decision === 'verified' ? { status: 'Paid' } : {}),
        updatedAt: now,
      });

      await addDoc(collection(db, 'notifications'), {
        userId: payment.userId,
        title:
          decision === 'verified'
            ? `Payment Verified (${payment.orderNumber})`
            : `Payment Rejected (${payment.orderNumber})`,
        message:
          adminNote.trim() ||
          (decision === 'verified'
            ? `Your ${payment.method} payment of ৳${payment.amount} was verified.`
            : `Your ${payment.method} submission could not be verified. Please resubmit.`),
        type: 'payment',
        orderId: payment.orderId,
        isRead: false,
        createdAt: now,
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `payments/${payment.id}`);
    }
  };

  const saveCoupon = async (
    data: Omit<Coupon, 'id' | 'createdAt' | 'updatedAt' | 'usageCount'> & { usageCount?: number },
    existingId?: string
  ) => {
    const cleanCode = data.code.trim().toUpperCase().replace(/[^A-Z0-9_\-]/g, '');
    const id = existingId || cleanCode;
    const payload = {
      code: cleanCode,
      discountPercent: Math.min(90, Math.max(1, Math.round(Number(data.discountPercent)))),
      maxDiscount: Math.max(0, Number(data.maxDiscount || 0)),
      minOrderAmount: Math.max(0, Number(data.minOrderAmount || 0)),
      expiresAt: data.expiresAt.trim().slice(0, 40),
      isActive: Boolean(data.isActive),
      usageCount: Math.max(0, Math.round(Number(data.usageCount ?? 0))),
      updatedAt: serverTimestamp(),
    };

    try {
      if (existingId) {
        await updateDoc(doc(db, 'coupons', existingId), payload);
      } else {
        await setDoc(doc(db, 'coupons', id), {
          ...payload,
          createdAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `coupons/${id}`);
    }
  };

  const deleteCoupon = async (couponId: string) => {
    try {
      await deleteDoc(doc(db, 'coupons', couponId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `coupons/${couponId}`);
    }
  };

  const saveWebsiteSettings = async (next: WebsiteSettings) => {
    try {
      await setDoc(doc(db, 'website_settings', 'general'), {
        ...next,
        faqs: (next.faqs || []).slice(0, 20),
        reviews: (next.reviews || []).slice(0, 20),
        initialized: true,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'website_settings/general');
    }
  };

  const updateUserAdminControls = async (
    targetUid: string,
    updates: { role?: UserRole; isBlocked?: boolean }
  ) => {
    try {
      await updateDoc(doc(db, 'users', targetUid), {
        ...updates,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${targetUid}`);
    }
  };

  const uploadImageAsset = async (
    file: File,
    folder: 'products' | 'branding' | 'payments'
  ): Promise<string> => {
    if (!user) throw new Error('Authentication required for uploads.');
    if (file.size > 5 * 1024 * 1024) {
      throw new Error('Image must be smaller than 5 MB.');
    }
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const path =
      folder === 'payments'
        ? `payments/${user.uid}/${Date.now()}_${safeName}`
        : `${folder}/${Date.now()}_${safeName}`;
    const storageRef = ref(storage, path);
    await uploadBytes(storageRef, file);
    return getDownloadURL(storageRef);
  };

  // Before admin initializes Firestore for the first time, display catalog items from seedDefaults cleanly
  const effectiveProducts =
    isStoreInitialized || allProducts.length > 0
      ? products
      : (INITIAL_SEED_PRODUCTS as Product[]);

  const effectiveCoupons =
    isStoreInitialized || coupons.length > 0
      ? coupons
      : (INITIAL_SEED_COUPONS as Coupon[]);

  return (
    <StoreContext.Provider
      value={{
        settings,
        isStoreInitialized,
        loadingProducts,
        products: effectiveProducts,
        allProducts: isStoreInitialized || allProducts.length > 0 ? allProducts : effectiveProducts,
        coupons: effectiveCoupons,
        orders,
        payments,
        notifications,
        users,
        cart,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        seedInitialStoreData,
        placeOrderAndSubmitPayment,
        submitOrderPayment,
        cancelMyOrder,
        markNotificationRead,
        saveProduct,
        deleteProduct,
        updateOrderAdmin,
        verifyOrRejectPayment,
        saveCoupon,
        deleteCoupon,
        saveWebsiteSettings,
        updateUserAdminControls,
        uploadImageAsset,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
