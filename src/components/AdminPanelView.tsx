import {
  Check,
  CheckCircle2,
  Copy,
  ImagePlus,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Settings,
  Shield,
  ShoppingBag,
  Trash2,
  Users,
  Wallet,
  X,
  XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { DEFAULT_PRODUCTS, formatRelativeTime } from '../data/catalog';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { compressImageToDataUrl, slugifyId } from '../lib/imageUtils';
import type {
  DepositRequest,
  HeroBannerSlide,
  PackageTier,
  Product,
  SiteSettings,
  UserOrder,
  UserProfile,
} from '../types';

type AdminTab = 'orders' | 'deposits' | 'products' | 'users' | 'settings';

interface AdminPanelViewProps {
  products: Product[];
  siteSettings: SiteSettings;
  onNotify: (msg: string) => void;
}

export function AdminPanelView({
  products,
  siteSettings,
  onNotify,
}: AdminPanelViewProps) {
  const [tab, setTab] = useState<AdminTab>('orders');
  const [orderFilter, setOrderFilter] = useState<'all' | 'Processing' | 'Completed' | 'Cancelled'>('all');

  const [allOrders, setAllOrders] = useState<UserOrder[]>([]);
  const [allDeposits, setAllDeposits] = useState<DepositRequest[]>([]);
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);

  // Per-order action drafts
  const [voucherDrafts, setVoucherDrafts] = useState<Record<string, string>>({});
  const [cancelReasonDrafts, setCancelReasonDrafts] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Product editor state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isNewProduct, setIsNewProduct] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);

  // User balance & add-user state
  const [balanceInputs, setBalanceInputs] = useState<Record<string, string>>({});
  const [showAddUser, setShowAddUser] = useState(false);
  const [newUserForm, setNewUserForm] = useState({
    uid: '',
    displayName: '',
    email: '',
    balance: '0',
  });

  // Site settings form state
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings>(siteSettings);
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    setSettingsDraft(siteSettings);
  }, [siteSettings]);

  // Live admin listeners (bounded queries)
  useEffect(() => {
    const qOrders = query(
      collection(db, 'orders'),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const unsubOrders = onSnapshot(
      qOrders,
      (snap) => {
        const list: UserOrder[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            orderNumber: String(data.orderNumber || d.id),
            userId: String(data.userId || ''),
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
        });
        setAllOrders(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'orders')
    );

    const qDeposits = query(
      collection(db, 'deposits'),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const unsubDeposits = onSnapshot(
      qDeposits,
      (snap) => {
        const list: DepositRequest[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            userId: String(data.userId || ''),
            customerName: String(data.customerName || ''),
            gateway: data.gateway === 'nagad' ? 'nagad' : 'bkash',
            amount: Number(data.amount || 0),
            trxId: String(data.trxId || ''),
            receiverNumber: String(data.receiverNumber || ''),
            status: (data.status as DepositRequest['status']) || 'Processing',
            createdAtMs: data.createdAt?.toMillis?.() || Date.now(),
          };
        });
        setAllDeposits(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'deposits')
    );

    const qUsers = query(collection(db, 'users'), limit(100));
    const unsubUsers = onSnapshot(
      qUsers,
      (snap) => {
        const list: UserProfile[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            uid: String(data.uid || d.id),
            displayName: String(data.displayName || 'Customer'),
            email: String(data.email || ''),
            photoURL: String(data.photoURL || ''),
            balance: Number(data.balance || 0),
            createdAtMs: data.createdAt?.toMillis?.() || Date.now(),
          };
        });
        setAllUsers(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'users')
    );

    return () => {
      unsubOrders();
      unsubDeposits();
      unsubUsers();
    };
  }, []);

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const el = document.createElement('textarea');
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1500);
  };

  // ---- ORDER ACTIONS ----
  const handleCompleteOrder = async (order: UserOrder) => {
    if (busyId) return;
    setBusyId(order.id);
    try {
      const batch = writeBatch(db);
      const orderRef = doc(db, 'orders', order.id);
      const pubRef = doc(db, 'public_orders', order.id);
      batch.update(orderRef, {
        status: 'Completed',
        cancelReason: '',
        updatedAt: serverTimestamp(),
      });
      batch.update(pubRef, {
        status: 'Completed',
        updatedAt: serverTimestamp(),
      });

      const voucherCode = (voucherDrafts[order.id] || '').trim();
      if (voucherCode.length >= 3) {
        const codeId = `code-${order.id}`;
        batch.set(doc(db, 'codes', codeId), {
          id: codeId,
          userId: order.userId,
          orderId: order.id,
          productTitle: order.productTitle,
          packageLabel: order.packageLabel,
          code: voucherCode,
          used: false,
          createdAt: serverTimestamp(),
        });
      }

      await batch.commit();
      onNotify(`অর্ডার ${order.orderNumber} Completed করা হয়েছে!`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${order.id}`);
    } finally {
      setBusyId(null);
    }
  };

  const handleCancelOrder = async (order: UserOrder) => {
    if (busyId) return;
    const reason = (cancelReasonDrafts[order.id] || '').trim() || 'ভুল তথ্য বা পেমেন্ট যাচাই হয়নি।';
    setBusyId(order.id);
    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'orders', order.id), {
        status: 'Cancelled',
        cancelReason: reason.slice(0, 240),
        updatedAt: serverTimestamp(),
      });
      batch.update(doc(db, 'public_orders', order.id), {
        status: 'Cancelled',
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      onNotify(`অর্ডার ${order.orderNumber} Cancelled করা হয়েছে।`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${order.id}`);
    } finally {
      setBusyId(null);
    }
  };

  // ---- DEPOSIT ACTIONS ----
  const handleApproveDeposit = async (dep: DepositRequest) => {
    if (busyId) return;
    setBusyId(dep.id);
    try {
      await runTransaction(db, async (tx) => {
        const depRef = doc(db, 'deposits', dep.id);
        const userRef = doc(db, 'users', dep.userId);
        const userSnap = await tx.get(userRef);
        const depSnap = await tx.get(depRef);

        if (!depSnap.exists() || depSnap.data().status !== 'Processing') {
          throw new Error('এই ডিপোজিটটি ইতিমধ্যে প্রসেস করা হয়েছে।');
        }
        if (!userSnap.exists()) {
          throw new Error('ইউজারের অ্যাকাউন্ট পাওয়া যায়নি।');
        }

        const currentBal = Number(userSnap.data().balance || 0);
        tx.update(depRef, {
          status: 'Approved',
          updatedAt: serverTimestamp(),
        });
        tx.update(userRef, {
          balance: Math.min(1000000, currentBal + dep.amount),
          updatedAt: serverTimestamp(),
        });
      });
      onNotify(`৳${dep.amount} সফলভাবে ${dep.customerName}-এর ওয়ালেটে যোগ হয়েছে!`);
    } catch (error) {
      if (error instanceof Error && !error.message.includes('permission')) {
        onNotify(error.message);
      } else {
        handleFirestoreError(error, OperationType.UPDATE, `deposits/${dep.id}`);
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleRejectDeposit = async (dep: DepositRequest) => {
    if (busyId) return;
    setBusyId(dep.id);
    try {
      await updateDoc(doc(db, 'deposits', dep.id), {
        status: 'Rejected',
        updatedAt: serverTimestamp(),
      });
      onNotify(`ডিপোজিট ${dep.trxId} Rejected করা হয়েছে।`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `deposits/${dep.id}`);
    } finally {
      setBusyId(null);
    }
  };

  // ---- PRODUCT ACTIONS ----
  const handleSyncDefaultProducts = async () => {
    setSavingProduct(true);
    try {
      const batch = writeBatch(db);
      DEFAULT_PRODUCTS.forEach((p, idx) => {
        batch.set(doc(db, 'products', p.id), {
          id: p.id,
          title: p.title,
          banglaSubtitle: p.banglaSubtitle,
          categoryLabel: p.categoryLabel,
          image: p.image,
          requiresUid: p.requiresUid,
          uidLabel: p.uidLabel,
          uidPlaceholder: p.uidPlaceholder,
          packages: p.packages,
          rules: p.rules,
          sortOrder: idx + 1,
          active: true,
          updatedAt: serverTimestamp(),
        });
      });
      await batch.commit();
      onNotify('সব ৭টি ডিফল্ট প্রোডাক্ট ডাটাবেসে সিঙ্ক হয়েছে!');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'products');
    } finally {
      setSavingProduct(false);
    }
  };

  const openNewProductEditor = () => {
    setIsNewProduct(true);
    setEditingProduct({
      id: `prod-${Date.now()}`,
      title: '',
      banglaSubtitle: '',
      categoryLabel: 'Game / Top up',
      image: '/assets/images/prod_uid_topup.png',
      requiresUid: true,
      uidLabel: 'এখানে গেমের আইডি কোড দিন',
      uidPlaceholder: 'এখানে গেমের আইডি কোড দিন',
      sortOrder: products.length + 1,
      active: true,
      packages: [{ id: `pkg-${Date.now()}`, label: '100 Diamond', price: 80 }],
      rules: ['শুধুমাত্র Bangladesh সার্ভারে ID Code দিয়ে টপ আপ হবে'],
    });
  };

  const handleProductImageUpload = async (file: File) => {
    if (!editingProduct) return;
    try {
      const dataUrl = await compressImageToDataUrl(file, 420, 420, 0.72);
      setEditingProduct({ ...editingProduct, image: dataUrl });
      onNotify('থাম্বনেল ছবি আপলোড প্রস্তুত! Save চাপুন।');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'ছবি আপলোড হয়নি।');
    }
  };

  const handleSaveProduct = async () => {
    if (!editingProduct) return;
    const title = editingProduct.title.trim();
    if (!title) {
      onNotify('প্রোডাক্টের নাম লিখুন।');
      return;
    }
    const cleanPackages: PackageTier[] = editingProduct.packages
      .map((pk, idx) => ({
        id: (pk.id || `pkg-${idx + 1}`).replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 48),
        label: pk.label.trim(),
        price: Number(pk.price),
      }))
      .filter((pk) => pk.label.length > 0 && pk.price > 0);

    if (cleanPackages.length === 0) {
      onNotify('কমপক্ষে ১টি সঠিক প্যাকেজ ও দাম দিন।');
      return;
    }

    const finalId = isNewProduct
      ? slugifyId(editingProduct.id || title)
      : editingProduct.id;

    setSavingProduct(true);
    try {
      await setDoc(doc(db, 'products', finalId), {
        id: finalId,
        title: title.slice(0, 80),
        banglaSubtitle: editingProduct.banglaSubtitle.trim().slice(0, 100),
        categoryLabel: (editingProduct.categoryLabel.trim() || 'Game / Top up').slice(0, 60),
        image: editingProduct.image.trim() || '/assets/images/prod_uid_topup.png',
        requiresUid: Boolean(editingProduct.requiresUid),
        uidLabel: (editingProduct.uidLabel.trim() || 'এখানে গেমের আইডি কোড দিন').slice(0, 120),
        uidPlaceholder: (editingProduct.uidPlaceholder.trim() || 'এখানে গেমের আইডি কোড দিন').slice(0, 120),
        packages: cleanPackages,
        rules: editingProduct.rules.map((r) => r.trim()).filter(Boolean).slice(0, 20),
        sortOrder: Number(editingProduct.sortOrder ?? products.length + 1),
        active: editingProduct.active !== false,
        updatedAt: serverTimestamp(),
      });
      setEditingProduct(null);
      onNotify('প্রোডাক্ট ও দাম সফলভাবে সেভ হয়েছে!');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `products/${finalId}`);
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    if (busyId) return;
    setBusyId(product.id);
    try {
      await deleteDoc(doc(db, 'products', product.id));
      onNotify(`${product.title} ডিলিট করা হয়েছে।`);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `products/${product.id}`);
    } finally {
      setBusyId(null);
    }
  };

  // ---- USER ACTIONS ----
  const handleAdjustBalance = async (target: UserProfile, delta: number | 'set') => {
    const raw = balanceInputs[target.uid];
    const num = Number(raw);
    if (Number.isNaN(num) || num < 0) {
      onNotify('সঠিক টাকার পরিমাণ লিখুন।');
      return;
    }
    const nextBalance =
      delta === 'set'
        ? Math.min(1000000, Math.max(0, num))
        : Math.min(1000000, Math.max(0, target.balance + delta * num));

    setBusyId(target.uid);
    try {
      await updateDoc(doc(db, 'users', target.uid), {
        balance: nextBalance,
        updatedAt: serverTimestamp(),
      });
      setBalanceInputs((prev) => ({ ...prev, [target.uid]: '' }));
      onNotify(`${target.displayName}-এর ব্যালেন্স আপডেট হয়েছে: ৳${nextBalance}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${target.uid}`);
    } finally {
      setBusyId(null);
    }
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const uid = slugifyId(newUserForm.uid || newUserForm.email.split('@')[0]);
    const name = newUserForm.displayName.trim();
    const email = newUserForm.email.trim();
    const bal = Number(newUserForm.balance) || 0;
    if (!name || !email.includes('@') || bal < 0) {
      onNotify('সঠিক নাম, ইমেইল এবং ব্যালেন্স দিন।');
      return;
    }
    setBusyId('add-user');
    try {
      await setDoc(doc(db, 'users', uid), {
        uid,
        displayName: name.slice(0, 80),
        email: email.slice(0, 160),
        photoURL: '',
        balance: Math.min(1000000, bal),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setNewUserForm({ uid: '', displayName: '', email: '', balance: '0' });
      setShowAddUser(false);
      onNotify('নতুন ইউজার সফলভাবে অ্যাড হয়েছে!');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `users/${uid}`);
    } finally {
      setBusyId(null);
    }
  };

  // ---- SITE SETTINGS ACTIONS ----
  const handleSettingsImageUpload = async (
    file: File,
    target: 'logo' | { bannerIdx: number }
  ) => {
    try {
      const dataUrl =
        target === 'logo'
          ? await compressImageToDataUrl(file, 260, 260, 0.78)
          : await compressImageToDataUrl(file, 720, 340, 0.68);

      if (target === 'logo') {
        setSettingsDraft((prev) => ({ ...prev, logoUrl: dataUrl }));
      } else {
        setSettingsDraft((prev) => {
          const next = [...prev.heroBanners];
          next[target.bannerIdx] = {
            ...next[target.bannerIdx],
            image: dataUrl,
          };
          return { ...prev, heroBanners: next };
        });
      }
      onNotify('ছবি প্রস্তুত! নিচের "Save All Settings" বাটনে ক্লিক করুন।');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'ছবি আপলোড হয়নি।');
    }
  };

  const handleSaveSettings = async () => {
    setSavingSettings(true);
    try {
      await setDoc(doc(db, 'settings', 'site'), {
        brandFirst: (settingsDraft.brandFirst.trim() || 'BD').slice(0, 24),
        brandSecond: settingsDraft.brandSecond.trim().slice(0, 32),
        logoUrl: settingsDraft.logoUrl.trim() || '/assets/images/bd_topup_logo.png',
        noticeEnabled: Boolean(settingsDraft.noticeEnabled),
        noticeTitle: settingsDraft.noticeTitle.trim().slice(0, 40),
        noticeText: settingsDraft.noticeText.trim().slice(0, 500),
        heroBanners: settingsDraft.heroBanners
          .filter((b) => b.image.trim().length > 0)
          .slice(0, 10)
          .map((b, i) => ({
            id: b.id || `banner-${i + 1}`,
            image: b.image.trim(),
            title: b.title.trim().slice(0, 120),
            linkProductId: b.linkProductId || 'uid-topup-bd',
          })),
        bkashEnabled: Boolean(settingsDraft.bkashEnabled),
        bkashNumber: settingsDraft.bkashNumber.trim().slice(0, 20),
        nagadEnabled: Boolean(settingsDraft.nagadEnabled),
        nagadNumber: settingsDraft.nagadNumber.trim().slice(0, 20),
        helplinePhone: settingsDraft.helplinePhone.trim().slice(0, 24),
        helplineHours: settingsDraft.helplineHours.trim().slice(0, 40),
        whatsappNumber: settingsDraft.whatsappNumber.trim().slice(0, 24),
        telegramSupportUrl: settingsDraft.telegramSupportUrl.trim().slice(0, 240),
        telegramGroupUrl: settingsDraft.telegramGroupUrl.trim().slice(0, 240),
        supportEmail: settingsDraft.supportEmail.trim().slice(0, 120),
        facebookUrl: settingsDraft.facebookUrl.trim().slice(0, 240),
        instagramUrl: settingsDraft.instagramUrl.trim().slice(0, 240),
        youtubeUrl: settingsDraft.youtubeUrl.trim().slice(0, 240),
        appDownloadUrl: settingsDraft.appDownloadUrl.trim().slice(0, 240),
        copyrightText: settingsDraft.copyrightText.trim().slice(0, 180),
        updatedAt: serverTimestamp(),
      });
      onNotify('সব সেটিংস সফলভাবে আপডেট হয়েছে!');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'settings/site');
    } finally {
      setSavingSettings(false);
    }
  };

  const processingOrdersCount = allOrders.filter((o) => o.status === 'Processing').length;
  const processingDepositsCount = allDeposits.filter((d) => d.status === 'Processing').length;
  const filteredOrders =
    orderFilter === 'all'
      ? allOrders
      : allOrders.filter((o) => o.status === orderFilter);

  const tabs: { id: AdminTab; label: string; badge?: number; icon: React.ReactNode }[] = [
    { id: 'orders', label: 'Orders', badge: processingOrdersCount, icon: <ShoppingBag className="w-4 h-4" /> },
    { id: 'deposits', label: 'Deposits', badge: processingDepositsCount, icon: <Wallet className="w-4 h-4" /> },
    { id: 'products', label: 'Products', icon: <Package className="w-4 h-4" /> },
    { id: 'users', label: 'Users', icon: <Users className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="bg-[#F4F7FC] px-2.5 pt-3 pb-10 min-h-[600px] space-y-3">
      {/* Header Banner */}
      <div className="bg-[#061442] text-white rounded-[12px] px-4 py-3.5 shadow-md flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-[9px] bg-[#1D4ED8] flex items-center justify-center shrink-0">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-ui-serif text-[18px] font-bold leading-tight">
              Admin Control Panel
            </h1>
            <p className="text-[11.5px] text-white/75">
              A to Z Full Store Management
            </p>
          </div>
        </div>
        <div className="text-right text-[11px] text-white/80 tabular-nums">
          <p>{processingOrdersCount} Orders</p>
          <p>{processingDepositsCount} Deposits</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-5 gap-1 bg-white p-1 rounded-[10px] border border-[#DCE5F4] shadow-sm">
        {tabs.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 py-2 rounded-[7px] text-[10.5px] font-bold transition-all cursor-pointer ${
                active
                  ? 'bg-[#0F47C6] text-white shadow-sm'
                  : 'text-[#334155] hover:bg-[#F1F5F9]'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
              {Boolean(t.badge) && (
                <span className="absolute -top-1 -right-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#DC2626] text-white text-[9.5px] font-extrabold flex items-center justify-center">
                  {t.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ======== ORDERS TAB ======== */}
      {tab === 'orders' && (
        <div className="space-y-3">
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {(['all', 'Processing', 'Completed', 'Cancelled'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setOrderFilter(f)}
                className={`px-3 py-1.5 rounded-full text-[12px] font-bold whitespace-nowrap cursor-pointer border ${
                  orderFilter === f
                    ? 'bg-[#0F47C6] text-white border-[#0F47C6]'
                    : 'bg-white text-[#334155] border-[#CBD5E1]'
                }`}
              >
                {f === 'all' ? `All (${allOrders.length})` : f}
              </button>
            ))}
          </div>

          {filteredOrders.length === 0 ? (
            <div className="bg-white rounded-[10px] border border-[#DCE5F4] p-8 text-center text-[14px] text-[#64748B]">
              এই তালিকায় কোনো অর্ডার নেই।
            </div>
          ) : (
            filteredOrders.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-[10px] border border-[#DCE5F4] shadow-sm p-3.5 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[14.5px] font-bold text-[#0F172A]">
                      {order.productTitle} — {order.packageLabel}
                    </p>
                    <p className="text-[12px] text-[#64748B] tabular-nums">
                      #{order.orderNumber} · {order.customerName} · {formatRelativeTime(order.createdAtMs)}
                    </p>
                  </div>
                  <span
                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full shrink-0 ${
                      order.status === 'Completed'
                        ? 'bg-[#1FC45A] text-white'
                        : order.status === 'Cancelled'
                        ? 'bg-[#FEE2E2] text-[#B91C1C]'
                        : 'bg-[#DBEAFE] text-[#1D4ED8]'
                    }`}
                  >
                    {order.status}
                  </span>
                </div>

                <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-[7px] px-3 py-2 text-[12.5px] space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#0F172A] tabular-nums truncate">
                      UID/Info: {order.playerUid}
                    </span>
                    <button
                      type="button"
                      onClick={() => copyText(order.id, order.playerUid)}
                      className="inline-flex items-center gap-1 text-[#0F47C6] font-bold text-[11.5px] cursor-pointer shrink-0"
                    >
                      {copiedId === order.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedId === order.id ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <div className="flex items-center justify-between text-[#475569]">
                    <span>Method: <strong>{order.paymentMethod}</strong></span>
                    <span className="font-extrabold text-[#0F47C6] tabular-nums">৳{order.price}</span>
                  </div>
                  {order.trxId && (
                    <p className="text-[#0F172A] font-semibold tabular-nums">
                      TrxID: {order.trxId}
                    </p>
                  )}
                </div>

                {order.status === 'Processing' && (
                  <div className="space-y-2 pt-1">
                    <input
                      type="text"
                      value={voucherDrafts[order.id] || ''}
                      onChange={(e) =>
                        setVoucherDrafts((prev) => ({ ...prev, [order.id]: e.target.value }))
                      }
                      placeholder="Voucher Code (ঐচ্ছিক - Unipin হলে দিন)"
                      className="w-full h-[38px] px-3 rounded-[6px] border border-[#CBD5E1] text-[13px] focus:border-[#0F47C6] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={cancelReasonDrafts[order.id] || ''}
                      onChange={(e) =>
                        setCancelReasonDrafts((prev) => ({ ...prev, [order.id]: e.target.value }))
                      }
                      placeholder="Cancel করার কারণ (Cancel করলে)"
                      className="w-full h-[38px] px-3 rounded-[6px] border border-[#CBD5E1] text-[13px] focus:border-[#DC2626] focus:outline-none"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={busyId === order.id}
                        onClick={() => handleCompleteOrder(order)}
                        className="h-[40px] rounded-[7px] bg-[#16A34A] hover:bg-[#15803D] text-white font-bold text-[13.5px] flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Complete</span>
                      </button>
                      <button
                        type="button"
                        disabled={busyId === order.id}
                        onClick={() => handleCancelOrder(order)}
                        className="h-[40px] rounded-[7px] bg-[#DC2626] hover:bg-[#B91C1C] text-white font-bold text-[13.5px] flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                      >
                        <XCircle className="w-4 h-4" />
                        <span>Cancel</span>
                      </button>
                    </div>
                  </div>
                )}

                {order.status === 'Cancelled' && order.cancelReason && (
                  <p className="text-[12px] text-[#B91C1C] bg-[#FEF2F2] rounded-[6px] px-2.5 py-1.5">
                    কারণ: {order.cancelReason}
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* ======== DEPOSITS TAB ======== */}
      {tab === 'deposits' && (
        <div className="space-y-2.5">
          {allDeposits.length === 0 ? (
            <div className="bg-white rounded-[10px] border border-[#DCE5F4] p-8 text-center text-[14px] text-[#64748B]">
              কোনো Add Money রিকোয়েস্ট নেই।
            </div>
          ) : (
            allDeposits.map((dep) => (
              <div
                key={dep.id}
                className="bg-white rounded-[10px] border border-[#DCE5F4] shadow-sm p-3.5 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-[15px] text-[#0F172A] tabular-nums">
                      {dep.gateway === 'bkash' ? 'bKash' : 'Nagad'} · ৳{dep.amount}
                    </p>
                    <p className="text-[12.5px] text-[#475569]">
                      {dep.customerName} · {formatRelativeTime(dep.createdAtMs)}
                    </p>
                    <p className="text-[12.5px] font-semibold text-[#0F47C6] tabular-nums mt-0.5">
                      TrxID: {dep.trxId}
                    </p>
                  </div>
                  <span
                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                      dep.status === 'Approved'
                        ? 'bg-[#DCFCE7] text-[#15803D]'
                        : dep.status === 'Rejected'
                        ? 'bg-[#FEE2E2] text-[#B91C1C]'
                        : 'bg-[#DBEAFE] text-[#1D4ED8]'
                    }`}
                  >
                    {dep.status}
                  </span>
                </div>

                {dep.status === 'Processing' && (
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      disabled={busyId === dep.id}
                      onClick={() => handleApproveDeposit(dep)}
                      className="h-[38px] rounded-[7px] bg-[#16A34A] text-white font-bold text-[13px] cursor-pointer disabled:opacity-60"
                    >
                      Approve &amp; Add ৳{dep.amount}
                    </button>
                    <button
                      type="button"
                      disabled={busyId === dep.id}
                      onClick={() => handleRejectDeposit(dep)}
                      className="h-[38px] rounded-[7px] bg-[#DC2626] text-white font-bold text-[13px] cursor-pointer disabled:opacity-60"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* ======== PRODUCTS TAB ======== */}
      {tab === 'products' && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={openNewProductEditor}
              className="h-[42px] bg-[#0F47C6] text-white font-bold text-[13.5px] rounded-[8px] flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>নতুন প্রোডাক্ট</span>
            </button>
            <button
              type="button"
              disabled={savingProduct}
              onClick={handleSyncDefaultProducts}
              className="h-[42px] bg-white border border-[#0F47C6] text-[#0F47C6] font-bold text-[13px] rounded-[8px] flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Sync Defaults</span>
            </button>
          </div>

          {editingProduct && (
            <div className="bg-white rounded-[12px] border-2 border-[#0F47C6] p-3.5 space-y-3 shadow-md">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-[16px] text-[#061442]">
                  {isNewProduct ? 'নতুন প্রোডাক্ট যোগ করুন' : `Edit: ${editingProduct.title}`}
                </h2>
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="w-8 h-8 rounded-full bg-[#F1F5F9] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2.5 text-[13px]">
                <input
                  type="text"
                  value={editingProduct.title}
                  onChange={(e) => setEditingProduct({ ...editingProduct, title: e.target.value })}
                  placeholder="Product Title (e.g. UID TOPUP (BD))"
                  className="w-full h-[40px] px-3 rounded-[7px] border border-[#CBD5E1]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={editingProduct.categoryLabel}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, categoryLabel: e.target.value })
                    }
                    placeholder="Category"
                    className="w-full h-[40px] px-3 rounded-[7px] border border-[#CBD5E1]"
                  />
                  <input
                    type="number"
                    value={editingProduct.sortOrder ?? 1}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, sortOrder: Number(e.target.value) })
                    }
                    placeholder="Order #"
                    className="w-full h-[40px] px-3 rounded-[7px] border border-[#CBD5E1]"
                  />
                </div>

                {/* Thumbnail URL or Upload */}
                <div className="flex items-center gap-2.5">
                  <img
                    src={editingProduct.image}
                    alt="Preview"
                    className="w-14 h-14 rounded-[8px] object-cover border border-[#CBD5E1] shrink-0 bg-[#061D49]"
                  />
                  <div className="flex-1 space-y-1.5 min-w-0">
                    <input
                      type="text"
                      value={editingProduct.image}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, image: e.target.value })
                      }
                      placeholder="Thumbnail Image URL"
                      className="w-full h-[36px] px-2.5 rounded-[6px] border border-[#CBD5E1] text-[12px]"
                    />
                    <label className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#0F47C6] cursor-pointer">
                      <ImagePlus className="w-3.5 h-3.5" />
                      <span>ফোন থেকে থাম্বনেল আপলোড করুন</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) void handleProductImageUpload(file);
                        }}
                      />
                    </label>
                  </div>
                </div>

                <div className="flex items-center gap-4 py-1">
                  <label className="flex items-center gap-1.5 font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingProduct.active !== false}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, active: e.target.checked })
                      }
                    />
                    <span>Active</span>
                  </label>
                  <label className="flex items-center gap-1.5 font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingProduct.requiresUid}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, requiresUid: e.target.checked })
                      }
                    />
                    <span>Requires Game UID</span>
                  </label>
                </div>

                {/* Packages manager */}
                <div className="border-t border-[#E2E8F0] pt-2.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#061442]">Packages &amp; Prices (৳)</span>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingProduct({
                          ...editingProduct,
                          packages: [
                            ...editingProduct.packages,
                            { id: `pkg-${Date.now()}`, label: '', price: 0 },
                          ],
                        })
                      }
                      className="text-[12px] font-bold text-[#0F47C6] cursor-pointer"
                    >
                      + Add Package
                    </button>
                  </div>

                  {editingProduct.packages.map((pkg, i) => (
                    <div key={pkg.id + i} className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={pkg.label}
                        onChange={(e) => {
                          const next = [...editingProduct.packages];
                          next[i] = { ...next[i], label: e.target.value };
                          setEditingProduct({ ...editingProduct, packages: next });
                        }}
                        placeholder="Package name"
                        className="flex-1 h-[36px] px-2.5 rounded-[6px] border border-[#CBD5E1]"
                      />
                      <input
                        type="number"
                        value={pkg.price}
                        onChange={(e) => {
                          const next = [...editingProduct.packages];
                          next[i] = { ...next[i], price: Number(e.target.value) };
                          setEditingProduct({ ...editingProduct, packages: next });
                        }}
                        placeholder="৳"
                        className="w-[82px] h-[36px] px-2 rounded-[6px] border border-[#CBD5E1] tabular-nums"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setEditingProduct({
                            ...editingProduct,
                            packages: editingProduct.packages.filter((_, idx) => idx !== i),
                          })
                        }
                        className="w-8 h-8 rounded-[6px] bg-[#FEF2F2] text-[#DC2626] flex items-center justify-center shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Rules editor */}
                <div className="border-t border-[#E2E8F0] pt-2.5 space-y-1.5">
                  <span className="font-bold text-[#061442] block">Rules (প্রতি লাইনে একটি নিয়ম)</span>
                  <textarea
                    rows={3}
                    value={editingProduct.rules.join('\n')}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        rules: e.target.value.split('\n'),
                      })
                    }
                    className="w-full p-2.5 rounded-[7px] border border-[#CBD5E1] text-[12.5px]"
                  />
                </div>

                <button
                  type="button"
                  disabled={savingProduct}
                  onClick={handleSaveProduct}
                  className="w-full h-[42px] bg-[#16A34A] text-white font-bold rounded-[8px] flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-4 h-4" />
                  <span>{savingProduct ? 'Saving...' : 'Save Product & Prices'}</span>
                </button>
              </div>
            </div>
          )}

          <div className="space-y-2">
            {products.map((prod) => (
              <div
                key={prod.id}
                className="bg-white rounded-[10px] border border-[#DCE5F4] p-2.5 flex items-center gap-3"
              >
                <img
                  src={prod.image}
                  alt={prod.title}
                  className="w-12 h-12 rounded-[8px] object-cover shrink-0 bg-[#061D49]"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-[14px] text-[#0F172A] truncate">
                    {prod.title}
                  </p>
                  <p className="text-[12px] text-[#64748B]">
                    {prod.packages.length} packages · {prod.active === false ? 'Hidden' : 'Active'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsNewProduct(false);
                    setEditingProduct({ ...prod, packages: prod.packages.map((p) => ({ ...p })), rules: [...prod.rules] });
                  }}
                  className="w-9 h-9 rounded-[7px] bg-[#EFF6FF] text-[#0F47C6] flex items-center justify-center cursor-pointer"
                  aria-label={`Edit ${prod.title}`}
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={busyId === prod.id}
                  onClick={() => handleDeleteProduct(prod)}
                  className="w-9 h-9 rounded-[7px] bg-[#FEF2F2] text-[#DC2626] flex items-center justify-center cursor-pointer"
                  aria-label={`Delete ${prod.title}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ======== USERS TAB ======== */}
      {tab === 'users' && (
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => setShowAddUser((v) => !v)}
            className="w-full h-[42px] bg-[#0F47C6] text-white font-bold text-[13.5px] rounded-[8px] flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>নতুন ইউজার অ্যাড করুন</span>
          </button>

          {showAddUser && (
            <form
              onSubmit={handleAddUser}
              className="bg-white rounded-[10px] border-2 border-[#0F47C6] p-3.5 space-y-2.5 text-[13px]"
            >
              <input
                type="text"
                placeholder="Name"
                value={newUserForm.displayName}
                onChange={(e) => setNewUserForm({ ...newUserForm, displayName: e.target.value })}
                className="w-full h-[38px] px-3 rounded-[6px] border border-[#CBD5E1]"
              />
              <input
                type="email"
                placeholder="Email"
                value={newUserForm.email}
                onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                className="w-full h-[38px] px-3 rounded-[6px] border border-[#CBD5E1]"
              />
              <input
                type="text"
                placeholder="Custom UID (ঐচ্ছিক)"
                value={newUserForm.uid}
                onChange={(e) => setNewUserForm({ ...newUserForm, uid: e.target.value })}
                className="w-full h-[38px] px-3 rounded-[6px] border border-[#CBD5E1]"
              />
              <input
                type="number"
                placeholder="Starting Balance (৳)"
                value={newUserForm.balance}
                onChange={(e) => setNewUserForm({ ...newUserForm, balance: e.target.value })}
                className="w-full h-[38px] px-3 rounded-[6px] border border-[#CBD5E1]"
              />
              <button
                type="submit"
                disabled={busyId === 'add-user'}
                className="w-full h-[40px] bg-[#16A34A] text-white font-bold rounded-[7px] cursor-pointer"
              >
                Create User
              </button>
            </form>
          )}

          {allUsers.map((u) => (
            <div
              key={u.uid}
              className="bg-white rounded-[10px] border border-[#DCE5F4] p-3 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-bold text-[14.5px] text-[#0F172A] truncate">
                    {u.displayName}
                  </p>
                  <p className="text-[12px] text-[#64748B] truncate">{u.email}</p>
                </div>
                <span className="font-extrabold text-[15px] text-[#0F47C6] tabular-nums shrink-0">
                  ৳{u.balance.toFixed(2)}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min={0}
                  value={balanceInputs[u.uid] || ''}
                  onChange={(e) =>
                    setBalanceInputs((prev) => ({ ...prev, [u.uid]: e.target.value }))
                  }
                  placeholder="Amount ৳"
                  className="flex-1 h-[36px] px-2.5 rounded-[6px] border border-[#CBD5E1] text-[13px] tabular-nums"
                />
                <button
                  type="button"
                  disabled={busyId === u.uid}
                  onClick={() => handleAdjustBalance(u, 1)}
                  className="h-[36px] px-3 rounded-[6px] bg-[#16A34A] text-white font-bold text-[12px] cursor-pointer"
                >
                  + Add
                </button>
                <button
                  type="button"
                  disabled={busyId === u.uid}
                  onClick={() => handleAdjustBalance(u, -1)}
                  className="h-[36px] px-3 rounded-[6px] bg-[#F97316] text-white font-bold text-[12px] cursor-pointer"
                >
                  - Sub
                </button>
                <button
                  type="button"
                  disabled={busyId === u.uid}
                  onClick={() => handleAdjustBalance(u, 'set')}
                  className="h-[36px] px-2.5 rounded-[6px] bg-[#0F47C6] text-white font-bold text-[12px] cursor-pointer"
                >
                  Set
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ======== SETTINGS TAB (A TO Z) ======== */}
      {tab === 'settings' && (
        <div className="space-y-3 text-[13px]">
          {/* Branding & Logo */}
          <div className="bg-white rounded-[10px] border border-[#DCE5F4] p-3.5 space-y-2.5">
            <h2 className="font-bold text-[15px] text-[#061442]">Branding &amp; Logo</h2>
            <div className="flex items-center gap-3">
              <img
                src={settingsDraft.logoUrl}
                alt="Logo preview"
                className="w-12 h-12 rounded-[9px] object-cover border border-[#CBD5E1] shrink-0"
              />
              <div className="flex-1 space-y-1">
                <input
                  type="text"
                  value={settingsDraft.logoUrl}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, logoUrl: e.target.value })}
                  placeholder="Logo Image URL"
                  className="w-full h-[36px] px-2.5 rounded-[6px] border border-[#CBD5E1] text-[12px]"
                />
                <label className="inline-flex items-center gap-1 text-[12px] font-bold text-[#0F47C6] cursor-pointer">
                  <ImagePlus className="w-3.5 h-3.5" />
                  <span>নতুন লোগো আপলোড</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleSettingsImageUpload(f, 'logo');
                    }}
                  />
                </label>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={settingsDraft.brandFirst}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, brandFirst: e.target.value })}
                placeholder="Brand First (BD)"
                className="h-[38px] px-3 rounded-[6px] border border-[#CBD5E1]"
              />
              <input
                type="text"
                value={settingsDraft.brandSecond}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, brandSecond: e.target.value })}
                placeholder="Brand Second (Top up)"
                className="h-[38px] px-3 rounded-[6px] border border-[#CBD5E1]"
              />
            </div>
          </div>

          {/* Notice Banner */}
          <div className="bg-white rounded-[10px] border border-[#DCE5F4] p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-[15px] text-[#061442]">Notice Banner</h2>
              <label className="flex items-center gap-1.5 font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={settingsDraft.noticeEnabled}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, noticeEnabled: e.target.checked })
                  }
                />
                <span>Show</span>
              </label>
            </div>
            <input
              type="text"
              value={settingsDraft.noticeTitle}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, noticeTitle: e.target.value })}
              placeholder="Notice Title"
              className="w-full h-[38px] px-3 rounded-[6px] border border-[#CBD5E1]"
            />
            <textarea
              rows={3}
              value={settingsDraft.noticeText}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, noticeText: e.target.value })}
              placeholder="Notice Message"
              className="w-full p-2.5 rounded-[6px] border border-[#CBD5E1]"
            />
          </div>

          {/* Hero Banners */}
          <div className="bg-white rounded-[10px] border border-[#DCE5F4] p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-[15px] text-[#061442]">Hero Banners</h2>
              <button
                type="button"
                onClick={() => {
                  const newBanner: HeroBannerSlide = {
                    id: `banner-${Date.now()}`,
                    image: '',
                    title: 'New Offer Banner',
                    linkProductId: products[0]?.id || 'uid-topup-bd',
                  };
                  setSettingsDraft({
                    ...settingsDraft,
                    heroBanners: [...settingsDraft.heroBanners, newBanner],
                  });
                }}
                className="text-[12px] font-bold text-[#0F47C6] cursor-pointer"
              >
                + Add Banner
              </button>
            </div>

            {settingsDraft.heroBanners.map((b, idx) => (
              <div key={b.id} className="border border-[#E2E8F0] rounded-[8px] p-2.5 space-y-2">
                {b.image && (
                  <img
                    src={b.image}
                    alt={b.title}
                    className="w-full h-[90px] object-cover rounded-[6px] bg-[#04183A]"
                  />
                )}
                <input
                  type="text"
                  value={b.image}
                  onChange={(e) => {
                    const next = [...settingsDraft.heroBanners];
                    next[idx] = { ...next[idx], image: e.target.value };
                    setSettingsDraft({ ...settingsDraft, heroBanners: next });
                  }}
                  placeholder="Banner Image URL"
                  className="w-full h-[36px] px-2.5 rounded-[6px] border border-[#CBD5E1] text-[12px]"
                />
                <div className="flex items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-1 text-[12px] font-bold text-[#0F47C6] cursor-pointer">
                    <ImagePlus className="w-3.5 h-3.5" />
                    <span>Upload Banner</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void handleSettingsImageUpload(f, { bannerIdx: idx });
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setSettingsDraft({
                        ...settingsDraft,
                        heroBanners: settingsDraft.heroBanners.filter((_, i) => i !== idx),
                      })
                    }
                    className="text-[#DC2626] font-bold text-[12px] cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Payment Numbers (bKash & Nagad ONLY) */}
          <div className="bg-white rounded-[10px] border border-[#DCE5F4] p-3.5 space-y-2.5">
            <h2 className="font-bold text-[15px] text-[#061442]">Payment Numbers (bKash / Nagad)</h2>
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-1.5 w-20 font-semibold">
                <input
                  type="checkbox"
                  checked={settingsDraft.bkashEnabled}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, bkashEnabled: e.target.checked })
                  }
                />
                <span className="text-[#E2136E]">bKash</span>
              </label>
              <input
                type="text"
                value={settingsDraft.bkashNumber}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, bkashNumber: e.target.value })}
                placeholder="bKash Number"
                className="flex-1 h-[38px] px-3 rounded-[6px] border border-[#CBD5E1] tabular-nums"
              />
            </div>

            <div className="flex items-center gap-2">
              <label className="flex items-center gap-1.5 w-20 font-semibold">
                <input
                  type="checkbox"
                  checked={settingsDraft.nagadEnabled}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, nagadEnabled: e.target.checked })
                  }
                />
                <span className="text-[#F26522]">Nagad</span>
              </label>
              <input
                type="text"
                value={settingsDraft.nagadNumber}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, nagadNumber: e.target.value })}
                placeholder="Nagad Number"
                className="flex-1 h-[38px] px-3 rounded-[6px] border border-[#CBD5E1] tabular-nums"
              />
            </div>
          </div>

          {/* Contact & Social Links */}
          <div className="bg-white rounded-[10px] border border-[#DCE5F4] p-3.5 space-y-2">
            <h2 className="font-bold text-[15px] text-[#061442]">Contact &amp; Social Links</h2>
            <input
              type="text"
              value={settingsDraft.whatsappNumber}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, whatsappNumber: e.target.value })}
              placeholder="WhatsApp Number"
              className="w-full h-[38px] px-3 rounded-[6px] border border-[#CBD5E1]"
            />
            <input
              type="text"
              value={settingsDraft.helplinePhone}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, helplinePhone: e.target.value })}
              placeholder="Helpline Phone"
              className="w-full h-[38px] px-3 rounded-[6px] border border-[#CBD5E1]"
            />
            <input
              type="text"
              value={settingsDraft.helplineHours}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, helplineHours: e.target.value })}
              placeholder="Helpline Hours (e.g. 9AM-12PM)"
              className="w-full h-[38px] px-3 rounded-[6px] border border-[#CBD5E1]"
            />
            <input
              type="text"
              value={settingsDraft.telegramSupportUrl}
              onChange={(e) =>
                setSettingsDraft({ ...settingsDraft, telegramSupportUrl: e.target.value })
              }
              placeholder="Telegram Support Link"
              className="w-full h-[38px] px-3 rounded-[6px] border border-[#CBD5E1]"
            />
            <input
              type="text"
              value={settingsDraft.telegramGroupUrl}
              onChange={(e) =>
                setSettingsDraft({ ...settingsDraft, telegramGroupUrl: e.target.value })
              }
              placeholder="Telegram Group / Channel Link"
              className="w-full h-[38px] px-3 rounded-[6px] border border-[#CBD5E1]"
            />
            <input
              type="email"
              value={settingsDraft.supportEmail}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, supportEmail: e.target.value })}
              placeholder="Support Email"
              className="w-full h-[38px] px-3 rounded-[6px] border border-[#CBD5E1]"
            />
            <input
              type="text"
              value={settingsDraft.facebookUrl}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, facebookUrl: e.target.value })}
              placeholder="Facebook Link"
              className="w-full h-[38px] px-3 rounded-[6px] border border-[#CBD5E1]"
            />
            <input
              type="text"
              value={settingsDraft.instagramUrl}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, instagramUrl: e.target.value })}
              placeholder="Instagram Link"
              className="w-full h-[38px] px-3 rounded-[6px] border border-[#CBD5E1]"
            />
            <input
              type="text"
              value={settingsDraft.youtubeUrl}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, youtubeUrl: e.target.value })}
              placeholder="YouTube Link"
              className="w-full h-[38px] px-3 rounded-[6px] border border-[#CBD5E1]"
            />
            <input
              type="text"
              value={settingsDraft.appDownloadUrl}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, appDownloadUrl: e.target.value })}
              placeholder="Mobile App Download URL"
              className="w-full h-[38px] px-3 rounded-[6px] border border-[#CBD5E1]"
            />
            <input
              type="text"
              value={settingsDraft.copyrightText}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, copyrightText: e.target.value })}
              placeholder="Footer Copyright Text"
              className="w-full h-[38px] px-3 rounded-[6px] border border-[#CBD5E1]"
            />
          </div>

          <button
            type="button"
            disabled={savingSettings}
            onClick={handleSaveSettings}
            className="w-full h-[48px] bg-[#0F47C6] hover:bg-[#0D3CA8] text-white font-bold text-[15.5px] rounded-[9px] shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <Save className="w-5 h-5" />
            <span>{savingSettings ? 'Saving Settings...' : 'Save All Settings'}</span>
          </button>
        </div>
      )}
    </div>
  );
}
