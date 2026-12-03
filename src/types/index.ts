import type { Timestamp } from 'firebase/firestore';

export type PortalType = 'exterior' | 'interior';

export type OrderStatus =
  | 'Order Placed'
  | 'Order Confirmed'
  | 'Processing'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export type PaymentMethod = 'COD' | 'UPI' | 'GATEWAY_SANDBOX';

export type PaymentStatus =
  | 'pending_cod'
  | 'awaiting_upi_verification'
  | 'sandbox_authorized'
  | 'paid'
  | 'failed'
  | 'refunded';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone?: string;
  photoURL?: string;
  wishlist?: string[];
  createdAt?: Timestamp | Date;
  updatedAt?: Timestamp | Date;
}

export interface Category {
  id: string;
  name: string;
  portal: PortalType;
  code?: string;
  description: string;
  subcategories?: string[];
  sortOrder: number;
  createdAt?: Timestamp | Date;
  updatedAt?: Timestamp | Date;
}

export interface Brand {
  id: string;
  name: string;
  origin: string;
  specialty?: string;
  createdAt?: Timestamp | Date;
}

export interface Vehicle {
  id: string;
  make: string;
  model: string;
  years: number[];
  fuelTypes: string[];
  createdAt?: Timestamp | Date;
}

export interface SelectedVehicle {
  make: string;
  model: string;
  year: number | '';
  fuelType: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  portal: PortalType;
  categoryId: string;
  categoryName: string;
  subcategory: string;
  brand: string;
  price: number;
  discountPrice: number;
  stock: number;
  rating: number;
  reviewCount: number;
  description: string;
  specifications?: string[];
  compatibility?: string[];
  compatibilityVerified: boolean;
  compatibilityNote?: string;
  imageUrl?: string;
  imageKind?: string;
  featured: boolean;
  bestSeller: boolean;
  isNewArrival: boolean;
  isSampleData: boolean;
  lastOrderId?: string;
  createdAt?: Timestamp | Date;
  updatedAt?: Timestamp | Date;
}

export interface CartLine {
  productId: string;
  quantity: number;
}

export interface Address {
  id?: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
  createdAt?: Timestamp | Date;
  updatedAt?: Timestamp | Date;
}

export interface OrderItem {
  productId: string;
  name: string;
  sku: string;
  price: number;
  quantity: number;
  imageUrl?: string;
  imageKind?: string;
}

export interface OrderStatusHistoryEntry {
  status: OrderStatus;
  note: string;
  timestamp: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: {
    fullName: string;
    phone: string;
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pincode: string;
  };
  items: OrderItem[];
  subtotal: number;
  discountAmount: number;
  couponCode?: string;
  deliveryCharge: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentReference?: string;
  status: OrderStatus;
  statusHistory: OrderStatusHistoryEntry[];
  createdAt?: Timestamp | Date;
  updatedAt?: Timestamp | Date;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  title: string;
  comment: string;
  createdAt?: Timestamp | Date;
  updatedAt?: Timestamp | Date;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  userId?: string;
  status: 'new' | 'in_review' | 'resolved';
  adminNotes?: string;
  createdAt?: Timestamp | Date;
  updatedAt?: Timestamp | Date;
}

export interface Coupon {
  id: string;
  code: string;
  description: string;
  discountPercent: number;
  maxDiscount: number;
  minOrderAmount: number;
  active: boolean;
  createdAt?: Timestamp | Date;
  updatedAt?: Timestamp | Date;
}

export interface Banner {
  id: string;
  title: string;
  subtitle?: string;
  ctaText?: string;
  ctaLink?: string;
  promoCode?: string;
  active: boolean;
  placement: 'announcement' | 'offer_strip';
  updatedAt?: Timestamp | Date;
}
