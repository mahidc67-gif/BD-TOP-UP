import type { PaymentGateway, Product, SiteSettings } from '../types';

export const ADMIN_EMAIL = 'mahidc67@gmail.com';

export const GATEWAY_META: Record<
  PaymentGateway,
  {
    id: PaymentGateway;
    name: string;
    upperName: string;
    dialCode: string;
    accentColor: string;
    accentDark: string;
    logo: string;
  }
> = {
  bkash: {
    id: 'bkash',
    name: 'bKash',
    upperName: 'BKASH',
    dialCode: '*247#',
    accentColor: '#E2136E',
    accentDark: '#C10F5D',
    logo: '/assets/images/logo_bkash.png',
  },
  nagad: {
    id: 'nagad',
    name: 'Nagad',
    upperName: 'NAGAD',
    dialCode: '*167#',
    accentColor: '#F26522',
    accentDark: '#EA580C',
    logo: '/assets/images/logo_nagad.png',
  },
};

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  brandFirst: 'BD',
  brandSecond: 'Top up',
  logoUrl: '/assets/images/bd_topup_logo.png',
  noticeEnabled: true,
  noticeTitle: 'Notice:',
  noticeText:
    '১৮ বছরের নিচে কেউ অর্ডার করবেন না! বাবা/মা বা ফ্যামিলির টাকা চুরি করে অর্ডার করলে তার বিরুদ্ধে আইনগত ব্যবস্থা নেওয়া হবে!',
  heroBanners: [
    {
      id: 'banner-1',
      image: '/assets/images/hero_banner.png',
      title: 'দেশের সেরা দামে টপআপ করুন যত খুশি তত',
      linkProductId: 'uid-topup-bd',
    },
  ],
  bkashEnabled: true,
  bkashNumber: '01766201374',
  nagadEnabled: true,
  nagadNumber: '01766201374',
  helplinePhone: '01766201374',
  helplineHours: '9AM-12PM',
  whatsappNumber: '01766201374',
  telegramSupportUrl: 'https://t.me/BDTopupOfficial',
  telegramGroupUrl: 'https://t.me/BDTopupOfficial',
  supportEmail: 'support@bdtopup.com',
  facebookUrl: 'https://facebook.com',
  instagramUrl: 'https://instagram.com',
  youtubeUrl: 'https://youtube.com',
  appDownloadUrl: '',
  copyrightText: '© BD Top up 2026 | All Rights Reserved | Developed by Team BD Top up',
};

const DEFAULT_RULES = [
  'শুধুমাত্র Bangladesh সার্ভারে ID Code দিয়ে টপ আপ হবে',
  'Player ID ভুল দিয়ে Diamond না পেলে কর্তৃপক্ষ দায়ী নয়',
  'Order কমপ্লিট হওয়ার পরেও আইডিতে ডাইমন্ড না গেলে চেক করার জন্য ID Pass দিতে হবে',
  'অর্ডার Cancel হলে কি কারণে তা Cancel হয়েছে তা অর্ডার হিস্টোরিতে দেওয়া থাকে অনুগ্রহ পূর্বক দেখে পুনরায় সঠিক তথ্য দিয়ে অর্ডার করবেন।',
];

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'ff-likes',
    title: 'FF LIKES',
    banglaSubtitle: '২০০ লাইক ID CODE',
    categoryLabel: 'Game / Likes',
    image: '/assets/images/prod_ff_likes.png',
    requiresUid: true,
    uidLabel: 'এখানে গেমের আইডি কোড দিন',
    uidPlaceholder: 'এখানে গেমের আইডি কোড দিন',
    sortOrder: 1,
    active: true,
    packages: [
      { id: 'like-100', label: '100 Likes', price: 20 },
      { id: 'like-200', label: '200 Likes', price: 35 },
      { id: 'like-500', label: '500 Likes', price: 85 },
      { id: 'like-1000', label: '1000 Likes', price: 165 },
    ],
    rules: [
      'প্রতিদিন একটি আইডিতে সর্বোচ্চ ২০০ লাইক দেওয়া যাবে',
      'Player ID ভুল দিয়ে লাইক না পেলে কর্তৃপক্ষ দায়ী নয়',
      'অর্ডার দেওয়ার পর ৫–১৫ মিনিটের মধ্যে লাইক পৌঁছে যাবে',
      'অর্ডার Cancel হলে কারণ অর্ডার হিস্টোরিতে দেওয়া থাকবে।',
    ],
  },
  {
    id: 'uid-topup-bd',
    title: 'UID TOPUP (BD)',
    banglaSubtitle: 'ইউ আইডি TOPUP',
    categoryLabel: 'Game / Top up',
    image: '/assets/images/prod_uid_topup.png',
    requiresUid: true,
    uidLabel: 'এখানে গেমের আইডি কোড দিন',
    uidPlaceholder: 'এখানে গেমের আইডি কোড দিন',
    sortOrder: 2,
    active: true,
    packages: [
      { id: 'weekly', label: 'WEEKLY', price: 157 },
      { id: 'monthly', label: 'MONTHLY', price: 780 },
      { id: 'd-25', label: '25 Diamond', price: 22 },
      { id: 'd-50', label: '50 Diamond', price: 38 },
      { id: 'd-115', label: '115 Diamond', price: 79 },
      { id: 'd-240', label: '240 Diamond', price: 158 },
      { id: 'd-355', label: '355 Diamond', price: 237 },
      { id: 'd-480', label: '480 Diamond', price: 316 },
      { id: 'd-610', label: '610 Diamond', price: 400 },
      { id: 'd-850', label: '850 Diamond', price: 565 },
      { id: 'd-1240', label: '1240 Diamond', price: 800 },
      { id: 'd-2530', label: '2530 Diamond', price: 1600 },
      { id: 'd-5060', label: '5060 Diamond', price: 3200 },
      { id: 'd-10120', label: '10120 Diamond', price: 6400 },
    ],
    rules: DEFAULT_RULES,
  },
  {
    id: 'unipin',
    title: 'Unipin',
    banglaSubtitle: 'ইউনিপিন VOUCHER',
    categoryLabel: 'Voucher / Code',
    image: '/assets/images/prod_unipin.png',
    requiresUid: false,
    uidLabel: 'আপনার মোবাইল নম্বর অথবা ইমেইল দিন',
    uidPlaceholder: 'এখানে মোবাইল নম্বর দিন',
    sortOrder: 3,
    active: true,
    packages: [
      { id: 'up-20', label: '20 UC / BDMB', price: 22 },
      { id: 'up-36', label: '36 UC / BDMB', price: 38 },
      { id: 'up-80', label: '80 UC / BDMB', price: 78 },
      { id: 'up-160', label: '160 UC / BDMB', price: 156 },
      { id: 'up-405', label: '405 UC / BDMB', price: 392 },
      { id: 'up-810', label: '810 UC / BDMB', price: 785 },
      { id: 'up-1625', label: '1625 UC / BDMB', price: 1565 },
    ],
    rules: [
      'পেমেন্ট সম্পন্ন হলে My Codes সেকশনে ভাউচার কোড দেখতে পাবেন',
      'কোড রিডিম করার পর কোনো রিফান্ড প্রযোজ্য নয়',
      'Unipin BD Voucher শুধুমাত্র Bangladesh সার্ভারে কাজ করবে',
      'অর্ডার সমস্যা হলে Telegram সাপোর্টে যোগাযোগ করুন।',
    ],
  },
  {
    id: 'weekly-lite-bd',
    title: 'WEEKLY LITE (BD)',
    banglaSubtitle: 'উইকলি LITE',
    categoryLabel: 'Game / Membership',
    image: '/assets/images/prod_weekly_lite.png',
    requiresUid: true,
    uidLabel: 'এখানে গেমের আইডি কোড দিন',
    uidPlaceholder: 'এখানে গেমের আইডি কোড দিন',
    sortOrder: 4,
    active: true,
    packages: [
      { id: 'wl-1', label: 'Weekly Lite x1', price: 42 },
      { id: 'wl-2', label: 'Weekly Lite x2', price: 82 },
      { id: 'wl-3', label: 'Weekly Lite x3', price: 122 },
      { id: 'wl-5', label: 'Weekly Lite x5', price: 200 },
    ],
    rules: DEFAULT_RULES,
  },
  {
    id: 'level-up-pass',
    title: 'LEVEL UP PASS',
    banglaSubtitle: 'লেভেল আপ PASS',
    categoryLabel: 'Game / Pass',
    image: '/assets/images/prod_level_up_pass.png',
    requiresUid: true,
    uidLabel: 'এখানে গেমের আইডি কোড দিন',
    uidPlaceholder: 'এখানে গেমের আইডি কোড দিন',
    sortOrder: 5,
    active: true,
    packages: [
      { id: 'lv-6', label: 'Level 6 (120 Diamond)', price: 48 },
      { id: 'lv-10', label: 'Level 10 (200 Diamond)', price: 78 },
      { id: 'lv-15', label: 'Level 15 (200 Diamond)', price: 78 },
      { id: 'lv-20', label: 'Level 20 (200 Diamond)', price: 78 },
      { id: 'lv-25', label: 'Level 25 (200 Diamond)', price: 78 },
      { id: 'lv-30', label: 'Level 30 (350 Diamond)', price: 120 },
      { id: 'lv-full', label: 'Full Level Up (1270 Diamond)', price: 445 },
    ],
    rules: DEFAULT_RULES,
  },
  {
    id: 'weekly-monthly',
    title: 'WEEKLY / MONTHLY',
    banglaSubtitle: 'উইকলি MONTHLY',
    categoryLabel: 'Game / Membership',
    image: '/assets/images/prod_weekly_monthly.png',
    requiresUid: true,
    uidLabel: 'এখানে গেমের আইডি কোড দিন',
    uidPlaceholder: 'এখানে গেমের আইডি কোড দিন',
    sortOrder: 6,
    active: true,
    packages: [
      { id: 'wm-w1', label: 'WEEKLY x1', price: 157 },
      { id: 'wm-w2', label: 'WEEKLY x2', price: 312 },
      { id: 'wm-w3', label: 'WEEKLY x3', price: 468 },
      { id: 'wm-m1', label: 'MONTHLY x1', price: 780 },
      { id: 'wm-combo', label: 'WEEKLY + MONTHLY', price: 935 },
    ],
    rules: DEFAULT_RULES,
  },
  {
    id: 'indonesia-topup',
    title: 'INDONESIA TOPUP',
    banglaSubtitle: 'ইন্দোনেশিয়া TOPUP',
    categoryLabel: 'Indonesia Server',
    image: '/assets/images/prod_indonesia_topup.png',
    requiresUid: true,
    uidLabel: 'এখানে ইন্দোনেশিয়া আইডি কোড দিন',
    uidPlaceholder: 'এখানে গেমের আইডি কোড দিন',
    sortOrder: 7,
    active: true,
    packages: [
      { id: 'id-70', label: '70 Diamond (ID)', price: 65 },
      { id: 'id-140', label: '140 Diamond (ID)', price: 125 },
      { id: 'id-355', label: '355 Diamond (ID)', price: 310 },
      { id: 'id-720', label: '720 Diamond (ID)', price: 620 },
      { id: 'id-weekly', label: 'Weekly Membership (ID)', price: 195 },
    ],
    rules: [
      'শুধুমাত্র Indonesia সার্ভারে ID Code দিয়ে টপ আপ হবে',
      'Player ID ভুল দিয়ে Diamond না পেলে কর্তৃপক্ষ দায়ী নয়',
      'Bangladesh সার্ভারে অর্ডার করলে রিফান্ড করা হবে না',
      'অর্ডার Cancel হলে কারণ অর্ডার হিস্টোরিতে দেওয়া থাকবে।',
    ],
  },
];

export const TUTORIAL_ITEMS = [
  {
    id: 'tut-1',
    title: 'কিভাবে UID দিয়ে Free Fire ডায়মন্ড টপআপ করবেন?',
    duration: '01:45',
    steps: [
      'হোম পেজ থেকে "UID TOPUP (BD)" সিলেক্ট করুন।',
      'আপনার পছন্দের ডায়মন্ড বা মেম্বারশিপ প্যাকেজ বেছে নিন।',
      'সঠিক গেম Player UID দিয়ে সাবধানতার সাথে যাচাই করুন।',
      'Wallet Pay অথবা bKash/Nagad দিয়ে অর্ডার করুন — অর্ডারটি Processing অবস্থায় থাকবে এবং দ্রুত সম্পন্ন হবে।',
    ],
  },
  {
    id: 'tut-2',
    title: 'কিভাবে bKash ও Nagad দিয়ে Add Money করবেন?',
    duration: '01:20',
    steps: [
      'নিচের মেনু থেকে "Add Money" বাটনে ক্লিক করুন।',
      'টাকার পরিমাণ লিখে "Click Here To Add Money" চাপুন।',
      'bKash বা Nagad সিলেক্ট করে দেখানো নম্বরে Send Money করুন।',
      'Transaction ID বসিয়ে "VERIFY" বাটনে ক্লিক করুন — যাচাই শেষে ব্যালেন্স যোগ হবে।',
    ],
  },
  {
    id: 'tut-3',
    title: 'কিভাবে Unipin Voucher কোড রিডিম করবেন?',
    duration: '02:10',
    steps: [
      'Unipin ক্যাটাগরি থেকে প্রয়োজনীয় UC ভাউচার অর্ডার করুন।',
      'অর্ডারটি Processing থেকে Completed হলে "My Codes" মেনু থেকে কোড কপি করুন।',
      'অফিসিয়াল রিডিম পেজে গিয়ে আপনার Player UID দিন এবং কোড পেস্ট করুন।',
    ],
  },
];

export const AVATAR_COLORS = [
  '#0F47C6',
  '#B8165A',
  '#0891B2',
  '#047868',
  '#7C3AED',
  '#C2410C',
  '#0369A1',
  '#15803D',
  '#BE123C',
];

export function formatRelativeTime(ms: number): string {
  if (!ms) return 'এইমাত্র';
  const diffSec = Math.floor((Date.now() - ms) / 1000);
  if (diffSec < 60) return 'এইমাত্র';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} মিনিট আগে`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} ঘণ্টা আগে`;
  const date = new Date(ms);
  return date.toLocaleDateString('bn-BD', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function sanitizeUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('data:image/')
  ) {
    return trimmed;
  }
  return '';
}
