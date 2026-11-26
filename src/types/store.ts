export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock';
export type ProductCategory = 'Standard' | 'Best Seller' | 'Special Offer' | 'Bulk Vault';
export type PaymentMethod = 'bKash' | 'Nagad' | 'Rocket';
export type PaymentVerificationStatus = 'unpaid' | 'submitted' | 'verified' | 'rejected';
export type OrderStatus = 'Pending' | 'Paid' | 'Processing' | 'Completed' | 'Cancelled' | 'Refunded';
export type UserRole = 'customer' | 'admin';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  robloxUsername?: string;
  phone?: string;
  role: UserRole;
  isBlocked: boolean;
  emailVerified: boolean;
  createdAt: unknown;
  updatedAt: unknown;
}

export interface Product {
  id: string;
  name: string;
  robuxAmount: number;
  imageUrl: string;
  originalPrice: number;
  discountPrice: number;
  description: string;
  stockStatus: StockStatus;
  stockCount: number;
  category: ProductCategory;
  isFeatured: boolean;
  isActive: boolean;
  salesCount: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  robuxAmount: number;
  unitPrice: number;
  quantity: number;
  imageUrl: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  userEmail: string;
  robloxUsername: string;
  items: OrderItem[];
  subtotal: number;
  discountAmount: number;
  couponCode?: string;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentVerificationStatus;
  status: OrderStatus;
  adminNotes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PaymentSubmission {
  id: string;
  orderId: string;
  orderNumber: string;
  userId: string;
  userEmail: string;
  method: PaymentMethod;
  transactionId: string;
  senderNumber: string;
  amount: number;
  screenshotUrl?: string;
  status: 'pending' | 'verified' | 'rejected';
  adminNote: string;
  verifiedBy?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Coupon {
  id: string;
  code: string;
  discountPercent: number;
  maxDiscount?: number;
  minOrderAmount: number;
  expiresAt: string;
  isActive: boolean;
  usageCount: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface ReviewItem {
  author: string;
  robloxHandle: string;
  rating: number;
  comment: string;
  verifiedPack: string;
}

export interface WebsiteSettings {
  siteName: string;
  logoUrl?: string;
  faviconUrl?: string;
  heroTitle: string;
  heroSubtitle: string;
  heroBannerUrl: string;
  heroCtaText: string;
  announcementText?: string;
  backgroundColor: string;
  primaryColor: string;
  secondaryColor: string;
  contactEmail?: string;
  contactPhone?: string;
  contactWhatsapp?: string;
  contactAddress?: string;
  bkashNumber: string;
  nagadNumber: string;
  rocketNumber: string;
  socialFacebook?: string;
  socialDiscord?: string;
  socialYoutube?: string;
  footerText: string;
  faqs: FaqItem[];
  reviews: ReviewItem[];
  maintenanceMode: boolean;
  maintenanceMessage?: string;
  initialized: boolean;
  updatedAt?: unknown;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'order' | 'payment' | 'system' | 'promo';
  orderId?: string;
  isRead: boolean;
  createdAt?: unknown;
}
