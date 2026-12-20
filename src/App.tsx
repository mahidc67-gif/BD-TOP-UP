import { useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { AddMoneyView, type PaymentContext } from './components/AddMoneyView';
import { AdminPanelView } from './components/AdminPanelView';
import { BottomNav } from './components/BottomNav';
import { FloatingSupport } from './components/FloatingSupport';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { LoginView } from './components/LoginView';
import { ProductDetailView } from './components/ProductDetailView';
import {
  ContactView,
  MyAccountView,
  MyCodesView,
  MyOrdersView,
  TutorialView,
} from './components/SecondaryViews';
import {
  AVATAR_COLORS,
  DEFAULT_PRODUCTS,
  DEFAULT_SITE_SETTINGS,
} from './data/catalog';
import {
  auth,
  db,
  handleFirestoreError,
  isOwnerAdmin,
  OperationType,
} from './lib/firebase';
import type {
  CodeVoucher,
  DepositRequest,
  PackageTier,
  PaymentGateway,
  Product,
  PublicOrderItem,
  SiteSettings,
  UserOrder,
  UserProfile,
  ViewRoute,
} from './types';

function pickAvatarColor(seed: string): string {
  const hash = seed.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [latestOrders, setLatestOrders] = useState<PublicOrderItem[]>([]);

  const [myOrders, setMyOrders] = useState<UserOrder[]>([]);
  const [myCodes, setMyCodes] = useState<CodeVoucher[]>([]);
  const [myDeposits, setMyDeposits] = useState<DepositRequest[]>([]);

  const [noticeDismissed, setNoticeDismissed] = useState(false);
  const [view, setView] = useState<ViewRoute>('home');
  const [selectedProductId, setSelectedProductId] = useState<string>('uid-topup-bd');
  const [paymentAmount, setPaymentAmount] = useState<number>(100);
  const [paymentContext, setPaymentContext] = useState<PaymentContext | null>(null);
  const [pendingOrderDraft, setPendingOrderDraft] = useState<{
    product: Product;
    pkg: PackageTier;
    playerUid: string;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const isAdmin = isOwnerAdmin(authUser);
  const selectedProduct =
    products.find((p) => p.id === selectedProductId) || products[0] || DEFAULT_PRODUCTS[1];

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [view]);

  // 1. Live Public Site Settings
  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, 'settings', 'site'),
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          setSiteSettings({
            ...DEFAULT_SITE_SETTINGS,
            brandFirst: String(d.brandFirst || DEFAULT_SITE_SETTINGS.brandFirst),
            brandSecond: typeof d.brandSecond === 'string' ? d.brandSecond : DEFAULT_SITE_SETTINGS.brandSecond,
            logoUrl: String(d.logoUrl || DEFAULT_SITE_SETTINGS.logoUrl),
            noticeEnabled: d.noticeEnabled !== false,
            noticeTitle: String(d.noticeTitle ?? DEFAULT_SITE_SETTINGS.noticeTitle),
            noticeText: String(d.noticeText ?? DEFAULT_SITE_SETTINGS.noticeText),
            heroBanners: Array.isArray(d.heroBanners) && d.heroBanners.length > 0
              ? d.heroBanners
              : DEFAULT_SITE_SETTINGS.heroBanners,
            bkashEnabled: d.bkashEnabled !== false,
            bkashNumber: String(d.bkashNumber || DEFAULT_SITE_SETTINGS.bkashNumber),
            nagadEnabled: d.nagadEnabled !== false,
            nagadNumber: String(d.nagadNumber || DEFAULT_SITE_SETTINGS.nagadNumber),
            helplinePhone: String(d.helplinePhone || DEFAULT_SITE_SETTINGS.helplinePhone),
            helplineHours: String(d.helplineHours || DEFAULT_SITE_SETTINGS.helplineHours),
            whatsappNumber: String(d.whatsappNumber || DEFAULT_SITE_SETTINGS.whatsappNumber),
            telegramSupportUrl: String(d.telegramSupportUrl ?? DEFAULT_SITE_SETTINGS.telegramSupportUrl),
            telegramGroupUrl: String(d.telegramGroupUrl ?? DEFAULT_SITE_SETTINGS.telegramGroupUrl),
            supportEmail: String(d.supportEmail ?? DEFAULT_SITE_SETTINGS.supportEmail),
            facebookUrl: String(d.facebookUrl ?? DEFAULT_SITE_SETTINGS.facebookUrl),
            instagramUrl: String(d.instagramUrl ?? DEFAULT_SITE_SETTINGS.instagramUrl),
            youtubeUrl: String(d.youtubeUrl ?? DEFAULT_SITE_SETTINGS.youtubeUrl),
            appDownloadUrl: String(d.appDownloadUrl ?? ''),
            copyrightText: String(d.copyrightText || DEFAULT_SITE_SETTINGS.copyrightText),
          });
        }
      },
      (err) => {
        console.error('Settings load error:', err);
      }
    );
    return unsub;
  }, []);

  // 2. Live Storefront Products (merged with all 7 defaults so none ever disappear)
  useEffect(() => {
    const q = query(collection(db, 'products'), limit(50));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const merged = new Map<string, Product>();
        DEFAULT_PRODUCTS.forEach((p) => {
          merged.set(p.id, p);
        });

        snap.docs.forEach((d) => {
          const data = d.data();
          const fallback = merged.get(d.id);
          merged.set(d.id, {
            id: d.id,
            title: String(data.title || fallback?.title || ''),
            banglaSubtitle: String(data.banglaSubtitle ?? fallback?.banglaSubtitle ?? ''),
            categoryLabel: String(data.categoryLabel || fallback?.categoryLabel || 'Game / Top up'),
            image: String(data.image || fallback?.image || '/assets/images/prod_uid_topup.png'),
            requiresUid:
              typeof data.requiresUid === 'boolean'
                ? data.requiresUid
                : fallback?.requiresUid ?? true,
            uidLabel: String(
              data.uidLabel || fallback?.uidLabel || 'এখানে গেমের আইডি কোড দিন'
            ),
            uidPlaceholder: String(
              data.uidPlaceholder || fallback?.uidPlaceholder || 'এখানে গেমের আইডি কোড দিন'
            ),
            packages:
              Array.isArray(data.packages) && data.packages.length > 0
                ? data.packages
                : fallback?.packages || [],
            rules:
              Array.isArray(data.rules) && data.rules.length > 0
                ? data.rules
                : fallback?.rules || [],
            sortOrder: Number(data.sortOrder ?? fallback?.sortOrder ?? 100),
            active: data.active !== false,
          });
        });

        const list = Array.from(merged.values()).sort(
          (a, b) => (a.sortOrder ?? 100) - (b.sortOrder ?? 100)
        );
        setProducts(list);
      },
      (err) => {
        console.error('Products load error:', err);
        setProducts(DEFAULT_PRODUCTS);
      }
    );
    return unsub;
  }, []);

  // 3. Live Public Latest Orders (zero PII, latest 10)
  useEffect(() => {
    const q = query(
      collection(db, 'public_orders'),
      orderBy('createdAt', 'desc'),
      limit(10)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: PublicOrderItem[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            userId: String(data.userId || ''),
            customerName: String(data.customerName || 'Customer'),
            packageLabel: String(data.packageLabel || ''),
            price: Number(data.price || 0),
            initial: String(data.initial || 'U'),
            bgColor: String(data.bgColor || '#0F47C6'),
            status: (data.status as PublicOrderItem['status']) || 'Processing',
            createdAtMs: data.createdAt?.toMillis?.() || Date.now(),
          };
        });
        setLatestOrders(list);
      },
      (err) => {
        console.error('Public orders error:', err);
      }
    );
    return unsub;
  }, []);

  const ensureVerifiedUserProfile = async (u: User) => {
    if (!u.emailVerified) return;
    const userRef = doc(db, 'users', u.uid);
    try {
      const tokenResult = await u.getIdTokenResult();
      const verifiedEmail = String(tokenResult.claims.email || u.email || '')
        .trim()
        .slice(0, 160);
      if (!verifiedEmail) return;
      const safePhoto = u.photoURL && u.photoURL.length <= 500 ? u.photoURL : '';
      const safeName = (
        u.displayName ||
        verifiedEmail.split('@')[0] ||
        'Customer'
      ).slice(0, 80);

      await runTransaction(db, async (tx) => {
        const snap = await tx.get(userRef);
        if (!snap.exists()) {
          tx.set(userRef, {
            uid: u.uid,
            displayName: safeName,
            email: verifiedEmail,
            photoURL: safePhoto,
            balance: 0,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      });
    } catch (err) {
      console.error('User profile sync error:', err);
      showToast('অ্যাকাউন্ট প্রোফাইল তৈরি করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।');
    }
  };

  // 4. Auth State Gate + Ensure Real User Profile Document Exists
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setAuthUser(u);
      setIsEmailVerified(Boolean(u?.emailVerified));
      setAuthReady(true);
      if (!u) {
        setUserProfile(null);
        setMyOrders([]);
        setMyCodes([]);
        setMyDeposits([]);
        setView((prev) => (prev === 'admin' ? 'home' : prev));
        return;
      }

      if (u.emailVerified) {
        await ensureVerifiedUserProfile(u);
      }
    });
    return unsub;
  }, []);

  const handleCheckVerification = async () => {
    if (!auth.currentUser) return;
    try {
      await reload(auth.currentUser);
      await auth.currentUser.getIdToken(true);
      const refreshed = auth.currentUser;
      setAuthUser(refreshed);
      setIsEmailVerified(Boolean(refreshed.emailVerified));
      if (refreshed.emailVerified) {
        await ensureVerifiedUserProfile(refreshed);
        showToast('ইমেইল ভেরিফিকেশন সফল হয়েছে!');
      } else {
        showToast('এখনো ভেরিফাই হয়নি। আপনার Gmail Inbox/Spam চেক করুন।');
      }
    } catch (err) {
      console.error('Verification reload error:', err);
      showToast('চেক করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।');
    }
  };

  const handleResendVerification = async () => {
    if (!auth.currentUser) return;
    try {
      await sendEmailVerification(auth.currentUser);
      showToast('ভেরিফিকেশন ইমেইল আবার পাঠানো হয়েছে।');
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/too-many-requests') {
        showToast('একটু অপেক্ষা করে আবার চেষ্টা করুন।');
      } else {
        showToast('ইমেইল পাঠাতে সমস্যা হয়েছে।');
      }
    }
  };

  // 5. Private User Listeners (only attached when authenticated)
  useEffect(() => {
    if (!authReady || !authUser) return;
    const uid = authUser.uid;

    const unsubProfile = onSnapshot(
      doc(db, 'users', uid),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setUserProfile({
            uid: String(data.uid || uid),
            displayName: String(data.displayName || authUser.displayName || 'Customer'),
            email: String(data.email || authUser.email || ''),
            photoURL: String(data.photoURL || authUser.photoURL || ''),
            balance: Number(data.balance || 0),
            createdAtMs: data.createdAt?.toMillis?.() || Date.now(),
          });
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, `users/${uid}`)
    );

    const qOrders = query(
      collection(db, 'orders'),
      where('userId', '==', uid),
      limit(50)
    );
    const unsubOrders = onSnapshot(
      qOrders,
      (snap) => {
        const list: UserOrder[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              orderNumber: String(data.orderNumber || d.id),
              userId: String(data.userId || uid),
              customerName: String(data.customerName || ''),
              productId: String(data.productId || ''),
              productTitle: String(data.productTitle || ''),
              packageId: String(data.packageId || ''),
              packageLabel: String(data.packageLabel || ''),
              price: Number(data.price || 0),
              playerUid: String(data.playerUid || ''),
              paymentMethod: (data.paymentMethod as UserOrder['paymentMethod']) || 'Wallet Pay',
              trxId: String(data.trxId || ''),
              status: (data.status as UserOrder['status']) || 'Processing',
              cancelReason: String(data.cancelReason || ''),
              createdAtMs: data.createdAt?.toMillis?.() || Date.now(),
            };
          })
          .sort((a, b) => b.createdAtMs - a.createdAtMs);
        setMyOrders(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'orders')
    );

    const qDeposits = query(
      collection(db, 'deposits'),
      where('userId', '==', uid),
      limit(50)
    );
    const unsubDeposits = onSnapshot(
      qDeposits,
      (snap) => {
        const list: DepositRequest[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              userId: String(data.userId || uid),
              customerName: String(data.customerName || ''),
              gateway: (data.gateway === 'nagad' ? 'nagad' : 'bkash') as PaymentGateway,
              amount: Number(data.amount || 0),
              trxId: String(data.trxId || ''),
              receiverNumber: String(data.receiverNumber || ''),
              status: (data.status as DepositRequest['status']) || 'Processing',
              createdAtMs: data.createdAt?.toMillis?.() || Date.now(),
            };
          })
          .sort((a, b) => b.createdAtMs - a.createdAtMs);
        setMyDeposits(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'deposits')
    );

    const qCodes = query(
      collection(db, 'codes'),
      where('userId', '==', uid),
      limit(50)
    );
    const unsubCodes = onSnapshot(
      qCodes,
      (snap) => {
        const list: CodeVoucher[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              userId: String(data.userId || uid),
              orderId: String(data.orderId || ''),
              productTitle: String(data.productTitle || ''),
              packageLabel: String(data.packageLabel || ''),
              code: String(data.code || ''),
              used: Boolean(data.used),
              createdAtMs: data.createdAt?.toMillis?.() || Date.now(),
            };
          })
          .sort((a, b) => b.createdAtMs - a.createdAtMs);
        setMyCodes(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'codes')
    );

    return () => {
      unsubProfile();
      unsubOrders();
      unsubDeposits();
      unsubCodes();
    };
  }, [authReady, authUser]);

  const navigate = (next: ViewRoute) => {
    if (next === 'admin' && !isAdmin) {
      setView('home');
      return;
    }
    if (
      !authUser &&
      (next === 'add-money' ||
        next === 'manual-payment' ||
        next === 'my-orders' ||
        next === 'my-codes' ||
        next === 'my-account')
    ) {
      setView('login');
      showToast('অনুগ্রহ করে প্রথমে Login করুন।');
      return;
    }
    if (next === 'add-money') {
      setPaymentContext(null);
      setPendingOrderDraft(null);
    }
    setView(next);
  };

  const handleLogout = async () => {
    await signOut(auth);
    showToast('সফলভাবে Logout হয়েছে।');
    setView('home');
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProductId(product.id);
    setView('product');
  };

  // Real Wallet Pay Order — ALWAYS created as "Processing" atomically!
  const handleCompleteWalletOrder = async (payload: {
    product: Product;
    pkg: PackageTier;
    playerUid: string;
  }): Promise<boolean> => {
    if (!authUser) {
      setView('login');
      return false;
    }
    if (!isEmailVerified) {
      setView('my-account');
      showToast('অর্ডার করতে আগে আপনার Gmail ভেরিফাই করুন।');
      return false;
    }
    if (!userProfile) {
      await ensureVerifiedUserProfile(authUser);
      showToast('প্রোফাইল লোড হচ্ছে, কয়েক সেকেন্ড পর আবার চেষ্টা করুন।');
      return false;
    }
    setSubmitting(true);
    const orderId = `ord-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const orderNumber = `BDT-${String(Date.now()).slice(-6)}`;
    const customerName = (userProfile.displayName || 'Customer').slice(0, 80);

    try {
      await runTransaction(db, async (tx) => {
        const userRef = doc(db, 'users', authUser.uid);
        const userSnap = await tx.get(userRef);
        if (!userSnap.exists()) {
          throw new Error('অ্যাকাউন্ট পাওয়া যায়নি।');
        }
        const currentBal = Number(userSnap.data().balance || 0);
        if (currentBal < payload.pkg.price) {
          throw new Error('আপনার ওয়ালেট ব্যালেন্স পর্যাপ্ত নয়।');
        }

        tx.update(userRef, {
          balance: Math.max(0, Math.round((currentBal - payload.pkg.price) * 100) / 100),
          updatedAt: serverTimestamp(),
        });

        tx.set(doc(db, 'orders', orderId), {
          id: orderId,
          orderNumber,
          userId: authUser.uid,
          customerName,
          productId: payload.product.id,
          productTitle: payload.product.title,
          packageId: payload.pkg.id,
          packageLabel: payload.pkg.label,
          price: payload.pkg.price,
          playerUid: payload.playerUid,
          paymentMethod: 'Wallet Pay',
          trxId: '',
          status: 'Processing',
          cancelReason: '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        tx.set(doc(db, 'public_orders', orderId), {
          id: orderId,
          userId: authUser.uid,
          customerName,
          packageLabel: payload.pkg.label,
          price: payload.pkg.price,
          initial: customerName.charAt(0).toUpperCase() || 'U',
          bgColor: pickAvatarColor(authUser.uid),
          status: 'Processing',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });

      showToast('অর্ডার সফলভাবে গ্রহণ হয়েছে! স্ট্যাটাস: Processing');
      return true;
    } catch (err) {
      if (err instanceof Error && !err.message.includes('permission')) {
        showToast(err.message);
      } else {
        handleFirestoreError(err, OperationType.WRITE, `orders/${orderId}`);
      }
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  // Real bKash / Nagad Instant Pay Order OR Add Money Deposit — ALWAYS "Processing"!
  const handleVerifySubmission = async (payload: {
    gateway: PaymentGateway;
    amount: number;
    trxId: string;
    receiverNumber: string;
  }): Promise<boolean> => {
    if (!authUser) {
      setView('login');
      return false;
    }
    if (!isEmailVerified) {
      setView('my-account');
      showToast('পেমেন্ট জমা দিতে আগে আপনার Gmail ভেরিফাই করুন।');
      return false;
    }
    if (!userProfile) {
      await ensureVerifiedUserProfile(authUser);
      showToast('প্রোফাইল লোড হচ্ছে, কয়েক সেকেন্ড পর আবার চেষ্টা করুন।');
      return false;
    }
    setSubmitting(true);
    const methodLabel = payload.gateway === 'bkash' ? 'bKash' : 'Nagad';
    const customerName = (userProfile.displayName || 'Customer').slice(0, 80);

    try {
      if (paymentContext?.purpose === 'order' && pendingOrderDraft) {
        const orderId = `ord-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        const orderNumber = `BDT-${String(Date.now()).slice(-6)}`;

        const batch = writeBatch(db);
        batch.set(doc(db, 'orders', orderId), {
          id: orderId,
          orderNumber,
          userId: authUser.uid,
          customerName,
          productId: pendingOrderDraft.product.id,
          productTitle: pendingOrderDraft.product.title,
          packageId: pendingOrderDraft.pkg.id,
          packageLabel: pendingOrderDraft.pkg.label,
          price: pendingOrderDraft.pkg.price,
          playerUid: pendingOrderDraft.playerUid,
          paymentMethod: methodLabel,
          trxId: payload.trxId,
          status: 'Processing',
          cancelReason: '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        batch.set(doc(db, 'public_orders', orderId), {
          id: orderId,
          userId: authUser.uid,
          customerName,
          packageLabel: pendingOrderDraft.pkg.label,
          price: pendingOrderDraft.pkg.price,
          initial: customerName.charAt(0).toUpperCase() || 'U',
          bgColor: pickAvatarColor(authUser.uid),
          status: 'Processing',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        await batch.commit();
        setPendingOrderDraft(null);
        showToast('অর্ডার গ্রহণ হয়েছে! স্ট্যাটাস: Processing');
        return true;
      }

      const depositId = `dep-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      await setDoc(doc(db, 'deposits', depositId), {
        id: depositId,
        userId: authUser.uid,
        customerName,
        gateway: payload.gateway,
        amount: payload.amount,
        trxId: payload.trxId,
        receiverNumber: payload.receiverNumber,
        status: 'Processing',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      showToast(`${methodLabel} Add Money রিকোয়েস্ট জমা হয়েছে (Processing)!`);
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'payments');
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleCodeUsed = async (item: CodeVoucher) => {
    try {
      await updateDoc(doc(db, 'codes', item.id), { used: !item.used });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `codes/${item.id}`);
    }
  };

  const showFooter = view === 'home' || view === 'login' || view === 'product';

  return (
    <div className="min-h-screen w-full bg-[#E9EFF9] flex justify-center">
      <div className="w-full max-w-[440px] min-h-screen bg-[#F4F7FC] shadow-[0_0_45px_rgba(6,20,66,0.1)] relative flex flex-col">
        <Header
          isLoggedIn={Boolean(authUser)}
          user={userProfile}
          siteSettings={siteSettings}
          onLogoClick={() => navigate('home')}
          onLoginClick={() => setView('login')}
          onWalletClick={() => navigate('add-money')}
          onAvatarClick={() => navigate('my-account')}
        />

        <main className={`flex-1 ${!showFooter ? 'pb-[76px]' : ''}`}>
          {view === 'home' && (
            <HomeView
              siteSettings={siteSettings}
              products={products}
              latestOrders={latestOrders}
              noticeDismissed={noticeDismissed}
              onDismissNotice={() => setNoticeDismissed(true)}
              onSelectProduct={handleSelectProduct}
              onSupportClick={() => setView('contact')}
              onDownloadAppClick={() =>
                showToast('অ্যাপ ডাউনলোড লিংক এখনো যুক্ত করা হয়নি।')
              }
            />
          )}

          {view === 'login' && (
            <LoginView
              onLoginSuccess={(needsVerification) => {
                if (needsVerification) {
                  showToast('অ্যাকাউন্ট তৈরি হয়েছে! দয়া করে Gmail ভেরিফাই করুন।');
                  setView('my-account');
                } else {
                  showToast('সফলভাবে Login সম্পন্ন হয়েছে!');
                  setView('home');
                }
              }}
            />
          )}

          {view === 'product' && selectedProduct && (
            <ProductDetailView
              product={selectedProduct}
              siteSettings={siteSettings}
              isLoggedIn={Boolean(authUser)}
              user={userProfile}
              submittingOrder={submitting}
              onRequireLogin={() => {
                setView('login');
                showToast('অর্ডার করতে প্রথমে Login করুন।');
              }}
              onHowToOrder={() => setView('tutorial')}
              onGoToAddMoney={() => navigate('add-money')}
              onGoToMyOrders={() => navigate('my-orders')}
              onProceedInstantPay={(payload) => {
                setPendingOrderDraft(payload);
                setPaymentAmount(payload.pkg.price);
                setPaymentContext({
                  purpose: 'order',
                  amount: payload.pkg.price,
                  title: `${payload.product.title} · ${payload.pkg.label}`,
                  subtitle: payload.playerUid,
                });
                setView('manual-payment');
              }}
              onCompleteWalletOrder={handleCompleteWalletOrder}
            />
          )}

          {(view === 'add-money' || view === 'manual-payment') && (
            <AddMoneyView
              mode={view === 'manual-payment' ? 'payment' : 'amount'}
              siteSettings={siteSettings}
              initialAmount={paymentAmount}
              paymentContext={paymentContext}
              deposits={myDeposits}
              submitting={submitting}
              onStartPayment={(amount) => {
                setPaymentAmount(amount);
                setPendingOrderDraft(null);
                setPaymentContext({
                  purpose: 'add-money',
                  amount,
                  title: `Add Money to ${siteSettings.brandFirst} ${siteSettings.brandSecond} Wallet`,
                });
                setView('manual-payment');
              }}
              onBackToAmount={() => {
                if (paymentContext?.purpose === 'order') {
                  setView('product');
                } else {
                  setView('add-money');
                }
              }}
              onGoToMyOrders={() => navigate('my-orders')}
              onVerifySubmission={handleVerifySubmission}
            />
          )}

          {view === 'my-orders' && <MyOrdersView orders={myOrders} />}

          {view === 'my-codes' && (
            <MyCodesView codes={myCodes} onToggleUsed={handleToggleCodeUsed} />
          )}

          {view === 'my-account' && authUser && (
            <MyAccountView
              user={
                userProfile || {
                  uid: authUser.uid,
                  displayName:
                    authUser.displayName ||
                    authUser.email?.split('@')[0] ||
                    'Customer',
                  email: authUser.email || '',
                  photoURL: authUser.photoURL || '',
                  balance: 0,
                  createdAtMs: Date.now(),
                }
              }
              isAdmin={isAdmin}
              emailVerified={isEmailVerified}
              ordersCount={myOrders.length}
              deposits={myDeposits}
              onAddMoney={() => navigate('add-money')}
              onViewOrders={() => navigate('my-orders')}
              onOpenAdmin={() => navigate('admin')}
              onResendVerification={() => void handleResendVerification()}
              onCheckVerification={() => void handleCheckVerification()}
              onLogout={() => void handleLogout()}
            />
          )}

          {/* STRICT OWNER-ONLY RENDER GUARD */}
          {view === 'admin' && isAdmin && (
            <AdminPanelView
              products={products}
              siteSettings={siteSettings}
              onNotify={showToast}
            />
          )}

          {view === 'tutorial' && <TutorialView />}

          {view === 'contact' && <ContactView siteSettings={siteSettings} />}
        </main>

        {showFooter && (
          <Footer
            siteSettings={siteSettings}
            onContactClick={() => setView('contact')}
            showCopyright={true}
            isLoggedIn={Boolean(authUser)}
          />
        )}

        {toast && (
          <div className="fixed top-[72px] left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-[400px] bg-[#061442] text-white text-[13.5px] font-medium px-4 py-2.5 rounded-[10px] shadow-xl text-center">
            {toast}
          </div>
        )}

        <FloatingSupport
          siteSettings={siteSettings}
          onOpenContact={() => setView('contact')}
        />

        <BottomNav
          isLoggedIn={Boolean(authUser)}
          currentView={view}
          onNavigate={navigate}
          onTopUpClick={() => {
            const target = products.find((p) => p.id === 'uid-topup-bd') || products[0];
            if (target) handleSelectProduct(target);
          }}
        />
      </div>
    </div>
  );
}
