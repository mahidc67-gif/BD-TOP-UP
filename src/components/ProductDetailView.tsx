import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Info,
  Loader2,
  Wallet,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { GATEWAY_META, sanitizeUrl } from '../data/catalog';
import type {
  PackageTier,
  PaymentOption,
  Product,
  SiteSettings,
  UserProfile,
} from '../types';
import { WalletPayGraphic } from './BrandLogo';

interface ProductDetailViewProps {
  product: Product;
  siteSettings: SiteSettings;
  isLoggedIn: boolean;
  user: UserProfile | null;
  submittingOrder: boolean;
  onRequireLogin: () => void;
  onHowToOrder: () => void;
  onGoToAddMoney: () => void;
  onGoToMyOrders: () => void;
  onProceedInstantPay: (payload: {
    product: Product;
    pkg: PackageTier;
    playerUid: string;
  }) => void;
  onCompleteWalletOrder: (payload: {
    product: Product;
    pkg: PackageTier;
    playerUid: string;
  }) => Promise<boolean>;
}

export function ProductDetailView({
  product,
  siteSettings,
  isLoggedIn,
  user,
  submittingOrder,
  onRequireLogin,
  onHowToOrder,
  onGoToAddMoney,
  onGoToMyOrders,
  onProceedInstantPay,
  onCompleteWalletOrder,
}: ProductDetailViewProps) {
  const [selectedPkg, setSelectedPkg] = useState<PackageTier>(product.packages[0]);
  const [playerUid, setPlayerUid] = useState('');
  const [uidVerifiedText, setUidVerifiedText] = useState('');
  const [uidError, setUidError] = useState('');
  const [paymentOption, setPaymentOption] = useState<PaymentOption>('wallet');
  const [orderNotice, setOrderNotice] = useState<{
    type: 'error' | 'processing';
    text: string;
  } | null>(null);

  useEffect(() => {
    setSelectedPkg(product.packages[0]);
    setOrderNotice(null);
    setUidVerifiedText('');
    setUidError('');
  }, [product]);

  const balance = user?.balance ?? 0;
  const hasInstantGateway = siteSettings.bkashEnabled || siteSettings.nagadEnabled;

  const validateUidValue = (raw: string): string | null => {
    const cleaned = raw.trim();
    if (!cleaned) {
      return product.requiresUid
        ? 'অনুগ্রহ করে গেমের আইডি কোড (UID) লিখুন।'
        : 'অনুগ্রহ করে মোবাইল নম্বর অথবা ইমেইল লিখুন।';
    }
    if (product.requiresUid && !/^\d{6,15}$/.test(cleaned)) {
      return 'সঠিক সংখ্যার Player UID লিখুন (৬ থেকে ১৫ ডিজিট)।';
    }
    return null;
  };

  const handleCheckPlayerUid = () => {
    setOrderNotice(null);
    const err = validateUidValue(playerUid);
    if (err) {
      setUidError(err);
      setUidVerifiedText('');
      return;
    }
    setUidError('');
    setUidVerifiedText(
      `UID ফরম্যাট সঠিক: ${playerUid.trim()} — অর্ডার করার আগে ইন-গেম আইডি কোড মিলিয়ে নিন।`
    );
  };

  const handleBuyNow = async () => {
    if (submittingOrder) return;
    setOrderNotice(null);

    if (!isLoggedIn || !user) {
      onRequireLogin();
      return;
    }

    const err = validateUidValue(playerUid);
    if (err) {
      setUidError(err);
      return;
    }
    setUidError('');

    if (!selectedPkg || selectedPkg.price <= 0) {
      setOrderNotice({
        type: 'error',
        text: 'অনুগ্রহ করে একটি সঠিক প্যাকেজ সিলেক্ট করুন।',
      });
      return;
    }

    if (paymentOption === 'wallet') {
      if (balance < selectedPkg.price) {
        setOrderNotice({
          type: 'error',
          text: `আপনার ওয়ালেট ব্যালেন্স কম আছে (বর্তমান ৳${balance.toFixed(
            2
          )})। অনুগ্রহ করে Add Money করুন অথবা Instant Pay সিলেক্ট করুন।`,
        });
        return;
      }

      const ok = await onCompleteWalletOrder({
        product,
        pkg: selectedPkg,
        playerUid: playerUid.trim(),
      });
      if (ok) {
        setPlayerUid('');
        setUidVerifiedText('');
        setOrderNotice({
          type: 'processing',
          text: `আপনার অর্ডারটি গ্রহণ করা হয়েছে এবং এখন Processing অবস্থায় আছে। My Orders পেজে লাইভ স্ট্যাটাস দেখতে পারবেন।`,
        });
      }
      return;
    }

    if (!hasInstantGateway) {
      setOrderNotice({
        type: 'error',
        text: 'এই মুহূর্তে Instant Pay বন্ধ আছে। অনুগ্রহ করে Wallet Pay ব্যবহার করুন।',
      });
      return;
    }

    onProceedInstantPay({
      product,
      pkg: selectedPkg,
      playerUid: playerUid.trim(),
    });
  };

  return (
    <div className="bg-[#F4F7FC] px-2.5 pt-3 pb-7 space-y-3.5">
      {/* Top Product Summary Card */}
      <div className="bg-white rounded-[10px] border border-[#DCE5F4] shadow-[0_2px_10px_rgba(15,23,42,0.05)] p-3 flex items-center gap-3.5">
        <div className="w-[82px] h-[82px] rounded-[8px] overflow-hidden bg-[#061D49] shrink-0">
          <img
            src={sanitizeUrl(product.image) || '/assets/images/prod_uid_topup.png'}
            alt={product.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="min-w-0">
          <h1 className="text-[19px] font-bold text-[#0F172A] leading-tight">
            {product.title}
          </h1>
          <p className="text-[15px] text-[#94A3B8] mt-1 font-medium">
            {product.categoryLabel}
          </p>
        </div>
      </div>

      {/* Step 1: Select Recharge */}
      <section className="bg-white rounded-[10px] border border-[#DCE5F4] shadow-[0_2px_10px_rgba(15,23,42,0.05)] overflow-hidden">
        <div className="px-3.5 py-3 border-b border-[#E2E8F0] flex items-center gap-2.5">
          <span className="w-[26px] h-[26px] rounded-full bg-[#0F47C6] text-white font-bold text-[14px] flex items-center justify-center shrink-0">
            1
          </span>
          <h2 className="font-ui-serif text-[18px] font-bold text-[#0F172A]">
            Select Recharge
          </h2>
        </div>

        <div className="p-3">
          <div className="grid grid-cols-2 gap-2.5">
            {product.packages.map((pkg) => {
              const active = selectedPkg?.id === pkg.id;
              return (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={() => {
                    setSelectedPkg(pkg);
                    setOrderNotice(null);
                  }}
                  className={`rounded-[7px] px-2.5 py-3 text-center transition-all cursor-pointer border-[1.5px] ${
                    active
                      ? 'border-[#0F47C6] bg-[#EFF6FF] shadow-[0_0_0_1px_rgba(15,71,198,0.18)]'
                      : 'border-[#CBD5E1] bg-white hover:border-[#93C5FD]'
                  }`}
                >
                  <div className="font-ui-serif text-[14.5px] font-bold text-[#0F172A] leading-snug">
                    {pkg.label}
                  </div>
                  <div className="text-[13.5px] font-bold text-[#0F47C6] mt-0.5 tabular-nums">
                    BDT {pkg.price}
                  </div>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onHowToOrder}
            className="mt-4 flex items-center gap-1.5 text-[15px] font-semibold cursor-pointer group"
          >
            <ExternalLink className="w-[18px] h-[18px] text-[#F97316] stroke-[2.2]" />
            <span>
              <span className="text-[#6D28D9]">কিভাবে </span>
              <span className="text-[#F97316]">অর্ডার করবেন?</span>
            </span>
            <ArrowRight className="w-4 h-4 text-[#F97316] stroke-[2.5] group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </section>

      {/* Step 2: Account Info */}
      <section className="bg-white rounded-[10px] border border-[#DCE5F4] shadow-[0_2px_10px_rgba(15,23,42,0.05)] overflow-hidden">
        <div className="px-3.5 py-3 border-b border-[#E2E8F0] flex items-center gap-2.5">
          <span className="w-[26px] h-[26px] rounded-full bg-[#0F47C6] text-white font-bold text-[14px] flex items-center justify-center shrink-0">
            2
          </span>
          <h2 className="font-ui-serif text-[18px] font-bold text-[#0F172A]">
            Account Info
          </h2>
        </div>

        <div className="p-3.5 space-y-3">
          <div>
            <label
              htmlFor="player-uid-input"
              className="block font-ui-serif text-[15.5px] font-bold text-[#061442] mb-1.5"
            >
              {product.uidLabel}
            </label>
            <input
              id="player-uid-input"
              type={product.requiresUid ? 'tel' : 'text'}
              value={playerUid}
              onChange={(e) => {
                setPlayerUid(e.target.value);
                setUidError('');
                setUidVerifiedText('');
              }}
              placeholder={product.uidPlaceholder}
              className="w-full h-[46px] px-3.5 rounded-[7px] border border-[#BFDBFE] bg-white text-[15.5px] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F47C6] focus:outline-none transition-colors"
            />
          </div>

          {uidError && (
            <p className="text-[13px] font-medium text-[#DC2626] bg-[#FEF2F2] border border-[#FECACA] rounded-[6px] px-3 py-2">
              {uidError}
            </p>
          )}

          {product.requiresUid && (
            <button
              type="button"
              onClick={handleCheckPlayerUid}
              className="w-full h-[46px] bg-[#0F47C6] hover:bg-[#0D3CA8] active:scale-[0.99] text-white font-semibold text-[15.5px] rounded-[7px] transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <span>আপনার গেম আইডির কোড যাচাই করুন</span>
            </button>
          )}

          {uidVerifiedText && (
            <div className="flex items-start gap-2 bg-[#F0FDF4] border border-[#BBF7D0] text-[#166534] rounded-[7px] px-3 py-2.5 text-[13.5px] font-medium">
              <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
              <span>{uidVerifiedText}</span>
            </div>
          )}
        </div>
      </section>

      {/* Step 3: Select one option */}
      <section className="bg-white rounded-[10px] border border-[#DCE5F4] shadow-[0_2px_10px_rgba(15,23,42,0.05)] overflow-hidden">
        <div className="px-3.5 py-3 border-b border-[#E2E8F0] flex items-center gap-2.5">
          <span className="w-[26px] h-[26px] rounded-full bg-[#0F47C6] text-white font-bold text-[14px] flex items-center justify-center shrink-0">
            3
          </span>
          <h2 className="font-ui-serif text-[18px] font-bold text-[#0F172A]">
            Select one option
          </h2>
        </div>

        <div className="p-3.5">
          <div className="grid grid-cols-2 gap-3">
            {/* Wallet Pay Option */}
            <button
              type="button"
              onClick={() => {
                setPaymentOption('wallet');
                setOrderNotice(null);
              }}
              className={`relative rounded-[8px] border-[1.5px] overflow-hidden flex flex-col justify-between min-h-[118px] cursor-pointer transition-all text-left bg-white ${
                paymentOption === 'wallet'
                  ? 'border-[#CBD5E1] ring-1 ring-[#0F47C6]/30 shadow-[0_3px_10px_rgba(15,71,198,0.1)]'
                  : 'border-[#E2E8F0] hover:border-[#CBD5E1]'
              }`}
            >
              {paymentOption === 'wallet' && (
                <div className="absolute top-0 left-0 w-0 h-0 border-t-[36px] border-t-[#DC2626] border-r-[36px] border-r-transparent z-10">
                  <Check className="w-[14px] h-[14px] text-white stroke-[3.5] absolute -top-[32px] left-[3px]" />
                </div>
              )}

              <div className="flex-1 flex items-center justify-center px-2 pt-4 pb-3">
                <WalletPayGraphic />
              </div>

              <div className="w-full bg-[#CBD5E1] text-[#334155] font-ui-serif font-semibold text-[13.5px] px-2.5 py-1.5 text-center">
                Wallet Pay
              </div>
            </button>

            {/* Instant Pay Option (bKash & Nagad ONLY) */}
            {hasInstantGateway && (
              <button
                type="button"
                onClick={() => {
                  setPaymentOption('instant');
                  setOrderNotice(null);
                }}
                className={`relative rounded-[8px] border-[1.5px] overflow-hidden flex flex-col justify-between min-h-[118px] cursor-pointer transition-all text-left bg-white ${
                  paymentOption === 'instant'
                    ? 'border-[#CBD5E1] ring-1 ring-[#E2136E]/35 shadow-[0_3px_10px_rgba(226,19,110,0.12)]'
                    : 'border-[#E2E8F0] hover:border-[#CBD5E1]'
                }`}
              >
                {paymentOption === 'instant' && (
                  <div className="absolute top-0 left-0 w-0 h-0 border-t-[36px] border-t-[#DC2626] border-r-[36px] border-r-transparent z-10">
                    <Check className="w-[14px] h-[14px] text-white stroke-[3.5] absolute -top-[32px] left-[3px]" />
                  </div>
                )}

                <div className="flex-1 flex items-center justify-center gap-2 px-2.5 pt-4 pb-3">
                  {siteSettings.bkashEnabled && (
                    <div className="w-[54px] h-[54px] rounded-[8px] border border-[#E2E8F0] bg-white p-1 flex items-center justify-center overflow-hidden">
                      <img
                        src={GATEWAY_META.bkash.logo}
                        alt="bKash"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain"
                      />
                    </div>
                  )}
                  {siteSettings.nagadEnabled && (
                    <div className="w-[54px] h-[54px] rounded-[8px] border border-[#E2E8F0] bg-white p-1 flex items-center justify-center overflow-hidden">
                      <img
                        src={GATEWAY_META.nagad.logo}
                        alt="Nagad"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain"
                      />
                    </div>
                  )}
                </div>

                <div className="w-full bg-[#CBD5E1] text-[#334155] font-ui-serif font-semibold text-[13.5px] px-2.5 py-1.5 text-center">
                  Instant Pay
                </div>
              </button>
            )}
          </div>

          {/* Balance line */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[13.5px] text-[#334155]">
            <div className="flex items-center gap-1.5">
              <Info className="w-4 h-4 text-[#64748B] shrink-0" />
              <span>
                আপনার অ্যাকাউন্ট ব্যালেন্স{' '}
                <strong className="text-[#0F47C6] font-bold tabular-nums">
                  ৳{balance.toFixed(2)}
                </strong>
              </span>
            </div>
            {paymentOption === 'wallet' && selectedPkg && balance < selectedPkg.price && (
              <button
                type="button"
                onClick={onGoToAddMoney}
                className="inline-flex items-center gap-1 text-[12.5px] font-bold text-[#0F47C6] hover:underline cursor-pointer"
              >
                <Wallet className="w-3.5 h-3.5" />
                <span>Add Money</span>
              </button>
            )}
          </div>

          {orderNotice && (
            <div
              className={`mt-3 rounded-[8px] px-3.5 py-3 text-[13.5px] font-medium border space-y-2 ${
                orderNotice.type === 'error'
                  ? 'bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]'
                  : 'bg-[#EFF6FF] border-[#93C5FD] text-[#1E3A8A]'
              }`}
            >
              <div className="flex items-start gap-2">
                {orderNotice.type === 'processing' && (
                  <Clock className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
                )}
                <span>{orderNotice.text}</span>
              </div>
              {orderNotice.type === 'processing' && (
                <button
                  type="button"
                  onClick={onGoToMyOrders}
                  className="text-[13px] font-bold text-[#0F47C6] underline cursor-pointer"
                >
                  My Orders দেখুন →
                </button>
              )}
            </div>
          )}

          {/* Selected Summary + Order CTA */}
          {selectedPkg && (
            <div className="mt-4 pt-3 border-t border-[#E2E8F0] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[12.5px] text-[#64748B] truncate">
                  {selectedPkg.label}
                </p>
                <p className="text-[18px] font-extrabold text-[#061442] tabular-nums leading-tight">
                  ৳{selectedPkg.price}
                </p>
              </div>
              <button
                type="button"
                disabled={submittingOrder}
                onClick={() => void handleBuyNow()}
                className="flex-1 max-w-[210px] h-[46px] bg-[#0F47C6] hover:bg-[#0D3CA8] active:scale-[0.98] disabled:opacity-70 text-white font-bold text-[15.5px] rounded-[8px] shadow-[0_3px_10px_rgba(15,71,198,0.25)] transition-all cursor-pointer whitespace-nowrap flex items-center justify-center gap-2"
              >
                {submittingOrder && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>
                  {submittingOrder
                    ? 'Processing...'
                    : paymentOption === 'wallet'
                    ? 'Order Now'
                    : 'Buy Now'}
                </span>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Rules & Conditions Card */}
      <section className="bg-white rounded-[10px] border border-[#DCE5F4] shadow-[0_2px_10px_rgba(15,23,42,0.05)] overflow-hidden">
        <div className="bg-[#EEF2F7] px-3.5 py-2.5 border-b border-[#E2E8F0] flex items-center gap-2">
          <FileText className="w-[18px] h-[18px] text-[#0F47C6] shrink-0" />
          <h3 className="font-ui-serif text-[16px] font-bold text-[#0F172A]">
            Rules &amp; Conditions
          </h3>
        </div>

        <ul className="px-4 py-4 space-y-5">
          {product.rules.map((rule, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2.5 text-[15px] text-[#334155] leading-[1.58]"
            >
              <span className="mt-[6px] w-[11px] h-[11px] rounded-full border-[1.5px] border-[#475569] flex items-center justify-center shrink-0">
                <span className="w-[4px] h-[4px] rounded-full bg-[#475569]" />
              </span>
              <span>{rule}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
