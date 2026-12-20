import {
  ArrowLeft,
  Check,
  Clock,
  Copy,
  Loader2,
  MonitorPlay,
} from 'lucide-react';
import { useState } from 'react';
import { formatRelativeTime, GATEWAY_META } from '../data/catalog';
import type { DepositRequest, PaymentGateway, SiteSettings } from '../types';

export interface PaymentContext {
  purpose: 'add-money' | 'order';
  amount: number;
  title: string;
  subtitle?: string;
}

interface AddMoneyViewProps {
  mode: 'amount' | 'payment';
  siteSettings: SiteSettings;
  initialAmount: number;
  paymentContext: PaymentContext | null;
  deposits: DepositRequest[];
  submitting: boolean;
  onStartPayment: (amount: number) => void;
  onBackToAmount: () => void;
  onGoToMyOrders: () => void;
  onVerifySubmission: (payload: {
    gateway: PaymentGateway;
    amount: number;
    trxId: string;
    receiverNumber: string;
  }) => Promise<boolean>;
}

export function AddMoneyView({
  mode,
  siteSettings,
  initialAmount,
  paymentContext,
  deposits,
  submitting,
  onStartPayment,
  onBackToAmount,
  onGoToMyOrders,
  onVerifySubmission,
}: AddMoneyViewProps) {
  const enabledGateways: PaymentGateway[] = [
    ...(siteSettings.bkashEnabled ? (['bkash'] as PaymentGateway[]) : []),
    ...(siteSettings.nagadEnabled ? (['nagad'] as PaymentGateway[]) : []),
  ];
  const fallbackGw: PaymentGateway = enabledGateways[0] || 'bkash';

  const [amountInput, setAmountInput] = useState(
    initialAmount > 0 ? String(initialAmount) : ''
  );
  const [amountError, setAmountError] = useState('');

  const [gateway, setGateway] = useState<PaymentGateway>(fallbackGw);
  const [trxId, setTrxId] = useState('');
  const [trxError, setTrxError] = useState('');
  const [copied, setCopied] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState<{
    gateway: PaymentGateway;
    amount: number;
    trxId: string;
    purpose: 'add-money' | 'order';
  } | null>(null);

  const selectedGw = enabledGateways.includes(gateway) ? gateway : fallbackGw;
  const activeMeta = GATEWAY_META[selectedGw];
  const receiverNumber =
    selectedGw === 'bkash' ? siteSettings.bkashNumber : siteSettings.nagadNumber;
  const displayAmount = paymentContext?.amount ?? (Number(amountInput) || 100);

  const handleAmountSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(amountInput);
    if (!Number.isFinite(numeric) || numeric < 10 || numeric > 100000) {
      setAmountError('১০ টাকা থেকে ১,০০,০০০ টাকার মধ্যে পরিমাণ লিখুন।');
      return;
    }
    setAmountError('');
    setSubmittedSuccess(null);
    setTrxId('');
    setTrxError('');
    onStartPayment(Math.round(numeric * 100) / 100);
  };

  const handleCopyNumber = async () => {
    try {
      await navigator.clipboard.writeText(receiverNumber);
    } catch {
      const temp = document.createElement('textarea');
      temp.value = receiverNumber;
      document.body.appendChild(temp);
      temp.select();
      document.execCommand('copy');
      document.body.removeChild(temp);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleVerify = async () => {
    if (submitting) return;
    const cleaned = trxId.trim().toUpperCase();
    if (!cleaned || cleaned.length < 5 || cleaned.length > 64) {
      setTrxError('অনুগ্রহ করে সঠিক Transaction ID লিখুন (কমপক্ষে ৫ অক্ষর)।');
      return;
    }
    setTrxError('');
    const ok = await onVerifySubmission({
      gateway: selectedGw,
      amount: displayAmount,
      trxId: cleaned,
      receiverNumber,
    });
    if (ok) {
      setSubmittedSuccess({
        gateway: selectedGw,
        amount: displayAmount,
        trxId: cleaned,
        purpose: paymentContext?.purpose || 'add-money',
      });
      setTrxId('');
    }
  };

  if (mode === 'amount') {
    return (
      <div className="bg-[#F4F7FC] px-2.5 pt-4 pb-8 space-y-4 min-h-[540px]">
        <section className="bg-white rounded-[10px] border border-[#DCE5F4] shadow-[0_2px_10px_rgba(15,23,42,0.05)] overflow-hidden">
          <div className="px-4 py-3.5 border-b border-[#E2E8F0]">
            <h1 className="font-ui-serif text-[20px] font-bold text-[#0F172A]">
              Add Money
            </h1>
          </div>

          <form onSubmit={handleAmountSubmit} className="p-4 space-y-3.5">
            <div>
              <label
                htmlFor="add-money-amount"
                className="block font-ui-serif text-[15px] font-bold text-[#061442] mb-1.5"
              >
                Enter the amount
              </label>
              <input
                id="add-money-amount"
                type="number"
                min={10}
                max={100000}
                value={amountInput}
                onChange={(e) => {
                  setAmountInput(e.target.value);
                  setAmountError('');
                }}
                placeholder="Amount"
                className="w-full h-[46px] px-3.5 rounded-[7px] border border-[#CBD5E1] bg-white text-[15.5px] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F47C6] focus:outline-none transition-colors tabular-nums"
              />
            </div>

            {amountError && (
              <p className="text-[13px] font-medium text-[#DC2626] bg-[#FEF2F2] border border-[#FECACA] rounded-[6px] px-3 py-2">
                {amountError}
              </p>
            )}

            <button
              type="submit"
              className="w-full h-[46px] bg-[#0F47C6] hover:bg-[#0D3CA8] active:scale-[0.99] text-white font-semibold text-[15.5px] rounded-[7px] transition-all cursor-pointer shadow-[0_2px_8px_rgba(15,71,198,0.22)]"
            >
              Click Here To Add Money
            </button>
          </form>
        </section>

        <section className="bg-white rounded-[10px] border border-[#DCE5F4] shadow-[0_2px_10px_rgba(15,23,42,0.05)] overflow-hidden">
          <div className="px-4 py-3.5 border-b border-[#E2E8F0] flex items-center gap-2.5">
            <MonitorPlay className="w-[20px] h-[20px] text-[#4ADE80] shrink-0" />
            <h2 className="font-ui-serif text-[19px] font-bold text-[#0F172A]">
              How to add money
            </h2>
          </div>

          <div className="p-4 min-h-[210px] flex flex-col justify-between bg-white">
            <ol className="space-y-3 text-[14.5px] text-[#334155] leading-relaxed">
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[#EFF6FF] text-[#0F47C6] font-bold text-[12px] flex items-center justify-center shrink-0 mt-0.5">
                  1
                </span>
                <span>উপরের বক্সে টাকার পরিমাণ লিখে <strong>Click Here To Add Money</strong> বাটনে ক্লিক করুন।</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[#EFF6FF] text-[#0F47C6] font-bold text-[12px] flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <span>
                  <strong>bKash</strong> অথবা <strong>Nagad</strong> সিলেক্ট করে{' '}
                  <span className="font-bold text-[#0F172A] tabular-nums">
                    {siteSettings.bkashNumber}
                  </span>{' '}
                  নম্বরে Send Money করুন।
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[#EFF6FF] text-[#0F47C6] font-bold text-[12px] flex items-center justify-center shrink-0 mt-0.5">
                  3
                </span>
                <span>পেমেন্টের পর প্রাপ্ত <strong>Transaction ID</strong> বসিয়ে <strong>VERIFY</strong> বাটনে ক্লিক করুন — অ্যাডমিন যাচাই করলে ব্যালেন্স যোগ হবে।</span>
              </li>
            </ol>

            <button
              type="button"
              onClick={() =>
                onStartPayment(Number(amountInput) >= 10 ? Number(amountInput) : 100)
              }
              className="mt-5 text-[13.5px] font-bold text-[#0F47C6] hover:underline self-start cursor-pointer"
            >
              সরাসরি bKash / Nagad পেমেন্ট পেজে যান →
            </button>
          </div>
        </section>

        {deposits.length > 0 && (
          <section className="bg-white rounded-[10px] border border-[#DCE5F4] shadow-[0_2px_10px_rgba(15,23,42,0.05)] overflow-hidden">
            <div className="px-4 py-3 border-b border-[#E2E8F0]">
              <h3 className="font-ui-serif text-[16px] font-bold text-[#0F172A]">
                Recent Add Money Requests
              </h3>
            </div>
            <div className="divide-y divide-[#F1F5F9]">
              {deposits.slice(0, 10).map((dep) => (
                <div
                  key={dep.id}
                  className="px-4 py-3 flex items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-[14px] font-bold text-[#0F172A] tabular-nums">
                      {dep.gateway === 'bkash' ? 'bKash' : 'Nagad'} · ৳{dep.amount}
                    </p>
                    <p className="text-[12.5px] text-[#64748B] tabular-nums">
                      TrxID: {dep.trxId} · {formatRelativeTime(dep.createdAtMs)}
                    </p>
                  </div>
                  <span
                    className={`text-[11.5px] font-semibold px-2.5 py-1 rounded-full ${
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
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  return (
    <div className="bg-[#F4F7FC] px-3 pt-3.5 pb-10 min-h-[600px]">
      <div className="flex items-center justify-between mb-3.5">
        <button
          type="button"
          onClick={onBackToAmount}
          className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#0F172A] hover:text-[#0F47C6] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <div className="text-right">
          <p className="text-[12px] text-[#64748B] leading-tight">
            {paymentContext?.title || 'BD Top up Wallet'}
          </p>
          <p className="text-[16px] font-extrabold text-[#0F172A] tabular-nums leading-tight">
            ৳{displayAmount}
          </p>
        </div>
      </div>

      {/* ONLY bKash & Nagad selector tabs */}
      <div className={`grid gap-3 mb-4 ${enabledGateways.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
        {enabledGateways.map((gw) => {
          const meta = GATEWAY_META[gw];
          const isActive = selectedGw === gw;
          return (
            <button
              key={gw}
              type="button"
              onClick={() => {
                setGateway(gw);
                setTrxError('');
                setSubmittedSuccess(null);
              }}
              className="relative bg-white rounded-[12px] h-[72px] p-2.5 flex items-center justify-center gap-2 transition-all cursor-pointer shadow-[0_2px_10px_rgba(15,23,42,0.06)] border-2"
              style={{
                borderColor: isActive ? meta.accentColor : '#E2E8F0',
              }}
            >
              {isActive && (
                <span
                  className="absolute -top-2 -right-2 w-[22px] h-[22px] rounded-full text-white flex items-center justify-center shadow-sm"
                  style={{ backgroundColor: meta.accentColor }}
                >
                  <Check className="w-3.5 h-3.5 stroke-[3.2]" />
                </span>
              )}
              <img
                src={meta.logo}
                alt={meta.name}
                referrerPolicy="no-referrer"
                className="h-[46px] w-auto object-contain"
              />
            </button>
          );
        })}
      </div>

      {submittedSuccess && (
        <div className="mb-4 bg-[#EFF6FF] border border-[#93C5FD] rounded-[12px] p-4 flex items-start gap-3 shadow-sm">
          <Clock className="w-6 h-6 text-[#1D4ED8] shrink-0 mt-0.5" />
          <div className="text-[13.5px] leading-relaxed text-[#1E3A8A]">
            <p className="font-bold text-[15px]">
              {submittedSuccess.purpose === 'order'
                ? 'আপনার অর্ডারটি Processing অবস্থায় আছে!'
                : 'আপনার Add Money রিকোয়েস্ট Processing অবস্থায় আছে!'}
            </p>
            <p className="mt-0.5 tabular-nums">
              {submittedSuccess.gateway === 'bkash' ? 'bKash' : 'Nagad'} · পরিমাণ:{' '}
              <strong>৳{submittedSuccess.amount}</strong> · TrxID:{' '}
              <strong>{submittedSuccess.trxId}</strong>
            </p>
            {submittedSuccess.purpose === 'order' && (
              <button
                type="button"
                onClick={onGoToMyOrders}
                className="mt-2 font-bold text-[#0F47C6] underline cursor-pointer"
              >
                My Orders এ গিয়ে স্ট্যাটাস দেখুন →
              </button>
            )}
          </div>
        </div>
      )}

      <div
        className="rounded-[12px] px-4 py-5 text-white shadow-[0_6px_20px_rgba(0,0,0,0.12)] transition-colors duration-200"
        style={{ backgroundColor: activeMeta.accentColor }}
      >
        <h2 className="text-center text-[18px] font-bold mb-3.5 tracking-tight">
          ট্রান্সজেকশন আইডি দিন
        </h2>

        <input
          type="text"
          value={trxId}
          onChange={(e) => {
            setTrxId(e.target.value);
            setTrxError('');
          }}
          placeholder="ট্রান্সজেকশন আইডি দিন"
          className="w-full h-[46px] px-4 rounded-[8px] bg-white text-[#0F172A] placeholder:text-[#94A3B8] text-[15px] font-medium focus:outline-none focus:ring-2 focus:ring-white/80 mb-2 shadow-sm"
        />

        {trxError && (
          <p className="text-[12.5px] font-semibold bg-black/25 text-white rounded-[6px] px-3 py-1.5 mb-2">
            {trxError}
          </p>
        )}

        <ul className="mt-4 space-y-3.5 text-[14px] leading-[1.55] font-medium">
          <li className="flex items-start gap-2.5 pb-3 border-b border-white/25">
            <span className="mt-[7px] w-[7px] h-[7px] rounded-full bg-white shrink-0" />
            <span>
              <strong className="font-bold tabular-nums">{activeMeta.dialCode}</strong>{' '}
              ডায়াল করে আপনার{' '}
              <strong className="font-bold">{activeMeta.upperName}</strong> মোবাইল মেনুতে যান অথবা{' '}
              <strong className="font-bold">{activeMeta.upperName}</strong> অ্যাপ এ যান।
            </span>
          </li>

          <li className="flex items-start gap-2.5 pb-3 border-b border-white/25">
            <span className="mt-[7px] w-[7px] h-[7px] rounded-full bg-white shrink-0" />
            <span>
              <strong className="font-bold">Send Money</strong> - এ ক্লিক করুন।
            </span>
          </li>

          <li className="flex items-start gap-2.5 pb-3 border-b border-white/25">
            <span className="mt-[7px] w-[7px] h-[7px] rounded-full bg-white shrink-0" />
            <div className="w-full">
              <p>প্রাপক নম্বর হিসাবে নিচের এই নম্বরটি লিখুন।</p>
              <div className="mt-2.5 flex items-center justify-between gap-2 bg-black/15 rounded-[8px] px-3 py-2">
                <span className="text-[17px] font-extrabold tracking-wider tabular-nums">
                  {receiverNumber}
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopyNumber()}
                  className="inline-flex items-center gap-1.5 bg-white text-[#0F172A] hover:bg-[#F8FAFC] active:scale-[0.96] font-bold text-[13px] px-3 py-1.5 rounded-[6px] transition-all cursor-pointer shrink-0 shadow-sm"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#16A34A] stroke-[3]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </li>

          <li className="flex items-start gap-2.5 pb-3 border-b border-white/25">
            <span className="mt-[7px] w-[7px] h-[7px] rounded-full bg-white shrink-0" />
            <span>
              নিশ্চিত করতে আপনার{' '}
              <strong className="font-bold">{activeMeta.upperName}</strong> মোবাইল মেনু পিন লিখুন।
            </span>
          </li>

          <li className="flex items-start gap-2.5">
            <span className="mt-[7px] w-[7px] h-[7px] rounded-full bg-white shrink-0" />
            <span>
              এখন উপরের বক্সে আপনার{' '}
              <strong className="font-bold">Transection ID</strong> দিন আর নিচের{' '}
              <strong className="font-bold">VERIFY</strong> বাটন এ ক্লিক করুন।
            </span>
          </li>
        </ul>
      </div>

      <button
        type="button"
        disabled={submitting}
        onClick={() => void handleVerify()}
        className="w-full h-[50px] mt-4 rounded-[10px] text-white font-extrabold text-[17px] tracking-wide uppercase shadow-[0_4px_14px_rgba(0,0,0,0.18)] active:scale-[0.98] disabled:opacity-70 transition-all cursor-pointer flex items-center justify-center gap-2"
        style={{ backgroundColor: activeMeta.accentColor }}
      >
        {submitting && <Loader2 className="w-5 h-5 animate-spin" />}
        <span>{submitting ? 'Submitting...' : 'VERIFY'}</span>
      </button>
    </div>
  );
}
