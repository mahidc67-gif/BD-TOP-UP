export type PaymentGateway = 'bkash' | 'nagad';

export type PaymentOption = 'wallet' | 'instant';

export type OrderStatus = 'Processing' | 'Completed' | 'Cancelled';

export type DepositStatus = 'Processing' | 'Approved' | 'Rejected';

export type ViewRoute =
  | 'home'
  | 'login'
  | 'product'
  | 'add-money'
  | 'manual-payment'
  | 'my-orders'
  | 'my-codes'
  | 'my-account'
  | 'admin'
  | 'tutorial'
  | 'contact';

export interface PackageTier {
  id: string;
  label: string;
  price: number;
}

export interface Product {
  id: string;
  title: string;
  banglaSubtitle: string;
  categoryLabel: string;
  image: string;
  requiresUid: boolean;
  uidLabel: string;
  uidPlaceholder: string;
  packages: PackageTier[];
  rules: string[];
  sortOrder?: number;
  active?: boolean;
}

export interface HeroBannerSlide {
  id: string;
  image: string;
  title: string;
  linkProductId: string;
}

export interface SiteSettings {
  brandFirst: string;
  brandSecond: string;
  logoUrl: string;
  noticeEnabled: boolean;
  noticeTitle: string;
  noticeText: string;
  heroBanners: HeroBannerSlide[];
  bkashEnabled: boolean;
  bkashNumber: string;
  nagadEnabled: boolean;
  nagadNumber: string;
  helplinePhone: string;
  helplineHours: string;
  whatsappNumber: string;
  telegramSupportUrl: string;
  telegramGroupUrl: string;
  supportEmail: string;
  facebookUrl: string;
  instagramUrl: string;
  youtubeUrl: string;
  appDownloadUrl: string;
  copyrightText: string;
}

export interface PublicOrderItem {
  id: string;
  userId: string;
  customerName: string;
  packageLabel: string;
  price: number;
  initial: string;
  bgColor: string;
  status: OrderStatus;
  createdAtMs: number;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  balance: number;
  createdAtMs?: number;
}

export interface UserOrder {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  productId: string;
  productTitle: string;
  packageId: string;
  packageLabel: string;
  price: number;
  playerUid: string;
  paymentMethod: 'Wallet Pay' | 'bKash' | 'Nagad';
  trxId: string;
  status: OrderStatus;
  cancelReason: string;
  createdAtMs: number;
}

export interface DepositRequest {
  id: string;
  userId: string;
  customerName: string;
  gateway: PaymentGateway;
  amount: number;
  trxId: string;
  receiverNumber: string;
  status: DepositStatus;
  createdAtMs: number;
}

export interface CodeVoucher {
  id: string;
  userId: string;
  orderId: string;
  productTitle: string;
  packageLabel: string;
  code: string;
  used: boolean;
  createdAtMs: number;
}
